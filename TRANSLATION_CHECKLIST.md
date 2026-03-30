# Quick Reference: Translation Checklist
## Rumbo al 5° Partido — Field-by-Field Translation Mapping

---

## QUIZ QUESTIONS (`data-quiz.js`)

### Template
```javascript
{
  id: <number>,                    // ❌ NO TRANSLATE (ID)
  q: tc("...", "quiz"),           // ✅ TRANSLATE (Question text)
  options: [
    tc("...", "quiz"),            // ✅ TRANSLATE (Option A)
    tc("...", "quiz"),            // ✅ TRANSLATE (Option B)
    tc("...", "quiz"),            // ✅ TRANSLATE (Option C)
    tc("...", "quiz")             // ✅ TRANSLATE (Option D)
  ],
  correct: <number>,              // ❌ NO TRANSLATE (0-3 index)
  category: tc("...", "quiz"),    // ✅ TRANSLATE (e.g., "Arquitectura")
  difficulty: "easy",             // ❌ NO TRANSLATE (system value)
  explanation: tc("...", "quiz")  // ✅ TRANSLATE (Explanation text)
}
```

### Display Chain
```
Rendered as:
  <h3>{tc(current.q)}</h3>           [line 1184]
  <button>{tc(current.options[i])}</button>  [line 1205]
  <p>{tc(current.explanation)}</p>   [line 1211]
  <span>{tc(current.category)}</span> [line 1179]
```

---

## TROUBLE TICKETS (`data-tickets.js`)

### Template
```javascript
{
  id: "TKT-2026-001",                  // ❌ NO TRANSLATE (ID)
  title: tc("...", "ticket"),         // ✅ TRANSLATE (Title)
  severity: "critical",               // ❌ NO TRANSLATE (system: critical/high/medium/low)
  vertical: tc("...", "ticket"),      // ✅ TRANSLATE IF NOT ICON (e.g., "Salud")
  domain: tc("...", "ticket"),        // ✅ TRANSLATE (e.g., "Profiling")
  scenario: tc("...", "ticket"),      // ✅ TRANSLATE (Long scenario text)
  symptoms: "...",                    // ⚠️  PARTIAL (Code/logs, Spanish comments only)
  question: tc("...", "ticket"),      // ✅ TRANSLATE (Main question)
  hint: tc("...", "ticket"),          // ✅ TRANSLATE (Eagle Eye hint)
  solution: tc("...", "ticket"),      // ✅ TRANSLATE (Reference solution)
  licensingAngle: tc("...", "ticket"),// ✅ TRANSLATE (Licensing context)
  points: 500                         // ❌ NO TRANSLATE (Points value)
}
```

### Display Chain
```
Rendered as:
  <span>{tc(ticket.vertical)}</span>           [line 205]
  <span>{tc(ticket.domain)}</span>             [line 206]
  <h3>{tc(ticket.title)}</h3>                 [line 213]
  <p>{tc(ticket.scenario.split('\n'))}</p>    [line 216]
  <pre>{ticket.symptoms}</pre>                 [line 220] (NO translate, code)
  <p>{tc(ticket.hint)}</p>                    [line 224] (conditional showHint)
  <p>{tc(ticket.question)}</p>                [line 228]
  <p>{tc(ticket.solution.split('\n'))}</p>    [line 304] (conditional showSolution)
  <p>{tc(ticket.licensingAngle)}</p>          [line 307] (conditional)
```

### Severity Values (NO Translate — System)
- "critical" → displayed as "CRITICAL"
- "high" → "HIGH"
- "medium" → "MEDIUM"
- "low" → "LOW"

---

## CUSTOMER BRIEFS (`data-briefs.js`)

### Template
```javascript
{
  id: 1,                              // ❌ NO TRANSLATE (ID)
  client: tc("...", "brief"),         // ✅ TRANSLATE (Client name)
  industry: tc("...", "brief"),       // ✅ TRANSLATE (e.g., "Salud / Healthcare")
  logo: "🏥",                         // ❌ NO TRANSLATE (Emoji)
  employees: "15,000",                // ❌ NO TRANSLATE (Number)
  sites: tc("...", "brief"),          // ✅ TRANSLATE (Site description)
  endpoints: "45,000+",               // ❌ NO TRANSLATE (Number)
  endpointBreakdown: tc("...", "brief"), // ✅ TRANSLATE (Device types)
  budget: tc("...", "brief"),         // ✅ TRANSLATE (Budget tier description)
  context: tc("...", "brief"),        // ✅ TRANSLATE (Long business context)
  painPoints: [
    tc("...", "brief"),               // ✅ TRANSLATE (Each pain point)
    tc("...", "brief"),
    // ...
  ],
  constraints: [
    tc("...", "brief"),               // ✅ TRANSLATE (Each constraint)
    tc("...", "brief"),
    // ...
  ],
  trickRequirement: tc("...", "brief"), // ✅ TRANSLATE (Special requirement)
  licensingRequirements: {
    description: tc("...", "brief"),   // ✅ TRANSLATE (Licensing guidance)
    expectedTier: "Advantage",        // ❌ NO TRANSLATE (System value)
    endpointCount: 45000,             // ❌ NO TRANSLATE (Number)
    features: [
      tc("...", "brief"),             // ✅ TRANSLATE (Each feature)
      tc("...", "brief"),
      // ...
    ],
    deviceAdmin: true,                // ❌ NO TRANSLATE (Boolean)
    deviceAdminDevices: 200,          // ❌ NO TRANSLATE (Number)
    subscriptionTerm: "3 años"        // ❌ NO TRANSLATE (Time period)
  },
  bomFocus: tc("...", "brief"),       // ✅ TRANSLATE (BOM notes)
  goldStandardBom: {
    iseNodes: tc("...", "brief"),     // ✅ TRANSLATE (Appliance recommendations)
    licensing: tc("...", "brief"),    // ✅ TRANSLATE (Licensing SKUs)
    integration: tc("...", "brief"),  // ✅ TRANSLATE (Integration components)
    commonMistakes: [
      tc("...", "brief"),             // ✅ TRANSLATE (Each mistake)
      tc("...", "brief"),
      // ...
    ]
  }
}
```

### Display Chain
```
Rendered as:
  <h3>{tc(displayBrief.client)}</h3>              [line 577]
  <span>{tc(displayBrief.industry)}</span>        [line 578]
  <p>{tc(displayBrief.context.split('\n'))}</p>   [line 589]
  <li>{tc(painPoint)}</li>                        [line 593] (for each)
  <li>{tc(constraint)}</li>                       [line 597] (for each)
  <p>{tc(displayBrief.trickRequirement)}</p>      [line 601]
  <p>{tc(licensingReqs.description)}</p>          [line 605]
  <p>{tc(goldBom.iseNodes)}</p>                   [line 667] (proctor-only)
  <p>{tc(goldBom.licensing)}</p>                  [line 668] (proctor-only)
  <p>{tc(goldBom.integration)}</p>                [line 669] (proctor-only)
  <li>{tc(mistake)}</li>                          [line 670] (for each)
```

### Tier System Values (NO Translate)
- "Essentials" → Keep as-is
- "Advantage" → Keep as-is
- "Premier" → Keep as-is
- "Tier 1", "Tier 2" → Can translate if context-specific

---

## CURVEBALL SCENARIOS (`data-curveballs.js`)

### Template
```javascript
{
  id: 1,                              // ❌ NO TRANSLATE (ID)
  text: tc("...", "curveball"),       // ✅ TRANSLATE (Main scenario text)
  context: tc("...", "curveball"),    // ✅ TRANSLATE (Facilitator context)
  strongResponse: tc("...", "curveball"), // ✅ TRANSLATE (Reference answer)
  weakResponse: tc("...", "curveball"),   // ✅ TRANSLATE (Common errors)
  scoring: "Weak +100 / Solid +250 / Brilliant +500" // ❌ NO TRANSLATE (System)
}
```

### Display Chain
```
Rendered as:
  <p>{tc(cb.text)}</p>                    [line 720]
  <small>{tc(cb.context)}</small>         [line 723]
  <p>{tc(cb.strongResponse.split('\n'))}</p>  [line 744] (toggle)
  <p>{tc(cb.weakResponse)}</p>            [line 749] (toggle)
```

---

## SECTION HEADERS (NOT in data files — in rendering code)

### Quiz Phase (app-part1.js)
- "Siguiente →" ❌ (UI text, not data)
- "🏁 Ver Resultados" ❌ (UI text)

### Ticket Phase (app-part2.js)
- "📋 Escenario" ❌ (UI label)
- "🖥️ Evidencia Tecnica" ❌ (UI label)
- "🔍 Pista (Eagle Eye)" ❌ (UI label)
- "❓ Pregunta" ❌ (UI label)
- "✅ Solucion de Referencia" ❌ (UI label)
- "💳 Angulo de Licenciamiento" ❌ (UI label)

### Brief Phase (app-part2.js)
- "📖 Contexto del Cliente" ❌ (UI label)
- "🔴 Pain Points" ❌ (UI label)
- "⚠️ Restricciones" ❌ (UI label)
- "🎯 Requerimiento Especial" ❌ (UI label)
- "💳 Guia de Licenciamiento" ❌ (UI label)
- "📊 Rubrica de Evaluacion del BOM" ❌ (UI label)
- "📤 Subir BOM (.xlsx, .xls, .csv)" ❌ (UI label)
- "BOM de Referencia (Solo Facilitador)" ❌ (UI label)
- "🖥️ Nodos/Appliances" ❌ (UI label)
- "💳 Licenciamiento" ❌ (UI label)
- "🔗 Integracion" ❌ (UI label)
- "⚠️ Errores Comunes" ❌ (UI label)

### Curveball Phase (app-part2.js)
- "Debil: +100" ❌ (UI label)
- "Parcial: +250" ❌ (UI label)
- "Sólida: +500" ❌ (UI label)
- "Respuesta Fuerte (Referencia)" ❌ (UI label)
- "Errores Comunes a Evitar" ❌ (UI label)

---

## TRANSLATION FUNCTION SIGNATURE

```javascript
// Proposed signature
function tc(text, contentType) {
  // contentType: "quiz" | "ticket" | "brief" | "curveball"
  // Returns: translated text or original if translation not found
}
```

### Usage Examples

**In data files:**
```javascript
// Quiz
q: tc("En un despliegue distribuido de ISE...", "quiz")

// Ticket
title: tc("Dispositivos biomédicos clasificados...", "ticket")
question: tc("¿Por qué ISE no puede perfilar...", "ticket")

// Brief
client: tc("Grupo Hospitalario MedVida", "brief")
context: tc("Grupo Hospitalario MedVida opera...", "brief")

// Curveball
text: tc("El CISO del cliente acaba de leer...", "curveball")
```

---

## FIREWALL & SECURE ACCESS MODULES

**Same patterns apply:**
- `FW_QUIZ_QUESTIONS[]` — wrap `q`, `options[i]`, `explanation`
- `FW_TROUBLE_TICKETS[]` — wrap `title`, `scenario`, `question`, `hint`, etc.
- `FW_CUSTOMER_BRIEFS[]` — wrap `client`, `context`, `painPoints[]`, etc.
- `FW_CURVEBALLS[]` — wrap `text`, `context`, `strongResponse`, `weakResponse`

(Same for `SA_` versions in `modules/secure-access.js`)

---

## CHECKSUM: COUNTS BY MODULE

### ISE Module (data-*.js files)
- **QUIZ_QUESTIONS:** 30 items
  - Fields to wrap per item: `q`, 4× `options`, `category`, `explanation` = **7 fields/item**
  - **Total strings:** ~210 (210 = 30 × 7)

- **TROUBLE_TICKETS:** 2 items (visible)
  - Fields to wrap per item: `title`, `scenario`, `question`, `hint`, `solution`, `licensingAngle`, `vertical`, `domain` = **8 fields/item**
  - **Total strings:** ~16 (16 = 2 × 8)

- **CUSTOMER_BRIEFS:** 2 items (visible in data-briefs.js excerpt)
  - Fields to wrap per item: `client`, `industry`, `sites`, `endpointBreakdown`, `budget`, `context`, 5× `painPoints`, 4× `constraints`, `trickRequirement`, `licensingRequirements.description`, 3× `licensingRequirements.features`, `bomFocus`, 4× `goldStandardBom` fields, 4× `commonMistakes` = **~30 fields/item**
  - **Total strings:** ~60+ (highly variable)

- **CURVEBALLS:** 10 items (visible in data-curveballs.js)
  - Fields to wrap per item: `text`, `context`, `strongResponse`, `weakResponse` = **4 fields/item**
  - **Total strings:** ~40 (40 = 10 × 4)

**ISE Module Total Estimated:** ~320+ translatable strings

---

## NEXT STEPS FOR IMPLEMENTATION

1. **Create `tc()` function** in a new file (e.g., `i18n.js` or `translations.js`)
2. **Wrap all fields** in data files using `tc(text, contentType)`
3. **Load order:** Ensure `i18n.js` loads BEFORE `data-*.js` files
4. **Test rendering:** Verify all fields display correctly in each phase
5. **Create translation catalog:** Map Spanish → Target Language(s)
6. **Verify no double-wrapping:** Ensure `tc()` is only at data definition, not at render

---

**End of Quick Reference**
