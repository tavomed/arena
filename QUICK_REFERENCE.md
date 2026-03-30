# Rumbo al 5to Partido — Quick Reference

## 🎯 Find Things Fast

### API Endpoints by Category

| Goal | Endpoint | Method |
|------|----------|--------|
| List all games | `/api/games` | GET |
| Create game | `/api/games` | POST |
| Register player | `/api/g/{game_id}/register` | POST |
| Get player | `/api/g/{game_id}/player/{email}` | GET |
| Get leaderboard | `/api/g/{game_id}/leaderboard` | GET |
| Update score | `/api/g/{game_id}/update-score` | POST |
| Get active modules | `/api/g/{game_id}/active-modules` | GET |
| Activate module | `/api/g/{game_id}/activate-module` | POST |
| **Flag content** | `/api/g/{game_id}/flags` | POST |
| **List flags** | `/api/g/{game_id}/flags` | GET |
| **Update flag** | `/api/g/{game_id}/flags/{id}` | PATCH |
| Admin login | `/api/admin/login` | POST |
| Metrics overview | `/api/admin/metrics/overview` | GET |

### Module Registration (in modules/*.js)

```javascript
registerModule({
  id: 'firewall',                    // ← Unique ID
  name: 'Cisco Secure Firewall',
  fullName: 'Secure Firewall FTD/FMC',
  icon: '🔥',
  color: '#FF6600',
  proctorCode: 'FW2026',             // ← Activation code
  get description() { return tc('...', 'ui'); },
  get pointsName() { return tc('...', 'ui'); },
  data: {
    get quiz() { return [...]; },
    get tickets() { return [...]; },
    get briefs() { return [...]; },
    get curveballs() { return [...]; }
  },
  get bomRubric() { return [{...}]; },
  get categories() { return {...}; }
});
```

### Translation Pattern

```javascript
// Load translations once per language
loadTranslations("en", {
  "¿Cuál es la función del FMC?": "What is the function of FMC?",
  "Gestionar políticas": "Manage policies"
});

// Use in code
tc("¿Cuál es la función del FMC?", "quiz")  // Returns English if lang="en", Spanish otherwise
```

### Content Flag Workflow

```
1. Player clicks flag icon on quiz/ticket/brief
   ↓
2. FlagModal appears (flags.js)
   ↓
3. Player enters reason + suggested_fix
   ↓
4. POST /api/g/{game_id}/flags
   ↓
5. Admin sees flag in admin-dashboard.js
   ↓
6. Admin reviews + adds notes
   ↓
7. PATCH /api/g/{game_id}/flags/{id} with status="resolved"
```

### Database Tables at a Glance

```sql
-- Core game
games               → Game rooms
players             → Player state
game_state          → Shared game state

-- Authentication
admin_users         → Admin accounts
admin_sessions      → Login tokens
admin_password_resets → Reset tokens

-- Content management
flags               → Content issues (quiz/ticket/brief/curveball)
feedback            → General feedback

-- Analytics
metrics_events      → All events (logins, score changes, etc.)
```

---

## 🔍 Finding Code

### "How do I find..."

| What | Where |
|------|-------|
| Module definitions | `modules/*.js` |
| Quiz questions | `data-quiz.js` or inline in `modules/firewall.js` |
| Ticket scenarios | `data-tickets.js` |
| Briefs (game plans) | `data-briefs.js` |
| Curveballs (Zona Mixta) | `data-curveballs.js` |
| Translation system | `i18n.js` |
| English translations | `translations-en*.js` |
| Admin auth UI | `admin-auth.js` |
| Admin dashboard | `admin-dashboard.js` |
| Content flags UI | `flags.js` |
| Player feedback UI | `feedback.js` |
| Main React app | `app-part1.js`, `app-part2.js` |
| API client wrapper | `api.js` |
| Backend server | `server.py` |
| Admin users | Database: `admin_users` table |
| Content issues | Database: `flags` table |

---

## 📊 Database Query Examples

### List all flags in a game

```sql
SELECT id, reporter_email, content_type, reason, status, created_at
FROM flags
WHERE game_id = 'XXXXX'
ORDER BY created_at DESC;
```

### Get all open flags

```sql
SELECT * FROM flags
WHERE game_id = 'XXXXX' AND status = 'open'
ORDER BY created_at ASC;
```

### Get flags by module

```sql
SELECT * FROM flags
WHERE game_id = 'XXXXX' AND module = 'firewall'
ORDER BY created_at DESC;
```

### Get resolved flags

```sql
SELECT * FROM flags
WHERE game_id = 'XXXXX' AND status = 'resolved'
ORDER BY updated_at DESC;
```

---

## 🚀 Common Tasks

### Add a new module

1. Create `modules/mymodule.js`
2. Call `registerModule({...})` with full definition
3. Add to `index.html` script load order
4. Define proctor code (e.g., `MYMOD2026`)
5. Define data structure (quiz, tickets, briefs, curveballs)

### Add English translations

1. Create `translations-en-myfeature.js`
2. Call `loadTranslations("en", {...})`
3. Add to `index.html` after `i18n.js`
4. Use `tc(spanishText, "contentType")` in code

### Create a flag

**From frontend:**
```javascript
Api.createFlag({
  reporter_email: "user@example.com",
  reporter_name: "John Doe",
  content_type: "quiz",              // "quiz" | "ticket" | "brief" | "curveball"
  content_id: "fw-q1",
  module: "firewall",
  reason: "Question has typo",
  suggested_fix: "Change 'teh' to 'the'",
  content_snapshot: JSON.stringify(quizQuestion)
});
```

### Update a flag

**From backend (admin):**
```python
PATCH /api/g/{game_id}/flags/{flag_id}
{
  "status": "resolved",
  "admin_notes": "Fixed typo in question text"
}
```

---

## 🔑 Key Global Objects

### `window.I18N`
```javascript
window.I18N.currentLang      // "es" | "en" | "pt"
window.I18N.translations     // { "en": {...}, "pt": {...} }
```

### `GAME_MODULES`
```javascript
GAME_MODULES["firewall"]     // Module object
GAME_MODULES["ise"]
GAME_MODULES["secure-access"]
```

### `Api` (from api.js)
```javascript
Api.createFlag({...})        // Create flag
Api.getFlags(gameId)         // Get all flags
Api.updateFlag(gameId, id, {...})  // Update flag
Api.gradeTicket({...})       // AI grade
```

---

## 🎨 CSS Variables (from index.html)

```css
--green: #006847              // Mexico flag green
--red: #CE1126                // Mexico flag red
--gold: #D4AF37               // Trophy gold
--cisco-blue: #049FD9         // Cisco blue
--text-primary: #F0F0F0       // Main text
--text-secondary: #A0AEC0     // Secondary text
--bg-card: #1A2332            // Card background
```

---

## 📦 File Size Summary

| Category | Size | Files |
|----------|------|-------|
| Backend | 95K | server.py |
| Frontend (React) | 209K | app-part1.js + app-part2.js |
| HTML + CSS | 70K | index.html |
| Modules | 166K | firewall.js + secure-access.js + ise.js |
| Translations | 400K+ | translations-en*.js + cache |
| Game Data | 83K | data-*.js |
| Total (excl. uploads) | ~1.2M | - |

---

## ⏱️ Script Load Order (index.html)

```
1. i18n.js                           ← MUST be first
2. translations-en*.js               ← All translations BEFORE data
3. data-*.js                         ← Quiz/ticket/brief data
4. modules/registry.js               ← Registry
5. modules/*.js                      ← Module definitions
6. api.js                            ← API client
7. admin-*.js                        ← Admin components
8. flags.js, feedback.js, draft-audio.js
9. app-part1.js, app-part2.js        ← React app (LAST)
```

---

## 🔐 Admin Credentials (default)

```
Email: josemed@cisco.com
Password: Rumbo2026!  (temporary — must change on first login)
Role: superadmin
```

---

**Last Updated:** 2026-03-29
