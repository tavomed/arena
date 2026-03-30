// ============================================================
// MODULE: Cisco Secure Firewall (FTD / FMC)
// ============================================================

function getFW_QUIZ_QUESTIONS() { return [
  // ========== ARQUITECTURA (5 questions) ==========
  {
    id: 'fw-q1', category: tc('Arquitectura', 'quiz'), difficulty: 'easy',
    q: tc('En Cisco Secure Firewall, ¿cuál es la función principal del Firewall Management Center (FMC)?', 'quiz'),
    options: [tc('Gestionar políticas, eventos y despliegues de FTD de forma centralizada', 'quiz'), tc('Actuar como firewall inline en el data path', 'quiz'), tc('Reemplazar a Cisco Defense Orchestrator (CDO)', 'quiz'), tc('Proveer VPN site-to-site exclusivamente', 'quiz')],
    correct: 0,
    explanation: tc('El FMC es la plataforma centralizada de gestión para dispositivos FTD. Maneja políticas, análisis de eventos, reportes y despliegue de configuraciones. No participa en el procesamiento de tráfico.', 'quiz')
  },
  {
    id: 'fw-q2', category: tc('Arquitectura', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia principal entre FTD en modo routed y modo transparent?', 'quiz'),
    options: [tc('En modo routed, FTD actúa como gateway L3; en transparent es una bridge L2 invisible', 'quiz'), tc('En modo transparent, FTD requiere más procesamiento que en routed', 'quiz'), tc('Modo routed solo funciona con VPN site-to-site', 'quiz'), tc('En transparent se pueden usar ACLs y en routed no', 'quiz')],
    correct: 0,
    explanation: tc('En modo routed, FTD asigna direcciones IP a sus interfaces y realiza enrutamiento. En modo transparent, actúa como bridge L2 entre dos redes, siendo "invisible" — ideal para migraciones sin cambiar IP.', 'quiz')
  },
  {
    id: 'fw-q3', category: tc('Arquitectura', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué ventaja proporciona el clustering en Cisco Secure Firewall sobre una configuración HA simple?', 'quiz'),
    options: [tc('Permite hasta 16 dispositivos FTD trabajando en paralelo con sesiones distribuidas', 'quiz'), tc('Reduce el costo de licenciamiento en 50%', 'quiz'), tc('Elimina la necesidad de FMC', 'quiz'), tc('Solo disponible en FTDv en cloud', 'quiz')],
    correct: 0,
    explanation: tc('El clustering permite que hasta 16 dispositivos FTD compartan la carga de trabajo con sesiones distribuidas, escalando horizontalmente. La configuración HA simple es solo activo-pasivo (2 dispositivos).', 'quiz')
  },
  {
    id: 'fw-q4', category: tc('Arquitectura', 'quiz'), difficulty: 'medium',
    q: tc('En Snort 3, ¿cuál es el principal cambio arquitectónico respecto a Snort 2?', 'quiz'),
    options: [tc('Snort 3 usa una arquitectura modular basada en plugins con procesamiento multi-thread', 'quiz'), tc('Snort 3 elimina completamente el IPS y solo hace IDS', 'quiz'), tc('Snort 3 requiere licencia separada de Snort 2', 'quiz'), tc('Snort 3 solo funciona en FMCv, no en FMC hardware', 'quiz')],
    correct: 0,
    explanation: tc('Snort 3 introduce una arquitectura completamente modular con plugins reutilizables y soporte nativo para multi-threading. Mejora significativamente el rendimiento y flexibilidad respecto a Snort 2.', 'quiz')
  },
  {
    id: 'fw-q5', category: tc('Arquitectura', 'quiz'), difficulty: 'hard',
    q: tc('¿Qué consideración es crítica al dimensionar un FTDv para un hipervisor? ¿Por qué?', 'quiz'),
    options: [tc('El throughput de FTDv depende de vCPUs, memoria y del hipervisor host — sobresubscribir CPU ocasiona degradación', 'quiz'), tc('FTDv siempre genera el mismo throughput independiente de recursos del host', 'quiz'), tc('El throughput de FTDv es limitado exclusivamente por la versión de Snort', 'quiz'), tc('No hay diferencia entre FTDv en ESXi, Hyper-V y KVM', 'quiz')],
    correct: 0,
    explanation: tc('FTDv es computacionalmente intensivo. La CPU y memoria asignadas en el hipervisor son críticas. Si el host está sobrecargado o se sobrescriben vCPUs, el rendimiento degrada drásticamente. Cada hipervisor (ESXi, Hyper-V, KVM) tiene características diferentes de latencia.', 'quiz')
  },

  // ========== LICENCIAMIENTO (5 questions) ==========
  {
    id: 'fw-q6', category: tc('Licenciamiento', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál de las siguientes licencias de Secure Firewall habilita Intrusion Prevention (IPS) y Malware Defense?', 'quiz'),
    options: [tc('Base License', 'quiz'), tc('Threat License (T)', 'quiz'), tc('URL Filtering License', 'quiz'), tc('Threat + Malware License (TM)', 'quiz')],
    correct: 3,
    explanation: tc('La licencia TM (Threat + Malware) combina IPS/Snort con AMP for Networks (Malware Defense). La licencia T sola incluye IPS pero no AMP. La Base License es básica sin servicios avanzados.', 'quiz')
  },
  {
    id: 'fw-q7', category: tc('Licenciamiento', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué licencia de AnyConnect es necesaria para Remote Access VPN con capacidades de endpoint protection avanzadas?', 'quiz'),
    options: [tc('AnyConnect VPN Only', 'quiz'), tc('AnyConnect Plus', 'quiz'), tc('AnyConnect Apex', 'quiz'), tc('AnyConnect Secure Mobility', 'quiz')],
    correct: 2,
    explanation: tc('AnyConnect Apex es la opción más completa, incluyendo VPN, Secure Endpoint y módulos avanzados. Plus ofrece VPN + Secure Endpoint. VPN Only es solo conectividad remota.', 'quiz')
  },
  {
    id: 'fw-q8', category: tc('Licenciamiento', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuáles son los 3 niveles principales de licenciamiento de Threat en Secure Firewall y qué progresión ofrecen?', 'quiz'),
    options: [tc('T, T+M, T+M+C — Snort, AMP, y Contextual Analysis', 'quiz'), tc('Snort, IPS, Advanced IPS', 'quiz'), tc('Basic, Standard, Premium', 'quiz'), tc('Free, Pro, Enterprise', 'quiz')],
    correct: 0,
    explanation: tc('Los tres niveles son: T (Threat = Snort/IPS), TM (Threat + Malware = IPS + AMP), TMC (Threat + Malware + Contextual = IPS + AMP + análisis de riesgo). La progresión añade capacidades de detección.', 'quiz')
  },
  {
    id: 'fw-q9', category: tc('Licenciamiento', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo funciona Smart Licensing en Cisco Secure Firewall y qué ventaja ofrece?', 'quiz'),
    options: [tc('Smart Licensing conecta dispositivos a un cloud portal de Cisco para compartir capacidad de licencias entre múltiples dispositivos, reduciendo desperdicio', 'quiz'), tc('Smart Licensing es un método manual de registro de licencias', 'quiz'), tc('Smart Licensing solo aplica a FMCv, no a FTD hardware', 'quiz'), tc('Smart Licensing requiere una licencia especial adicional', 'quiz')],
    correct: 0,
    explanation: tc('Smart Licensing centraliza el manejo de licencias permitiendo que múltiples dispositivos compartan capacidad de un pool centralizado. Es automático, reduce costos y permite flexibility en despliegues.', 'quiz')
  },
  {
    id: 'fw-q10', category: tc('Licenciamiento', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es la diferencia de dimensionamiento entre FMC hardware y FMCv cuando se gestiona una red con 250 sensores FTD?', 'quiz'),
    options: [tc('FMC hardware soporta máximo 100 sensores, FMCv soporta 500; para 250 sensores usar FMCv', 'quiz'), tc('No hay diferencia — ambos soportan 1000+ sensores indefinidamente', 'quiz'), tc('FMC hardware soporta ilimitados, FMCv máximo 300', 'quiz'), tc('FMCv no puede gestionar más de 50 sensores — debe usarse FMC hardware', 'quiz')],
    correct: 0,
    explanation: tc('FMC hardware tiene limitaciones de sensores por modelo (ej: FMC1700 soporta ~100, FMC2700 ~500). FMCv puede escalar según recursos VM. Para 250 sensores, FMCv o FMC2700+ es la opción. FMCv es más cost-effective en este caso.', 'quiz')
  },

  // ========== VPN (5 questions) ==========
  {
    id: 'fw-q11', category: tc('VPN', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es el protocolo de VPN remoto que Cisco Secure Firewall utiliza nativamente con AnyConnect?', 'quiz'),
    options: [tc('IKEv2 solamente', 'quiz'), tc('OpenVPN', 'quiz'), tc('SSL/TLS (modo Secure Socket Tunneling Protocol)', 'quiz'), tc('PPTP', 'quiz')],
    correct: 2,
    explanation: tc('AnyConnect utiliza SSL/TLS como protocolo de tunelización remota. Proporciona flexibilidad, penetra firewalls corporativos y es muy seguro. IKEv2 se usa para Site-to-Site.', 'quiz')
  },
  {
    id: 'fw-q12', category: tc('VPN', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué es split tunneling en VPN remota y por qué algunos clientes lo quieren habilitar?', 'quiz'),
    options: [tc('Split tunneling permite que cierto tráfico (ej: local LAN) evite el túnel VPN mientras otro tráfico (corporativo) lo cruza, reduciendo latencia y carga', 'quiz'), tc('Split tunneling encripta todo el tráfico del usuario', 'quiz'), tc('Split tunneling es un tipo de protocolo de cifrado', 'quiz'), tc('Split tunneling requiere dos conexiones VPN simultáneas', 'quiz')],
    correct: 0,
    explanation: tc('Split tunneling permite que tráfico local (internet browsing, streaming) no entre en el túnel VPN, mejorando experiencia de usuario. Sin embargo, reduce visibilidad de seguridad. Es un trade-off.', 'quiz')
  },
  {
    id: 'fw-q13', category: tc('VPN', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuáles son los principales componentes que deben estar configurados para que un Site-to-Site IKEv2 entre FTD y otro dispositivo funcione?', 'quiz'),
    options: [tc('Peers, pre-shared keys o certificados, IKE proposals, IPSec proposals, crypto ACL (interesting traffic)', 'quiz'), tc('Solo peers y pre-shared key', 'quiz'), tc('Crypto maps y route-maps', 'quiz'), tc('DH groups solamente', 'quiz')],
    correct: 0,
    explanation: tc('Un túnel Site-to-Site requiere: identificación de peers, autenticación (PSK o certs), negotiación IKE (algorithms, DH), negotiación IPSec (encryption, integrity), y ACL que defina qué tráfico entra en el túnel.', 'quiz')
  },
  {
    id: 'fw-q14', category: tc('VPN', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué es FlexVPN y en qué se diferencia de una configuración tradicional de Site-to-Site?', 'quiz'),
    options: [tc('FlexVPN es una arquitectura dinámica que permite crear túneles VPN entre múltiples sitios sin predefinir todos los peers — ideal para topologías de malla', 'quiz'), tc('FlexVPN solo funciona en routers Cisco, no en FTD', 'quiz'), tc('FlexVPN es lo mismo que IKEv2', 'quiz'), tc('FlexVPN no permite cifrado', 'quiz')],
    correct: 0,
    explanation: tc('FlexVPN permite topologías dinámicas y de malla sin configurar explícitamente cada peer. Los peers descubren y se conectan automáticamente. Es ideal para redes branch-to-branch complejas.', 'quiz')
  },
  {
    id: 'fw-q15', category: tc('VPN', 'quiz'), difficulty: 'hard',
    q: tc('¿Cómo se configuraría autenticación por certificado digital en una VPN Site-to-Site con FTD y cuáles son las ventajas sobre PSK?', 'quiz'),
    options: [tc('Usar certificados X.509 en lugar de pre-shared keys, permitiendo escala, no memorizar secretos, y validar identidad del peer através de CA — ideal para infraestructuras grandes', 'quiz'), tc('Los certificados son menos seguros que PSK', 'quiz'), tc('Los certificados requieren sincronización de hora exacta pero no ofrecen ventajas de autenticación', 'quiz'), tc('No se pueden usar certificados en VPN Site-to-Site con FTD', 'quiz')],
    correct: 0,
    explanation: tc('Certificados digitales X.509 escalan mejor en deployments grandes, validan identidad del peer mediante una Certification Authority, no requieren compartir secretos, y permiten revocar credenciales. Son el estándar para enterprises.', 'quiz')
  },

  // ========== IPS/MALWARE (5 questions) ==========
  {
    id: 'fw-q16', category: tc('IPS/Malware', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué es AMP for Networks en Secure Firewall y qué amenazas detecta principalmente?', 'quiz'),
    options: [tc('Advanced Malware Protection que correlaciona archivos con motor Threat Grid — identifica malware, ransomware y exploits desconocidos', 'quiz'), tc('AMP es solo antivirus básico para endpoints', 'quiz'), tc('AMP solo funciona en el perímetro, no protege endpoints', 'quiz'), tc('AMP requiere una conexión de internet continua a Cisco servers', 'quiz')],
    correct: 0,
    explanation: tc('AMP for Networks usa Threat Grid (motor detonación en cloud) para analizar archivos sospechosos. Detecta malware, ransomware, exploits zero-day y genera verdicts dinámicos. Integrado en FTD con licencia TM.', 'quiz')
  },
  {
    id: 'fw-q17', category: tc('IPS/Malware', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia entre una regla de política de archivo (file policy) en Secure Firewall y una política de tráfico (access policy)?', 'quiz'),
    options: [tc('File policy controla qué tipos de archivos pueden transferirse y aplica análisis de malware; access policy controla permisos por protocolo/puerto/zona', 'quiz'), tc('Son exactamente lo mismo', 'quiz'), tc('File policy solo funciona en FTP', 'quiz'), tc('Access policy es obsoleta en Secure Firewall moderno', 'quiz')],
    correct: 0,
    explanation: tc('Access policy controla flujo de tráfico (permitir/denegar). File policy aplica a archivo específico — puede bloquear por tipo (exe, pdf), tamaño, hash, o enviar a AMP. Una protege el flujo, la otra protege contenido.', 'quiz')
  },
  {
    id: 'fw-q18', category: tc('IPS/Malware', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué son las Snort 3 rules en Secure Firewall y cómo se diferencian de Snort 2?', 'quiz'),
    options: [tc('Snort 3 rules usan sintaxis nueva, soporte para plugins y detecciones más granulares. Son más eficientes y reutilizables que reglas Snort 2', 'quiz'), tc('No hay diferencia en el formato de reglas', 'quiz'), tc('Snort 3 rules son incompatibles con Snort 2 y requieren migración manual de todas las políticas', 'quiz'), tc('Las reglas Snort no cambiaron entre versiones', 'quiz')],
    correct: 0,
    explanation: tc('Snort 3 introduce nuevo formato de reglas y arquitectura plugin-based. Las reglas son más modulares, el motor es más rápido, y hay mejor soporte para multi-threading. Cisco proporciona herramientas de conversión.', 'quiz')
  },
  {
    id: 'fw-q19', category: tc('IPS/Malware', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo funciona SSL/TLS Decryption en Secure Firewall y por qué es importante para detección de amenazas?', 'quiz'),
    options: [tc('El FTD intercepta y descifra conexiones HTTPS para inspeccionar contenido de aplicación, detectando malware/exploits en tráfico cifrado; requiere importar certificado raíz en clientes', 'quiz'), tc('SSL Decryption no es posible en firewall — requiere routers', 'quiz'), tc('SSL Decryption solo funciona en HTTP, no HTTPS', 'quiz'), tc('SSL Decryption desactiva automáticamente la certificación del servidor', 'quiz')],
    correct: 0,
    explanation: tc('SSL/TLS Decryption permite que FTD inspeccione contenido de HTTPS interceptando y descifrado el tráfico. Requiere instalar certificado raíz en clientes (posible con MDM). Es crítico para detectar amenazas en web traffic.', 'quiz')
  },
  {
    id: 'fw-q20', category: tc('IPS/Malware', 'quiz'), difficulty: 'hard',
    q: tc('¿Qué es Encrypted Visibility Engine (EVE) en Cisco Secure Firewall y cómo mejora la seguridad sin descifrar completamente el tráfico?', 'quiz'),
    options: [tc('EVE extrae metadatos de tráfico cifrado (certificados, SNI, patrones de flujo) para detectar comportamiento anómalo sin descifrar payload — privacidad + visibilidad', 'quiz'), tc('EVE descifra todo el tráfico en background sin que usuarios lo sepan', 'quiz'), tc('EVE es un módulo que requiere hardware adicional', 'quiz'), tc('EVE solo funciona en FMC, no en FTD', 'quiz')],
    correct: 0,
    explanation: tc('EVE analiza metadata de tráfico TLS/HTTPS — certificados, Server Name Indication (SNI), características de flujo — para detectar amenazas sin necesidad de descifrar el payload. Balancea visibilidad y privacidad.', 'quiz')
  },

  // ========== TROUBLESHOOTING (5 questions) ==========
  {
    id: 'fw-q21', category: tc('Troubleshooting', 'quiz'), difficulty: 'easy',
    q: tc('Un usuario no puede conectar su VPN remota AnyConnect. ¿Cuál es el primer comando para verificar que el FTD está escuchando en el puerto VPN?', 'quiz'),
    options: [tc('show vpn-sessiondb | grep AnyConnect', 'quiz'), tc('show access-list', 'quiz'), tc('show crypto map', 'quiz'), tc('show interface', 'quiz')],
    correct: 0,
    explanation: tc('El comando "show vpn-sessiondb | grep AnyConnect" muestra sesiones VPN activas. Si está vacío, significa que no hay conexiones. Para verificar que el servicio escucha, usar "show crypto ikev2 sa" o logs de FMC.', 'quiz')
  },
  {
    id: 'fw-q22', category: tc('Troubleshooting', 'quiz'), difficulty: 'easy',
    q: tc('¿Para qué se usa el comando "packet-tracer" en Cisco Secure Firewall?', 'quiz'),
    options: [tc('Simular el flujo de un paquete a través de políticas/reglas sin enviar tráfico real — determina si la regla permite/niega antes de testear en vivo', 'quiz'), tc('Capturar paquetes reales en una interfaz', 'quiz'), tc('Monitorear ancho de banda usado', 'quiz'), tc('Generar reportes de auditoría', 'quiz')],
    correct: 0,
    explanation: tc('packet-tracer es una herramienta de simulación que prueba si una política permitiría o negaría un paquete específico. Ingresa protocolo, fuente, destino, puerto y te dice qué regla hace match sin impactar tráfico real.', 'quiz')
  },
  {
    id: 'fw-q23', category: tc('Troubleshooting', 'quiz'), difficulty: 'medium',
    q: tc('Un FTD en modo routed tiene una regla que debería permitir HTTPS, pero los usuarios reportan timeout. Al ejecutar "system support firewall-engine-debug", ves que el tráfico hace match con la Default Action. ¿Cuál es la causa más probable?', 'quiz'),
    options: [tc('Las Security Zones en la regla no coinciden con las zonas de las interfaces por donde transita el tráfico', 'quiz'), tc('La regla está deshabilitada en FMC', 'quiz'), tc('El FTD necesita reinicio después de un deploy', 'quiz'), tc('La licencia de URL Filtering expiró', 'quiz')],
    correct: 0,
    explanation: tc('Si el tráfico hace match con Default Action en lugar de la regla específica, es porque las Security Zones no coinciden. Las reglas en Secure Firewall se basan en Zonas, no interfaces directamente. Verificar que las interfaces tengan zona asignada correctamente.', 'quiz')
  },
  {
    id: 'fw-q24', category: tc('Troubleshooting', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo diagnosticarías un problema de Site-to-Site VPN que no establece túnel IKEv2? Menciona 3 pasos principales.', 'quiz'),
    options: [tc('1) Verificar conectividad IP entre peers, 2) Comparar IKE proposals (encryption, PRF, DH group) de ambos lados, 3) Verificar que crypto ACLs sean mirror images', 'quiz'), tc('Reiniciar ambos dispositivos inmediatamente', 'quiz'), tc('Cambiar la licencia de VPN', 'quiz'), tc('Deshabilitar firewall completamente', 'quiz')],
    correct: 0,
    explanation: tc('Troubleshooting de VPN: 1) Ping entre IPs de peers, 2) Validar IKE proposals coincidan exactamente, 3) ACL de crypto deben ser mirror (10.1.0.0/8 en un lado = 10.2.0.0/8 en el otro). Luego revisar logs con "debug crypto".', 'quiz')
  },
  {
    id: 'fw-q25', category: tc('Troubleshooting', 'quiz'), difficulty: 'hard',
    q: tc('Despliegue una configuración en FMC pero los cambios no aparecen en el FTD. Describe el flujo de troubleshooting incluyendo verificación de deploy status, conexión FMC-FTD, y sincronización.', 'quiz'),
    options: [tc('1) Verificar "Devices > Device Management" si el FTD muestra conexión verde, 2) Chequear estado del deploy en Devices > Deployment, 3) Si falla, revisar logs en FMC (System > Logs), 4) En FTD verificar conectividad a FMC con "show management-center", 5) Si necesario, re-registrar FTD en FMC', 'quiz'), tc('Solo reiniciar el FTD', 'quiz'), tc('Cambiar la contraseña del administrador', 'quiz'), tc('Usar SSH directo al FTD y cambiar configuración manualmente', 'quiz')],
    correct: 0,
    explanation: tc('Deploy failures requieren: 1) Verificar registración y conexión en FMC Device Management, 2) Revisar estado de deploy, 3) Leer logs de deploy en FMC, 4) En FTD usar "show management-center" y "show managers" para confirmar comunicación, 5) Si es necesario, re-registrar. Nunca cambiar config vía CLI si usa FMC.', 'quiz')
  },

  // ========== COMPETENCIA (5 questions) ==========
  {
    id: 'fw-q26', category: tc('Competencia', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la principal diferencia entre Cisco Secure Firewall (FTD) y Palo Alto Networks en términos de detección de aplicaciones?', 'quiz'),
    options: [tc('Palo Alto usa App-ID (single-pass con inspección de aplicación), FTD usa Snort + políticas basadas en protocolo/puerto — FTD requiere más recursos pero ofrece mejor IPS', 'quiz'), tc('No hay diferencia entre ambas plataformas', 'quiz'), tc('Cisco FTD es más rápido que Palo Alto', 'quiz'), tc('Palo Alto no puede detectar aplicaciones', 'quiz')],
    correct: 0,
    explanation: tc('Palo Alto App-ID inspecciona aplicaciones en una sola pasada. FTD usa Snort + políticas tradicionales, lo que requiere más procesamiento pero ofrece IPS integrado de clase enterprise. Son filosofías diferentes de inspección.', 'quiz')
  },
  {
    id: 'fw-q27', category: tc('Competencia', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se diferencia Fortinet (FortiGate) de Cisco Secure Firewall en rendimiento y arquitectura?', 'quiz'),
    options: [tc('FortiGate usa ASIC para aceleración de throughput, Cisco usa CPU — FortiGate puede mayor throughput pero Cisco ofrece mejor IPS integration; Fortinet es más económico para throughput puro', 'quiz'), tc('Ambos tienen exactamente el mismo rendimiento', 'quiz'), tc('Cisco es siempre más rápido que Fortinet', 'quiz'), tc('Fortinet no ofrece IPS', 'quiz')],
    correct: 0,
    explanation: tc('Fortinet utiliza ASICs (circuitos especializados) para acelerar throughput, lo que resulta en mejor precio/performance para gateway perimetral puro. Cisco FTD usa CPU, es más caro per-Mbps pero IPS/AMP integrados son de calidad superior.', 'quiz')
  },
  {
    id: 'fw-q28', category: tc('Competencia', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuál es la ventaja de Check Point Infinity Architecture sobre la gestión descentralizada de Cisco?', 'quiz'),
    options: [tc('Check Point ofrece unified management con policy cloning y automatización en single console; Cisco requiere FMC separado por red — Check Point es más centralizado pero Cisco ofrece mejor escalabilidad distribuida', 'quiz'), tc('Check Point no tiene gestión centralizada', 'quiz'), tc('Cisco y Check Point son idénticos en gestión', 'quiz'), tc('La gestión de Check Point es inferior a Cisco', 'quiz')],
    correct: 0,
    explanation: tc('Check Point Infinity proporciona gestión muy centralizada con policy cloning. FMC es centralizado pero cada región/dominio puede tener su propia instancia. Para enterprises realmente globales, ambos tienen trade-offs.', 'quiz')
  },
  {
    id: 'fw-q29', category: tc('Competencia', 'quiz'), difficulty: 'hard',
    q: tc('Un cliente cliente compara Cisco FTD vs Palo Alto vs Fortinet. ¿Cuál sería el argumento KEY para elegir Cisco en una empresa con 50 data centers y 1000+ endpoints?', 'quiz'),
    options: [tc('Integración con SecureX — Cisco correlaciona eventos de FTD, Secure Endpoint, Umbrella, ISE y Email en una sola consola XDR; Palo Alto/Fortinet requieren integraciones terceras. Costo total de seguridad (TCO) menor con Cisco en escala', 'quiz'), tc('Cisco siempre es más barato', 'quiz'), tc('Palo Alto no tiene endpoint protection', 'quiz'), tc('Fortinet no puede escalar a 50 data centers', 'quiz')],
    correct: 0,
    explanation: tc('En escala enterprise, el argumento de Cisco es SecureX/XDR — correlación nativa de FTD + Endpoint + Umbrella + ISE. Reduce SOAR overhead, mejora detección de campaña, reduce TCO. Palo Alto/Fortinet requieren SIEM/SOAR terceros, aumentando costos.', 'quiz')
  },
  {
    id: 'fw-q30', category: tc('Competencia', 'quiz'), difficulty: 'hard',
    q: tc('Cliente elige Palo Alto por su App-ID "single-pass". ¿Cómo defenderías FTD sin sonar a "Cisco es mejor"? ¿Cuál es el trade-off real?', 'quiz'),
    options: [tc('Single-pass App-ID es más rápido (menos latencia), pero Snort IPS de Cisco detecta ataques que App-ID puede pasar — realmente depende de caso de uso. Si la prioridad es throughput/latencia, Palo Alto. Si es detección de ataque, FTD. La pregunta clave: "¿Qué protección necesitas realmente?" Esto muestra consultoría, no sesgo.', 'quiz'), tc('Cisco es simplemente mejor, punto', 'quiz'), tc('Palo Alto es siempre la opción correcta', 'quiz'), tc('No hay diferencia real entre ambas plataformas', 'quiz')],
    correct: 0,
    explanation: tc('This is the key sales wisdom: no single platform wins all comparisons. App-ID es eficiente pero single-pass. Snort requiere más CPU pero better threat detection. La venta correcta es entender pain points del cliente: ¿Es throughput crítico? ¿O threat detection? Eso determina la arquitectura, no el vendor.', 'quiz')
  }
]; }

// ============================================================
// Secure Firewall Content Module
// Trouble Tickets, Customer Briefs, and Zona Mixta Scenarios
// ============================================================

function getFW_TROUBLE_TICKETS() { return [
  {
    id: 'FW-TKT-001',
    title: tc('Tunel VPN S2S IKEv2 no levanta — mismatch de propuestas y espejo ACL', 'ticket'),
    severity: 'high',
    vertical: tc('Enterprise', 'ticket'),
    domain: tc('VPN', 'ticket'),
    scenario: tc('El cliente intenta establecer un tunel IPSec Site-to-Site IKEv2 entre dos FTD. Ambos dispositivos tienen sus correspondientes politicas de VPN desplegadas desde FMC, pero el tunel permanece en estado "down". El cliente reporta que ve "Tunnel Down" en el dashboard de FMC y packets encrypted/decrypted en cero.', 'ticket'),
    symptoms: `show crypto ikev2 sa
  No IKEv2 SAs found

show crypto session brief
  Crypto Session Status: ROUTER-FW
  IKEv2: DOWN

FMC > Devices > VPN > Site-to-Site
  Status: Tunnel Down
  Packets Encrypted: 0 bytes
  Packets Decrypted: 0 bytes
  Rekey Events: 0

show crypto ikev1 policy
  Priority: Default
    Encryption: aes-256
    Hash: sha256
    DH Group: group14`,
    hint: tc('Verifica que los ACLs de interesting traffic (crypto ACLs) sean espejos exactos en ambos lados. Tambien comprueba que los IKEv2 proposals (encryption, integrity, DH group, PRF) coincidan exactamente. El mismatch en DH group es una causa comun.', 'ticket'),
    question: tc('¿Que pasos de troubleshooting seguirias y cual crees que es la causa raiz del problema? ¿Como verificarias el estado del tunel desde FMC?', 'ticket'),
    solution: tc(`1. Verificar conectividad basica entre direcciones IP de los peers (ping desde interfaces outside de ambos FTD)
2. En FMC, revisar que los IKEv2 proposals configurados coincidan exactamente:
   - Encryption algorithm (aes-256 vs aes-128 mismatch)
   - Integrity algorithm (sha256 vs sha384)
   - DH group (group14 vs group20 es causa comun)
   - PRF (si esta habilitado, debe coincidir)
3. Comparar los crypto ACLs (interesting traffic ACL):
   - MUST ser mirror images: 10.1.1.0/24 <-> 10.2.2.0/24
   - En ambos lados DEBE estar en el mismo orden
4. En FTD: ejecutar debug crypto ikev2 platform 255 + debug crypto ikev2 protocol 255
5. Revisar los logs de IKE en FMC: Devices > Monitoring > IKE sessions
6. Causa raiz probable: DH group mismatch (cliente configuro group20 pero FMC tiene group14) o ACL interessantes traffic invertido en un lado`, 'ticket'),
    licensingAngle: tc('VPN Site-to-Site esta incluido sin costo en la Base License de FTD. No requiere licencia adicional, pero sí requiere conectividad y configuracion correcta de IKEv2.', 'ticket')
  },
  {
    id: 'FW-TKT-002',
    title: tc('AnyConnect RA VPN "Login Failed" despues de upgrade FMC 7.4 — trustpoint y certificate mapping roto', 'ticket'),
    severity: 'critical',
    vertical: tc('Corporativo', 'ticket'),
    domain: tc('VPN', 'ticket'),
    scenario: tc('Despues de un upgrade de FMC de version 7.3 a 7.4, todos los clientes AnyConnect que intenten conectarse reciben "Login Failed" aunque las credenciales y contraseña son correctas. El cliente reporta que AnyConnect Desktop muestra "Error: Authentication failed" y los logs del FTD no muestran razon clara. El tunel nunca se establece.', 'ticket'),
    symptoms: `FTD logs (realtime):
  %SSL-3-SSL_NOT_FOUND: SSL object not found (...)
  %AAA-4-AAA_CERT_CHECK_FAIL: Certificate validation failed for user admin

AnyConnect Desktop:
  [ERROR] Authentication failed
  [ERROR] SSL connection establishment failed
  Connection Status: Failed

FMC > Devices > Remote Access VPN > AnyConnect > Certificate Details
  Trustpoint: ASDM_TrustPoint
  Certificate Status: [BLANK or INVALID]

show crypto ca certificate
  Certificate:
    Status: [INCOMPLETE]
    Subject Name: CN=vpn.company.com
    Validity Period: VALID
    Usage: IKEv2, SSL`,
    hint: tc('El upgrade de FMC 7.4 cambio como se manejan los trustpoints de certificados SSL. La certificate mapping entre el grupo de politicas (Group-Policy) y el trustpoint puede haberse roto durante el upgrade.', 'ticket'),
    question: tc('¿Por que el cliente no puede autenticarse a pesar de que las credenciales son correctas? ¿Que cambio en FMC 7.4 que afecta los trustpoints?', 'ticket'),
    solution: tc(`1. En FMC, ir a Remote Access VPN > Connection Profiles > [tu perfil] > Certificate Details
2. Verificar que el Trustpoint sea valido y este completo:
   - show crypto ca certificate [trustpoint-name] (en el FTD CLI)
   - Debe mostrar "Status: Available" y una cadena de certificados completa
3. Si el trustpoint esta vacio o incompleto, re-importar:
   - En FMC: Remote Access > Certificate Management > Import Certificate
   - Subir el .pfx (con clave privada) o .pem + .key
4. Revisar la certificate mapping en el Group-Policy:
   - Asegurarse que el Group-Policy apunta al trustpoint correcto
5. Hacer un new deploy desde FMC (no incremental)
6. Si persiste, re-generar el CSR y obtener un nuevo certificado firmado por la CA
7. Causa raiz: FMC 7.4 requiere que el trustpoint este re-mapeado manualmente; el upgrade no lo hace automaticamente`, 'ticket'),
    licensingAngle: tc('Remote Access VPN y AnyConnect requieren licencia AnyConnect (Apex, Plus, o VPN-Only). El upgrade de FMC no afecta el licenciamiento, pero si la configuracion de certificados que es mandatoria.', 'ticket')
  },
  {
    id: 'FW-TKT-003',
    title: tc('Rendimiento FTD cae 60% despues de habilitar IPS+AMP — cliente compro FPR-1010 para 1Gbps pero solo logra 400Mbps', 'ticket'),
    severity: 'high',
    vertical: tc('Retail', 'ticket'),
    domain: tc('Performance', 'ticket'),
    scenario: tc('El cliente compro un FPR-1010 con presupuesto para "1Gbps de throughput". Iniciaron el piloto sin IPS ni AMP y obtenian 950Mbps en iperf. Cuando habilitaron IPS (Threat License) y AMP (Threat+Malware License), el throughput cayo drasticamente a 380Mbps. El cliente reclama que los datos de marketing son "engañosos".', 'ticket'),
    symptoms: `iperf3 sin servicios:
  Sender: [  5]   0.00-10.00  sec  1.13 GBytes   970 Mbps

iperf3 con IPS+AMP habilitado:
  Sender: [  5]   0.00-10.00  sec  471 MBytes   397 Mbps

FMC > Devices > [FPR-1010] > Monitor > Performance
  Threat Detection: ENABLED
  Malware Engine: ENABLED
  Flow Count: 12,542 active sessions
  CPU Utilization: 89%
  Memory: 94% used

show system resources
  Processor: 4 x CPUs @ 89% avg utilization
  Memory Free: 124 MB / 4096 MB (3%)`,
    hint: tc('El FPR-1010 tiene capacidades limitadas. Los numeros de "1Gbps" en marketing asumen que solo Access Control Policy esta activo (stateful inspection minimo). IPS y AMP son procesos CPU-intensivos que requieren contexto adicional y analisis de payload.', 'ticket'),
    question: tc('¿Por que el rendimiento cae tanto? ¿Es un bug del FTD o es algo normal? ¿Que hardware deberia el cliente haber comprado? ¿Como se calcula el throughput real con servicios?', 'ticket'),
    solution: tc(`1. Entender la "marketing rate" vs "real-world rate":
   - 1Gbps = throughput con Access Control Policy (ACL) solamente
   - Con IPS habilitado: -40% a -50% throughput
   - Con IPS+AMP: -60% a -70% throughput (es decir, ~300-400 Mbps en FPR-1010)
2. Verificar que el FPR-1010 es el modelo INCORRECTO para este cliente:
   - FPR-1010: 1.5 Gbps max, ~600 Mbps con IPS+AMP
   - Deberia ser: FPR-2110 (4 Gbps, ~1.6-2 Gbps con IPS+AMP) o FPR-2130
3. Datasheet real:
   - Cisco publica "IPS Throughput" separado de "Non-IPS Throughput"
   - Buscar en el datasheet del FPR: "Threat Detection (IPS) Throughput"
4. Redimensionamiento: cliente necesita un modelo mas grande, o reducir la cantidad de tráfico inspeccionado (crear políticas de bypass para tráfico conocido)
5. Solucion: cambiar a FPR-2110 o mayor`, 'ticket'),
    licensingAngle: tc('El licenciamiento de Threat+Malware (TM) es correcto, pero el cliente NO dimensiono correctamente el hardware. Este es un error comun: comprar por "licencia barata" sin considerar el impacto del rendimiento en la factura de downtime.', 'ticket')
  },
  {
    id: 'FW-TKT-004',
    title: tc('SSL decryption rompe aplicacion bancaria — certificate pinning, necesita regla "Do Not Decrypt" para apps especificas', 'ticket'),
    severity: 'high',
    vertical: tc('Finanzas', 'ticket'),
    domain: tc('SSL Inspection', 'ticket'),
    scenario: tc('El cliente habilito SSL Decryption (parte de URL Filtering License) para inspeccionar tráfico HTTPS. Inmediatamente, una aplicacion critica de banca movil (app nativa iOS/Android) dejo de funcionar. La app recibe un certificado autofirmado del FTD (re-signed SSL cert) pero la app tiene "certificate pinning" — solo acepta el certificado original del banco. El cliente reporta "conexion rechazada" desde la app movil.', 'ticket'),
    symptoms: `Mobile App Log:
  ERROR: SSL_PINNING_FAILURE
  Expected Certificate Fingerprint: ABC123...
  Received Certificate Fingerprint: DEF456... (FTD re-signed cert)

Traffic Capture (tcpdump):
  Client -> FTD: [TLS Client Hello]
  FTD -> Client: [TLS Server Hello with FTD certificate]
  Client -> App: [SSLException: Certificate pinning validation failed]

FMC > Policies > SSL Policy
  Decrypt Action: Decrypt All
  Exception Rules: [NONE]
  Certificate Status: FTD_Generated_CA`,
    hint: tc('Certificate Pinning es una tecnica de seguridad que valida el certificado especifico del servidor (no solo su cadena CA). Cuando FTD re-firma el certificado con su propia CA, la aplicacion rechaza la conexion. Necesitas crear una regla "Do Not Decrypt" (exception) para esa aplicacion especifica.', 'ticket'),
    question: tc('¿Por que SSL decryption rompe la app movil? ¿Es un problema de configuracion del FTD o de la app? ¿Como puedes resolver esto sin deshabilitar SSL decryption?', 'ticket'),
    solution: tc(`1. Identificar la aplicacion que usa certificate pinning:
   - Revisar los logs del FTD: show logging | include SSL
   - Capturar el tráfico: capture cap_inside interface inside match tcp host [mobile-app-ip] any
2. Crear una regla "Do Not Decrypt" (SSL Exception) en FMC:
   - Policies > SSL Inspection Policy > Exceptions
   - Crear rule: Destination URL pattern: *.bankinterna.com.mx (o especifico)
   - Decryption Action: Do Not Decrypt
   - Aplicar prioritario (ANTES de "Decrypt All")
3. Alternativamente, crear una Access Control Rule que exima ese tráfico:
   - ACP Rule: Source=Mobile-clients, Destination=bank-api-server, Action=Allow, SSL Decryption=Disabled
4. En la app movil (si tienes control): desactivar certificate pinning o agregar el certificado del FTD como "trusted"
5. Hacer un nuevo deploy desde FMC
6. Probar: conectar desde app movil, verificar que la conexion funciona
7. Causa raiz: Certificate Pinning + SSL Decryption = conflicto de confianza. La solucion es crear excepciones para apps criticas.`, 'ticket'),
    licensingAngle: tc('SSL Decryption requiere URL Filtering License (incluye SSL Decryption, URL Filtering, Advanced Malware Protection). Certificate Pinning es un caso de uso avanzado que requiere conocimiento de la aplicacion, no una licencia especial.', 'ticket')
  },
  {
    id: 'FW-TKT-005',
    title: tc('FMC deploy falla "Validation failed" en FTDv en AWS — mismatch de interfaces y limites de recursos en t3.medium', 'ticket'),
    severity: 'medium',
    vertical: tc('Cloud/SaaS', 'ticket'),
    domain: tc('Deployment', 'ticket'),
    scenario: tc('El cliente provisiono un FTDv (virtual) en AWS usando un CloudFormation template. Luego intento registrarse con FMC en la nube (CDO). Durante el deploy de politicas, FMC muestra error "Validation failed: Interface mismatch detected". Ademas, el FTDv en una instancia t3.medium comenzo a tener problemas de CPU throttling.', 'ticket'),
    symptoms: `FMC Deployment Log:
  [ERROR] Task failed: Deploy policy to device FTDv-AWS-1
  [ERROR] Validation failed: Interface mismatch detected
  [ERROR] Expected: GigabitEthernet0/0, GigabitEthernet0/1, GigabitEthernet0/2
  [ERROR] Received: Ethernet0/0, Ethernet1/0

AWS EC2 Instance Metrics:
  Instance Type: t3.medium (2 vCPU, 4 GB RAM)
  CPU Utilization: 95% (throttled)
  CPU Credits: 0 (depleted)
  Network Interfaces: 2 (default VPC + management)

FTDv CLI:
  show interface
    GigabitEthernet0/0 is administratively down
    Ethernet0/0 is up
    Ethernet0/1 is down
    Management0/0 is up`,
    hint: tc('Hay dos problemas aqui: (1) El template de CloudFormation configuro Ethernet interfaces en lugar de GigabitEthernet, lo que causa mismatch con la politica que FMC intento desplegar. (2) El t3.medium es insuficiente para FTDv en produccion — necesita minimo t3.large o t3.xlarge.', 'ticket'),
    question: tc('¿Por que el deploy falla con "Interface mismatch"? ¿Como se relaciona el tipo de instancia (t3.medium) con el fallo?', 'ticket'),
    solution: tc(`1. Resolver el mismatch de interfaces:
   - Revisar el CloudFormation template o el template de AWS Marketplace para FTDv
   - Buscar la seccion de "Network Interfaces" y cambiar Ethernet a GigabitEthernet (si es posible)
   - Alternativamente, en FMC, modificar la politica para usar Ethernet0/0 y Ethernet0/1 en lugar de GigabitEthernet
   - Re-registrar el FTDv: Device > Registration > Remove y re-registrar
2. Redimensionar la instancia EC2:
   - Mínimo para FTDv en produccion: t3.large (2 vCPU + 8 GB RAM) o mejor t3.xlarge (4 vCPU + 16 GB RAM)
   - El t3.medium tiene CPU credits finitos (burstable performance) — no es adecuado para firewall en produccion
   - Cambiar a instancia dedicada (no burstable): c5.large (2 vCPU + 4 GB RAM, pero con CPU garantizada)
3. Verificar el deployment nuevamente desde FMC
4. Monitorear CPU y Network en CloudWatch
5. Causa raiz: template con parametros por defecto + subestimacion de recursos`, 'ticket'),
    licensingAngle: tc('FTDv requiere licencia Base + opcionales (T/TM/URL). El tamaño de la instancia AWS NO afecta la licencia, pero sí la capacidad de rendimiento y la estabilidad. Un cliente que usa t3.medium pagara multas de SLA cuando el FTDv no pueda inspeccionar el tráfico correctamente.', 'ticket')
  },
  {
    id: 'FW-TKT-006',
    title: tc('Trafico permitido a pesar de regla "deny" explícita — fastpath prefilter rule bypassea Access Control Policy', 'ticket'),
    severity: 'critical',
    vertical: tc('Gobierno', 'ticket'),
    domain: tc('Access Control', 'ticket'),
    scenario: tc('El cliente configuro una Access Control Policy (ACP) con una regla explicita "Deny" para trafico entre la zona DMZ y la zona Interno (192.168.1.0/24). Sin embargo, el trafico sigue siendo permitido. Mediante packet capture, el cliente confirma que los packets ESTÁN siendo permitidos, y el log del FTD no muestra ninguna accion "Drop" o "Deny" para ese trafico.', 'ticket'),
    symptoms: `FMC > Policies > Access Control Policy
  Rule #5: Source Zone=DMZ, Dest Zone=Internal, Action=Deny
  [DEPLOYED]

ping 192.168.1.1 (desde DMZ server)
  PING 192.168.1.1: 56 data bytes
  64 bytes from 192.168.1.1: icmp_seq=0 ttl=63 time=1.234 ms

show access-list | include deny
  access-list acl_in_internet line 1 extended deny icmp any 192.168.1.0 255.255.255.0
  [pero el ping llega]

Capture (tcpdump):
  # tcpdump -i inside "host 192.168.1.1"
  10:30:45.123456 [DMZ-IP] > [192.168.1.1]: ICMP echo request`,
    hint: tc('Hay una "Prefilter Policy" (un nivel de politicas que NO se ve en la ACP clasica) que esta bypasseando las reglas de Access Control. O hay una "Trust Rule" en el interior de la ACP que esta permitiendo el trafico antes de que se evalúe la regla "Deny".', 'ticket'),
    question: tc('¿Por que la regla "Deny" no esta funcionando? ¿Existe otro nivel de politicas en FTD que podria estar permitiendo el trafico?', 'ticket'),
    solution: tc(`1. Verificar que la ACP fue desplegada correctamente:
   - FMC > Devices > [FTD] > Deployment Status: "Deployed"
   - Si dice "Pending Changes", hacer un nuevo deploy
2. Revisar si hay una Prefilter Policy activa:
   - En FMC, ir a Policies > Prefilter Policy (esta ARRIBA de ACP en jerarquia)
   - Si hay una prefilter rule que permite el trafico, esa tomara precedencia
   - Eliminar o modificar la prefilter rule
3. Revisar si hay una "Trust Rule" en la ACP que esta antes de la regla Deny:
   - Las Access Control Rules se evaluan en orden (top-down)
   - Si una regla superior permite el trafico, las reglas inferiores no se evaluan
   - Reordenar las reglas: Deny rule debe estar ANTES de cualquier Allow general
4. En el FTD CLI, revisar las politicas instaladas:
   - show policy-map global_policy | include class-map
   - show access-list | include 192.168.1
5. Hacer un "Atomic Deployment" (full deploy, no incremental):
   - FMC > Device Management > Updates > Deploy
   - Seleccionar "Full Deployment" en lugar de "Incremental"
6. Verificar nuevamente: ping 192.168.1.1 desde DMZ deberia fallar
7. Causa raiz: Prefilter policy bypasseando ACP, o regla Trust rule evaluada antes de regla Deny`, 'ticket'),
    licensingAngle: tc('Prefilter Policy y Access Control Policy estan incluidos en Base License. Pero requieren conocimiento de la jerarquia de evaluacion de politicas — un error comun en configuracion, no en licenciamiento.', 'ticket')
  }
]; }

function getFW_CUSTOMER_BRIEFS() { return [
  {
    id: 'fw-brief-01',
    client: tc('BancoSeguro MX', 'brief'),
    industry: tc('Banca / Finanzas', 'brief'),
    logo: '🏦',
    employees: '8,500',
    sites: tc('45', 'brief'),
    endpoints: '12,000',
    budget: tc('$2.8M USD', 'brief'),
    context: tc('BancoSeguro es un banco mediano en Mexico que necesita modernizar su infraestructura de seguridad perimetral. Actualmente tienen firewalls legacy (ASA 5545-X) que alcanzaran end-of-sale en 12 meses. Deben cumplir PCI-DSS, detectar amenazas avanzadas, y mantener la disponibilidad 24/7 de 45 sucursales.', 'brief'),
    painPoints: [
      tc('ASA 5545-X deprecated en 12 meses — sin soporte actualizado', 'brief'),
      tc('No tienen IPS activo — solo ACLs basicos', 'brief'),
      tc('2 brechas de seguridad detectadas por auditoria PCI externa', 'brief'),
      tc('2,000 empleados remotos usando AnyConnect desactualizado en ASA', 'brief'),
      tc('Sin visibilidad de malware en trafico east-west entre data centers', 'brief')
    ],
    constraints: [
      tc('Migracion debe ocurrir sin downtime durante horas de negocio (08:00-18:00)', 'brief'),
      tc('Presupuesto aprobado CAPEX solamente (sin OpEx para subscripciones anuales)', 'brief'),
      tc('Deben mantener 100% compatibilidad con AnyConnect existente', 'brief'),
      tc('Red interna es legacy Cisco IOS — requiere interoperabilidad IKEv2', 'brief')
    ],
    trickRequirement: tc('El cliente pregunta: "¿Podemos usar Base License de FTD? Es lo mas barato." El SE debe demostrar que un breach bancario ($5M+ en multas + reputacion) supera la inversion en Threat+Malware license ($400K).', 'brief'),
    licensingRequirements: {
      description: tc('Requiere FTD con Threat+Malware (TM) para IPS + AMP, URL Filtering para compliance PCI, y AnyConnect Apex/Plus para 2,000 usuarios remotos. VPN Site-to-Site incluido en Base.', 'brief'),
      expectedTier: 'FTD Threat+Malware License + URL Filtering License + AnyConnect Apex (2,000 seats)',
      endpointCount: 12000,
      deviceAdmin: false,
      deviceAdminDevices: 0,
      subscriptionTerm: '3 años'
    },
    goldStandardBom: {
      iseNodes: tc('FPR-2130 x4 (2 HA pairs: una en DC primario, otra en DR), FMCv300 en VMware con alta disponibilidad, Cisco Secure Endpoint (antivirus en endpoints)', 'brief'),
      licensing: tc('L-FPR2130T-TM= (Threat+Malware) x4 firewalls, L-FPR2130T-URL= (URL Filtering) x4, LIC-FPR2130-TM-3Y (3-year subscription), AnyConnect Apex para 2,000 usuarios', 'brief'),
      integration: tc('Cisco Secure Endpoint para correlacion de malware, Umbrella DNS para capa adicional de proteccion contra C&C, SecureX para SOC correlacion', 'brief'),
      commonMistakes: [
        tc('Olvidar URL Filtering license — PCI requiere control de contenido web', 'brief'),
        tc('Estimar throughput en 100% (FPR-2130 = 2 Gbps sin servicios, ~1.2 Gbps con IPS+AMP)', 'brief'),
        tc('Cotizar FMC hardware de $150K cuando FMCv (virtual) de $15K es suficiente para <100 sensores', 'brief'),
        tc('No planificar SLA de failover — los 2 FPR-2130 deben estar en HA activo-pasivo o activo-activo', 'brief')
      ]
    }
  },
  {
    id: 'fw-brief-02',
    client: tc('RetailMax Mexico', 'brief'),
    industry: tc('Retail', 'brief'),
    logo: '🛒',
    employees: '12,000',
    sites: tc('200', 'brief'),
    endpoints: '45,000 (PoS + office + camera systems)',
    budget: tc('$1.5M USD', 'brief'),
    context: tc('RetailMax es una cadena de retail con 200 sucursales en Mexico. Tienen oficinas centrales, 50 distribution centers, y 150 retail stores. Cada sucursal tiene conectividad internet independiente (no MPLS). Necesitan firewalls distribuidos, gestión centralizada, y proteccion contra malware en PoS systems.', 'brief'),
    painPoints: [
      tc('200 sucursales sin firewalls — solo routers con ACLs basicos', 'brief'),
      tc('No hay correlacion de eventos de seguridad entre sucursales', 'brief'),
      tc('Ransomware detectado en 3 stores hace 2 meses (no se propago a otras por aislamiento geografico)', 'brief'),
      tc('Overhead administrativo: cada sucursal tiene IT local, no hay gestion centralizada', 'brief'),
      tc('Compliance: retailing requiere PCI-DSS solo en PoS, pero falta visibilidad', 'brief')
    ],
    constraints: [
      tc('Cada sucursal tiene presupuesto IT limitado — no pueden pagar $50K por firewall grande', 'brief'),
      tc('Conectividad: 150 stores con internet basico ADSL/cable (10-50 Mbps), 50 DCs con 200 Mbps+', 'brief'),
      tc('Gestion centralizada desde HQ Mexico City (pero con latencia de 100-200ms a stores)', 'brief'),
      tc('No hay MPLS — cada store es un "cloud node" independiente', 'brief')
    ],
    trickRequirement: tc('Cliente dice: "Palo Alto Networks tiene Panorama + PA-220 en cada store por $30K total. Ustedes cotizan FTD en cada store = $180K. Por que es tan caro?" Respuesta: Meraki MX (cloud-managed, SD-WAN integrado, auto-update) es mejor para stores, FTD para DCs. HYBRID approach.', 'brief'),
    licensingRequirements: {
      description: tc('Meraki MX65 para stores (cloud-managed, no requiere FMC local), FTD 2130 para DCs (gestion FMC centralizada). Threat License en DCs para IPS. Secure Endpoint en PoS terminals.', 'brief'),
      expectedTier: 'Meraki MX65 x150 (stores) + FPR-2110 x5 (DCs), Threat License solo en DCs, Secure Endpoint para PoS',
      endpointCount: 45000,
      deviceAdmin: false,
      deviceAdminDevices: 0,
      subscriptionTerm: '3 años'
    },
    goldStandardBom: {
      iseNodes: tc('Meraki MX65 x150 (stores, cloud-managed via Meraki dashboard), FPR-2110 x5 (2 primario + 3 secundario en DCs), FMC v300 para gestion de FPR en DCs, Cisco Secure Endpoint en PoS terminals', 'brief'),
      licensing: tc('Meraki MX65 Advanced Security (incluye firewalling, IPS, basic malware) x150, L-FPR2110T-T (Threat) x5, LIC-FPR2110-T-3Y, Secure Endpoint Advanced para 500 PoS terminals', 'brief'),
      integration: tc('Meraki API para auto-provisioning de nuevas stores, Umbrella para DNS filtering en todas las sucursales, Webex para comunicacion con IT local', 'brief'),
      commonMistakes: [
        tc('Cotizar el mismo FTD 2130 para stores (overkill) y DCs (insuficiente) — usar Meraki para distribucio', 'brief'),
        tc('Olvidar que Meraki MX en stores es cloud-managed — no requiere FMC local', 'brief'),
        tc('No planificar failover a internet backup en stores — SD-WAN de Meraki lo maneja, pero requiere configuracion', 'brief'),
        tc('Subestimar el numero de Secure Endpoint licenses para PoS (cada terminal = 1 license)', 'brief')
      ]
    }
  },
  {
    id: 'fw-brief-03',
    client: tc('GobDigital Federal', 'brief'),
    industry: tc('Gobierno', 'brief'),
    logo: '🏛️',
    employees: '5,000',
    sites: tc('3 (data centers)', 'brief'),
    endpoints: '8,000',
    budget: tc('$4.2M USD (CAPEX solamente)', 'brief'),
    context: tc('GobDigital es una dependencia federal de Mexico que centraliza servicios digitales para ciudadanos. Opera 3 data centers (primario, failover, y archival). Requieren cumplir regulaciones de soberania de datos (LGPD Mexico, datos nunca salen del territorio nacional), zero-trust architecture, y auditoria completa.', 'brief'),
    painPoints: [
      tc('Servidores legacy sin firewalling moderno — solo routers Cisco ASR con ACLs', 'brief'),
      tc('Auditoria externa requiere "Data Sovereignty" — todos los sistemas de gestion en Mexico (no cloud)', 'brief'),
      tc('Necesitan air-gapped network para sistemas criticos (no internet conectados)', 'brief'),
      tc('Cumplimiento de NOM (Norma Oficial Mexicana) para seguridad informatica', 'brief'),
      tc('Cambio a on-premise-only por razon de soberania (no CDO cloud, no FMC SaaS)', 'brief')
    ],
    constraints: [
      tc('CAPEX solamente (no OpEx, no subscripciones anuales — solo 3-year bulk licenses)', 'brief'),
      tc('Gestion on-premises: FMC hardware en Mexico, NO CDO (Cisco Defense Orchestrator cloud)', 'brief'),
      tc('Algunos segmentos de red estan "air-gapped" (sin internet) — requieren local update de amenazas (offline)', 'brief'),
      tc('Auditoria externa bimestral — necesitan logs completos (no cloud)', 'brief'),
      tc('Personal: 15 personas de security ops (nivel junior), requieren herramientas simples', 'brief')
    ],
    trickRequirement: tc('Cliente dice: "CDO es cloud en AWS. No podemos usar nada en US porque viola soberania. ¿Pueden hacer que FMC sea on-premise?" Respuesta: Sí, FMC hardware puro en data center Mexico. Pero entonces requiere SLR (Security License Renewal) para updates de Snort + AMP (offline).', 'brief'),
    licensingRequirements: {
      description: tc('FTD con Threat+Malware, URL Filtering, FMC hardware on-premise, Software License Renewal (SLR) para actualizaciones offline de IPS/AMP signatures. NO cloud CDO.', 'brief'),
      expectedTier: 'FTD Threat+Malware + URL Filtering, FMC Hardware (no SaaS), SLR para 3 FTD devices, AnyConnect Apex para staff remoto',
      endpointCount: 8000,
      deviceAdmin: true,
      deviceAdminDevices: 3,
      subscriptionTerm: '3 años (bulk purchase, sin renovacion anual por presupuesto)'
    },
    goldStandardBom: {
      iseNodes: tc('FPR-4150 x3 (1 primario + 2 secundario en 3 DCs), FMC Hardware 4500 (on-premise en DC primario Mexico), Cisco ISE (local) para IAM integrado, LocalMgmt para offline updates', 'brief'),
      licensing: tc('L-FPR4150T-TM= (Threat+Malware) x3, L-FPR4150T-URL= (URL Filtering) x3, L-FMC-3YEAR-SLR= (Software License Renewal para offline updates de Snort/AMP), AnyConnect Apex 500 users', 'brief'),
      integration: tc('ISE on-premise para 802.1X y postura de dispositivos, Cisco Secure Endpoint (agents en servidores criticos), local syslog ingestion (no cloud)', 'brief'),
      commonMistakes: [
        tc('Proponer CDO o FMC SaaS — violaria soberania, cliente rechaza inmediatamente', 'brief'),
        tc('Olvidar SLR (Software License Renewal) — sin ella, no pueden actualizar signatures offline', 'brief'),
        tc('Subestimar complejidad de "air-gapped networks" — requieren procesos manual de update', 'brief'),
        tc('No presupuestar FMC Hardware ($150K) — costo significativo comparado con FMCv virtual', 'brief')
      ]
    }
  },
  {
    id: 'fw-brief-04',
    client: tc('TechStartup CloudNova', 'brief'),
    industry: tc('Cloud/SaaS', 'brief'),
    logo: '☁️',
    employees: '800',
    sites: tc('0 (fully remote, 90% tráfico a AWS/Azure)', 'brief'),
    endpoints: '1,200 (laptops + mobile)',
    budget: tc('$600K USD', 'brief'),
    context: tc('TechStartup CloudNova es una startup de SaaS completamente en la nube. No tiene data center on-premise. 90% de su trafico es interno AWS<->AWS entre regiones. 8% es employee remote access (home), 2% es legacy on-premise office (transitorio). Necesitan SD-WAN, seguridad en la nube, y control de datos.', 'brief'),
    painPoints: [
      tc('No pueden comprar firewalls on-prem — no hay oficina central', 'brief'),
      tc('AWS Traffic entre EC2 es inseguro (no hay inspeccion)', 'brief'),
      tc('800 empleados remotos usando internet residential (home WiFi inseguro)', 'brief'),
      tc('SaaS app requiere DLP (Data Loss Prevention) y CASB (Cloud Access Security Broker)', 'brief'),
      tc('Compliance: SOC2 Type II requiere visibility de trafico y threat detection', 'brief')
    ],
    constraints: [
      tc('No hay data center on-premise — todo es AWS/Azure/Office365', 'brief'),
      tc('Presupuesto: $600K por 3 años (equivalente a ~$200K/año)', 'brief'),
      tc('Staff security: solo 2 personas (no 15 como en GobDigital)', 'brief'),
      tc('Requieren SASE (Secure Access Service Edge) cloudnativo, no FTD en data center', 'brief')
    ],
    trickRequirement: tc('Cliente dice: "Leimos que Cloudflare One hace todo: DNS filtering, SASE, VPN, DLP, CASB. Es mas barato ($50/user/mes). Por que no?" Respuesta: Cloudflare es bueno para SMB. Cisco Secure Access (anteriormente Trustpoint) + Umbrella + Secure Endpoint = mejor control para SaaS empresarial.', 'brief'),
    licensingRequirements: {
      description: tc('Cisco Secure Access (SASE cloudnativo) para remote employees, Umbrella Advanced para DNS/CASB, Secure Endpoint para 800 employees, NO firewall appliances.', 'brief'),
      expectedTier: 'Cisco Secure Access (1200 users), Umbrella Advanced (DNS + CASB + DLP), Secure Endpoint for Mac/Windows/Mobile',
      endpointCount: 1200,
      deviceAdmin: false,
      deviceAdminDevices: 0,
      subscriptionTerm: '3 años'
    },
    goldStandardBom: {
      iseNodes: tc('NO appliances en cloud. Cisco Secure Access (SaaS) para SASE, Umbrella Advanced (DNS filtering + CASB + DLP), Cisco Secure Endpoint (EDR) x800, AWS Security Hub para correlacion en nube', 'brief'),
      licensing: tc('Cisco Secure Access Standard/Advanced (1,200 users), Umbrella Advanced (1,200 users), Secure Endpoint Cloud (800 users), AWS Traffic Mirror para inspeccion east-west en EC2', 'brief'),
      integration: tc('AWS IAM integrado con Cisco Secure Access, Umbrella Log Streaming a AWS CloudWatch, Secure Endpoint CLI agent en AMI base de EC2', 'brief'),
      commonMistakes: [
        tc('Proponer FTDv en AWS — overkill para startup cloud-native, requiere gestion FMC adicional', 'brief'),
        tc('Olvidar que Secure Access es SaaS — no requiere gestion de appliances, es mas facil para 2 personas', 'brief'),
        tc('Subestimar importancia de DLP/CASB — para SaaS, la fuga de datos es el mayor riesgo', 'brief'),
        tc('No proponer AWS Security Hub + Cisco integration para correlacion de eventos', 'brief')
      ]
    }
  }
]; }

function getFW_CURVEBALLS() { return [
  {
    id: 1,
    text: tc('"Palo Alto tiene un solo OS para todo — firewall, SD-WAN, CASB, ZTNA. Ustedes tienen FTD, ASA, Meraki MX, Umbrella... son demasiados productos. ¿Por que no simplifican?"', 'curveball'),
    context: tc('Objecion clasica de "platform consolidation" vs "best-of-breed". El cliente percibe complejidad en el portafolio Cisco. El SE debe reconocer la realidad del portafolio sin parecer defensivo.', 'curveball'),
    strongResponse: tc('Tienes razon en que Cisco tiene multiples plataformas, y aqui esta el "por que": cada plataforma esta optimizada para un caso de uso distinto, y eso es una FORTALEZA, no debilidad.\n\nPan-OS es monolitico: 1 OS para todo significa que una sucursal pequeña paga por capacidades enterprise que no necesita. Un branch Palo Alto con aplicacion de DPI + SSL inspection + SD-WAN de PAN-OS cuesta $15K+. Un Meraki MX65 (cloud-managed, sin FMC local) cuesta $3K para el mismo use case.\n\nCisco lo hace diferente:\n- FTD: firewall enterprise de alto rendimiento con IPS/AMP nativos → para data centers (2-4 Gbps)\n- Meraki MX: firewall cloud-managed para branches → zero-touch, auto-update\n- Umbrella: DNS/SASE security cloud-native → para usuarios remotos sin VPN completa\n- Secure Access (ZTNA): Acceso zero-trust a aplicaciones → replacing VPN tradicional\n\nAhora, LA CONSOLIDACION REAL viene aqui: SecureX (ahora Cisco XDR): una sola consola que correlaciona eventos de FTD, Secure Endpoint, Umbrella, ISE, y Email. Palo Alto? Solo ve Palo Alto. Nosotros vemos todo.\n\nPregunta clave para el cliente: "Cuantas branches tiene vs cuantos data centers? Porque no todas las ubicaciones necesitan el mismo firewall." Si responden "200 branches + 3 DCs", entonces la respuesta es: Meraki MX para 200 branches, FTD para 3 DCs. Costo total: mas barato que 203 x Palo Alto.', 'curveball'),
    weakResponse: tc('Debil: "Aceptar que el portafolio es confuso sin explicar la logica", "Atacar a Palo Alto sin datos", "No conocer las diferencias entre FTD/ASA/Meraki MX", "Proponer FTD en una sucursal pequeña (overkill)".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 2,
    text: tc('"FortiGate con ASIC custom da 10x mas throughput al mismo precio. ¿Por que pagar mas por menos rendimiento?"', 'curveball'),
    context: tc('Objecion de "throughput" basada en datasheets de marketing. El cliente cree que FortiGate ASIC = mejor performance. El SE debe educar sobre "real-world throughput" vs "marketing rate".', 'curveball'),
    strongResponse: tc('Excelente pregunta. Primero, los numeros:\n\nFortiGate publicita 200 Gbps "Maximum Throughput" en sus modelos altos. Pero eso es IPS deshabilitado. Con IPS + AMP + SSL Inspection activos, cae a ~20-30 Gbps en el mismo modelo.\n\nFTD publicita "Firewall Throughput" (IPS deshabilitado) separado de "IPS Throughput" (IPS activo). Eso es transparencia, no debiluidad.\n\nAhora, el ASIC de FortiGate: sí, es rapido para stateful inspection basico (puro firewall). Pero ASIC = custom silicon = no se puede actualizar. Cuando aparece una nueva amenaza, FortiGate no puede cambiar la forma en que inspecciona (el silicio esta grabado). Cisco? Software-based inspection significa que si descubrimos una nueva tecnica de evasion, actualizamos Snort en minutos.\n\nAdemas, el costo total de propiedad (TCO):\n- FortiGate: ASIC rapido, pero las actualizaciones de firmware ocurren cada 3 meses, cada una requiere reinicio\n- FTD: software pero actualizable sin downtime (si esta en HA)\n- Un cliente que paga $500K en downtime por 3 fortigates rebooteados > costo de FTD', 'curveball'),
    weakResponse: tc('Debil: "Defender el throughput de FTD sin comparar manzanas-a-manzanas", "Atacar FortiGate directamente", "No reconocer que FortiGate tiene buen throughput para uso basico".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 3,
    text: tc('"Ya tenemos ASA y funciona bien hace 10 anos. ¿Por que migrar a FTD?"', 'curveball'),
    context: tc('Miedo al cambio combinado con "if it aint broke". El cliente tiene ASA 5545-X o similar y no ve urgencia. El SE debe crear urgencia sin sonar alarmista.', 'curveball'),
    strongResponse: tc('Lo entiendo — ASA fue una plataforma excelente. Pero aqui esta lo que ha cambiado en 10 anos:\n\n1. AMENAZAS NUEVAS: Ransomware, zero-days, fileless malware. ASA solo hace ACLs + IPS basico. FTD tiene AMP (Advanced Malware Protection) que incluye sandboxing, reputation, y ML.\n\n2. RENDIMIENTO: ASA 5545 hace ~800 Mbps con IPS. FTD 2110 hace 2 Gbps con IPS + AMP. Tu trafico probablemente ha crecido 5x desde 2014.\n\n3. EOL: ASA 5545-X entra en end-of-sale en [fecha]. Cuando necesites reemplazo de hardware, no hay stock. FTD esta en soporte completo hasta 2030+.\n\n4. CLOUD: Si tienes 1% del trafico en AWS o Azure, necesitas FTDv alli. ASA no tiene version virtual usable.\n\n5. COMPLIANCE: PCI, HIPAA, SOC2 ahora REQUIEREN threat prevention (IPS) + malware defense (AMP). ASA sin AMP no cumple (tecnicamente).\n\nLa migracion ASA -> FTD es sencilla:\n- Usa Cisco Firewall Migration Tool\n- Importa config de ASA en FMC\n- Testing en lab\n- Zero downtime si usas HA\n\nCosto: FTD 2110 = $40K, Threat License = $15K. Costo de breach ransomware = $1.5M. Que prefieres?', 'curveball'),
    weakResponse: tc('Debil: "Simplemente decir `FTD es mas nuevo`", "No comparar caracteristicas especificas", "No abordar EOL", "No mencionar AMP y sandboxing".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 4,
    text: tc('"FMC es demasiado complejo para mi equipo de 3 personas. Prefiero algo mas simple."', 'curveball'),
    context: tc('Objecion de "complejidad operacional". Cliente tiene small security team. El SE debe ofrecer alternativas simples (Meraki, CDO) sin parecer que FMC es dificil de verdad.', 'curveball'),
    strongResponse: tc('Perfecto, aqui esta la respuesta HONESTA:\n\nPara un equipo de 3 personas, FMC hardware es overkill. Tienes dos opciones mejores:\n\n1. MERAKI MX (si tienes multiples branches):\n   - Gestion web, no FMC\n   - Auto-update de policias\n   - No requiere datacenter FMC\n   - Dashboard intuitivo\n   - Costo: ~$5K + cloud subscription\n\n2. CISCO DEFENSE ORCHESTRATOR (CDO):\n   - FMC SaaS en nube\n   - Mismo UI que FMC, pero alojado por Cisco\n   - No necesitas hardware local\n   - Soporte Cisco 24/7\n   - Costo: FTD + CDO subscription (~$1K/mes)\n\n3. SI INSISTEN EN FMC (grandes): Contrata 1 FTE adicional de contractor por 3 meses para "FMC bootcamp"\n\nMi recomendacion para tu equipo de 3 personas: Meraki MX (si tienes branches) o CDO (si tienes FTD en datacenter). No necesitas FMC hardware on-premise.\n\nAhora, aqui esta lo importante: cualquiera que elijas (Meraki, CDO, o FMC), tendrás IPS + AMP + URL Filtering. La complejidad de "cual herramienta use" es menor vs el riesgo de "no tengo IPS y me breach ransomware".', 'curveball'),
    weakResponse: tc('Debil: "Forzar a cliente a usar FMC cuando CDO/Meraki es mejor", "No reconocer que el cliente tiene limitaciones reales", "Vender complejidad como feature".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 5,
    text: tc('"Su throughput de IPS cae 60% cuando habilitan todo. Palo Alto mantiene el rendimiento."', 'curveball'),
    context: tc('Objecion basada en benchmarks que el cliente vio. El SE debe explicar por que FTD es honesto en sus numeros, y Palo Alto no.', 'curveball'),
    strongResponse: tc('Aqui esta lo que esta pasando:\n\nPalo Alto publica "Maximum Throughput with Deep Packet Inspection" = 200 Gbps (ejemplo: PA-5220).\nCisco publica:\n  - Firewall Throughput (sin inspecciones): 1.5 Gbps\n  - IPS Throughput: 600 Mbps (60% del max)\n\nTu reaccion: "Wow, Palo Alto 200 Gbps vs Cisco 600 Mbps = Palo Alto 333x mejor".\n\nLA VERDAD:\nPalo Alto 200 Gbps es "Aggregate Throughput" = mezcla de trafico que va directo (no inspeccionado) + trafico inspeccionado. Es como decir "un coche viaja a 300 km/h" pero 290 km/h es cuando esta en neutal (sin carga).\n\nCisco 600 Mbps IPS = REAL throughput cuando TODAS las politicas de IPS estan activas.\n\nComparacion CORRECTA:\n- PA-5220: 20-30 Gbps real con IPS full\n- FPR-4150: 800 Mbps a 1.2 Gbps con IPS full\n\nDiferente tier de mercado? Sí. Pero 60% caida es HONESTO. Palo Alto OCULTA la caida en marketing rates agregadas.\n\nMi consejo: Pide a Palo Alto que compare PA-5220 IPS-ON vs PA-5220 IPS-OFF. Veras una caida similar.\n\nEn Cisco, somos transparentes: compra el FPR correcto para tu caso de uso IPS + AMP ACTIVO, no para trafico sin inspecciones.', 'curveball'),
    weakResponse: tc('Debil: "Defender la caida del 60% sin explicar por que", "Atacar Palo Alto", "No conocer los numeros reales de ambos vendors".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 6,
    text: tc('"Palo Alto tiene ML inline para detectar zero-days. Cisco necesita sandbox externo."', 'curveball'),
    context: tc('Objecion de "ML nativo vs externo". Cliente cree que ML inline = mejor deteccion. El SE debe explicar los trade-offs.', 'curveball'),
    strongResponse: tc('Excelente punto, vamos a profundizar:\n\nPalo Alto WildFire (ML inline):\n- Analiza binarios en el firewall\n- Ventaja: decision en ~100ms\n- Desventaja: ML model debe caber en el ASIC (limitaciones de tamaño)\n\nCisco AMP (Advanced Malware Protection):\n- Envía muestras sospechosas a Cisco Talos Global Intelligence (cloud)\n- Ventaja: access a 6+ billones de files + ML models gigantes que NO caben en appliance\n- Desventaja: decision en 1-5 segundos\n\nAhora, la VERDAD:\n\n1. Zero-day REAL timeline:\n   - Explorado por criminal: 0-30 dias ANTES de disclosure publico\n   - Durante esos 30 dias: el zero-day esta en el wild, pero NO en Palo Alto WildFire DATABASE\n   - Palo Alto WildFire dice "desconocido" → BLOQUEA (default action)\n   - Cisco AMP TAMBIEN dice "desconocido" → BLOQUEA (default action)\n\n2. La diferencia REAL:\n   - Palo Alto: 95% precision (bajo falso positivos, a costa de falsos negativos)\n   - Cisco: 98% precision (Talos tiene mas contexto historico)\n\n3. Velocidad:\n   - Palo Alto: ~100ms (inline) pero modelo pequeno\n   - Cisco: ~2-5s (cloud) pero modelo grande + Threat Intelligence\n   - En 99% de casos, 5 segundos vs 100ms NO IMPORTA (usuario no lo nota)\n\nMi pregunta: "¿Prefieren decision rapida pero menos precisa, o decision ligeramente mas lenta pero 3% mas precisa?" Para ransomware, esa precision adicional vale la pena.', 'curveball'),
    weakResponse: tc('Debil: "Defender que cloud sandbox es "lento"", "Atacar WildFire sin hechos", "No reconocer que WildFire tiene puntos buenos".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 7,
    text: tc('"Queremos SASE, no otro firewall on-prem. ¿Ustedes tienen solucion SASE pura?"', 'curveball'),
    context: tc('Cliente busca convergencia de seguridad en nube. El SE debe posicionar correctamente Cisco Secure Access (SASE) y aclarar que FTD es para data center, no para SASE.', 'curveball'),
    strongResponse: tc('EXCELENTE pregunta, porque muchos vendors confunden "SASE" con "firewall cloud".\n\nCISCO SASE:\nCisco Secure Access (anteriormente Trustpoint) es SASE puro:\n- Proxy DNS/HTTP/HTTPS cloud-native\n- Zero Trust Identity (AAD/Okta integration)\n- DLP integrado\n- CASB integrado\n- Sin appliance, sin VPN tradicional\n\nAhora, la claridad:\n\n1. SI tu infraestructura es 90% cloud (AWS/Azure) + employees remotos:\n   → USA CISCO SECURE ACCESS + UMBRELLA (DNS) + SECURE ENDPOINT\n   → NO NECESITAS FTD on-prem\n   → Costo: ~$15/user/mes = 800 users = $120K/año\n\n2. SI tienes data center on-prem + cloud + employees remotos:\n   → USA FTD (en DC) + CISCO SECURE ACCESS (para usuarios remotos) + UMBRELLA\n   → "Hybrid SASE": some traffic inspected at edge (FTD), some at cloud (Secure Access)\n\n3. SI compras Secure Access pero TAMBIEN quieres FTD, puedes combinar:\n   → FTD para intrusion prevention en data center\n   → Secure Access para VPN replacement + zero-trust\n   → Resulta en mejor coverage que solo SASE\n\nPregunta importante: "¿Que % de tu trafico es en data center on-prem vs cloud?" Si responden "5% on-prem", entonces SASE puro (Secure Access) es suficiente. Si responden "40% on-prem", entonces hybrid (FTD + Secure Access) es mejor.', 'curveball'),
    weakResponse: tc('Debil: "Proponer FTD cuando cliente claramente quiere SASE", "No conocer Cisco Secure Access", "No reconocer que hay un lugar para ambas en hybrid setup".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 8,
    text: tc('"El licenciamiento de AnyConnect es un laberinto. Plus, Apex, VPN Only... ¿por que tan complicado?"', 'curveball'),
    context: tc('Objecion sobre complejidad del portafolio de AnyConnect. Cliente ve Apex vs Plus vs VPN-Only y no sabe que elegir. El SE debe simplificar sin parecer que Cisco es confuso.', 'curveball'),
    strongResponse: tc('Entiendo la frustracion. Aqui esta lo REAL:\n\nHistoria:\n- AnyConnect 2010-2020: era VPN remoto, punto.\n- Ahora: AnyConnect es "Secure Client Platform" que INCLUYE VPN + EDR + DLP + compliance check\n\nTiering MODERNO:\n\n1. ANYCONNECT APEX (recomendado para 99% de empresas):\n   - Incluye: Secure Mobility (VPN) + Secure Client (EDR) + Network Access Manager + posture compliance\n   - Costo: ~$60/user/año\n   - Mejor valor total\n\n2. ANYCONNECT PLUS (legacy, deprecated):\n   - Incluye: VPN + limited EDR\n   - Costo: ~$40/user/año\n   - Cisco quiere que no lo uses (plan de fin de vida)\n\n3. ANYCONNECT VPN-ONLY (para especialistas):\n   - Incluye: Solo VPN, sin EDR\n   - Costo: ~$20/user/año\n   - Caso: "tengo Crowdstrike EDR, solo necesito VPN de Cisco"\n\nLA RESPUESTA HONESTA:\nSi tienes 500 users remoto, compra:\n- 400 x APEX ($60)\n- 100 x VPN-ONLY ($20) para \"contractor remote con VPN solo\"\nTotal: $26K/año\n\nCuando digo \"laberinto\", reconozco que es justo. Pero es porque AnyConnect EVOLUCIONÓ de \"solo VPN\" a \"plataforma de seguridad cliente\". La complejidad es porque hace MAS cosas, no menos.\n\nMi consejo: 95% de clientes → APEX. Fin.', 'curveball'),
    weakResponse: tc('Debil: "Defender el laberinto sin simplificarlo", "No reconocer que el cliente tiene razon", "Vender Plus o VPN-Only cuando Apex es obvio".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 9,
    text: tc('"Check Point tiene gestion unificada hace 20 anos. FMC no puede manejar mas de 300 sensores."', 'curveball'),
    context: tc('Objecion sobre escalabilidad de FMC. Cliente cree que Check Point Smart Management es superior. El SE debe aclarar los limites de FMC y ofrecer soluciones.', 'curveball'),
    strongResponse: tc('Buena observacion. Check Point Smart Management ESTUVO adelante en los 2000s. Pero aqui esta el estado actual (2026):\n\nLIMITES DE FMC:\n- FMC Standard: ~300 managed sensors\n- FMC High Availability: ~300 per FMC (puedes tener 2x FMC = 600 sensores total)\n- FMC Scale-Out (multiples FMC coordinadas): teoricamente ilimitado, pero pocos clientes lo usan\n\nCheck Point Smart Management:\n- ~1000 managed devices (pero incluye gateway + perimetros + cloud)\n- Pero: interfaz pesada, rendimiento degrada con >500 gateways\n\nAhora, la PREGUNTA CORRECTA:\n"¿Cuantos sensores tienes REALMENTE?"\n- Banco grande: 150 sensores (10 data centers + 140 branches)\n- Retail: 250 sensores (1 central + 200 branches) ← aqui FMC standard basta\n- Telecomunicaciones: 400+ sensores ← aqui necesitas FMC HA\n\nLa REALIDAD:\n- Si tienes >500 sensores, eres AT&T o Telefonica (telecom global)\n- Cisco ha deplorado FMC en clientes >500 sensores? Sí, pero requiere planeacion arquitectonica\n- Check Point? Tambien tiene limitaciones (Smart Management + distribucion geografica = complicado)\n\nSOLUCIONES MODERNAS:\n- Cisco CDO (Cisco Defense Orchestrator): cloud management, sin limites de sensores (comunica via API con multiples FMC)\n- Multi-FMC distributed: cada region/pais tiene su FMC, CDO coordina\n\nPregunta clave: "¿Tienes >300 sensores?" Si dicen "no", FMC standard basta. Si dicen "sí", le dices "perfecto, vamos a diseñar distributed FMC + CDO".', 'curveball'),
    weakResponse: tc('Debil: "Ignorar el limite de 300", "Proponer FMC para 500 sensores sin mencion CDO", "Atacar Check Point sin data".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  },
  {
    id: 10,
    text: tc('"Snort es open source y gratis. ¿Por que pagar a Cisco por algo que es codigo abierto?"', 'curveball'),
    context: tc('Objecion sobre "por que no usar Snort open source". Cliente confunde Snort (engine) con AMP (signatures + sandboxing). El SE debe educar sobre diferencia entre engine y contenido.', 'curveball'),
    strongResponse: tc('Pregunta legitima. Aqui esta la diferencia (crucial):\n\nSNORT = ENGINE (es open source, gratis)\n- Analizador de packets basado en rules\n- Deteccion de patrones conocidos (SQL injection, buffer overflow clasico, etc.)\n- Costo de desarrollar Snort engine desde cero: ~$3M\n- Snort open source: sí, podrias compilar y deployar en tu firewall\n\nAMP (Advanced Malware Protection) = CONTENIDO + INTELIGENCIA (es propietario de Cisco)\n- Snort rules: ~9,000 rules que detectan malware conocido\n- Malware signatures: +100,000 binarios analizados por Talos Global Intelligence cada dia\n- Sandboxing: simulacion de ambiente para ejecucion de malware sospechoso\n- Machine Learning: correlacion entre familias de malware, comportamiento anomalo\n- Threat Intelligence: informacion sobre C&C servers, IPs maliciosas, etc.\n\nEL PROBLEMA DE SNORT OPEN SOURCE:\nSi compilas Snort open source en tu firewall:\n1. Quien escribe/mantiene las 9,000 rules? (Cisco Talos = 300+ ingenieros)\n2. Quien mantiene updated las signatures de malware? (Cisco = 50+ malware researchers)\n3. Quien proporciona inteligencia sobre botnets nuevos? (tienes que descubrirlo tu)\n4. Un ransomware nuevo aparece -> Talos lo analiza en 2 horas -> Snort rules actualizada -> tu Snort open source? Still vulnerable.\n\nCOSTO REAL DE \"GRATIS\":\n- Compilar Snort: 0.5 FTE developer\n- Mantener rules en-house: 2 FTE security researcher\n- Escribir nuevas signatures: imposible sin malware analysis lab\n- Costo: $500K-$1M/año en salarios\n\nCosto Cisco AMP:\n- $500/año por firewall\n- Actualizado automaticamente\n- Acceso a Talos Intelligence\n- Integracion con SecureX\n- 99.8% precision en deteccion\n\nRespuesta final: "Snort engine es gratis. El VALOR esta en las signatures, sandboxing, y threat intelligence. Cisco invierte $100M/año en Talos para mantener eso. Si quieres eso gratis, tendrias que gastar $1M/año en-house."', 'curveball'),
    weakResponse: tc('Debil: "Simplemente decir `es gratis`", "No explicar la diferencia engine vs content", "No comparar TCO de in-house vs Cisco".', 'curveball'),
    scoring: 'Weak +100 / Solid +250 / Brilliant +500'
  }
]; }

// ============================================================
// EXPORT

registerModule({
  id: 'firewall',
  name: 'Secure Firewall',
  fullName: 'Cisco Secure Firewall (FTD/FMC)',
  icon: '🔥',
   color: '#E74C3C',
   proctorCode: 'FW2026',
   get description() { return tc('Domina Secure Firewall: arquitectura FTD/FMC, licenciamiento, VPN, IPS/Malware Defense, troubleshooting y objeciones competitivas.', 'ui'); },
   get pointsName() { return tc('Puntos', 'ui'); },
  data: {
    get quiz() { return getFW_QUIZ_QUESTIONS(); },
    get tickets() { return getFW_TROUBLE_TICKETS(); },
    get briefs() { return getFW_CUSTOMER_BRIEFS(); },
    get curveballs() { return getFW_CURVEBALLS(); }
  },
  get bomRubric() { return [
    { category: tc('Firewall Sizing', 'ui'), points: 25, check: tc('Modelo correcto de FPR/FTDv, throughput con servicios habilitados', 'ui') },
    { category: tc('Alta Disponibilidad', 'ui'), points: 20, check: tc('HA pair o clustering, failover configurado', 'ui') },
    { category: tc('Licenciamiento', 'ui'), points: 25, check: tc('T/TM/TMC correcto, URL si aplica, AnyConnect tier, termino', 'ui') },
    { category: tc('Gestion', 'ui'), points: 15, check: tc('FMC/FMCv/CDO dimensionado correctamente para cantidad de sensores', 'ui') },
    { category: tc('Migracion', 'ui'), points: 15, check: tc('Plan de migracion ASA->FTD, Firewall Migration Tool incluido', 'ui') }
  ]; },
  get categories() { return {
    [tc('Arquitectura', 'ui')]: '#E74C3C', [tc('Licenciamiento', 'ui')]: '#FFD700', [tc('VPN', 'ui')]: '#049FD9',
    [tc('IPS/Malware', 'ui')]: '#9B59B6', [tc('Troubleshooting', 'ui')]: '#FF6600', [tc('Competencia', 'ui')]: '#006847'
  }; }
});
