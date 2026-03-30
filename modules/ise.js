// ============================================================
// MODULE: Cisco ISE (Identity Services Engine)
// ============================================================
// Data comes from data-quiz.js, data-tickets.js, data-briefs.js, data-curveballs.js (Zona Mixta scenarios)
// Those files define: QUIZ_QUESTIONS, TROUBLE_TICKETS, CUSTOMER_BRIEFS, CURVEBALLS

registerModule({
  id: 'ise',
  name: 'Cisco ISE',
  fullName: 'Identity Services Engine',
  icon: '🛡️',
  color: '#049FD9',
  proctorCode: 'ISE2026',
  get description() { return tc('Domina ISE: arquitectura, licenciamiento, troubleshooting, diseno de soluciones y manejo de objeciones competitivas.', 'ui'); },
  get pointsName() { return tc('Puntos', 'ui'); },
  data: {
    get quiz() { return typeof QUIZ_QUESTIONS !== 'undefined' ? QUIZ_QUESTIONS : []; },
    get tickets() { return typeof TROUBLE_TICKETS !== 'undefined' ? TROUBLE_TICKETS : []; },
    get briefs() { return typeof CUSTOMER_BRIEFS !== 'undefined' ? CUSTOMER_BRIEFS : []; },
    get curveballs() { return typeof CURVEBALLS !== 'undefined' ? CURVEBALLS : []; }
  },
  get bomRubric() { return [
    { category: tc('ISE Node Sizing', 'ui'), points: 25, check: tc('SKUs correctos de appliance/VM, cantidad corresponde a endpoints y sitios', 'ui') },
    { category: tc('Alta Disponibilidad', 'ui'), points: 20, check: tc('PAN/MnT redundantes, PSN pairs o Node Groups por sitio', 'ui') },
    { category: tc('Licenciamiento', 'ui'), points: 25, check: tc('Tier correcto (Ess/Adv/Pre), endpoint count, Device Admin si aplica, termino', 'ui') },
    { category: tc('Integracion Ecosistema', 'ui'), points: 15, check: tc('Catalyst Center, Secure Client, pxGrid partners incluidos', 'ui') },
    { category: tc('Migracion / Fases', 'ui'), points: 15, check: tc('Rollout por fases, migracion de competidor si aplica', 'ui') }
  ]; },
  get categories() { return {
    [tc('Arquitectura', 'ui')]: '#049FD9', [tc('Licenciamiento', 'ui')]: '#FFD700', [tc('Política e Integración', 'ui')]: '#006847',
    [tc('Competencia', 'ui')]: '#CE1126', [tc('Mito vs Realidad', 'ui')]: '#FF6600', [tc('ISE 3.x', 'ui')]: '#9B59B6', [tc('Troubleshooting', 'ui')]: '#E74C3C'
  }; }
});
