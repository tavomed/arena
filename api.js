// ============================================================
// API CLIENT — Replaces localStorage Storage object
// All state now lives on the server (FastAPI + SQLite)
// ============================================================

var API_BASE = '';  // Same origin — server serves both API and static files

function _gamePath(path) {
  var gid = Session.getGameId();
  if (!gid) throw new Error('No game_id set. Join or create a game first.');
  return '/api/g/' + encodeURIComponent(gid) + path;
}

var Api = {
  // --- Low-level fetch wrapper ---
  _fetch: function(path, opts) {
    opts = opts || {};
    opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    return fetch(API_BASE + path, opts).then(function(res) {
      if (!res.ok) return res.json().then(function(e) { throw new Error(e.detail || 'API error'); });
      return res.json();
    });
  },
  _get: function(path) { return this._fetch(path); },
  _post: function(path, body) { return this._fetch(path, { method: 'POST', body: JSON.stringify(body) }); },
  _delete: function(path) { return this._fetch(path, { method: 'DELETE' }); },

  // --- Game Management (NOT game-scoped) ---
  createGame: function(name, location, createdBy) {
    return this._post('/api/games', { name: name, location: location, created_by: createdBy });
  },
  listGames: function() {
    return this._get('/api/games');
  },
  getGame: function(gameId) {
    return this._get('/api/games/' + encodeURIComponent(gameId));
  },
  deleteGame: function(gameId) {
    return this._delete('/api/games/' + encodeURIComponent(gameId));
  },

  // --- Player / Auth ---
  register: function(name, email, team, isProctor) {
    return this._post(_gamePath('/register'), { name: name, email: email, team: team, is_proctor: !!isProctor });
  },
  getPlayer: function(email) {
    return this._get(_gamePath('/player/' + encodeURIComponent(email)));
  },
  getLeaderboard: function() {
    return this._get(_gamePath('/leaderboard'));
  },
  getAllPlayers: function() {
    return this._get(_gamePath('/all-players'));
  },

  // --- Score ---
  updateScore: function(email, score, streak) {
    return this._post(_gamePath('/update-score'), { email: email, score: score, streak: streak });
  },
  awardPoints: function(email, points) {
    return this._post(_gamePath('/award-points'), { email: email, points: points });
  },

  // --- Quiz Progress ---
  saveQuizProgress: function(email, quizProgress, score, streak) {
    return this._post(_gamePath('/save-quiz-progress'), { email: email, quiz_progress: quizProgress, score: score, streak: streak });
  },

  // --- Power-Ups ---
  savePowerUps: function(email, powerUps) {
    return this._post(_gamePath('/save-power-ups'), { email: email, power_ups: powerUps });
  },
  resetPowerUp: function(email, powerUpKey) {
    return this._post(_gamePath('/reset-power-up'), { email: email, power_up_key: powerUpKey });
  },
  resetAllPowerUps: function(email) {
    return this._post(_gamePath('/reset-power-up'), { email: email, power_up_key: 'all' });
  },

  // --- Quiz Requeue ---
  requeueQuestion: function(email, questionId, pointsToSubtract) {
    return this._post(_gamePath('/requeue-question'), { email: email, question_id: questionId, points_to_subtract: pointsToSubtract || 0 });
  },

  // --- BOM Uploads ---
  saveBomUploads: function(email, bomUploads) {
    return this._post(_gamePath('/save-bom-uploads'), { email: email, bom_uploads: bomUploads });
  },

  // --- Module Activation ---
  getActiveModules: function() {
    return this._get(_gamePath('/active-modules'));
  },
  activateModule: function(moduleId) {
    return this._post(_gamePath('/activate-module'), { module_id: moduleId });
  },

  // --- Current Module ---
  setCurrentModule: function(email, moduleId) {
    return this._post(_gamePath('/set-current-module'), { email: email, module_id: moduleId });
  },

  // --- Custom Codes ---
  getCustomCodes: function() {
    return this._get(_gamePath('/custom-codes'));
  },
  setModuleCode: function(moduleId, code) {
    return this._post(_gamePath('/set-module-code'), { module_id: moduleId, code: code });
  },

  // --- Logout ---
  logout: function(email) {
    return this._post(_gamePath('/logout/' + encodeURIComponent(email)), {});
  },

  // --- Full Game Reset ---
  resetGame: function() {
    return this._post(_gamePath('/reset-game'), {});
  },

  // --- Global Phase Timer ---
  getTimerStatus: function() {
    return this._get(_gamePath('/timer/status'));
  },
  startTimer: function(phaseId) {
    return this._post(_gamePath('/timer/start'), { phase_id: phaseId });
  },
  pauseTimer: function(phaseId) {
    return this._post(_gamePath('/timer/pause'), { phase_id: phaseId });
  },

  // --- Game Phase ---
  getGamePhase: function() {
    return this._get(_gamePath('/game-phase'));
  },
  setGamePhase: function(phase) {
    return this._post(_gamePath('/set-game-phase'), { phase: phase });
  },

  // --- Captain Management ---
  setCaptain: function(email, teamId) {
    return this._post(_gamePath('/set-captain'), { email: email, team_id: teamId });
  },
  removeCaptain: function(email, teamId) {
    return this._post(_gamePath('/remove-captain'), { email: email, team_id: teamId });
  },

  // --- Draft System ---
  getDraftStatus: function() {
    return this._get(_gamePath('/draft/status'));
  },
  startDraft: function() {
    return this._post(_gamePath('/draft/start'), {});
  },
  draftPick: function(captainEmail, playerEmail) {
    return this._post(_gamePath('/draft/pick'), { captain_email: captainEmail, player_email: playerEmail });
  },

  // --- Teams ---
  getTeams: function() {
    return this._get(_gamePath('/teams'));
  },
  getUndrafted: function() {
    return this._get(_gamePath('/undrafted'));
  },
  resetDraft: function() {
    return this._post(_gamePath('/reset-draft'), {});
  },
  getDraftMusic: function() {
    return this._get(_gamePath('/draft-music'));
  },
  uploadDraftMusic: function(file) {
    var gid = Session.getGameId();
    if (!gid) throw new Error('No game_id set');
    var formData = new FormData();
    formData.append('file', file);
    return fetch('/api/g/' + encodeURIComponent(gid) + '/draft-music/upload', { method: 'POST', body: formData })
      .then(function(r) { if (!r.ok) throw new Error('Upload failed'); return r.json(); });
  },
  deleteDraftMusic: function() {
    var gid = Session.getGameId();
    if (!gid) throw new Error('No game_id set');
    return fetch('/api/g/' + encodeURIComponent(gid) + '/draft-music', { method: 'DELETE' })
      .then(function(r) { return r.json(); });
  },
  // --- Feedback ---
  submitFeedback: function(data) {
    return this._post(_gamePath('/feedback'), data);
  },
  getAllFeedback: function() {
    return this._get(_gamePath('/feedback'));
  },
  checkSurvey: function(email) {
    return this._get(_gamePath('/feedback/check-survey?email=' + encodeURIComponent(email)));
  },

  // --- Post-Game Report ---
  getPostGameReport: function() {
    return this._get(_gamePath('/report/post-game'));
  },

  // --- Quiz & Ticket Randomization ---
  getQuizAssignment: function(email, module, total, count) {
    return this._get(_gamePath('/quiz-assignment?email=' + encodeURIComponent(email) + '&module=' + encodeURIComponent(module) + '&total=' + total + '&count=' + (count || 20)));
  },
  getTicketsAssignment: function(email, module, total, count) {
    return this._get(_gamePath('/tickets-assignment?email=' + encodeURIComponent(email) + '&module=' + encodeURIComponent(module) + '&total=' + total + '&count=' + (count || 6)));
  },

  // --- Game Plan ---
  getGamePlanStatus: function() {
    return this._get(_gamePath('/gameplan/status'));
  },
  selectGamePlanScenario: function(captainEmail, scenarioIndex) {
    return this._post(_gamePath('/gameplan/select'), { captain_email: captainEmail, scenario_index: scenarioIndex });
  },

  // --- AI Grading ---
  gradeTicket: function(data) {
    return this._post(_gamePath('/grade-ticket'), data);
  },

  // --- Ticket Answers ---
  saveTicketAnswer: function(data) {
    return this._post(_gamePath('/ticket-answer'), data);
  },
  getTicketAnswers: function(module) {
    var qs = module ? '?module=' + encodeURIComponent(module) : '';
    return this._get(_gamePath('/ticket-answers' + qs));
  },
  proctorScoreTicket: function(email, ticketId, score) {
    return this._post(_gamePath('/ticket-answer/proctor-score'), { email: email, ticket_id: ticketId, score: score });
  },

  // --- Content Flags ---
  createFlag: function(data) {
    return this._post(_gamePath('/flags'), data);
  },
  getFlags: function(filters) {
    var params = [];
    if (filters) {
      if (filters.status) params.push('status=' + encodeURIComponent(filters.status));
      if (filters.module) params.push('module=' + encodeURIComponent(filters.module));
      if (filters.content_type) params.push('content_type=' + encodeURIComponent(filters.content_type));
    }
    var qs = params.length > 0 ? '?' + params.join('&') : '';
    return this._get(_gamePath('/flags' + qs));
  },
  updateFlag: function(flagId, data) {
    return this._fetch(_gamePath('/flags/' + flagId), { method: 'PATCH', body: JSON.stringify(data) });
  }
};

// ============================================================
// SESSION — Lightweight local session tracking
// Only stores the current user's email in sessionStorage
// so we know who "we" are after a page refresh.
// All actual data comes from the server.
// ============================================================
var Session = {
  getEmail: function() { return sessionStorage.getItem('r5p-email') || null; },
  setEmail: function(email) { sessionStorage.setItem('r5p-email', email); },
  getGameId: function() { return sessionStorage.getItem('r5p-game-id') || null; },
  setGameId: function(gameId) { sessionStorage.setItem('r5p-game-id', gameId); },
  clear: function() { sessionStorage.removeItem('r5p-email'); sessionStorage.removeItem('r5p-game-id'); }
};
