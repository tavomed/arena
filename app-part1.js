// Rumbo al 5to Partido — App Logic Part 1
// Registration, Module Selection, Leaderboard, Quiz Phase
// All state lives on the server via Api (api.js)

const { useState, useEffect, useCallback, useRef, useMemo } = React;

function getTEAMS() {
  return [
    { id: 'tri', name: tc('El Tri', 'ui'), emoji: '🇲🇽', desc: tc('Juegan en casa y lo saben. Conocen al cliente como a su cancha — cada deal lo celebran como gol en el Azteca.', 'ui'), color: '#006847' },
    { id: 'canarinha', name: tc('La Canarinha', 'ui'), emoji: '🇧🇷', desc: tc('Jogo bonito aplicado a la venta. Creativos en la solucion, espectaculares en la demo y siempre con un as bajo la manga.', 'ui'), color: '#FFDF00' },
    { id: 'azzurra', name: tc('La Azzurra', 'ui'), emoji: '🇮🇹', desc: tc('Catenaccio comercial: su arquitectura es impenetrable. Defienden el diseno con elegancia y bajan objeciones con clase.', 'ui'), color: '#0066CC' },
    { id: 'naranja', name: tc('La Naranja Mecanica', 'ui'), emoji: '🇳🇱', desc: tc('Total football, total solution. Cuando el proyecto se complica, convierten el caos en una propuesta digna de Cisco Live.', 'ui'), color: '#FF6600' },
     { id: 'ticos', name: tc('La Sele', 'ui'), emoji: '🇨🇷', desc: tc('Aunque no lleguen como favoritos al RFP, pueden dar la sorpresa como Costa Rica en Brasil 2014 y llevarse el deal. Pura vida!', 'ui'), color: '#002B7F' }
  ];
}
Object.defineProperty(window, 'TEAMS', { get: getTEAMS, configurable: true });

// Squad number roles — unique personality per team
// Captain = #10 always. Roles map to real SE work + football references
function getSQUAD_ROLES() {
  return {
    tri: [
      { num: 1, role: tc('Portero — El Brody', 'ui'), desc: tc('Como Ochoa en el 2014: nada pasa. QA final del BOM, revisa SKUs y licencias antes de entregar.', 'ui') },
      { num: 10, role: tc('Capitan / Enganche', 'ui'), desc: tc('El Hugo Sanchez del equipo. Lidera la estrategia, asigna tareas a los partners y orquesta el Game Plan.', 'ui') },
      { num: 9, role: tc('Delantero Centro', 'ui'), desc: tc('El Chicharito: siempre en posicion de gol. Acumula puntos en el Speed Quiz sin piedad.', 'ui') },
      { num: 7, role: tc('Extremo Derecho', 'ui'), desc: tc('Puro Hirving Lozano: velocidad y desborde. Arma demos rapidas y activa power-ups en el momento justo.', 'ui') },
      { num: 5, role: tc('Medio de Contencion', 'ui'), desc: tc('El Rafa Marquez del troubleshooting. Lee los logs como lee la cancha: calma total, diagnostico certero.', 'ui') },
      { num: 4, role: tc('Defensa Central', 'ui'), desc: tc('Tipo Oswaldo Sanchez: cero panico. Defiende el diseno ante objeciones del cliente en Zona Mixta.', 'ui') },
      { num: 8, role: tc('Box to Box', 'ui'), desc: tc('Como Guardado: incansable. Investiga a la competencia (Palo Alto, Fortinet) y expone sus debilidades.', 'ui') },
      { num: 11, role: tc('Extremo Izquierdo', 'ui'), desc: tc('El Carlos Vela: talento creativo. Encuentra soluciones de arquitectura donde nadie mas las busca.', 'ui') },
      { num: 3, role: tc('Lateral', 'ui'), desc: tc('Tipo Edson Alvarez: sube y baja. Apoya en el quiz y baja a defender en troubleshooting.', 'ui') },
      { num: 6, role: tc('Pivote', 'ui'), desc: tc('El Cuauhtemoc distribuidor. Conecta al equipo: pasa requerimientos del cliente al que arma el BOM.', 'ui') }
    ],
    canarinha: [
      { num: 1, role: tc('Goleiro — O Muro', 'ui'), desc: tc('Tipo Taffarel no penalty: nao passa nada. Revision final do BOM, confere cada SKU e licenca.', 'ui') },
      { num: 10, role: tc('Capitao / O Craque', 'ui'), desc: tc('Pele, Ronaldinho, Neymar... o maestro. Distribuye tareas aos partners e orquestra o Game Plan com jogo bonito.', 'ui') },
      { num: 9, role: tc('Centroavante', 'ui'), desc: tc('O Fenomeno Ronaldo: gol tras gol no Speed Quiz. Quando ele pega a pelota, es punto seguro.', 'ui') },
      { num: 7, role: tc('Ponta Direita', 'ui'), desc: tc('Garrincha puro: finta e velocidade. Arma demos que deixam o cliente de boca aberta.', 'ui') },
      { num: 5, role: tc('Volante', 'ui'), desc: tc('Casemiro do troubleshooting: controla o meio, nao pierde uma bola. Lee los logs como joga xadrez.', 'ui') },
      { num: 4, role: tc('Zagueiro', 'ui'), desc: tc('Thiago Silva elegante: corta objeciones con classe. Na Zona Mixta ninguem passa.', 'ui') },
      { num: 8, role: tc('Meia Armador', 'ui'), desc: tc('Kaka com a visao: analiza a competencia (Palo Alto, Fortinet) e encontra os pontos fracos.', 'ui') },
      { num: 11, role: tc('Ponta Esquerda', 'ui'), desc: tc('Rivaldo improvisando: gambeta e criatividade. Encuentra arquitecturas que ninguem pensou.', 'ui') },
      { num: 3, role: tc('Lateral Esquerdo', 'ui'), desc: tc('Roberto Carlos con potencia: sobe e desce. Ataca no quiz, defende no VAR, no para nunca.', 'ui') },
      { num: 6, role: tc('Primeiro Volante', 'ui'), desc: tc('Falcao distribuidor: conecta requerimientos do cliente com quem arma o BOM. Passe perfeito.', 'ui') }
    ],
    azzurra: [
      { num: 1, role: tc('Portiere — Il Muro', 'ui'), desc: tc('Tipo Buffon: niente passa. Revision finale del BOM, ogni SKU verificato con precisione italiana.', 'ui') },
      { num: 10, role: tc('Capitano / Fantasista', 'ui'), desc: tc('Baggio, Totti, Del Piero... il genio. Dirige la strategia, asigna tareas ai partners con eleganza.', 'ui') },
      { num: 9, role: tc('Centravanti', 'ui'), desc: tc('Inzaghi nato: siempre al posto giusto. Nel Speed Quiz convierte ogni oportunidad en punti.', 'ui') },
      { num: 7, role: tc('Ala Destra', 'ui'), desc: tc('Veloce como Bruno Conti: arma demos espettacolari e activa power-ups nel momento perfetto.', 'ui') },
      { num: 5, role: tc('Regista', 'ui'), desc: tc('Pirlo con la visione: dirige el troubleshooting dal centro. Lee los logs como compone una sinfonia.', 'ui') },
      { num: 4, role: tc('Difensore Centrale', 'ui'), desc: tc('Catenaccio puro, tipo Cannavaro: la defensa ante objeciones es impenetrabile. Niente passa.', 'ui') },
      { num: 8, role: tc('Mezzala', 'ui'), desc: tc('Gattuso con grinta: investiga la competencia (Palo Alto, Fortinet) e non molla mai un centimetro.', 'ui') },
      { num: 11, role: tc('Ala Sinistra', 'ui'), desc: tc('Creativo como Maldini subiendo: encuentra soluciones di architettura donde tutti vedono un muro.', 'ui') },
      { num: 3, role: tc('Terzino', 'ui'), desc: tc('Disciplinato como Facchetti: cubre ogni fase con la stessa intensita. Quiz, VAR, BOM — tutto.', 'ui') },
      { num: 6, role: tc('Mediano', 'ui'), desc: tc('Il metronomo tipo Verratti: conecta los requerimientos del cliente con chi arma el BOM. Passaggio perfetto.', 'ui') }
    ],
    naranja: [
      { num: 1, role: tc('Keeper — De Muur', 'ui'), desc: tc('Tipo Van der Sar: niks komt erdoor. Revision final del BOM met Dutch precision, geen enkel fout.', 'ui') },
      { num: 10, role: tc('Kapitein / Maestro', 'ui'), desc: tc('Cruyff reencarnado: total football. Lidera, disena, defiende — asigna werk aan de partners como el maestro.', 'ui') },
      { num: 9, role: tc('Spits', 'ui'), desc: tc('Van Basten puro: volea imposible. En el Speed Quiz mete goles de donde sea, no perdona.', 'ui') },
      { num: 7, role: tc('Rechtsbuiten', 'ui'), desc: tc('Robben cortando hacia adentro: arma demos snelle que dejan al cliente sin palabras.', 'ui') },
      { num: 5, role: tc('Controleur', 'ui'), desc: tc('Rijkaard dominando het middenveld: controla el troubleshooting con calma total. Alles onder controle.', 'ui') },
      { num: 4, role: tc('Stopper', 'ui'), desc: tc('De Ligt solido: marca las objeciones man-to-man. En Zona Mixta geen enkele klant passeert.', 'ui') },
      { num: 8, role: tc('Middenvelder', 'ui'), desc: tc('Seedorf incansable: investiga a la competencia (Palo Alto, Fortinet). Vindt elke zwakte en explota.', 'ui') },
      { num: 11, role: tc('Linksbuiten', 'ui'), desc: tc('Bergkamp improvisando: toque de genio. Encuentra arquitecturas creativas que niemand verwacht.', 'ui') },
      { num: 3, role: tc('Verdediger', 'ui'), desc: tc('Koeman versatil: lo mismo sube al quiz que baja al VAR. Total football in elke fase.', 'ui') },
      { num: 6, role: tc('Aanvoerder', 'ui'), desc: tc('Davids con las gafas: conecta al equipo, pasa requerimientos del cliente a quien arma el BOM. Altijd scherp.', 'ui') }
    ],
    ticos: [
      { num: 1, role: tc('Portero — La Muralla Tica', 'ui'), desc: tc('Como Keylor Navas en Champions: milagro tras milagro. Revisa el BOM final como si fuera penal a ultimo minuto.', 'ui') },
      { num: 10, role: tc('Capitan / Conductor', 'ui'), desc: tc('Bryan Ruiz con la cinta: dirige a La Sele. Asigna tareas a los partners y sube la moral. Pura vida!', 'ui') },
      { num: 9, role: tc('Goleador', 'ui'), desc: tc('Tipo Wanchope entrando al area: cuando agarra confianza no hay quien lo pare en el Speed Quiz.', 'ui') },
      { num: 7, role: tc('Volante Ofensivo', 'ui'), desc: tc('Joel Campbell en el Mundial 2014: sorprende con demos creativas y activa power-ups cuando nadie lo espera.', 'ui') },
      { num: 5, role: tc('Medio Campo', 'ui'), desc: tc('Celso Borges controlando: resuelve tickets de troubleshooting con la calma tica. Sin prisa pero sin pausa.', 'ui') },
      { num: 4, role: tc('Central', 'ui'), desc: tc('Giancarlo Gonzalez firme: maneja las objeciones del cliente con tranquilidad. En Zona Mixta no pasa nadie.', 'ui') },
      { num: 8, role: tc('Carrilero', 'ui'), desc: tc('Como Cristian Gamboa corriendo la banda: investiga a la competencia y corta sus jugadas antes de que ataquen.', 'ui') },
      { num: 11, role: tc('Extremo', 'ui'), desc: tc('La sorpresa tipo Costa Rica vs Italia 2014: cuando menos lo esperan, encuentra la solucion imposible.', 'ui') },
      { num: 3, role: tc('Lateral Defensivo', 'ui'), desc: tc('Confiable como la defensa tica en Brasil 2014. Siempre en su posicion, apoya quiz y troubleshooting.', 'ui') },
      { num: 6, role: tc('Pivote Defensivo', 'ui'), desc: tc('Yeltsin Tejeda distribuyendo: conecta requerimientos del cliente con quien arma el BOM. Pase limpio, pura vida.', 'ui') }
    ]
  };
}
Object.defineProperty(window, 'SQUAD_ROLES', { get: getSQUAD_ROLES, configurable: true });

function getPHASE_INFO() {
  return [
    { id: 'quiz', name: tc('Reconocimiento de Campo', 'ui'), icon: '⚡', desc: tc('Speed Quiz — 25 min', 'ui'), time: 25 * 60 },
    { id: 'var', name: tc('VAR', 'ui'), icon: '📺', desc: tc('Troubleshooting — 30 min', 'ui'), time: 30 * 60 },
    { id: 'gameplan', name: tc('Game Plan', 'ui'), icon: '📋', desc: tc('Diseno + BOM — 60 min', 'ui'), time: 60 * 60 },
    { id: 'zonamixta', name: tc('Zona Mixta', 'ui'), icon: '🎙️', desc: tc('Declaraciones en caliente — 20 min', 'ui'), time: 20 * 60 }
  ];
}
Object.defineProperty(window, 'PHASE_INFO', { get: getPHASE_INFO, configurable: true });

// ============================================================
// CONFETTI ANIMATION
// ============================================================
function Confetti({ active }) {
  if (!active) return null;
  var pieces = Array.from({ length: 50 }, function(_, i) {
    var colors = ['#006847', '#CE1126', '#FFD700', '#049FD9', '#FFFFFF'];
    var style = {
      position: 'fixed', top: '-10px',
      left: Math.random() * 100 + '%',
      width: 8 + Math.random() * 8 + 'px', height: 8 + Math.random() * 8 + 'px',
      backgroundColor: colors[Math.floor(Math.random() * colors.length)],
      borderRadius: Math.random() > 0.5 ? '50%' : '0',
      animation: 'confetti-fall ' + (1.5 + Math.random() * 2) + 's ease-in forwards',
      animationDelay: Math.random() * 0.5 + 's',
      zIndex: 9999
    };
    return React.createElement('div', { key: i, style: style });
  });
  return React.createElement('div', { className: 'confetti-container' }, pieces);
}

// ============================================================
// GOLAZO OVERLAY
// ============================================================
function GolazoBanner({ show }) {
  if (!show) return null;
  return React.createElement('div', { className: 'golazo-overlay' },
    React.createElement('div', { className: 'golazo-text' }, '⚽ GOLAZO! ⚽'),
    React.createElement('div', { className: 'golazo-sub' }, tc('+300 Puntos con multiplicador', 'ui'))
  );
}

// ============================================================
// TIMER COMPONENT — Syncs with server global timer
// ============================================================
function Timer({ phaseId, onExpire }) {
  const [remaining, setRemaining] = useState(null);
  const [running, setRunning] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(function() {
    var poll = function() {
      Api.getTimerStatus().then(function(timers) {
        var t = timers[phaseId];
        if (t) {
          setRemaining(t.remaining);
          setRunning(t.running);
          if (t.expired && !expired) {
            setExpired(true);
            onExpire && onExpire();
          }
        } else {
          // No timer started for this phase yet
          setRemaining(null);
          setRunning(false);
        }
      }).catch(function() {});
    };
    poll();
    var interval = setInterval(poll, 1000);
    return function() { clearInterval(interval); };
  }, [phaseId, expired, onExpire]);

  if (remaining === null) {
    // Timer not started yet — show full duration from PHASE_INFO
    var phaseInfo = PHASE_INFO.find(function(p) { return p.id === phaseId; });
    var totalSecs = phaseInfo ? phaseInfo.time : 0;
    var m = Math.floor(totalSecs / 60);
    var s = totalSecs % 60;
    return React.createElement('div', { className: 'timer' },
      React.createElement('span', { className: 'timer-icon' }, '⏱'),
      React.createElement('span', { className: 'timer-value' },
        String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'))
    );
  }

  var mins = Math.floor(remaining / 60);
  var secs = remaining % 60;
  var urgent = remaining < 120 && remaining > 0;
  var expiredClass = remaining <= 0 ? ' timer-expired' : '';
  return React.createElement('div', { className: 'timer' + (urgent ? ' timer-urgent' : '') + expiredClass },
    React.createElement('span', { className: 'timer-icon' }, remaining <= 0 ? '🚫' : (running ? '⏱' : '⏸')),
    React.createElement('span', { className: 'timer-value' },
      remaining <= 0 ? tc('TIEMPO', 'ui') : String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0'))
  );
}

// ============================================================
// STREAK INDICATOR
// ============================================================
function StreakBadge({ streak, multiplier }) {
  if (streak < 2) return null;
  return React.createElement('div', { className: 'streak-badge' },
    tc('🔥 Racha: ', 'ui') + streak + (multiplier > 1 ? ' (' + multiplier + 'x)' : '')
  );
}

// ============================================================
// LEADERBOARD — Team-based World Cup format with rosters
// ============================================================
function Leaderboard({ compact }) {
  const [teamsData, setTeamsData] = useState({});
  const [expandedTeam, setExpandedTeam] = useState(null);

  useEffect(function() {
    var load = function() { Api.getTeams().then(setTeamsData).catch(function() {}); };
    load();
    var interval = setInterval(load, 2000);
    return function() { clearInterval(interval); };
  }, []);

  var teamOf = function(teamId) { return TEAMS.find(function(t) { return t.id === teamId || t.name === teamId; }) || TEAMS[0]; };

  // Sort teams by total score descending
  var sortedTeams = Object.values(teamsData).sort(function(a, b) { return b.totalScore - a.totalScore; });

  if (sortedTeams.length === 0) {
    return React.createElement('div', { className: 'leaderboard' },
      React.createElement('h3', { className: 'leaderboard-title' }, tc('🏆 Tabla de Posiciones', 'ui')),
      React.createElement('div', { className: 'leaderboard-empty' }, tc('Esperando formacion de equipos...', 'ui'))
    );
  }

  return React.createElement('div', { className: 'leaderboard' + (compact ? ' leaderboard-compact' : '') },
    React.createElement('h3', { className: 'leaderboard-title' }, tc('🏆 Tabla de Posiciones — Mundial', 'ui')),
    sortedTeams.map(function(teamData, i) {
      var team = teamOf(teamData.id);
      var medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : '';
      var isExpanded = expandedTeam === teamData.id;
      var memberCount = teamData.members ? teamData.members.length : 0;
      var captainName = teamData.captain ? teamData.captain.name : '';

      return React.createElement('div', {
        key: teamData.id,
        className: 'lb-team-card' + (i < 3 ? ' lb-team-podium' : ''),
        style: { borderLeftColor: team.color }
      },
        // Team header row (clickable to expand)
        React.createElement('div', {
          className: 'lb-team-header',
          onClick: function() { setExpandedTeam(isExpanded ? null : teamData.id); },
          style: { cursor: 'pointer' }
        },
          React.createElement('div', { className: 'lb-team-rank' },
            React.createElement('span', { className: 'lb-rank-num' }, medal || (i + 1)),
            React.createElement('span', { className: 'lb-rank-flag' }, team.emoji)
          ),
          React.createElement('div', { className: 'lb-team-info' },
            React.createElement('div', { className: 'lb-team-name' }, team.name),
            React.createElement('div', { className: 'lb-team-meta' },
              captainName ? ('⭐ ' + captainName + ' · ') : '',
              memberCount + ' ' + tc('jugador', 'ui') + (memberCount !== 1 ? 'es' : '')
            )
          ),
          React.createElement('div', { className: 'lb-team-score' },
            React.createElement('span', { className: 'lb-score-num' }, (teamData.totalScore || 0).toLocaleString()),
            React.createElement('span', { className: 'lb-score-label' }, 'Puntos')
          ),
          React.createElement('span', { className: 'lb-expand-icon' }, isExpanded ? '▲' : '▼')
        ),
        // Expanded roster
        isExpanded && teamData.members && React.createElement('div', { className: 'lb-team-roster' },
          teamData.members.sort(function(a, b) { return b.score - a.score; }).map(function(member, j) {
            return React.createElement('div', {
              key: member.email,
              className: 'lb-roster-row' + (member.isCaptain ? ' lb-roster-captain' : '')
            },
              React.createElement('span', { className: 'lb-roster-rank' }, j + 1),
              React.createElement('span', { className: 'lb-roster-name' },
                (member.isCaptain ? '⭐ ' : '') + member.name
              ),
              React.createElement('span', { className: 'lb-roster-score' }, (member.score || 0).toLocaleString())
            );
          })
        )
      );
    })
  );
}

// ============================================================
// TEAM LINEUPS — Squad formation with numbers and roles
// ============================================================
function TeamLineups() {
  const [teamsData, setTeamsData] = useState({});
  const [selectedTeam, setSelectedTeam] = useState(null);

  useEffect(function() {
    var load = function() { Api.getTeams().then(setTeamsData).catch(function() {}); };
    load();
    var interval = setInterval(load, 5000);
    return function() { clearInterval(interval); };
  }, []);

  var hasPlayers = Object.values(teamsData).some(function(t) { return t.members && t.members.length > 0; });

  if (!hasPlayers) {
    return React.createElement('div', { className: 'lineups-section' },
      React.createElement('h2', { className: 'lineups-title' }, tc('⚽ Alineaciones', 'ui')),
      React.createElement('p', { className: 'lineups-empty' }, tc('Las alineaciones se revelaran despues del draft...', 'ui'))
    );
  }

  return React.createElement('div', { className: 'lineups-section' },
    React.createElement('h2', { className: 'lineups-title' }, tc('⚽ Alineaciones', 'ui')),
    // Team selector tabs
    React.createElement('div', { className: 'lineup-tabs' },
      TEAMS.map(function(team) {
        var td = teamsData[team.id] || teamsData[team.name];
        var count = td ? td.members.length : 0;
        return React.createElement('button', {
          key: team.id,
          className: 'lineup-tab' + (selectedTeam === team.id ? ' lineup-tab-active' : ''),
          style: selectedTeam === team.id ? { borderColor: team.color, color: team.color } : {},
          onClick: function() { setSelectedTeam(selectedTeam === team.id ? null : team.id); }
        },
          React.createElement('span', null, team.emoji),
          React.createElement('span', null, team.name),
          count > 0 && React.createElement('span', { className: 'lineup-tab-count' }, count)
        );
      })
    ),

    // Selected team formation card
    selectedTeam && (function() {
      var team = TEAMS.find(function(t) { return t.id === selectedTeam || t.name === selectedTeam; });
      var td = teamsData[selectedTeam] || teamsData[team && team.name] || teamsData[team && team.id];
      var members = td ? td.members : [];
      var captain = td ? td.captain : null;
      var roles = SQUAD_ROLES[selectedTeam] || [];

      // Assign roles: captain always #10, others in order
      var assigned = [];
      var nonCaptainMembers = members.filter(function(m) { return !m.isCaptain; });

      if (captain) {
        var captainRole = roles.find(function(r) { return r.num === 10; });
        assigned.push({ player: captain, role: captainRole || roles[1], isCaptain: true });
      }

      var otherRoles = roles.filter(function(r) { return r.num !== 10; });
      nonCaptainMembers.forEach(function(m, i) {
        assigned.push({ player: m, role: otherRoles[i] || otherRoles[otherRoles.length - 1], isCaptain: false });
      });

      // Sort by squad number
      assigned.sort(function(a, b) { return a.role.num - b.role.num; });

      return React.createElement('div', {
        className: 'lineup-card',
        style: { borderColor: team.color }
      },
        // Team header with description
        React.createElement('div', { className: 'lineup-card-header', style: { background: 'linear-gradient(135deg, ' + team.color + '22, transparent)' } },
          React.createElement('span', { style: { fontSize: '2.5rem' } }, team.emoji),
          React.createElement('div', null,
            React.createElement('h3', { className: 'lineup-card-name', style: { color: team.color } }, team.name),
            React.createElement('p', { className: 'lineup-card-desc' }, team.desc)
          )
        ),
        // Formation grid
        React.createElement('div', { className: 'lineup-grid' },
          assigned.map(function(a) {
            return React.createElement('div', {
              key: a.player.email,
              className: 'lineup-player' + (a.isCaptain ? ' lineup-captain' : ''),
              style: { borderLeftColor: team.color }
            },
              React.createElement('div', { className: 'lineup-number', style: { color: team.color } }, a.role.num),
              React.createElement('div', { className: 'lineup-info' },
                React.createElement('span', { className: 'lineup-player-name' }, (a.isCaptain ? '⭐ ' : '') + a.player.name),
                React.createElement('span', { className: 'lineup-role' }, a.role.role),
                React.createElement('span', { className: 'lineup-role-desc' }, a.role.desc)
              )
            );
          })
        ),
        // Empty slots
        assigned.length < roles.length && React.createElement('p', { className: 'lineup-pending' },
          (roles.length - assigned.length) + ' ' + tc('posiciones pendientes por llenar', 'ui')
        )
      );
    })()
  );
}

// ============================================================
// REGISTRATION SCREEN
// ============================================================
function Registration({ onRegister, gamePhase }) {
   const [name, setName] = useState('');
   const [email, setEmail] = useState('');
   const [error, setError] = useState('');
  const [proctorCode, setProctorCode] = useState('');
  const [proctorMsg, setProctorMsg] = useState('');
  const [activeModules, setActiveModules] = useState([]);
  const [customCodes, setCustomCodes] = useState({});
  const [loading, setLoading] = useState(false);
   // Proctor module selection step (after code validated)
   const [showModuleSelect, setShowModuleSelect] = useState(false);
   const [selectedModules, setSelectedModules] = useState({});
   const [showProctorEntry, setShowProctorEntry] = useState(false);
   const [adminLoginEmail, setAdminLoginEmail] = useState('');
   const [adminLoginPassword, setAdminLoginPassword] = useState('');
   const [adminLoginError, setAdminLoginError] = useState('');

  // Load active modules from server on mount
  useEffect(function() {
    Api.getActiveModules().then(setActiveModules).catch(function() {});
    Api.getCustomCodes().then(setCustomCodes).catch(function() {});
  }, []);

  var getMasterCode = function() {
    return customCodes._master || MODULE_MASTER_CODE;
  };

   // --- Player registration ---
   var handleSubmit = function(e) {
     e.preventDefault();
     if (!name.trim()) return setError('Ingresa tu nombre completo');
     if (!email.includes('@')) return setError('Ingresa un email valido');
     if (activeModules.length === 0) return setError('El facilitador debe activar al menos un modulo antes de jugar');
     setLoading(true);
     Api.register(name.trim(), email.trim().toLowerCase(), '', false).then(function(user) {
       Session.setEmail(user.email);
       onRegister(user);
     }).catch(function(err) {
       setError('Error al registrar: ' + err.message);
     }).finally(function() { setLoading(false); });
   };

  // --- Proctor: validate admin login → show module checkboxes ---
  var handleProctorCodeSubmit = function() {
    if (!adminLoginEmail.trim() || !adminLoginPassword.trim()) return;
    setLoading(true);
    setAdminLoginError('');
    AdminApi.login(adminLoginEmail.trim(), adminLoginPassword.trim()).then(function(result) {
      AdminAuth.setToken(result.token);
      AdminAuth.setAdmin(result.admin);
      if (result.must_change_pw) {
        setAdminLoginError('Debes cambiar tu contraseña. Regresa a la pantalla de Salas y haz login desde ahi.');
        setLoading(false);
        return;
      }
      // Login OK — show module selection
      var sel = {};
      Object.keys(GAME_MODULES).forEach(function(id) { sel[id] = true; });
      setSelectedModules(sel);
      setShowModuleSelect(true);
      setProctorMsg('');
      setLoading(false);
    }).catch(function(err) {
      setAdminLoginError(err.message || 'Credenciales incorrectas');
      setTimeout(function() { setAdminLoginError(''); }, 4000);
      setLoading(false);
    });
  };

  // If admin is already logged in and proctor entry is clicked, skip login
  var handleProctorEntryClick = function() {
    if (showProctorEntry || showModuleSelect) return;
    if (AdminAuth.isLoggedIn()) {
      // Already logged in — go straight to module select
      var sel = {};
      Object.keys(GAME_MODULES).forEach(function(id) { sel[id] = true; });
      setSelectedModules(sel);
      setShowModuleSelect(true);
    } else {
      setShowProctorEntry(true);
    }
  };

  // --- Proctor: activate selected modules and enter game ---
  var handleProctorStart = function() {
    var modsToActivate = Object.keys(selectedModules).filter(function(id) { return selectedModules[id]; });
    if (modsToActivate.length === 0) {
      setProctorMsg('Selecciona al menos un modulo');
      setTimeout(function() { setProctorMsg(''); }, 3000);
      return;
    }
    setLoading(true);
    // Activate each selected module
    var chain = Promise.resolve();
    modsToActivate.forEach(function(id) {
      chain = chain.then(function() { return Api.activateModule(id); });
    });
    chain.then(function(result) {
      if (result) setActiveModules(result);
      return Api.register('Facilitador', 'proctor@rumbo5to.local', 'tri', true);
    }).then(function(user) {
      Session.setEmail(user.email);
      onRegister(user);
    }).catch(function(err) {
      setError('Error: ' + err.message);
    }).finally(function() { setLoading(false); });
  };

  // --- Toggle module checkbox ---
  var toggleModule = function(modId) {
    var sel = Object.assign({}, selectedModules);
    sel[modId] = !sel[modId];
    setSelectedModules(sel);
  };

  var allModules = Object.values(GAME_MODULES);

  return React.createElement('div', { className: 'registration-screen' },
    React.createElement('div', { className: 'reg-hero' },
      React.createElement('div', { className: 'reg-logo' }, '⚽🏆'),
      React.createElement('h1', { className: 'reg-title' }, tc('Rumbo al 5° Partido', 'ui')),
      React.createElement('p', { className: 'reg-subtitle' }, 'Design Clinic Competition — FIFA World Cup 2026 Edition'),
      React.createElement('p', { className: 'reg-desc' }, tc('Demuestra tu dominio de las tecnologias Cisco en 4 fases de competencia', 'ui'))
    ),
    // Module status section
    React.createElement('div', { className: 'module-activation' },
      React.createElement('h2', { className: 'dynamics-title' }, tc('🎮 Modulos Disponibles', 'ui')),
      React.createElement('div', { className: 'module-cards' },
        allModules.map(function(mod) {
          var isActive = activeModules.includes(mod.id);
          return React.createElement('div', {
            key: mod.id,
            className: 'module-card' + (isActive ? ' module-active' : ' module-locked'),
            style: isActive ? { borderColor: mod.color } : {}
          },
            React.createElement('div', { className: 'module-card-icon' }, mod.icon),
            React.createElement('div', { className: 'module-card-info' },
              React.createElement('h3', null, mod.name),
              React.createElement('p', { className: 'module-card-full' }, mod.fullName),
              React.createElement('p', { className: 'module-card-desc' }, mod.description)
            ),
            React.createElement('div', { className: 'module-card-status' },
              isActive
                ? React.createElement('span', { className: 'module-badge-active', style: { backgroundColor: mod.color } }, tc('ACTIVO', 'ui'))
                : React.createElement('span', { className: 'module-badge-locked' }, tc('🔒 Pendiente', 'ui'))
            )
          );
        })
       )
     ),
    // Game Dynamics
    React.createElement('div', { className: 'game-dynamics' },
      React.createElement('h2', { className: 'dynamics-title' }, tc('🏟️ Dinamica del Juego', 'ui')),
      React.createElement('p', { className: 'dynamics-intro' }, tc('Compite en equipos a traves de 4 fases inspiradas en un partido de futbol. Cada fase pone a prueba un aspecto distinto de tu conocimiento. Acumula puntos y escala en la tabla de posiciones.', 'ui')),
      React.createElement('div', { className: 'dynamics-phases' },
        React.createElement('div', { className: 'dyn-phase' },
          React.createElement('div', { className: 'dyn-phase-icon' }, '⚡'),
          React.createElement('div', { className: 'dyn-phase-info' },
            React.createElement('h3', null, tc('Fase 1: Reconocimiento de Campo', 'ui')),
            React.createElement('p', null, tc('Speed Quiz — 25 min', 'ui')),
            React.createElement('p', { className: 'dyn-detail' }, tc('Preguntas de opcion multiple. Puntos por dificultad: Facil 100, Media 200, Dificil 300. Rachas de 3+ activan multiplicadores (1.5x a 3, 2x a 5+).', 'ui'))
          )
        ),
        React.createElement('div', { className: 'dyn-phase' },
          React.createElement('div', { className: 'dyn-phase-icon' }, '📺'),
          React.createElement('div', { className: 'dyn-phase-info' },
            React.createElement('h3', null, tc('Fase 2: VAR', 'ui')),
            React.createElement('p', null, tc('Troubleshooting — 30 min', 'ui')),
            React.createElement('p', { className: 'dyn-detail' }, tc('Tickets de soporte con logs reales y pistas falsas. Revisa la jugada como el VAR: analiza evidencia, diagnostica y determina la solucion. 500 pts por ticket.', 'ui'))
          )
        ),
        React.createElement('div', { className: 'dyn-phase' },
          React.createElement('div', { className: 'dyn-phase-icon' }, '📋'),
          React.createElement('div', { className: 'dyn-phase-info' },
            React.createElement('h3', null, tc('Fase 3: Game Plan', 'ui')),
            React.createElement('p', null, tc('Diseno + BOM — 60 min', 'ui')),
            React.createElement('p', { className: 'dyn-detail' }, tc('Briefs de clientes reales. Disena la arquitectura, arma el BOM con SKUs y licencias correctas. 500 pts al subir cada BOM.', 'ui'))
          )
        ),
        React.createElement('div', { className: 'dyn-phase' },
          React.createElement('div', { className: 'dyn-phase-icon' }, '🎙️'),
          React.createElement('div', { className: 'dyn-phase-info' },
            React.createElement('h3', null, tc('Fase 4: Zona Mixta', 'ui')),
            React.createElement('p', null, tc('Declaraciones en caliente — 20 min', 'ui')),
             React.createElement('p', { className: 'dyn-detail' }, tc('Objeciones de clientes reales. Responde en caliente ante la prensa. El facilitador puntua: Debil +100, Parcial +250, Solida +500.', 'ui'))
          )
        )
      ),
      React.createElement('div', { className: 'dynamics-extras' },
        React.createElement('div', { className: 'dyn-extra' },
          React.createElement('h4', null, tc('🎯 Power-Ups', 'ui')),
          React.createElement('p', null, tc('4 power-ups de uso unico: Eagle Eye, Charla Tecnica, Tiempo Extra, Cambio de Jugador. Cada uno cuesta 50 pts del ticket.', 'ui'))
        ),
        React.createElement('div', { className: 'dyn-extra' },
          React.createElement('h4', null, tc('🔥 Rachas y Multiplicadores', 'ui')),
          React.createElement('p', null, tc('3 correctas seguidas = 1.5x. 5+ seguidas = 2x + GOLAZO!', 'ui'))
        ),
        React.createElement('div', { className: 'dyn-extra' },
          React.createElement('h4', null, tc('🏆 Tabla de Posiciones', 'ui')),
          React.createElement('p', null, tc('Se actualiza en tiempo real. El equipo con mas puntos gana el torneo.', 'ui'))
        )
      )
    ),
    // Registration form + leaderboard
    React.createElement('div', { className: 'reg-container' },
      React.createElement('div', { className: 'reg-form-section' },
         React.createElement('h2', null, tc('📝 Registro de Jugador', 'ui')),
         React.createElement('form', { onSubmit: handleSubmit, className: 'reg-form' },
           error && React.createElement('div', { className: 'reg-error' }, error),
           React.createElement('input', { type: 'text', placeholder: tc('Nombre completo', 'ui'), value: name, onChange: function(e) { setName(e.target.value); }, className: 'reg-input' }),
           React.createElement('input', { type: 'email', placeholder: 'Email (@cisco.com)', value: email, onChange: function(e) { setEmail(e.target.value); }, className: 'reg-input' }),
           React.createElement('button', { type: 'submit', className: 'reg-submit', disabled: loading }, loading ? tc('⏳ Registrando...', 'ui') : tc('🏟️ Entrar al Estadio!', 'ui'))
         )
      ),
       React.createElement('div', { className: 'reg-leaderboard-section' },
        React.createElement(Leaderboard, { compact: true })
      )
     ),
     // Team lineups section
     React.createElement(TeamLineups),
     // Discreet proctor entry in footer
      React.createElement('div', { 
        style: { textAlign: 'center', padding: '20px 0 10px', opacity: showProctorEntry || showModuleSelect ? 1 : 0.3 },
        onClick: handleProctorEntryClick
      },
       !showProctorEntry && !showModuleSelect && React.createElement('span', {
         style: { fontSize: '0.7rem', color: 'var(--text-muted)', cursor: 'pointer', fontFamily: 'monospace', userSelect: 'none' }
       }, 'v1.0.0'),
       showProctorEntry && !showModuleSelect && React.createElement('div', { 
         style: { marginTop: '8px' },
         onClick: function(e) { e.stopPropagation(); }
       },
         React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '10px', fontFamily: 'Barlow, sans-serif' } }, tc('Ingresa tus credenciales de administrador', 'ui')),
         React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '280px', margin: '0 auto' } },
           React.createElement('input', {
             type: 'email', placeholder: 'Email',
             value: adminLoginEmail, onChange: function(e) { setAdminLoginEmail(e.target.value); },
             style: { padding: '8px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '0.85rem' },
             autoFocus: true
           }),
           React.createElement('input', {
             type: 'password', placeholder: tc('Contraseña', 'ui'),
             value: adminLoginPassword, onChange: function(e) { setAdminLoginPassword(e.target.value); },
             style: { padding: '8px 12px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', fontFamily: 'Barlow, sans-serif', fontSize: '0.85rem' },
             onKeyDown: function(e) { if (e.key === 'Enter') handleProctorCodeSubmit(); }
           }),
           React.createElement('button', {
             className: 'proctor-btn',
             style: { background: 'linear-gradient(135deg, #9B59B6, #6C3483)', fontSize: '0.85rem', padding: '8px 16px', width: '100%' },
             onClick: handleProctorCodeSubmit,
             disabled: loading
           }, loading ? '⏳...' : tc('🔑 Ingresar como Facilitador', 'ui'))
         ),
         adminLoginError && React.createElement('p', {
           className: 'proctor-error',
           style: { textAlign: 'center', marginTop: '8px', fontSize: '0.8rem' }
         }, adminLoginError),
         proctorMsg && React.createElement('p', {
           className: 'proctor-error',
           style: { textAlign: 'center', marginTop: '8px', fontSize: '0.8rem' }
         }, proctorMsg)
       ),
       showModuleSelect && React.createElement('div', { 
         className: 'proctor-module-select',
         onClick: function(e) { e.stopPropagation(); }
       },
         React.createElement('h3', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--gold-bright)', textAlign: 'center', marginBottom: '12px' } }, tc('🎓 Selecciona los modulos para esta sesion', 'ui')),
         React.createElement('div', { className: 'module-checkbox-grid' },
           allModules.map(function(mod) {
             var checked = !!selectedModules[mod.id];
             return React.createElement('label', {
               key: mod.id,
               className: 'module-checkbox-card' + (checked ? ' module-checkbox-checked' : ''),
               style: checked ? { borderColor: mod.color } : {}
             },
               React.createElement('input', {
                 type: 'checkbox',
                 checked: checked,
                 onChange: function() { toggleModule(mod.id); },
                 style: { display: 'none' }
               }),
               React.createElement('span', { className: 'module-checkbox-icon' }, mod.icon),
               React.createElement('span', { className: 'module-checkbox-name' }, mod.name),
               React.createElement('span', { className: 'module-checkbox-check' }, checked ? '✅' : '⬜')
             );
           })
         ),
          React.createElement('button', {
            className: 'reg-submit',
            style: { marginTop: '16px', background: 'linear-gradient(135deg, #9B59B6, #6C3483)' },
            onClick: handleProctorStart,
            disabled: loading
          }, loading ? tc('⏳ Iniciando...', 'ui') : tc('🏟️ Iniciar Juego como Facilitador', 'ui')),
           proctorMsg && React.createElement('p', {
             className: 'proctor-error',
             style: { textAlign: 'center', marginTop: '8px' }
           }, proctorMsg)
         )
       )
   );
}

// ============================================================
// DRAFT SCREEN — Live draft pick view
// ============================================================
function DraftScreen({ user }) {
  const [draftStatus, setDraftStatus] = useState({ active: false });
  const [undrafted, setUndrafted] = useState([]);
  const [teamsData, setTeamsData] = useState({});
  const [pickMade, setPickMade] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [musicFile, setMusicFile] = useState('');

  const [liveUser, setLiveUser] = useState(user);

  // Track previous state for sound triggers
  var prevPickCount = React.useRef(0);
  var prevActive = React.useRef(false);
  var prevTimeLeft = React.useRef(999);
  var crowdStarted = React.useRef(false);
  var prevCaptainEmail = React.useRef(null);

  // Initialize audio on mount
  useEffect(function() {
    DraftAudio.init();
    return function() {
      DraftAudio.stopTickCountdown();
      DraftAudio.stopCrowd();
    };
  }, []);

  // Poll music file (less frequent)
  useEffect(function() {
    var fetchMusic = function() {
      Api.getDraftMusic().then(function(res) {
        if (res.hasMusic) setMusicFile(res.filename);
      }).catch(function() {});
    };
    fetchMusic();
    var interval = setInterval(fetchMusic, 5000);
    return function() { clearInterval(interval); };
  }, []);

  useEffect(function() {
    var lastPickIndex = null;
    var poll = function() {
      var fetches = [
        Api.getDraftStatus(),
        Api.getUndrafted(),
        Api.getTeams()
      ];
      // Re-fetch player data to get updated isCaptain/team
      if (user && user.email) {
        fetches.push(Api.getPlayer(user.email).catch(function() { return null; }));
      }
      Promise.all(fetches).then(function(results) {
        var newDraft = results[0];
        setDraftStatus(newDraft);
        setUndrafted(results[1]);
        setTeamsData(results[2]);
        if (results[3]) {
          setLiveUser(results[3]);
        }

        // ── Sound triggers ──
        var pickCount = newDraft.picks_made || 0;

        // Draft just became active → whistle + crowd
        if (newDraft.active && !prevActive.current) {
          DraftAudio.whistle();
          DraftAudio.startCrowd();
          crowdStarted.current = true;
        }
        prevActive.current = !!newDraft.active;

        // Start crowd if not yet started
        if (newDraft.active && !crowdStarted.current) {
          DraftAudio.startCrowd();
          crowdStarted.current = true;
        }

        // New pick was made → cheer + pick confirm
        if (pickCount > prevPickCount.current && prevPickCount.current > 0) {
          // Check if last pick was auto (timeout) or manual
          var lastHistory = newDraft.history && newDraft.history.length > 0
            ? newDraft.history[newDraft.history.length - 1] : null;
          if (lastHistory && lastHistory.auto) {
            DraftAudio.timeoutBuzzer();
          } else {
            DraftAudio.pickConfirm();
          }
          setTimeout(function() { DraftAudio.crowdCheer(); }, 200);
        }

        // Captain turn whistle — only on the captain's own browser
        if (newDraft.active && newDraft.captain_order && results[3]) {
          var curUser = results[3];
          var order = newDraft.captain_order;
          var n = order.length;
          var rnd = newDraft.round || 1;
          var pidx = newDraft.current_pick_index || 0;
          var curCapt = rnd % 2 === 1 ? order[pidx % n] : order[(n - 1) - (pidx % n)];
          if (curCapt === curUser.email && curUser.isCaptain && prevCaptainEmail.current !== curCapt) {
            DraftAudio.whistle();
          }
          prevCaptainEmail.current = curCapt;
        }
        prevPickCount.current = pickCount;

        // Timer tick sounds
        if (newDraft.pick_deadline) {
          var tl = Math.max(0, Math.round(newDraft.pick_deadline - Date.now() / 1000));
          if (tl <= 10 && tl > 0 && tl !== prevTimeLeft.current) {
            DraftAudio.startTickCountdown(tl);
          } else if (tl > 10 || tl <= 0) {
            DraftAudio.stopTickCountdown();
          }
          prevTimeLeft.current = tl;
        }

        // Draft ended → stop sounds
        if (!newDraft.active && crowdStarted.current) {
          DraftAudio.stopTickCountdown();
          DraftAudio.stopCrowd();
          crowdStarted.current = false;
        }

        // Reset pickMade when turn changes
        var newIdx = newDraft.current_pick_index;
        if (newIdx !== undefined && newIdx !== lastPickIndex) {
          lastPickIndex = newIdx;
          setPickMade(false);
        }
      }).catch(function() {});
    };
    poll();
    var interval = setInterval(poll, 1000);
    return function() { clearInterval(interval); };
  }, [user]);

  if (!draftStatus.active) {
    return React.createElement('div', { className: 'draft-screen' },
      React.createElement('div', { className: 'draft-header' },
        React.createElement('h1', null, '⚽ Draft Completado'),
        React.createElement('p', null, 'Los equipos han sido formados. El juego comenzara pronto...')
      )
    );
  }

  var teamOf = function(teamId) { return TEAMS.find(function(t) { return t.id === teamId || t.name === teamId; }) || TEAMS[0]; };

  // Find current captain
  var currentCaptainEmail = null;
  if (draftStatus.captain_order) {
    var order = draftStatus.captain_order;
    var n = order.length;
    var round = draftStatus.round || 1;
    var idx = draftStatus.current_pick_index || 0;
    if (round % 2 === 1) {
      currentCaptainEmail = order[idx % n];
    } else {
      currentCaptainEmail = order[(n - 1) - (idx % n)];
    }
  }

  var isMyTurn = liveUser && liveUser.isCaptain && liveUser.email === currentCaptainEmail;

  // Timer countdown
  var timeLeft = 0;
  if (draftStatus.pick_deadline) {
    timeLeft = Math.max(0, Math.round(draftStatus.pick_deadline - Date.now() / 1000));
  }

  var handlePick = function(playerEmail) {
    if (!isMyTurn || pickMade) return;
    setPickMade(true);
    Api.draftPick(liveUser.email, playerEmail);
  };

  // Get current captain info for display
  var currentCaptainTeam = null;
  Object.values(teamsData).forEach(function(t) {
    if (t.captain && t.captain.email === currentCaptainEmail) {
      currentCaptainTeam = t;
    }
  });
  var currentTeamInfo = currentCaptainTeam ? teamOf(currentCaptainTeam.id) : null;

  return React.createElement('div', { className: 'draft-screen' },
    React.createElement('div', { className: 'draft-header' },
      React.createElement('h1', null, '⚽ Draft de Equipos'),
      React.createElement('div', { className: 'draft-round-info' },
        React.createElement('span', null, 'Ronda ' + (draftStatus.round || 1) + (draftStatus.round > (draftStatus.max_manual_rounds || 2) ? ' (Fichajes Automaticos)' : '')),
        React.createElement('span', { className: 'draft-remaining' }, undrafted.length + ' jugadores disponibles'),
        React.createElement('button', {
          className: 'draft-audio-toggle',
          onClick: function() {
            var nowMuted = DraftAudio.toggleMute();
            setAudioMuted(nowMuted);
          },
          title: audioMuted ? 'Activar sonido' : 'Silenciar'
        }, audioMuted ? '🔇' : '🔊')
      )
    ),

    // Music/video player (if proctor uploaded a file)
    musicFile && React.createElement('div', { className: 'draft-music-player' },
      React.createElement(
        /\.(mp4|webm)$/i.test(musicFile) ? 'video' : 'audio',
        {
          src: '/uploads/' + musicFile,
          autoPlay: true,
          loop: false,
          controls: true,
          playsInline: true,
          style: /\.(mp4|webm)$/i.test(musicFile)
            ? { width: '100%', maxHeight: '300px', borderRadius: '8px' }
            : { width: '100%', height: '40px' }
        }
      )
    ),

    // Auto-mode fichaje banner
    (draftStatus.round || 1) > (draftStatus.max_manual_rounds || 2) && React.createElement('div', {
      style: { textAlign: 'center', padding: '12px 16px', marginBottom: '12px', background: 'linear-gradient(135deg, rgba(255,215,0,0.1), rgba(255,165,0,0.1))', border: '1px solid var(--gold)', borderRadius: 'var(--radius-sm)' }
    },
      React.createElement('p', { style: { fontFamily: 'Bebas Neue, sans-serif', fontSize: '1.3rem', color: 'var(--gold-bright)', margin: 0 } }, '📰 VENTANA DE FICHAJES ABIERTA'),
      React.createElement('p', { style: { fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0' } }, 'Los agentes libres se asignan automaticamente cada 15 segundos. Los capitanes observan como se arma su plantel!')
    ),

    // Latest fichaje message
    draftStatus.history && draftStatus.history.length > 0 && draftStatus.history[draftStatus.history.length - 1].message && React.createElement('div', {
      style: { textAlign: 'center', padding: '10px 16px', marginBottom: '12px', background: 'rgba(0,200,83,0.08)', border: '1px solid var(--green)', borderRadius: 'var(--radius-sm)', animation: 'fade-in 0.3s' }
    },
      React.createElement('p', { style: { fontFamily: 'Oswald, sans-serif', fontSize: '1.05rem', color: 'var(--green-light)', margin: 0 } }, draftStatus.history[draftStatus.history.length - 1].message)
    ),

    // Current turn indicator
    React.createElement('div', { className: 'draft-turn-card' + (isMyTurn ? ' draft-my-turn' : '') },
      currentTeamInfo && React.createElement('span', { className: 'draft-turn-flag' }, currentTeamInfo.emoji),
      React.createElement('div', { className: 'draft-turn-info' },
        isMyTurn && (draftStatus.round || 1) <= (draftStatus.max_manual_rounds || 2)
          ? React.createElement('h2', null, '🎯 Tu turno! Escoge un jugador')
          : (draftStatus.round || 1) > (draftStatus.max_manual_rounds || 2)
            ? React.createElement('h2', null, '📰 Fichaje en curso para ' + (currentTeamInfo ? currentTeamInfo.name : '...'))
            : React.createElement('h2', null, (currentCaptainTeam && currentCaptainTeam.captain ? currentCaptainTeam.captain.name : 'Capitan') + ' esta escogiendo...'),
        currentTeamInfo && React.createElement('span', null, 'para ' + currentTeamInfo.name)
      ),
      React.createElement('div', { className: 'draft-timer' + (timeLeft <= 10 ? ' draft-timer-urgent' : '') },
        React.createElement('span', { className: 'draft-timer-num' }, timeLeft),
        React.createElement('span', { className: 'draft-timer-label' }, 's')
      )
    ),

    // Player pool (only during manual rounds, clickable for current captain)
    (draftStatus.round || 1) <= (draftStatus.max_manual_rounds || 2) && React.createElement('div', { className: 'draft-section' },
      React.createElement('h3', null, '👥 Jugadores Disponibles'),
      undrafted.length === 0
        ? React.createElement('p', { className: 'draft-empty' }, 'Todos los jugadores han sido asignados')
        : React.createElement('div', { className: 'draft-player-grid' },
            undrafted.map(function(p) {
              return React.createElement('button', {
                key: p.email,
                className: 'draft-player-card' + (isMyTurn && !pickMade ? ' draft-player-pickable' : ''),
                disabled: !isMyTurn || pickMade,
                onClick: function() { handlePick(p.email); }
              },
                React.createElement('span', { className: 'draft-player-name' }, p.name),
                React.createElement('span', { className: 'draft-player-email' }, p.email.split('@')[0])
              );
            })
          )
    ),

    // Teams formed so far
    React.createElement('div', { className: 'draft-section' },
      React.createElement('h3', null, '🏟️ Equipos Formados'),
      React.createElement('div', { className: 'draft-teams-grid' },
        TEAMS.map(function(team) {
          var td = teamsData[team.id] || teamsData[team.name];
          var members = td ? td.members : [];
          var captain = td ? td.captain : null;
          return React.createElement('div', {
            key: team.id,
            className: 'draft-team-col',
            style: { borderTopColor: team.color }
          },
            React.createElement('div', { className: 'draft-team-header' },
              React.createElement('span', null, team.emoji),
              React.createElement('span', null, team.name)
            ),
            captain && React.createElement('div', { className: 'draft-team-captain' },
              '⭐ ' + captain.name
            ),
            members.filter(function(m) { return !m.isCaptain; }).map(function(m) {
              return React.createElement('div', { key: m.email, className: 'draft-team-member' }, m.name);
            })
          );
        })
      )
    ),

    // Draft history
    draftStatus.history && draftStatus.history.length > 0 && React.createElement('div', { className: 'draft-section' },
      React.createElement('h3', null, '📋 Historial de Selecciones'),
      React.createElement('div', { className: 'draft-history' },
        draftStatus.history.slice().reverse().slice(0, 10).map(function(h, i) {
          var team = teamOf(h.team);
          return React.createElement('div', { key: i, className: 'draft-history-row' },
            h.message
              ? React.createElement('span', { style: { flex: 1, fontSize: '0.9rem' } }, h.message)
              : React.createElement(React.Fragment, null,
                  React.createElement('span', null, team.emoji + ' ' + team.name),
                  React.createElement('span', null, '← ' + (h.player_name || h.player.split('@')[0]))
                ),
            h.auto && !h.message && React.createElement('span', { className: 'draft-auto-badge' }, 'AUTO')
          );
        })
      )
    )
  );
}

// ============================================================
// MODULE SELECTION SCREEN
// ============================================================
function ModuleSelect({ user, onSelect }) {
  const [activeModules, setActiveModules] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(function() {
    Api.getActiveModules().then(function(mods) {
      setActiveModules(mods);
      setLoaded(true);
      // Auto-select if only one module
      var modules = mods.map(function(id) { return GAME_MODULES[id]; }).filter(Boolean);
      if (modules.length === 1) {
        Api.setCurrentModule(user.email, modules[0].id);
        onSelect(modules[0]);
      }
    });
  }, []);

  var modules = activeModules.map(function(id) { return GAME_MODULES[id]; }).filter(Boolean);
  if (!loaded) return React.createElement('div', { className: 'registration-screen', style: { textAlign: 'center', padding: '60px' } },
    React.createElement('p', { style: { color: 'var(--text-muted)', fontSize: '1.2rem' } }, '⏳ Cargando modulos...')
  );
  if (modules.length <= 1) return null;

  return React.createElement('div', { className: 'registration-screen' },
    React.createElement('div', { className: 'reg-hero' },
      React.createElement('div', { className: 'reg-logo' }, '⚽🏆'),
      React.createElement('h1', { className: 'reg-title' }, tc('Rumbo al 5° Partido', 'ui')),
      React.createElement('p', { className: 'reg-subtitle' }, 'Hola, ' + user.name + '! Selecciona la clinica de hoy')
    ),
    React.createElement('div', { className: 'module-select-grid' },
      modules.map(function(mod) {
        return React.createElement('button', {
          key: mod.id,
          className: 'module-select-card',
          style: { borderColor: mod.color },
          onClick: function() { Api.setCurrentModule(user.email, mod.id); onSelect(mod); }
        },
          React.createElement('div', { className: 'module-select-icon' }, mod.icon),
          React.createElement('h2', null, mod.name),
          React.createElement('p', null, mod.fullName),
          React.createElement('p', { className: 'module-select-desc' }, mod.description),
          React.createElement('div', { className: 'module-select-stats' },
            React.createElement('span', null, mod.data.quiz.length + ' preguntas'),
            React.createElement('span', null, mod.data.tickets.length + ' tickets'),
            React.createElement('span', null, mod.data.briefs.length + ' briefs'),
            React.createElement('span', null, mod.data.curveballs.length + ' escenarios')
          ),
          React.createElement('div', { className: 'module-select-go', style: { backgroundColor: mod.color } }, 'Jugar →')
        );
      })
    )
  );
}

// ============================================================
// QUIZ PHASE (Phase 1) — reads from currentModule, saves to server
// ============================================================
function QuizPhase({ user, onScore, onUpdateUser, currentModule, phaseExpired }) {
  var allQuestions = currentModule.data.quiz;
  const [assignedIndices, setAssignedIndices] = useState(null); // null = loading
  const [qIdx, setQIdx] = useState(user.quizProgress ? user.quizProgress.length : 0);
  const [selected, setSelected] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [showGolazo, setShowGolazo] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Fetch randomized question assignment on mount
  useEffect(function() {
    Api.getQuizAssignment(user.email, currentModule.id, allQuestions.length, 20).then(function(result) {
      setAssignedIndices(result.indices);
    }).catch(function() {
      // Fallback: use first 20 indices if API fails
      var fallback = [];
      for (var i = 0; i < Math.min(20, allQuestions.length); i++) fallback.push(i);
      setAssignedIndices(fallback);
    });
  }, [user.email, currentModule.id]);

  // Sync qIdx if user.quizProgress changes externally (e.g., proctor requeue)
  useEffect(function() {
    if (!assignedIndices) return;
    var expected = user.quizProgress ? user.quizProgress.length : 0;
    if (expected < qIdx) setQIdx(expected);
  }, [user.quizProgress, assignedIndices]);

  // Show loading while fetching assignment
  if (!assignedIndices) {
    return React.createElement('div', { className: 'quiz-done', style: { textAlign: 'center' } },
      React.createElement('h2', null, '⚡ Preparando tu quiz...'),
      React.createElement('p', null, 'Generando tu set personalizado de preguntas')
    );
  }

  // Derive questions from fresh allQuestions getter (re-evaluates tc() per render)
  var questions = assignedIndices.map(function(i) { return allQuestions[i]; }).filter(Boolean);
  var current = questions[qIdx];
  var done = qIdx >= questions.length;

  var getMultiplier = function(streak) {
    if (streak >= 5) return 2;
    if (streak >= 3) return 1.5;
    return 1;
  };

  var handleAnswer = function(optIdx) {
    if (showResult || phaseExpired) return;
    setSelected(optIdx);
    setShowResult(true);
    var isCorrect = optIdx === current.correct;
    if (isCorrect) {
      var newStreak = (user.streak || 0) + 1;
      var mult = getMultiplier(newStreak);
      var base = current.difficulty === 'easy' ? 100 : current.difficulty === 'medium' ? 200 : 300;
      var pts = Math.round(base * mult);
      var newScore = (user.score || 0) + pts;
      var newProgress = (user.quizProgress || []).concat([{ qId: current.id, correct: true, pts: pts }]);
      if (current.difficulty === 'hard') {
        setShowGolazo(true);
        setShowConfetti(true);
        setTimeout(function() { setShowGolazo(false); setShowConfetti(false); }, 2500);
      }
      // Optimistic update + server save
      var updatedUser = Object.assign({}, user, { score: newScore, streak: newStreak, quizProgress: newProgress });
      onScore(pts);
      onUpdateUser(updatedUser);
      Api.saveQuizProgress(user.email, newProgress, newScore, newStreak);
    } else {
      var newProgress2 = (user.quizProgress || []).concat([{ qId: current.id, correct: false, pts: 0 }]);
      var updatedUser2 = Object.assign({}, user, { streak: 0, quizProgress: newProgress2 });
      onUpdateUser(updatedUser2);
      Api.saveQuizProgress(user.email, newProgress2, user.score, 0);
    }
  };

  var handleNext = function() {
    setSelected(null);
    setShowResult(false);
    setQIdx(function(prev) { return prev + 1; });
  };

  if (done) {
    var correctCount = (user.quizProgress || []).filter(function(p) { return p.correct; }).length;
     return React.createElement('div', { className: 'quiz-done' },
       React.createElement('h2', null, '🏁 Quiz Completado'),
       React.createElement('div', { className: 'quiz-stats' },
         React.createElement('div', { className: 'stat' }, React.createElement('span', { className: 'stat-num' }, correctCount), React.createElement('span', { className: 'stat-label' }, '/ ' + questions.length + ' correctas')),
         React.createElement('div', { className: 'stat' }, React.createElement('span', { className: 'stat-num' }, (user.quizProgress || []).reduce(function(s, p) { return s + p.pts; }, 0).toLocaleString()), React.createElement('span', { className: 'stat-label' }, 'Puntos ganados'))
      )
    );
  }

  if (phaseExpired && !done) {
     var correctCount2 = (user.quizProgress || []).filter(function(p) { return p.correct; }).length;
     return React.createElement('div', { className: 'quiz-done' },
       React.createElement('h2', null, '⏱ Tiempo Agotado'),
       React.createElement('p', null, 'El facilitador agoto el tiempo de esta fase.'),
       React.createElement('div', { className: 'quiz-stats' },
         React.createElement('div', { className: 'stat' }, React.createElement('span', { className: 'stat-num' }, correctCount2), React.createElement('span', { className: 'stat-label' }, '/ ' + questions.length + ' correctas')),
         React.createElement('div', { className: 'stat' }, React.createElement('span', { className: 'stat-num' }, (user.quizProgress || []).reduce(function(s, p) { return s + p.pts; }, 0).toLocaleString()), React.createElement('span', { className: 'stat-label' }, 'Puntos ganados'))
      )
    );
  }

  var catColors = currentModule.categories || {};
  var diffColors = { easy: '#2ECC71', medium: '#F39C12', hard: '#E74C3C' };
  var diffLabels = { easy: 'Facil (100)', medium: 'Media (200)', hard: 'Dificil (300)' };

  return React.createElement('div', { className: 'quiz-phase' },
    React.createElement(GolazoBanner, { show: showGolazo }),
    React.createElement(Confetti, { active: showConfetti }),
    React.createElement('div', { className: 'quiz-header' },
      React.createElement('div', { className: 'quiz-progress' },
        React.createElement('span', null, 'Pregunta ' + (qIdx + 1) + ' / ' + questions.length),
        React.createElement('div', { className: 'progress-bar' },
          React.createElement('div', { className: 'progress-fill', style: { width: ((qIdx / questions.length) * 100) + '%' } })
        )
      ),
      React.createElement('div', { className: 'quiz-meta' },
        React.createElement('span', { className: 'quiz-cat', style: { backgroundColor: catColors[current.category] || '#555' } }, current.category),
        React.createElement('span', { className: 'quiz-diff', style: { backgroundColor: diffColors[current.difficulty] } }, diffLabels[current.difficulty])
      )
    ),
    React.createElement('div', { className: 'quiz-question' },
      React.createElement('h3', null, current.q),
      React.createElement(FlagButton, {
        user: user, contentType: 'quiz', contentId: current.id,
        module: currentModule.id,
        contentSnapshot: { id: current.id, q: current.q, category: current.category, difficulty: current.difficulty, correct: current.correct, options: current.options, explanation: current.explanation }
      })
    ),
    React.createElement('div', { className: 'quiz-options' },
      current.options.map(function(opt, i) {
        var cls = 'quiz-option';
        if (showResult) {
          if (i === current.correct) cls += ' option-correct';
          else if (i === selected && i !== current.correct) cls += ' option-wrong';
          else cls += ' option-faded';
        }
        var isProctorMode = user.isProctor;
        if (isProctorMode && !showResult && i === current.correct) cls += ' option-correct';
        return React.createElement('button', {
          key: i, className: cls,
          onClick: function() { handleAnswer(i); },
          disabled: showResult
        }, React.createElement('span', { className: 'option-letter' }, String.fromCharCode(65 + i)), opt,
           isProctorMode && i === current.correct ? React.createElement('span', { className: 'proctor-answer-badge' }, 'RESPUESTA') : null);
      })
    ),
    showResult && React.createElement('div', { className: 'quiz-explanation' + (selected === current.correct ? ' exp-correct' : ' exp-wrong') },
      React.createElement('strong', null, selected === current.correct ? '✅ Correcto!' : '❌ Incorrecto'),
      React.createElement('p', null, current.explanation),
      React.createElement('button', { className: 'btn-next', onClick: handleNext }, qIdx < questions.length - 1 ? 'Siguiente →' : '🏁 Ver Resultados')
    )
  );
}
