# New Module Pipeline Design

## Goal

Python CLI pipeline that, given a **module topic** (e.g., "Cisco SD-WAN (Viptela/vManage)") plus optional **RAG context**, automatically:

1. Researches the topic (Webex RAG and/or web sources)
2. Generates a full module in **Spanish** across **4 content types**, with all user-facing strings wrapped in `tc()` calls
3. Generates a `registerModule()` definition with `bomRubric` and `categories`
4. Runs `translate.py` to produce **EN** and **PT** translation JS files (via GitHub Copilot API)
5. Wires new script tags into `index.html` idempotently

## Pipeline Stages

### Stage A — Initialize
**Input**: topic, slug, proctor-code, icon, color
**Output**: `pipeline_state/<slug>/state.json`, `module_plan.json`

### Stage B — Research (RAG/Web)
**Input**: topic + optional user context
**Output**: `pipeline_state/<slug>/research/research_pack.md` — compact fact pack with:
- Architecture, operations, licensing, troubleshooting, competitive positioning

### Stage C — Generate Content (LLM)
Generate each type separately; quiz in batches of 10.

**Output (intermediate JSON)**:
- `pipeline_state/<slug>/generated/quiz_batch_01.json` … (3-5 batches)
- `pipeline_state/<slug>/generated/tickets.json` (8 tickets)
- `pipeline_state/<slug>/generated/briefs.json` (4 briefs)
- `pipeline_state/<slug>/generated/curveballs.json` (10 scenarios)
- `pipeline_state/<slug>/generated/register_module.json`

**Output (final)**:
- `modules/<slug>.js` (self-contained module file)

**Key principle**: Ask model for **strict JSON** with plain Spanish strings. Pipeline renders JS and wraps `tc()` consistently. Never ask model to emit raw JS.

### Stage D — Validate
- JSON schema validation per content type
- JS syntax check (`node --check`)
- `tc()` wrapping coverage check
- No forbidden patterns (TODO, TBD, PLACEHOLDER, lorem)
- Count checks (quiz 30-50, tickets 8, briefs 4, curveballs 10)

### Stage E — Translate
- Run `translate.py --lang en` and `translate.py --lang pt`
- Verify zero `[TRANSLATION_ERROR]` entries

### Stage F — Wire (idempotent)
- Update `translate.py` SCAN_CONFIG for new module
- Add `<script>` tags to `index.html` using sentinel comment blocks
- Verify load order

## Content Schemas

### Quiz Question (JSON)
```json
{
  "id": "sdwan-q01",
  "q": "...",
  "options": ["...", "...", "...", "..."],
  "correct": 0,
  "category": "Arquitectura",
  "difficulty": "easy",
  "explanation": "..."
}
```

### Trouble Ticket (JSON)
```json
{
  "id": "SDWAN-TKT-001",
  "title": "...",
  "severity": "critical|high|medium|low",
  "vertical": "...",
  "domain": "...",
  "scenario": "...",
  "symptoms": "multiline log block (NOT translated)",
  "hint": "...",
  "question": "...",
  "solution": "...",
  "licensingAngle": "..."
}
```

### Customer Brief (JSON)
```json
{
  "id": "SDWAN-BRF-01",
  "client": "...",
  "industry": "...",
  "logo": "🏢",
  "context": "...",
  "painPoints": ["..."],
  "constraints": ["..."],
  "trickRequirement": "...",
  "licensingRequirements": {
    "description": "...",
    "expectedTier": "...",
    "features": ["..."]
  },
  "goldStandardBom": {
    "description": "...",
    "commonMistakes": ["..."]
  }
}
```

### Curveball (JSON)
```json
{
  "id": "SDWAN-CB-01",
  "text": "...",
  "context": "...",
  "strongResponse": "...",
  "weakResponse": "...",
  "scoring": "Weak +100 / Solid +250 / Brilliant +500"
}
```

## CLI Interface

```bash
# Full pipeline (one command)
python new_module.py all \
  --topic "Cisco SD-WAN (Viptela/vManage)" \
  --slug sdwan \
  --proctor-code SDWAN2026 \
  --icon "🌐" --color "#049FD9"

# Individual stages
python new_module.py init --topic "..." --slug sdwan
python new_module.py research --slug sdwan --rag-mode both
python new_module.py generate --slug sdwan --quiz-count 40
python new_module.py build-js --slug sdwan
python new_module.py validate --slug sdwan
python new_module.py translate --slug sdwan
python new_module.py wire --slug sdwan

# Targeted regeneration
python new_module.py generate --slug sdwan --only quiz --from-batch 3
python new_module.py generate --slug sdwan --only tickets
```

## Error Handling
- **Auth**: Fail fast if Copilot token missing; save progress
- **Rate limiting**: Exponential backoff for 429/5xx
- **JSON parse errors**: Strip fences → parse → repair call → fail to batch rerun
- **Resume**: `state.json` tracks per-stage/per-batch status; rerun skips completed work
- **Hallucination guard**: Prompts instruct "don't invent SKUs not in facts"

## API Strategy
- GitHub Copilot API (same as translate.py)
- Model: `gpt-4o-mini` (default)
- Temperature: 0.4 for generation, 0.2 for repairs
- Batch sizes: quiz=10, tickets=4, briefs=2, curveballs=10, register=1
