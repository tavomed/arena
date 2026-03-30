// ============================================================
// CONTENT FLAGS — Flag, review, and triage game content issues
// Loads AFTER app-part1.js (needs useState, useEffect, useRef)
// ============================================================

// ── Flag Modal ─────────────────────────────────────────────
function FlagModal(_ref) {
  var user = _ref.user, contentType = _ref.contentType, contentId = _ref.contentId,
      module = _ref.module, contentSnapshot = _ref.contentSnapshot, onClose = _ref.onClose;

  const [reason, setReason] = useState('');
  const [suggestedFix, setSuggestedFix] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showSnapshot, setShowSnapshot] = useState(false);

  var typeLabels = { quiz: '📝 ' + tc("Pregunta Quiz", "ui"), ticket: '🎫 ' + tc("Ticket VAR", "ui"), brief: '📋 ' + tc("Brief Game Plan", "ui"), curveball: '🎙️ ' + tc("Escenario Zona Mixta", "ui") };

  var handleSubmit = function() {
    if (!reason.trim() || submitting) return;
    setSubmitting(true);
    Api.createFlag({
      reporter_email: user.email,
      reporter_name: user.name,
      content_type: contentType,
      content_id: String(contentId),
      module: module || '',
      reason: reason.trim(),
      suggested_fix: suggestedFix.trim(),
      content_snapshot: typeof contentSnapshot === 'string' ? contentSnapshot : JSON.stringify(contentSnapshot, null, 2)
    }).then(function() {
      setSuccess(true);
      setTimeout(function() { onClose(); }, 1500);
    }).catch(function(err) {
      setSubmitting(false);
      alert(tc("Error al crear flag: ", "ui") + (err.message || JSON.stringify(err)));
    });
  };

  if (success) {
    return React.createElement('div', { className: 'flag-overlay', onClick: onClose },
      React.createElement('div', { className: 'flag-modal', onClick: function(e) { e.stopPropagation(); } },
        React.createElement('div', { className: 'flag-success' }, '✅ ' + tc("Flag creado correctamente", "ui"))
     )
   );
}

// ── Content Browser (proctor-only, all module content) ────
function ContentBrowser(_ref) {
  var user = _ref.user, currentModule = _ref.currentModule;

  const [showBrowser, setShowBrowser] = useState(false);
  const [activeTab, setActiveTab] = useState('quiz');
  const [search, setSearch] = useState('');
  const [expandedItems, setExpandedItems] = useState({});

  if (!user || !user.isProctor || !currentModule) return null;

  var data = currentModule.data;
  var quiz = data.quiz || [];
  var tickets = data.tickets || [];
  var briefs = data.briefs || [];
  var curveballs = data.curveballs || [];

  var tabs = [
    { key: 'quiz', label: '📝 ' + tc("Quiz", "ui"), count: quiz.length },
    { key: 'ticket', label: '🎫 ' + tc("Tickets", "ui"), count: tickets.length },
    { key: 'brief', label: '📋 ' + tc("Briefs", "ui"), count: briefs.length },
    { key: 'curveball', label: '🎙️ ' + tc("Zona Mixta", "ui"), count: curveballs.length }
  ];

  var searchLower = search.toLowerCase();

  var toggleExpand = function(key) {
    var e = Object.assign({}, expandedItems);
    e[key] = !e[key];
    setExpandedItems(e);
  };

  var diffColors = { easy: '#2ECC71', medium: '#F39C12', hard: '#E74C3C' };
  var diffLabels = { easy: tc("Facil", "ui"), medium: tc("Media", "ui"), hard: tc("Dificil", "ui") };
  var sevColors = { critical: '#E74C3C', high: '#F39C12', medium: '#3498DB' };

  var renderQuiz = function() {
    var filtered = quiz.filter(function(q) {
      if (!searchLower) return true;
      return (q.q && q.q.toLowerCase().indexOf(searchLower) !== -1) ||
             (q.category && q.category.toLowerCase().indexOf(searchLower) !== -1) ||
             (q.id && String(q.id).indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(q, i) {
      var key = 'quiz-' + q.id;
      var isExpanded = expandedItems[key];
      var correctLetter = String.fromCharCode(65 + q.correct);
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('div', { className: 'cb-item-badges' },
            React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, q.category),
            React.createElement('span', { className: 'cb-badge', style: { background: diffColors[q.difficulty], color: 'white' } }, diffLabels[q.difficulty])
          ),
          React.createElement('span', { className: 'cb-item-text' }, q.q.length > 120 ? q.q.substring(0, 120) + '...' : q.q),
          React.createElement('span', { className: 'cb-item-answer' }, '✅ ' + correctLetter),
          React.createElement(FlagButton, {
            user: user, contentType: 'quiz', contentId: q.id || ('Q' + (i + 1)),
            module: currentModule.id,
            contentSnapshot: q
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Pregunta completa: ", "ui")), q.q),
          React.createElement('div', { className: 'cb-item-options' },
            q.options.map(function(opt, oi) {
              return React.createElement('div', {
                key: oi,
                className: 'cb-item-option' + (oi === q.correct ? ' cb-item-option-correct' : '')
              }, String.fromCharCode(65 + oi) + ') ' + opt);
            })
          ),
          React.createElement('p', { className: 'cb-item-explanation' }, '💡 ' + q.explanation)
        )
      );
    });
  };

  var renderTickets = function() {
    var filtered = tickets.filter(function(t) {
      if (!searchLower) return true;
      return (t.title && t.title.toLowerCase().indexOf(searchLower) !== -1) ||
             (t.id && t.id.toLowerCase().indexOf(searchLower) !== -1) ||
             (t.domain && t.domain.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(t) {
      var key = 'ticket-' + t.id;
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('div', { className: 'cb-item-badges' },
            React.createElement('span', { className: 'cb-badge', style: { background: sevColors[t.severity] || '#555', color: 'white' } }, (t.severity || '').toUpperCase()),
            React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, t.domain || '')
          ),
          React.createElement('span', { className: 'cb-item-id' }, t.id),
          React.createElement('span', { className: 'cb-item-text' }, t.title),
          React.createElement(FlagButton, {
            user: user, contentType: 'ticket', contentId: t.id,
            module: currentModule.id,
            contentSnapshot: { id: t.id, title: t.title, severity: t.severity, question: t.question, hint: t.hint }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Escenario: ", "ui")), t.scenario),
          React.createElement('p', null, React.createElement('strong', null, tc("Pregunta: ", "ui")), t.question),
          React.createElement('p', null, React.createElement('strong', null, tc("Pista: ", "ui")), t.hint),
          React.createElement('pre', { className: 'cb-item-code' }, t.symptoms)
        )
      );
    });
  };

  var renderBriefs = function() {
    var filtered = briefs.filter(function(b) {
      if (!searchLower) return true;
      return (b.client && b.client.toLowerCase().indexOf(searchLower) !== -1) ||
             (b.industry && b.industry.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(b) {
      var key = 'brief-' + b.id;
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('span', { style: { fontSize: '1.3rem', marginRight: '8px' } }, b.logo),
          React.createElement('span', { className: 'cb-item-text', style: { fontWeight: 600 } }, b.client),
          React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, b.industry),
          React.createElement('span', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, b.endpoints + ' endpoints · ' + b.budget),
          React.createElement(FlagButton, {
            user: user, contentType: 'brief', contentId: b.id,
            module: currentModule.id,
            contentSnapshot: { id: b.id, client: b.client, industry: b.industry, painPoints: b.painPoints, trickRequirement: b.trickRequirement }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, 'Pain Points: ')),
          React.createElement('ul', null, (b.painPoints || []).map(function(p, pi) { return React.createElement('li', { key: pi }, p); })),
          React.createElement('p', null, React.createElement('strong', null, tc("Restricciones: ", "ui"))),
          React.createElement('ul', null, (b.constraints || []).map(function(c, ci) { return React.createElement('li', { key: ci }, c); })),
          React.createElement('p', null, React.createElement('strong', null, '🎯 ' + tc("Req. Especial: ", "ui")), b.trickRequirement)
        )
      );
    });
  };

  var renderCurveballs = function() {
    var filtered = curveballs.filter(function(cb) {
      if (!searchLower) return true;
      return (cb.text && cb.text.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(cb, i) {
      var key = 'cb-' + (cb.id || i);
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('span', { className: 'cb-item-num' }, '#' + (cb.id || (i + 1))),
          React.createElement('span', { className: 'cb-item-text' }, cb.text.length > 120 ? cb.text.substring(0, 120) + '...' : cb.text),
          React.createElement(FlagButton, {
            user: user, contentType: 'curveball', contentId: cb.id || ('curveball-' + i),
            module: currentModule.id,
            contentSnapshot: { id: cb.id, text: cb.text, context: cb.context, strongResponse: cb.strongResponse, weakResponse: cb.weakResponse }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Escenario completo: ", "ui")), cb.text),
          React.createElement('p', null, React.createElement('strong', null, '📋 ' + tc("Contexto: ", "ui")), cb.context),
          React.createElement('div', { style: { padding: '8px', background: 'rgba(46,204,113,0.05)', borderRadius: 'var(--radius-sm)', marginTop: '6px' } },
            React.createElement('strong', null, '✅ ' + tc("Respuesta fuerte: ", "ui")),
            React.createElement('p', { style: { whiteSpace: 'pre-wrap' } }, cb.strongResponse)
          ),
          React.createElement('div', { style: { padding: '8px', background: 'rgba(206,17,38,0.05)', borderRadius: 'var(--radius-sm)', marginTop: '6px' } },
            React.createElement('strong', null, '❌ ' + tc("Errores comunes: ", "ui")),
            React.createElement('p', null, cb.weakResponse)
          )
        )
      );
    });
  };

  var renderers = { quiz: renderQuiz, ticket: renderTickets, brief: renderBriefs, curveball: renderCurveballs };
  var totalItems = quiz.length + tickets.length + briefs.length + curveballs.length;

  return React.createElement('div', { className: 'content-browser-section' },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showBrowser ? '12px' : '0' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', margin: 0 } },
        '📚 ' + tc("Explorador de Contenido", "ui") + ' (' + totalItems + ' items · ' + currentModule.icon + ' ' + currentModule.name + ')'
      ),
      React.createElement('button', {
        style: { background: 'var(--bg-secondary)', border: '1px solid var(--cisco-blue)', color: 'var(--cisco-blue)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' },
        onClick: function() { setShowBrowser(!showBrowser); }
      }, showBrowser ? '▲ ' + tc("Ocultar", "ui") : '▼ ' + tc("Explorar Contenido", "ui"))
    ),

    showBrowser && React.createElement('div', null,
      // Search bar
      React.createElement('input', {
        className: 'cb-search',
        type: 'text',
        placeholder: '🔍 ' + tc("Buscar en preguntas, tickets, briefs, escenarios...", "ui"),
        value: search,
        onChange: function(e) { setSearch(e.target.value); }
      }),

      // Tabs
      React.createElement('div', { className: 'cb-tabs' },
        tabs.map(function(tab) {
          return React.createElement('button', {
            key: tab.key,
            className: 'cb-tab' + (activeTab === tab.key ? ' cb-tab-active' : ''),
            onClick: function() { setActiveTab(tab.key); }
          }, tab.label + ' (' + tab.count + ')');
        })
      ),

      // Content list
      React.createElement('div', { className: 'cb-list' },
        renderers[activeTab] ? renderers[activeTab]() : null
      )
    )
  );
}

  return React.createElement('div', { className: 'flag-overlay', onClick: onClose },
    React.createElement('div', { className: 'flag-modal', onClick: function(e) { e.stopPropagation(); } },
      React.createElement('h3', null, '🚩 ' + tc("Reportar Contenido", "ui")),
      React.createElement('div', { className: 'flag-modal-subtitle' },
        (typeLabels[contentType] || contentType) + ' · ' + contentId + (module ? ' · ' + module : '')
      ),

      React.createElement('label', { className: 'flag-label' }, tc("Que esta mal? *", "ui")),
      React.createElement('textarea', {
        className: 'flag-textarea',
        value: reason,
        onChange: function(e) { setReason(e.target.value); },
        placeholder: tc("Ej: La respuesta correcta marcada no es correcta, el escenario tiene datos inconsistentes, falta contexto...", "ui"),
        autoFocus: true
      }),

      React.createElement('label', { className: 'flag-label' }, tc("Sugerencia de correccion (opcional)", "ui")),
      React.createElement('textarea', {
        className: 'flag-textarea',
        style: { minHeight: '60px' },
        value: suggestedFix,
        onChange: function(e) { setSuggestedFix(e.target.value); },
        placeholder: tc('Ej: La respuesta correcta deberia ser "opcion C", agregar que ISE 3.x no requiere licencia Essentials para TACACS+...', "ui")
      }),

      // Content snapshot preview
      contentSnapshot && React.createElement('div', { className: 'flag-snapshot' },
        React.createElement('button', {
          className: 'flag-snapshot-label',
          style: { cursor: 'pointer', background: 'none', border: 'none', padding: 0, color: 'var(--text-muted)', fontFamily: 'Oswald, sans-serif', fontSize: '0.8rem' },
          onClick: function() { setShowSnapshot(!showSnapshot); }
        }, (showSnapshot ? '🔽' : '▶️') + ' ' + tc("Contenido capturado (snapshot)", "ui")),
        showSnapshot && React.createElement('pre', null,
          typeof contentSnapshot === 'string' ? contentSnapshot : JSON.stringify(contentSnapshot, null, 2)
        )
      ),

      React.createElement('div', { className: 'flag-actions' },
        React.createElement('button', { className: 'flag-cancel', onClick: onClose }, tc("Cancelar", "ui")),
        React.createElement('button', {
          className: 'flag-submit',
          disabled: !reason.trim() || submitting,
          onClick: handleSubmit
        }, submitting ? '⏳ ' + tc("Enviando...", "ui") : '🚩 ' + tc("Crear Flag", "ui"))
      )
    )
  );
}

// ── Flag Button (inline, proctor-only) ────────────────────
function FlagButton(_ref) {
  var user = _ref.user, contentType = _ref.contentType, contentId = _ref.contentId,
      module = _ref.module, contentSnapshot = _ref.contentSnapshot;

  const [showModal, setShowModal] = useState(false);

  if (!user || !user.isProctor) return null;

  return React.createElement(React.Fragment, null,
    React.createElement('button', {
      className: 'flag-btn',
      onClick: function(e) { e.stopPropagation(); setShowModal(true); },
      title: tc("Reportar problema con este contenido", "ui")
    },
      React.createElement('span', { className: 'flag-icon' }, '🚩'),
      ' Flag'
    ),
    showModal && React.createElement(FlagModal, {
      user: user,
      contentType: contentType,
      contentId: contentId,
      module: module,
      contentSnapshot: contentSnapshot,
      onClose: function() { setShowModal(false); }
    })
  );
}

// ── Admin Flags Panel (for ProctorDashboard) ─────────────
function AdminFlags(_ref) {
  var currentModule = _ref.currentModule;

  const [flags, setFlags] = useState([]);
  const [showFlags, setShowFlags] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [moduleFilter, setModuleFilter] = useState('');
  const [expandedSnapshots, setExpandedSnapshots] = useState({});
  const [noteInputs, setNoteInputs] = useState({});
  const [triageMsg, setTriageMsg] = useState('');

  // Poll flags when visible
  useEffect(function() {
    if (!showFlags) return;
    var load = function() {
      var filters = {};
      if (statusFilter) filters.status = statusFilter;
      if (moduleFilter) filters.module = moduleFilter;
      Api.getFlags(filters).then(setFlags).catch(function() {});
    };
    load();
    var interval = setInterval(load, 5000);
    return function() { clearInterval(interval); };
  }, [showFlags, statusFilter, moduleFilter]);

  var openCount = flags.filter(function(f) { return f.status === 'open'; }).length;
  var fixedCount = flags.filter(function(f) { return f.status === 'fixed'; }).length;
  var wontfixCount = flags.filter(function(f) { return f.status === 'wontfix'; }).length;

  var handleTriage = function(flagId, newStatus) {
    var notes = noteInputs[flagId] || '';
    Api.updateFlag(flagId, { status: newStatus, admin_notes: notes }).then(function() {
      setTriageMsg('Flag #' + flagId + ' → ' + newStatus);
      setTimeout(function() { setTriageMsg(''); }, 2500);
      // Refresh
      var filters = {};
      if (statusFilter) filters.status = statusFilter;
      if (moduleFilter) filters.module = moduleFilter;
      Api.getFlags(filters).then(setFlags).catch(function() {});
    }).catch(function(err) {
      setTriageMsg('Error: ' + err.message);
    });
  };

  var handleNoteChange = function(flagId, val) {
    var n = Object.assign({}, noteInputs);
    n[flagId] = val;
    setNoteInputs(n);
  };

  var toggleSnapshot = function(flagId) {
    var s = Object.assign({}, expandedSnapshots);
    s[flagId] = !s[flagId];
    setExpandedSnapshots(s);
  };

  var handleCopyOpenFlags = function() {
    var openFlags = flags.filter(function(f) { return f.status === 'open'; });
    if (openFlags.length === 0) {
      setTriageMsg(tc("No hay flags abiertos para copiar", "ui"));
      setTimeout(function() { setTriageMsg(''); }, 2000);
      return;
    }
    var text = tc("CONTENT FLAGS ABIERTOS — Rumbo al 5to Partido", "ui") + '\n';
    text += '='.repeat(50) + '\n\n';
    openFlags.forEach(function(f, i) {
      var date = new Date(f.created_at * 1000);
      text += (i + 1) + '. [' + f.content_type.toUpperCase() + '] ' + f.content_id + ' (' + f.module + ')\n';
      text += '   ' + tc("Reportado por: ", "ui") + f.reporter_name + ' (' + date.toLocaleDateString() + ')\n';
      text += '   ' + tc("Problema: ", "ui") + f.reason + '\n';
      if (f.suggested_fix) text += '   ' + tc("Sugerencia: ", "ui") + f.suggested_fix + '\n';
      text += '\n';
    });
    navigator.clipboard.writeText(text).then(function() {
      setTriageMsg(tc("Flags abiertos copiados al portapapeles", "ui") + ' (' + openFlags.length + ')');
      setTimeout(function() { setTriageMsg(''); }, 2500);
    }).catch(function() {
      setTriageMsg(tc("No se pudo copiar al portapapeles", "ui"));
      setTimeout(function() { setTriageMsg(''); }, 2500);
    });
  };

   var typeLabels = { quiz: '📝 ' + tc("Quiz", "ui"), ticket: '🎫 ' + tc("Ticket", "ui"), brief: '📋 ' + tc("Brief", "ui"), curveball: '🎙️ ' + tc("Zona Mixta", "ui") };
  var statusLabels = { open: '🔴 ' + tc("Abierto", "ui"), fixed: '✅ ' + tc("Resuelto", "ui"), wontfix: '🚫 ' + tc("No Fix", "ui") };

  return React.createElement('div', { className: 'admin-flags-section' },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showFlags ? '12px' : '0' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--red-light)', margin: 0 } },
        '🚩 ' + tc("Flags de Contenido", "ui") + ' (' + flags.length + ')'
      ),
      React.createElement('div', { style: { display: 'flex', gap: '6px' } },
        showFlags && flags.length > 0 && React.createElement('button', {
          style: { background: 'var(--bg-secondary)', border: '1px solid var(--border)', color: 'var(--text-secondary)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' },
          onClick: handleCopyOpenFlags
        }, '📋 ' + tc("Copiar Abiertos", "ui")),
        React.createElement('button', {
          style: { background: 'var(--bg-secondary)', border: '1px solid var(--red)', color: 'var(--red-light)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' },
          onClick: function() { setShowFlags(!showFlags); }
        }, showFlags ? '▲ ' + tc("Ocultar", "ui") : '▼ ' + tc("Ver Flags", "ui"))
      )
    ),

    showFlags && React.createElement('div', null,
      // Stats
      React.createElement('div', { className: 'admin-flags-stats' },
        React.createElement('span', { className: 'admin-flags-stat' },
          React.createElement('span', { className: 'dot dot-open' }), ' ' + openCount + ' ' + tc("abiertos", "ui")
        ),
        React.createElement('span', { className: 'admin-flags-stat' },
          React.createElement('span', { className: 'dot dot-fixed' }), ' ' + fixedCount + ' ' + tc("resueltos", "ui")
        ),
        React.createElement('span', { className: 'admin-flags-stat' },
          React.createElement('span', { className: 'dot dot-wontfix' }), ' ' + wontfixCount + ' ' + tc("no-fix", "ui")
        )
      ),

      // Filters
      React.createElement('div', { className: 'admin-flags-filters', style: { marginBottom: '12px' } },
        ['', 'open', 'fixed', 'wontfix'].map(function(s) {
          var label = s === '' ? tc("Todos", "ui") : s === 'open' ? tc("Abiertos", "ui") : s === 'fixed' ? tc("Resueltos", "ui") : tc("No Fix", "ui");
          return React.createElement('button', {
            key: 'status-' + s,
            className: 'admin-flags-filter' + (statusFilter === s ? ' active' : ''),
            onClick: function() { setStatusFilter(s); }
          }, label);
        }),
        React.createElement('span', { style: { color: 'var(--border)', margin: '0 4px' } }, '|'),
        React.createElement('button', {
          className: 'admin-flags-filter' + (moduleFilter === '' ? ' active' : ''),
          onClick: function() { setModuleFilter(''); }
        }, tc("Todos Modulos", "ui")),
        currentModule && React.createElement('button', {
          className: 'admin-flags-filter' + (moduleFilter === currentModule.id ? ' active' : ''),
          onClick: function() { setModuleFilter(currentModule.id); }
        }, currentModule.icon + ' ' + currentModule.name)
      ),

      // Triage message
      triageMsg && React.createElement('p', {
        style: { fontSize: '0.85rem', color: triageMsg.includes('Error') ? 'var(--red-light)' : 'var(--green-light)', marginBottom: '8px', fontFamily: 'Oswald, sans-serif' }
      }, triageMsg),

      // Flag cards
      flags.length === 0
        ? React.createElement('p', { className: 'admin-flags-empty' }, tc("Sin flags", "ui") + (statusFilter ? ' ' + tc("con este filtro", "ui") : '') + '.')
        : React.createElement('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '500px', overflowY: 'auto' } },
            flags.map(function(f) {
              var date = new Date(f.created_at * 1000);
              var dateStr = date.toLocaleDateString() + ' ' + date.getHours() + ':' + String(date.getMinutes()).padStart(2, '0');
              var cardClass = 'admin-flag-card' + (f.status === 'fixed' ? ' flag-fixed' : '') + (f.status === 'wontfix' ? ' flag-wontfix' : '');

              return React.createElement('div', { key: f.id, className: cardClass },
                // Top row: meta + badges
                React.createElement('div', { className: 'admin-flag-top' },
                  React.createElement('div', { className: 'admin-flag-meta' },
                    React.createElement('strong', null, f.reporter_name || f.reporter_email),
                    ' · #' + f.id + ' · ' + dateStr
                  ),
                  React.createElement('div', { className: 'admin-flag-badges' },
                    React.createElement('span', { className: 'admin-flag-badge type-' + f.content_type }, typeLabels[f.content_type] || f.content_type),
                    React.createElement('span', { className: 'admin-flag-badge status-' + f.status }, statusLabels[f.status] || f.status),
                    f.module && React.createElement('span', { className: 'admin-flag-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, f.module)
                  )
                ),

                // Content ID
                React.createElement('div', { style: { fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' } }, '📍 ' + f.content_id),

                // Reason
                React.createElement('div', { className: 'admin-flag-reason' }, '💬 ' + f.reason),

                // Suggested fix
                f.suggested_fix && React.createElement('div', { className: 'admin-flag-suggestion' }, '💡 ' + f.suggested_fix),

                // Admin notes (if any, show existing)
                f.admin_notes && React.createElement('div', { style: { fontSize: '0.8rem', color: 'var(--gold)', marginBottom: '4px', padding: '4px 8px', background: 'rgba(255,215,0,0.05)', borderRadius: 'var(--radius-sm)' } },
                  '📝 ' + tc("Notas: ", "ui") + f.admin_notes
                ),

                // Snapshot toggle
                f.content_snapshot && React.createElement('div', null,
                  React.createElement('button', {
                    className: 'admin-flag-snapshot-toggle',
                    onClick: function() { toggleSnapshot(f.id); }
                  }, (expandedSnapshots[f.id] ? '🔽' : '▶️') + ' ' + tc("Ver snapshot del contenido", "ui")),
                  expandedSnapshots[f.id] && React.createElement('div', { className: 'admin-flag-snapshot-content' },
                    React.createElement('pre', null, f.content_snapshot)
                  )
                ),

                // Triage row
                React.createElement('div', { className: 'admin-flag-triage' },
                  f.status === 'open' && React.createElement('button', {
                    className: 'btn-fixed',
                    onClick: function() { handleTriage(f.id, 'fixed'); }
                  }, '✅ ' + tc("Resuelto", "ui")),
                  f.status === 'open' && React.createElement('button', {
                    className: 'btn-wontfix',
                    onClick: function() { handleTriage(f.id, 'wontfix'); }
                  }, '🚫 ' + tc("No Fix", "ui")),
                  f.status !== 'open' && React.createElement('button', {
                    className: 'btn-reopen',
                    onClick: function() { handleTriage(f.id, 'open'); }
                  }, '🔄 ' + tc("Reabrir", "ui")),
                  React.createElement('input', {
                    className: 'admin-flag-notes',
                    placeholder: tc("Notas del admin...", "ui"),
                    value: noteInputs[f.id] || f.admin_notes || '',
                    onChange: function(e) { handleNoteChange(f.id, e.target.value); },
                    onKeyDown: function(e) {
                      if (e.key === 'Enter') {
                        Api.updateFlag(f.id, { admin_notes: noteInputs[f.id] || '' }).then(function() {
                          setTriageMsg(tc("Notas actualizadas para flag #", "ui") + f.id);
                          setTimeout(function() { setTriageMsg(''); }, 2000);
                        });
                      }
                    }
                  })
                )
              );
            })
          )
    )
  );
}

// ── Content Browser (proctor-only, all module content) ────
function ContentBrowser(_ref) {
  var user = _ref.user, currentModule = _ref.currentModule;

  const [showBrowser, setShowBrowser] = useState(false);
  const [activeTab, setActiveTab] = useState('quiz');
  const [search, setSearch] = useState('');
  const [expandedItems, setExpandedItems] = useState({});

  if (!user || !user.isProctor || !currentModule) return null;

  var data = currentModule.data;
  var quiz = data.quiz || [];
  var tickets = data.tickets || [];
  var briefs = data.briefs || [];
  var curveballs = data.curveballs || [];

  var tabs = [
    { key: 'quiz', label: '📝 ' + tc("Quiz", "ui"), count: quiz.length },
    { key: 'ticket', label: '🎫 ' + tc("Tickets", "ui"), count: tickets.length },
    { key: 'brief', label: '📋 ' + tc("Briefs", "ui"), count: briefs.length },
    { key: 'curveball', label: '🎙️ ' + tc("Zona Mixta", "ui"), count: curveballs.length }
  ];

  var searchLower = search.toLowerCase();

  var toggleExpand = function(key) {
    var e = Object.assign({}, expandedItems);
    e[key] = !e[key];
    setExpandedItems(e);
  };

  var diffColors = { easy: '#2ECC71', medium: '#F39C12', hard: '#E74C3C' };
  var diffLabels = { easy: tc("Facil", "ui"), medium: tc("Media", "ui"), hard: tc("Dificil", "ui") };
  var sevColors = { critical: '#E74C3C', high: '#F39C12', medium: '#3498DB' };

  var renderQuiz = function() {
    var filtered = quiz.filter(function(q) {
      if (!searchLower) return true;
      return (q.q && q.q.toLowerCase().indexOf(searchLower) !== -1) ||
             (q.category && q.category.toLowerCase().indexOf(searchLower) !== -1) ||
             (q.id && String(q.id).indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(q, i) {
      var key = 'quiz-' + q.id;
      var isExpanded = expandedItems[key];
      var correctLetter = String.fromCharCode(65 + q.correct);
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('div', { className: 'cb-item-badges' },
            React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, q.category),
            React.createElement('span', { className: 'cb-badge', style: { background: diffColors[q.difficulty], color: 'white' } }, diffLabels[q.difficulty])
          ),
          React.createElement('span', { className: 'cb-item-text' }, q.q.length > 120 ? q.q.substring(0, 120) + '...' : q.q),
          React.createElement('span', { className: 'cb-item-answer' }, '✅ ' + correctLetter),
          React.createElement(FlagButton, {
            user: user, contentType: 'quiz', contentId: q.id || ('Q' + (i + 1)),
            module: currentModule.id,
            contentSnapshot: q
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Pregunta completa: ", "ui")), q.q),
          React.createElement('div', { className: 'cb-item-options' },
            q.options.map(function(opt, oi) {
              return React.createElement('div', {
                key: oi,
                className: 'cb-item-option' + (oi === q.correct ? ' cb-item-option-correct' : '')
              }, String.fromCharCode(65 + oi) + ') ' + opt);
            })
          ),
          React.createElement('p', { className: 'cb-item-explanation' }, '💡 ' + q.explanation)
        )
      );
    });
  };

  var renderTickets = function() {
    var filtered = tickets.filter(function(t) {
      if (!searchLower) return true;
      return (t.title && t.title.toLowerCase().indexOf(searchLower) !== -1) ||
             (t.id && t.id.toLowerCase().indexOf(searchLower) !== -1) ||
             (t.domain && t.domain.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(t) {
      var key = 'ticket-' + t.id;
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('div', { className: 'cb-item-badges' },
            React.createElement('span', { className: 'cb-badge', style: { background: sevColors[t.severity] || '#555', color: 'white' } }, (t.severity || '').toUpperCase()),
            React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, t.domain || '')
          ),
          React.createElement('span', { className: 'cb-item-id' }, t.id),
          React.createElement('span', { className: 'cb-item-text' }, t.title),
          React.createElement(FlagButton, {
            user: user, contentType: 'ticket', contentId: t.id,
            module: currentModule.id,
            contentSnapshot: { id: t.id, title: t.title, severity: t.severity, question: t.question, hint: t.hint }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Escenario: ", "ui")), t.scenario),
          React.createElement('p', null, React.createElement('strong', null, tc("Pregunta: ", "ui")), t.question),
          React.createElement('p', null, React.createElement('strong', null, tc("Pista: ", "ui")), t.hint),
          React.createElement('pre', { className: 'cb-item-code' }, t.symptoms)
        )
      );
    });
  };

  var renderBriefs = function() {
    var filtered = briefs.filter(function(b) {
      if (!searchLower) return true;
      return (b.client && b.client.toLowerCase().indexOf(searchLower) !== -1) ||
             (b.industry && b.industry.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(b) {
      var key = 'brief-' + b.id;
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('span', { style: { fontSize: '1.3rem', marginRight: '8px' } }, b.logo),
          React.createElement('span', { className: 'cb-item-text', style: { fontWeight: 600 } }, b.client),
          React.createElement('span', { className: 'cb-badge', style: { background: 'var(--bg-primary)', color: 'var(--text-muted)', border: '1px solid var(--border)' } }, b.industry),
          React.createElement('span', { style: { fontSize: '0.8rem', color: 'var(--text-muted)' } }, b.endpoints + ' endpoints · ' + b.budget),
          React.createElement(FlagButton, {
            user: user, contentType: 'brief', contentId: b.id,
            module: currentModule.id,
            contentSnapshot: { id: b.id, client: b.client, industry: b.industry, painPoints: b.painPoints, trickRequirement: b.trickRequirement }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, 'Pain Points: ')),
          React.createElement('ul', null, (b.painPoints || []).map(function(p, pi) { return React.createElement('li', { key: pi }, p); })),
          React.createElement('p', null, React.createElement('strong', null, tc("Restricciones: ", "ui"))),
          React.createElement('ul', null, (b.constraints || []).map(function(c, ci) { return React.createElement('li', { key: ci }, c); })),
          React.createElement('p', null, React.createElement('strong', null, '🎯 ' + tc("Req. Especial: ", "ui")), b.trickRequirement)
        )
      );
    });
  };

  var renderCurveballs = function() {
    var filtered = curveballs.filter(function(cb) {
      if (!searchLower) return true;
      return (cb.text && cb.text.toLowerCase().indexOf(searchLower) !== -1);
    });
    if (filtered.length === 0) return React.createElement('p', { className: 'cb-empty' }, tc("Sin resultados.", "ui"));
    return filtered.map(function(cb, i) {
      var key = 'cb-' + (cb.id || i);
      var isExpanded = expandedItems[key];
      return React.createElement('div', { key: key, className: 'cb-item' },
        React.createElement('div', { className: 'cb-item-top', onClick: function() { toggleExpand(key); } },
          React.createElement('span', { className: 'cb-item-num' }, '#' + (cb.id || (i + 1))),
          React.createElement('span', { className: 'cb-item-text' }, cb.text.length > 120 ? cb.text.substring(0, 120) + '...' : cb.text),
          React.createElement(FlagButton, {
            user: user, contentType: 'curveball', contentId: cb.id || ('curveball-' + i),
            module: currentModule.id,
            contentSnapshot: { id: cb.id, text: cb.text, context: cb.context, strongResponse: cb.strongResponse, weakResponse: cb.weakResponse }
          })
        ),
        isExpanded && React.createElement('div', { className: 'cb-item-detail' },
          React.createElement('p', null, React.createElement('strong', null, tc("Escenario completo: ", "ui")), cb.text),
          React.createElement('p', null, React.createElement('strong', null, '📋 ' + tc("Contexto: ", "ui")), cb.context),
          React.createElement('div', { style: { padding: '8px', background: 'rgba(46,204,113,0.05)', borderRadius: 'var(--radius-sm)', marginTop: '6px' } },
            React.createElement('strong', null, '✅ ' + tc("Respuesta fuerte: ", "ui")),
            React.createElement('p', { style: { whiteSpace: 'pre-wrap' } }, cb.strongResponse)
          ),
          React.createElement('div', { style: { padding: '8px', background: 'rgba(206,17,38,0.05)', borderRadius: 'var(--radius-sm)', marginTop: '6px' } },
            React.createElement('strong', null, '❌ ' + tc("Errores comunes: ", "ui")),
            React.createElement('p', null, cb.weakResponse)
          )
        )
      );
    });
  };

  var renderers = { quiz: renderQuiz, ticket: renderTickets, brief: renderBriefs, curveball: renderCurveballs };
  var totalItems = quiz.length + tickets.length + briefs.length + curveballs.length;

  return React.createElement('div', { className: 'content-browser-section' },
    React.createElement('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: showBrowser ? '12px' : '0' } },
      React.createElement('h4', { style: { fontFamily: 'Oswald, sans-serif', color: 'var(--cisco-blue)', margin: 0 } },
        '📚 ' + tc("Explorador de Contenido", "ui") + ' (' + totalItems + ' items · ' + currentModule.icon + ' ' + currentModule.name + ')'
      ),
      React.createElement('button', {
        style: { background: 'var(--bg-secondary)', border: '1px solid var(--cisco-blue)', color: 'var(--cisco-blue)', padding: '4px 12px', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontFamily: 'Oswald, sans-serif', fontSize: '0.85rem' },
        onClick: function() { setShowBrowser(!showBrowser); }
      }, showBrowser ? '▲ ' + tc("Ocultar", "ui") : '▼ ' + tc("Explorar Contenido", "ui"))
    ),

    showBrowser && React.createElement('div', null,
      React.createElement('input', {
        className: 'cb-search',
        type: 'text',
        placeholder: '🔍 ' + tc("Buscar en preguntas, tickets, briefs, escenarios...", "ui"),
        value: search,
        onChange: function(e) { setSearch(e.target.value); }
      }),
      React.createElement('div', { className: 'cb-tabs' },
        tabs.map(function(tab) {
          return React.createElement('button', {
            key: tab.key,
            className: 'cb-tab' + (activeTab === tab.key ? ' cb-tab-active' : ''),
            onClick: function() { setActiveTab(tab.key); }
          }, tab.label + ' (' + tab.count + ')');
        })
      ),
      React.createElement('div', { className: 'cb-list' },
        renderers[activeTab] ? renderers[activeTab]() : null
      )
    )
  );
}
