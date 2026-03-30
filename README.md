# Rumbo al 5to Partido

**A FIFA-themed gamified training platform for Cisco Security technologies.**

Players compete through 4 phases — speed quizzes, troubleshooting tickets, solution design, and objection handling — covering ISE, Secure Firewall, Secure Access, and SD-WAN. Built for Cisco LATAM SE enablement events.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3.10+ / FastAPI / SQLite |
| Frontend | React 18 (CDN, no build step) / Vanilla JS |
| i18n | Custom `tc()` function with lazy-loaded translation files |
| Translation pipeline | GitHub Copilot API (batch translation) |
| Module pipeline | AI-driven content generation + auto-translation |

## Quick Start

```bash
git clone https://wwwin-github.cisco.com/josemed/ise-rumbo-5to-partido.git
cd ise-rumbo-5to-partido
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python server.py
```

Open `http://localhost:8000`. API docs at `http://localhost:8000/docs`.

Other devices on the same network: `http://YOUR_IP:8000`.

## Game Phases

| # | Phase | Description | Duration |
|---|-------|-------------|----------|
| 1 | Reconocimiento de Campo | Speed Quiz (multiple choice) | 25 min |
| 2 | VAR | Troubleshooting Tickets | 30 min |
| 3 | Game Plan | Solution Design + BOM | 60 min |
| 4 | Zona Mixta | Objection Handling Scenarios | 20 min |

## Modules

| Module | Code | Content |
|--------|------|---------|
| Cisco ISE | `ISE2026` | 30 quiz, 6 tickets, 4 briefs, 10 scenarios |
| Secure Firewall | `FW2026` | 30 quiz, 8 tickets, 4 briefs, 10 scenarios |
| Secure Access | `SSE2026` | 30 quiz, 8 tickets, 4 briefs, 10 scenarios |
| SD-WAN | `SDWAN2026` | 30 quiz, 8 tickets, 4 briefs, 10 scenarios |
| **All modules** | `RUMBO2026` | Activates everything |

## i18n (Internationalization)

The game supports **Spanish** (default), **English**, and **Portuguese**.

### How it works

1. All user-facing strings in JS are wrapped with `tc("Spanish text")` 
2. `i18n.js` provides the `tc()` function — looks up translations in `window.I18N.translations[lang]`
3. Translation files (`translations-{lang}-*.js`) are loaded via `<script>` tags in `index.html`
4. A floating language selector (flags) lets players switch at any time

### Adding/updating translations

```bash
# Translate all tc() strings to English (incremental — only new/changed)
.venv/bin/python translate.py --lang en

# Translate to Portuguese
.venv/bin/python translate.py --lang pt

# Check what needs translating (dry run)
.venv/bin/python translate.py --lang en --dry-run

# Show translation stats
.venv/bin/python translate.py --stats

# Force re-translate everything
.venv/bin/python translate.py --lang en --force
```

The pipeline uses the GitHub Copilot API (free) and caches results in `translations_cache.json`.

## Adding a New Module

Use the automated pipeline:

```bash
.venv/bin/python new_module.py --slug zigbee --name "Cisco Zigbee" --code ZIG2026
```

This runs a 7-stage pipeline:
1. **init** — Create directory structure
2. **research** — Gather technical facts (via AI)
3. **generate** — Create quiz (batches of 10), tickets, briefs, curveballs, register info
4. **build-js** — Render JSON artifacts into a self-contained JS module
5. **validate** — Syntax check the generated JS
6. **translate** — Auto-translate to EN + PT
7. **wire** — Add `<script>` tags to `index.html`

Pipeline is **resumable** — state saved in `pipeline_state/<slug>/state.json`. If interrupted, re-run the same command to continue from where it left off.

See `NEW_MODULE_PLAYBOOK.md` for the full operational guide.

## Project Structure

```
server.py                    # FastAPI backend (API + static files)
index.html                   # Main HTML, loads all scripts
i18n.js                      # i18n framework (tc, setLanguage, loadTranslations)
app-part1.js                 # Registration, Module Selection, Leaderboard, Quiz
app-part2.js                 # VAR, Game Plan, Zona Mixta, Proctor Dashboard

modules/
  registry.js                # Module registry (registerModule, GAME_MODULES)
  ise.js                     # ISE module definition
  firewall.js                # Secure Firewall (self-contained, 776 lines)
  secure-access.js           # Secure Access (self-contained, 944 lines)
  sdwan.js                   # SD-WAN (auto-generated, 885 lines)

data-quiz.js                 # ISE quiz data (30 questions)
data-tickets.js              # ISE trouble tickets
data-briefs.js               # ISE customer briefs
data-curveballs.js           # ISE Zona Mixta scenarios

translations-en*.js          # English translations (9 files)
translations-pt*.js          # Portuguese translations (9 files)

translate.py                 # Translation pipeline (Copilot API)
new_module.py                # Module creation pipeline
```

## Deployment

See `DEPLOY.md` for full AWS EC2 deployment instructions, systemd service setup, and nginx/HTTPS configuration.

### Quick deploy checklist

1. Copy all files to server
2. `python3 -m venv .venv && .venv/bin/pip install -r requirements.txt`
3. `PORT=80 .venv/bin/python server.py`
4. Players connect to server IP/domain

## Proctor Guide

1. Enter any module code and click "Entrar como Facilitador"
2. From the Proctor Dashboard you can:
   - Change activation codes at runtime
   - View team scores and individual player progress
   - Reset power-ups, re-queue questions
   - Award Zona Mixta points (Debil +100, Parcial +250, Solida +500)

## Documentation

| File | Description |
|------|-------------|
| `DEPLOY.md` | Deployment guide (local + AWS) |
| `NEW_MODULE_PLAYBOOK.md` | How to add modules (admin guide) |
| `NEW_MODULE_PIPELINE_DESIGN.md` | Pipeline technical architecture |
| `TRANSLATION_CHECKLIST.md` | What to translate and how |
| `I18N_TRANSLATION_CATALOG.md` | ES/EN/PT string catalog |
| `READING_ORDER.md` | Documentation navigation |

## License

Internal Cisco use only.
