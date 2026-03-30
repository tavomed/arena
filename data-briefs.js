function getCUSTOMER_BRIEFS() { return [
  {
    id: 1,
    client: tc("Grupo Hospitalario MedVida", "brief"),
    industry: tc("Salud / Healthcare", "brief"),
    logo: "🏥",
    employees: "15,000",
    sites: tc("5 hospitales + 12 clínicas en Zona Metropolitana CDMX", "brief"),
    endpoints: "45,000+",
    endpointBreakdown: tc("25,000 estaciones de trabajo, 8,000 dispositivos IoMT (monitores, bombas de infusión, ventiladores), 5,000 dispositivos BYOD médicos, 4,000 impresoras/IP phones, 3,000 dispositivos de infraestructura", "brief"),
    budget: tc("Tier 2 — Presupuesto medio-alto con aprobación para proyecto plurianual", "brief"),
    context: tc("Grupo Hospitalario MedVida opera la red hospitalaria privada más grande de la CDMX. Actualmente usan autenticación básica por MAC en switches Catalyst 9300 en los hospitales principales, pero las 12 clínicas aún tienen switches Catalyst 3750 end-of-life sin capacidad de 802.1X.\n\nEl CISO fue contratado hace 6 meses y su mandato es lograr certificación NOM-024 (protección de datos de salud) y mejorar la postura de seguridad después de un incidente donde un dispositivo IoT comprometido permitió acceso lateral a la red de historiales médicos.\n\nLos médicos de guardia traen sus propios dispositivos (laptops, tablets, smartphones) y exigen acceso inmediato a sistemas de imagenología (PACS) y expediente clínico electrónico. Cualquier interrupción en la red de dispositivos biomédicos es inaceptable — hay vidas en juego.\n\nEl departamento de TI tiene 5 ingenieros de red y ningún especialista en seguridad dedicado. Buscan una solución que sea operable por su equipo actual.", "brief"),
    painPoints: [
      tc("8,000 dispositivos IoMT sin visibilidad — no saben qué está conectado ni dónde", "brief"),
      tc("BYOD de médicos sin control — se conectan directamente a la red de producción", "brief"),
      tc("Switches 3750 EOL en clínicas no soportan 802.1X ni funciones avanzadas", "brief"),
      tc("Cero segmentación — dispositivos biomédicos, TI corporativa y BYOD en la misma VLAN", "brief"),
      tc("Incumplimiento NOM-024 — auditoría en 8 meses", "brief")
    ],
    constraints: [
      tc("Cero downtime en la red de dispositivos biomédicos — tolerancia: 0 segundos", "brief"),
      tc("Equipo de TI sin experiencia en ISE — necesitan capacitación y servicios profesionales", "brief"),
      tc("Las 12 clínicas con 3750 EOL requieren refresh de infraestructura parcial", "brief"),
      tc("Presupuesto aprobado para 3 años pero buscan ROI visible en los primeros 6 meses", "brief")
    ],
    trickRequirement: tc("Las clínicas remotas tienen switches Catalyst 3750 que NO soportan TrustSec ni profiling avanzado. El diseño debe contemplar una estrategia de coexistencia: ISE con funcionalidad completa en hospitales principales y funcionalidad reducida (MAB + VLAN assignment) en clínicas hasta que se haga refresh de switches.", "brief"),
    licensingRequirements: {
      description: tc("Se necesita Advantage para Profiling de IoMT y BYOD, más TrustSec para segmentación IT/OT. Device Admin para gestión de los 200+ switches/routers. Se recomienda evaluar Premier para posture en BYOD de médicos.", "brief"),
      expectedTier: "Advantage",
      endpointCount: 45000,
      features: [tc("Profiling (IoMT + BYOD)", "brief"), tc("BYOD Onboarding", "brief"), tc("Guest Access (pacientes/visitantes)", "brief"), tc("TrustSec/SGT (segmentación)", "brief"), tc("pxGrid (integración SIEM)", "brief")],
      deviceAdmin: true,
      deviceAdminDevices: 200,
      subscriptionTerm: "3 años"
    },
    bomFocus: tc("BOM correcto debe incluir appliances para 45K endpoints, HA completa, licencias Advantage para todos los endpoints, Device Admin para PSN con TACACS+, y considerar VM licenses para clínicas remotas.", "brief"),
    goldStandardBom: {
      iseNodes: tc("2x SNS-3695 para PAN/MnT (uno por DC para HA), 6x SNS-3655 como PSN (2 por hospital grande en Node Group, 2 para clínicas agrupadas). Alternativamente, 2x SNS-3795 + 4x SNS-3755 para plataforma nueva gen.", "brief"),
      licensing: tc("L-ISE-ADV-P45K (Advantage para 45,000 endpoints, suscripción 3 años), 6x L-ISE-TACACS-ND= (Device Admin por cada PSN con TACACS+), 2x R-ISE-VMC-K9= si se usan VMs adicionales para clínicas.", "brief"),
      integration: tc("Cisco Catalyst Center para orquestación SD-Access en hospitales principales, Cisco Secure Client para BYOD onboarding, integración pxGrid con SIEM para compliance NOM-024, AI Endpoint Analytics para profiling IoMT avanzado.", "brief"),
      commonMistakes: [
        tc("Subdimensionar PSN — 45K endpoints requieren al menos SNS-3655 (50K cap), no SNS-3615 (10K cap)", "brief"),
        tc("Olvidar HA del PAN — un solo PAN sin standby es single point of failure", "brief"),
        tc("Poner Essentials cuando necesitan Profiling (requiere Advantage)", "brief"),
        tc("No incluir Device Admin licenses para TACACS+", "brief"),
        tc("Ignorar las clínicas con 3750 — necesitan plan de coexistencia o refresh", "brief")
      ]
    }
  },
  {
    id: 2,
    client: tc("FinTech Capital MX", "brief"),
    industry: tc("Servicios Financieros / Fintech", "brief"),
    logo: "🏦",
    employees: "8,500",
    sites: tc("HQ CDMX + 15 sucursales + empresa adquirida (3 oficinas)", "brief"),
    endpoints: "28,000",
    endpointBreakdown: tc("20,000 estaciones corporativas, 3,000 endpoints empresa adquirida (Aruba ClearPass), 2,000 ATMs/kioscos, 1,500 dispositivos móviles corporativos, 1,500 impresoras/phones", "brief"),
    budget: tc("Tier 1 — Alto presupuesto, regulación PCI-DSS exige inversión", "brief"),
    context: tc("FinTech Capital MX es una fintech líder en pagos digitales que acaba de adquirir una empresa de procesamiento de tarjetas que opera con Aruba ClearPass (3,000 endpoints en 3 oficinas). La integración post-M&A tiene deadline de 12 meses.\n\nLa empresa adquirida usa ClearPass para 802.1X, profiling y guest access. Su equipo de TI conoce ClearPass pero no ISE. El CTO de FinTech Capital quiere consolidar en una sola plataforma NAC y eliminar ClearPass.\n\nPCI-DSS v4.0 requiere segmentación estricta del Cardholder Data Environment (CDE), verificación continua de posture (antivirus, parches), y logging de todos los accesos. La auditoría PCI es en 10 meses.\n\nEl CFO está presionando porque ClearPass tiene renovación de licencia en 6 meses y quiere evitar pagar doble. También pregunta si pueden desplegar ISE en AWS para reducir infraestructura on-prem.", "brief"),
    painPoints: [
      tc("Dos plataformas NAC (ISE + ClearPass) — complejidad operativa y doble costo", "brief"),
      tc("PCI-DSS v4.0 requiere posture verification continua que ClearPass no tiene configurada", "brief"),
      tc("ATMs y kioscos de pago necesitan segmentación estricta del CDE", "brief"),
      tc("Empresa adquirida tiene switches Aruba/HP — ISE debe funcionar multi-vendor", "brief"),
      tc("El equipo de la empresa adquirida no conoce ISE — necesitan plan de transición", "brief")
    ],
    constraints: [
      tc("Migración de ClearPass debe completarse antes de renovación en 6 meses", "brief"),
      tc("Cero impacto en procesamiento de transacciones durante la migración", "brief"),
      tc("PCI-DSS v4.0 audit en 10 meses — posture y segmentación deben estar operativas", "brief"),
      tc("CFO quiere evaluar ISE en AWS para la empresa adquirida (reducir hardware)", "brief")
    ],
    trickRequirement: tc("La empresa adquirida tiene infraestructura 100% Aruba (switches + APs + ClearPass). El diseño debe incluir un plan de coexistencia ISE-ClearPass durante la transición, migración de políticas, y demostrar que ISE funciona con switches Aruba via RADIUS estándar (sin TrustSec). También evaluar ISE on AWS para los 3 sitios de la empresa adquirida.", "brief"),
    licensingRequirements: {
      description: tc("Se necesita Premier para Posture (PCI-DSS v4.0 compliance) y MDM/EMM integration. Device Admin para switches y routers. Considerar ISE VM en AWS para sitios de empresa adquirida.", "brief"),
      expectedTier: "Premier",
      endpointCount: 28000,
      features: [tc("Posture Assessment (PCI-DSS)", "brief"), tc("MDM/EMM Compliance", "brief"), tc("Profiling", "brief"), tc("BYOD", "brief"), tc("TrustSec/SGT (CDE segmentation)", "brief"), tc("pxGrid", "brief"), tc("Guest Access", "brief")],
      deviceAdmin: true,
      deviceAdminDevices: 300,
      subscriptionTerm: "3 años"
    },
    bomFocus: tc("BOM debe reflejar Premier para Posture/PCI compliance, plan de migración desde ClearPass, VM licenses para posible despliegue AWS, y cobertura multi-vendor.", "brief"),
    goldStandardBom: {
      iseNodes: tc("2x SNS-3695 para PAN/MnT (HA en HQ CDMX), 4x SNS-3655 como PSN (2 en HQ, 2 distribuidos en sucursales principales). 2x ISE VM en AWS (R-ISE-VMC-K9=) para sitios de empresa adquirida durante transición.", "brief"),
      licensing: tc("L-ISE-PRM-P28K (Premier para 28,000 endpoints, suscripción 3 años), 6x L-ISE-TACACS-ND= (Device Admin), 2x R-ISE-VMC-K9= (VMs AWS), Cisco Secure Client Premier licenses para posture agent.", "brief"),
      integration: tc("Catalyst Center para orquestación en sitios Cisco, pxGrid con Splunk/SIEM para PCI-DSS logging, Cisco Secure Client para posture assessment, Duo integration para MFA en acceso al CDE, plan de migración ClearPass-to-ISE en fases.", "brief"),
      commonMistakes: [
        tc("Poner Advantage en vez de Premier — Posture requiere Premier y PCI-DSS lo exige", "brief"),
        tc("Olvidar VM licenses para ISE on AWS", "brief"),
        tc("No incluir plan de coexistencia ClearPass durante migración", "brief"),
        tc("Asumir TrustSec en switches Aruba — solo funciona RADIUS estándar con VLANs/DACLs", "brief"),
        tc("No dimensionar para los 28K endpoints post-M&A (solo contar los 25K originales)", "brief")
      ]
    }
  },
  {
    id: 3,
    client: tc("Universidad Autónoma del Norte", "brief"),
    industry: tc("Educación Superior", "brief"),
    logo: "🎓",
    employees: "4,500 (académicos + administrativos)",
    sites: tc("3 campus + centro de datos centralizado", "brief"),
    endpoints: "60,000+",
    endpointBreakdown: tc("45,000 dispositivos BYOD estudiantiles, 5,000 estaciones de laboratorio, 4,500 laptops de profesores/admin, 3,000 dispositivos IoT (cámaras, sensores, access control), 2,500 impresoras/phones", "brief"),
    budget: tc("Tier 3 — Presupuesto limitado, institución pública con proceso de licitación", "brief"),
    context: tc("La Universidad Autónoma del Norte tiene 35,000 estudiantes en 3 campus con una red que fue diseñada hace 10 años. Actualmente no hay autenticación de red: cualquiera que conecte un cable o conozca el password del WiFi tiene acceso completo.\n\nEl rector aprobó un proyecto de 'Campus Seguro' después de que un estudiante montó un rogue AP y capturó credenciales de 500 usuarios. El presupuesto es limitado (institución pública) y debe pasar por proceso de licitación.\n\nLa red es multi-vendor: Campus Norte tiene Cisco Catalyst, Campus Sur tiene switches HP/Aruba legacy, y Campus Centro tiene una mezcla de Juniper y Cisco. No pueden hacer refresh de toda la infraestructura.\n\nEl principal desafío es BYOD masivo: 45,000 estudiantes con smartphones, laptops y tablets que cambian cada semestre. Necesitan self-service onboarding que sea simple o los estudiantes colapsarán la mesa de ayuda.", "brief"),
    painPoints: [
      tc("60,000+ endpoints sin ninguna autenticación — red completamente abierta", "brief"),
      tc("BYOD masivo estudiantil — 45K dispositivos que rotan cada semestre", "brief"),
      tc("Infraestructura multi-vendor — Cisco, HP/Aruba, Juniper mezclados", "brief"),
      tc("Presupuesto muy limitado — necesitan maximizar cada peso", "brief"),
      tc("Help desk de 3 personas — el onboarding debe ser self-service o colapsa", "brief")
    ],
    constraints: [
      tc("Presupuesto de institución pública — proceso de licitación obligatorio", "brief"),
      tc("No hay presupuesto para refresh de switches en Campus Sur (HP) ni Centro (Juniper)", "brief"),
      tc("Solo 3 personas en help desk para 35,000 estudiantes", "brief"),
      tc("Implementación debe ser por fases sin interrumpir ciclo escolar", "brief")
    ],
    trickRequirement: tc("Con 60K endpoints y presupuesto limitado, el equipo debe proponer un approach por fases: Fase 1 con Essentials (AAA básico + Guest + WiFi onboarding) para el primer año, y Fase 2 upgrade a Advantage (Profiling + BYOD self-service + TrustSec) cuando se apruebe presupuesto adicional. Deben demostrar que Essentials es funcional standalone y que el upgrade a Advantage es seamless.", "brief"),
    licensingRequirements: {
      description: tc("Approach por fases para maximizar presupuesto: Fase 1 Essentials (Year 1), Fase 2 Advantage (Year 2+). Device Admin separado para switches gestionados.", "brief"),
      expectedTier: "Phased: Essentials → Advantage",
      endpointCount: 60000,
      features: [tc("Fase 1: RADIUS AAA, 802.1X, MAB, Guest Access, WiFi onboarding básico", "brief"), tc("Fase 2: Profiling, BYOD self-service, TrustSec, pxGrid", "brief")],
      deviceAdmin: true,
      deviceAdminDevices: 150,
      subscriptionTerm: "Fase 1: 1 año, Fase 2: 3 años"
    },
    bomFocus: tc("BOM por fases. Fase 1 debe ser económica pero con hardware dimensionado para Fase 2. Los appliances NO deben subdimensionarse para 60K.", "brief"),
    goldStandardBom: {
      iseNodes: tc("2x SNS-3695 para PAN/MnT (HA, dimensionados para 60K desde el inicio), 8x SNS-3655 como PSN (2-3 por campus según tamaño, en Node Groups). Hardware dimensionado para Fase 2 desde el inicio para evitar re-compra.", "brief"),
      licensing: tc("FASE 1: L-ISE-BSE-P60K (Essentials 60K endpoints, suscripción 1 año), 4x L-ISE-TACACS-ND= (Device Admin para campus Cisco). FASE 2: Upgrade L-ISE-ADV-P60K (Advantage 60K endpoints, suscripción 3 años). Los PSN y PAN no cambian.", "brief"),
      integration: tc("Fase 1: Guest portal self-service para WiFi estudiantil, 802.1X para laboratorios y admin. Fase 2: Catalyst Center (campus Cisco), BYOD self-service portal con My Devices, Profiling para IoT del campus.", "brief"),
      commonMistakes: [
        tc("Poner SNS-3615 (10K) cuando necesitan SNS-3655 (50K) o SNS-3695 — 60K endpoints requiere hardware grande", "brief"),
        tc("Comprar Advantage desde el inicio cuando el presupuesto no alcanza — Essentials es funcional para Fase 1", "brief"),
        tc("No dimensionar hardware para Fase 2 — comprar appliances pequeños y tener que reemplazarlos después", "brief"),
        tc("Ignorar los switches HP/Juniper — ISE funciona via RADIUS estándar con ellos, pero sin TrustSec", "brief"),
        tc("No planear self-service onboarding — sin esto, 3 personas de help desk no pueden atender 45K estudiantes", "brief")
      ]
    }
  },
  {
    id: 4,
    client: tc("PEMEX Refinería Cadereyta", "brief"),
    industry: tc("Energía / Manufactura / Gobierno", "brief"),
    logo: "🏭",
    employees: "3,200",
    sites: tc("1 refinería principal + 2 estaciones de bombeo + oficinas administrativas", "brief"),
    endpoints: "7,000",
    endpointBreakdown: tc("3,500 estaciones IT corporativas, 2,000 dispositivos OT (PLCs Rockwell/Siemens, SCADA, RTUs, sensores), 800 cámaras IP, 400 access points, 300 impresoras/phones", "brief"),
    budget: tc("Tier 2 — Presupuesto medio, empresa paraestatal con procurement específico", "brief"),
    context: tc("PEMEX Refinería Cadereyta procesa 275,000 barriles de crudo diarios. La red de la refinería creció orgánicamente: el área de TI corporativa y la red OT (SCADA, PLCs, HMI) comparten infraestructura de red sin segmentación. Un auditor de seguridad industrial identificó que un compromiso en la red corporativa podría propagarse a los sistemas de control industrial.\n\nDespués del ataque de ransomware a Pemex en 2019 (que afectó servidores corporativos), la dirección aprobó un proyecto de segmentación IT/OT. Los sistemas SCADA y PLCs tienen ventanas de mantenimiento extremadamente restrictivas (2 horas cada 3 meses) y no pueden correr agentes ni soportar 802.1X.\n\nAlgunos segmentos de la red OT están air-gapped (sin conexión a internet) por regulación, lo que complica Smart Licensing. La red OT usa protocolos industriales (Modbus TCP, EtherNet/IP, PROFINET) que deben ser permitidos selectivamente.", "brief"),
    painPoints: [
      tc("Cero segmentación IT/OT — un ransomware en IT podría afectar SCADA", "brief"),
      tc("Dispositivos OT no soportan 802.1X ni pueden correr agentes", "brief"),
      tc("Ventanas de mantenimiento de 2 horas cada 3 meses — cambios mínimos", "brief"),
      tc("Segmentos air-gapped complican Smart Licensing", "brief"),
      tc("Protocolos industriales (Modbus, EtherNet/IP) necesitan políticas específicas", "brief")
    ],
    constraints: [
      tc("Ventanas de cambio OT: 2 horas cada 3 meses — cada cambio debe ser quirúrgico", "brief"),
      tc("Dispositivos OT no pueden tener agentes ni hacer 802.1X", "brief"),
      tc("Algunos segmentos air-gapped — necesitan Specific License Reservation (SLR)", "brief"),
      tc("Proceso de procurement paraestatal — 4-6 meses de proceso de compra", "brief")
    ],
    trickRequirement: tc("Los dispositivos OT (PLCs, RTUs, SCADA) no soportan 802.1X. El diseño debe usar MAB + Profiling para identificarlos y TrustSec SGTs para segmentar. Los segmentos air-gapped necesitan Specific License Reservation (SLR) en vez de Smart Licensing normal. La integración pxGrid con Cisco Firepower es crítica para monitorear tráfico industrial anómalo.", "brief"),
    licensingRequirements: {
      description: tc("Advantage para Profiling de OT + TrustSec segmentación + pxGrid con Firepower. SLR para segmentos air-gapped. Device Admin para switches/routers de la refinería.", "brief"),
      expectedTier: "Advantage",
      endpointCount: 7000,
      features: [tc("Profiling (dispositivos OT)", "brief"), tc("TrustSec/SGT (micro-segmentación IT/OT)", "brief"), tc("pxGrid (integración Firepower para OT monitoring)", "brief"), tc("MAB (dispositivos sin 802.1X)", "brief"), tc("Guest Access (contratistas)", "brief")],
      deviceAdmin: true,
      deviceAdminDevices: 80,
      subscriptionTerm: "3 años"
    },
    bomFocus: tc("BOM debe ser conservador en sizing (7K endpoints) pero robusto en HA y considerar SLR para air-gap. Integración pxGrid con Firepower es clave.", "brief"),
    goldStandardBom: {
      iseNodes: tc("2x SNS-3655 para PAN/MnT (HA), 4x SNS-3615 como PSN (2 en refinería, 1 en estaciones de bombeo, 1 en oficinas). Para air-gap: los PSN en zona OT usan SLR.", "brief"),
      licensing: tc("L-ISE-ADV-P7K (Advantage para 7,000 endpoints, suscripción 3 años), 4x L-ISE-TACACS-ND= (Device Admin), Specific License Reservation para nodos en zona air-gapped.", "brief"),
      integration: tc("Cisco Firepower via pxGrid para monitoreo de tráfico OT, Cisco Stealthwatch/Secure Network Analytics para detección de anomalías industriales, Catalyst Center para gestión de switches en zona IT.", "brief"),
      commonMistakes: [
        tc("Intentar implementar 802.1X en dispositivos OT — solo MAB es viable para PLCs/SCADA", "brief"),
        tc("Olvidar Specific License Reservation (SLR) para zonas air-gapped", "brief"),
        tc("Sobre-dimensionar (7K endpoints no necesita SNS-3695)", "brief"),
        tc("No incluir integración pxGrid con Firepower — la segmentación sin monitoreo no cumple el objetivo", "brief"),
        tc("Planear cambios sin respetar las ventanas de mantenimiento OT", "brief")
      ]
    }
  }
]; }
Object.defineProperty(window, 'CUSTOMER_BRIEFS', { get: getCUSTOMER_BRIEFS, configurable: true });
