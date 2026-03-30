// Rumbo al 5to Partido — App Logic Part 2
// VAR (Troubleshooting), Game Plan, Zona Mixta, Power-Ups, Proctor Dashboard, Main App
// All state lives on the server via Api (api.js)

// ============================================================
// POWER-UPS BAR
// ============================================================
function PowerUps({ user, onUse }) {
  var pups = [
    { key: 'packet', icon: '🔍', name: tc('Eagle Eye', 'ui'), desc: tc('Revela una pista para este ticket', 'ui') },
    { key: 'phone', icon: '📞', name: tc('Charla Tecnica', 'ui'), desc: tc('El facilitador te da una respuesta Si/No', 'ui') },
    { key: 'posture', icon: '⏱', name: tc('Tiempo Extra', 'ui'), desc: tc('+5 minutos adicionales para tu equipo', 'ui') },
    { key: 'reauth', icon: '🔄', name: tc('Cambio de Jugador', 'ui'), desc: tc('Reemplaza este ticket por uno nuevo del pool', 'ui') }
  ];
  // Proctor always has all power-ups available (testing mode)
  var isAvailable = function(key) { return user.isProctor || user.powerUps[key]; };
  return React.createElement('div', { style: { marginBottom: '16px' } },
    React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' } },
      React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.95rem', color: 'var(--gold)' } }, tc('⚡ Ayudas Disponibles', 'ui')),
      !user.isProctor && React.createElement('span', { style: { fontSize: '0.75rem', color: '#FFA500', background: 'rgba(255,165,0,0.15)', padding: '2px 8px', borderRadius: '10px' } }, tc('⚠️ Cada una cuesta 50 pts del ticket', 'ui')),
      user.isProctor && React.createElement('span', { style: { fontSize: '0.75rem', color: 'var(--cisco-blue)', background: 'rgba(4,159,217,0.15)', padding: '2px 8px', borderRadius: '10px' } }, tc('🎓 Modo prueba — sin costo', 'ui'))
    ),
    React.createElement('div', { className: 'powerups-bar' },
      pups.map(function(p) { return React.createElement('div', {
        key: p.key,
        style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }
      },
        React.createElement('button', {
          className: 'powerup-btn' + (isAvailable(p.key) ? '' : ' powerup-used'),
          disabled: !isAvailable(p.key),
          onClick: function() { if (isAvailable(p.key)) onUse(p.key); },
          title: p.desc + (user.isProctor ? '' : ' | ' + tc('⚠️ Cuesta 50 pts del puntaje de este ticket', 'ui'))
        }, React.createElement('span', { className: 'pu-icon' }, p.icon),
           React.createElement('span', { className: 'pu-name' }, p.name)
        ),
        React.createElement('span', { style: { fontSize: '0.7rem', color: 'var(--text-muted)', textAlign: 'center', maxWidth: '140px', lineHeight: '1.2' } }, p.desc)
      ); })
    )
  );
}

// ============================================================
// TRIAGE / VAR PHASE (Phase 2) — reads from currentModule
// ============================================================
function TriagePhase({ user, onScore, onUpdateUser, currentModule, phaseExpired }) {
  var allTickets = currentModule.data.tickets;
  const [assignedIndices, setAssignedIndices] = useState(null); // null = loading
  const [ticketIdx, setTicketIdx] = useState(0);
   const [showHint, setShowHint] = useState(!!user.isProctor);
   const [showSolution, setShowSolution] = useState(!!user.isProctor);
   const [submitted, setSubmitted] = useState({});
   const [answer, setAnswer] = useState('');
   const [grading, setGrading] = useState(false);
    const [gradingResult, setGradingResult] = useState({});
    const [playerAnswers, setPlayerAnswers] = useState([]);
    const [loadingAnswers, setLoadingAnswers] = useState(false);
    const [scoringStatus, setScoringStatus] = useState({});
     const [ticketPenalty, setTicketPenalty] = useState({});  // ticket.id -> number of 50pt penalties
     const [confirmSubmit, setConfirmSubmit] = useState(null); // ticket.id when awaiting confirmation
     var isProctor = user.isProctor;

  // Fetch randomized ticket assignment on mount
  useEffect(function() {
    Api.getTicketsAssignment(user.email, currentModule.id, allTickets.length, 6).then(function(result) {
      setAssignedIndices(result.indices);
    }).catch(function() {
      // Fallback: use first 6 ticket indices
      var fallback = [];
      for (var i = 0; i < Math.min(6, allTickets.length); i++) fallback.push(i);
      setAssignedIndices(fallback);
    });
   }, [user.email, currentModule.id]);

   // Proctor: load all player answers for manual scoring
   useEffect(function() {
     if (!user.isProctor) return;
     setLoadingAnswers(true);
     Api.getTicketAnswers(currentModule.id).then(function(answers) {
       setPlayerAnswers(answers);
       setLoadingAnswers(false);
     }).catch(function() { setLoadingAnswers(false); });
     var interval = setInterval(function() {
       Api.getTicketAnswers(currentModule.id).then(setPlayerAnswers).catch(function() {});
     }, 10000);
     return function() { clearInterval(interval); };
   }, [user.isProctor, currentModule.id]);

  // Show loading while fetching assignment
  if (!assignedIndices) {
    return React.createElement('div', { className: 'quiz-done', style: { textAlign: 'center' } },
      React.createElement('h2', null, tc('📺 Preparando tus tickets...', 'ui')),
      React.createElement('p', null, tc('Asignando casos de troubleshooting para tu sesion', 'ui'))
    );
  }

  var tickets = assignedIndices.map(function(i) { return allTickets[i]; }).filter(Boolean);
  var ticket = tickets[ticketIdx];

  if (!ticket) return React.createElement('div', { className: 'quiz-done' },
    React.createElement('h2', null, tc('📺 Sin tickets disponibles', 'ui')),
    React.createElement('p', null, tc('Este modulo aun no tiene tickets de troubleshooting.', 'ui'))
  );

  var handleSubmitAnswer = function() {
    if (!answer.trim() || submitted[ticket.id] || phaseExpired || grading) return;
    setGrading(true);
    var penalty = ticketPenalty[ticket.id] || 0;
    var effectiveMax = Math.max(0, (ticket.points || 500) - penalty);
    
    Api.gradeTicket({
      email: user.email,
      ticket_id: ticket.id,
      answer: answer.trim(),
      ticket_question: ticket.question || '',
      ticket_scenario: ticket.scenario || '',
      ticket_hint: ticket.hint || '',
      ticket_solution: ticket.solution || '',
      max_points: effectiveMax
    }).then(function(result) {
      var pts = Math.min(result.score || 0, effectiveMax);
      var newScore = (user.score || 0) + pts;
      var newSub = Object.assign({}, submitted); newSub[ticket.id] = true;
      setSubmitted(newSub);
      var adjustedResult = Object.assign({}, result, { score: pts, max_points: effectiveMax, penalty: penalty });
      var newGR = Object.assign({}, gradingResult); newGR[ticket.id] = adjustedResult;
      setGradingResult(newGR);
       var updatedUser = Object.assign({}, user, { score: newScore });
       onScore(pts);
       onUpdateUser(updatedUser);
       Api.updateScore(user.email, newScore, user.streak);
       // Save answer + AI result server-side for proctor review
       Api.saveTicketAnswer({
         email: user.email, ticket_id: ticket.id, module: currentModule.id,
         answer: answer.trim(), ai_score: pts, 
         ai_available: result.ai_available !== false, 
         ai_feedback: result.feedback || ''
       });
       setShowSolution(true);
       setGrading(false);
    }).catch(function() {
      // Fallback: 0 points — proctor must score manually
      var pts = 0;
      var newSub = Object.assign({}, submitted); newSub[ticket.id] = true;
      setSubmitted(newSub);
      var newGR = Object.assign({}, gradingResult); newGR[ticket.id] = {
        score: 0, max_points: effectiveMax, ai_available: false, penalty: penalty,
         feedback: tc('Evaluación automática no disponible. Consulta con el facilitador para calificación manual.', 'ui'),
        strengths: [], missed: []
      };
      setGradingResult(newGR);
      // Save the answer server-side so proctor can see it
      Api.saveTicketAnswer({
        email: user.email, ticket_id: ticket.id, module: currentModule.id,
        answer: answer.trim(), ai_score: 0, ai_available: false, ai_feedback: ''
      });
      setShowSolution(true);
      setGrading(false);
    });
  };

  var handlePowerUp = function(key) {
    // Apply the power-up effect
    if (key === 'packet') setShowHint(true);
    if (key === 'reauth') {
      // Cambio de Jugador: replace current ticket with a random NEW one from the full pool
      var usedIdxSet = {};
      assignedIndices.forEach(function(idx) { usedIdxSet[idx] = true; });
      var availableIndices = [];
      for (var ai = 0; ai < allTickets.length; ai++) {
        if (!usedIdxSet[ai]) availableIndices.push(ai);
      }
      if (availableIndices.length > 0) {
        var pickIdx = availableIndices[Math.floor(Math.random() * availableIndices.length)];
        var newIndices = assignedIndices.slice();
        newIndices[ticketIdx] = pickIdx;
        setAssignedIndices(newIndices);
        setShowHint(!!isProctor); setShowSolution(!!isProctor); setAnswer('');
      }
    }
    // Proctor: power-ups don't consume or penalize (testing only)
    if (isProctor) return;
    // Players: deduct 50 pts from this ticket's max score + mark as used
    var newPenalty = Object.assign({}, ticketPenalty);
    newPenalty[ticket.id] = (newPenalty[ticket.id] || 0) + 50;
    setTicketPenalty(newPenalty);
    var newPowerUps = Object.assign({}, user.powerUps);
    newPowerUps[key] = false;
    var updatedUser = Object.assign({}, user, { powerUps: newPowerUps });
    onUpdateUser(updatedUser);
    Api.savePowerUps(user.email, newPowerUps);
  };

  var sevColors = { critical: '#E74C3C', high: '#F39C12', medium: '#3498DB' };

  return React.createElement('div', { className: 'triage-phase' },
    React.createElement('div', { className: 'ticket-nav' },
       tickets.map(function(t, i) { return React.createElement('button', {
         key: t.id,
         className: 'ticket-tab' + (i === ticketIdx ? ' ticket-tab-active' : '') + (submitted[t.id] ? ' ticket-tab-done' : ''),
         onClick: function() { setTicketIdx(i); setShowHint(!!isProctor); setShowSolution(!!isProctor); setAnswer(''); setConfirmSubmit(null); }
       }, submitted[t.id] ? '✅ ' : '', t.id); })
    ),
    React.createElement(PowerUps, { user: user, onUse: handlePowerUp }),
    React.createElement('div', { className: 'ticket-card' },
      React.createElement('div', { className: 'ticket-header' },
        React.createElement('span', { className: 'ticket-id' }, ticket.id),
        React.createElement('span', { className: 'ticket-sev', style: { backgroundColor: sevColors[ticket.severity] } }, ticket.severity.toUpperCase()),
        React.createElement('span', { className: 'ticket-vertical' }, ticket.vertical),
        React.createElement('span', { className: 'ticket-domain' }, ticket.domain),
        React.createElement(FlagButton, {
          user: user, contentType: 'ticket', contentId: ticket.id,
          module: currentModule.id,
          contentSnapshot: { id: ticket.id, title: ticket.title, severity: ticket.severity, question: ticket.question, hint: ticket.hint }
        })
      ),
      React.createElement('h3', { className: 'ticket-title' }, ticket.title),
      React.createElement('div', { className: 'ticket-scenario' },
        React.createElement('h4', null, tc('📋 Escenario', 'ui')),
        ticket.scenario.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
      ),
      React.createElement('div', { className: 'ticket-symptoms' },
        React.createElement('h4', null, tc('🖥️ Evidencia Tecnica', 'ui')),
        React.createElement('pre', { className: 'code-block' }, ticket.symptoms)
      ),
      showHint && React.createElement('div', { className: 'ticket-hint' },
        React.createElement('h4', null, tc('🔍 Pista (Eagle Eye)', 'ui')),
        React.createElement('p', null, ticket.hint)
      ),
      React.createElement('div', { className: 'ticket-question' },
        React.createElement('h4', null, tc('❓ Pregunta', 'ui')),
        React.createElement('p', null, ticket.question)
      ),
        !submitted[ticket.id] && React.createElement('div', { className: 'ticket-answer' },
          React.createElement('textarea', {
            value: answer, onChange: function(e) { setAnswer(e.target.value); setConfirmSubmit(null); },
            placeholder: tc('Escribe la respuesta de tu equipo aqui...', 'ui'),
            className: 'answer-textarea', rows: 4
          }),
          // Confirmation flow: first click shows confirm, second click submits
          confirmSubmit === ticket.id
            ? React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' } },
                React.createElement('div', { style: { padding: '12px', background: 'rgba(255,165,0,0.1)', border: '1px solid #FFA500', borderRadius: 'var(--radius-sm)' } },
                   React.createElement('p', { style: { fontSize: '0.9rem', color: '#FFA500', fontWeight: 'bold', marginBottom: '4px' } }, tc('⚠️ ¿Estás seguro de enviar esta respuesta?', 'ui')),
                   React.createElement('p', { style: { fontSize: '0.8rem', color: 'var(--text-secondary)' } }, tc('Esta acción no se puede deshacer. Tu respuesta será evaluada y no podrás modificarla.', 'ui'))
                ),
                React.createElement('div', { style: { display: 'flex', gap: '8px' } },
                  React.createElement('button', {
                    className: 'btn-submit',
                    onClick: handleSubmitAnswer,
                    disabled: grading,
                    style: { background: 'var(--green)', flex: 1 }
                   }, grading ? tc('🤖 Evaluando con IA...', 'ui') : tc('✅ Confirmar Envío', 'ui')),
                  React.createElement('button', {
                    className: 'btn-submit',
                    onClick: function() { setConfirmSubmit(null); },
                    style: { background: 'transparent', border: '1px solid var(--border)', flex: 1 }
                   }, tc('↩ Cancelar', 'ui'))
                )
              )
            : React.createElement('button', { 
                className: 'btn-submit', 
                onClick: function() { setConfirmSubmit(ticket.id); },
                disabled: submitted[ticket.id] || !answer.trim() || phaseExpired || grading
              }, tc('📨 Enviar Respuesta', 'ui') + ' (' + tc('hasta', 'ui') + ' ' + Math.max(0, (ticket.points || 500) - (ticketPenalty[ticket.id] || 0)) + ' pts)' + ((ticketPenalty[ticket.id] || 0) > 0 ? ' [−' + (ticketPenalty[ticket.id] || 0) + ' ' + tc('por ayudas', 'ui') + ']' : ''))
        ),
        // When AI is not available — show warning directing to proctor
        submitted[ticket.id] && gradingResult[ticket.id] && gradingResult[ticket.id].ai_available === false && React.createElement('div', {
          style: { margin: '12px 0', padding: '16px', borderRadius: 'var(--radius-sm)', background: 'rgba(255,165,0,0.12)', border: '2px solid #FFA500' }
        },
          React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' } },
            React.createElement('span', { style: { fontSize: '1.5rem' } }, '⚠️'),
             React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', color: '#FFA500' } },
               tc('Evaluación Manual Requerida', 'ui'))
          ),
          React.createElement('p', { style: { fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: '1.5', margin: '8px 0' } },
             tc('La evaluación automática con IA no está disponible para este ticket. Tu respuesta fue guardada y el facilitador la calificará manualmente.', 'ui')),
           React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' } },
             tc('💡 Los puntos serán asignados por el facilitador usando la rúbrica de evaluación.', 'ui'))
        ),
        // Normal AI grading result display
        submitted[ticket.id] && gradingResult[ticket.id] && gradingResult[ticket.id].ai_available !== false && React.createElement('div', {
          style: { margin: '12px 0', padding: '16px', borderRadius: 'var(--radius-sm)', background: gradingResult[ticket.id].score >= (ticket.points || 500) * 0.7 ? 'rgba(0,200,83,0.1)' : gradingResult[ticket.id].score >= (ticket.points || 500) * 0.3 ? 'rgba(255,165,0,0.1)' : 'rgba(231,76,60,0.1)', border: '1px solid ' + (gradingResult[ticket.id].score >= (ticket.points || 500) * 0.7 ? 'var(--green)' : gradingResult[ticket.id].score >= (ticket.points || 500) * 0.3 ? '#FFA500' : 'var(--red-light)') }
        },
          React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' } },
            React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem' } },
               tc('🤖 Evaluación IA', 'ui')),
            React.createElement('span', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.3rem', color: 'var(--gold)' } },
               gradingResult[ticket.id].score + ' / ' + (gradingResult[ticket.id].max_points || 500) + ' ' + tc('Puntos', 'ui'))
          ),
          React.createElement('p', { style: { fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: '1.4', margin: '8px 0' } },
            gradingResult[ticket.id].feedback),
          gradingResult[ticket.id].strengths && gradingResult[ticket.id].strengths.length > 0 && React.createElement('div', { style: { marginTop: '8px' } },
             React.createElement('span', { style: { fontSize: '0.85rem', color: 'var(--green-light)', fontFamily: 'Oswald, sans-serif' } }, tc('✅ Aciertos:', 'ui')),
            React.createElement('ul', { style: { margin: '4px 0 0 16px', padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' } },
              gradingResult[ticket.id].strengths.map(function(s, i) { return React.createElement('li', { key: i }, s); })
            )
          ),
          gradingResult[ticket.id].missed && gradingResult[ticket.id].missed.length > 0 && React.createElement('div', { style: { marginTop: '8px' } },
             React.createElement('span', { style: { fontSize: '0.85rem', color: '#FFA500', fontFamily: 'Oswald, sans-serif' } }, tc('💡 Áreas de mejora:', 'ui')),
            React.createElement('ul', { style: { margin: '4px 0 0 16px', padding: 0, fontSize: '0.85rem', color: 'var(--text-secondary)' } },
              gradingResult[ticket.id].missed.map(function(m, i) { return React.createElement('li', { key: i }, m); })
            )
          )
        ),
       showSolution && React.createElement('div', { className: 'ticket-solution' },
          React.createElement('h4', null, tc('✅ Solucion de Referencia', 'ui')),
         ticket.solution.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); }),
         ticket.licensingAngle && React.createElement('div', { className: 'licensing-callout' },
            React.createElement('h5', null, tc('💳 Angulo de Licenciamiento', 'ui')),
           React.createElement('p', null, ticket.licensingAngle)
         )
       ),
       // Proctor Manual Scoring Section
       isProctor && React.createElement('div', {
         style: { marginTop: '24px', padding: '20px', background: 'rgba(30,144,255,0.08)', border: '2px solid var(--cisco-blue)', borderRadius: 'var(--radius-sm)' }
       },
         React.createElement('h3', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.4rem', color: 'var(--cisco-blue)', marginBottom: '12px' } },
            tc('🎓 Panel de Calificación Manual', 'ui') + ' — Ticket: ' + ticket.id),
         
          // Rubric guide
          React.createElement('div', { style: { marginBottom: '16px', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' } },
            React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1rem', marginBottom: '8px', color: 'var(--text-primary)' } }, '📏 Rúbrica de Evaluación'),
            React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.85rem' } },
              React.createElement('div', null, '🔴 ', React.createElement('strong', null, 'Débil (0-150 pts)'), ': No identifica el problema raíz o la respuesta es incorrecta'),
              React.createElement('div', null, '🟡 ', React.createElement('strong', null, 'Parcial (150-350 pts)'), ': Dirección correcta pero faltan pasos clave de solución'),
              React.createElement('div', null, '🟢 ', React.createElement('strong', null, 'Sólida (350-500 pts)'), ': Diagnóstico y solución correctos, demuestra conocimiento técnico')
            )
          ),

         // Player answers for current ticket
         loadingAnswers ? React.createElement('p', { style: { color: 'var(--text-secondary)' } }, 'Cargando respuestas...') :
         (function() {
           var ticketAnswers = playerAnswers.filter(function(a) { return a.ticket_id === ticket.id; });
           if (ticketAnswers.length === 0) {
             return React.createElement('p', { style: { color: 'var(--text-secondary)', fontStyle: 'italic' } }, 
               'Ningún jugador ha enviado respuesta para este ticket aún.');
           }
           return React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
              ticketAnswers.map(function(ans) {
                var scoreButtons = [
                  { pts: 0, label: '0', color: 'var(--red-light)' },
                  { pts: 75, label: '🔴 75', color: '#E74C3C' },
                  { pts: 150, label: '🔴 150', color: '#E74C3C' },
                  { pts: 250, label: '🟡 250', color: '#FFA500' },
                  { pts: 350, label: '🟡 350', color: '#FFA500' },
                  { pts: 425, label: '🟢 425', color: 'var(--green)' },
                  { pts: 500, label: '🟢 500', color: 'var(--green)' }
                ];
               var isScored = ans.proctor_scored || scoringStatus[ans.email + '_' + ans.ticket_id];
               return React.createElement('div', { 
                 key: ans.email + '_' + ans.ticket_id,
                 style: { padding: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid ' + (isScored ? 'var(--green)' : ans.ai_available ? 'rgba(255,255,255,0.1)' : '#FFA500'), borderRadius: '8px' }
               },
                 React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' } },
                   React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.95rem' } },
                     ans.player_name + ' (' + ans.player_team + ')'),
                   React.createElement('span', { style: { fontSize: '0.8rem', color: ans.ai_available ? 'var(--green-light)' : '#FFA500' } },
                     ans.ai_available ? '🤖 IA: ' + ans.ai_score + ' pts' : '⚠️ Sin calificación IA')
                 ),
                 React.createElement('div', { style: { background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '4px', fontSize: '0.85rem', color: 'var(--text-secondary)', maxHeight: '120px', overflowY: 'auto', marginBottom: '8px', whiteSpace: 'pre-wrap' } },
                   ans.answer),
                 ans.ai_feedback && React.createElement('p', { style: { fontSize: '0.8rem', color: 'var(--text-secondary)', fontStyle: 'italic', marginBottom: '8px' } },
                   '💬 IA: ' + ans.ai_feedback),
                 React.createElement('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' } },
                   React.createElement('span', { style: { fontSize: '0.8rem', color: 'var(--text-secondary)', marginRight: '4px' } }, 'Asignar:'),
                    scoreButtons.map(function(sb) {
                      var isSelected = ans.proctor_score === sb.pts || scoringStatus[ans.email + '_' + ans.ticket_id] === sb.pts;
                      return React.createElement('button', {
                        key: sb.pts,
                        style: { padding: '4px 10px', fontSize: '0.8rem', borderRadius: '4px', border: '1px solid ' + sb.color, background: isSelected ? 'rgba(255,255,255,0.15)' : 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontWeight: isSelected ? 'bold' : 'normal' },
                        onClick: function() {
                          Api.proctorScoreTicket(ans.email, ans.ticket_id, sb.pts).then(function(res) {
                            var newStatus = Object.assign({}, scoringStatus);
                            newStatus[ans.email + '_' + ans.ticket_id] = sb.pts;
                            setScoringStatus(newStatus);
                            Api.getTicketAnswers(currentModule.id).then(setPlayerAnswers).catch(function() {});
                          });
                        }
                      }, sb.label + ' pts');
                    }),
                   isScored && React.createElement('span', { style: { fontSize: '0.8rem', color: 'var(--green-light)', marginLeft: '8px' } }, '✅ Calificado')
                 )
               );
             })
           );
         })()
       )
    )
  );
}

// ============================================================
// GAME PLAN PHASE (Phase 3) — Team-based scenario selection
// Captain of lowest-scoring team picks first, ascending order.
// Each scenario can only be chosen by one team.
// ============================================================
function GamePlanPhase({ user, onScore, onUpdateUser, currentModule, phaseExpired }) {
  var briefs = currentModule.data.briefs;
  var isProctor = user.isProctor;
  const [gpStatus, setGpStatus] = useState(null);
  const [selectMsg, setSelectMsg] = useState('');
  const [uploads, setUploads] = useState(user.bomUploads || {});
  const [briefIdx, setBriefIdx] = useState(0);
  var initGold = {};
  if (isProctor) { briefs.forEach(function(b) { initGold[b.id] = true; }); }
  const [showGold, setShowGold] = useState(initGold);
  var fileInputRef = useRef(null);
  var BOM_RUBRIC = currentModule.bomRubric || [];

  // Poll game plan status
  useEffect(function() {
    var load = function() {
      Api.getGamePlanStatus().then(setGpStatus).catch(function() {});
    };
    load();
    var interval = setInterval(load, 2000);
    return function() { clearInterval(interval); };
  }, []);

  if (!gpStatus) {
    return React.createElement('div', { className: 'quiz-done', style: { textAlign: 'center' } },
      React.createElement('h2', null, '📋 Cargando Game Plan...'),
      React.createElement('p', null, 'Preparando la seleccion de escenarios')
    );
  }

  // Find my team's selection
  var myTeamId = user.team;
  var mySelection = gpStatus.selections.find(function(s) { return s.team_id === myTeamId; });
  var takenIndices = gpStatus.selections.map(function(s) { return s.scenario_index; });
  var isMyTurn = gpStatus.current_turn === myTeamId && user.isCaptain;
  var currentTurnTeam = TEAMS.find(function(t) { return t.id === gpStatus.current_turn || t.name === gpStatus.current_turn; });

  // Helper to find team info
  var teamOf = function(teamId) { return TEAMS.find(function(t) { return t.id === teamId || t.name === teamId; }) || { name: teamId, emoji: '⚽' }; };

  var handleSelectScenario = function(scenarioIdx) {
    if (!user.isCaptain || phaseExpired) return;
    setSelectMsg('Seleccionando...');
    Api.selectGamePlanScenario(user.email, scenarioIdx).then(function() {
      setSelectMsg('Escenario seleccionado!');
      setTimeout(function() { setSelectMsg(''); }, 3000);
    }).catch(function(err) {
      setSelectMsg('Error: ' + err.message);
      setTimeout(function() { setSelectMsg(''); }, 4000);
    });
  };

  var handleUpload = function(briefId) {
    if (phaseExpired) return;
    var newUploads = Object.assign({}, uploads); newUploads[briefId] = { timestamp: new Date().toISOString(), status: 'pending' };
    setUploads(newUploads);
    var pts = 500;
    var newScore = (user.score || 0) + pts;
    var updatedUser = Object.assign({}, user, { score: newScore, bomUploads: newUploads });
    onScore(pts);
    onUpdateUser(updatedUser);
    Api.updateScore(user.email, newScore, user.streak);
    Api.saveBomUploads(user.email, newUploads);
  };

  // SCENARIO SELECTION PHASE — team hasn't chosen yet
  if (!mySelection && !isProctor) {
    return React.createElement('div', { className: 'gameplan-phase' },
      React.createElement('h2', { style: { fontFamily: 'Bebas Neue, sans-serif', textAlign: 'center', marginBottom: '16px' } }, '📋 Seleccion de Escenario'),
      React.createElement('p', { style: { textAlign: 'center', color: 'var(--text-muted)', marginBottom: '20px' } },
        'Cada equipo elige un escenario de cliente. El equipo con menos puntos elige primero.'),
      selectMsg && React.createElement('p', { style: { textAlign: 'center', color: selectMsg.includes('Error') ? 'var(--red-light)' : 'var(--green-light)', fontFamily: 'Oswald, sans-serif', marginBottom: '12px' } }, selectMsg),
      // Turn indicator
      React.createElement('div', { style: { textAlign: 'center', marginBottom: '20px', padding: '16px', background: isMyTurn ? 'rgba(0,200,83,0.1)' : 'rgba(4,159,217,0.05)', border: '1px solid ' + (isMyTurn ? 'var(--green)' : 'var(--border)'), borderRadius: 'var(--radius-sm)' } },
        gpStatus.all_selected
          ? React.createElement('p', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem' } }, '✅ Todos los equipos han seleccionado. Esperando inicio de fase...')
          : isMyTurn
            ? React.createElement('p', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.2rem', color: 'var(--green-light)' } }, '🎯 Es tu turno, capitan! Selecciona un escenario para tu equipo.')
            : React.createElement('p', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem' } },
                currentTurnTeam
                  ? currentTurnTeam.emoji + ' ' + currentTurnTeam.name + ' esta eligiendo...'
                  : 'Esperando turno...'
              )
      ),
      // Turn order display
      React.createElement('div', { style: { marginBottom: '20px' } },
        React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', marginBottom: '8px' } }, '📊 Orden de seleccion (menor puntaje primero)'),
        React.createElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' } },
          gpStatus.turn_order.map(function(t, i) {
            var team = teamOf(t.team_id);
            var hasSelected = gpStatus.selections.some(function(s) { return s.team_id === t.team_id; });
            var isCurrent = t.team_id === gpStatus.current_turn;
            return React.createElement('div', {
              key: t.team_id,
              style: { padding: '8px 14px', borderRadius: 'var(--radius-sm)', background: hasSelected ? 'rgba(0,200,83,0.1)' : isCurrent ? 'rgba(255,165,0,0.1)' : 'var(--bg-secondary)', border: '1px solid ' + (hasSelected ? 'var(--green)' : isCurrent ? '#FFA500' : 'var(--border)'), textAlign: 'center', minWidth: '100px' }
            },
              React.createElement('div', { style: { fontSize: '1.2rem' } }, team.emoji),
              React.createElement('div', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' } }, team.name),
              React.createElement('div', { style: { fontSize: '0.75rem', color: 'var(--gold)' } }, t.total_score.toLocaleString() + ' pts'),
              React.createElement('div', { style: { fontSize: '0.75rem', color: hasSelected ? 'var(--green-light)' : isCurrent ? '#FFA500' : 'var(--text-muted)' } },
                hasSelected ? '✅ Seleccionado' : isCurrent ? '👉 Eligiendo' : '⏳ Esperando'
              )
            );
          })
        )
      ),
      // Scenario cards for selection
      isMyTurn && React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' } },
        briefs.map(function(b, i) {
          var isTaken = takenIndices.includes(i);
          var takenBy = gpStatus.selections.find(function(s) { return s.scenario_index === i; });
          var takenTeam = takenBy ? teamOf(takenBy.team_id) : null;
          return React.createElement('div', {
            key: b.id,
            style: { padding: '16px', background: isTaken ? 'rgba(100,100,100,0.1)' : 'var(--bg-card)', border: '1px solid ' + (isTaken ? 'var(--border)' : 'var(--cisco-blue)'), borderRadius: 'var(--radius-sm)', opacity: isTaken ? 0.5 : 1, cursor: isTaken ? 'not-allowed' : 'pointer', transition: 'all 0.2s' },
            onClick: function() { if (!isTaken) handleSelectScenario(i); }
          },
            React.createElement('div', { style: { fontSize: '2rem', textAlign: 'center', marginBottom: '8px' } }, b.logo),
            React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', textAlign: 'center', marginBottom: '4px' } }, b.client),
            React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', textAlign: 'center' } }, b.industry),
            React.createElement('div', { style: { display: 'flex', justifyContent: 'space-around', margin: '8px 0', fontSize: '0.8rem' } },
              React.createElement('span', null, b.endpoints + ' endpoints'),
              React.createElement('span', null, b.budget)
            ),
            isTaken
              ? React.createElement('p', { style: { textAlign: 'center', fontFamily: 'Oswald, sans-serif', color: 'var(--text-muted)' } }, '🔒 ' + takenTeam.emoji + ' ' + takenTeam.name)
              : React.createElement('button', {
                  style: { width: '100%', background: 'var(--cisco-blue)', color: 'white', border: 'none', padding: '10px', borderRadius: 'var(--radius-sm)', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', cursor: 'pointer' }
                }, '📋 Seleccionar este escenario')
          );
        })
      ),
      // Not captain — just show wait message
      !isMyTurn && !gpStatus.all_selected && !user.isCaptain && React.createElement('p', { style: { textAlign: 'center', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '16px' } },
        'Solo el capitan de tu equipo puede seleccionar el escenario.'
      )
    );
  }

  // WORKING PHASE — team has chosen (or proctor sees all)
  var myBriefIdx = mySelection ? mySelection.scenario_index : 0;
  var brief = isProctor ? briefs[0] : briefs[myBriefIdx];
  var displayBriefs = isProctor ? briefs : (mySelection ? [briefs[myBriefIdx]] : []);
  var displayBrief = displayBriefs[briefIdx] || brief;

  if (!displayBrief) return React.createElement('div', { className: 'quiz-done' },
    React.createElement('h2', null, '📋 Sin briefs disponibles'),
    React.createElement('p', null, 'Este modulo aun no tiene briefs de cliente.')
  );

  return React.createElement('div', { className: 'gameplan-phase' },
    // Show which scenario this team got
    !isProctor && mySelection && React.createElement('div', { style: { textAlign: 'center', marginBottom: '16px', padding: '12px', background: 'rgba(0,200,83,0.05)', border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)' } },
      React.createElement('p', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--green-light)' } }, '✅ Tu equipo selecciono: ' + displayBrief.logo + ' ' + displayBrief.client)
    ),
    // Proctor: show all briefs with tabs and which team has each
    isProctor && React.createElement('div', null,
      React.createElement('div', { style: { marginBottom: '12px', padding: '10px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' } },
        React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', marginBottom: '8px' } }, '📋 Asignaciones de Escenarios'),
        gpStatus.selections.length === 0
          ? React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '0.85rem' } }, 'Ningun equipo ha seleccionado aun.')
          : React.createElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
              gpStatus.selections.map(function(s) {
                var team = teamOf(s.team_id);
                var b = briefs[s.scenario_index];
                return React.createElement('span', { key: s.team_id, style: { padding: '4px 10px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' } },
                  team.emoji + ' ' + team.name + ' → ' + (b ? b.logo + ' ' + b.client : 'Escenario ' + (s.scenario_index + 1))
                );
              })
            )
      ),
      React.createElement('div', { className: 'brief-nav' },
        briefs.map(function(b, i) { return React.createElement('button', {
          key: b.id,
          className: 'brief-tab' + (i === briefIdx ? ' brief-tab-active' : '') + (uploads[b.id] ? ' brief-tab-done' : ''),
          onClick: function() { setBriefIdx(i); }
        }, b.logo + ' ' + b.client); })
      )
    ),
    React.createElement('div', { className: 'brief-card' },
      React.createElement('div', { className: 'brief-header' },
        React.createElement('span', { className: 'brief-logo' }, displayBrief.logo),
        React.createElement('div', null,
          React.createElement('h3', null, displayBrief.client),
          React.createElement('span', { className: 'brief-industry' }, displayBrief.industry)
        )
      ),
      React.createElement('div', { className: 'brief-stats' },
        React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.employees), React.createElement('span', null, 'Empleados')),
        React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.sites), React.createElement('span', null, 'Sitios')),
        React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.endpoints), React.createElement('span', null, 'Endpoints')),
        React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.budget), React.createElement('span', null, 'Presupuesto'))
      ),
      React.createElement('div', { className: 'brief-context' },
        React.createElement('h4', null, tc('📖 Contexto del Cliente', 'ui')),
        displayBrief.context.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
      ),
      React.createElement('div', { className: 'brief-section' },
        React.createElement('h4', null, tc('🔴 Pain Points', 'ui')),
        React.createElement('ul', null, displayBrief.painPoints.map(function(p, i) { return React.createElement('li', { key: i }, p); }))
      ),
      React.createElement('div', { className: 'brief-section' },
        React.createElement('h4', null, tc('⚠️ Restricciones', 'ui')),
        React.createElement('ul', null, displayBrief.constraints.map(function(c, i) { return React.createElement('li', { key: i }, c); }))
      ),
      React.createElement('div', { className: 'brief-trick' },
        React.createElement('h4', null, tc('🎯 Requerimiento Especial', 'ui')),
        React.createElement('p', null, displayBrief.trickRequirement)
      ),
      displayBrief.licensingRequirements && React.createElement('div', { className: 'brief-licensing' },
        React.createElement('h4', null, tc('💳 Guia de Licenciamiento', 'ui')),
        React.createElement('p', null, displayBrief.licensingRequirements.description),
        React.createElement('div', { className: 'lic-details' },
          React.createElement('span', null, tc('Tier esperado: ', 'ui'), React.createElement('strong', null, displayBrief.licensingRequirements.expectedTier)),
          React.createElement('span', null, tc('Endpoints: ', 'ui'), React.createElement('strong', null, displayBrief.licensingRequirements.endpointCount.toLocaleString())),
          displayBrief.licensingRequirements.deviceAdmin !== undefined && React.createElement('span', null, tc('Device Admin: ', 'ui'), React.createElement('strong', null, displayBrief.licensingRequirements.deviceAdmin ? tc('Si', 'ui') + ' (' + displayBrief.licensingRequirements.deviceAdminDevices + ' ' + tc('dispositivos', 'ui') + ')' : 'No')),
          React.createElement('span', null, tc('Termino: ', 'ui'), React.createElement('strong', null, displayBrief.licensingRequirements.subscriptionTerm))
        )
      ),
      // BOM Rubric
      BOM_RUBRIC.length > 0 && React.createElement('div', { className: 'bom-rubric' },
        React.createElement('h4', null, tc('📊 Rubrica de Evaluacion del BOM', 'ui')),
        React.createElement('table', { className: 'rubric-table' },
          React.createElement('thead', null,
            React.createElement('tr', null,
              React.createElement('th', null, tc('Categoria', 'ui')),
              React.createElement('th', null, tc('Puntos', 'ui')),
              React.createElement('th', null, tc('Que Evaluamos', 'ui'))
            )
          ),
          React.createElement('tbody', null,
            BOM_RUBRIC.map(function(r, i) { return React.createElement('tr', { key: i },
              React.createElement('td', null, r.category),
              React.createElement('td', { className: 'rubric-pts' }, r.points),
              React.createElement('td', null, r.check)
            ); }),
            React.createElement('tr', { className: 'rubric-penalty' },
              React.createElement('td', null, tc('Penalizaciones', 'ui')),
              React.createElement('td', null, tc('-10 c/u', 'ui')),
              React.createElement('td', null, tc('Items criticos faltantes, SKUs incorrectos, sin HA, tier de licencia equivocado', 'ui'))
            )
          )
        )
      ),
      // BOM Upload
      React.createElement('div', { className: 'bom-upload-section' },
        React.createElement('h4', null, tc('📤 Subir BOM (.xlsx, .xls, .csv)', 'ui')),
        uploads[displayBrief.id]
          ? React.createElement('div', { className: 'upload-done' },
              React.createElement('span', null, tc('✅ BOM enviado', 'ui')),
              React.createElement('span', null, uploads[displayBrief.id].timestamp),
              React.createElement('span', { className: 'upload-status' }, tc('⏳ Pendiente de revision', 'ui'))
            )
          : React.createElement('div', { className: 'upload-area' },
              React.createElement('input', {
                ref: fileInputRef, type: 'file',
                accept: '.xlsx,.xls,.csv',
                style: { display: 'none' },
                onChange: function() { handleUpload(displayBrief.id); }
              }),
              React.createElement('button', {
                className: 'upload-btn',
                onClick: function() { if (fileInputRef.current) fileInputRef.current.click(); }
              }, tc('📎 Seleccionar archivo BOM — +500 pts al subir', 'ui'))
            )
      ),
      // Gold Standard Toggle
      displayBrief.goldStandardBom && React.createElement('div', { className: 'gold-standard' },
        React.createElement('button', {
          className: 'gold-toggle',
          onClick: function() { var g = Object.assign({}, showGold); g[displayBrief.id] = !g[displayBrief.id]; setShowGold(g); }
        }, (showGold[displayBrief.id] ? '🔽' : '▶️') + ' ' + tc('BOM de Referencia (Solo Facilitador)', 'ui')),
        showGold[displayBrief.id] && React.createElement('div', { className: 'gold-content' },
          React.createElement('div', null, React.createElement('h5', null, tc('🖥️ Nodos/Appliances', 'ui')), React.createElement('p', null, displayBrief.goldStandardBom.iseNodes)),
          React.createElement('div', null, React.createElement('h5', null, tc('💳 Licenciamiento', 'ui')), React.createElement('p', null, displayBrief.goldStandardBom.licensing)),
          React.createElement('div', null, React.createElement('h5', null, tc('🔗 Integracion', 'ui')), React.createElement('p', null, displayBrief.goldStandardBom.integration)),
          React.createElement('div', null, React.createElement('h5', null, tc('⚠️ Errores Comunes', 'ui')), React.createElement('ul', null, displayBrief.goldStandardBom.commonMistakes.map(function(m, i) { return React.createElement('li', { key: i }, m); })))
        )
      )
    )
  );
}

// ============================================================
// ZONA MIXTA PHASE (Phase 4) — reads from currentModule
// ============================================================
function ZonaMixtaPhase({ user, currentModule, phaseExpired }) {
  var curveballs = currentModule.data.curveballs;
  const [cbIdx, setCbIdx] = useState(0);
  var isProctor = user.isProctor;
  const [showStrong, setShowStrong] = useState(!!isProctor);
  const [showWeak, setShowWeak] = useState(!!isProctor);
  const [varAwards, setVarAwards] = useState({});
  var cb = curveballs[cbIdx];

  if (!cb) return React.createElement('div', { className: 'quiz-done' },
    React.createElement('h2', null, tc('🎙️ Sin escenarios disponibles', 'ui')),
    React.createElement('p', null, tc('Este modulo aun no tiene escenarios de Zona Mixta.', 'ui'))
  );

  var handleScore = function(teamId, pts, label) {
    // Get all players for this team from server and award points
    // Handle team ID duality: teamId could be short ('tri') or full ('El Tri')
    var teamInfo = TEAMS.find(function(t) { return t.id === teamId || t.name === teamId; });
    Api.getLeaderboard().then(function(lb) {
      var teamPlayers = lb.filter(function(p) {
        return teamInfo ? (p.team === teamInfo.id || p.team === teamInfo.name) : p.team === teamId;
      });
      teamPlayers.forEach(function(p) { Api.awardPoints(p.email, pts); });
    });
    var awards = Object.assign({}, varAwards);
    awards[cbIdx + '-' + teamId] = label + ' (+' + pts + ' pts)';
    setVarAwards(awards);
  };

  return React.createElement('div', { className: 'curveball-phase' },
    React.createElement('div', { className: 'cb-counter' },
      tc('Escenario ', 'ui') + (cbIdx + 1) + ' / ' + curveballs.length
    ),
    React.createElement('div', { className: 'cb-nav' },
      React.createElement('button', { className: 'cb-prev', disabled: cbIdx === 0, onClick: function() { setCbIdx(cbIdx - 1); setShowStrong(!!isProctor); setShowWeak(!!isProctor); } }, tc('← Anterior', 'ui')),
      React.createElement('button', { className: 'cb-next', disabled: cbIdx === curveballs.length - 1, onClick: function() { setCbIdx(cbIdx + 1); setShowStrong(!!isProctor); setShowWeak(!!isProctor); } }, tc('Siguiente →', 'ui'))
    ),
    React.createElement('div', { className: 'cb-card' },
      React.createElement('div', { className: 'cb-scenario' },
        React.createElement('div', { className: 'cb-icon' }, '🎯'),
        React.createElement('p', { className: 'cb-text' }, cb.text)
      ),
      React.createElement('div', { className: 'cb-context' },
        React.createElement('small', null, tc('📋 Contexto para facilitador: ', 'ui') + cb.context)
      ),
      React.createElement('div', { className: 'cb-scoring' },
        React.createElement('span', { className: 'score-weak' }, tc('Débil: +100', 'ui')),
        React.createElement('span', { className: 'score-partial' }, tc('Parcial: +250', 'ui')),
        React.createElement('span', { className: 'score-solid' }, tc('Sólida: +500', 'ui'))
      ),
      isProctor && React.createElement('div', { className: 'proctor-var-scoring' },
        React.createElement('h4', null, tc('🎓 Asignar Puntos Zona Mixta a Equipos', 'ui')),
         TEAMS.map(function(t) { return React.createElement('div', { key: t.id, className: 'var-score-team-row' },
          React.createElement('span', null, t.emoji + ' ' + t.name),
          React.createElement('button', { className: 'var-score-btn weak-btn', onClick: function() { handleScore(t.id, 100, tc('Débil', 'ui')); } }, tc('Débil', 'ui') + ' +100'),
          React.createElement('button', { className: 'var-score-btn partial-btn', onClick: function() { handleScore(t.id, 250, tc('Parcial', 'ui')); } }, tc('Parcial', 'ui') + ' +250'),
          React.createElement('button', { className: 'var-score-btn solid-btn', onClick: function() { handleScore(t.id, 500, tc('Sólida', 'ui')); } }, tc('Sólida', 'ui') + ' +500'),
          varAwards[cbIdx + '-' + t.id] && React.createElement('span', { className: 'var-awarded' }, '✅ ' + varAwards[cbIdx + '-' + t.id])
        ); })
      ),
      React.createElement('div', { className: 'cb-toggles' },
        React.createElement('button', { className: 'cb-toggle-btn strong', onClick: function() { setShowStrong(!showStrong); } },
          (showStrong ? '🔽' : '▶️') + ' ' + tc('Respuesta Fuerte (Referencia)', 'ui')),
        showStrong && React.createElement('div', { className: 'cb-response strong-resp' },
          cb.strongResponse.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
        ),
        React.createElement('button', { className: 'cb-toggle-btn weak', onClick: function() { setShowWeak(!showWeak); } },
          (showWeak ? '🔽' : '▶️') + ' ' + tc('Errores Comunes a Evitar', 'ui')),
        showWeak && React.createElement('div', { className: 'cb-response weak-resp' },
          React.createElement('p', null, cb.weakResponse)
        )
      )
    )
  );
}

// ============================================================
// CAPTAIN & DRAFT MANAGER — Proctor controls for draft setup
// ============================================================
function CaptainDraftManager({ gamePhase }) {
  const [players, setPlayers] = useState([]);
  const [teamsData, setTeamsData] = useState({});
  const [draftStatus, setDraftStatus] = useState({});
  const [draftMsg, setDraftMsg] = useState('');
  const [showSetup, setShowSetup] = useState(true);
  const [musicUrlInput, setMusicUrlInput] = useState('');
  const [musicSaved, setMusicSaved] = useState(false);
  const [musicFilename, setMusicFilename] = useState('');
  const [musicUploading, setMusicUploading] = useState(false);

  useEffect(function() {
    var load = function() {
      Promise.all([
        Api.getAllPlayers(),
        Api.getTeams(),
        Api.getDraftStatus()
      ]).then(function(results) {
        setPlayers(results[0].filter(function(p) { return !p.isProctor; }));
        setTeamsData(results[1]);
        setDraftStatus(results[2]);
      }).catch(function() {});
    };
    load();
    var interval = setInterval(load, 2000);
    return function() { clearInterval(interval); };
  }, []);

  // Load existing music file info
  useEffect(function() {
    Api.getDraftMusic().then(function(res) {
      if (res.hasMusic) setMusicFilename(res.filename);
    }).catch(function() {});
  }, []);

  var unassignedPlayers = players.filter(function(p) { return !p.team && !p.isCaptain; });
  var captains = players.filter(function(p) { return p.isCaptain; });

  var handleSetCaptain = function(email, teamId) {
    Api.setCaptain(email, teamId).then(function() {
      setDraftMsg(tc('Capitan asignado a ', 'ui') + teamId);
      setTimeout(function() { setDraftMsg(''); }, 2000);
    }).catch(function(err) {
      setDraftMsg('Error: ' + err.message);
    });
  };

  var handleRemoveCaptain = function(email, teamId) {
    Api.removeCaptain(email, teamId).then(function() {
      setDraftMsg(tc('Capitan removido', 'ui'));
      setTimeout(function() { setDraftMsg(''); }, 2000);
    });
  };

  var handleStartDraft = function() {
    Api.startDraft().then(function() {
      setDraftMsg(tc('Draft iniciado!', 'ui'));
    }).catch(function(err) {
      setDraftMsg('Error: ' + err.message);
    });
  };

  var handleSetPlaying = function() {
    Api.setGamePhase('playing');
  };

  if (gamePhase === 'playing') {
    return React.createElement('div', { className: 'proctor-section', style: { marginBottom: '16px' } },
      React.createElement('div', { style: { padding: '12px', background: 'rgba(46,204,113,0.1)', border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)' } },
        React.createElement('span', null, tc('✅ Equipos formados — Juego en progreso', 'ui'))
      )
    );
  }

  return React.createElement('div', { className: 'proctor-section', style: { marginBottom: '16px' } },
    React.createElement('button', {
      className: 'proctor-section-toggle',
      onClick: function() { setShowSetup(!showSetup); }
    }, (showSetup ? '🔽' : '▶️') + ' ' + tc('⚽ Configuracion de Equipos y Draft', 'ui')),

    showSetup && React.createElement('div', { style: { marginTop: '12px' } },
      // Status message
      draftMsg && React.createElement('p', { style: { color: 'var(--gold-bright)', fontSize: '0.9rem', marginBottom: '8px' } }, draftMsg),

      // Registered player count
      React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '12px' } },
        players.length + ' ' + tc('jugadores registrados', 'ui') + ' · ' + captains.length + '/5 ' + tc('capitanes asignados', 'ui') + ' · ' + unassignedPlayers.length + ' ' + tc('sin equipo', 'ui')
      ),

      // Captain assignment per team
      React.createElement('div', { style: { display: 'grid', gap: '8px', marginBottom: '16px' } },
        TEAMS.map(function(team) {
          var td = teamsData[team.id] || teamsData[team.name];
          var captain = td && td.captain;
          var availablePlayers = players.filter(function(p) { return !p.isCaptain && !p.isProctor && !p.team; });

          return React.createElement('div', {
            key: team.id,
            style: { display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid ' + team.color }
          },
            React.createElement('span', { style: { fontSize: '1.2rem', width: '30px' } }, team.emoji),
            React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', width: '160px', color: 'var(--text-primary)' } }, team.name),
            captain
              ? React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', flex: 1 } },
                  React.createElement('span', { style: { color: 'var(--gold-bright)' } }, '⭐ ' + captain.name),
                  React.createElement('button', {
                    style: { fontSize: '0.75rem', padding: '2px 8px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: '4px', color: 'var(--text-muted)', cursor: 'pointer' },
                    onClick: function() { handleRemoveCaptain(captain.email, team.id); }
                  }, tc('✕ Quitar', 'ui'))
                )
              : React.createElement('select', {
                  style: { flex: 1, background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)', borderRadius: '4px', padding: '6px', fontFamily: 'Barlow, sans-serif' },
                  value: '',
                  onChange: function(e) { if (e.target.value) handleSetCaptain(e.target.value, team.id); }
                },
                  React.createElement('option', { value: '' }, tc('-- Seleccionar capitan --', 'ui')),
                  availablePlayers.map(function(p) {
                    return React.createElement('option', { key: p.email, value: p.email }, p.name + ' (' + p.email.split('@')[0] + ')');
                  })
                )
          );
        })
      ),

      // Draft control buttons
      // Music file upload for draft
      gamePhase === 'registration' && React.createElement('div', { style: { marginTop: '12px', marginBottom: '12px' } },
        React.createElement('label', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.95rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '6px' } }, tc('🎵 Musica del Draft', 'ui')),
        musicFilename
          ? React.createElement('div', { className: 'draft-music-input' },
              React.createElement('span', { style: { color: 'var(--green-light)', fontFamily: 'Barlow, sans-serif' } }, '✅ ' + musicFilename),
              React.createElement('button', {
                style: { background: 'var(--red)', border: 'none', color: 'white', padding: '6px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' },
                onClick: function() {
                  Api.deleteDraftMusic().then(function() {
                    setMusicFilename('');
                    setDraftMsg(tc('🎵 Musica eliminada', 'ui'));
                    setTimeout(function() { setDraftMsg(''); }, 2000);
                  });
                }
              }, tc('🗑️ Quitar', 'ui'))
            )
          : React.createElement('div', { className: 'draft-music-input' },
              React.createElement('input', {
                type: 'file',
                accept: 'audio/*,video/mp4,video/webm',
                style: { flex: 1, color: 'var(--text-secondary)', fontFamily: 'Barlow, sans-serif', fontSize: '0.9rem' },
                onChange: function(e) {
                  var file = e.target.files && e.target.files[0];
                  if (!file) return;
                  setMusicUploading(true);
                  Api.uploadDraftMusic(file).then(function(res) {
                    setMusicFilename(res.filename);
                    setMusicUploading(false);
                    setDraftMsg(tc('🎵 Musica subida: ', 'ui') + res.filename);
                    setTimeout(function() { setDraftMsg(''); }, 2000);
                  }).catch(function(err) {
                    setMusicUploading(false);
                    setDraftMsg(tc('Error subiendo archivo: ', 'ui') + err.message);
                  });
                }
              }),
              musicUploading && React.createElement('span', { style: { color: 'var(--gold)', fontFamily: 'Oswald, sans-serif' } }, tc('⏳ Subiendo...', 'ui'))
            ),
        React.createElement('p', { style: { fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' } },
          tc('Sube un MP3, M4A, WAV o MP4. Se reproducira en todos los browsers al iniciar el draft.', 'ui'))
      ),

      gamePhase === 'registration' && React.createElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        React.createElement('button', {
          style: { background: captains.length === 5 ? 'linear-gradient(135deg, #006847, #2ECC71)' : 'var(--bg-tertiary)', color: captains.length === 5 ? 'white' : 'var(--text-muted)', border: 'none', padding: '12px 24px', borderRadius: 'var(--radius-sm)', cursor: captains.length === 5 ? 'pointer' : 'not-allowed', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', fontWeight: 700 },
          disabled: captains.length !== 5,
          onClick: handleStartDraft
        }, tc('🏁 Iniciar Draft', 'ui') + ' (' + captains.length + '/5 ' + tc('capitanes', 'ui') + ')')
      ),

      gamePhase === 'draft' && React.createElement('div', { style: { padding: '12px', background: 'rgba(255,215,0,0.1)', border: '1px solid var(--gold)', borderRadius: 'var(--radius-sm)' } },
        React.createElement('span', null, tc('⚽ Draft en progreso — Ronda ', 'ui') + (draftStatus.round || '?'))
      ),

      // Manual "start playing" button if draft completed but game_phase still draft
      draftStatus.active === false && gamePhase === 'draft' && React.createElement('button', {
        style: { marginTop: '8px', background: 'linear-gradient(135deg, #006847, #2ECC71)', color: 'white', border: 'none', padding: '12px 24px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem' },
        onClick: handleSetPlaying
      }, tc('▶️ Comenzar Juego', 'ui'))
    )
  );
}

// ============================================================
// PROCTOR DASHBOARD — Fetches ALL player data from server
// ============================================================
function ProctorDashboard({ user, currentModule, onResetGame, gamePhase }) {
  const [players, setPlayers] = useState([]);
  const [expandedEmail, setExpandedEmail] = useState(null);
  const [editingCodes, setEditingCodes] = useState({});
  const [customCodes, setCustomCodes] = useState({});
  const [codeMsg, setCodeMsg] = useState('');
  const [resetMsg, setResetMsg] = useState('');
  const [showCodes, setShowCodes] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmDraftReset, setConfirmDraftReset] = useState(false);
  const [feedbackList, setFeedbackList] = useState([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportMsg, setReportMsg] = useState('');
  const [showGameMetrics, setShowGameMetrics] = useState(false);
  const [gameMetrics, setGameMetrics] = useState(null);

  // Poll all players from server
  useEffect(function() {
    var load = function() {
      Api.getAllPlayers().then(function(all) {
        // Filter out proctors for the player list
        setPlayers(all.filter(function(p) { return !p.isProctor; }));
      }).catch(function() {});
    };
    load();
    var interval = setInterval(load, 2000);
    return function() { clearInterval(interval); };
  }, []);

  // Poll feedback when section is open
  useEffect(function() {
    if (!showFeedback) return;
    var load = function() {
      Api.getAllFeedback().then(setFeedbackList).catch(function() {});
    };
    load();
    var interval = setInterval(load, 5000);
    return function() { clearInterval(interval); };
  }, [showFeedback]);

  // Load custom codes
  useEffect(function() {
    Api.getCustomCodes().then(setCustomCodes).catch(function() {});
  }, []);

  var teamOf = function(teamId) { return TEAMS.find(function(t) { return t.id === teamId || t.name === teamId; }) || TEAMS[0]; };

  var getModuleCode = function(modId) {
    if (customCodes[modId]) return customCodes[modId];
    var mod = GAME_MODULES[modId];
    return mod ? mod.proctorCode : '';
  };
  var getMasterCode = function() { return customCodes._master || MODULE_MASTER_CODE; };

  var teamScores = {};
  TEAMS.forEach(function(t) { teamScores[t.id] = { team: t, players: [], total: 0 }; });
  players.forEach(function(p) {
    var resolved = teamOf(p.team);
    if (resolved && teamScores[resolved.id]) {
      teamScores[resolved.id].players.push(p);
      teamScores[resolved.id].total += p.score || 0;
    }
  });
  var sortedTeams = Object.values(teamScores).sort(function(a, b) { return b.total - a.total; });

  // --- Code Management ---
  var handleCodeChange = function(key, val) {
    var c = Object.assign({}, editingCodes);
    c[key] = val.toUpperCase();
    setEditingCodes(c);
  };
  var handleSaveCode = function(key) {
    var newCode = (editingCodes[key] || '').trim().toUpperCase();
    if (!newCode || newCode.length < 3) {
      setCodeMsg(tc('El codigo debe tener al menos 3 caracteres', 'ui'));
      setTimeout(function() { setCodeMsg(''); }, 3000);
      return;
    }
    Api.setModuleCode(key, newCode).then(function(codes) {
      setCustomCodes(codes);
      var c = Object.assign({}, editingCodes);
      delete c[key];
      setEditingCodes(c);
      setCodeMsg(tc('Codigo actualizado: ', 'ui') + newCode);
      setTimeout(function() { setCodeMsg(''); }, 3000);
    });
  };

  // --- Player Reset Handlers (server-side, works for ANY player) ---
  var handleResetPowerUp = function(email, puKey, puName) {
    Api.resetPowerUp(email, puKey).then(function() {
      setResetMsg(tc('Power-up "', 'ui') + puName + tc('" restaurado para ', 'ui') + email);
      setTimeout(function() { setResetMsg(''); }, 3000);
    });
  };
  var handleResetAllPowerUps = function(email) {
    Api.resetAllPowerUps(email).then(function() {
      setResetMsg(tc('Todos los power-ups restaurados para ', 'ui') + email);
      setTimeout(function() { setResetMsg(''); }, 3000);
    });
  };
  var handleRequeueQuestion = function(email, qId, pts, qLabel) {
    Api.requeueQuestion(email, qId, pts).then(function() {
      setResetMsg(tc('Pregunta "', 'ui') + qLabel + tc('" reencolada para ', 'ui') + email);
      setTimeout(function() { setResetMsg(''); }, 4000);
    });
  };

  var allModules = Object.values(GAME_MODULES);
  var powerUpNames = { packet: 'Eagle Eye', phone: tc('Charla Tecnica', 'ui'), posture: tc('Tiempo Extra', 'ui'), reauth: tc('Cambio de Jugador', 'ui') };
  var powerUpIcons = { packet: '🔍', phone: '📞', posture: '⏱', reauth: '🔄' };

  // Show inline game metrics if toggled
  useEffect(function() {
    if (!showGameMetrics || !currentModule) return;
    AdminApi.getPerGame(Session.getGameId()).then(function(data) {
      setGameMetrics(data);
    }).catch(function() {});
  }, [showGameMetrics, currentModule]);

  return React.createElement('div', { className: 'proctor-dashboard' },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' } },
      React.createElement('h3', { style: { margin: 0 } }, tc('🎓 Panel del Facilitador — ', 'ui') + players.length + ' ' + tc('jugadores registrados', 'ui')),
      AdminAuth.isLoggedIn() && React.createElement('button', {
        onClick: function() { setShowGameMetrics(!showGameMetrics); },
        style: { padding: '6px 14px', background: 'var(--cisco-blue)', color: 'white', border: 'none', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Oswald, sans-serif' }
      }, showGameMetrics ? tc('📊 Ocultar', 'ui') : tc('📊 Métricas', 'ui'))
    ),

    // --- Captain / Draft Management ---
    React.createElement(CaptainDraftManager, { gamePhase: gamePhase }),

    // --- Inline Game Metrics Section ---
    AdminAuth.isLoggedIn() && showGameMetrics && React.createElement('div', { className: 'proctor-section', style: { marginBottom: '16px', padding: '16px', background: 'rgba(4,159,217,0.08)', border: '1px solid var(--cisco-blue)', borderRadius: 'var(--radius-sm)' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', marginBottom: '12px' } }, tc('📊 Métricas de esta Sala', 'ui')),
      gameMetrics ? React.createElement('div', null,
        React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '16px' } },
          React.createElement('div', { style: { background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px', textAlign: 'center', border: '1px solid var(--border)' } },
            React.createElement('p', { style: { fontFamily: 'Barlow, sans-serif', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', margin: 0 } }, tc('Jugadores', 'ui')),
            React.createElement('p', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.8rem', color: 'var(--gold-bright)', margin: 0 } }, gameMetrics.player_count || 0)
          ),
          React.createElement('div', { style: { background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px', textAlign: 'center', border: '1px solid var(--border)' } },
            React.createElement('p', { style: { fontFamily: 'Barlow, sans-serif', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', margin: 0 } }, tc('Equipos', 'ui')),
            React.createElement('p', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.8rem', color: 'var(--gold-bright)', margin: 0 } }, gameMetrics.team_count || 0)
          ),
          React.createElement('div', { style: { background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px', textAlign: 'center', border: '1px solid var(--border)' } },
            React.createElement('p', { style: { fontFamily: 'Barlow, sans-serif', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', margin: 0 } }, tc('Eventos', 'ui')),
            React.createElement('p', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.8rem', color: 'var(--gold-bright)', margin: 0 } }, gameMetrics.event_count || 0)
          ),
          React.createElement('div', { style: { background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px', textAlign: 'center', border: '1px solid var(--border)' } },
            React.createElement('p', { style: { fontFamily: 'Barlow, sans-serif', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', margin: 0 } }, tc('Score Prom.', 'ui')),
            React.createElement('p', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.8rem', color: 'var(--gold-bright)', margin: 0 } }, (gameMetrics.avg_score || 0).toFixed(0))
          )
        ),
        React.createElement('button', {
          onClick: function() {
            var url = AdminApi.getExportUrl(0, Math.floor(Date.now() / 1000), Session.getGameId());
            window.location.href = url;
          },
          style: { padding: '8px 16px', background: 'var(--green)', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' }
        }, tc('📥 Exportar', 'ui'))
      ) : React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '0.85rem' } }, tc('Cargando métricas...', 'ui'))
    ),

    React.createElement('div', { className: 'proctor-section', style: { marginBottom: '16px' } },
      React.createElement('button', {
        className: 'proctor-section-toggle',
        onClick: function() { setShowCodes(!showCodes); }
      }, (showCodes ? '🔽' : '▶️') + ' ' + tc('Codigos de Activacion', 'ui')),
      showCodes && React.createElement('div', { className: 'proctor-codes-panel' },
        React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' } },
          tc('Cambia los codigos que usan los jugadores para activar modulos. Los cambios se guardan en el servidor.', 'ui')),
        // Master code
        React.createElement('div', { className: 'proctor-code-row' },
          React.createElement('span', { className: 'proctor-code-label' }, tc('🏆 Codigo Maestro', 'ui')),
          React.createElement('span', { className: 'proctor-code-current' }, getMasterCode()),
          React.createElement('input', {
            type: 'text', className: 'proctor-code-edit',
            placeholder: tc('Nuevo codigo', 'ui'),
            value: editingCodes._master || '',
            onChange: function(e) { handleCodeChange('_master', e.target.value); },
            onKeyDown: function(e) { if (e.key === 'Enter') handleSaveCode('_master'); }
          }),
          React.createElement('button', { className: 'proctor-code-save', onClick: function() { handleSaveCode('_master'); } }, tc('Guardar', 'ui'))
        ),
        // Per-module codes
        allModules.map(function(mod) {
          return React.createElement('div', { key: mod.id, className: 'proctor-code-row' },
            React.createElement('span', { className: 'proctor-code-label' }, mod.icon + ' ' + mod.name),
            React.createElement('span', { className: 'proctor-code-current' }, getModuleCode(mod.id)),
            React.createElement('input', {
              type: 'text', className: 'proctor-code-edit',
              placeholder: tc('Nuevo codigo', 'ui'),
              value: editingCodes[mod.id] || '',
              onChange: function(e) { handleCodeChange(mod.id, e.target.value); },
              onKeyDown: function(e) { if (e.key === 'Enter') handleSaveCode(mod.id); }
            }),
            React.createElement('button', { className: 'proctor-code-save', onClick: function() { handleSaveCode(mod.id); } }, tc('Guardar', 'ui'))
          );
        }),
        codeMsg && React.createElement('p', {
          style: { marginTop: '8px', fontSize: '0.85rem', color: codeMsg.includes('actualizado') ? 'var(--green-light)' : 'var(--red-light)' }
        }, codeMsg)
      )
    ),

    // --- Team Summary ---
    React.createElement('div', { style: { marginBottom: '16px' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: '#049FD9', marginBottom: '8px' } }, tc('Resumen por Equipo', 'ui')),
      React.createElement('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' } },
        sortedTeams.map(function(ts) { return React.createElement('div', {
          key: ts.team.id,
          style: { background: 'var(--bg-secondary)', borderRadius: '8px', padding: '12px', borderLeft: '3px solid ' + ts.team.color, textAlign: 'center' }
        },
          React.createElement('div', { style: { fontSize: '1.5rem' } }, ts.team.emoji),
          React.createElement('div', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.95rem' } }, ts.team.name),
          React.createElement('div', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.8rem', color: 'var(--gold-bright)' } }, ts.total.toLocaleString()),
          React.createElement('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, ts.players.length + ' ' + tc('jugador', 'ui') + (ts.players.length !== 1 ? 'es' : ''))
        ); })
      )
    ),

    // --- Player Table with Expandable Rows ---
    resetMsg && React.createElement('div', { className: 'proctor-reset-msg' }, resetMsg),
    React.createElement('table', { className: 'proctor-players-table' },
      React.createElement('thead', null,
        React.createElement('tr', null,
          React.createElement('th', null, '#'), React.createElement('th', null, tc('Jugador', 'ui')), React.createElement('th', null, 'Email'),
          React.createElement('th', null, tc('Equipo', 'ui')), React.createElement('th', null, 'Pts'), React.createElement('th', null, tc('Racha', 'ui')), React.createElement('th', null, tc('Acciones', 'ui'))
        )
      ),
      React.createElement('tbody', null,
        players.map(function(p, i) {
          var team = teamOf(p.team);
          var isExpanded = expandedEmail === p.email;
          var rows = [];

          // Main row
          rows.push(React.createElement('tr', {
            key: p.email,
            className: 'proctor-player-row' + (isExpanded ? ' proctor-row-expanded' : ''),
            style: { cursor: 'pointer' },
            onClick: function() { setExpandedEmail(isExpanded ? null : p.email); setResetMsg(''); }
          },
            React.createElement('td', null, i + 1),
            React.createElement('td', { style: { fontWeight: 500 } }, p.name),
            React.createElement('td', null, p.email),
            React.createElement('td', null, team.emoji + ' ' + team.name),
            React.createElement('td', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.2rem', color: 'var(--gold-bright)' } }, (p.score || 0).toLocaleString()),
            React.createElement('td', null, (p.streak || 0) > 0 ? '🔥 ' + p.streak : '—'),
            React.createElement('td', null,
              React.createElement('button', {
                className: 'proctor-expand-btn',
                onClick: function(e) { e.stopPropagation(); setExpandedEmail(isExpanded ? null : p.email); setResetMsg(''); }
              }, isExpanded ? tc('▲ Cerrar', 'ui') : tc('▼ Gestionar', 'ui'))
            )
          ));

          // Expanded detail row — data comes from server, works for ANY player
          if (isExpanded) {
            rows.push(React.createElement('tr', { key: p.email + '-detail', className: 'proctor-detail-row' },
              React.createElement('td', { colSpan: 7 },
                React.createElement('div', { className: 'proctor-player-detail' },
                  // Power-ups section
                  React.createElement('div', { className: 'proctor-detail-section' },
                    React.createElement('h5', null, '⚡ Power-Ups'),
                    React.createElement('div', { className: 'proctor-powerup-grid' },
                      Object.keys(powerUpNames).map(function(puKey) {
                        var isUsed = p.powerUps && !p.powerUps[puKey];
                        return React.createElement('div', { key: puKey, className: 'proctor-pu-item' + (isUsed ? ' proctor-pu-used' : ' proctor-pu-available') },
                          React.createElement('span', null, powerUpIcons[puKey] + ' ' + powerUpNames[puKey]),
                          React.createElement('span', { className: isUsed ? 'proctor-pu-status-used' : 'proctor-pu-status-ok' }, isUsed ? tc('USADO', 'ui') : tc('Disponible', 'ui')),
                          isUsed && React.createElement('button', {
                            className: 'proctor-reset-btn',
                            onClick: function(e) { e.stopPropagation(); handleResetPowerUp(p.email, puKey, powerUpNames[puKey]); }
                          }, tc('↩ Restaurar', 'ui'))
                        );
                      }),
                      React.createElement('button', {
                        className: 'proctor-reset-all-btn',
                        onClick: function(e) { e.stopPropagation(); handleResetAllPowerUps(p.email); }
                      }, tc('↩ Restaurar Todos los Power-Ups', 'ui'))
                    )
                  ),
                  // Quiz progress section
                  React.createElement('div', { className: 'proctor-detail-section' },
                    React.createElement('h5', null, tc('📝 Progreso del Quiz', 'ui')),
                    p.quizProgress && p.quizProgress.length > 0
                      ? React.createElement('div', { className: 'proctor-quiz-list' },
                          p.quizProgress.map(function(qp) {
                            var questions = currentModule ? currentModule.data.quiz : [];
                            var q = questions.find(function(qq) { return qq.id === qp.qId; });
                            var qLabel = q ? (q.category + ': ' + q.q.substring(0, 60) + (q.q.length > 60 ? '...' : '')) : qp.qId;
                            return React.createElement('div', { key: qp.qId, className: 'proctor-quiz-item' },
                              React.createElement('span', { className: qp.correct ? 'proctor-q-correct' : 'proctor-q-wrong' },
                                (qp.correct ? '✅' : '❌') + ' ' + qLabel
                              ),
                              React.createElement('span', { className: 'proctor-q-pts' }, (qp.pts > 0 ? '+' : '') + qp.pts + ' pts'),
                              React.createElement('button', {
                                className: 'proctor-reset-btn',
                                onClick: function(e) { e.stopPropagation(); handleRequeueQuestion(p.email, qp.qId, qp.pts, q ? q.q.substring(0, 40) : qp.qId); }
                              }, tc('↩ Re-encolar', 'ui'))
                            );
                          })
                        )
                      : React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '0.85rem' } }, tc('Sin progreso de quiz aun.', 'ui'))
                  )
                )
              )
            ));
          }
          return rows;
        }).flat(),
        players.length === 0 && React.createElement('tr', null,
          React.createElement('td', { colSpan: 7, style: { textAlign: 'center', padding: '20px', color: 'var(--text-muted)' } }, tc('Sin jugadores registrados aun', 'ui'))
        )
      )
    ),

    // --- Feedback Section ---
    React.createElement('div', { style: { marginTop: '24px', padding: '16px', background: 'rgba(4,159,217,0.05)', border: '1px solid var(--cisco-blue)', borderRadius: 'var(--radius-sm)' } },
      React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFeedback ? '12px' : '0' } },
        React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', margin: 0 } }, tc('📣 Feedback de Jugadores', 'ui') + ' (' + feedbackList.length + ')'),
        React.createElement('div', { style: { display: 'flex', gap: '6px' } },
          feedbackList.length > 0 && React.createElement('button', {
            style: { background: 'var(--green)', border: 'none', color: 'white', padding: '6px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.9rem' },
            onClick: function() {
              var header = 'Tipo,Nombre,Email,Contexto,Rating,Mensaje,Fecha\n';
              var rows = feedbackList.map(function(fb) {
                var d = new Date(fb.timestamp * 1000);
                var date = d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
                var msg = '"' + (fb.message || '').replace(/"/g, '""') + '"';
                return [fb.type, fb.name, fb.email, fb.context, fb.rating || '', msg, date].join(',');
              });
              var csv = header + rows.join('\n');
              var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'feedback-rumbo5to-' + new Date().toISOString().slice(0, 10) + '.csv';
              a.click();
              URL.revokeObjectURL(url);
            }
          }, tc('📥 Exportar CSV', 'ui')),
          React.createElement('button', {
            style: { background: 'var(--bg-secondary)', border: '1px solid var(--cisco-blue)', color: 'var(--cisco-blue)', padding: '6px 14px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.9rem' },
            onClick: function() { setShowFeedback(!showFeedback); }
          }, showFeedback ? tc('▲ Ocultar', 'ui') : tc('▼ Ver Feedback', 'ui'))
        )
      ),
      showFeedback && feedbackList.length === 0 && React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '0.85rem', fontStyle: 'italic' } }, tc('Sin feedback aun.', 'ui')),
      showFeedback && feedbackList.length > 0 && React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '400px', overflowY: 'auto' } },
        feedbackList.map(function(fb) {
          var icon = fb.type === 'bug' ? '🐛' : fb.type === 'sugerencia' ? '💡' : fb.type === 'survey' ? '⭐' : '❓';
          var stars = fb.rating > 0 ? ' — ' + '⭐'.repeat(fb.rating) : '';
          var time = new Date(fb.timestamp * 1000);
          var timeStr = time.getHours() + ':' + String(time.getMinutes()).padStart(2, '0');
          return React.createElement('div', {
            key: fb.id,
            style: { padding: '10px 12px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)', borderLeft: '3px solid ' + (fb.type === 'bug' ? 'var(--red)' : fb.type === 'survey' ? 'var(--gold)' : 'var(--cisco-blue)') }
          },
            React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' } },
              React.createElement('span', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '0.9rem', color: 'var(--text-primary)' } }, icon + ' ' + (fb.name || fb.email) + stars),
              React.createElement('span', { style: { fontSize: '0.75rem', color: 'var(--text-muted)' } }, timeStr)
            ),
            fb.context && React.createElement('span', { style: { fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: '4px', fontFamily: 'monospace' } }, '📍 ' + fb.context),
            React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-secondary)', margin: 0, whiteSpace: 'pre-wrap' } }, fb.message)
          );
        })
      )
    ),

    // --- Content Browser (all module content for flagging) ---
    React.createElement(ContentBrowser, { user: user, currentModule: currentModule }),

    // --- Content Flags Section ---
    React.createElement(AdminFlags, { currentModule: currentModule }),

    // --- Post-Game Report Section ---
    React.createElement('div', { style: { marginTop: '24px', padding: '16px', background: 'rgba(0,200,83,0.05)', border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--green-light)', marginBottom: '8px' } }, tc('📊 Reporte Post-Partido', 'ui')),
      React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' } },
        tc('Genera un reporte completo con estadisticas, premios, analisis por fase y un prompt listo para Claude. Descarga el JSON con todos los datos y usalo para crear una cronica epica del partido.', 'ui')),
      reportMsg && React.createElement('p', { style: { fontSize: '0.85rem', color: reportMsg.includes('Error') ? 'var(--red-light)' : 'var(--green-light)', marginTop: '4px', marginBottom: '8px', fontFamily: 'Oswald, sans-serif' } }, reportMsg),
      React.createElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
        // Download JSON
        React.createElement('button', {
          style: { background: 'var(--green)', border: 'none', color: 'white', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: reportLoading ? 'wait' : 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', opacity: reportLoading ? 0.6 : 1 },
          disabled: reportLoading,
          onClick: function() {
            setReportLoading(true);
            setReportMsg(tc('Generando reporte...', 'ui'));
            Api.getPostGameReport().then(function(report) {
              // Download JSON
              var jsonStr = JSON.stringify(report, null, 2);
              var blob = new Blob([jsonStr], { type: 'application/json' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'reporte-post-partido-' + new Date().toISOString().slice(0, 10) + '.json';
              a.click();
              URL.revokeObjectURL(url);
              setReportMsg(tc('JSON descargado con ', 'ui') + report.players.length + ' ' + tc('jugadores', 'ui'));
              setReportLoading(false);
            }).catch(function(err) {
              setReportMsg('Error: ' + err.message);
              setReportLoading(false);
            });
          }
        }, reportLoading ? tc('⏳ Generando...', 'ui') : tc('📥 Descargar JSON', 'ui')),
        // Download Claude Prompt
        React.createElement('button', {
          style: { background: 'var(--bg-secondary)', border: '1px solid var(--green)', color: 'var(--green-light)', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: reportLoading ? 'wait' : 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', opacity: reportLoading ? 0.6 : 1 },
          disabled: reportLoading,
          onClick: function() {
            setReportLoading(true);
            setReportMsg(tc('Generando prompt...', 'ui'));
            Api.getPostGameReport().then(function(report) {
              // Download prompt as .txt
              var promptText = report.claude_prompt + '\n\n--- DATOS DEL PARTIDO (JSON) ---\n\n' + JSON.stringify(report, null, 2);
              var blob = new Blob([promptText], { type: 'text/plain;charset=utf-8' });
              var url = URL.createObjectURL(blob);
              var a = document.createElement('a');
              a.href = url;
              a.download = 'prompt-reporte-partido-' + new Date().toISOString().slice(0, 10) + '.txt';
              a.click();
              URL.revokeObjectURL(url);
              setReportMsg(tc('Prompt + datos descargados — pegalo en Claude para generar la cronica', 'ui'));
              setReportLoading(false);
            }).catch(function(err) {
              setReportMsg('Error: ' + err.message);
              setReportLoading(false);
            });
          }
        }, tc('📋 Prompt para Claude', 'ui')),
        // Copy prompt to clipboard
        React.createElement('button', {
          style: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: reportLoading ? 'wait' : 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', opacity: reportLoading ? 0.6 : 1 },
          disabled: reportLoading,
          onClick: function() {
            setReportLoading(true);
            setReportMsg(tc('Copiando...', 'ui'));
            Api.getPostGameReport().then(function(report) {
              var fullPrompt = report.claude_prompt + '\n\n--- DATOS DEL PARTIDO (JSON) ---\n\n' + JSON.stringify(report, null, 2);
              navigator.clipboard.writeText(fullPrompt).then(function() {
                setReportMsg(tc('Copiado al portapapeles — pegalo directo en Claude', 'ui'));
                setReportLoading(false);
              }).catch(function() {
                setReportMsg(tc('No se pudo copiar. Usa el boton de descarga.', 'ui'));
                setReportLoading(false);
              });
            }).catch(function(err) {
              setReportMsg('Error: ' + err.message);
              setReportLoading(false);
            });
          }
        }, tc('📎 Copiar Todo al Portapapeles', 'ui'))
      ),
      React.createElement('p', { style: { fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '10px', fontStyle: 'italic' } },
        tc('💡 Tip: Descarga el JSON para tus registros. Usa "Prompt para Claude" o "Copiar Todo" para pegar directo en claude.ai y obtener una cronica epica del partido.', 'ui'))
    ),

    // --- Reset Draft Section ---
    React.createElement('div', { style: { marginTop: '24px', padding: '16px', background: 'rgba(255,165,0,0.05)', border: '1px solid #FFA500', borderRadius: 'var(--radius-sm)' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: '#FFA500', marginBottom: '8px' } }, tc('🔄 Reiniciar Draft', 'ui')),
      React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' } },
        tc('Quita capitanes y equipos asignados, regresa a fase de registro. Los jugadores y modulos se mantienen.', 'ui')),
      !confirmDraftReset
        ? React.createElement('button', {
            style: { background: 'var(--bg-secondary)', border: '1px solid #FFA500', color: '#FFA500', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem' },
            onClick: function() { setConfirmDraftReset(true); }
          }, tc('🔄 Reiniciar Draft', 'ui'))
        : React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } },
            React.createElement('span', { style: { color: '#FFA500', fontFamily: 'Oswald, sans-serif' } }, tc('Se quitaran capitanes y equipos. Continuar?', 'ui')),
            React.createElement('button', {
              style: { background: '#FFA500', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', fontWeight: 700 },
              onClick: function() {
                Api.resetDraft().then(function() {
                  setConfirmDraftReset(false);
                  setResetMsg(tc('Draft reiniciado — jugadores mantenidos', 'ui'));
                  setTimeout(function() { setResetMsg(''); }, 3000);
                }).catch(function(err) {
                  setResetMsg('Error: ' + err.message);
                });
              }
            }, tc('Si, Reiniciar Draft', 'ui')),
            React.createElement('button', {
              style: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem' },
              onClick: function() { setConfirmDraftReset(false); }
            }, tc('Cancelar', 'ui'))
          )
    ),

    // --- Reset Game Section ---
    React.createElement('div', { style: { marginTop: '24px', padding: '16px', background: 'rgba(206,17,38,0.05)', border: '1px solid var(--red)', borderRadius: 'var(--radius-sm)' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--red-light)', marginBottom: '8px' } }, tc('🗑️ Reiniciar Juego', 'ui')),
      React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' } },
        tc('Borra TODOS los jugadores, puntuaciones, feedback, progreso y desactiva los modulos. El feedback se exportara automaticamente antes de borrar.', 'ui')),
      feedbackList.length > 0 && !confirmReset && React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--gold)', marginBottom: '8px' } },
        '⚠️ ' + tc('Hay', 'ui') + ' ' + feedbackList.length + ' feedback(s) ' + tc('que se exportaran como CSV antes de reiniciar.', 'ui')),
      !confirmReset
        ? React.createElement('button', {
            style: { background: 'var(--bg-secondary)', border: '1px solid var(--red)', color: 'var(--red-light)', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem' },
            onClick: function() { setConfirmReset(true); }
          }, tc('🗑️ Reiniciar Juego', 'ui'))
        : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } },
            React.createElement('span', { style: { color: 'var(--red-light)', fontFamily: 'Oswald, sans-serif', fontWeight: 700 } }, tc('⚠️ ATENCION: Esta accion es irreversible.', 'ui')),
            React.createElement('ul', { style: { color: 'var(--text-muted)', fontSize: '0.85rem', margin: '0', paddingLeft: '20px' } },
              React.createElement('li', null, tc('Se borraran todos los jugadores y sus puntuaciones', 'ui')),
              React.createElement('li', null, tc('Se borrara todo el feedback y encuestas', 'ui')),
              React.createElement('li', null, tc('Se desactivaran todos los modulos', 'ui')),
              React.createElement('li', null, tc('Se reiniciara el draft y la fase del juego', 'ui')),
              feedbackList.length > 0 && React.createElement('li', { style: { color: 'var(--green-light)' } }, '✅ ' + tc('El feedback', 'ui') + ' (' + feedbackList.length + ') ' + tc('se descargara automaticamente como CSV', 'ui'))
            ),
            React.createElement('div', { style: { display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' } },
              React.createElement('button', {
                style: { background: 'var(--red)', color: 'white', border: 'none', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', fontWeight: 700 },
                onClick: function() {
                  // Auto-export feedback CSV if there's any
                  if (feedbackList.length > 0) {
                    var header = 'Tipo,Nombre,Email,Contexto,Rating,Mensaje,Fecha\n';
                    var rows = feedbackList.map(function(fb) {
                      var d = new Date(fb.timestamp * 1000);
                      var date = d.toLocaleDateString() + ' ' + d.toLocaleTimeString();
                      var msg = '"' + (fb.message || '').replace(/"/g, '""') + '"';
                      return [fb.type, fb.name, fb.email, fb.context, fb.rating || '', msg, date].join(',');
                    });
                    var csv = header + rows.join('\n');
                    var blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
                    var url = URL.createObjectURL(blob);
                    var a = document.createElement('a');
                    a.href = url;
                    a.download = 'feedback-rumbo5to-' + new Date().toISOString().slice(0, 10) + '.csv';
                    a.click();
                    URL.revokeObjectURL(url);
                  }
                  // Then reset
                  Api.resetGame().then(function() {
                    Session.clear();
                    if (onResetGame) onResetGame();
                  }).catch(function(err) {
                    setResetMsg(tc('Error al reiniciar: ', 'ui') + err.message);
                  });
                }
              }, tc('Si, Exportar Feedback y Reiniciar Todo', 'ui')),
              React.createElement('button', {
                style: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '10px 20px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '1rem' },
                onClick: function() { setConfirmReset(false); }
              }, tc('Cancelar', 'ui'))
            )
          ),
      resetMsg && React.createElement('p', { style: { color: 'var(--red-light)', marginTop: '8px', fontFamily: 'Oswald, sans-serif' } }, resetMsg)
    )
  );
}

// ============================================================
// INLINE METRICS PANEL — Reusable metrics display for SalaScreen
// ============================================================
function InlineMetricsPanel({ scope, adminRole }) {
  const [subTab, setSubTab] = useState('resumen');
  const [metrics, setMetrics] = useState(null);
  const [gamesList, setGamesList] = useState([]);
  const [eventsList, setEventsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingGames, setLoadingGames] = useState(false);
  const [loadingEvents, setLoadingEvents] = useState(false);
  
  const chartRef = useRef(null);
  const chartInstance = useRef(null);
  const panelRef = useRef(null);

  useEffect(function() {
    // Load main overview
    setLoading(true);
    var apiCall;
    if (scope === 'all' && adminRole === 'superadmin') {
      apiCall = AdminApi.getOverview();
    } else if (scope === 'my') {
      apiCall = AdminApi.get('/api/admin/metrics/my-overview');
    } else {
      apiCall = AdminApi.getOverview();
    }
    apiCall.then(function(data) {
      setMetrics(data);
      setLoading(false);
    }).catch(function() {
      setLoading(false);
    });
  }, [scope, adminRole]);

  useEffect(function() {
    // Load and render chart when metrics change and resumen tab is active
    if (subTab !== 'resumen' || !chartRef.current || !metrics || !metrics.module_popularity) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    var modules = Object.keys(metrics.module_popularity);
    var popularity = Object.values(metrics.module_popularity);

    chartInstance.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels: modules,
        datasets: [
          {
            label: tc('Eventos por Módulo', 'ui'),
            data: popularity,
            backgroundColor: 'var(--cisco-blue)',
            borderColor: 'var(--cisco-blue)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            labels: {
              color: 'var(--text-muted)',
              font: { family: 'Barlow, sans-serif', size: 12 }
            }
          }
        },
        scales: {
          x: {
            ticks: { color: 'var(--text-muted)', font: { family: 'Barlow, sans-serif' } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' }
          },
          y: {
            ticks: { color: 'var(--text-muted)', font: { family: 'Barlow, sans-serif' } },
            grid: { color: 'rgba(255, 255, 255, 0.05)' },
            beginAtZero: true
          }
        }
      }
    });

    return function() {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [metrics, subTab]);

  useEffect(function() {
    // Load games when games tab is active
    if (subTab !== 'juegos') return;
    setLoadingGames(true);
    AdminApi.getOverview()
      .then(function(data) {
        setGamesList(data.all_games || []);
        setLoadingGames(false);
      })
      .catch(function() {
        setLoadingGames(false);
      });
  }, [subTab]);

  useEffect(function() {
    // Load events when events tab is active
    if (subTab !== 'eventos') return;
    setLoadingEvents(true);
    AdminApi.getEvents(0, Date.now())
      .then(function(list) {
        setEventsList(list || []);
        setLoadingEvents(false);
      })
      .catch(function() {
        setLoadingEvents(false);
      });
  }, [subTab]);

  var exportPDF = function() {
    var container = panelRef.current;
    if (!container) return;
    
    var origBg = container.style.background;
    container.style.background = '#0A0E17';
    
    html2canvas(container, {
      backgroundColor: '#0A0E17',
      scale: 2,
      useCORS: true,
      logging: false
    }).then(function(canvas) {
      container.style.background = origBg;
      
      var imgData = canvas.toDataURL('image/png');
      var pdf = new jspdf.jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });
      
      var pageWidth = pdf.internal.pageSize.getWidth();
      var pageHeight = pdf.internal.pageSize.getHeight();
      
      pdf.setFontSize(16);
      pdf.setTextColor(0, 0, 0);
      pdf.text(tc('Rumbo al 5° Partido — Reporte de Métricas', 'ui'), 14, 15);
      
      var now = new Date();
      var dateStr = now.toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
      pdf.setFontSize(10);
      pdf.setTextColor(100, 100, 100);
      pdf.text(tc('Generado: ', 'ui') + dateStr, 14, 22);
      
      var imgWidth = pageWidth - 28;
      var imgHeight = (canvas.height * imgWidth) / canvas.width;
      var yOffset = 28;
      
      var maxImgHeight = pageHeight - yOffset - 10;
      if (imgHeight > maxImgHeight) {
        imgHeight = maxImgHeight;
        imgWidth = (canvas.width * imgHeight) / canvas.height;
      }
      
      pdf.addImage(imgData, 'PNG', 14, yOffset, imgWidth, imgHeight);
      
      var fileName = 'metricas-rumbo5to-' + now.toISOString().split('T')[0] + '.pdf';
      pdf.save(fileName);
    }).catch(function(err) {
      console.error('Error generating PDF:', err);
      alert(tc('Error generando PDF. Intenta de nuevo.', 'ui'));
    });
  };

  var exportCSV = function() {
    var url = AdminApi.getExportUrl(0, Math.floor(Date.now() / 1000));
    var token = AdminAuth.getToken();
    if (token) {
      url += '&token=' + encodeURIComponent(token);
    }
    window.location.href = url;
  };

  if (loading) {
    return React.createElement('div', { style: { textAlign: 'center', padding: '20px', color: 'var(--text-muted)' } }, tc('⏳ Cargando métricas...', 'ui'));
  }

  if (!metrics) {
    return React.createElement('div', { style: { textAlign: 'center', padding: '20px', color: 'var(--text-muted)' } }, tc('Sin datos disponibles', 'ui'));
  }

  var metricCardStyle = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    background: 'var(--bg-card)',
    borderRadius: '8px',
    padding: '16px',
    textAlign: 'center',
    border: '1px solid var(--border)'
  };

  var metricNumberStyle = {
    fontFamily: 'Bebas Neue, sans-serif',
    fontSize: '2.5rem',
    color: 'var(--gold-bright)',
    margin: 0,
    fontWeight: 700
  };

  var metricLabelStyle = {
    fontFamily: 'Barlow, sans-serif',
    color: 'var(--text-muted)',
    fontSize: '0.85rem',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    margin: 0
  };

  var subTabStyle = function(tabName) {
    var isActive = subTab === tabName;
    return {
      padding: '6px 14px',
      background: isActive ? 'var(--cisco-blue)' : 'var(--bg-secondary)',
      color: isActive ? 'white' : 'var(--text-muted)',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontFamily: 'Oswald, sans-serif',
      fontSize: '0.8rem',
      fontWeight: 600,
      transition: 'all 0.3s'
    };
  };

  var gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
    marginBottom: '32px'
  };

  var renderResumenTab = function() {
    return React.createElement('div', null,
      // Key metrics
      React.createElement('div', { style: gridStyle },
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Total de Juegos', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, metrics.total_games || 0)
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Total de Jugadores', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, metrics.total_players || 0)
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Promedio Jugadores/Juego', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, (metrics.avg_players_per_game || 0).toFixed(1))
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Total de Eventos', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, metrics.total_events || 0)
        )
      ),

      // Score stats
      React.createElement('div', { style: gridStyle },
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Score Mínimo', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, metrics.score_min || 0)
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Score Máximo', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, metrics.score_max || 0)
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Score Promedio', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, (metrics.score_avg || 0).toFixed(0))
        ),
        React.createElement('div', { style: metricCardStyle },
          React.createElement('p', { style: metricLabelStyle }, tc('Desv. Estándar', 'ui')),
          React.createElement('div', { style: metricNumberStyle }, (metrics.score_std || 0).toFixed(0))
        )
      ),

      // Module popularity chart
      metrics.module_popularity && Object.keys(metrics.module_popularity).length > 0 && React.createElement('div', {
        style: {
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '32px'
        }
      },
        React.createElement('h3', {
          style: {
            fontFamily: 'Oswald, sans-serif',
            fontSize: '1.2rem',
            margin: '0 0 16px 0',
            color: 'var(--text-primary)',
            letterSpacing: '1px'
          }
        }, tc('📊 Popularidad de Módulos', 'ui')),
        React.createElement('div', { style: { position: 'relative', height: '300px' } },
          React.createElement('canvas', { ref: chartRef })
        )
      ),

      // Recent games
      React.createElement('div', {
        style: {
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: '8px',
          padding: '20px'
        }
      },
        React.createElement('h3', {
          style: {
            fontFamily: 'Oswald, sans-serif',
            fontSize: '1.2rem',
            margin: '0 0 16px 0',
            color: 'var(--text-primary)',
            letterSpacing: '1px'
          }
        }, tc('⚽ Juegos Recientes', 'ui')),
        metrics.recent_games && metrics.recent_games.length > 0
          ? React.createElement('table', {
              style: {
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.9rem'
              }
            },
              React.createElement('thead', null,
                React.createElement('tr', {
                  style: {
                    borderBottom: '2px solid var(--border)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    fontWeight: 600
                  }
                },
                  React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Game ID'),
                  React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Nombre', 'ui')),
                  React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Jugadores', 'ui')),
                  React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Estado', 'ui'))
                )
              ),
              React.createElement('tbody', null,
                metrics.recent_games.map(function(game, idx) {
                  return React.createElement('tr', {
                    key: idx,
                    style: {
                      borderBottom: '1px solid var(--border)',
                      color: 'var(--text-primary)'
                    }
                  },
                    React.createElement('td', { style: { padding: '10px 0' } }, game.game_id),
                    React.createElement('td', { style: { padding: '10px 0' } }, game.name || '-'),
                    React.createElement('td', { style: { padding: '10px 0' } }, game.player_count || 0),
                    React.createElement('td', { style: { padding: '10px 0' } },
                      React.createElement('span', {
                        style: {
                          padding: '4px 8px',
                          background: game.status === 'active' ? 'var(--green)' : 'var(--text-muted)',
                          color: 'white',
                          borderRadius: '4px',
                          fontSize: '0.75rem',
                          fontWeight: 600
                        }
                      }, game.status)
                    )
                  );
                })
              )
            )
          : React.createElement('p', { style: { color: 'var(--text-muted)', fontStyle: 'italic' } }, tc('Sin juegos recientes', 'ui'))
      )
    );
  };

  var renderJuegosTab = function() {
    if (loadingGames) {
      return React.createElement('p', { style: { color: 'var(--text-muted)' } }, tc('Cargando...', 'ui'));
    }
    if (gamesList.length === 0) {
      return React.createElement('p', { style: { color: 'var(--text-muted)' } }, tc('No hay juegos', 'ui'));
    }
    return React.createElement('div', {
      style: {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '20px'
      }
    },
      React.createElement('h3', {
        style: {
          fontFamily: 'Oswald, sans-serif',
          fontSize: '1.2rem',
          margin: '0 0 16px 0',
          color: 'var(--text-primary)',
          letterSpacing: '1px'
        }
      }, tc('⚽ Todos los Juegos', 'ui')),
      React.createElement('table', {
        style: {
          width: '100%',
          borderCollapse: 'collapse',
          fontSize: '0.9rem'
        }
      },
        React.createElement('thead', null,
          React.createElement('tr', {
            style: {
              borderBottom: '2px solid var(--border)',
              color: 'var(--text-secondary)',
              fontSize: '0.8rem',
              textTransform: 'uppercase',
              fontWeight: 600
            }
          },
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Game ID'),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Nombre', 'ui')),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Ubicación', 'ui')),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Jugadores', 'ui')),
            React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Creado', 'ui'))
          )
        ),
        React.createElement('tbody', null,
          gamesList.map(function(game, idx) {
            return React.createElement('tr', {
              key: idx,
              style: {
                borderBottom: '1px solid var(--border)',
                color: 'var(--text-primary)',
                background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)'
              }
            },
              React.createElement('td', { style: { padding: '10px 0' } }, game.game_id),
              React.createElement('td', { style: { padding: '10px 0' } }, game.name || '-'),
              React.createElement('td', { style: { padding: '10px 0' } }, game.location || '-'),
              React.createElement('td', { style: { padding: '10px 0' } }, game.player_count || 0),
              React.createElement('td', { style: { padding: '10px 0', fontSize: '0.8rem', color: 'var(--text-muted)' } }, game.created_at ? new Date(game.created_at).toLocaleDateString() : '-')
            );
          })
        )
      )
    );
  };

  var renderEventosTab = function() {
    if (loadingEvents) {
      return React.createElement('p', { style: { color: 'var(--text-muted)' } }, tc('Cargando...', 'ui'));
    }
    return React.createElement('div', {
      style: {
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: '8px',
        padding: '20px'
      }
    },
      React.createElement('div', {
        style: {
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px'
        }
      },
        React.createElement('h3', {
          style: {
            fontFamily: 'Oswald, sans-serif',
            fontSize: '1.2rem',
            margin: '0',
            color: 'var(--text-primary)',
            letterSpacing: '1px'
          }
        }, tc('📝 Eventos Recientes', 'ui')),
        React.createElement('button', {
          onClick: exportCSV,
          style: {
            padding: '8px 16px',
            background: 'var(--gold)',
            color: 'white',
            border: 'none',
            borderRadius: '6px',
            fontFamily: 'Oswald, sans-serif',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }
        }, tc('📥 Exportar CSV', 'ui'))
      ),
      eventsList.length === 0
        ? React.createElement('p', { style: { color: 'var(--text-muted)', fontStyle: 'italic' } }, tc('Sin eventos registrados', 'ui'))
        : React.createElement('table', {
            style: {
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '0.85rem'
            }
          },
            React.createElement('thead', null,
              React.createElement('tr', {
                style: {
                  borderBottom: '2px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                  fontWeight: 600
                }
              },
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Timestamp'),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Tipo', 'ui')),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, 'Actor'),
                React.createElement('th', { style: { textAlign: 'left', padding: '10px 0' } }, tc('Datos', 'ui'))
              )
            ),
            React.createElement('tbody', null,
              eventsList.slice(0, 50).map(function(evt, idx) {
                return React.createElement('tr', {
                  key: idx,
                  style: {
                    borderBottom: '1px solid var(--border)',
                    color: 'var(--text-primary)',
                    background: idx % 2 === 0 ? 'transparent' : 'rgba(255, 255, 255, 0.02)'
                  }
                },
                  React.createElement('td', { style: { padding: '8px 0', fontSize: '0.75rem', color: 'var(--text-muted)' } }, new Date(evt.timestamp).toLocaleString()),
                  React.createElement('td', { style: { padding: '8px 0' } }, evt.event_type || '-'),
                  React.createElement('td', { style: { padding: '8px 0' } }, evt.actor || '-'),
                  React.createElement('td', { style: { padding: '8px 0', fontSize: '0.75rem', color: 'var(--text-muted)' } }, JSON.stringify(evt.payload || {}).substring(0, 40) + '...')
                );
              })
            )
          )
    );
  };

  return React.createElement('div', { ref: panelRef },
    // Export buttons (always visible)
    React.createElement('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' } },
      React.createElement('button', {
        onClick: exportCSV,
        style: { flex: 1, padding: '10px 16px', background: 'var(--green)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.9rem' }
      }, tc('📥 Exportar CSV', 'ui')),
      React.createElement('button', {
        onClick: exportPDF,
        style: { flex: 1, padding: '10px 16px', background: 'var(--cisco-blue)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.9rem' }
      }, tc('📄 Exportar PDF', 'ui'))
    ),

    // Sub-tab bar
    React.createElement('div', { style: { display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' } },
      React.createElement('button', {
        onClick: function() { setSubTab('resumen'); },
        style: subTabStyle('resumen')
      }, tc('📈 Resumen', 'ui')),
      React.createElement('button', {
        onClick: function() { setSubTab('juegos'); },
        style: subTabStyle('juegos')
      }, tc('⚽ Por Juego', 'ui')),
      React.createElement('button', {
        onClick: function() { setSubTab('eventos'); },
        style: subTabStyle('eventos')
      }, tc('📝 Eventos', 'ui'))
    ),

    // Sub-tab content
    subTab === 'resumen'
      ? renderResumenTab()
      : subTab === 'juegos'
      ? renderJuegosTab()
      : subTab === 'eventos'
      ? renderEventosTab()
      : null
  );
}

// ============================================================
// SALA (GAME ROOM) SELECTION SCREEN — REWRITTEN
// ============================================================
function SalaScreen({ onJoin }) {
  const [games, setGames] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [error, setError] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(AdminAuth.isLoggedIn());
  const [adminData, setAdminData] = useState(AdminAuth.getAdmin());
  const [adminTab, setAdminTab] = useState('salas'); // 'salas' | 'metrics' | 'admins'

  useEffect(function() {
    Api.listGames().then(function(list) {
      setGames(list.filter(function(g) { return g.status === 'active'; }));
      setLoadingGames(false);
    }).catch(function() { setLoadingGames(false); });
  }, []);

  var handleJoinByCode = function() {
    var code = joinCode.trim().toUpperCase();
    if (!code) return;
    Api.getGame(code).then(function(game) {
      if (game && game.game_id) {
        onJoin(game.game_id);
      }
    }).catch(function() {
      setError(tc('Sala "', 'ui') + code + tc('" no encontrada. Verifica el codigo.', 'ui'));
      setTimeout(function() { setError(''); }, 4000);
    });
  };

  var handleCreate = function() {
    if (!newName.trim()) { setError(tc('Ingresa un nombre para la sala', 'ui')); return; }
    setCreating(true);
    var createPromise;
    if (AdminAuth.isLoggedIn()) {
      createPromise = AdminApi.post('/api/games', { name: newName.trim(), location: newLocation.trim(), created_by: '' });
    } else {
      createPromise = Api.createGame(newName.trim(), newLocation.trim(), '');
    }
    createPromise.then(function(result) {
      onJoin(result.game_id);
    }).catch(function() {
      setError(tc('Error creando sala', 'ui'));
      setCreating(false);
    });
  };

  var handleDeleteGame = function(gameId, gameName) {
    if (!confirm(tc('¿Eliminar sala "', 'ui') + (gameName || gameId) + tc('" y todos sus datos? Esta accion no se puede deshacer.', 'ui'))) return;
    Api.deleteGame(gameId).then(function() {
      setGames(function(prev) { return prev.filter(function(g) { return g.game_id !== gameId; }); });
    }).catch(function() {
      setError(tc('Error eliminando sala', 'ui'));
      setTimeout(function() { setError(''); }, 4000);
    });
  };

  var handleAdminLogin = function(admin) {
    setIsAdmin(true);
    setAdminData(AdminAuth.getAdmin());
    setShowAdminLogin(false);
  };

  var handleAdminLogout = function() {
    AdminAuth.logout();
    setIsAdmin(false);
    setAdminData(null);
    setAdminTab('salas');
  };

  // Show admin login screen
  if (showAdminLogin && !isAdmin) {
    return React.createElement(AdminLoginScreen, { onLogin: handleAdminLogin });
  }

  var isWideTab = isAdmin && (adminTab === 'metrics' || adminTab === 'admins');

  return React.createElement('div', { className: 'registration-screen' },
    React.createElement('div', {
      style: {
        maxWidth: isWideTab ? '1100px' : '600px',
        margin: '0 auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        transition: 'max-width 0.3s ease'
      }
    },
      React.createElement('div', { style: { textAlign: 'center' } },
        React.createElement('div', { className: 'reg-logo' }, '⚽🏟️'),
        React.createElement('h1', { className: 'reg-title' }, 'Rumbo al 5° Partido'),
        React.createElement('p', { className: 'reg-subtitle' }, isWideTab ? tc('📊 Panel de Administración', 'ui') : tc('Ingresa el codigo de tu sala', 'ui'))
      ),

      // Admin bar (when logged in)
      isAdmin && adminData && React.createElement('div', { style: { marginTop: '12px', padding: '12px 16px', background: 'rgba(155,89,182,0.15)', borderRadius: '8px', border: '1px solid rgba(155,89,182,0.4)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },
        React.createElement('span', { style: { fontSize: '0.85rem', color: '#D2B4DE', fontFamily: 'Barlow, sans-serif' } },
          '🔑 ' + tc('Admin: ', 'ui') + adminData.email + ' (' + adminData.role + ')'
        ),
        React.createElement('button', {
          onClick: handleAdminLogout,
          style: { padding: '5px 12px', background: 'rgba(231,76,60,0.3)', color: 'var(--red-light)', border: '1px solid var(--red-light)', borderRadius: '6px', fontSize: '0.8rem', cursor: 'pointer', fontFamily: 'Oswald, sans-serif' }
        }, '🚪 ' + tc('Logout', 'ui'))
      ),

      // Admin tab buttons
      isAdmin && React.createElement('div', { style: { display: 'flex', gap: '8px', marginTop: '12px', marginBottom: '12px', flexWrap: 'wrap' } },
        React.createElement('button', {
          onClick: function() { setAdminTab('salas'); },
          style: { padding: '8px 16px', background: adminTab === 'salas' ? 'var(--cisco-blue)' : 'var(--bg-secondary)', color: adminTab === 'salas' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Oswald, sans-serif' }
        }, '🏟️ ' + tc('Salas', 'ui')),
        React.createElement('button', {
          onClick: function() { setAdminTab('metrics'); },
          style: { padding: '8px 16px', background: adminTab === 'metrics' ? 'var(--cisco-blue)' : 'var(--bg-secondary)', color: adminTab === 'metrics' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Oswald, sans-serif' }
        }, tc('📊 Métricas', 'ui')),
        adminData.role === 'superadmin' && React.createElement('button', {
          onClick: function() { setAdminTab('admins'); },
          style: { padding: '8px 16px', background: adminTab === 'admins' ? 'var(--cisco-blue)' : 'var(--bg-secondary)', color: adminTab === 'admins' ? 'white' : 'var(--text-muted)', border: 'none', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'Oswald, sans-serif' }
        }, '👥 Admins')
      ),

      // Tab content
      adminTab === 'salas' || !isAdmin ? React.createElement(React.Fragment, null,
        // Join by code
        React.createElement('div', { style: { marginTop: '24px', padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' } },
          React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', marginBottom: '12px', color: 'var(--text-primary)' } }, tc('🎟️ Unirse con Codigo', 'ui')),
          React.createElement('div', { style: { display: 'flex', gap: '8px' } },
            React.createElement('input', {
              type: 'text', value: joinCode,
              onChange: function(e) { setJoinCode(e.target.value.toUpperCase()); },
              onKeyDown: function(e) { if (e.key === 'Enter') handleJoinByCode(); },
              placeholder: tc('Codigo de sala (ej: A1B2C3D4)', 'ui'),
              style: { flex: 1, padding: '10px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '1rem', textTransform: 'uppercase', letterSpacing: '2px' }
            }),
            React.createElement('button', {
              onClick: handleJoinByCode,
              disabled: !joinCode.trim(),
              style: { padding: '10px 20px', background: 'var(--green)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1rem', cursor: 'pointer' }
            }, tc('➡️ Entrar', 'ui'))
          )
        ),

        // Active games list
        React.createElement('div', { style: { marginTop: '16px', padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' } },
          React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', marginBottom: '12px', color: 'var(--text-primary)' } }, tc('🏟️ Salas Activas', 'ui')),
          loadingGames
            ? React.createElement('p', { style: { color: 'var(--text-muted)' } }, tc('Cargando...', 'ui'))
            : games.length === 0
              ? React.createElement('p', { style: { color: 'var(--text-muted)', fontStyle: 'italic' } }, tc('No hay salas activas.', 'ui'))
              : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px' } },
                  games.map(function(g) {
                    return React.createElement('div', {
                      key: g.game_id,
                      style: { display: 'flex', gap: '8px', alignItems: 'stretch' }
                    },
                      React.createElement('button', {
                        onClick: function() { onJoin(g.game_id); },
                        style: { flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'rgba(4,159,217,0.08)', border: '1px solid var(--cisco-blue)', borderRadius: '8px', cursor: 'pointer', color: 'var(--text-primary)', textAlign: 'left' }
                      },
                        React.createElement('div', null,
                          React.createElement('div', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1rem' } }, g.name || tc('Sala', 'ui') + ' ' + g.game_id),
                          g.location && React.createElement('div', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, '📍 ' + g.location)
                        ),
                        React.createElement('div', { style: { textAlign: 'right' } },
                          React.createElement('div', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.2rem', color: 'var(--cisco-blue)', letterSpacing: '2px' } }, g.game_id),
                          React.createElement('div', { style: { fontSize: '0.75rem', color: 'var(--text-muted)' } }, tc('▶ Entrar', 'ui'))
                        )
                      ),
                      isAdmin && React.createElement('button', {
                        onClick: function() { handleDeleteGame(g.game_id, g.name); },
                        title: tc('Eliminar sala', 'ui'),
                        style: { padding: '8px 12px', background: 'rgba(231,76,60,0.15)', border: '1px solid var(--red-light)', borderRadius: '8px', cursor: 'pointer', color: 'var(--red-light)', fontSize: '1.1rem', display: 'flex', alignItems: 'center' }
                      }, '🗑️')
                    );
                  })
                )
        ),

        // Admin: create sala
        isAdmin && React.createElement('div', {
          style: { marginTop: '16px', padding: '20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--gold)' }
        },
          React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', marginBottom: '12px', color: 'var(--gold)', textAlign: 'center' } }, tc('🏟️ Crear Nueva Sala', 'ui')),
          React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '10px' } },
            React.createElement('input', {
              type: 'text', value: newName,
              onChange: function(e) { setNewName(e.target.value); },
              placeholder: tc('Nombre del evento (ej: CDMX Marzo 2026)', 'ui'),
              style: { padding: '10px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '0.95rem' }
            }),
            React.createElement('input', {
              type: 'text', value: newLocation,
              onChange: function(e) { setNewLocation(e.target.value); },
              placeholder: tc('Ubicacion (opcional, ej: Oficina CDMX)', 'ui'),
              style: { padding: '10px 14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '0.95rem' }
            }),
            React.createElement('button', {
              onClick: handleCreate,
              disabled: creating || !newName.trim(),
              style: { padding: '12px', background: 'linear-gradient(135deg, var(--gold), #B8860B)', color: 'white', border: 'none', borderRadius: '8px', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 700 }
            }, creating ? tc('⏳ Creando...', 'ui') : tc('🏟️ Crear Sala', 'ui'))
          )
        )
      ) : null,

      // Metrics tab — full width
      adminTab === 'metrics' && isAdmin && React.createElement('div', { style: { marginTop: '16px', width: '100%' } },
        React.createElement(InlineMetricsPanel, {
          scope: adminData.role === 'superadmin' ? 'all' : 'my',
          adminRole: adminData.role
        })
      ),

      // Admins tab (superadmin only) — full width
      adminTab === 'admins' && adminData && adminData.role === 'superadmin' && React.createElement('div', { style: { marginTop: '16px', width: '100%' } },
        React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.2rem', marginBottom: '16px', color: 'var(--text-primary)', textAlign: 'center' } }, tc('👥 Gestionar Administradores', 'ui')),
        React.createElement(AdminUserManager, {})
      ),

      // Footer: Staff login button (visible when NOT admin)
      !isAdmin && React.createElement('div', {
        style: { textAlign: 'center', padding: '20px 0 10px' }
      },
        React.createElement('button', {
          onClick: function() { setShowAdminLogin(true); },
          style: { background: 'none', border: '1px solid var(--border)', color: 'var(--text-muted)', padding: '8px 20px', borderRadius: '8px', cursor: 'pointer', fontFamily: 'Barlow, sans-serif', fontSize: '0.85rem' }
        }, '🔑 ' + tc('Staff Login', 'ui'))
      ),

      // Error message
      error && React.createElement('p', { style: { marginTop: '12px', color: 'var(--red-light)', textAlign: 'center', fontSize: '0.9rem' } }, error)
    )
  );
}

// ============================================================
// MAIN APP — Session recovery from server
// ============================================================
function App() {
   const [user, setUser] = useState(null);
   const [currentModule, setCurrentModule] = useState(null);
   const [activeModules, setActiveModules] = useState([]);
   const [gamePhase, setGamePhase] = useState('registration');
   const [phase, setPhase] = useState(0);
   const [phaseExpired, setPhaseExpired] = useState({});
   const [timerStatus, setTimerStatus] = useState({});
   const [lastScore, setLastScore] = useState(null);
   const [showProctorDash, setShowProctorDash] = useState(false);
   const [showSurvey, setShowSurvey] = useState(false);
   const [surveyDone, setSurveyDone] = useState(false);
   const [loading, setLoading] = useState(true);
   const [gameId, setGameId] = useState(Session.getGameId());
    const [lang, setLang] = useState(getLanguage());

    // Subscribe to language changes from the floating selector
    useEffect(function() {
      var unsub = onLanguageChange(function(newLang) { setLang(newLang); });
      return unsub;
    }, []);

   // On mount: recover session from server if we have an email in sessionStorage
   useEffect(function() {
     // Check URL for ?sala= parameter
     var params = new URLSearchParams(window.location.search);
     var salaParam = params.get('sala');
     if (salaParam && !Session.getGameId()) {
       Session.setGameId(salaParam);
       setGameId(salaParam);
     }
     var gid = Session.getGameId();
     var email = Session.getEmail();
     if (!gid) {
       setLoading(false);
       return;
     }
     if (!email) {
       setLoading(false);
       return;
     }
     Promise.all([
       Api.getPlayer(email).catch(function() { return null; }),
       Api.getActiveModules().catch(function() { return []; }),
       Api.getGamePhase().catch(function() { return { phase: 'registration' }; })
     ]).then(function(results) {
       var player = results[0];
       var mods = results[1];
       var phaseData = results[2];
       setActiveModules(mods);
       if (phaseData && phaseData.phase) {
         setGamePhase(phaseData.phase);
       }
       if (player) {
         setUser(player);
         if (player.currentModule && GAME_MODULES[player.currentModule]) {
           setCurrentModule(GAME_MODULES[player.currentModule]);
         }
         Api.checkSurvey(player.email).then(function(res) {
           if (res.submitted) setSurveyDone(true);
         }).catch(function() {});
       }
       setLoading(false);
     });
   }, []);

   // Poll timer status for UI state (proctor buttons)
   useEffect(function() {
     if (!user || !currentModule) return;
     var poll = function() {
       Api.getTimerStatus().then(setTimerStatus).catch(function() {});
     };
     poll();
     var interval = setInterval(poll, 1000);
     return function() { clearInterval(interval); };
   }, [user, currentModule]);

   // Poll game phase every 2s
   useEffect(function() {
     var poll = function() {
       Api.getGamePhase().then(function(res) {
         if (res.phase !== gamePhase) setGamePhase(res.phase);
       }).catch(function() {});
     };
     var interval = setInterval(poll, 2000);
     return function() { clearInterval(interval); };
   }, [gamePhase]);

  var isProctor = user && user.isProctor;

  var handleRegister = function(newUser) { setUser(newUser); };
  var handleScore = function(pts) {
    setLastScore(pts);
    setTimeout(function() { setLastScore(null); }, 2000);
  };
  var handleUpdateUser = function(updatedUser) { setUser(updatedUser); };
   var handleLogout = function() {
     if (user) Api.logout(user.email).catch(function() {});
     Session.clear();
     setUser(null);
     setGameId(null);
     setCurrentModule(null);
     setPhase(0);
     setShowProctorDash(false);
   };
  var handleModuleSelect = function(mod) { setCurrentModule(mod); };
  var handleBackToModules = function() {
    if (user) Api.setCurrentModule(user.email, '');
    setCurrentModule(null);
    setPhase(0);
  };
   var handleResetGame = function() {
     Session.clear();
     setUser(null);
     setGameId(null);
     setCurrentModule(null);
     setActiveModules([]);
     setPhase(0);
     setShowProctorDash(false);
     setGamePhase('registration');
   };

  var handleStartTimer = function() {
    var phaseId = PHASE_INFO[phase].id;
    Api.startTimer(phaseId);
  };
  var handlePauseTimer = function() {
    var phaseId = PHASE_INFO[phase].id;
    Api.pauseTimer(phaseId);
  };
  var handlePhaseExpired = function() {
    var exp = Object.assign({}, phaseExpired);
    exp[PHASE_INFO[phase].id] = true;
    setPhaseExpired(exp);
  };

   var handleBackToSalas = function() {
     Session.setGameId('');
     setGameId(null);
     setUser(null);
     setCurrentModule(null);
     setPhase(0);
     setShowProctorDash(false);
   };

   // Loading state
   if (loading) {
     return React.createElement('div', { className: 'registration-screen', style: { textAlign: 'center', padding: '80px 20px' } },
       React.createElement('div', { className: 'reg-logo' }, '⚽🏆'),
       React.createElement('h1', { className: 'reg-title' }, 'Rumbo al 5° Partido'),
        React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '1.2rem', marginTop: '20px' } }, tc('⏳ Conectando con el servidor...', 'ui'))
     );
   }

   // No game room selected: show Sala screen
   if (!gameId) {
     return React.createElement(SalaScreen, { onJoin: function(gid) { Session.setGameId(gid); setGameId(gid); } });
   }

   // Not logged in: show registration
   if (!user) {
     return React.createElement(React.Fragment, null,
       React.createElement('div', { style: { textAlign: 'center', padding: '10px 0 0' } },
         React.createElement('button', {
           onClick: handleBackToSalas,
           style: { background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '0.85rem', fontFamily: 'Barlow, sans-serif', padding: '6px 12px' }
          }, tc('← Cambiar Sala', 'ui'))
       ),
       React.createElement(Registration, { onRegister: handleRegister, gamePhase: gamePhase }),
       React.createElement(FeedbackButton, { user: null, context: 'registro' })
     );
   }

   // Draft phase: show draft screen for everyone
   if (gamePhase === 'draft') {
     return React.createElement(React.Fragment, null,
       React.createElement(DraftScreen, { user: user }),
       React.createElement(FeedbackButton, { user: user, context: 'draft' })
     );
   }

   // Playing phase but no module selected: show module selection
   if (!currentModule) {
     return React.createElement(React.Fragment, null,
       React.createElement(ModuleSelect, { user: user, onSelect: handleModuleSelect }),
       React.createElement(FeedbackButton, { user: user, context: 'seleccion-modulo' })
     );
   }

   // End-game survey gate (non-proctor, on Zona Mixta phase when expired)
   if (showSurvey && !surveyDone && !user.isProctor) {
     return React.createElement(React.Fragment, null,
       React.createElement(EndGameSurvey, {
         user: user,
         onComplete: function() { setSurveyDone(true); setShowSurvey(false); }
       }),
       React.createElement(FeedbackButton, { user: user, context: 'encuesta-final' })
     );
   }

  var team = TEAMS.find(function(t) { return t.id === user.team || t.name === user.team; }) || TEAMS[0];

  var currentPhaseExpired = !!phaseExpired[PHASE_INFO[phase].id];
  var renderPhase = function() {
    switch (phase) {
      case 0: return React.createElement(QuizPhase, { user: user, onScore: handleScore, onUpdateUser: handleUpdateUser, currentModule: currentModule, phaseExpired: currentPhaseExpired });
      case 1: return React.createElement(TriagePhase, { user: user, onScore: handleScore, onUpdateUser: handleUpdateUser, currentModule: currentModule, phaseExpired: currentPhaseExpired });
      case 2: return React.createElement(GamePlanPhase, { user: user, onScore: handleScore, onUpdateUser: handleUpdateUser, currentModule: currentModule, phaseExpired: currentPhaseExpired });
      case 3: return React.createElement(ZonaMixtaPhase, { user: user, currentModule: currentModule, phaseExpired: currentPhaseExpired });
      default: return null;
    }
  };

  return React.createElement('div', { className: 'app' },
    // Top Bar
    React.createElement('header', { className: 'app-header' },
      React.createElement('div', { className: 'header-left' },
        React.createElement('h1', { className: 'app-title' }, '⚽ ' + currentModule.icon + ' ' + currentModule.name),
        React.createElement('span', { className: 'header-player' }, team.emoji + ' ' + user.name),
        isProctor && React.createElement('span', { className: 'proctor-badge' }, tc('FACILITADOR', 'ui'))
      ),
      React.createElement('div', { className: 'header-center' },
        React.createElement('div', { className: 'score-display' },
          React.createElement('span', { className: 'score-label' }, currentModule.pointsName || tc('Puntos', 'ui')),
          React.createElement('span', { className: 'score-value' }, (user.score || 0).toLocaleString()),
          lastScore && React.createElement('span', { className: 'score-pop' }, '+' + lastScore)
        ),
        React.createElement(StreakBadge, { streak: user.streak || 0, multiplier: user.streak >= 5 ? 2 : user.streak >= 3 ? 1.5 : 1 })
      ),
      React.createElement('div', { className: 'header-right' },
        React.createElement(Timer, {
          phaseId: PHASE_INFO[phase].id,
          onExpire: handlePhaseExpired
        }),
        isProctor && React.createElement('button', {
          className: 'timer-toggle',
          onClick: function() {
            var phaseId = PHASE_INFO[phase].id;
            var ts = timerStatus[phaseId];
            if (ts && ts.running) { handlePauseTimer(); } else { handleStartTimer(); }
          }
        }, (function() {
          var phaseId = PHASE_INFO[phase].id;
          var ts = timerStatus[phaseId];
          if (ts && ts.running) return tc('⏸ Pausar', 'ui');
          if (ts && ts.remaining > 0 && !ts.running) return tc('▶️ Reanudar', 'ui');
          return tc('▶️ Iniciar', 'ui');
        })()),
        isProctor && React.createElement('button', {
          className: 'timer-toggle',
          style: { borderColor: 'var(--gold)', color: 'var(--gold)' },
          onClick: function() { setShowProctorDash(!showProctorDash); }
        }, showProctorDash ? tc('📊 Ocultar', 'ui') : tc('📊 Panel', 'ui')),
        activeModules.length > 1 && React.createElement('button', {
          className: 'timer-toggle',
          onClick: handleBackToModules
        }, tc('🔄 Modulos', 'ui')),
        React.createElement('button', { className: 'btn-logout', onClick: handleLogout }, '🚪')
      )
    ),
    // Phase Tabs
    React.createElement('nav', { className: 'phase-nav' },
      PHASE_INFO.map(function(p, i) { return React.createElement('button', {
        key: p.id,
        className: 'phase-tab' + (i === phase ? ' phase-tab-active' : ''),
        onClick: function() { setPhase(i); }
      }, React.createElement('span', { className: 'phase-icon' }, p.icon),
         React.createElement('span', { className: 'phase-name' }, p.name),
         React.createElement('span', { className: 'phase-desc' }, p.desc)
      ); })
    ),
     // Proctor Dashboard
     isProctor && showProctorDash && React.createElement('div', { style: { padding: '20px 20px 0' } },
       React.createElement(ProctorDashboard, { user: user, currentModule: currentModule, onResetGame: handleResetGame, gamePhase: gamePhase })
     ),
    // Main Content Area
    React.createElement('main', { className: 'main-content' },
      React.createElement('div', { className: 'content-area' }, renderPhase()),
      React.createElement('aside', { className: 'sidebar' },
        React.createElement(Leaderboard, { compact: false }),
        // "Ver Resultados Finales" button (triggers survey for non-proctors)
        !isProctor && React.createElement('button', {
          style: { marginTop: '16px', width: '100%', padding: '12px', background: 'linear-gradient(135deg, var(--gold), #B8860B)', color: 'white', border: 'none', borderRadius: 'var(--radius-sm)', fontFamily: 'Oswald, sans-serif', fontSize: '1.1rem', cursor: 'pointer', fontWeight: 700 },
          onClick: function() { setShowSurvey(true); }
        }, tc('🏆 Ver Resultados Finales', 'ui'))
      )
    ),
    // Floating feedback button
    React.createElement(FeedbackButton, {
      user: user,
      context: (currentModule ? currentModule.name + ' > ' : '') + PHASE_INFO[phase].name
    })
  );
}

// Mount main app
var root = ReactDOM.createRoot(document.getElementById('root'));
root.render(React.createElement(App));

// ── Floating Language Selector (separate React root — always visible) ──────────
function FloatingLangSelector() {
  var _useState = React.useState(getLanguage());
  var lang = _useState[0];
  var setLang = _useState[1];

  React.useEffect(function() {
    var unsub = onLanguageChange(function(newLang) { setLang(newLang); });
    return unsub;
  }, []);

  function handleChange(e) {
    setLanguage(e.target.value);
  }

  return React.createElement('div', { className: 'lang-float' },
    React.createElement('select', {
      value: lang,
      onChange: handleChange,
      title: 'Language / Idioma'
    },
      React.createElement('option', { value: 'es' }, '\uD83C\uDDF2\uD83C\uDDFD ES'),
      React.createElement('option', { value: 'en' }, '\uD83C\uDDFA\uD83C\uDDF8 EN'),
      React.createElement('option', { value: 'pt' }, '\uD83C\uDDE7\uD83C\uDDF7 PT')
    )
  );
}

var langRoot = document.getElementById('lang-root');
if (langRoot) {
  ReactDOM.createRoot(langRoot).render(React.createElement(FloatingLangSelector));
}
