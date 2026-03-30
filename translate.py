#!/usr/bin/env python3
"""
translate.py — Automated i18n translation pipeline for Rumbo al 5° Partido.

Usage:
    python translate.py                    # Translate all missing strings to English
    python translate.py --lang pt          # Translate to Portuguese
    python translate.py --lang en --force  # Re-translate all strings (ignore cache)
    python translate.py --dry-run          # Show what would be translated, don't call API
    python translate.py --stats            # Show translation coverage stats

How it works:
    1. Scans all JS files for tc('...', 'category') strings
    2. Loads existing translations from cache (translations_cache.json)
    3. Sends ONLY new/changed strings to OpenAI API in batches of 15
    4. Saves translations to cache
    5. Generates JS translation files (loadTranslations format)

Adding new content:
    - Write your module in Spanish with tc() calls
    - Run: python translate.py
    - Translation files are auto-generated
"""

import re
import json
import os
import sys
import time
import argparse
from pathlib import Path

# ---------------------------------------------------------------------------
# Configuration
# ---------------------------------------------------------------------------

# Files to scan for tc() strings, and how to group them into output files
SCAN_CONFIG = {
    # ISE module uses global data files
    "data-quiz.js":       {"output": "translations-{lang}.js",           "categories": ["quiz"]},
    "data-tickets.js":    {"output": "translations-{lang}-tickets.js",   "categories": ["ticket"]},
    "data-briefs.js":     {"output": "translations-{lang}-briefs.js",    "categories": ["brief"]},
    "data-curveballs.js": {"output": "translations-{lang}-curveballs.js","categories": ["curveball"]},
    
    # Firewall module — self-contained
    "modules/firewall.js": {
        "outputs": {
            "translations-{lang}-firewall-quiz.js":    ["quiz"],
            "translations-{lang}-firewall-content.js": ["ticket", "brief", "curveball"],
        }
    },
    
    # Secure Access module — self-contained
    "modules/secure-access.js": {
        "outputs": {
            "translations-{lang}-secure-access.js": ["quiz", "ticket", "brief", "curveball"],
        }
    },
    

    # Cisco SD-WAN (Viptela/vManage/Catalyst SD-WAN) module — self-contained
    "modules/sdwan.js": {
        "outputs": {
            "translations-{lang}-sdwan.js": ["quiz", "ticket", "brief", "curveball"],
        }
    },

    # UI strings from all files
    "__ui__": {
        "scan_files": ["modules/firewall.js", "modules/secure-access.js", "modules/sdwan.js", "modules/ise.js",
                        "game-engine.js", "index.html"],
        "output": "translations-{lang}-ui.js",
        "categories": ["ui"]
    }
}

CACHE_FILE = "translations_cache.json"
BATCH_SIZE = 15  # strings per API call
MODEL = "gpt-4o-mini"
BASE_DIR = Path(__file__).parent

# ---------------------------------------------------------------------------
# Extraction
# ---------------------------------------------------------------------------

def extract_tc_strings(filepath: str, categories: list[str]) -> list[dict]:
    """Extract tc() strings from a JS/HTML file for given categories."""
    full_path = BASE_DIR / filepath
    if not full_path.exists():
        print(f"  ⚠ File not found: {filepath}")
        return []
    
    content = full_path.read_text(encoding="utf-8")
    strings = []
    seen = set()
    
    for cat in categories:
        # Single/double quoted strings
        for quote in ["'", '"']:
            pattern = rf"tc\({quote}((?:[^{quote}\\]|\\.)*?){quote}\s*,\s*['\"]({cat})['\"]"
            for match in re.finditer(pattern, content):
                text = match.group(1)
                text = text.replace("\\'", "'").replace('\\"', '"').replace('\\n', '\n')
                if text not in seen:
                    seen.add(text)
                    strings.append({"text": text, "category": cat, "source": filepath})
        
        # Backtick strings (multiline)
        pattern = rf"tc\(`(.*?)`\s*,\s*['\"]({cat})['\"]"
        for match in re.finditer(pattern, content, re.DOTALL):
            text = match.group(1)
            if text not in seen:
                seen.add(text)
                strings.append({"text": text, "category": cat, "source": filepath})
    
    return strings

# ---------------------------------------------------------------------------
# Cache management
# ---------------------------------------------------------------------------

def load_cache() -> dict:
    """Load translation cache. Format: {lang: {spanish_text: english_text}}"""
    cache_path = BASE_DIR / CACHE_FILE
    if cache_path.exists():
        return json.loads(cache_path.read_text(encoding="utf-8"))
    return {}

def save_cache(cache: dict):
    """Save translation cache."""
    cache_path = BASE_DIR / CACHE_FILE
    cache_path.write_text(json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8")

# ---------------------------------------------------------------------------
# Translation via GitHub Copilot API (or OpenAI fallback)
# ---------------------------------------------------------------------------

def get_copilot_token() -> str | None:
    """Read the GitHub Copilot OAuth token from OpenCode's auth cache."""
    auth_path = Path.home() / ".local" / "share" / "opencode" / "auth.json"
    if auth_path.exists():
        try:
            data = json.loads(auth_path.read_text(encoding="utf-8"))
            return data.get("github-copilot", {}).get("access")
        except (json.JSONDecodeError, KeyError):
            pass
    return None

def translate_batch(texts: list[str], target_lang: str) -> list[str]:
    """Translate a batch of Spanish strings using GitHub Copilot API or OpenAI."""
    import urllib.request
    import urllib.error
    
    lang_name = {"en": "English", "pt": "Brazilian Portuguese"}.get(target_lang, target_lang)
    
    # Build numbered list for the API
    numbered = "\n".join(f"[{i+1}] {t}" for i, t in enumerate(texts))
    
    system_prompt = f"""You are a professional translator for a Cisco cybersecurity training game.
Translate Spanish to {lang_name}.

RULES:
- Keep ALL technical terms as-is: FTD, FMC, ISE, IKEv2, ACL, AnyConnect, IPSec, SNORT, AMP, SGT, pxGrid, etc.
- Keep product names as-is: Cisco, Palo Alto, FortiGate, Check Point, Meraki, etc.
- Keep CLI commands and show outputs exactly as-is
- Keep numbers, prices, percentages as-is
- Preserve \\n newlines exactly where they appear
- Translate naturally, not word-by-word
- Simple category words: "Corporativo" → "Corporate", "Finanzas" → "Finance", "Gobierno" → "Government"

OUTPUT FORMAT:
Return ONLY a JSON array of translated strings in the same order.
Example input: [1] Hola mundo\\n[2] Cisco es genial
Example output: ["Hello world", "Cisco is great"]

Return ONLY the JSON array, no markdown, no explanation."""

    payload = json.dumps({
        "model": MODEL,
        "temperature": 0.3,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": numbered}
        ]
    }).encode("utf-8")
    
    # Try GitHub Copilot API first, then OpenAI
    copilot_token = get_copilot_token()
    openai_key = os.environ.get("OPENAI_API_KEY")
    
    if copilot_token:
        url = "https://api.githubcopilot.com/chat/completions"
        headers = {
            "Authorization": f"Bearer {copilot_token}",
            "Content-Type": "application/json",
            "Copilot-Integration-Id": "opencode",
        }
    elif openai_key:
        url = "https://api.openai.com/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {openai_key}",
            "Content-Type": "application/json",
        }
    else:
        raise RuntimeError(
            "No API key found. Either:\n"
            "  1. Run OpenCode (it caches a Copilot token), or\n"
            "  2. Set OPENAI_API_KEY environment variable"
        )
    
    req = urllib.request.Request(url, data=payload, headers=headers)
    
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"API error {e.code}: {body[:200]}")
    
    result_text = result["choices"][0]["message"]["content"].strip()
    
    # Strip markdown code fences if present
    if result_text.startswith("```"):
        result_text = re.sub(r"^```(?:json)?\n?", "", result_text)
        result_text = re.sub(r"\n?```$", "", result_text)
    
    try:
        translations = json.loads(result_text)
    except json.JSONDecodeError as e:
        print(f"  ✘ JSON parse error: {e}")
        print(f"  Raw response: {result_text[:200]}...")
        return ["[TRANSLATION_ERROR]"] * len(texts)
    
    if len(translations) != len(texts):
        print(f"  ⚠ Expected {len(texts)} translations, got {len(translations)}")
        # Pad or truncate
        while len(translations) < len(texts):
            translations.append("[MISSING_TRANSLATION]")
        translations = translations[:len(texts)]
    
    return translations

# ---------------------------------------------------------------------------
# JS file generation
# ---------------------------------------------------------------------------

def generate_js_file(output_path: str, lang: str, translations: dict[str, str]):
    """Generate a loadTranslations() JS file."""
    full_path = BASE_DIR / output_path
    
    lines = [f'loadTranslations("{lang}", {{']
    
    for i, (es, en) in enumerate(translations.items()):
        # Escape for JS string
        es_escaped = es.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
        en_escaped = en.replace("\\", "\\\\").replace('"', '\\"').replace("\n", "\\n")
        comma = "," if i < len(translations) - 1 else ""
        lines.append(f'  "{es_escaped}": "{en_escaped}"{comma}')
    
    lines.append("});")
    lines.append("")  # trailing newline
    
    full_path.write_text("\n".join(lines), encoding="utf-8")
    print(f"  ✓ Wrote {output_path} ({len(translations)} translations)")

# ---------------------------------------------------------------------------
# Main pipeline
# ---------------------------------------------------------------------------

def collect_all_strings() -> dict[str, list[dict]]:
    """Collect all tc() strings grouped by output file template."""
    output_groups = {}  # output_template -> [strings]
    
    for source_file, config in SCAN_CONFIG.items():
        if source_file == "__ui__":
            # Special: scan multiple files for UI strings
            for f in config["scan_files"]:
                strings = extract_tc_strings(f, config["categories"])
                template = config["output"]
                output_groups.setdefault(template, []).extend(strings)
        elif "outputs" in config:
            # Multiple output files from one source
            for template, cats in config["outputs"].items():
                strings = extract_tc_strings(source_file, cats)
                output_groups.setdefault(template, []).extend(strings)
        else:
            # Single output file
            strings = extract_tc_strings(source_file, config["categories"])
            template = config["output"]
            output_groups.setdefault(template, []).extend(strings)
    
    return output_groups

def main():
    parser = argparse.ArgumentParser(description="Translate Rumbo al 5° Partido game content")
    parser.add_argument("--lang", default="en", help="Target language (en, pt)")
    parser.add_argument("--force", action="store_true", help="Re-translate all strings")
    parser.add_argument("--dry-run", action="store_true", help="Show stats without translating")
    parser.add_argument("--stats", action="store_true", help="Show translation coverage")
    args = parser.parse_args()
    
    lang = args.lang
    print(f"🌐 Rumbo al 5° Partido — Translation Pipeline")
    print(f"   Target language: {lang}")
    print()
    
    # Step 1: Extract all strings
    print("📋 Scanning source files...")
    output_groups = collect_all_strings()
    
    total_strings = sum(len(v) for v in output_groups.values())
    print(f"   Found {total_strings} translatable strings across {len(output_groups)} output files\n")
    
    # Step 2: Load cache
    cache = load_cache()
    lang_cache = cache.get(lang, {})
    
    # Step 3: Find what needs translating
    all_new = {}  # text -> True (deduped across all groups)
    for template, strings in output_groups.items():
        output_file = template.format(lang=lang)
        existing = sum(1 for s in strings if s["text"] in lang_cache)
        new = [s for s in strings if s["text"] not in lang_cache]
        if not args.force:
            new_texts = [s["text"] for s in new if s["text"] not in all_new]
        else:
            new_texts = [s["text"] for s in strings if s["text"] not in all_new]
        
        for t in new_texts:
            all_new[t] = True
        
        status = "✓" if len(new) == 0 else "⚠"
        print(f"  {status} {output_file}: {existing}/{len(strings)} cached, {len(new)} new")
    
    new_texts_list = list(all_new.keys())
    print(f"\n   Total new strings to translate: {len(new_texts_list)}")
    
    if args.stats or args.dry_run:
        if args.dry_run and new_texts_list:
            print("\n   First 5 new strings:")
            for t in new_texts_list[:5]:
                preview = t[:80].replace('\n', '\\n')
                print(f"     - {preview}...")
        return
    
    # Step 4: Translate new strings via OpenAI API
    if new_texts_list:
        print(f"\n🔄 Translating {len(new_texts_list)} strings in batches of {BATCH_SIZE}...")
        
        for i in range(0, len(new_texts_list), BATCH_SIZE):
            batch = new_texts_list[i:i+BATCH_SIZE]
            batch_num = i // BATCH_SIZE + 1
            total_batches = (len(new_texts_list) + BATCH_SIZE - 1) // BATCH_SIZE
            
            print(f"   Batch {batch_num}/{total_batches} ({len(batch)} strings)...", end=" ", flush=True)
            
            try:
                translations = translate_batch(batch, lang)
                errors_in_batch = sum(1 for t in translations if "[TRANSLATION_ERROR]" in t)
                
                if errors_in_batch > 0 and len(batch) > 1:
                    # Retry failed strings one-by-one
                    print(f"⚠ {errors_in_batch} errors, retrying individually...")
                    for j, (text, translation) in enumerate(zip(batch, translations)):
                        if "[TRANSLATION_ERROR]" in translation:
                            try:
                                single = translate_batch([text], lang)
                                translations[j] = single[0]
                                print(f"     ↳ Retry {j+1}: ✓")
                                time.sleep(0.3)
                            except Exception as retry_e:
                                print(f"     ↳ Retry {j+1}: ✘ {retry_e}")
                
                for text, translation in zip(batch, translations):
                    lang_cache[text] = translation
                print("✓")
            except Exception as e:
                print(f"✘ Error: {e}")
                # Save what we have so far
                cache[lang] = lang_cache
                save_cache(cache)
                print(f"\n   ⚠ Saved partial progress ({len(lang_cache)} translations cached)")
                print(f"   Run again to continue from where we left off.")
                sys.exit(1)
            
            # Small delay to avoid rate limiting
            if i + BATCH_SIZE < len(new_texts_list):
                time.sleep(0.5)
        
        # Save cache
        cache[lang] = lang_cache
        save_cache(cache)
        print(f"\n   ✓ Cache saved ({len(lang_cache)} total translations)")
    else:
        print("\n   ✓ All strings already translated!")
    
    # Step 5: Generate JS files
    print(f"\n📦 Generating translation files...")
    
    for template, strings in output_groups.items():
        output_file = template.format(lang=lang)
        
        # Build ordered translation dict for this file
        translations = {}
        for s in strings:
            text = s["text"]
            if text in lang_cache:
                translations[text] = lang_cache[text]
            else:
                translations[text] = f"[UNTRANSLATED] {text[:50]}..."
        
        if translations:
            generate_js_file(output_file, lang, translations)
    
    print(f"\n✅ Done! All translation files generated for '{lang}'.")
    print(f"   To add Portuguese: python translate.py --lang pt")

if __name__ == "__main__":
    main()
