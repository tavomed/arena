# Documentation Reading Order
## Rumbo al 5° Partido — Data Structures for Internationalization

---

## 📋 Start Here (This File)

This guide tells you which documents to read and in what order to understand the data structures.

---

## 🎯 What You Need

If you're implementing `tc()` translation function or understanding where content appears:

### **Quick Path (15 min)**
1. **This file** (READING_ORDER.md) ← You are here
2. **TRANSLATION_CHECKLIST.md** — Field-by-field, what to translate
3. **RENDERING_DIAGRAM.txt** — Visual maps of where content displays

### **Complete Path (45 min)**
1. **This file** (READING_ORDER.md)
2. **DATA_STRUCTURES_REPORT.md** — Complete reference (detailed, comprehensive)
3. **TRANSLATION_CHECKLIST.md** — Translation decisions
4. **RENDERING_DIAGRAM.txt** — Visual reference

---

## 📚 Document Guide

### **DATA_STRUCTURES_REPORT.md** (Comprehensive)
**Purpose:** Complete reference for all data structures  
**Best for:** Understanding the FULL picture  
**Sections:**
- Section 1: Data sources (quiz, tickets, briefs, curveballs) with exact templates
- Section 2: Module registration patterns (how ISE, Firewall, Secure Access register)
- Section 3: Rendering locations (exact React lines where content displays)
- Section 4: Summary table (fields requiring `tc()` calls)
- Section 5-7: Implementation notes and file structure

**Read this if:** You need to understand the complete architecture or make design decisions.

---

### **TRANSLATION_CHECKLIST.md** (Practical)
**Purpose:** Field-by-field translation decision guide  
**Best for:** Deciding WHAT to translate and HOW  
**Sections:**
- Section 1-4: Data templates with checkmarks (`✅ TRANSLATE` vs `❌ NO TRANSLATE`)
- Section 5: Section headers in rendering code (NOT in data files)
- Section 6: Translation function signature and usage examples
- Section 7: Firewall & Secure Access modules (same patterns)
- Section 8: Checksum/counts of translatable strings

**Read this if:** You're wrapping strings in `tc()` calls or need to decide what's translatable.

---

### **RENDERING_DIAGRAM.txt** (Visual)
**Purpose:** Visual flow of where content is displayed  
**Best for:** Understanding the DISPLAY chain  
**Sections:**
- Phase 1: Quiz rendering (which field → which HTML element, line numbers)
- Phase 2: Ticket rendering (same structure)
- Phase 3: Brief rendering (same structure)
- Phase 4: Curveball rendering (same structure)
- Priority by phase (what's critical vs secondary)

**Read this if:** You need to verify where a field is displayed or understand the rendering order.

---

## 🔍 Quick Lookup Examples

### "Where does quiz question text appear?"
→ **RENDERING_DIAGRAM.txt** → Search "QUIZ" → Line 1184: `<h3>{tc(q)}</h3>`

### "What fields do I need to translate in briefs?"
→ **TRANSLATION_CHECKLIST.md** → Search "Brief" → See table with `✅ TRANSLATE`

### "How does the ISE module load data?"
→ **DATA_STRUCTURES_REPORT.md** → Section 2.2 → Getters that reference globals

### "Should I translate `severity` field in tickets?"
→ **TRANSLATION_CHECKLIST.md** → Template section → `severity: "critical"` is `❌ NO TRANSLATE`

---

## 🛠️ Implementation Workflow

### Step 1: Understand Data
- Read **DATA_STRUCTURES_REPORT.md** Sections 1-2
- Understand that ISE module uses global variables from `data-*.js` files

### Step 2: Decide What to Translate
- Read **TRANSLATION_CHECKLIST.md** Templates
- Mark fields as translatable or not

### Step 3: Implement Translation
- For each data file, wrap fields in `tc()` calls
- Use patterns from **TRANSLATION_CHECKLIST.md** Section 6

### Step 4: Verify Rendering
- Read **RENDERING_DIAGRAM.txt** for your phase
- Verify `tc()` calls align with rendering locations

### Step 5: Test
- Check quiz, tickets, briefs, curveballs display correctly
- Verify no double-wrapping (tc() only at definition, not at render)

---

## 📊 Content Overview

### By Data File

**data-quiz.js**
- 30 quiz questions
- ~7 translatable fields per question (q, 4 options, category, explanation)
- Total: ~210 strings

**data-tickets.js**
- 2 sample tickets (more exist)
- ~8 translatable fields per ticket (title, scenario, question, hint, solution, licensing, etc.)
- Total: ~16+ strings (per sample)

**data-briefs.js**
- 2 sample briefs (more exist)
- ~30 translatable fields per brief (very varied)
- Total: ~60+ strings (per sample)

**data-curveballs.js**
- 10 scenarios
- ~4 translatable fields per scenario (text, context, strongResponse, weakResponse)
- Total: ~40 strings

**Total ISE Module: ~320+ translatable strings**

### By Module

**ISE Module** (uses global variables from data-*.js)
- Getters in `modules/ise.js` reference `QUIZ_QUESTIONS`, `TROUBLE_TICKETS`, `CUSTOMER_BRIEFS`, `CURVEBALLS`
- Data must be wrapped BEFORE loaded by module

**Firewall Module** (inline data)
- Defines `FW_QUIZ_QUESTIONS[]`, `FW_TROUBLE_TICKETS[]`, etc. inline
- Same structure as ISE, just prefixed with `FW_`

**Secure Access Module** (inline data)
- Defines `SA_QUIZ_QUESTIONS[]`, `SA_TROUBLE_TICKETS[]`, etc. inline
- Same structure as ISE, just prefixed with `SA_`

---

## 🎬 Rendering Phases (What Players See)

### Phase 1: Quiz (25 min)
- 20 questions randomized
- Each question shows: text, 4 options, explanation
- Category and difficulty visible in header

### Phase 2: Tickets / VAR (varies)
- 6 tickets randomized
- Each ticket shows: title, scenario, question (required); hint/solution (conditional)
- Domain and vertical shown in header

### Phase 3: Briefs / Game Plan (varies)
- Teams select brief(s) to design
- Shows: client name, context, pain points, constraints, trick requirement, licensing guidance
- Gold standard BOM shown to proctor only

### Phase 4: Zona Mixta / Curveballs (varies)
- Facilitator presents 10 scenarios
- Each shows: scenario text, context (small), scoring rules
- Reference answers and common errors toggle-able

---

## 🚀 Quick Start for Developers

### If you're adding `tc()` to data files:

```javascript
// Step 1: Locate data file (data-quiz.js, data-tickets.js, etc.)

// Step 2: For EACH translatable field, wrap in tc():
const QUIZ_QUESTIONS = [
  {
    id: 1,
    q: tc("En un despliegue distribuido...", "quiz"),  // ← Add tc()
    options: [
      tc("Administración centralizada...", "quiz"),    // ← Add tc()
      tc("Procesar todas las autenticaciones...", "quiz"), // ← Add tc()
      // ... more options
    ],
    correct: 0,                                        // ← NO tc()
    category: tc("Arquitectura", "quiz"),             // ← Add tc()
    difficulty: "easy",                               // ← NO tc()
    explanation: tc("El PAN es responsable...", "quiz") // ← Add tc()
  }
];

// Step 3: For Firewall/Secure Access, do same with FW_/SA_ prefixes

// Step 4: Verify no rendering code also calls tc() on these fields
```

### If you're debugging rendering:

```javascript
// Find where a field displays:
// 1. Open RENDERING_DIAGRAM.txt
// 2. Search for field name
// 3. Note the React line number and HTML element
// 4. Verify tc() is called in data file, NOT in rendering code
```

---

## ⚠️ Common Mistakes

### ❌ Translating at render time
```javascript
// WRONG: tc() in app-part1.js
React.createElement('h3', null, tc(current.q))  // Double wrapping!
```

### ✅ Correct: Translate at definition
```javascript
// RIGHT: tc() in data-quiz.js
{ q: tc("En un despliegue...", "quiz"), ... }
// Then in app-part1.js just display:
React.createElement('h3', null, current.q)  // q is already wrapped
```

### ❌ Wrapping non-translatable fields
```javascript
// WRONG:
{ id: tc("TKT-2026-001", "ticket"), ... }  // IDs are technical, don't translate
{ points: tc(500, "ticket"), ... }         // Numbers don't translate
```

### ✅ Correct: Only translatable text
```javascript
{ id: "TKT-2026-001", ... }    // Keep as-is
{ points: 500, ... }            // Keep as-is
{ title: tc("Dispositivos biomédicos...", "ticket"), ... }  // Translate text
```

---

## 📞 Reference Quick Links

- **Module Registration:** DATA_STRUCTURES_REPORT.md, Section 2
- **Rendering Locations:** RENDERING_DIAGRAM.txt or DATA_STRUCTURES_REPORT.md, Section 3
- **Translation Decisions:** TRANSLATION_CHECKLIST.md, Sections 1-5
- **Implementation Example:** TRANSLATION_CHECKLIST.md, Section 6

---

## 📝 Summary Table

| Need | Best Document | Section |
|------|---|---|
| Understand data structure | DATA_STRUCTURES_REPORT.md | 1.1-1.4 |
| See HTML rendering | RENDERING_DIAGRAM.txt | Phase 1-4 |
| Decide what to translate | TRANSLATION_CHECKLIST.md | 1-4 |
| How modules register | DATA_STRUCTURES_REPORT.md | 2.1-2.4 |
| Implementation pattern | TRANSLATION_CHECKLIST.md | 6 |
| Find exact line number | DATA_STRUCTURES_REPORT.md | 3.1-3.4 |

---

**End of Reading Order Guide**

**Next Steps:**
1. Pick your path (Quick or Complete)
2. Read documents in order
3. Implement `tc()` calls
4. Test rendering
5. Verify no double-wrapping
