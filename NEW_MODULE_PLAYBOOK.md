# 🏟️ New Module Playbook — Rumbo al 5° Partido

## Who This Is For

**Tavo (Admin)** — When a proctor, partner, or team requests a new module or content revision.

## What You Need

- OpenCode session open in this project directory
- MCP connections active: **Webex RAG**, **cisco-docs-ai**, **Cisco Live RAG**
- ~30 minutes for a full new module (most of it automated)

---

## Workflow: Create a New Module

### Step 1 — Request Intake (2 min)

When someone asks for a new module, collect:

| Field | Example | Required? |
|-------|---------|-----------|
| **Topic** | "Cisco SD-WAN (Viptela/vManage)" | ✅ Yes |
| **Slug** | "sdwan" (short, no spaces) | ✅ Yes |
| **Proctor Code** | "SDWAN2026" | Optional (auto-generated) |
| **Icon** | "🛣️" | Optional |
| **Color** | "#6C3483" | Optional |
| **Quiz count** | 30-50 | Optional (default 40) |
| **Special focus areas** | "emphasize licensing tiers" | Optional |
| **Context docs** | PDF, URL, or notes | Optional |

### Step 2 — Tell the AI (1 min)

Open this project in OpenCode and say:

```
Create a new module for [topic]. Slug: [slug]. 
Proctor code: [code]. [Any special instructions].
```

**Example:**
```
Create a new module for Cisco XDR (SecureX successor). Slug: xdr.
Proctor code: XDR2026. Focus on integration with ISE and Secure Endpoint.
Emphasize the free tier vs paid tier licensing.
```

### Step 3 — AI Researches via RAG (5 min, automated)

The AI will:

1. **Query Webex RAG** — Finds real Cisco SE conversations, common objections, field insights
2. **Query cisco-docs-ai** — Pulls official architecture, licensing, configuration details
3. **Query Cisco Live RAG** — Finds presentation content, demo scenarios, best practices
4. **Compile a Research Pack** — Saves to `pipeline_state/<slug>/research/research_pack.md`

**Your role:** Review the research pack if you want. The AI will show you a summary and ask if you want to add anything before proceeding.

### Step 4 — AI Generates Content (10 min, automated)

The AI runs `new_module.py` stages:

```bash
python new_module.py init --topic "..." --slug xdr --proctor-code XDR2026
python new_module.py generate --slug xdr
python new_module.py build-js --slug xdr
python new_module.py validate --slug xdr
```

This creates:
- 30-50 quiz questions (in Spanish)
- 8 trouble tickets with realistic CLI/logs
- 4 customer briefs (different LATAM industries)
- 10 curveball scenarios (competitive objections, CFO pressure, etc.)
- Module registration with BOM rubric and categories

**Your role:** The AI shows you a summary of what was generated. You can say:
- "Looks good, continue"
- "Add more licensing questions"
- "The ticket about X is wrong, regenerate tickets"
- "Add a curveball about Fortinet"

### Step 5 — AI Translates (5 min, automated)

```bash
python new_module.py translate --slug xdr
```

Translates all content to English and Portuguese via the Copilot API.

### Step 6 — AI Wires into Game (1 min, automated)

```bash
python new_module.py wire --slug xdr
```

Updates `index.html` and `translate.py` to include the new module.

### Step 7 — You Test (5 min)

1. Start the server: `python server.py`
2. Open the game in browser
3. Enter the proctor code (e.g., XDR2026)
4. Test each section: Quiz, Tickets, Briefs, Curveballs
5. Switch language to EN and PT — verify translations look correct

---

## Workflow: Revise Existing Content

When a proctor says "question 15 in Firewall quiz is wrong" or "add 5 more curveballs to ISE":

### Option A — Quick Fix (tell the AI)

```
In modules/firewall.js, question 15 says X but it should say Y. Fix it.
Then re-run translations.
```

The AI edits the file, then runs:
```bash
python translate.py --lang en
python translate.py --lang pt
```

### Option B — Regenerate a Section

```
Regenerate the trouble tickets for the sdwan module. 
The current ones don't have enough detail in the symptoms.
Add more realistic vManage dashboard screenshots.
```

The AI runs:
```bash
python new_module.py generate --slug sdwan --only tickets --force
python new_module.py build-js --slug sdwan
python new_module.py translate --slug sdwan
```

---

## Workflow: Add a New Language

```
Add French translations for all modules.
```

The AI runs:
```bash
python translate.py --lang fr
```

Then adds FR script tags to `index.html` and adds a 🇫🇷 FR option to the language switcher in `app-part2.js`.

---

## What the AI Uses (Behind the Scenes)

### RAG Sources (MCP Servers)

| MCP | What It Provides | When Used |
|-----|-----------------|-----------|
| **Webex RAG** | Real SE conversations, field objections, customer scenarios | Research phase |
| **cisco-docs-ai** | Official Cisco docs, architecture guides, licensing details | Research phase |
| **Cisco Live RAG** | Presentation content, demo scenarios, best practices | Research phase |

### Translation Pipeline

| Tool | What It Does |
|------|-------------|
| **translate.py** | Extracts tc() strings, calls Copilot API, generates JS files |
| **translations_cache.json** | Stores all translations (incremental — only new strings cost API calls) |
| **GitHub Copilot API** | Free translation via your existing Copilot auth (gpt-4o-mini) |

### Content Generation

| Tool | What It Does |
|------|-------------|
| **new_module.py** | Full pipeline: init → research → generate → build → validate → translate → wire |
| **pipeline_state/** | Stores intermediate JSON and state for resume/retry |
| **GitHub Copilot API** | Generates content in Spanish using gpt-4o-mini |

---

## File Structure After Creating a Module

```
modules/sdwan.js                     ← The module (quiz + tickets + briefs + curveballs)
translations-en-sdwan.js             ← English translations
translations-pt-sdwan.js             ← Portuguese translations
pipeline_state/sdwan/                ← Build artifacts (can be deleted after verification)
  state.json                         ← Pipeline state tracker
  research/research_pack.md          ← Research facts
  generated/quiz_batch_01.json       ← Raw quiz questions (JSON)
  generated/tickets.json             ← Raw tickets (JSON)
  generated/briefs.json              ← Raw briefs (JSON)
  generated/curveballs.json          ← Raw curveballs (JSON)
  generated/register_module.json     ← Module metadata (JSON)
```

---

## Future: AWS Cloud Deployment

When migrating to AWS:
- **translate.py** works anywhere with Python 3.10+ and an OpenAI API key (or Copilot token)
- **new_module.py** same — just needs API access
- **RAG sources** can be replaced with AWS-hosted equivalents or called via HTTPS
- The game itself is static HTML/JS + FastAPI backend — standard AWS deployment
- Translation cache (`translations_cache.json`) should be in S3 or DynamoDB for persistence

---

## Quick Reference

```bash
# Create new module (full pipeline)
python new_module.py all --topic "Topic Name" --slug slug --quiz-count 40

# Regenerate just one section
python new_module.py generate --slug slug --only tickets --force
python new_module.py build-js --slug slug

# Translate after any content changes
python translate.py --lang en
python translate.py --lang pt

# Check translation coverage
python translate.py --stats

# Add a new language
python translate.py --lang fr
```
