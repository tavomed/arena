# Rumbo al 5to Partido — Complete Project Map

**Last Updated:** 2026-03-29  
**Project Type:** Interactive multi-module game with admin dashboard, i18n support, and content flagging system  
**Technology:** FastAPI (Python 3.14) backend + React frontend + SQLite database

---

## 📊 File Structure & Sizes

### Root Level Files
```
server.py                                95K  ← FastAPI backend: games, players, auth, flags, metrics
index.html                               70K  ← Main HTML entry point with embedded CSS
app-part1.js                             64K  ← React app initialization (part 1)
app-part2.js                            145K  ← React app core logic (part 2)
i18n.js                                 4.0K  ← Translation system core
api.js                                  9.8K  ← Frontend API client wrapper

data-quiz.js                             19K  ← ISE quiz data structure
data-tickets.js                          25K  ← Trouble ticket scenarios
data-briefs.js                           20K  ← Game plan briefs (customer scenarios)
data-curveballs.js                       19K  ← Zona Mixta (curveball) scenarios

flags.js                                 42K  ← Content flag modal + browser (proctor)
feedback.js                              11K  ← Feedback submission UI
admin-auth.js                            34K  ← Admin login + password reset UI
admin-dashboard.js                       23K  ← Admin metrics + game management

translate.py                             16K  ← Python translation orchestrator
extract_tc_strings.py                   3.4K  ← Extract translatable strings
import_existing_translations.py         2.1K  ← Import translation JSON

translations_cache.json                 455K  ← Compiled translation dictionary
translations-en.js                       28K  ← English UI translations
translations-en-*.js                    varies ← Language-specific translations

Documentation:
  READING_ORDER.md                      8.8K  ← How to navigate this codebase
  DATA_STRUCTURES_REPORT.md              30K  ← Full data structure inventory
  I18N_TRANSLATION_CATALOG.md            57K  ← Translation catalog
  INDEX_DOCUMENTATION.md                 11K  ← Index of all major functions
  DEPLOY.md                             6.4K  ← Deployment guide
  RENDERING_DIAGRAM.txt                  24K  ← Component rendering flow

Modules:
  modules/registry.js                   433B  ← Module registration system (2 functions)
  modules/ise.js                        2.2K  ← ISE module definition
  modules/firewall.js                   76K  ← Cisco Secure Firewall module inline data
  modules/secure-access.js              88K  ← Secure Access module inline data

Media:
  uploads/                               269M  ← Draft music/audio files
```

---

## 🏗️ Architecture Overview

### Backend (Python FastAPI)

**Database: SQLite (`rumbo5to.db`)**
```sql
-- Core game data
games                    → Game rooms (game_id, name, location, created_by, status)
players                  → Player state per game (email, team, score, quiz_progress, power_ups)
game_state               → Shared game state (active_modules, custom_codes, phase_timers)

-- Content management
flags                    → Content flags (reporter, content_type, reason, status, admin_notes)
feedback                 → General feedback from players

-- Authentication
admin_users              → Admin accounts (email, password_hash, display_name, role)
admin_sessions           → Admin login tokens (token_hash, expires_at, revoked)
admin_password_resets    → Password reset flows (token_hash, expires_at, used)

-- Metrics & Analytics
metrics_events           → All game events (ts, game_id, actor_type, event_type, payload)
```

**Key API Endpoints:**

```
# Authentication (admin)
POST   /api/admin/login                 → Create session token
POST   /api/admin/logout                → Revoke token
POST   /api/admin/change-password       → Change password (with verification)
POST   /api/admin/forgot-password       → Email reset link
POST   /api/admin/reset-password        → Reset using token

# Admin Management
GET    /api/admin/admins                → List all admins
POST   /api/admin/admins                → Create new admin (temp password)
PATCH  /api/admin/admins/{id}           → Update admin status
POST   /api/admin/admins/{id}/reset-password → Reset admin password

# Metrics (admin-only)
GET    /api/admin/metrics/overview      → Global metrics summary
GET    /api/admin/metrics/my-overview   → Metrics for games created by this admin
GET    /api/admin/metrics/timeseries    → Time-series metrics
GET    /api/admin/metrics/events        → List metrics events
GET    /api/admin/metrics/per-game/{id} → Metrics for specific game
GET    /api/admin/metrics/export.csv    → Export metrics as CSV

# Games (multi-tenant)
POST   /api/games                       → Create game room
GET    /api/games                       → List all games
GET    /api/games/{game_id}             → Get game details
DELETE /api/games/{game_id}             → Delete game + all data

# Players
POST   /api/g/{game_id}/register        → Register player
GET    /api/g/{game_id}/player/{email}  → Get player state
GET    /api/g/{game_id}/leaderboard     → Get leaderboard
GET    /api/g/{game_id}/all-players     → Get all players (proctor)

# Scoring
POST   /api/g/{game_id}/update-score    → Update player score/streak
POST   /api/g/{game_id}/award-points    → Add points to player

# Quiz & Progress
POST   /api/g/{game_id}/save-quiz-progress    → Save quiz state
POST   /api/g/{game_id}/save-power-ups        → Save power-up state
POST   /api/g/{game_id}/reset-power-up        → Reset power-up
POST   /api/g/{game_id}/requeue-question      → Remove question from progress
POST   /api/g/{game_id}/save-bom-uploads      → Save BOM upload refs

# Modules
GET    /api/g/{game_id}/active-modules  → List active modules
POST   /api/g/{game_id}/activate-module → Activate module by ID
POST   /api/g/{game_id}/set-current-module    → Set player's current module
POST   /api/g/{game_id}/set-module-code      → Set proctor custom code

# Content Flags (review/approval)
POST   /api/g/{game_id}/flags           → Create flag (player reports issue)
GET    /api/g/{game_id}/flags           → List flags (filtered by status, module, type)
PATCH  /api/g/{game_id}/flags/{flag_id} → Update flag (admin triage: status, notes)

# Tickets (AI grading)
POST   /api/g/{game_id}/grade-ticket    → Grade ticket with OpenAI
POST   /api/g/{game_id}/save-ticket-answer     → Save ticket answer
POST   /api/g/{game_id}/proctor-score-ticket   → Proctor manually grades ticket

# Draft Management
POST   /api/g/{game_id}/reset-draft     → Reset draft state
GET    /api/g/{game_id}/draft-music     → Check for draft music
POST   /api/g/{game_id}/draft-music/upload    → Upload draft audio/video

# Other
POST   /api/g/{game_id}/logout/{email}  → Logout player
```

---

## 🎮 Module System

### Registration Pattern

**Location:** `modules/registry.js`

```javascript
// Global module registry
const GAME_MODULES = {};
const MODULE_MASTER_CODE = 'RUMBO2026';

// Registration function (called by each module)
function registerModule(mod) {
  GAME_MODULES[mod.id] = mod;
}

// Module must define:
registerModule({
  id:              'string',       // e.g., 'ise', 'firewall'
  name:            'string',       // e.g., 'Cisco ISE'
  fullName:        'string',       // e.g., 'Identity Services Engine'
  icon:            'emoji',        // e.g., '🛡️'
  color:           '#XXXXXX',      // Hex color
  proctorCode:     'UPPER_CASE',   // e.g., 'ISE2026'
  get description() { return tc('...', 'ui'); },
  get pointsName() { return tc('...', 'ui'); },
  data: {
    get quiz()      { return [...]; },     // Array of quiz questions
    get tickets()   { return [...]; },     // Array of tickets
    get briefs()    { return [...]; },     // Array of briefs
    get curveballs() { return [...]; }     // Array of curveballs
  },
  get bomRubric() { return [{category, points, check}, ...]; },
  get categories() { return {[tc('Name', 'ui')]: '#COLOR', ...}; }
})
```

**Required Fields:**
- `id`: Unique identifier (used in URLs, API)
- `name`: Short name (display)
- `fullName`: Full name for tooltips
- `icon`: Emoji icon
- `color`: Primary color (CSS hex)
- `proctorCode`: Activation code (uppercase, used by proctor to unlock module)
- `description`: Get function returning translated description
- `pointsName`: Get function returning translated points label
- `data`: Object with getters returning arrays of quiz/tickets/briefs/curveballs
- `bomRubric`: BOM scoring rubric (category, points, check description)
- `categories`: Map of question categories to colors

**Active Modules:**
1. **ISE** (`modules/ise.js`) — Identity Services Engine
   - Proctor Code: `ISE2026`
   - Data: Quiz + Tickets + Briefs + Curveballs from data-*.js

2. **Firewall** (`modules/firewall.js`) — Cisco Secure Firewall (FTD/FMC)
   - Proctor Code: `FW2026`
   - Data: **Inline** in module file (getFW_QUIZ_QUESTIONS(), etc.)
   - 776 lines of question/ticket data

3. **Secure Access** (`modules/secure-access.js`) — Cisco Secure Access
   - Proctor Code: `SECACCESS2026`
   - Data: **Inline** in module file
   - 87.9K file (largest module)

---

## 🗣️ Translation System (i18n)

**Location:** `i18n.js`  
**Default Language:** Spanish (es)

### Core Functions

```javascript
// Main translation function (can pass optional contentType for metadata)
tc(text, contentType?)  // e.g., tc("Pregunta Quiz", "quiz")

// Language management
setLanguage(lang)       // "es" | "en" | "pt"
getLanguage()           // Returns current language
onLanguageChange(cb)    // Subscribe to language change events

// Load translations
loadTranslations(lang, dict)  // Merge translation dictionary
// Example:
loadTranslations("en", {
  "Pregunta Quiz": "Quiz Question",
  "Ticket VAR": "Ticket VAR",
  ...
})
```

### Translation Files

**Load Order (in index.html):**
```html
<script src="i18n.js"></script>                          <!-- Core i18n -->
<script src="translations-en.js"></script>              <!-- Common English -->
<script src="translations-en-ui.js"></script>           <!-- UI strings -->
<script src="translations-en-firewall-content.js"></script>
<script src="translations-en-firewall-quiz.js"></script>
<script src="translations-en-tickets.js"></script>
<script src="translations-en-briefs.js"></script>
<script src="translations-en-curveballs.js"></script>
<script src="translations-en-secure-access.js"></script>
<script src="modules/registry.js"></script>             <!-- Modules register AFTER translations -->
<script src="modules/ise.js"></script>
<script src="modules/firewall.js"></script>
<script src="modules/secure-access.js"></script>
<script src="app-part1.js"></script>                    <!-- React app AFTER all data -->
<script src="app-part2.js"></script>
```

**Translation Dictionary Format:**
```javascript
// Example: translations-en.js
loadTranslations("en", {
  "Domina ISE: arquitectura, licenciamiento, troubleshooting...": "Master ISE: architecture, licensing, troubleshooting...",
  "Puntos": "Points",
  ...
})
```

**Content Types** (metadata, for organizing translations):
- `"quiz"` — Quiz questions
- `"ticket"` — Ticket VAR scenarios
- `"brief"` — Game plan briefs
- `"curveball"` — Zona Mixta scenarios
- `"ui"` — UI strings

---

## 📋 Script Load Order (index.html)

```html
<!DOCTYPE html>
<html lang="es-MX">
<head>
  <!-- Meta + Fonts -->
  <meta charset="UTF-8">
  <link href="...googleapis.com/css2?family=..." rel="stylesheet">
  <!-- Inline CSS (~3K lines) -->
  <style>/* All styling embedded */</style>
</head>
<body>
  <div id="root"></div>
  
  <!-- PHASE 1: Core Infrastructure -->
  <script src="i18n.js"></script>                    <!-- i18n FIRST -->
  
  <!-- PHASE 2: Translation Dictionaries -->
  <script src="translations-en.js"></script>
  <script src="translations-en-ui.js"></script>
  <script src="translations-en-firewall-content.js"></script>
  <script src="translations-en-firewall-quiz.js"></script>
  <script src="translations-en-tickets.js"></script>
  <script src="translations-en-briefs.js"></script>
  <script src="translations-en-curveballs.js"></script>
  <script src="translations-en-secure-access.js"></script>
  
  <!-- PHASE 3: Game Data -->
  <script src="data-quiz.js"></script>
  <script src="data-tickets.js"></script>
  <script src="data-briefs.js"></script>
  <script src="data-curveballs.js"></script>
  
  <!-- PHASE 4: Module Registry + Module Definitions -->
  <script src="modules/registry.js"></script>
  <script src="modules/ise.js"></script>
  <script src="modules/firewall.js"></script>
  <script src="modules/secure-access.js"></script>
  
  <!-- PHASE 5: React App + UI Components -->
  <script src="api.js"></script>          <!-- API client -->
  <script src="admin-auth.js"></script>   <!-- Admin auth UI -->
  <script src="admin-dashboard.js"></script>
  <script src="flags.js"></script>        <!-- Content flags + review -->
  <script src="feedback.js"></script>     <!-- Player feedback -->
  <script src="draft-audio.js"></script>  <!-- Draft music controls -->
  <script src="app-part1.js"></script>    <!-- Main React app (part 1) -->
  <script src="app-part2.js"></script>    <!-- Main React app (part 2) -->
</body>
</html>
```

---

## 🚩 Content Flagging & Review System

### The Workflow

1. **Player/Proctor Flags Content**
   - Click flag icon on any quiz/ticket/brief/curveball
   - FlagModal opens (location: `flags.js`)
   - Enter reason + suggested fix + content snapshot
   - Submit → calls `Api.createFlag()`

2. **Backend Stores Flag**
   - POST `/api/g/{game_id}/flags`
   - Creates record in `flags` table:
     ```sql
     id, game_id, reporter_email, reporter_name, content_type, content_id,
     module, reason, suggested_fix, content_snapshot, status='open', admin_notes='',
     created_at, updated_at
     ```

3. **Admin Reviews Flags**
   - GET `/api/g/{game_id}/flags` (filters by status/module/type)
   - AdminDashboard shows flag list (location: `admin-dashboard.js`)
   - Click flag → view details + content snapshot
   - Update status: `open` → `reviewing` → `resolved` → `wontfix`
   - Add admin notes explaining action

4. **Admin Updates Flag**
   - PATCH `/api/g/{game_id}/flags/{flag_id}`
   - Update `status` and/or `admin_notes`
   - Timestamp `updated_at` automatically

### Flag Data Structure

**Create Request (from player):**
```python
class CreateFlagRequest(BaseModel):
    reporter_email: str          # Player who flagged
    reporter_name: str = ""      # Player display name
    content_type: str            # "quiz" | "ticket" | "brief" | "curveball"
    content_id: str              # Question/ticket/brief ID
    module: str = ""             # Module name (e.g., "firewall")
    reason: str                  # Why is this wrong?
    suggested_fix: str = ""      # How to fix it?
    content_snapshot: str = ""   # Full content JSON for context
```

**Update Request (from admin):**
```python
class UpdateFlagRequest(BaseModel):
    status: str = ""             # "open" | "reviewing" | "resolved" | "wontfix"
    admin_notes: str = ""        # Admin action notes
```

**Flag Statuses:**
- `open` — Newly reported, awaiting admin review
- `reviewing` — Admin is investigating
- `resolved` — Issue fixed in code/data
- `wontfix` — Rejected (user misunderstood, etc.)

### UI Components

**FlagModal** (`flags.js`):
- Modal for player to flag content
- Input fields: reason, suggested_fix
- Shows content snapshot (collapsible)
- Submits to backend

**ContentBrowser** (`flags.js`):
- Proctor-only content browser
- Tabs: Quiz | Tickets | Briefs | Zona Mixta
- Search + expand/collapse items
- Show correct answers, explanations
- Flag any item directly

---

## 🎮 Game Phases & State Management

**Current game phases:**
1. `registration` — Players join, select teams
2. `draft` — Captain draft (football/soccer style)
3. `game` — Main game play (modules)
4. `scoring` — Final scoring tally

**Shared game state** (stored in `game_state` table):
```javascript
{
  game_id: "XXXXX",
  state: {
    active_modules: ["ise", "firewall"],      // Which modules are enabled
    custom_codes: {                            // Proctor-set unlock codes
      "ise": "CUSTOM123",
      "firewall": "CUSTOM456"
    },
    phase_timers: {                            // Phase countdown timers
      "quiz": 1800,                            // 30 minutes
      "tickets": 2400                          // 40 minutes
    },
    game_phase: "game",                        // Current phase
    draft_state: { /* team assignments */ },   // Draft picks
    gameplan_selections: { /* selections */ }  // Game plan picks
  }
}
```

---

## 🔐 Admin Authentication

**Admin Endpoints:**
- All admin endpoints require `Authorization: Bearer {token}` header
- Token is a 48-character URL-safe string
- Tokens hash-stored in DB (SHA256)
- Tokens expire after 7 days
- Automatic revocation on: password reset, logout, status change

**Auth Flow:**
1. Admin logs in with email + password
2. Server checks password (bcrypt)
3. Creates session token, returns to client
4. Client stores token in localStorage
5. Client sends token in `Authorization` header on all subsequent requests
6. Server validates token on each request

**Password Reset:**
1. Admin clicks "Forgot Password"
2. Server sends email with reset link (includes token)
3. Admin clicks link, enters new password
4. Server validates token (1-hour expiry), updates password
5. All existing sessions revoked for security

---

## 📊 Metrics & Analytics

**Tracked Events:**
- `player.registered` — Player joins game
- `game.created` — Game room created
- `game.deleted` — Game room deleted
- `admin.login.succeeded` — Admin login
- `admin.login.failed` — Admin login failed
- `admin.password.changed` — Admin password changed
- `admin.password.reset` — Admin password reset
- `admin.password_reset.requested` — Reset email sent
- `admin.password_reset.completed` — Reset completed
- `admin.created` — New admin user created

**Metrics Endpoints:**
- `/api/admin/metrics/overview` — Global stats (games, players, events)
- `/api/admin/metrics/my-overview` — Stats for admin's games only
- `/api/admin/metrics/timeseries` — Trends over time
- `/api/admin/metrics/events` — List raw events (filterable)
- `/api/admin/metrics/per-game/{id}` — Stats for one game
- `/api/admin/metrics/export.csv` — Download events as CSV

---

## 🛠️ Key Technologies

**Backend:**
- Python 3.14
- FastAPI (async web framework)
- SQLite (WAL mode for concurrent access)
- bcrypt (password hashing)
- OpenAI API (optional, for ticket grading)
- SMTP (optional, for password reset emails)

**Frontend:**
- React (via CDN, not bundled)
- CSS-in-HTML (all styling in `<style>` tag)
- No build step required
- Translations loaded dynamically
- Modules load dynamically

**Database:**
- SQLite (single file: `rumbo5to.db`)
- WAL mode for parallel read/write
- Foreign keys enabled
- Indices on frequently queried columns

---

## 🚀 Deployment

See `DEPLOY.md` for full instructions.

**Environment Variables:**
```bash
R5P_DB_PATH=rumbo5to.db                 # SQLite DB file path
OPENAI_API_KEY=sk-...                   # (optional) OpenAI API key for ticket grading
SMTP_HOST=smtp.gmail.com                # (optional) SMTP server
SMTP_PORT=587
SMTP_USER=noreply@example.com
SMTP_PASSWORD=...
SMTP_FROM=noreply@example.com
APP_URL=https://example.com             # For password reset links
```

**Launch:**
```bash
uvicorn server:app --host 0.0.0.0 --port 8000
```

Server will:
1. Auto-initialize SQLite DB
2. Seed default admin (josemed@cisco.com / Rumbo2026!)
3. Serve static files from `index.html` directory
4. Listen on port 8000

---

## 📝 Notable Patterns & Best Practices

### 1. Module Registration
- Modules **register themselves** at load time
- Registry is **decentralized** (each module file calls `registerModule()`)
- Module data is accessed via **getters** (lazy evaluation)
- Categories and descriptions are **translated** automatically

### 2. Translation System
- **Default to Spanish** — fastest path when no translation
- **Optional `contentType`** — for organizing translations (not used in lookup)
- **Listener pattern** — components re-render when language changes
- **Separate files** — each language + content area has its own file
- **Fallback** — if translation missing, return original Spanish

### 3. State Management
- **Client-side** — React component state (quiz progress, scores)
- **Server-side** — SQLite (persistent game state, leaderboards)
- **Shared per-game** — `game_state` table holds module activation, timers, phase
- **Per-player** — `players` table holds individual progress, scores, power-ups

### 4. Content Flagging
- **Lightweight** — players can flag any content with reason + suggestion
- **Snapshot preservation** — full content captured at flag time (for context)
- **Admin triage** — simple workflow: open → reviewing → resolved/wontfix
- **No automatic updates** — flagged content remains unchanged until admin acts

### 5. Module Data
- **ISE** — data in separate files (`data-quiz.js`, etc.)
- **Firewall & Secure Access** — **inline** in module files
- **Why inline?** — convenience for single-module content (don't need to load separate files)
- **Both patterns supported** — mix and match as needed

---

## 🎯 Next Steps for Content Review/Approval

If you want to add a **content approval workflow** before content goes live:

1. **Add `approved` column** to relevant data tables (or create `content_approvals` table)
2. **Add approval UI** in admin-dashboard.js for reviewing flagged content
3. **Add `publish_date`** to defer content activation
4. **Add notification system** to notify admins of new flags
5. **Implement soft-delete** — mark content as inactive rather than deleting

---

## 📚 Documentation Files

- **READING_ORDER.md** — How to navigate this codebase
- **DATA_STRUCTURES_REPORT.md** — Full data structure inventory
- **I18N_TRANSLATION_CATALOG.md** — All translation keys + values
- **INDEX_DOCUMENTATION.md** — Function index + API reference
- **RENDERING_DIAGRAM.txt** — Component rendering flow
- **DEPLOY.md** — Deployment instructions
- **This file** — Complete project map

---

**End of Project Map**
