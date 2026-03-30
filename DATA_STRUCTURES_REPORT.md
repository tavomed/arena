# Data Structures & Rendering Analysis
## Rumbo al 5° Partido — ISE Game

**Report Generated:** 2026-03-26  
**Purpose:** Complete mapping of data structures, global variables, and rendering locations for `tc()` translation calls

---

## 1. DATA SOURCES & GLOBAL VARIABLES

### 1.1 Quiz Questions (`data-quiz.js`)

**Global Variable Name:** `QUIZ_QUESTIONS`

**Structure:**
```javascript
const QUIZ_QUESTIONS = [
  {
    id: <number>,           // e.g., 1, 2, 3...
    q: <string>,            // Question text (primary translatable)
    options: <array[string]>, // 4 answer options
    correct: <number>,      // Index of correct answer (0-3)
    category: <string>,     // e.g., "Arquitectura", "Licenciamiento"
    difficulty: <string>,   // "easy", "medium", "hard"
    explanation: <string>,  // Explanation text (secondary translatable)
  },
  ...
]
```

**Example (first item):**
```javascript
{
  id: 1,
  q: "En un despliegue distribuido de ISE, ¿cuál es la función principal del nodo PAN (Primary Administration Node)?",
  options: [
    "Administración centralizada de políticas, configuración y licenciamiento",
    "Procesar todas las autenticaciones RADIUS de la red",
    "Recopilar logs y generar reportes de auditoría",
    "Distribuir contexto de seguridad vía pxGrid"
  ],
  correct: 0,
  category: "Arquitectura",
  difficulty: "easy",
  explanation: "El PAN es responsable de la administración centralizada..."
}
```

**Translatable Fields:**
- `q` — question text
- `options[i]` — answer options
- `explanation` — explanation text
- `category` — category name (metadata)

---

### 1.2 Trouble Tickets (`data-tickets.js`)

**Global Variable Name:** `TROUBLE_TICKETS`

**Structure:**
```javascript
const TROUBLE_TICKETS = [
  {
    id: <string>,           // e.g., "TKT-2026-001"
    title: <string>,        // Ticket title (primary translatable)
    severity: <string>,     // "critical", "high", "medium", "low"
    vertical: <string>,     // e.g., "🏥 Salud / NOM-024"
    domain: <string>,       // e.g., "Profiling", "Posture"
    scenario: <string>,     // Long scenario text (primary translatable)
    symptoms: <string>,     // Code/logs block (may contain Spanish comments)
    question: <string>,     // The actual question to answer (primary translatable)
    hint: <string>,         // Hint for Eagle Eye power-up (secondary translatable)
    solution: <string>,     // Reference solution (secondary translatable)
    licensingAngle: <string>, // Licensing context (secondary translatable)
    points: <number>,       // Points (e.g., 500)
  },
  ...
]
```

**Example (first item - TKT-2026-001):**
```javascript
{
  id: "TKT-2026-001",
  title: "Dispositivos biomédicos clasificados como 'Unknown' en red hospitalaria",
  severity: "critical",
  vertical: "🏥 Salud / NOM-024",
  domain: "Profiling",
  scenario: "El Grupo Hospitalario San Rafael reporta que 350+ dispositivos biomédicos...",
  symptoms: "=== ISE Profiler Log (prrt-server.log) ===\nDEBUG,Profiler-RadiusProbe...",
  question: "¿Por qué ISE no puede perfilar correctamente estos dispositivos biomédicos...",
  hint: "Los dispositivos IoMT raramente generan tráfico HTTP...",
  solution: "El problema tiene múltiples capas:\n\n1. PROBES INSUFICIENTES...",
  licensingAngle: "Profiling con enforcement requiere licencia Advantage...",
  points: 500
}
```

**Translatable Fields (Priority Order):**
- `title` — ticket title
- `scenario` — scenario description (long, contains detailed context)
- `question` — question asked to player
- `hint` — Eagle Eye hint
- `solution` — reference solution
- `licensingAngle` — licensing context
- `vertical` — vertical name (if not hardcoded icon)
- `domain` — domain/category name

**Note:** `symptoms` contains technical logs/code; may have Spanish comments but mostly structured data.

---

### 1.3 Customer Briefs (`data-briefs.js`)

**Global Variable Name:** `CUSTOMER_BRIEFS`

**Structure:**
```javascript
const CUSTOMER_BRIEFS = [
  {
    id: <number>,                    // e.g., 1, 2
    client: <string>,                // Client company name (primary translatable)
    industry: <string>,              // e.g., "Salud / Healthcare"
    logo: <string>,                  // Emoji (non-translatable)
    employees: <string>,             // e.g., "15,000"
    sites: <string>,                 // e.g., "5 hospitales + 12 clínicas..."
    endpoints: <string>,             // e.g., "45,000+"
    endpointBreakdown: <string>,     // Detailed endpoint breakdown (primary translatable)
    budget: <string>,                // e.g., "Tier 2 — Presupuesto medio-alto..."
    context: <string>,               // Long context text (primary translatable)
    painPoints: <array[string]>,     // List of pain points (primary translatable)
    constraints: <array[string]>,    // List of constraints (primary translatable)
    trickRequirement: <string>,      // Special trick requirement (primary translatable)
    licensingRequirements: {
      description: <string>,         // (primary translatable)
      expectedTier: <string>,        // e.g., "Advantage"
      endpointCount: <number>,
      features: <array[string]>,     // (secondary translatable)
      deviceAdmin: <boolean>,
      deviceAdminDevices: <number>,
      subscriptionTerm: <string>,    // e.g., "3 años"
    },
    bomFocus: <string>,              // (secondary translatable)
    goldStandardBom: {
      iseNodes: <string>,            // (secondary translatable)
      licensing: <string>,           // (secondary translatable)
      integration: <string>,         // (secondary translatable)
      commonMistakes: <array[string]>, // (secondary translatable)
    }
  },
  ...
]
```

**Example (first item - Grupo Hospitalario MedVida):**
```javascript
{
  id: 1,
  client: "Grupo Hospitalario MedVida",
  industry: "Salud / Healthcare",
  logo: "🏥",
  employees: "15,000",
  sites: "5 hospitales + 12 clínicas en Zona Metropolitana CDMX",
  endpoints: "45,000+",
  endpointBreakdown: "25,000 estaciones de trabajo, 8,000 dispositivos IoMT...",
  budget: "Tier 2 — Presupuesto medio-alto con aprobación para proyecto plurianual",
  context: "Grupo Hospitalario MedVida opera la red hospitalaria privada más grande...",
  painPoints: [
    "8,000 dispositivos IoMT sin visibilidad — no saben qué está conectado ni dónde",
    "BYOD de médicos sin control — se conectan directamente a la red de producción",
    ...
  ],
  constraints: [...],
  trickRequirement: "Las clínicas remotas tienen switches Catalyst 3750...",
  licensingRequirements: {
    description: "Se necesita Advantage para Profiling de IoMT y BYOD...",
    expectedTier: "Advantage",
    endpointCount: 45000,
    features: ["Profiling (IoMT + BYOD)", "BYOD Onboarding", ...],
    deviceAdmin: true,
    deviceAdminDevices: 200,
    subscriptionTerm: "3 años"
  },
  bomFocus: "BOM correcto debe incluir appliances para 45K endpoints...",
  goldStandardBom: {
    iseNodes: "2x SNS-3695 para PAN/MnT...",
    licensing: "L-ISE-ADV-P45K (Advantage para 45,000 endpoints...)...",
    integration: "Cisco Catalyst Center para orquestación SD-Access...",
    commonMistakes: [
      "Subdimensionar PSN — 45K endpoints requieren al menos SNS-3655...",
      ...
    ]
  }
}
```

**Translatable Fields (Priority Order):**
- `client` — company name
- `endpointBreakdown` — device breakdown
- `context` — long business context
- `painPoints[]` — pain point items
- `constraints[]` — constraint items
- `trickRequirement` — special requirement
- `licensingRequirements.description` — licensing guidance
- `licensingRequirements.features[]` — feature list
- `bomFocus` — BOM focus area
- `goldStandardBom.iseNodes` — recommended nodes
- `goldStandardBom.licensing` — recommended licensing
- `goldStandardBom.integration` — integration components
- `goldStandardBom.commonMistakes[]` — common mistakes

---

### 1.4 Curveball Scenarios (Zona Mixta) (`data-curveballs.js`)

**Global Variable Name:** `CURVEBALLS`

**Structure:**
```javascript
const CURVEBALLS = [
  {
    id: <number>,              // e.g., 1, 2
    text: <string>,            // Scenario/challenge text (primary translatable)
    context: <string>,         // Context for facilitator (secondary translatable)
    strongResponse: <string>,  // Strong/reference response (secondary translatable)
    weakResponse: <string>,    // Common weak responses (secondary translatable)
    scoring: <string>,         // Scoring description (e.g., "Weak +100 / Solid +250 / Brilliant +500")
  },
  ...
]
```

**Example (first item):**
```javascript
{
  id: 1,
  text: "El CISO del cliente acaba de leer el último reporte de Gartner donde dicen que 'NAC está muerto' y que ZTNA (Zero Trust Network Access) lo reemplaza completamente. Te mira y dice: '¿Por qué vamos a invertir millones en una tecnología que Gartner dice que ya no es relevante?'",
  context: "El facilitador presenta este escenario al inicio de la ronda. Los equipos tienen 90 segundos para responder. Esta es la objeción #1 que enfrentan los SEs en México en 2026.",
  strongResponse: "Excelente pregunta. Gartner tiene razón en que ZTNA es fundamental, pero su afirmación no es que NAC murió — es que evolucionó. ZTNA protege el acceso remoto a aplicaciones...",
  weakResponse: "Respuestas débiles: 'Gartner no sabe de lo que habla' (pierde credibilidad), 'ISE ya incluye ZTNA' (falso), o simplemente ignorar la objeción...",
  scoring: "Weak +100 / Solid +250 / Brilliant +500"
}
```

**Translatable Fields (Priority Order):**
- `text` — scenario/challenge text (main content)
- `context` — context for facilitator
- `strongResponse` — reference answer
- `weakResponse` — common mistakes/weak approaches

---

## 2. MODULE REGISTRATION & DATA ACCESS

### 2.1 Registry Structure (`modules/registry.js`)

**Global Objects:**
```javascript
const GAME_MODULES = {};          // Central registry keyed by module.id
const MODULE_MASTER_CODE = 'RUMBO2026';  // Master proctor code

function registerModule(mod) {
  GAME_MODULES[mod.id] = mod;  // Register by unique ID
}
```

**Expected `mod` object:**
```javascript
{
  id: <string>,                 // Unique module ID (e.g., "ise", "firewall", "secure-access")
  name: <string>,               // Display name
  fullName: <string>,           // Full name
  icon: <string>,               // Emoji icon
  color: <string>,              // Hex color for UI
  proctorCode: <string>,        // Code to activate this module
  description: <string>,        // Module description
  pointsName: <string>,         // Name for points (e.g., "Puntos")
  data: {
    get quiz() { ... },         // Getter that returns array of quiz questions
    get tickets() { ... },      // Getter that returns array of tickets
    get briefs() { ... },       // Getter that returns array of briefs
    get curveballs() { ... }    // Getter that returns array of curveballs
  },
  bomRubric: [...],             // BOM evaluation rubric
  categories: {...}             // Category colors for quiz
}
```

---

### 2.2 ISE Module (`modules/ise.js`)

**Registration Pattern:**
```javascript
registerModule({
  id: 'ise',
  name: 'Cisco ISE',
  fullName: 'Identity Services Engine',
  icon: '🛡️',
  color: '#049FD9',
  proctorCode: 'ISE2026',
  description: 'Domina ISE: arquitectura, licenciamiento, troubleshooting...',
  pointsName: 'Puntos',
  data: {
    get quiz() { return typeof QUIZ_QUESTIONS !== 'undefined' ? QUIZ_QUESTIONS : []; },
    get tickets() { return typeof TROUBLE_TICKETS !== 'undefined' ? TROUBLE_TICKETS : []; },
    get briefs() { return typeof CUSTOMER_BRIEFS !== 'undefined' ? CUSTOMER_BRIEFS : []; },
    get curveballs() { return typeof CURVEBALLS !== 'undefined' ? CURVEBALLS : []; }
  },
  bomRubric: [
    { category: 'ISE Node Sizing', points: 25, check: '...' },
    { category: 'Alta Disponibilidad', points: 20, check: '...' },
    { category: 'Licenciamiento', points: 25, check: '...' },
    { category: 'Integracion Ecosistema', points: 15, check: '...' },
    { category: 'Migracion / Fases', points: 15, check: '...' }
  ],
  categories: {
    'Arquitectura': '#049FD9',
    'Licenciamiento': '#FFD700',
    'Política e Integración': '#006847',
    'Competencia': '#CE1126',
    'Mito vs Realidad': '#FF6600',
    'ISE 3.x': '#9B59B6',
    'Troubleshooting': '#E74C3C'
  }
});
```

**Key Pattern:** ISE module references global `QUIZ_QUESTIONS`, `TROUBLE_TICKETS`, `CUSTOMER_BRIEFS`, `CURVEBALLS` variables via getters (defensive check with `typeof`).

**Data Dependency:** 
- Loads from `data-quiz.js`, `data-tickets.js`, `data-briefs.js`, `data-curveballs.js`
- Files must be included in HTML **before** `modules/ise.js` is loaded

---

### 2.3 Firewall Module (`modules/firewall.js`)

**Registration Pattern:** Inline data (NOT referencing globals)

```javascript
const FW_QUIZ_QUESTIONS = [/* questions */];
const FW_TROUBLE_TICKETS = [/* tickets */];
const FW_CUSTOMER_BRIEFS = [/* briefs */];
const FW_CURVEBALLS = [/* scenarios */];

registerModule({
  id: 'firewall',
  name: 'Cisco Secure Firewall',
  // ... other fields ...
  data: {
    get quiz() { return FW_QUIZ_QUESTIONS; },
    get tickets() { return FW_TROUBLE_TICKETS; },
    get briefs() { return FW_CUSTOMER_BRIEFS; },
    get curveballs() { return FW_CURVEBALLS; }
  }
});
```

**Structure Notes:**
- First quiz question (fw-q1): About FMC function
- First ticket (fw-q1 in ticket): Firewall clustering
- First brief (fw-brief-01): Specific to firewall architecture
- Curveballs: Same structure as ISE (text, context, strongResponse, weakResponse)

---

### 2.4 Secure Access Module (`modules/secure-access.js`)

**Registration Pattern:** Inline data (NOT referencing globals)

```javascript
const SA_QUIZ_QUESTIONS = [/* questions */];
const SA_TROUBLE_TICKETS = [/* tickets */];
const SA_CUSTOMER_BRIEFS = [/* briefs */];
const SA_CURVEBALLS = [/* scenarios */];

registerModule({
  id: 'secure-access',
  name: 'Cisco Secure Access',
  // ... other fields ...
  data: {
    get quiz() { return SA_QUIZ_QUESTIONS; },
    get tickets() { return SA_TROUBLE_TICKETS; },
    get briefs() { return SA_CUSTOMER_BRIEFS; },
    get curveballs() { return SA_CURVEBALLS; }
  }
});
```

---

## 3. RENDERING LOCATIONS & TEXT DISPLAY

### 3.1 Quiz Questions Rendering (`app-part1.js`, lines 1183-1211)

**Question Text (`q`):**
```javascript
// Line 1184
React.createElement('h3', null, current.q)
```

**Options (Multiple Display):**
```javascript
// Lines 1192-1207
current.options.map(function(opt, i) {
  return React.createElement('button', {
    key: i, className: cls,
    onClick: function() { handleAnswer(i); },
    disabled: showResult
  }, React.createElement('span', { className: 'option-letter' }, String.fromCharCode(65 + i)), opt, ...);
})
```

**Explanation (`explanation`):**
```javascript
// Line 1211
React.createElement('p', null, current.explanation)
```

**FlagButton Pass (for flagging content):**
```javascript
// Lines 1185-1189
React.createElement(FlagButton, {
  user: user, contentType: 'quiz', contentId: current.id,
  module: currentModule.id,
  contentSnapshot: { id: current.id, q: current.q, category: current.category, difficulty: current.difficulty, correct: current.correct, options: current.options, explanation: current.explanation }
})
```

**Summary:**
- **Display locations:** `<h3>` for question, buttons for options, `<p>` for explanation
- **Fields accessed:** `current.q`, `current.options[i]`, `current.explanation`, `current.category`, `current.difficulty`

---

### 3.2 Ticket Rendering (`app-part2.js`, lines 201-310)

**Ticket ID & Metadata (header):**
```javascript
// Lines 203-206
React.createElement('span', { className: 'ticket-id' }, ticket.id),
React.createElement('span', { className: 'ticket-sev' }, ticket.severity.toUpperCase()),
React.createElement('span', { className: 'ticket-vertical' }, ticket.vertical),
React.createElement('span', { className: 'ticket-domain' }, ticket.domain),
```

**Title (`title`):**
```javascript
// Line 213
React.createElement('h3', { className: 'ticket-title' }, ticket.title)
```

**Scenario (`scenario`):**
```javascript
// Lines 214-217
React.createElement('div', { className: 'ticket-scenario' },
  React.createElement('h4', null, '📋 Escenario'),
  ticket.scenario.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
)
```

**Symptoms (`symptoms`):**
```javascript
// Lines 218-221
React.createElement('div', { className: 'ticket-symptoms' },
  React.createElement('h4', null, '🖥️ Evidencia Tecnica'),
  React.createElement('pre', { className: 'code-block' }, ticket.symptoms)
)
```

**Hint (`hint`) — shown only when `showHint` is true:**
```javascript
// Lines 222-225
showHint && React.createElement('div', { className: 'ticket-hint' },
  React.createElement('h4', null, '🔍 Pista (Eagle Eye)'),
  React.createElement('p', null, ticket.hint)
)
```

**Question (`question`):**
```javascript
// Lines 226-229
React.createElement('div', { className: 'ticket-question' },
  React.createElement('h4', null, '❓ Pregunta'),
  React.createElement('p', null, ticket.question)
)
```

**Solution (`solution`) — shown only when `showSolution` is true:**
```javascript
// Lines 302-309
showSolution && React.createElement('div', { className: 'ticket-solution' },
  React.createElement('h4', null, '✅ Solucion de Referencia'),
  ticket.solution.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); }),
  ticket.licensingAngle && React.createElement('div', { className: 'licensing-callout' },
    React.createElement('h5', null, '💳 Angulo de Licenciamiento'),
    React.createElement('p', null, ticket.licensingAngle)
  )
)
```

**FlagButton Pass:**
```javascript
// Lines 207-211
React.createElement(FlagButton, {
  user: user, contentType: 'ticket', contentId: ticket.id,
  module: currentModule.id,
  contentSnapshot: { id: ticket.id, title: ticket.title, severity: ticket.severity, question: ticket.question, hint: ticket.hint }
})
```

**AI Grading Feedback (dynamic):**
```javascript
// Lines 278-301
gradingResult[ticket.id].feedback // rendered as text
gradingResult[ticket.id].strengths[] // rendered as list
gradingResult[ticket.id].missed[] // rendered as list
```

**Summary:**
- **Primary display fields:** `ticket.title`, `ticket.scenario`, `ticket.question`
- **Secondary display fields:** `ticket.hint`, `ticket.solution`, `ticket.licensingAngle`
- **Metadata fields:** `ticket.id`, `ticket.severity`, `ticket.vertical`, `ticket.domain`
- **Technical field:** `ticket.symptoms` (code block, mostly non-translatable)

---

### 3.3 Customer Briefs Rendering (`app-part2.js`, lines 573-673)

**Client Name & Industry (header):**
```javascript
// Lines 577-579
React.createElement('h3', null, displayBrief.client),
React.createElement('span', { className: 'brief-industry' }, displayBrief.industry)
```

**Statistics:**
```javascript
// Lines 582-585
React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.employees), React.createElement('span', null, 'Empleados')),
React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.sites), React.createElement('span', null, 'Sitios')),
React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.endpoints), React.createElement('span', null, 'Endpoints')),
React.createElement('div', { className: 'bstat' }, React.createElement('strong', null, displayBrief.budget), React.createElement('span', null, 'Presupuesto'))
```

**Context (`context`):**
```javascript
// Lines 587-590
React.createElement('div', { className: 'brief-context' },
  React.createElement('h4', null, '📖 Contexto del Cliente'),
  displayBrief.context.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
)
```

**Pain Points (`painPoints`):**
```javascript
// Lines 591-594
React.createElement('div', { className: 'brief-section' },
  React.createElement('h4', null, '🔴 Pain Points'),
  React.createElement('ul', null, displayBrief.painPoints.map(function(p, i) { return React.createElement('li', { key: i }, p); }))
)
```

**Constraints (`constraints`):**
```javascript
// Lines 595-598
React.createElement('div', { className: 'brief-section' },
  React.createElement('h4', null, '⚠️ Restricciones'),
  React.createElement('ul', null, displayBrief.constraints.map(function(c, i) { return React.createElement('li', { key: i }, c); }))
)
```

**Trick Requirement (`trickRequirement`):**
```javascript
// Lines 599-602
React.createElement('div', { className: 'brief-trick' },
  React.createElement('h4', null, '🎯 Requerimiento Especial'),
  React.createElement('p', null, displayBrief.trickRequirement)
)
```

**Licensing Requirements (`licensingRequirements`):**
```javascript
// Lines 603-612
displayBrief.licensingRequirements && React.createElement('div', { className: 'brief-licensing' },
  React.createElement('h4', null, '💳 Guia de Licenciamiento'),
  React.createElement('p', null, displayBrief.licensingRequirements.description),
  React.createElement('div', { className: 'lic-details' },
    React.createElement('span', null, 'Tier esperado: ', React.createElement('strong', null, displayBrief.licensingRequirements.expectedTier)),
    React.createElement('span', null, 'Endpoints: ', React.createElement('strong', null, displayBrief.licensingRequirements.endpointCount.toLocaleString())),
    displayBrief.licensingRequirements.deviceAdmin !== undefined && React.createElement('span', null, 'Device Admin: ', React.createElement('strong', null, displayBrief.licensingRequirements.deviceAdmin ? 'Si (' + displayBrief.licensingRequirements.deviceAdminDevices + ' dispositivos)' : 'No')),
    React.createElement('span', null, 'Termino: ', React.createElement('strong', null, displayBrief.licensingRequirements.subscriptionTerm))
  )
)
```

**Gold Standard BOM (proctor only, lines 661-672):**
```javascript
displayBrief.goldStandardBom && React.createElement('div', { className: 'gold-standard' },
  // Toggle button
  React.createElement('div', null, React.createElement('h5', null, '🖥️ Nodos/Appliances'), React.createElement('p', null, displayBrief.goldStandardBom.iseNodes)),
  React.createElement('div', null, React.createElement('h5', null, '💳 Licenciamiento'), React.createElement('p', null, displayBrief.goldStandardBom.licensing)),
  React.createElement('div', null, React.createElement('h5', null, '🔗 Integracion'), React.createElement('p', null, displayBrief.goldStandardBom.integration)),
  React.createElement('div', null, React.createElement('h5', null, '⚠️ Errores Comunes'), React.createElement('ul', null, displayBrief.goldStandardBom.commonMistakes.map(function(m, i) { return React.createElement('li', { key: i }, m); })))
)
```

**Summary:**
- **Primary display:** `client`, `context`, `painPoints`, `constraints`, `trickRequirement`
- **Secondary display:** `licensingRequirements.description`, `goldStandardBom.*`
- **Metadata:** `industry`, `employees`, `sites`, `endpoints`, `budget`

---

### 3.4 Curveball Scenarios Rendering (`app-part2.js`, lines 709-754)

**Scenario Text (`text`):**
```javascript
// Line 720
React.createElement('p', { className: 'cb-text' }, cb.text)
```

**Context (facilitator info):**
```javascript
// Line 723
React.createElement('small', null, '📋 Contexto para facilitador: ' + cb.context)
```

**Strong Response (reference answer):**
```javascript
// Lines 741-745
showStrong && React.createElement('div', { className: 'cb-response strong-resp' },
  cb.strongResponse.split('\n').map(function(p, i) { return React.createElement('p', { key: i }, p); })
)
```

**Weak Response (errors to avoid):**
```javascript
// Lines 746-750
showWeak && React.createElement('div', { className: 'cb-response weak-resp' },
  React.createElement('p', null, cb.weakResponse)
)
```

**Summary:**
- **Display fields:** `cb.text`, `cb.context`, `cb.strongResponse`, `cb.weakResponse`
- **Visibility:** `text` always shown; `context` in small font; responses toggle-able
- **No FlagButton** for curveballs (not flaggable)

---

## 4. SUMMARY TABLE: FIELDS REQUIRING `tc()` CALLS

### Priority 1: Primary Content (Must Translate)

| Content Type | Field | Location | React Line | Display Element |
|---|---|---|---|---|
| **Quiz** | `q` | app-part1.js | 1184 | `<h3>` |
| **Quiz** | `options[i]` | app-part1.js | 1205 | `<button>` text |
| **Quiz** | `explanation` | app-part1.js | 1211 | `<p>` |
| **Ticket** | `title` | app-part2.js | 213 | `<h3>` |
| **Ticket** | `scenario` | app-part2.js | 216 | `<p>` (split by `\n`) |
| **Ticket** | `question` | app-part2.js | 228 | `<p>` |
| **Brief** | `client` | app-part2.js | 577 | `<h3>` |
| **Brief** | `context` | app-part2.js | 589 | `<p>` (split by `\n`) |
| **Brief** | `painPoints[i]` | app-part2.js | 593 | `<li>` |
| **Brief** | `constraints[i]` | app-part2.js | 597 | `<li>` |
| **Brief** | `trickRequirement` | app-part2.js | 601 | `<p>` |
| **Brief** | `licensingRequirements.description` | app-part2.js | 605 | `<p>` |
| **Curveball** | `text` | app-part2.js | 720 | `<p>` |
| **Curveball** | `strongResponse` | app-part2.js | 744 | `<p>` (split by `\n`) |
| **Curveball** | `weakResponse` | app-part2.js | 749 | `<p>` |

### Priority 2: Secondary Content (Should Translate)

| Content Type | Field | Location | React Line | Display Element |
|---|---|---|---|---|
| **Quiz** | `category` | app-part1.js | 1179 | `<span>` (badge) |
| **Ticket** | `hint` | app-part2.js | 224 | `<p>` (conditional) |
| **Ticket** | `solution` | app-part2.js | 304 | `<p>` (split by `\n`, conditional) |
| **Ticket** | `licensingAngle` | app-part2.js | 307 | `<p>` (conditional) |
| **Ticket** | `vertical` | app-part2.js | 205 | `<span>` (header) |
| **Ticket** | `domain` | app-part2.js | 206 | `<span>` (header) |
| **Brief** | `licensingRequirements.features[i]` | app-part2.js | (not shown) | List (in data) |
| **Brief** | `bomFocus` | app-part2.js | (not rendered) | Metadata only |
| **Brief** | `goldStandardBom.iseNodes` | app-part2.js | 667 | `<p>` (proctor-only) |
| **Brief** | `goldStandardBom.licensing` | app-part2.js | 668 | `<p>` (proctor-only) |
| **Brief** | `goldStandardBom.integration` | app-part2.js | 669 | `<p>` (proctor-only) |
| **Brief** | `goldStandardBom.commonMistakes[i]` | app-part2.js | 670 | `<li>` (proctor-only) |
| **Curveball** | `context` | app-part2.js | 723 | `<small>` |

### NOT Translatable

| Content Type | Field | Reason |
|---|---|---|
| **Any** | `id` | Technical identifier |
| **Any** | Emoji fields (e.g., `logo`, `icon`) | Non-linguistic |
| **Quiz** | `correct` | Index number |
| **Quiz** | `difficulty` | System value |
| **Ticket** | `severity` | System value (critical/high/medium) |
| **Ticket** | `symptoms` | Technical logs/code (mostly) |
| **Ticket** | `points` | Number |
| **Brief** | `employees`, `sites`, `endpoints` | Numeric/structural |
| **Brief** | `budget`, `subscriptionTerm` | Values (not labels) |
| **Brief** | `endpointCount`, `deviceAdminDevices` | Numbers |
| **Brief** | `deviceAdmin` | Boolean |
| **Curveball** | `id` | Technical identifier |
| **Curveball** | `scoring` | System text |

---

## 5. IMPLEMENTATION NOTES FOR `tc()` INTEGRATION

### 5.1 Where to Add `tc()` Calls

**In data files (`data-*.js`):**
- Add `tc()` wrapper to every translatable string field
- Fields will be tagged with `contentType: "quiz|ticket|brief|curveball"` at call site

**Example (data-quiz.js):**
```javascript
const QUIZ_QUESTIONS = [
  {
    id: 1,
    q: tc("En un despliegue distribuido de ISE, ¿cuál es la función principal del nodo PAN?", "quiz"),
    options: [
      tc("Administración centralizada...", "quiz"),
      tc("Procesar todas las autenticaciones RADIUS...", "quiz"),
      ...
    ],
    correct: 0,
    category: tc("Arquitectura", "quiz"),
    difficulty: "easy",
    explanation: tc("El PAN es responsable de la administración centralizada...", "quiz")
  },
  ...
];
```

### 5.2 Module Data Access

ISE module uses **getters** (defensive):
```javascript
get quiz() { return typeof QUIZ_QUESTIONS !== 'undefined' ? QUIZ_QUESTIONS : []; }
```

This means `tc()` must be called **at definition time** in the data files, not at access time. The getters just return the already-wrapped strings.

### 5.3 Firewall & Secure Access

These modules define data **inline**. Follow same pattern:
```javascript
const FW_QUIZ_QUESTIONS = [
  {
    id: 'fw-q1',
    q: tc("En Cisco Secure Firewall, ¿cuál es la función principal...", "quiz"),
    ...
  }
];
```

---

## 6. FILE STRUCTURE DIAGRAM

```
ise-rumbo-5to-partido/
├── data-quiz.js              ← QUIZ_QUESTIONS (ISE module uses)
├── data-tickets.js           ← TROUBLE_TICKETS (ISE module uses)
├── data-briefs.js            ← CUSTOMER_BRIEFS (ISE module uses)
├── data-curveballs.js        ← CURVEBALLS (ISE module uses)
│
├── modules/
│   ├── registry.js           ← registerModule() function, GAME_MODULES object
│   ├── ise.js                ← registerModule() call for ISE (refs global variables)
│   ├── firewall.js           ← registerModule() call for Firewall (inline FW_*)
│   └── secure-access.js      ← registerModule() call for SA (inline SA_*)
│
├── app-part1.js              ← Quiz rendering (QuizPhase component)
└── app-part2.js              ← Ticket, Brief, Curveball rendering
```

---

## 7. HTML LOAD ORDER (Important for ISE Module)

```html
<!-- Data files MUST load BEFORE module files -->
<script src="data-quiz.js"></script>
<script src="data-tickets.js"></script>
<script src="data-briefs.js"></script>
<script src="data-curveballs.js"></script>

<!-- Then modules -->
<script src="modules/registry.js"></script>
<script src="modules/ise.js"></script>
<script src="modules/firewall.js"></script>
<script src="modules/secure-access.js"></script>

<!-- Then app -->
<script src="app-part1.js"></script>
<script src="app-part2.js"></script>
```

This ensures global variables exist when getters are called.

---

## APPENDIX: Quick Reference for `tc()` Integration

### Fields to Wrap (ISE Module)

**data-quiz.js:**
- `q`, `options[i]`, `explanation`, `category`

**data-tickets.js:**
- `title`, `scenario`, `question`, `hint`, `solution`, `licensingAngle`, `domain`, `vertical`

**data-briefs.js:**
- `client`, `context`, `painPoints[i]`, `constraints[i]`, `trickRequirement`, `endpointBreakdown`
- `licensingRequirements.description`, `licensingRequirements.features[i]`
- `bomFocus`, `goldStandardBom.iseNodes`, `goldStandardBom.licensing`, `goldStandardBom.integration`, `goldStandardBom.commonMistakes[i]`

**data-curveballs.js:**
- `text`, `context`, `strongResponse`, `weakResponse`

---

**End of Report**
