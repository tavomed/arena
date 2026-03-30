// ============================================================
// FEEDBACK COMPONENTS — Bug reports + End-game survey
// Uses useState/useEffect from app-part1.js (loaded after this)
// ============================================================

// ── Floating Bug/Feedback Button + Modal ──────────────────
function FeedbackButton({ user, context }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState('bug');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  var handleSubmit = function() {
    if (!message.trim()) return;
    setSending(true);
    Api.submitFeedback({
      email: user ? user.email : 'anonymous',
      name: user ? user.name : '',
      type: type,
      context: context || '',
      message: message.trim(),
      rating: 0
    }).then(function() {
      setSent(true);
      setTimeout(function() {
        setOpen(false);
        setSent(false);
        setMessage('');
        setType('bug');
      }, 1500);
    }).catch(function() {
      setSending(false);
    });
  };

  // Floating button
  var fab = React.createElement('button', {
    className: 'feedback-fab',
    onClick: function() { setOpen(true); },
    title: tc("Reportar bug o sugerencia", "ui")
  }, '🐛');

  if (!open) return fab;

  // Modal
  return React.createElement(React.Fragment, null,
    fab,
    React.createElement('div', {
      className: 'feedback-overlay',
      onClick: function(e) { if (e.target === e.currentTarget) setOpen(false); }
    },
      React.createElement('div', { className: 'feedback-modal' },
        sent
          ? React.createElement('div', { className: 'feedback-success' },
              '✅ ' + tc("Gracias por tu feedback!", "ui")
            )
          : React.createElement(React.Fragment, null,
              React.createElement('h3', null, '📣 ' + tc("Feedback", "ui")),
              // Type selection
              React.createElement('div', { className: 'feedback-type-row' },
                React.createElement('button', {
                  className: 'feedback-type-btn' + (type === 'bug' ? ' active' : ''),
                  onClick: function() { setType('bug'); }
                }, '🐛 ' + tc("Bug", "ui")),
                React.createElement('button', {
                  className: 'feedback-type-btn' + (type === 'sugerencia' ? ' active' : ''),
                  onClick: function() { setType('sugerencia'); }
                }, '💡 ' + tc("Sugerencia", "ui")),
                React.createElement('button', {
                  className: 'feedback-type-btn' + (type === 'pregunta' ? ' active' : ''),
                  onClick: function() { setType('pregunta'); }
                }, '❓ ' + tc("Pregunta", "ui")),
              ),
              // Context indicator
              context && React.createElement('div', { className: 'feedback-context' },
                '📍 ' + context
              ),
              // Message
              React.createElement('textarea', {
                className: 'feedback-textarea',
                placeholder: type === 'bug'
                  ? tc("Describe el problema... Que esperabas que pasara?", "ui")
                  : type === 'sugerencia'
                  ? tc("Tu idea o sugerencia de mejora...", "ui")
                  : tc("Tu pregunta o duda...", "ui"),
                value: message,
                onChange: function(e) { setMessage(e.target.value); }
              }),
              // Actions
              React.createElement('div', { className: 'feedback-actions' },
                React.createElement('button', {
                  className: 'feedback-cancel',
                  onClick: function() { setOpen(false); }
                }, tc("Cancelar", "ui")),
                React.createElement('button', {
                  className: 'feedback-submit',
                  disabled: !message.trim() || sending,
                  onClick: handleSubmit
                }, sending ? '⏳ ' + tc("Enviando...", "ui") : '📤 ' + tc("Enviar", "ui"))
              )
            )
      )
    )
  );
}

// ── End-Game Survey (gate before final results) ───────────
function EndGameSurvey({ user, onComplete }) {
  const [rating, setRating] = useState(0);
  const [bestPart, setBestPart] = useState([]);
  const [improvements, setImprovements] = useState('');
  const [comments, setComments] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  var categories = [
    { id: 'quiz', label: '⚡ Speed Quiz' },
    { id: 'var', label: '📺 Troubleshooting VAR' },
    { id: 'gameplan', label: '📋 Game Plan / BOM' },
    { id: 'zonamixta', label: '🎙️ Zona Mixta' },
    { id: 'draft', label: '⚽ Draft de Equipos' },
    { id: 'contenido-preguntas', label: '📝 Contenido de Preguntas' },
    { id: 'contenido-tickets', label: '🎫 Contenido de Tickets' },
    { id: 'contenido-briefs', label: '📄 Briefs de Clientes' },
    { id: 'dinamica', label: '🎮 Dinamica del Juego' },
    { id: 'plataforma', label: '💻 Plataforma / UI' },
    { id: 'competencia', label: '🏆 Formato de Competencia' }
  ];

  var toggleBest = function(id) {
    if (bestPart.includes(id)) {
      setBestPart(bestPart.filter(function(b) { return b !== id; }));
    } else {
      setBestPart(bestPart.concat([id]));
    }
  };

  var handleSubmit = function() {
    if (rating === 0) {
      setError(tc("Por favor califica tu experiencia con las estrellas", "ui"));
      return;
    }
    setError('');
    setSending(true);

    var msg = '';
    if (bestPart.length > 0) msg += tc("Lo mejor: ", "ui") + bestPart.join(', ') + '\n';
    if (improvements.trim()) msg += tc("Mejoras: ", "ui") + improvements.trim() + '\n';
    if (comments.trim()) msg += tc("Comentarios: ", "ui") + comments.trim();

    Api.submitFeedback({
      email: user.email,
      name: user.name,
      type: 'survey',
      context: 'endgame',
      message: msg.trim() || tc("(solo calificacion)", "ui"),
      rating: rating
    }).then(function() {
      onComplete();
    }).catch(function() {
      setSending(false);
      setError(tc("Error al enviar. Intenta de nuevo.", "ui"));
    });
  };

  return React.createElement('div', { className: 'survey-screen' },
    React.createElement('div', { className: 'survey-card' },
      React.createElement('div', { style: { fontSize: '3rem', marginBottom: '8px' } }, '🏆⚽'),
      React.createElement('h2', null, tc("Silbatazo Final!", "ui")),
      React.createElement('p', null, tc("Antes de ver los resultados, queremos tu opinion sobre la experiencia.", "ui")),

      // Star rating
      React.createElement('p', { style: { color: 'var(--text-secondary)', fontFamily: 'Oswald, sans-serif', marginBottom: '8px' } }, tc("Como calificas la experiencia general?", "ui")),
      React.createElement('div', { className: 'survey-stars' },
        [1, 2, 3, 4, 5].map(function(star) {
          return React.createElement('span', {
            key: star,
            className: 'survey-star' + (star <= rating ? ' active' : ''),
            onClick: function() { setRating(star); }
          }, '⭐');
        })
      ),

      // Best parts (multi-select chips)
      React.createElement('p', { style: { color: 'var(--text-secondary)', fontFamily: 'Oswald, sans-serif', marginBottom: '8px' } }, tc("Que fue lo mejor? (selecciona varias)", "ui")),
      React.createElement('div', { className: 'survey-categories' },
        categories.map(function(cat) {
          return React.createElement('span', {
            key: cat.id,
            className: 'survey-cat' + (bestPart.includes(cat.id) ? ' active' : ''),
            onClick: function() { toggleBest(cat.id); }
          }, cat.label);
        })
      ),

      // Improvements text
      React.createElement('p', { style: { color: 'var(--text-secondary)', fontFamily: 'Oswald, sans-serif', marginBottom: '8px', textAlign: 'left' } }, tc("Que podemos mejorar?", "ui")),
      React.createElement('textarea', {
        className: 'survey-textarea',
        placeholder: tc("Mas tiempo en el quiz, preguntas mas dificiles, mejor explicacion de las fases...", "ui"),
        value: improvements,
        onChange: function(e) { setImprovements(e.target.value); }
      }),

      // General comments
      React.createElement('p', { style: { color: 'var(--text-secondary)', fontFamily: 'Oswald, sans-serif', marginBottom: '8px', textAlign: 'left' } }, tc("Comentarios adicionales (opcional)", "ui")),
      React.createElement('textarea', {
        className: 'survey-textarea',
        placeholder: tc("Cualquier otro comentario sobre la experiencia...", "ui"),
        value: comments,
        onChange: function(e) { setComments(e.target.value); },
        style: { minHeight: '60px' }
      }),

      // Error message
      error && React.createElement('p', { className: 'survey-required' }, error),

      // Submit
      React.createElement('button', {
        className: 'survey-submit',
        disabled: sending,
        onClick: handleSubmit
      }, sending ? '⏳ ' + tc("Enviando...", "ui") : '📤 ' + tc("Enviar y Ver Resultados", "ui"))
    )
  );
}
