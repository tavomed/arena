#!/usr/bin/env python3
"""
new_module.py — Automated module creation pipeline for Rumbo al 5° Partido.

Creates a full game module with quiz questions, trouble tickets, customer briefs,
and curveball scenarios — then translates to EN + PT and wires into the game.

Usage:
    python new_module.py all --topic "Cisco SD-WAN" --slug sdwan
    python new_module.py generate --slug sdwan --only quiz
    python new_module.py validate --slug sdwan
    python new_module.py translate --slug sdwan
    python new_module.py wire --slug sdwan

See NEW_MODULE_PIPELINE_DESIGN.md for full documentation.
"""

import argparse
import json
import os
import re
import subprocess
import sys
import time
import urllib.request
import urllib.error
from pathlib import Path
from textwrap import dedent

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

BASE_DIR = Path(__file__).parent
STATE_DIR = BASE_DIR / "pipeline_state"
MODEL = "gpt-4o-mini"
GEN_TEMPERATURE = 0.4
REPAIR_TEMPERATURE = 0.2

QUIZ_BATCH_SIZE = 10
QUIZ_DEFAULT_COUNT = 40
TICKET_COUNT = 8
BRIEF_COUNT = 4
CURVEBALL_COUNT = 10

# ---------------------------------------------------------------------------
# Copilot API (shared with translate.py)
# ---------------------------------------------------------------------------

def get_copilot_token() -> str | None:
    auth_path = Path.home() / ".local" / "share" / "opencode" / "auth.json"
    if auth_path.exists():
        try:
            data = json.loads(auth_path.read_text(encoding="utf-8"))
            return data.get("github-copilot", {}).get("access")
        except (json.JSONDecodeError, KeyError):
            pass
    return None

def copilot_chat(system_prompt: str, user_prompt: str, temperature: float = GEN_TEMPERATURE, max_retries: int = 3) -> str:
    """Call GitHub Copilot API and return the response text."""
    token = get_copilot_token()
    if not token:
        openai_key = os.environ.get("OPENAI_API_KEY")
        if not openai_key:
            raise RuntimeError("No Copilot token or OPENAI_API_KEY found. Run OpenCode first.")
        url = "https://api.openai.com/v1/chat/completions"
        headers = {"Authorization": f"Bearer {openai_key}", "Content-Type": "application/json"}
    else:
        url = "https://api.githubcopilot.com/chat/completions"
        headers = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Copilot-Integration-Id": "opencode",
        }
    
    payload = json.dumps({
        "model": MODEL,
        "temperature": temperature,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
    }).encode("utf-8")
    
    for attempt in range(max_retries):
        try:
            req = urllib.request.Request(url, data=payload, headers=headers)
            with urllib.request.urlopen(req, timeout=120) as resp:
                result = json.loads(resp.read().decode("utf-8"))
            return result["choices"][0]["message"]["content"].strip()
        except (urllib.error.HTTPError, urllib.error.URLError, TimeoutError) as e:
            if attempt < max_retries - 1:
                wait = 2 ** attempt
                print(f"    ⚠ API error (attempt {attempt+1}): {e}. Retrying in {wait}s...")
                time.sleep(wait)
            else:
                raise

def parse_json_response(text: str) -> any:
    """Parse JSON from LLM response, stripping markdown fences."""
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\n?", "", text)
        text = re.sub(r"\n?```$", "", text)
    return json.loads(text)

# ---------------------------------------------------------------------------
# State management
# ---------------------------------------------------------------------------

def get_state_dir(slug: str) -> Path:
    return STATE_DIR / slug

def load_state(slug: str) -> dict:
    state_file = get_state_dir(slug) / "state.json"
    if state_file.exists():
        return json.loads(state_file.read_text(encoding="utf-8"))
    return {}

def save_state(slug: str, state: dict):
    state_dir = get_state_dir(slug)
    state_dir.mkdir(parents=True, exist_ok=True)
    (state_dir / "state.json").write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")

# ---------------------------------------------------------------------------
# Stage A: Initialize
# ---------------------------------------------------------------------------

def stage_init(args):
    slug = args.slug
    state_dir = get_state_dir(slug)
    
    # Check for existing module
    if (BASE_DIR / "modules" / f"{slug}.js").exists() and not args.force:
        print(f"  ⚠ Module modules/{slug}.js already exists. Use --force to overwrite.")
        return False
    
    state_dir.mkdir(parents=True, exist_ok=True)
    (state_dir / "generated").mkdir(exist_ok=True)
    (state_dir / "research").mkdir(exist_ok=True)
    
    # Derive module prefix (e.g., "sdwan" -> "SDWAN", "sd-wan" -> "SDWAN")
    prefix = slug.upper().replace("-", "")
    
    state = {
        "topic": args.topic,
        "slug": slug,
        "prefix": prefix,
        "proctor_code": args.proctor_code or f"{prefix}2026",
        "icon": args.icon or "📦",
        "color": args.color or "#049FD9",
        "quiz_count": getattr(args, 'quiz_count', QUIZ_DEFAULT_COUNT),
        "stages": {
            "init": "done",
            "research": "pending",
            "generate_quiz": "pending",
            "generate_tickets": "pending",
            "generate_briefs": "pending",
            "generate_curveballs": "pending",
            "generate_register": "pending",
            "build_js": "pending",
            "validate": "pending",
            "translate": "pending",
            "wire": "pending",
        }
    }
    save_state(slug, state)
    print(f"  ✓ Initialized pipeline for '{args.topic}' (slug: {slug})")
    return True

# ---------------------------------------------------------------------------
# Stage B: Research
# ---------------------------------------------------------------------------

RESEARCH_SYSTEM_PROMPT = """You are a Cisco cybersecurity and networking subject matter expert.
Given a technology topic, produce a comprehensive "fact pack" for creating training content.

OUTPUT FORMAT: Markdown with these exact sections:
## Arquitectura
## Operación (Day-2)
## Licenciamiento
## Troubleshooting (problemas comunes)
## Competencia y Objeciones

Each section should have 8-15 bullet points with specific, actionable facts.
Include real product names, CLI commands, licensing SKUs where known.
Focus on LATAM enterprise context (Mexico, Brazil, Colombia).
Write in Spanish (es-MX).

IMPORTANT: Only include facts you are confident about. Flag uncertain items with [VERIFICAR]."""

def stage_research(args):
    slug = args.slug
    state = load_state(slug)
    if not state:
        print("  ✘ Run 'init' first")
        return False
    
    if state["stages"].get("research") == "done" and not args.force:
        print("  ✓ Research already done (use --force to redo)")
        return True
    
    topic = state["topic"]
    print(f"  📚 Researching: {topic}...")
    
    # Build user prompt with optional context
    user_prompt = f"Topic: {topic}\n\n"
    
    context_file = getattr(args, 'context_file', None)
    if context_file and Path(context_file).exists():
        context = Path(context_file).read_text(encoding="utf-8")
        user_prompt += f"Additional context provided:\n{context}\n\n"
    
    user_prompt += "Generate the fact pack now."
    
    response = copilot_chat(RESEARCH_SYSTEM_PROMPT, user_prompt)
    
    research_dir = get_state_dir(slug) / "research"
    research_dir.mkdir(exist_ok=True)
    (research_dir / "research_pack.md").write_text(response, encoding="utf-8")
    
    state["stages"]["research"] = "done"
    save_state(slug, state)
    print(f"  ✓ Research saved ({len(response)} chars)")
    return True

# ---------------------------------------------------------------------------
# Stage C: Generate content
# ---------------------------------------------------------------------------

def get_research_pack(slug: str) -> str:
    pack_file = get_state_dir(slug) / "research" / "research_pack.md"
    if pack_file.exists():
        return pack_file.read_text(encoding="utf-8")
    return ""

def get_gen_system_prompt(topic: str) -> str:
    return f"""You are a Cisco cybersecurity training content designer for the game "Rumbo al 5° Partido".
Topic: {topic}

RULES:
- Write ALL content in Spanish (es-MX, neutral/professional tone)
- Content must be technically accurate for Cisco SE training in LATAM
- Include realistic scenarios from Mexico/Brazil/Colombia enterprises
- Output ONLY strict JSON — no markdown, no comments, no explanation
- Do NOT invent exact SKU part numbers unless you are 100% certain they exist
- Every question/scenario should have a clear learning objective
- Include licensing angles where relevant (this game emphasizes BOM/licensing knowledge)
- Difficulty distribution: ~35% easy, ~40% medium, ~25% hard"""

def generate_quiz_batch(slug: str, batch_num: int, batch_size: int, existing_ids: list, research: str, state: dict) -> list:
    """Generate a batch of quiz questions."""
    topic = state["topic"]
    prefix = state["prefix"]
    
    categories_hint = "Suggest 5-7 categories relevant to the topic (e.g., Arquitectura, Licenciamiento, Operación, Troubleshooting, Seguridad, Competencia)."
    
    user_prompt = f"""Generate exactly {batch_size} quiz questions as a JSON array.

RESEARCH FACTS:
{research[:8000]}

Already used IDs (do NOT reuse): {existing_ids}

Each question object must have:
- "id": "{prefix}-Q{batch_num*10+1:03d}" style, sequential
- "q": question text (Spanish)
- "options": array of exactly 4 answer options (Spanish)
- "correct": integer 0-3 (index of correct answer)
- "category": one of the topic's categories
- "difficulty": "easy", "medium", or "hard"
- "explanation": why the correct answer is right and others are wrong (Spanish, 2-3 sentences)

{categories_hint}

Return ONLY a JSON array of {batch_size} objects."""
    
    response = copilot_chat(get_gen_system_prompt(topic), user_prompt)
    return parse_json_response(response)

def generate_tickets(slug: str, research: str, state: dict) -> list:
    """Generate trouble tickets."""
    topic = state["topic"]
    prefix = state["prefix"]
    
    user_prompt = f"""Generate exactly {TICKET_COUNT} trouble tickets as a JSON array.

RESEARCH FACTS:
{research[:8000]}

Each ticket object must have:
- "id": "{prefix}-TKT-001" style
- "title": descriptive title of the problem (Spanish)
- "severity": "critical", "high", "medium", or "low"
- "vertical": industry vertical (Spanish, e.g., "Banca", "Retail", "Gobierno", "Salud", "Manufactura")
- "domain": technical domain (Spanish or English technical term)
- "scenario": detailed customer scenario, 3-5 sentences (Spanish)
- "symptoms": multiline string with realistic CLI output, logs, or dashboard screenshots (keep technical terms/commands in English)
- "hint": 1-2 sentence hint for the team (Spanish)
- "question": the main troubleshooting question (Spanish)
- "solution": step-by-step solution, 5-8 numbered steps (Spanish, with CLI commands in English)
- "licensingAngle": how licensing relates to this issue (Spanish, even if "No aplica directamente")

Make tickets progressively harder. Include at least 2 "red herrings" where the obvious answer is wrong.

Return ONLY a JSON array of {TICKET_COUNT} objects."""
    
    response = copilot_chat(get_gen_system_prompt(topic), user_prompt)
    return parse_json_response(response)

def generate_briefs(slug: str, research: str, state: dict) -> list:
    """Generate customer briefs."""
    topic = state["topic"]
    prefix = state["prefix"]
    
    user_prompt = f"""Generate exactly {BRIEF_COUNT} customer briefs as a JSON array.

RESEARCH FACTS:
{research[:8000]}

Each brief represents a DIFFERENT customer scenario in Mexico/LATAM.
Use different industries: Banca, Retail, Gobierno, Salud/Manufactura.

Each brief object must have:
- "id": "{prefix}-BRF-01" style
- "client": fictional company name (Spanish-sounding)
- "industry": industry (Spanish)
- "logo": emoji representing the industry
- "sites": number/description of sites (Spanish)
- "budget": budget string (e.g., "$2.8M USD")
- "context": 3-5 sentence business context (Spanish)
- "painPoints": array of 4-6 pain points (Spanish)
- "constraints": array of 3-4 constraints (Spanish)
- "trickRequirement": a hidden gotcha that teams often miss (Spanish)
- "licensingRequirements": object with:
  - "description": licensing summary (Spanish)
  - "expectedTier": expected license tier
  - "features": array of required features (Spanish)
- "goldStandardBom": object with:
  - "hardware": recommended hardware (Spanish)
  - "licensing": licensing SKUs/description (Spanish)
  - "integration": integration components (Spanish)
  - "commonMistakes": array of 3-4 common BOM mistakes (Spanish)

Return ONLY a JSON array of {BRIEF_COUNT} objects."""
    
    response = copilot_chat(get_gen_system_prompt(topic), user_prompt)
    return parse_json_response(response)

def generate_curveballs(slug: str, research: str, state: dict) -> list:
    """Generate curveball scenarios."""
    topic = state["topic"]
    prefix = state["prefix"]
    
    user_prompt = f"""Generate exactly {CURVEBALL_COUNT} curveball scenarios as a JSON array.

RESEARCH FACTS:
{research[:8000]}

Curveballs are realistic objections/challenges that a customer, CTO, CFO, or competitor would raise.
They test the SE's ability to handle pressure and give consultative responses.

Mix of objection types:
- 3 competitive (Palo Alto, Fortinet, Zscaler, etc.)
- 2 financial/licensing (CFO, budget, TCO)
- 2 technical (performance, limitations, integration)
- 2 strategic (cloud migration, platform consolidation, "why not DIY")
- 1 crisis/political (breach news, Gartner report, board pressure)

Each curveball object must have:
- "id": 1-10 (integer)
- "text": the objection/scenario as a quote, 2-4 sentences (Spanish)
- "context": facilitator context explaining what this tests, 1-2 sentences (Spanish)
- "strongResponse": ideal consultative response, 3-5 paragraphs with data/examples (Spanish). Must include a question back to the customer.
- "weakResponse": common mistakes to avoid, 2-3 sentences (Spanish)
- "scoring": "Weak +100 / Solid +250 / Brilliant +500"

Return ONLY a JSON array of {CURVEBALL_COUNT} objects."""
    
    response = copilot_chat(get_gen_system_prompt(topic), user_prompt)
    return parse_json_response(response)

def generate_register_module(slug: str, research: str, state: dict) -> dict:
    """Generate registerModule metadata."""
    topic = state["topic"]
    
    user_prompt = f"""Generate the module registration metadata as a JSON object.

Topic: {topic}

The object must have:
- "id": "{slug}"
- "name": short display name (e.g., "Cisco SD-WAN")
- "fullName": full product name (e.g., "Cisco SD-WAN (Viptela/vManage)")
- "icon": single emoji
- "color": hex color for UI (e.g., "#049FD9")
- "proctorCode": "{state['proctor_code']}"
- "description": 1-2 sentence module description (Spanish)
- "pointsName": "Puntos"
- "bomRubric": array of 5 objects, each with:
  - "category": rubric category name (Spanish)
  - "points": integer (must sum to 100)
  - "check": what to verify (Spanish)
- "categories": object mapping category names (Spanish) to hex colors (6-7 categories)

Return ONLY a JSON object."""
    
    response = copilot_chat(get_gen_system_prompt(topic), user_prompt)
    return parse_json_response(response)

def stage_generate(args):
    slug = args.slug
    state = load_state(slug)
    if not state:
        print("  ✘ Run 'init' first")
        return False
    
    research = get_research_pack(slug)
    if not research and state["stages"].get("research") != "done":
        print("  ⚠ No research pack found. Run 'research' first or provide --context-file")
    
    gen_dir = get_state_dir(slug) / "generated"
    gen_dir.mkdir(exist_ok=True)
    
    only = getattr(args, 'only', None)
    force = args.force
    
    # Quiz
    if not only or only == "quiz":
        if state["stages"].get("generate_quiz") == "done" and not force:
            print("  ✓ Quiz already generated")
        else:
            quiz_count = state.get("quiz_count", QUIZ_DEFAULT_COUNT)
            num_batches = (quiz_count + QUIZ_BATCH_SIZE - 1) // QUIZ_BATCH_SIZE
            all_questions = []
            existing_ids = []
            
            print(f"  🎯 Generating {quiz_count} quiz questions in {num_batches} batches...")
            
            from_batch = getattr(args, 'from_batch', 1) or 1
            
            # Load previously completed batches
            for b in range(1, from_batch):
                batch_file = gen_dir / f"quiz_batch_{b:02d}.json"
                if batch_file.exists():
                    batch = json.loads(batch_file.read_text(encoding="utf-8"))
                    all_questions.extend(batch)
                    existing_ids.extend(q["id"] for q in batch)
            
            for b in range(from_batch, num_batches + 1):
                batch_file = gen_dir / f"quiz_batch_{b:02d}.json"
                if batch_file.exists() and not force:
                    batch = json.loads(batch_file.read_text(encoding="utf-8"))
                    all_questions.extend(batch)
                    existing_ids.extend(q["id"] for q in batch)
                    print(f"    Batch {b}/{num_batches}: cached ({len(batch)} questions)")
                    continue
                
                size = min(QUIZ_BATCH_SIZE, quiz_count - len(all_questions))
                if size <= 0:
                    break
                
                print(f"    Batch {b}/{num_batches} ({size} questions)...", end=" ", flush=True)
                try:
                    batch = generate_quiz_batch(slug, b, size, existing_ids, research, state)
                    batch_file.write_text(json.dumps(batch, ensure_ascii=False, indent=2), encoding="utf-8")
                    all_questions.extend(batch)
                    existing_ids.extend(q.get("id", f"unknown-{b}") for q in batch)
                    print(f"✓ ({len(batch)} questions)")
                    time.sleep(0.5)
                except Exception as e:
                    print(f"✘ Error: {e}")
                    state["stages"]["generate_quiz"] = f"failed_at_batch_{b}"
                    save_state(slug, state)
                    return False
            
            state["stages"]["generate_quiz"] = "done"
            save_state(slug, state)
            print(f"  ✓ Quiz: {len(all_questions)} questions total")
    
    # Tickets
    if not only or only == "tickets":
        if state["stages"].get("generate_tickets") == "done" and not force:
            print("  ✓ Tickets already generated")
        else:
            print(f"  🎫 Generating {TICKET_COUNT} trouble tickets...", end=" ", flush=True)
            try:
                tickets = generate_tickets(slug, research, state)
                (gen_dir / "tickets.json").write_text(json.dumps(tickets, ensure_ascii=False, indent=2), encoding="utf-8")
                state["stages"]["generate_tickets"] = "done"
                save_state(slug, state)
                print(f"✓ ({len(tickets)} tickets)")
            except Exception as e:
                print(f"✘ Error: {e}")
                state["stages"]["generate_tickets"] = "failed"
                save_state(slug, state)
                return False
    
    # Briefs
    if not only or only == "briefs":
        if state["stages"].get("generate_briefs") == "done" and not force:
            print("  ✓ Briefs already generated")
        else:
            print(f"  📋 Generating {BRIEF_COUNT} customer briefs...", end=" ", flush=True)
            try:
                briefs = generate_briefs(slug, research, state)
                (gen_dir / "briefs.json").write_text(json.dumps(briefs, ensure_ascii=False, indent=2), encoding="utf-8")
                state["stages"]["generate_briefs"] = "done"
                save_state(slug, state)
                print(f"✓ ({len(briefs)} briefs)")
            except Exception as e:
                print(f"✘ Error: {e}")
                state["stages"]["generate_briefs"] = "failed"
                save_state(slug, state)
                return False
    
    # Curveballs
    if not only or only == "curveballs":
        if state["stages"].get("generate_curveballs") == "done" and not force:
            print("  ✓ Curveballs already generated")
        else:
            print(f"  ⚡ Generating {CURVEBALL_COUNT} curveball scenarios...", end=" ", flush=True)
            try:
                curveballs = generate_curveballs(slug, research, state)
                (gen_dir / "curveballs.json").write_text(json.dumps(curveballs, ensure_ascii=False, indent=2), encoding="utf-8")
                state["stages"]["generate_curveballs"] = "done"
                save_state(slug, state)
                print(f"✓ ({len(curveballs)} curveballs)")
            except Exception as e:
                print(f"✘ Error: {e}")
                state["stages"]["generate_curveballs"] = "failed"
                save_state(slug, state)
                return False
    
    # Register module metadata
    if not only or only == "register":
        if state["stages"].get("generate_register") == "done" and not force:
            print("  ✓ Module registration already generated")
        else:
            print("  📦 Generating module registration...", end=" ", flush=True)
            try:
                reg = generate_register_module(slug, research, state)
                # Override with CLI args if provided
                reg["icon"] = state.get("icon", reg.get("icon", "📦"))
                reg["color"] = state.get("color", reg.get("color", "#049FD9"))
                reg["proctorCode"] = state["proctor_code"]
                (gen_dir / "register_module.json").write_text(json.dumps(reg, ensure_ascii=False, indent=2), encoding="utf-8")
                state["stages"]["generate_register"] = "done"
                save_state(slug, state)
                print("✓")
            except Exception as e:
                print(f"✘ Error: {e}")
                state["stages"]["generate_register"] = "failed"
                save_state(slug, state)
                return False
    
    return True

# ---------------------------------------------------------------------------
# Stage C2: Build JS from generated JSON
# ---------------------------------------------------------------------------

def ensure_string(val) -> str:
    """Convert lists/dicts to string for tc() wrapping."""
    if isinstance(val, list):
        return "\n".join(f"{i+1}. {item}" for i, item in enumerate(val))
    if isinstance(val, dict):
        return json.dumps(val, ensure_ascii=False)
    if val is None:
        return ""
    return str(val)

def escape_js_string(s: str) -> str:
    """Escape a string for inclusion in a JS double-quoted string."""
    s = ensure_string(s)
    return s.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n").replace("\r", "")

def render_tc(text, category: str) -> str:
    """Render a tc() call for a string."""
    text = ensure_string(text)
    if "\n" in text:
        # Use backtick for multiline
        escaped = text.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
        return f"tc(`{escaped}`, '{category}')"
    else:
        escaped = escape_js_string(text)
        return f'tc("{escaped}", \'{category}\')'

def stage_build_js(args):
    slug = args.slug
    state = load_state(slug)
    if not state:
        print("  ✘ Run 'init' first")
        return False
    
    gen_dir = get_state_dir(slug) / "generated"
    prefix = state["prefix"]
    
    lines = []
    lines.append(f"// ============================================================")
    lines.append(f"// {state['topic']} — Auto-generated module")
    lines.append(f"// Generated by new_module.py pipeline")
    lines.append(f"// ============================================================")
    lines.append("")
    
    # Quiz
    quiz_questions = []
    for batch_file in sorted(gen_dir.glob("quiz_batch_*.json")):
        quiz_questions.extend(json.loads(batch_file.read_text(encoding="utf-8")))
    
    if quiz_questions:
        lines.append(f"function get{prefix}_QUIZ_QUESTIONS() {{ return [")
        for i, q in enumerate(quiz_questions):
            comma = "," if i < len(quiz_questions) - 1 else ""
            lines.append("  {")
            lines.append(f"    id: {q.get('id', i+1) if isinstance(q.get('id'), int) else repr(q.get('id', i+1))},")
            lines.append(f"    q: {render_tc(q['q'], 'quiz')},")
            lines.append(f"    options: [")
            for j, opt in enumerate(q['options']):
                opt_comma = "," if j < 3 else ""
                lines.append(f"      {render_tc(opt, 'quiz')}{opt_comma}")
            lines.append(f"    ],")
            lines.append(f"    correct: {q['correct']},")
            lines.append(f"    category: {render_tc(q.get('category', 'General'), 'quiz')},")
            lines.append(f"    difficulty: '{q.get('difficulty', 'medium')}',")
            lines.append(f"    explanation: {render_tc(q.get('explanation', ''), 'quiz')}")
            lines.append(f"  }}{comma}")
        lines.append("]; }")
        lines.append("")
    
    # Tickets
    tickets_file = gen_dir / "tickets.json"
    if tickets_file.exists():
        tickets = json.loads(tickets_file.read_text(encoding="utf-8"))
        lines.append(f"function get{prefix}_TROUBLE_TICKETS() {{ return [")
        for i, t in enumerate(tickets):
            comma = "," if i < len(tickets) - 1 else ""
            lines.append("  {")
            lines.append(f"    id: '{t['id']}',")
            lines.append(f"    title: {render_tc(t['title'], 'ticket')},")
            lines.append(f"    severity: '{t.get('severity', 'medium')}',")
            lines.append(f"    vertical: {render_tc(t.get('vertical', ''), 'ticket')},")
            lines.append(f"    domain: {render_tc(t.get('domain', ''), 'ticket')},")
            lines.append(f"    scenario: {render_tc(t['scenario'], 'ticket')},")
            # symptoms stays raw (CLI/logs)
            symp = t.get('symptoms', '')
            if "\n" in symp:
                symp_escaped = symp.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
                lines.append(f"    symptoms: `{symp_escaped}`,")
            else:
                lines.append(f"    symptoms: \"{escape_js_string(symp)}\",")
            lines.append(f"    hint: {render_tc(t.get('hint', ''), 'ticket')},")
            lines.append(f"    question: {render_tc(t['question'], 'ticket')},")
            lines.append(f"    solution: {render_tc(t['solution'], 'ticket')},")
            lines.append(f"    licensingAngle: {render_tc(t.get('licensingAngle', ''), 'ticket')}")
            lines.append(f"  }}{comma}")
        lines.append("]; }")
        lines.append("")
    
    # Briefs
    briefs_file = gen_dir / "briefs.json"
    if briefs_file.exists():
        briefs = json.loads(briefs_file.read_text(encoding="utf-8"))
        lines.append(f"function get{prefix}_CUSTOMER_BRIEFS() {{ return [")
        for i, b in enumerate(briefs):
            comma = "," if i < len(briefs) - 1 else ""
            lines.append("  {")
            lines.append(f"    id: '{b['id']}',")
            lines.append(f"    client: {render_tc(b['client'], 'brief')},")
            lines.append(f"    industry: {render_tc(b.get('industry', ''), 'brief')},")
            lines.append(f"    logo: '{b.get('logo', '🏢')}',")
            if 'sites' in b:
                lines.append(f"    sites: {render_tc(str(b['sites']), 'brief')},")
            if 'budget' in b:
                lines.append(f"    budget: {render_tc(b['budget'], 'brief')},")
            lines.append(f"    context: {render_tc(b['context'], 'brief')},")
            lines.append(f"    painPoints: [")
            for j, pp in enumerate(b.get('painPoints', [])):
                pp_comma = "," if j < len(b.get('painPoints', [])) - 1 else ""
                lines.append(f"      {render_tc(pp, 'brief')}{pp_comma}")
            lines.append(f"    ],")
            lines.append(f"    constraints: [")
            for j, c in enumerate(b.get('constraints', [])):
                c_comma = "," if j < len(b.get('constraints', [])) - 1 else ""
                lines.append(f"      {render_tc(c, 'brief')}{c_comma}")
            lines.append(f"    ],")
            if 'trickRequirement' in b:
                lines.append(f"    trickRequirement: {render_tc(b['trickRequirement'], 'brief')},")
            if 'licensingRequirements' in b:
                lr = b['licensingRequirements']
                lines.append(f"    licensingRequirements: {{")
                lines.append(f"      description: {render_tc(lr.get('description', ''), 'brief')},")
                if 'expectedTier' in lr:
                    lines.append(f"      expectedTier: '{lr['expectedTier']}',")
                if 'features' in lr:
                    lines.append(f"      features: [")
                    for j, feat in enumerate(lr['features']):
                        feat_comma = "," if j < len(lr['features']) - 1 else ""
                        lines.append(f"        {render_tc(feat, 'brief')}{feat_comma}")
                    lines.append(f"      ]")
                lines.append(f"    }},")
            if 'goldStandardBom' in b:
                gs = b['goldStandardBom']
                lines.append(f"    goldStandardBom: {{")
                if 'hardware' in gs:
                    lines.append(f"      hardware: {render_tc(gs['hardware'], 'brief')},")
                if 'licensing' in gs:
                    lines.append(f"      licensing: {render_tc(gs['licensing'], 'brief')},")
                if 'integration' in gs:
                    lines.append(f"      integration: {render_tc(gs['integration'], 'brief')},")
                if 'commonMistakes' in gs:
                    lines.append(f"      commonMistakes: [")
                    for j, m in enumerate(gs['commonMistakes']):
                        m_comma = "," if j < len(gs['commonMistakes']) - 1 else ""
                        lines.append(f"        {render_tc(m, 'brief')}{m_comma}")
                    lines.append(f"      ]")
                lines.append(f"    }}")
            lines.append(f"  }}{comma}")
        lines.append("]; }")
        lines.append("")
    
    # Curveballs
    curveballs_file = gen_dir / "curveballs.json"
    if curveballs_file.exists():
        curveballs = json.loads(curveballs_file.read_text(encoding="utf-8"))
        lines.append(f"function get{prefix}_CURVEBALLS() {{ return [")
        for i, cb in enumerate(curveballs):
            comma = "," if i < len(curveballs) - 1 else ""
            lines.append("  {")
            cb_id = cb.get('id', i+1)
            lines.append(f"    id: {cb_id},")
            lines.append(f"    text: {render_tc(cb['text'], 'curveball')},")
            lines.append(f"    context: {render_tc(cb.get('context', ''), 'curveball')},")
            lines.append(f"    strongResponse: {render_tc(cb['strongResponse'], 'curveball')},")
            lines.append(f"    weakResponse: {render_tc(cb.get('weakResponse', ''), 'curveball')},")
            lines.append(f"    scoring: '{cb.get('scoring', 'Weak +100 / Solid +250 / Brilliant +500')}'")
            lines.append(f"  }}{comma}")
        lines.append("]; }")
        lines.append("")
    
    # registerModule
    reg_file = gen_dir / "register_module.json"
    if reg_file.exists():
        reg = json.loads(reg_file.read_text(encoding="utf-8"))
        lines.append("// ============================================================")
        lines.append("// EXPORT")
        lines.append("")
        lines.append("registerModule({")
        lines.append(f"  id: '{slug}',")
        lines.append(f"  name: '{reg.get('name', state['topic'])}',")
        lines.append(f"  fullName: '{reg.get('fullName', state['topic'])}',")
        lines.append(f"  icon: '{reg.get('icon', state.get('icon', '📦'))}',")
        lines.append(f"  color: '{reg.get('color', state.get('color', '#049FD9'))}',")
        lines.append(f"  proctorCode: '{state['proctor_code']}',")
        lines.append(f"  get description() {{ return {render_tc(reg.get('description', state['topic']), 'ui')}; }},")
        lines.append(f"  get pointsName() {{ return {render_tc('Puntos', 'ui')}; }},")
        lines.append(f"  data: {{")
        lines.append(f"    get quiz() {{ return get{prefix}_QUIZ_QUESTIONS(); }},")
        lines.append(f"    get tickets() {{ return get{prefix}_TROUBLE_TICKETS(); }},")
        lines.append(f"    get briefs() {{ return get{prefix}_CUSTOMER_BRIEFS(); }},")
        lines.append(f"    get curveballs() {{ return get{prefix}_CURVEBALLS(); }}")
        lines.append(f"  }},")
        
        # BOM Rubric
        if 'bomRubric' in reg:
            lines.append(f"  get bomRubric() {{ return [")
            for j, rubric in enumerate(reg['bomRubric']):
                r_comma = "," if j < len(reg['bomRubric']) - 1 else ""
                lines.append(f"    {{ category: {render_tc(rubric['category'], 'ui')}, points: {rubric['points']}, check: {render_tc(rubric['check'], 'ui')} }}{r_comma}")
            lines.append(f"  ]; }},")
        
        # Categories
        if 'categories' in reg:
            lines.append(f"  get categories() {{ return {{")
            cats = list(reg['categories'].items())
            for j, (cat_name, cat_color) in enumerate(cats):
                c_comma = "," if j < len(cats) - 1 else ""
                lines.append(f"    [{render_tc(cat_name, 'ui')}]: '{cat_color}'{c_comma}")
            lines.append(f"  }}; }}")
        
        lines.append("});")
    
    # Write final JS file
    js_content = "\n".join(lines) + "\n"
    output_path = BASE_DIR / "modules" / f"{slug}.js"
    output_path.write_text(js_content, encoding="utf-8")
    
    state["stages"]["build_js"] = "done"
    save_state(slug, state)
    print(f"  ✓ Built modules/{slug}.js ({len(lines)} lines)")
    return True

# ---------------------------------------------------------------------------
# Stage D: Validate
# ---------------------------------------------------------------------------

def stage_validate(args):
    slug = args.slug
    state = load_state(slug)
    js_path = BASE_DIR / "modules" / f"{slug}.js"
    
    if not js_path.exists():
        print(f"  ✘ modules/{slug}.js not found. Run 'build-js' first.")
        return False
    
    errors = []
    warnings = []
    
    # JS syntax check
    print("  🔍 Validating JS syntax...", end=" ", flush=True)
    result = subprocess.run(["node", "--check", str(js_path)], capture_output=True, text=True)
    if result.returncode != 0:
        errors.append(f"JS syntax error: {result.stderr.strip()}")
        print("✘")
    else:
        print("✓")
    
    content = js_path.read_text(encoding="utf-8")
    
    # tc() wrapping check
    print("  🔍 Checking tc() wrapping...", end=" ", flush=True)
    tc_count = len(re.findall(r"tc\(", content))
    if tc_count < 50:
        warnings.append(f"Only {tc_count} tc() calls found (expected 100+)")
    print(f"✓ ({tc_count} tc() calls)")
    
    # Forbidden patterns
    print("  🔍 Checking for forbidden patterns...", end=" ", flush=True)
    forbidden = ["TODO", "TBD", "PLACEHOLDER", "lorem ipsum", "as an AI"]
    found_forbidden = [f for f in forbidden if f.lower() in content.lower()]
    if found_forbidden:
        warnings.append(f"Found forbidden patterns: {found_forbidden}")
        print(f"⚠ {found_forbidden}")
    else:
        print("✓")
    
    # Count checks
    print("  🔍 Checking content counts...", end=" ", flush=True)
    quiz_count = content.count("'quiz'") + content.count('"quiz"')
    ticket_count = content.count("'ticket'") + content.count('"ticket"')
    brief_count = content.count("'brief'") + content.count('"brief"')
    curveball_count = content.count("'curveball'") + content.count('"curveball"')
    print(f"quiz:{quiz_count} ticket:{ticket_count} brief:{brief_count} curveball:{curveball_count}")
    
    if errors:
        print(f"\n  ✘ {len(errors)} errors:")
        for e in errors:
            print(f"    - {e}")
        state["stages"]["validate"] = "failed"
        save_state(slug, state)
        return False
    
    if warnings:
        print(f"\n  ⚠ {len(warnings)} warnings:")
        for w in warnings:
            print(f"    - {w}")
    
    state["stages"]["validate"] = "done"
    save_state(slug, state)
    print("  ✓ Validation passed")
    return True

# ---------------------------------------------------------------------------
# Stage E: Translate
# ---------------------------------------------------------------------------

def stage_translate(args):
    slug = args.slug
    state = load_state(slug)
    
    # First update translate.py SCAN_CONFIG
    stage_wire_translate_config(slug, state)
    
    print("  🌐 Running translation pipeline...")
    for lang in ["en", "pt"]:
        print(f"    Translating to {lang}...", end=" ", flush=True)
        result = subprocess.run(
            [sys.executable, str(BASE_DIR / "translate.py"), "--lang", lang],
            capture_output=True, text=True, cwd=str(BASE_DIR)
        )
        if result.returncode != 0:
            print(f"✘\n{result.stderr}")
            return False
        
        # Count new translations
        lines = result.stdout.split("\n")
        for line in lines:
            if slug in line:
                print(f"✓ {line.strip()}")
                break
        else:
            print("✓")
    
    state["stages"]["translate"] = "done"
    save_state(slug, state)
    return True

# ---------------------------------------------------------------------------
# Stage F: Wire
# ---------------------------------------------------------------------------

def stage_wire_translate_config(slug: str, state: dict):
    """Add the new module to translate.py's SCAN_CONFIG."""
    translate_py = BASE_DIR / "translate.py"
    content = translate_py.read_text(encoding="utf-8")
    
    # Check if already wired
    if f"modules/{slug}.js" in content:
        return  # Already configured
    
    # Add to SCAN_CONFIG before the __ui__ entry
    new_config = f'''
    # {state["topic"]} module — self-contained
    "modules/{slug}.js": {{
        "outputs": {{
            "translations-{{lang}}-{slug}.js": ["quiz", "ticket", "brief", "curveball"],
        }}
    }},
    '''
    
    # Insert before __ui__ entry
    content = content.replace(
        '    # UI strings from all files\n    "__ui__"',
        f'{new_config.rstrip()}\n\n    # UI strings from all files\n    "__ui__"'
    )
    
    # Add module to UI scan_files list
    content = content.replace(
        '"modules/secure-access.js", "modules/ise.js"',
        f'"modules/secure-access.js", "modules/{slug}.js", "modules/ise.js"'
    )
    
    translate_py.write_text(content, encoding="utf-8")
    print(f"  ✓ Updated translate.py SCAN_CONFIG for {slug}")

def stage_wire(args):
    slug = args.slug
    state = load_state(slug)
    if not state:
        print("  ✘ Run 'init' first")
        return False
    
    # Wire translate.py config
    stage_wire_translate_config(slug, state)
    
    # Wire index.html
    index_html = BASE_DIR / "index.html"
    content = index_html.read_text(encoding="utf-8")
    
    changes = False
    
    # Add translation script tags (after PT secure-access, before module registry)
    for lang in ["en", "pt"]:
        tag = f'<script src="translations-{lang}-{slug}.js"></script>'
        if tag not in content:
            # Insert before <!-- Module registry -->
            content = content.replace(
                "  <!-- Module registry (must load first) -->",
                f"  {tag}\n  <!-- Module registry (must load first) -->"
            )
            changes = True
    
    # Add module script tag (after secure-access.js, before app scripts)
    module_tag = f'<script src="modules/{slug}.js"></script>'
    if module_tag not in content:
        content = content.replace(
            '  <script src="modules/secure-access.js"></script>',
            f'  <script src="modules/secure-access.js"></script>\n  {module_tag}'
        )
        changes = True
    
    if changes:
        index_html.write_text(content, encoding="utf-8")
        print(f"  ✓ Updated index.html with {slug} script tags")
    else:
        print(f"  ✓ index.html already wired for {slug}")
    
    state["stages"]["wire"] = "done"
    save_state(slug, state)
    return True

# ---------------------------------------------------------------------------
# Full pipeline
# ---------------------------------------------------------------------------

def stage_all(args):
    slug = args.slug
    print(f"🚀 Rumbo al 5° Partido — New Module Pipeline")
    print(f"   Topic: {args.topic}")
    print(f"   Slug: {slug}")
    print()
    
    stages = [
        ("📁 Stage A: Initialize", stage_init),
        ("📚 Stage B: Research", stage_research),
        ("🎯 Stage C: Generate content", stage_generate),
        ("🔧 Stage C2: Build JS", stage_build_js),
        ("🔍 Stage D: Validate", stage_validate),
        ("🌐 Stage E: Translate", stage_translate),
        ("🔗 Stage F: Wire", stage_wire),
    ]
    
    for label, func in stages:
        print(f"\n{label}")
        success = func(args)
        if not success:
            print(f"\n  ⚠ Pipeline stopped at: {label}")
            print(f"  Fix the issue and rerun: python new_module.py all --topic \"{args.topic}\" --slug {slug}")
            return
    
    print(f"\n✅ Module '{args.topic}' fully created!")
    print(f"   File: modules/{slug}.js")
    print(f"   Translations: translations-en-{slug}.js, translations-pt-{slug}.js")
    print(f"   Proctor code: {args.proctor_code or slug.upper().replace('-','') + '2026'}")

# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(description="Create a new game module for Rumbo al 5° Partido")
    subparsers = parser.add_subparsers(dest="command", required=True)
    
    # Common args
    def add_common(p):
        p.add_argument("--slug", required=True, help="Module slug (e.g., sdwan)")
        p.add_argument("--force", action="store_true", help="Overwrite existing content")
    
    # all
    p_all = subparsers.add_parser("all", help="Run full pipeline")
    p_all.add_argument("--topic", required=True, help="Module topic")
    p_all.add_argument("--slug", required=True, help="Module slug")
    p_all.add_argument("--proctor-code", help="Proctor unlock code (default: SLUG2026)")
    p_all.add_argument("--icon", help="Emoji icon")
    p_all.add_argument("--color", help="Hex color for UI")
    p_all.add_argument("--quiz-count", type=int, default=QUIZ_DEFAULT_COUNT, help="Number of quiz questions")
    p_all.add_argument("--context-file", help="Path to additional context file")
    p_all.add_argument("--force", action="store_true")
    
    # init
    p_init = subparsers.add_parser("init", help="Initialize pipeline state")
    p_init.add_argument("--topic", required=True)
    add_common(p_init)
    p_init.add_argument("--proctor-code")
    p_init.add_argument("--icon")
    p_init.add_argument("--color")
    p_init.add_argument("--quiz-count", type=int, default=QUIZ_DEFAULT_COUNT)
    
    # research
    p_research = subparsers.add_parser("research", help="Research the topic")
    add_common(p_research)
    p_research.add_argument("--context-file")
    
    # generate
    p_gen = subparsers.add_parser("generate", help="Generate content")
    add_common(p_gen)
    p_gen.add_argument("--only", choices=["quiz", "tickets", "briefs", "curveballs", "register"])
    p_gen.add_argument("--from-batch", type=int, help="Resume quiz from batch N")
    
    # build-js
    p_build = subparsers.add_parser("build-js", help="Build JS module from generated JSON")
    add_common(p_build)
    
    # validate
    p_val = subparsers.add_parser("validate", help="Validate generated module")
    add_common(p_val)
    
    # translate
    p_trans = subparsers.add_parser("translate", help="Run translation pipeline")
    add_common(p_trans)
    
    # wire
    p_wire = subparsers.add_parser("wire", help="Wire module into index.html and translate.py")
    add_common(p_wire)
    
    args = parser.parse_args()
    
    # Dispatch
    dispatch = {
        "all": stage_all,
        "init": stage_init,
        "research": stage_research,
        "generate": stage_generate,
        "build-js": stage_build_js,
        "validate": stage_validate,
        "translate": stage_translate,
        "wire": stage_wire,
    }
    
    dispatch[args.command](args)

if __name__ == "__main__":
    main()
