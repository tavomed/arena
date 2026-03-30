/**
 * Demo/Tour Mode for "Rumbo al 5to Partido"
 * Self-contained guided tour that DRIVES the app through its real screens.
 *
 * Trigger: Ctrl+Shift+D  |  window.startDemo()  |  window.stopDemo()
 *
 * Architecture: Uses real page reloads to transition between app screens.
 * Demo state (step, gameId) persists in sessionStorage so the tour resumes
 * after each reload. NO dark overlay — just a narration bar + gold highlight ring.
 */
(function () {
  'use strict';

  if (window.__demoModeLoaded) return;
  window.__demoModeLoaded = true;

  // ── Constants ──────────────────────────────────────────
  var CISCO_BLUE  = '#049fd9';
  var GOLD        = '#FFD700';
  var BAR_Z       = 10000;
  var RING_Z      = 9990;
  var STORE_KEY   = 'r5p-demo-state';

  // ── Demo players ───────────────────────────────────────
  var DEMO_PLAYERS = [
    { name: 'Carlos Mendoza', email: 'carlos.mendoza@demo.local' },
    { name: 'Ana García', email: 'ana.garcia@demo.local' },
    { name: 'Roberto Silva', email: 'roberto.silva@demo.local' },
    { name: 'María López', email: 'maria.lopez@demo.local' },
    { name: 'Diego Torres', email: 'diego.torres@demo.local' },
    { name: 'Valentina Ruiz', email: 'valentina.ruiz@demo.local' },
    { name: 'Fernando Herrera', email: 'fernando.herrera@demo.local' },
    { name: 'Camila Ortiz', email: 'camila.ortiz@demo.local' },
    { name: 'Andrés Vargas', email: 'andres.vargas@demo.local' },
    { name: 'Lucía Fernández', email: 'lucia.fernandez@demo.local' },
    { name: 'Sebastián Castro', email: 'sebastian.castro@demo.local' },
    { name: 'Paula Morales', email: 'paula.morales@demo.local' },
    { name: 'Javier Peña', email: 'javier.pena@demo.local' },
    { name: 'Isabella Romero', email: 'isabella.romero@demo.local' },
    { name: 'Mateo Delgado', email: 'mateo.delgado@demo.local' },
  ];
  var TEAM_IDS = ['tri', 'canarinha', 'azzurra', 'naranja', 'ticos'];

  // ── State ──────────────────────────────────────────────
  var active      = false;
  var currentStep = 0;
  var els         = {};
  var navigating  = false;

  // ── Persisted demo state ───────────────────────────────
  function saveState(obj) {
    sessionStorage.setItem(STORE_KEY, JSON.stringify(obj));
  }
  function loadState() {
    try { return JSON.parse(sessionStorage.getItem(STORE_KEY)) || null; }
    catch (_) { return null; }
  }
  function clearState() {
    sessionStorage.removeItem(STORE_KEY);
  }

  function getDemoGameId() {
    var s = loadState();
    return s ? s.demoGameId : null;
  }

  // Activate all modules for the demo game (idempotent)
  function activateAllModules() {
    var gid = getDemoGameId();
    var moduleIds = Object.keys(typeof GAME_MODULES !== 'undefined' ? GAME_MODULES : {});
    var chain = Promise.resolve();
    moduleIds.forEach(function(id) {
      chain = chain.then(function() {
        return apiPost('/api/g/' + encodeURIComponent(gid) + '/activate-module', { module_id: id });
      });
    });
    return chain;
  }

  // ── API helpers ────────────────────────────────────────
  function apiPost(path, body) {
    return fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function(r) {
      if (!r.ok) return r.json().then(function(e) { throw new Error(e.detail || 'API error'); });
      return r.json();
    });
  }

  function gamePath(p) {
    var gid = getDemoGameId();
    return '/api/g/' + encodeURIComponent(gid) + p;
  }

  function delay(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }

  function waitFor(selector, timeout) {
    timeout = timeout || 8000;
    return new Promise(function(resolve) {
      var start = Date.now();
      function check() {
        var parts = selector.split(',');
        for (var i = 0; i < parts.length; i++) {
          try {
            var el = document.querySelector(parts[i].trim());
            if (el && el.offsetWidth > 0) return resolve(el);
          } catch (_) {}
        }
        if (Date.now() - start > timeout) return resolve(null);
        requestAnimationFrame(check);
      }
      check();
    });
  }

  // ── Page reload that resumes demo ──────────────────────
  function reloadToStep(nextStep) {
    var st = loadState();
    st.step = nextStep;
    saveState(st);
    window.location.reload();
  }

  // ── Highlight ring (no dark overlay) ───────────────────
  function clearHighlights() {
    document.querySelectorAll('.demo-ring').forEach(function(r) { r.remove(); });
  }

  function highlightElement(selector) {
    clearHighlights();
    if (!selector) return;
    var parts = selector.split(',');
    for (var i = 0; i < parts.length; i++) {
      try {
        var el = document.querySelector(parts[i].trim());
        if (el && el.offsetWidth > 0) {
          var ring = document.createElement('div');
          ring.className = 'demo-ring';
          var rect = el.getBoundingClientRect();
          ring.style.top = (rect.top + window.scrollY - 8) + 'px';
          ring.style.left = (rect.left + window.scrollX - 8) + 'px';
          ring.style.width = (rect.width + 16) + 'px';
          ring.style.height = (rect.height + 16) + 'px';
          document.body.appendChild(ring);
          el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
      } catch (_) {}
    }
  }

   // ── Floating toast for player registration ─────────────
   var toastEl = null;
   function showToast(text) {
     if (!toastEl) {
       toastEl = document.createElement('div');
       toastEl.id = 'demo-toast';
       toastEl.style.cssText = 'position:fixed;top:20px;right:20px;z-index:' + (BAR_Z + 1) + ';' +
         'background:linear-gradient(135deg,rgba(4,159,217,0.95),rgba(3,125,173,0.95));' +
         'color:white;padding:14px 24px;border-radius:12px;font-family:Barlow,sans-serif;font-size:1rem;' +
         'box-shadow:0 8px 32px rgba(0,0,0,0.4);transition:all 0.3s ease;' +
         'border-left:4px solid ' + GOLD + ';min-width:280px;';
       document.body.appendChild(toastEl);
     }
     toastEl.textContent = text;
     toastEl.style.opacity = '1';
     toastEl.style.transform = 'translateX(0)';
   }
   function hideToast() {
     if (toastEl) {
       toastEl.style.opacity = '0';
       toastEl.style.transform = 'translateX(100px)';
       setTimeout(function() { if (toastEl) { toastEl.remove(); toastEl = null; } }, 300);
     }
   }

   // ── Floating registered players roster ────────────────
   var rosterEl = null;
   function ensureRoster() {
     if (rosterEl) return;
     rosterEl = document.createElement('div');
     rosterEl.id = 'demo-roster';
     rosterEl.style.cssText = 'position:fixed;top:20px;right:20px;z-index:' + (BAR_Z + 1) + ';' +
       'background:linear-gradient(180deg,rgba(10,15,25,0.96),rgba(15,22,36,0.98));' +
       'color:white;padding:16px 20px;border-radius:14px;font-family:Barlow,sans-serif;' +
       'box-shadow:0 8px 40px rgba(0,0,0,0.6);border:1px solid rgba(4,159,217,0.4);' +
       'width:280px;max-height:70vh;overflow-y:auto;';
     rosterEl.innerHTML = '<div style="font-family:Oswald,sans-serif;font-size:0.8rem;color:' + CISCO_BLUE + ';text-transform:uppercase;letter-spacing:2px;margin-bottom:10px;">Jugadores Registrados</div>' +
       '<div id="demo-roster-count" style="font-family:\'Bebas Neue\',Oswald,sans-serif;font-size:1.6rem;color:' + GOLD + ';margin-bottom:8px;">0 / ' + DEMO_PLAYERS.length + '</div>' +
       '<div id="demo-roster-list" style="display:flex;flex-direction:column;gap:4px;"></div>';
     document.body.appendChild(rosterEl);
   }
   function addToRoster(name, idx) {
     ensureRoster();
     var countEl = document.getElementById('demo-roster-count');
     var listEl = document.getElementById('demo-roster-list');
     if (countEl) countEl.textContent = (idx + 1) + ' / ' + DEMO_PLAYERS.length;
     if (listEl) {
       var row = document.createElement('div');
       row.style.cssText = 'display:flex;align-items:center;gap:8px;padding:4px 8px;border-radius:6px;' +
         'background:rgba(4,159,217,0.1);animation:demo-fade-in 0.3s ease;font-size:0.85rem;';
       row.innerHTML = '<span style="color:' + GOLD + ';font-weight:bold;width:22px;text-align:right;">' + (idx + 1) + '</span>' +
         '<span style="color:#E0E0E0;">' + name + '</span>';
       listEl.appendChild(row);
       // Auto-scroll to bottom
       rosterEl.scrollTop = rosterEl.scrollHeight;
     }
   }
   function markCaptainInRoster(idx, teamId) {
     var listEl = document.getElementById('demo-roster-list');
     if (listEl && listEl.children[idx]) {
       var row = listEl.children[idx];
       row.style.background = 'rgba(255,215,0,0.15)';
       row.style.borderLeft = '3px solid ' + GOLD;
       // Add captain badge
       var badge = document.createElement('span');
       badge.style.cssText = 'margin-left:auto;font-size:0.7rem;color:' + GOLD + ';font-family:Oswald,sans-serif;text-transform:uppercase;letter-spacing:1px;';
       badge.textContent = '⭐ ' + teamId.toUpperCase();
       row.appendChild(badge);
     }
   }
   function hideRoster() {
     if (rosterEl) {
       rosterEl.style.opacity = '0';
       rosterEl.style.transform = 'translateX(100px)';
       rosterEl.style.transition = 'all 0.3s ease';
       setTimeout(function() { if (rosterEl) { rosterEl.remove(); rosterEl = null; } }, 300);
     }
   }

   // ── Simulate typing into React-controlled inputs ──────
   function simulateType(input, text) {
     // React uses a synthetic event system. We need to use the native input setter
     // to trigger React's onChange handler.
     var nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
     return new Promise(function(resolve) {
       var i = 0;
       input.focus();
       input.style.boxShadow = '0 0 12px ' + CISCO_BLUE;
       function typeChar() {
         if (i <= text.length) {
           nativeInputValueSetter.call(input, text.substring(0, i));
           input.dispatchEvent(new Event('input', { bubbles: true }));
           i++;
           setTimeout(typeChar, 40); // visible typing speed
         } else {
           input.style.boxShadow = '';
           input.blur();
           resolve();
         }
       }
       typeChar();
     });
   }

   // ── Steps ──────────────────────────────────────────────
   // setup() runs async work (API calls). If it calls reloadToStep(), the page
   // reloads and demo resumes at the specified step. Otherwise it resolves
   // normally and the narration shows.
   //
   // "needsReload: true" means setup() ends with reloadToStep() and never resolves.
   var STEPS = [
     // 0: WELCOME — create demo game room
     {
       title: '⚽ Rumbo al 5to Partido',
       narration: 'Plataforma gamificada para entrenamiento de tecnologías Cisco Security. 4 módulos, 3 idiomas, pipeline automatizado de contenido.',
       selector: null,
       setup: function() {
         // Create game room if we don't have one yet
         if (getDemoGameId()) return Promise.resolve();
         return apiPost('/api/games', {
           name: '🎮 Demo Room', location: 'Demo', created_by: 'demo'
         }).then(function(game) {
           var st = loadState();
           st.demoGameId = game.game_id;
           saveState(st);
           // Set session to new game, clear user → shows registration
           Session.setGameId(game.game_id);
           sessionStorage.removeItem('r5p-email');
           reloadToStep(0); // reload to show registration in this new game
         });
       }
     },

     // 1: REGISTRATION SCREEN (already visible after step 0 reload)
     {
       title: '📝 Registro de Jugadores',
       narration: 'Los jugadores se registran con nombre y email desde cualquier dispositivo en la misma red. El facilitador activa módulos con credenciales de admin.',
       selector: '.registration-screen',
       setup: null
     },

     // 2: REGISTER PLAYERS ONE-BY-ONE with form animation
     // Stays on registration screen (no reload). Types into the name/email inputs
     // and the Leaderboard (2s poll) + TeamLineups (5s poll) update in real-time.
     {
       title: '👥 Registrando Jugadores',
       narration: 'Observa cómo se van registrando los participantes. Cada uno entra su nombre y email — mira la tabla de posiciones actualizarse.',
       selector: '.reg-container',
        setup: function() {
          // First activate all modules silently
          var chain = activateAllModules();
          chain = chain.then(function() {
            return delay(400);
          });
         // Scroll so both form and leaderboard are visible
         chain = chain.then(function() {
           var container = document.querySelector('.reg-container');
           if (container) container.scrollIntoView({ behavior: 'smooth', block: 'start' });
           return delay(500);
         });
         // Register players one by one with form typing animation
         chain = chain.then(function() {
           var rc = Promise.resolve();
           DEMO_PLAYERS.forEach(function(p, idx) {
             rc = rc.then(function() {
               // Re-query inputs each iteration (React may re-render DOM)
               var nameInput = document.querySelector('.reg-form input[type="text"]');
               var emailInput = document.querySelector('.reg-form input[type="email"]');
               if (nameInput && emailInput) {
                 // Type name
                 return simulateType(nameInput, p.name).then(function() {
                   return delay(150);
                 }).then(function() {
                   // Type email
                   return simulateType(emailInput, p.email);
                 }).then(function() {
                   return delay(250);
                 }).then(function() {
                   // Flash the submit button with gold glow
                   var btn = document.querySelector('.reg-form .reg-submit');
                   if (btn) {
                     btn.style.boxShadow = '0 0 20px ' + GOLD;
                     btn.style.transform = 'scale(1.05)';
                     btn.style.transition = 'all 0.2s ease';
                   }
                   // Register via API (not the form button — that would log us in)
                   return apiPost(gamePath('/register'), { name: p.name, email: p.email, team: '', is_proctor: false });
                 }).then(function() {
                   // Show toast
                   showToast('⚽ ' + (idx + 1) + '/' + DEMO_PLAYERS.length + ' — ' + p.name);
                   // Reset button
                   var btn = document.querySelector('.reg-form .reg-submit');
                   if (btn) { btn.style.boxShadow = ''; btn.style.transform = ''; }
                   // Clear inputs for next player
                   var nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                   var ni = document.querySelector('.reg-form input[type="text"]');
                   var ei = document.querySelector('.reg-form input[type="email"]');
                   if (ni) { nativeSetter.call(ni, ''); ni.dispatchEvent(new Event('input', { bubbles: true })); }
                   if (ei) { nativeSetter.call(ei, ''); ei.dispatchEvent(new Event('input', { bubbles: true })); }
                   // Pause to let leaderboard poll pick up the new player
                   return delay(500);
                 });
               } else {
                 // Fallback if form not found — just register via API
                 console.log('[Demo] Form inputs not found at player ' + (idx+1) + ', using API only');
                 return apiPost(gamePath('/register'), { name: p.name, email: p.email, team: '', is_proctor: false }).then(function() {
                   showToast('⚽ ' + (idx + 1) + '/' + DEMO_PLAYERS.length + ' — ' + p.name);
                   return delay(500);
                 });
               }
             });
           });
           return rc;
         });
         // Hide toast, register proctor
         chain = chain.then(function() {
           hideToast();
           return apiPost(gamePath('/register'), { name: 'Demo Facilitador', email: 'demo@rumbo5to.demo', team: 'tri', is_proctor: true });
         });
         // Assign 5 captains
         for (var i = 0; i < 5; i++) {
           (function(idx) {
             chain = chain.then(function() {
               return apiPost(gamePath('/set-captain'), { email: DEMO_PLAYERS[idx].email, team_id: TEAM_IDS[idx] });
             }).then(function() {
               showToast('⭐ Capitán: ' + DEMO_PLAYERS[idx].name + ' → ' + TEAM_IDS[idx].toUpperCase());
               return delay(800);
             });
           })(i);
         }
         return chain.then(function() {
           showToast('✅ ' + DEMO_PLAYERS.length + ' jugadores listos!');
           return delay(2000);
         }).then(function() {
           hideToast();
         });
       }
     },

     // 3: START DRAFT — switch to captain view
     {
       title: '🏟️ Draft de Equipos',
       narration: '5 capitanes eligen jugadores en orden serpentina. 30 segundos por turno. Si no eligen a tiempo, se asigna automáticamente.',
       selector: '.draft-screen, .draft-header',
       needsReload: true,
       setup: function() {
         return apiPost(gamePath('/draft/start'), {}).then(function() {
           // Switch to a captain's view to see the draft
           Session.setEmail(DEMO_PLAYERS[0].email);
           reloadToStep(3);
         });
       }
     },

     // 4: ACCELERATED DRAFT — ~3.5s per pick so you see the dynamic
     {
       title: '⚡ Draft en Curso',
       narration: 'Cada capitán elige un jugador por turno. Observa cómo los equipos se van formando en tiempo real.',
       selector: '.draft-screen, .draft-header',
       setup: function() {
         var pickCount = 0;
         function pickNext() {
           return fetch(gamePath('/draft/status')).then(function(r) { return r.json(); })
             .then(function(status) {
               if (!status.active) return;
               var order = status.captain_order;
               var n = order.length;
               var round = status.round || 1;
               var pidx = status.current_pick_index || 0;
               var cap = round % 2 === 1 ? order[pidx % n] : order[(n - 1) - (pidx % n)];
               return fetch(gamePath('/undrafted')).then(function(r) { return r.json(); })
                 .then(function(undrafted) {
                   if (!undrafted.length) return;
                   var pick = undrafted[Math.floor(Math.random() * undrafted.length)];
                   pickCount++;
                   return apiPost(gamePath('/draft/pick'), {
                     captain_email: cap, player_email: pick.email
                   }).then(function() { return delay(3500); }).then(pickNext);
                 });
             });
         }
         return pickNext().then(function() { return delay(2000); });
       }
     },

     // 5: TEAM LINEUPS — show completed teams with funny descriptions
     {
       title: '⚽ Alineaciones Completas',
       narration: 'Después del draft, cada equipo tiene su formación. Haz click en un equipo para ver roles únicos inspirados en leyendas del fútbol.',
       selector: '.lineups-section',
       needsReload: true,
       setup: function() {
         // Clear email so App shows registration screen (where TeamLineups renders)
         // Set phase back to registration temporarily so we see the reg screen
         return apiPost(gamePath('/set-game-phase'), { phase: 'registration' }).then(function() {
           sessionStorage.removeItem('r5p-email');
           reloadToStep(5);
         });
       }
           },

     // 6: MODULE SELECTION — switch to proctor, show module grid
     {
       title: '🎯 Selección de Módulos',
       narration: '4 módulos: ISE, Secure Firewall, Secure Access y SD-WAN. Cada uno con 30+ quiz, 8 tickets, 4 briefs, 10 escenarios.',
       selector: '.module-select-grid',
       needsReload: true,
       setup: function() {
         return apiPost(gamePath('/set-game-phase'), { phase: 'playing' }).then(function() {
           return activateAllModules();
         }).then(function() {
           Session.setEmail('demo@rumbo5to.demo');
           reloadToStep(6);
         });
       }
     },

     // 7: SELECT ISE → GAME VIEW
     {
       title: '🎮 Interfaz de Juego: Cisco ISE',
       narration: 'Header con score y timer. 4 fases de competencia. Sidebar con leaderboard en tiempo real.',
       selector: '.app-header',
       needsReload: true,
       setup: function() {
         return activateAllModules().then(function() {
           return apiPost(gamePath('/set-current-module'), {
             email: 'demo@rumbo5to.demo', module_id: 'ise'
           });
         }).then(function() {
           reloadToStep(7);
         }).catch(function(err) {
           console.error('[Demo] step 7 setup failed:', err);
           reloadToStep(7);
         });
       }
     },

    // 8: i18n — SPANISH
    {
      title: '🌐 Internacionalización — Español 🇲🇽',
      narration: 'La plataforma soporta 3 idiomas. Observa el selector arriba a la derecha. Actualmente en Español...',
      selector: '#lang-root',
      setup: function() {
        if (window.setLanguage) window.setLanguage('es');
        return delay(200).then(function() {
          var sel = document.querySelector('.lang-float select');
          if (sel) { sel.size = 3; sel.style.position = 'relative'; sel.style.zIndex = '99999'; }
        });
      }
    },

    // 9: i18n — ENGLISH
    {
      title: '🌐 Language → English 🇺🇸',
      narration: '1,958 translations load instantly. Quiz, tickets, briefs, UI — everything translates. Watch the text change!',
      selector: '#lang-root',
      setup: function() {
        if (window.setLanguage) window.setLanguage('en');
        return delay(400);
      }
    },

    // 10: i18n — PORTUGUESE
    {
      title: '🌐 Idioma → Português 🇧🇷',
      narration: '1,465 traduções. Todo traduzido automaticamente via pipeline com GitHub Copilot API.',
      selector: '#lang-root',
      setup: function() {
        if (window.setLanguage) window.setLanguage('pt');
        return delay(400);
      }
    },

    // 11: BACK TO SPANISH
    {
      title: '🌐 De vuelta al Español 🇲🇽',
      narration: 'Pipeline incremental. Solo traduce strings nuevos. Cache persistente. Un comando: python translate.py --lang en',
      selector: null,
      setup: function() {
        if (window.setLanguage) window.setLanguage('es');
        var sel = document.querySelector('.lang-float select');
        if (sel) { sel.size = 1; sel.style.position = ''; sel.style.zIndex = ''; }
        return delay(300);
      }
    },

    // 12: PHASE 1 — QUIZ
    {
      title: '⚡ Fase 1: Reconocimiento de Campo',
      narration: '30 preguntas técnicas. Timer 25 min. Power-ups: 50/50, pista, skip. Racha de aciertos multiplica puntos.',
      selector: '.content-area, .quiz-card',
      setup: function() {
        return waitFor('.phase-tab').then(function() {
          var tabs = document.querySelectorAll('.phase-tab');
          if (tabs[0]) tabs[0].click();
          return delay(500);
        });
      }
    },

    // 13: PHASE 2 — VAR
    {
      title: '📺 Fase 2: VAR (Troubleshooting)',
      narration: 'Tickets reales con logs y síntomas. Pistas progresivas. Diagnóstico como un caso TAC. 30 min.',
      selector: '.content-area',
      setup: function() {
        var tabs = document.querySelectorAll('.phase-tab');
        if (tabs[1]) tabs[1].click();
        return delay(500);
      }
    },

    // 14: SWITCH TO CAPTAIN VIEW for Game Plan demo
    {
      title: '📋 Fase 3: Game Plan — Vista del Capitán',
      narration: 'Cambiamos a la vista del capitán con menos puntos — él elige primero y ve los escenarios disponibles.',
      selector: '.app-header',
      needsReload: true,
      setup: function() {
        // Simulate scores so turn order is visually clear (lowest picks first)
        var demoScores = [2400, 1800, 850, 1200, 450]; // tri, canarinha, azzurra, naranja, ticos
        var scoreChain = Promise.resolve();
        demoScores.forEach(function(pts, i) {
          scoreChain = scoreChain.then(function() {
            return apiPost(gamePath('/update-score'), {
              email: DEMO_PLAYERS[i].email, score: pts, streak: 0
            });
          });
        });
        return scoreChain.then(function() {
          // Switch to the LOWEST-scoring captain (ticos, index 4) so it's their turn
          // and the scenario cards are visible
          Session.setEmail(DEMO_PLAYERS[4].email);
          return apiPost(gamePath('/set-current-module'), {
            email: DEMO_PLAYERS[4].email, module_id: 'ise'
          });
        }).then(function() {
          reloadToStep(14);
        });
      }
    },

    // 15: GAME PLAN — Show scenario selection UI
    {
      title: '📋 Selección de Escenarios',
      narration: 'El capitán ve los briefs de clientes reales: industria, endpoints, presupuesto. Elige el que mejor se adapte a su equipo.',
      selector: '.gameplan-phase',
      setup: function() {
        var tabs = document.querySelectorAll('.phase-tab');
        if (tabs[2]) tabs[2].click();
        return delay(800).then(function() {
          showToast('👀 El capitán con menos puntos ve los escenarios y elige primero');
          return delay(3000);
        }).then(function() {
          hideToast();
        });
      }
    },

    // 16: AUTO-SELECT SCENARIOS — each captain picks in turn order
    {
      title: '⚡ Capitanes Eligen Escenarios',
      narration: 'Cada capitán selecciona un brief de cliente. Observa cómo el sistema respeta el orden — menor puntaje primero.',
      selector: '.gameplan-phase',
      setup: function() {
        // Get turn order from the API
        return fetch(gamePath('/gameplan/status')).then(function(r) { return r.json(); })
          .then(function(status) {
            var turnOrder = status.turn_order || [];
            // Only select for first 4 teams (ISE module has 4 briefs)
            var maxScenarios = 4;
            var teamsToSelect = turnOrder.slice(0, maxScenarios);
            var chain = Promise.resolve();
            teamsToSelect.forEach(function(t, scenarioIdx) {
              (function(teamId, sIdx) {
                chain = chain.then(function() {
                  // Find the captain for this team
                  var captainIdx = TEAM_IDS.indexOf(teamId);
                  if (captainIdx < 0) return Promise.resolve();
                  var captainEmail = DEMO_PLAYERS[captainIdx].email;
                  var captainName = DEMO_PLAYERS[captainIdx].name;
                  var teamName = teamId.toUpperCase();
                  // Switch session to this captain
                  Session.setEmail(captainEmail);
                  showToast('🎯 ' + captainName + ' (' + teamName + ') eligiendo escenario...');
                  return delay(1200);
                }).then(function() {
                  var captainIdx = TEAM_IDS.indexOf(teamId);
                  if (captainIdx < 0) return Promise.resolve();
                  var captainEmail = DEMO_PLAYERS[captainIdx].email;
                  // Select scenario via API
                  return apiPost(gamePath('/gameplan/select'), {
                    captain_email: captainEmail,
                    scenario_index: sIdx
                  }).catch(function(err) {
                    console.warn('[Demo] gameplan select error for ' + teamId + ':', err);
                  });
                }).then(function() {
                  var captainName = DEMO_PLAYERS[TEAM_IDS.indexOf(teamId)].name;
                  showToast('✅ ' + captainName + ' seleccionó escenario ' + (sIdx + 1));
                  return delay(2000);
                });
              })(t.team_id, scenarioIdx);
            });
            return chain;
          }).then(function() {
            hideToast();
            // Switch back to the first captain who got a scenario (first in turn order)
            return fetch(gamePath('/gameplan/status')).then(function(r) { return r.json(); })
              .then(function(finalStatus) {
                var firstSelected = (finalStatus.selections && finalStatus.selections[0]);
                if (firstSelected) {
                  var capIdx = TEAM_IDS.indexOf(firstSelected.team_id);
                  if (capIdx >= 0) Session.setEmail(DEMO_PLAYERS[capIdx].email);
                } else {
                  Session.setEmail(DEMO_PLAYERS[0].email);
                }
                return delay(500);
              });
          });
      }
    },

    // 17: ZONA MIXTA (stay as captain)
    {
      title: '🎙️ Fase 4: Zona Mixta',
      narration: 'Manejo de objeciones. Escenarios realistas. El facilitador es "cliente difícil". 20 min.',
      selector: '.content-area',
      setup: function() {
        var tabs = document.querySelectorAll('.phase-tab');
        if (tabs[3]) tabs[3].click();
        return delay(500);
      }
    },

    // 18: LEADERBOARD (switch back to proctor for remaining steps)
    {
      title: '🏆 Leaderboard en Tiempo Real',
      narration: 'Visible en todos los dispositivos. Se actualiza automáticamente. Ideal para proyectar en pantalla.',
      selector: '.sidebar',
      needsReload: true,
      setup: function() {
        Session.setEmail('demo@rumbo5to.demo');
        return apiPost(gamePath('/set-current-module'), {
          email: 'demo@rumbo5to.demo', module_id: 'ise'
        }).then(function() {
          reloadToStep(18);
        });
      }
    },

    // 19: SCALABILITY
    {
      title: '🚀 Escalabilidad & Pipeline',
      narration: 'Un comando genera módulo nuevo: 30 quiz, 8 tickets, 4 briefs, 10 escenarios. Traducción automática EN+PT. Sin programar.',
      selector: null,
      setup: null
    },

    // 20: CLOSING
    {
      title: '¿Preguntas?',
      narration: 'wwwin-github.cisco.com/josemed/arena  •  josemed@cisco.com  •  FastAPI + React + SQLite  •  AWS-ready',
      selector: null,
      isLast: true,
      setup: null
    }
  ];

  // ── CSS ────────────────────────────────────────────────
  function injectCSS() {
    if (document.getElementById('demo-mode-css')) return;
    var s = document.createElement('style');
    s.id = 'demo-mode-css';
    s.textContent = [
      'body.demo-active{padding-bottom:200px !important;}',
      '.demo-ring{position:absolute;border:3px solid ' + GOLD + ';border-radius:12px;z-index:' + RING_Z + ';pointer-events:none;box-shadow:0 0 20px ' + GOLD + ',0 0 40px rgba(255,215,0,0.3);animation:demo-pulse 1.5s ease-in-out infinite;}',
      '@keyframes demo-pulse{0%,100%{box-shadow:0 0 20px ' + GOLD + ',0 0 40px rgba(255,215,0,0.3);border-color:' + GOLD + ';}50%{box-shadow:0 0 30px ' + GOLD + ',0 0 60px rgba(255,215,0,0.5);border-color:#FFF;}}',
      '#demo-bar{position:fixed;bottom:0;left:0;right:0;z-index:' + BAR_Z + ';background:linear-gradient(180deg,rgba(10,15,25,0.93),rgba(10,15,25,0.98));border-top:3px solid ' + CISCO_BLUE + ';backdrop-filter:blur(10px);display:flex;justify-content:center;opacity:0;transform:translateY(30px);transition:opacity 300ms ease,transform 300ms ease;}',
      '#demo-bar.visible{opacity:1;transform:translateY(0);}',
      '#demo-inner{width:100%;max-width:900px;padding:18px 32px;}',
      '#demo-counter{font-family:Oswald,sans-serif;font-size:0.75rem;color:' + CISCO_BLUE + ';text-transform:uppercase;letter-spacing:2px;margin-bottom:3px;}',
      '#demo-title{font-family:"Bebas Neue",Oswald,sans-serif;font-size:1.5rem;color:' + GOLD + ';letter-spacing:2px;margin-bottom:4px;line-height:1.2;}',
      '#demo-desc{font-family:Barlow,sans-serif;font-size:0.95rem;color:#B0BEC5;line-height:1.6;margin-bottom:12px;}',
      '#demo-loading{font-family:Barlow,sans-serif;font-size:0.85rem;color:' + CISCO_BLUE + ';margin-bottom:8px;display:none;}',
      '#demo-loading.show{display:block;}',
      '#demo-nav{display:flex;gap:10px;align-items:center;flex-wrap:wrap;}',
      '.dbtn{font-family:Oswald,sans-serif;font-size:0.95rem;font-weight:500;padding:8px 22px;border-radius:8px;border:none;cursor:pointer;transition:all 0.2s;letter-spacing:0.5px;}',
      '.dbtn:hover{transform:translateY(-1px);}.dbtn:active{transform:translateY(0);}.dbtn:disabled{opacity:0.4;cursor:wait;transform:none;}',
      '.dbtn-prev{background:#1A2332;color:#F0F0F0;border:1px solid #2D3748;}',
      '.dbtn-next{background:' + CISCO_BLUE + ';color:white;}.dbtn-next:hover{background:#037DAD;}',
      '.dbtn-end{background:linear-gradient(135deg,#CE1126,#FF4757);color:white;}',
      '.dbtn-esc{background:none;border:1px solid #2D3748;color:#6B7280;font-size:0.8rem;padding:6px 14px;margin-left:auto;}.dbtn-esc:hover{border-color:#888;color:#ccc;}',
      '@media(max-width:600px){#demo-inner{padding:14px 16px;}#demo-title{font-size:1.2rem;}#demo-desc{font-size:0.85rem;}.dbtn{padding:6px 16px;font-size:0.85rem;}}',
      '@keyframes demo-fade-in{from{opacity:0;transform:translateX(20px);}to{opacity:1;transform:translateX(0);}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  // ── DOM ────────────────────────────────────────────────
  function createDOM() {
    if (els.bar) return;
    var bar = document.createElement('div');
    bar.id = 'demo-bar';
    bar.innerHTML = '<div id="demo-inner"><div id="demo-counter"></div><div id="demo-title"></div><div id="demo-desc"></div><div id="demo-loading">⏳ Preparando pantalla...</div><div id="demo-nav"></div></div>';
    document.body.appendChild(bar);
    els.bar = bar;
    els.counter = document.getElementById('demo-counter');
    els.title = document.getElementById('demo-title');
    els.desc = document.getElementById('demo-desc');
    els.loading = document.getElementById('demo-loading');
    els.nav = document.getElementById('demo-nav');
  }

  // ── Render ─────────────────────────────────────────────
  function renderStep() {
    var step = STEPS[currentStep];
    if (!step) return;
    els.counter.textContent = 'Paso ' + (currentStep + 1) + ' de ' + STEPS.length;
    els.title.textContent = step.title;
    els.desc.textContent = step.narration;
    highlightElement(step.selector);
    buildNav(step.isLast);
  }

  function buildNav(isLast) {
    var h = '';
    if (currentStep > 0) h += '<button class="dbtn dbtn-prev" id="dp">← Anterior</button>';
    if (isLast) h += '<button class="dbtn dbtn-end" id="de">Terminar Demo</button>';
    else h += '<button class="dbtn dbtn-next" id="dn">Siguiente →</button>';
    h += '<button class="dbtn dbtn-esc" id="dx">Esc</button>';
    els.nav.innerHTML = h;
    if (document.getElementById('dp')) document.getElementById('dp').addEventListener('click', goToPrev);
    if (document.getElementById('dn')) document.getElementById('dn').addEventListener('click', goToNext);
    if (document.getElementById('de')) document.getElementById('de').addEventListener('click', stopDemo);
    if (document.getElementById('dx')) document.getElementById('dx').addEventListener('click', stopDemo);
  }

  function setButtonsDisabled(d) {
    els.nav.querySelectorAll('.dbtn').forEach(function(b) { b.disabled = d; });
  }

  // ── Step navigation ────────────────────────────────────
  function goToStep(idx) {
    if (navigating || idx < 0 || idx >= STEPS.length) return;
    var step = STEPS[idx];
    currentStep = idx;
    // Update persisted step
    var st = loadState();
    if (st) { st.step = idx; saveState(st); }

    if (step.setup) {
      navigating = true;
      els.loading.classList.add('show');
      setButtonsDisabled(true);
      clearHighlights();
      els.counter.textContent = 'Paso ' + (idx + 1) + ' de ' + STEPS.length;
      els.title.textContent = step.title;
      els.desc.textContent = step.narration;

      step.setup().then(function() {
        // If setup called reloadToStep(), we never get here (page reloaded)
        navigating = false;
        els.loading.classList.remove('show');
        highlightElement(step.selector);
        buildNav(step.isLast);
        setButtonsDisabled(false);
      }).catch(function(err) {
        console.warn('[Demo] step ' + idx + ' error:', err);
        navigating = false;
        els.loading.classList.remove('show');
        renderStep();
        setButtonsDisabled(false);
      });
    } else {
      renderStep();
    }
  }

  function goToNext() { goToStep(currentStep + 1); }
  function goToPrev() { goToStep(currentStep - 1); }

  // ── Start demo (fresh) ─────────────────────────────────
  function startDemo() {
    if (active) return;
    active = true;
    currentStep = 0;
    // Save original session
    saveState({
      active: true,
      step: 0,
      demoGameId: null,
      savedEmail: sessionStorage.getItem('r5p-email'),
      savedGameId: sessionStorage.getItem('r5p-game-id')
    });
    injectCSS();
    createDOM();
    document.body.classList.add('demo-active');
    requestAnimationFrame(function() {
      els.bar.classList.add('visible');
      goToStep(0);
    });
    window.addEventListener('resize', onResize);
    window.addEventListener('scroll', onResize, true);
  }

   // ── Resume demo (after page reload) ────────────────────
   function resumeDemo(st) {
     active = true;
     currentStep = st.step;
     injectCSS();
     createDOM();
     document.body.classList.add('demo-active');
     var step = STEPS[currentStep];
     // Use step's selector, or fall back to any known app screen
     var targetSelector = (step && step.selector)
       ? step.selector
       : '.registration-screen, .draft-screen, .module-select-grid, .app-header, .sala-screen';

     function showStep() {
       els.bar.classList.add('visible');
       renderStep();
     }

     console.log('[Demo] resumeDemo step=' + currentStep + ' waiting for: ' + targetSelector);
     waitFor(targetSelector, 10000).then(function(foundEl) {
       console.log('[Demo] resumeDemo found=' + (foundEl ? foundEl.className || foundEl.tagName : 'null'));
       setTimeout(showStep, foundEl ? 300 : 100);
     });

     window.addEventListener('resize', onResize);
     window.addEventListener('scroll', onResize, true);
   }

   // ── Stop demo ──────────────────────────────────────────
   function stopDemo() {
     if (!active) return;
     active = false;
     navigating = false;
      clearHighlights();
      hideToast();
      hideRoster();
      document.body.classList.remove('demo-active');
      if (els.bar) els.bar.classList.remove('visible');

    // Close expanded lang selector
    var sel = document.querySelector('.lang-float select');
    if (sel) { sel.size = 1; sel.style.position = ''; sel.style.zIndex = ''; }

    var st = loadState();
    // Delete demo game
    if (st && st.demoGameId) {
      fetch('/api/games/' + encodeURIComponent(st.demoGameId), { method: 'DELETE' }).catch(function() {});
    }
    // Restore original session
    if (st && st.savedGameId) Session.setGameId(st.savedGameId);
    else sessionStorage.removeItem('r5p-game-id');
    if (st && st.savedEmail) Session.setEmail(st.savedEmail);
    else sessionStorage.removeItem('r5p-email');

    if (window.setLanguage) window.setLanguage('es');
    clearState();

    setTimeout(function() {
      if (els.bar) els.bar.remove();
      els = {};
      window.location.reload();
    }, 350);

    window.removeEventListener('resize', onResize);
    window.removeEventListener('scroll', onResize, true);
  }

  function toggleDemo() { active ? stopDemo() : startDemo(); }

  function onResize() {
    if (!active || navigating) return;
    var step = STEPS[currentStep];
    if (step) highlightElement(step.selector);
  }

  // ── Keyboard ───────────────────────────────────────────
  document.addEventListener('keydown', function(e) {
    if (e.ctrlKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) {
      e.preventDefault(); toggleDemo(); return;
    }
    if (!active) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goToNext(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goToPrev(); }
    else if (e.key === 'Escape') { e.preventDefault(); stopDemo(); }
  });

  // ── Auto-resume on page load ───────────────────────────
  var existingState = loadState();
  if (existingState && existingState.active) {
    resumeDemo(existingState);
  }

  // ── Public API ─────────────────────────────────────────
  window.startDemo = startDemo;
  window.stopDemo  = stopDemo;

})();
