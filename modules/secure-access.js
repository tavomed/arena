// ============================================================
// MODULE: Cisco Secure Access (SSE / ZTNA)
// ============================================================

function getSA_QUIZ_QUESTIONS() { return [
  {
    id: 'sa-q1', category: tc('Arquitectura', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia principal entre SSE (Security Service Edge) y SASE (Secure Access Service Edge)?', 'quiz'),
    options: [tc('SSE es solo para seguridad web, SASE incluye conectividad WAN', 'quiz'), tc('SSE es el componente de seguridad de SASE', 'quiz'), tc('No hay diferencia, son sinónimos', 'quiz'), tc('SSE es más antiguo que SASE', 'quiz')],
    correct: 1,
    explanation: tc('SSE (Security Service Edge) es el componente de seguridad en la nube de SASE. SASE combina SSE (ZTNA, SWG, CASB, DLP, FWaaS) con SD-WAN para una solucion converged de seguridad + conectividad. Cisco Secure Access es una plataforma SSE dentro del ecosistema SASE.', 'quiz')
  },
  {
    id: 'sa-q2', category: tc('Arquitectura', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuáles son los cinco componentes principales de Cisco Secure Access?', 'quiz'),
    options: [tc('ZTNA, SWG, CASB, Firewall, Antivirus', 'quiz'), tc('ZTNA, SWG, CASB, FWaaS, DLP', 'quiz'), tc('ZTNA, DNS, VPN, Proxy, Antivirus', 'quiz'), tc('ISE, SD-WAN, ZTNA, SWG, CASB', 'quiz')],
    correct: 1,
    explanation: tc('Cisco Secure Access integra: ZTNA (Zero Trust Network Access) para apps privadas, SWG (Secure Web Gateway) para control de internet, CASB (Cloud Access Security Broker) para SaaS, FWaaS (Firewall as a Service) para politicas de red, y DLP (Data Loss Prevention) para proteccion de datos.', 'quiz')
  },
  {
    id: 'sa-q3', category: tc('Arquitectura', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué es un Resource Connector en Cisco Secure Access y dónde se despliega?', 'quiz'),
    options: [tc('Un servidor en la nube de Cisco que valida identidades', 'quiz'), tc('Una VM on-premises o en IaaS que permite acceso a recursos privados desde ZTNA', 'quiz'), tc('Un dispositivo de hardware en el Data Center', 'quiz'), tc('Un modulo de ISE para integración con Secure Access', 'quiz')],
    correct: 1,
    explanation: tc('El Resource Connector (antes llamado App Connector) es una VM ligera que se despliega en la red donde residen los recursos privados (on-prem, AWS, Azure, GCP). Actúa como puente entre los usuarios autenticados en Secure Access cloud y las aplicaciones internas, sin necesidad de VPN tradicional.', 'quiz')
  },
  {
    id: 'sa-q4', category: tc('Arquitectura', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se integra Secure Client con la arquitectura de Secure Access?', 'quiz'),
    options: [tc('Secure Client es solo un VPN tradicional', 'quiz'), tc('Secure Client es el agente unificado que establece túneles ZTNA y aplica políticas SWG/DLP en el endpoint', 'quiz'), tc('Secure Client no se integra; Secure Access usa conexiones directas al navegador', 'quiz'), tc('Secure Client es un componente de ISE, no de Secure Access', 'quiz')],
    correct: 1,
    explanation: tc('Secure Client (evolución de AnyConnect) es el agente unificado instalado en endpoints (Windows, Mac, Linux, iOS, Android). Establece túneles seguros a Secure Access PoPs, autentica usuarios, aplica políticas Zero Trust, y permite acceso clientless (navegador) en paralelo. Diferentes tiers (Advantage/Premier) ofrecen capacidades adicionales como DEM y advanced malware protection.', 'quiz')
  },
  {
    id: 'sa-q5', category: tc('Arquitectura', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es la topología de PoP (Point of Presence) recomendada para una empresa con empleados en 15 países?', 'quiz'),
    options: [tc('1 PoP centralizado en EE.UU. para procesar todo el tráfico', 'quiz'), tc('3-5 PoPs regionales distribuidos geográficamente cerca de hubs de usuarios', 'quiz'), tc('Un PoP por país (15 PoPs)', 'quiz'), tc('Depende solo del número de usuarios, no de geografía', 'quiz')],
    correct: 1,
    explanation: tc('La distribución óptima de PoPs se basa en latencia, no en número absoluto. Para 15 países, típicamente 3-5 PoPs regionales (EMEA, APAC, AMER, etc.) son suficientes. Cisco Secure Access + ThousandEyes permite medir latencia real y steering automático al PoP más cercano. Más PoPs no siempre significa mejor performance si no están bien ubicados.', 'quiz')
  },
  {
    id: 'sa-q6', category: tc('Licenciamiento', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia entre licenciamiento per-user y per-device en Cisco Secure Access?', 'quiz'),
    options: [tc('Per-user es más caro; per-device es mejor para empresas pequeñas', 'quiz'), tc('Per-user se basa en identidades únicas; per-device en cantidad de dispositivos. Per-user es típico en Secure Access', 'quiz'), tc('No hay diferencia; Cisco usa el mismo modelo', 'quiz'), tc('Per-device es obligatorio para ZTNA', 'quiz')],
    correct: 1,
    explanation: tc('Secure Access utiliza modelo per-user basado en identidades únicas auténticadas (juan@empresa.com). Una identidad puede acceder desde múltiples dispositivos con la misma licencia. Esto es más eficiente que per-device para empleados BYOD o con múltiples endpoints. Secure Client Advantage/Premier son per-device adicionales si se requiere DEM o advanced features.', 'quiz')
  },
  {
    id: 'sa-q7', category: tc('Licenciamiento', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué tier de Cisco Secure Access incluye ZTNA + SWG + CASB + DLP?', 'quiz'),
    options: [tc('Secure Access Essentials', 'quiz'), tc('Secure Access Advantage', 'quiz'), tc('Secure Access Premier', 'quiz'), tc('Todos los tiers incluyen todo', 'quiz')],
    correct: 1,
    explanation: tc('Secure Access Advantage es el tier "goldilocks" que incluye todos los componentes principales: ZTNA para acceso Zero Trust, SWG para control web, CASB para seguridad SaaS, y DLP para protección de datos. Essentials es más limitado (básicamente DNS + SWG). Premier agrega Remote Browser Isolation (RBI), advanced sandboxing, y capacidades Premium de threat protection.', 'quiz')
  },
  {
    id: 'sa-q8', category: tc('Licenciamiento', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se incluye ThousandEyes en el licenciamiento de Cisco Secure Access?', 'quiz'),
    options: [tc('ThousandEyes siempre está incluido en todos los tiers', 'quiz'), tc('ThousandEyes es un add-on separado o se bundlea con Secure Client Premier', 'quiz'), tc('ThousandEyes solo funciona en SD-WAN, no con Secure Access', 'quiz'), tc('ThousandEyes reemplaza el monitoreo de Secure Access', 'quiz')],
    correct: 1,
    explanation: tc('ThousandEyes es el Digital Experience Monitoring (DEM) de Cisco. Para Secure Access, se puede: (1) licenciar como add-on separado, o (2) incluir en Secure Client Premier bundle. Proporciona visibilidad hop-by-hop del tráfico del usuario, muy valioso para empresas remotas diagnosticando problemas de ISP o latencia de PoP.', 'quiz')
  },
  {
    id: 'sa-q9', category: tc('Licenciamiento', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuál es la ruta de migración típica de un cliente que usa Cisco Umbrella DNS y quiere consolidar en Secure Access?', 'quiz'),
    options: [tc('Eliminar Umbrella y reemplazar solo con Secure Access ZTNA', 'quiz'), tc('Migrar Umbrella DNS a Secure Access SWG (que incluye DNS/proxy seguro) manteniendo ZTNA para apps privadas', 'quiz'), tc('No se puede migrar; Umbrella y Secure Access son incompatibles', 'quiz'), tc('Umbrella se convierte automáticamente en Secure Access', 'quiz')],
    correct: 1,
    explanation: tc('Ruta de migración: Umbrella DNS (Layer 7 DNS filtering) se consolida en Secure Access SWG (Secure Web Gateway) que tiene capacidades DNS + proxy + URL filtering superiores. Los usuarios siguen siendo protegidos en layer 7, pero ahora en una plataforma unificada. Esto simplifica operaciones y agrupa licencias: un usuario = 1 licencia Secure Access Advantage en lugar de Umbrella + otra herramienta.', 'quiz')
  },
  {
    id: 'sa-q10', category: tc('Licenciamiento', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es la consideración de licenciamiento para un cliente con 5,000 empleados pero solo 2,000 trabajando remotamente regularmente?', 'quiz'),
    options: [tc('Debe comprar 5,000 licencias porque los empleados podrían trabajar remoto en cualquier momento', 'quiz'), tc('Solo necesita 2,000 licencias para los remotos; los oficinistas acceden por ISE/NAC on-prem', 'quiz'), tc('Debe comprar 3,500 licencias (promedio)', 'quiz'), tc('El número exacto depende de la política BYOD y rotación de usuarios', 'quiz')],
    correct: 1,
    explanation: tc('Decisión de licenciamiento estratégica: Si solo 2,000 empleados trabajan remotamente regularmente (con probabilidad de acceso a apps privadas), típicamente se licencia a 2,000 para Secure Access. Los empleados en oficina acceden directamente a la red mediante ISE/NAC on-prem. Esto optimiza presupuesto. Pero si la política permite cualquier empleado trabajar remoto en cualquier momento, considerar 3,500-5,000. Hacer una auditoría de acceso remoto real para justificar el número exacto.', 'quiz')
  },
  {
    id: 'sa-q11', category: tc('ZTNA', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia entre acceso clientless y acceso client-based en ZTNA?', 'quiz'),
    options: [tc('Clientless usa VPN, client-based usa navegador', 'quiz'), tc('Clientless permite acceso via navegador web sin instalar Secure Client; client-based requiere Secure Client instalado en el endpoint', 'quiz'), tc('No hay diferencia; ambos usan Secure Client', 'quiz'), tc('Clientless es más seguro que client-based', 'quiz')],
    correct: 1,
    explanation: tc('ZTNA clientless: El usuario accede via navegador web (portal) sin instalar software. Ideal para acceso ocasional, contractors, o endpoints no confiables. ZTNA client-based: Secure Client instalado en el endpoint; permite acceso a aplicaciones non-web (RDP, SSH, bases de datos). Client-based es más seguro porque aplica posture checks y políticas en el endpoint. Ambos requieren autenticación y MFA.', 'quiz')
  },
  {
    id: 'sa-q12', category: tc('ZTNA', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué es private app publishing en ZTNA?', 'quiz'),
    options: [tc('Publicar la app en internet públicamente', 'quiz'), tc('Configurar una aplicación privada (on-prem o IaaS) para acceso seguro solo a usuarios autorizados via ZTNA, sin exponerla a internet', 'quiz'), tc('Usar aplicaciones de terceros en lugar de propias', 'quiz'), tc('Enviar la app a través de un proxy público', 'quiz')],
    correct: 1,
    explanation: tc('Private app publishing es el núcleo de ZTNA. Una app (ERP, CRM, database) se "publica" dentro del Secure Access portal, sin exponer su IP real a internet. Solo usuarios autenticados en Secure Access con posture checks válidos pueden acceder. El acceso se túnela a través de Secure Access PoP → Resource Connector → app privada. Zero Trust: solo "lo que necesitas, cuando lo necesitas".', 'quiz')
  },
  {
    id: 'sa-q13', category: tc('ZTNA', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se integran los Identity Providers (Entra ID, Okta) con ZTNA en Secure Access?', 'quiz'),
    options: [tc('ZTNA no soporta IdPs externos', 'quiz'), tc('El usuario se autentica en el IdP (Entra ID/Okta) vía SAML/OAuth; Secure Access confía en ese token para autorización ZTNA', 'quiz'), tc('Secure Access duplica las credenciales del IdP localmente', 'quiz'), tc('El IdP solo se usa para auditoría, no para acceso', 'quiz')],
    correct: 1,
    explanation: tc('Integración IdP: Usuario intenta acceder a una app privada en ZTNA → se redirige a Entra ID/Okta para autenticación (MFA, conditional access) → IdP devuelve token SAML/OAuth con claims (grupos, device posture) → Secure Access valida el token y autoriza acceso según políticas ZTNA. Esto centraliza identidad corporativa y permite conditional access avanzado (ej: solo Windows endpoints con antivirus activo).', 'quiz')
  },
  {
    id: 'sa-q14', category: tc('ZTNA', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué son los posture checks en ZTNA y por qué son críticos?', 'quiz'),
    options: [tc('Chequeos de postura física del usuario', 'quiz'), tc('Validaciones de estado del endpoint (antivirus activo, firewall, disco cifrado, S.O. actualizado) ANTES de permitir acceso', 'quiz'), tc('Lo mismo que autenticación de usuario', 'quiz'), tc('Solo se aplican a dispositivos BYOD', 'quiz')],
    correct: 1,
    explanation: tc('Posture checks son políticas Zero Trust que verifican el estado del endpoint ANTES de acceso ZTNA. Ejemplos: "¿Antivirus activo?", "¿Windows Defender en tiempo real?", "¿Disco cifrado con BitLocker?", "¿macOS actualizado?". Si el endpoint no cumple, se deniega acceso o se requiere remediation (actualizar S.O., activar antivirus). Crítico para reducir blast radius si un endpoint es comprometido.', 'quiz')
  },
  {
    id: 'sa-q15', category: tc('ZTNA', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es el flujo completo de autenticación y autorización ZTNA cuando un usuario remoto intenta acceder a una app ERP privada?', 'quiz'),
    options: [tc('Usuario conecta VPN → puede acceder a todo', 'quiz'), tc('Usuario → Secure Client establece túnel a PoP → se autentica en Entra ID → device posture check → policy engine valida grupo AD → túnela a Resource Connector → Connector verifica ACL local en ERP → se autoriza acceso', 'quiz'), tc('Usuario solo proporciona contraseña', 'quiz'), tc('No hay autorización, solo autenticación', 'quiz')],
    correct: 1,
    explanation: tc('Flujo completo ZTNA: (1) Secure Client → PoP más cercano, (2) Usuario autenticado en IdP (Entra ID), (3) Device posture validado (antivirus, firewall, etc.), (4) Policy engine evalúa: grupo AD, ubicación, hora, riesgo del dispositivo, (5) Si aprobado, túnela hacia Resource Connector, (6) Connector hace chequeos locales (source IP del connector vs ACL en ERP), (7) Conexión establecida a app. Si falla cualquier paso, acceso denegado. Zero Trust en cada capa.', 'quiz')
  },
  {
    id: 'sa-q16', category: tc('CASB/DLP', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la diferencia entre CASB inline y CASB API?', 'quiz'),
    options: [tc('Inline es más rápido; API es más seguro', 'quiz'), tc('CASB inline proxy el tráfico SaaS (intercepta en tiempo real); CASB API se conecta a la API de SaaS para auditoría posterior', 'quiz'), tc('No hay diferencia', 'quiz'), tc('Inline solo funciona en navegador; API en aplicaciones de escritorio', 'quiz')],
    correct: 1,
    explanation: tc('CASB inline: Actúa como proxy entre usuario y SaaS (M365, Salesforce, Box). Inspecciona tráfico en tiempo real, bloquea uploads prohibidos, aplica DLP. Requiere proxy PAC o tunnel. CASB API: Se conecta a APIs SaaS (ej: Microsoft Graph para M365) para auditoría, discovery de Shadow IT, y reportes post-acción. Inline da protección proactiva; API da visibilidad retrospectiva. Ideal tener ambas.', 'quiz')
  },
  {
    id: 'sa-q17', category: tc('CASB/DLP', 'quiz'), difficulty: 'easy',
    q: tc('¿Qué es Shadow IT discovery en CASB?', 'quiz'),
    options: [tc('Descubrir empleados trabajando en la sombra (sin permiso)', 'quiz'), tc('Identificar aplicaciones SaaS no autorizadas que empleados usan (Dropbox personal, OneDrive, Gmail personal) para compartir datos corporativos', 'quiz'), tc('Descubrir máquinas virtuales en la nube no autorizadas', 'quiz'), tc('Lo mismo que DLP', 'quiz')],
    correct: 1,
    explanation: tc('Shadow IT discovery es la capacidad de CASB para identificar apps SaaS no oficiales usadas por empleados. Ejemplo: empleado usa Dropbox personal para compartir deck confidencial, o Google Drive personal para datos de cliente. CASB API monitorea M365, Salesforce, AWS APIs para detectar estas prácticas y alertar al equipo de seguridad. Es una visibilidad crítica que el proxy (firewall, SWG) no puede dar porque el tráfico es HTTPS y la app es legítima.', 'quiz')
  },
  {
    id: 'sa-q18', category: tc('CASB/DLP', 'quiz'), difficulty: 'medium',
    q: tc('¿Qué es exact data matching (EDM) en DLP?', 'quiz'),
    options: [tc('Matching de cualquier dato similar a una palabra clave', 'quiz'), tc('Técnica criptográfica que permite identificar exactamente un dato (ej: número de pasaporte de Juan Pérez) sin revelar el dato real al sistema de DLP', 'quiz'), tc('Búsqueda de texto simple en datos', 'quiz'), tc('Lo mismo que full disk encryption', 'quiz')],
    correct: 1,
    explanation: tc('Exact Data Matching (EDM) es una técnica privacidad-preservante que permite DLP proteger datos altamente sensibles sin mantener copias en claro. Ejemplo: tenemos un archivo Excel con números de pasaporte de 500 empleados. En lugar de almacenar esos números en el motor DLP, se crea un hash criptográfico (fingerprint). Cuando un usuario intenta subir datos, DLP compara hashes sin saber los números reales. Si match exacto → bloquea. Cumple privacidad + compliance (GDPR, HIPAA).', 'quiz')
  },
  {
    id: 'sa-q19', category: tc('CASB/DLP', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se configura SaaS tenancy controls en CASB para una empresa con múltiples cuentas M365?', 'quiz'),
    options: [tc('No es posible; CASB no soporta multi-tenancy', 'quiz'), tc('Se configura en CASB para permitir solo la tenant M365 corporativa (tenant-id) y bloquear acceso a otras tenants M365', 'quiz'), tc('Se sincroniza con Active Directory automáticamente', 'quiz'), tc('Se aplica solo a Google Workspace, no a M365', 'quiz')],
    correct: 1,
    explanation: tc('SaaS tenancy control: Empresa A puede tener múltiples M365 tenants (Corp-A tenant para empleados, Corp-A-Partner tenant para partners, etc.). CASB se configura para permitir SOLO Corp-A tenant_id y bloquear acceso a otras tenants. Ejemplo: si un empleado intenta acceder a un M365 personal de un amigo, CASB valida el tenant_id, no coincide, y bloquea. Esto previene data leak a cuentas personales o de terceros.', 'quiz')
  },
  {
    id: 'sa-q20', category: tc('CASB/DLP', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es la relación entre cloud malware scanning en CASB y UEBA (User and Entity Behavior Analytics)?', 'quiz'),
    options: [tc('Son lo mismo', 'quiz'), tc('Cloud malware scanning detecta malware en archivos SaaS; UEBA detecta comportamiento anormal de usuario (ej: descarga 10GB de datos a las 3 AM) — ambos son señales de compromiso', 'quiz'), tc('Solo UEBA es importante; malware scanning es obsoleto', 'quiz'), tc('Son solo para auditoría, no para protección en tiempo real', 'quiz')],
    correct: 1,
    explanation: tc('Cloud malware scanning + UEBA son capas complementarias en CASB: (1) Malware scanning: usuario sube archivo a M365 → CASB escanea con sandbox/antivirus → si es malware, cuarentena/bloquea. (2) UEBA: analiza patrones de usuario (ubicación habitual, horas de trabajo, volumen de datos) → si usuario descarga 100 archivos a las 3 AM desde IP desconocida, UEBA genera alerta (possible account compromise o insider threat). Juntas dan cobertura de seguridad + threat intelligence.', 'quiz')
  },
  {
    id: 'sa-q21', category: tc('Troubleshooting', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es la causa más común de Secure Client tunnel failures?', 'quiz'),
    options: [tc('Falta de cuota de usuario', 'quiz'), tc('Connectividad de red bloqueada entre endpoint y Secure Access PoP (firewall, proxy, ISP), o posture check fallido (antivirus desactivo)', 'quiz'), tc('El usuario no tiene contraseña fuerte', 'quiz'), tc('La licencia de Secure Access expiró', 'quiz')],
    correct: 1,
    explanation: tc('Causas más comunes de tunnel failure en Secure Client: (1) Firewall corporativo/personal bloqueando puerto DTLS al PoP (usa UDP 443 típicamente), (2) Posture check fallido (antivirus no activo, disco no cifrado), (3) IdP down o timeout, (4) Resource Connector en el destino caído o desconectado, (5) Problema de DNS si usa corporativo que bloquea resolución. Diagnóstico: ver logs de Secure Client + dashboard de Secure Access + telemetría de ThousandEyes.', 'quiz')
  },
  {
    id: 'sa-q22', category: tc('Troubleshooting', 'quiz'), difficulty: 'easy',
    q: tc('¿Cómo se diagnostica si un issue es de DNS vs conectividad en Secure Access?', 'quiz'),
    options: [tc('DNS y conectividad son lo mismo', 'quiz'), tc('Hacer ping a la IP del PoP; si no responde, es conectividad. Si responde pero app no carga, es DNS de la app.', 'quiz'), tc('Revisar logs de Secure Client; DNS se reporta diferente a conectividad (Connection timeout vs DNS resolution failed)', 'quiz'), tc('No se puede diagnosticar sin contactar soporte Cisco', 'quiz')],
    correct: 2,
    explanation: tc('Diagnóstico diferencial: (1) DNS resolution failed → usuario intenta acceder app.empresa.com, Secure Access no puede resolver nombre → check resolutores DNS configurados en Secure Access (debe ser corporativo o Umbrella). (2) Connection timeout / Connection refused → DNS resuelve OK, pero no hay respuesta desde la app → check Resource Connector status, firewall rules entre Connector y app, o que la app esté escuchando en el puerto. Logs de Secure Client distinguen claramente entre errores DNS y conectividad.', 'quiz')
  },
  {
    id: 'sa-q23', category: tc('Troubleshooting', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuál es el síntoma típico cuando una política ZTNA no se aplica correctamente?', 'quiz'),
    options: [tc('Usuario no puede acceder a ninguna app', 'quiz'), tc('Usuario puede acceder a la app pero ve timeout o recibe error luego de 30 segundos', 'quiz'), tc('Usuario autenticado pero policy engine dice "no policy match" — revisar device group, ubicación, posture', 'quiz'), tc('Solo afecta usuarios en móvil', 'quiz')],
    correct: 2,
    explanation: tc('Síntoma clásico de política no aplicable: usuario se autentica OK en Entra ID, posture check pasa, pero Secure Access dashboard muestra "Authorized" pero tráfico no alcanza la app. Causa: política ZTNA configurada requiere "Windows + TPM + Disk encryption", pero usuario está en Mac sin TPM. O política requiere "corporate network", pero usuario está en hotel. Revisar: device groups en IdP, location/IP ranges configurados, posture requirements. Ajustar política o device posture.', 'quiz')
  },
  {
    id: 'sa-q24', category: tc('Troubleshooting', 'quiz'), difficulty: 'medium',
    q: tc('¿Cómo se diagnostica si split tunneling es la causa de que un usuario no vea tráfico SWG?', 'quiz'),
    options: [tc('Split tunneling es siempre mala idea', 'quiz'), tc('Si split tunneling está activo, solo tráfico a recursos ZTNA publicados va por Secure Access; el resto (internet) es directo del endpoint. Si usuario intenta acceso web y no ve protección SWG, verificar si ese tráfico está en la tabla de split (excluded routes)', 'quiz'), tc('Split tunneling no afecta SWG', 'quiz'), tc('Es un problema de firewall, no de split tunneling', 'quiz')],
    correct: 1,
    explanation: tc('Split tunneling en Secure Access/Secure Client: admin configura que SOLO tráfico a apps ZTNA privadas va por Secure Access tunnel, el tráfico internet es directo. Síntoma: usuario intenta acceso a www.ejemplo.com y espera ver SWG blocking, pero ve página directamente sin protección. Causa: esa ruta está en excluded routes de split tunneling. Solución: agregar www.ejemplo.com a "force tunnel" routes para que pase por SWG, o desabilitar split tunneling si se quiere inspeccionar todo. Tradeoff: split tunneling reduce latencia internet pero reduce visibilidad SWG.', 'quiz')
  },
  {
    id: 'sa-q25', category: tc('Troubleshooting', 'quiz'), difficulty: 'hard',
    q: tc('¿Cómo se resuelve un conflict entre PAC file del navegador corporativo y Secure Access proxy settings?', 'quiz'),
    options: [tc('Ignorar PAC, Secure Access siempre predomina', 'quiz'), tc('PAC file corporativo típicamente apunta a proxy local; Secure Access necesita interceptar tráfico. Solución: actualizar PAC para incluir Secure Access PoP como proxy fallback, o deshabilitar PAC y usar Secure Client para tunnel completo', 'quiz'), tc('Es un error; no se pueden usar juntos', 'quiz'), tc('Contactar Microsoft Edge team', 'quiz')],
    correct: 1,
    explanation: tc('Conflicto PAC file: Navegador corporativo usa PAC (proxy.auto.config) que apunta a proxy.empresa.com. Pero Secure Access SWG necesita interceptar tráfico HTTPS para DLP/threat protection. Soluciones: (1) Actualizar PAC para detectar destino y enrutar a Secure Access PoP si es una app protegida, (2) Usar Secure Client en modo "full tunnel" donde TODO el tráfico va por Secure Client (ignora PAC), (3) Desabilitar PAC en navegador si Secure Client está activo. Recomendación: full tunnel + Secure Client es más limpio que mezclar PAC + proxy manual.', 'quiz')
  },
  {
    id: 'sa-q26', category: tc('Competencia', 'quiz'), difficulty: 'easy',
    q: tc('¿Cuál es el principal diferenciador de Cisco Secure Access vs Zscaler ZIA+ZPA?', 'quiz'),
    options: [tc('Precio más bajo', 'quiz'), tc('Integración nativa con ecosistema Cisco (SD-WAN, ISE, ThousandEyes, XDR) para steering inteligente, DEM, y correlación de seguridad', 'quiz'), tc('Más PoPs globales', 'quiz'), tc('Mejor soporte para iOS', 'quiz')],
    correct: 1,
    explanation: tc('Diferenciador clave Cisco: Zscaler opera como overlay aislado (ZIA + ZPA son silos separados). Cisco integra Secure Access con SD-WAN (Viptela) para steering de tráfico inteligente, ISE on-prem para contexto de identidad enriquecido, ThousandEyes para DEM integrado, y SecureX/XDR para correlación de amenazas. Un cliente con infraestructura Cisco existente obtiene converged operations, reduciendo complejidad y OpEx.', 'quiz')
  },
  {
    id: 'sa-q27', category: tc('Competencia', 'quiz'), difficulty: 'medium',
    q: tc('¿Por qué Netskope es considerado líder en CASB y cómo se posiciona Cisco Secure Access contra Netskope?', 'quiz'),
    options: [tc('Netskope es más caro; Cisco es siempre mejor', 'quiz'), tc('Netskope es CASB-first (CASB + SWG); Cisco es SSE converged (ZTNA + SWG + CASB + DLP + FWaaS). Netskope tiene CASB más maduro, pero Cisco ofrece 5 funciones en 1 plataforma, potencialmente menor TCO', 'quiz'), tc('Cisco y Netskope son idénticos', 'quiz'), tc('Netskope solo funciona en Europa', 'quiz')],
    correct: 1,
    explanation: tc('Posicionamiento Cisco vs Netskope: Netskope comenzó como CASB puro y tiene una herencia fuerte en Shadow IT discovery, UEBA, cloud access control. Cisco Secure Access es converged SSE que integra CASB como 1 de 5 pilares. Estrategia de venta: si cliente necesita CASB advanced + UEBA premium, Netskope puede ser mejor. Si cliente busca consolidar ZTNA + SWG + CASB + DLP en 1 plataforma con management unificado, Cisco gana. Batalla táctica: PoC demostrando TCO agregado (licencias Cisco 1x vs Netskope + otra herramienta para ZTNA).', 'quiz')
  },
  {
    id: 'sa-q28', category: tc('Competencia', 'quiz'), difficulty: 'medium',
    q: tc('¿Cuál es la debilidad de Palo Alto Prisma Access comparado con Cisco Secure Access?', 'quiz'),
    options: [tc('Palo Alto no tiene SWG', 'quiz'), tc('Palo Alto Prisma es más NGFW-centric (heredado de Palo Alto Networks firewall); Cisco Secure Access es cloud-native SSE. Prisma requiere más configuración de políticas estilo firewall; Secure Access es más user/identity-centric. Además, Cisco ofrece SD-WAN integrado (Viptela) que Prisma no tiene equivalente', 'quiz'), tc('Cisco no tiene competencia con Palo Alto', 'quiz'), tc('Palo Alto es solo para data centers', 'quiz')],
    correct: 1,
    explanation: tc('Análisis competitivo Palo Alto: Palo Alto Networks viene del mundo firewall, Prisma Access es su SSE. La debilidad: políticas de Prisma son "network-first" (reglas de firewall tradicionales), no "identity-first". Cisco Secure Access es identity-first (quién eres + dónde estás + posture + grupo + hora = decisión). Además, Palo Alto carece de equivalente a Viptela SD-WAN integrado. Para cliente con ISE + Viptela existente, migración a Secure Access es natural. Para cliente Palo Alto existente, menos natural porque Prisma no integra tan bien con SD-WAN de terceros.', 'quiz')
  },
  {
    id: 'sa-q29', category: tc('Competencia', 'quiz'), difficulty: 'hard',
    q: tc('¿Cómo responder a una objeción: "Zscaler tiene 150+ PoPs, Cisco solo 30. No puedo confiar en su cloud por tamaño"?', 'quiz'),
    options: [tc('Inflar el número de PoPs de Cisco', 'quiz'), tc('Transparencia sobre número de PoPs (Cisco 30+), pero desplazar a calidad: (1) medir latencia real con PoC, si <20ms es irrelevante cantidad, (2) ThousandEyes integrado da DEM hop-by-hop que Zscaler no tiene, (3) Cisco SD-WAN steering es mas inteligente que PAC files de Zscaler, (4) una empresa típica necesita 5-8 PoPs bien ubicados, no 150', 'quiz'), tc('Cambiar a otro tema', 'quiz'), tc('No tengo respuesta', 'quiz')],
    correct: 1,
    explanation: tc('Objeción de escala de infraestructura cloud — respuesta fuerte: (1) Transparencia: Cisco 30+, Zscaler 150+ PoPs. No mentir. (2) Redirigir a lo que importa: latencia real, no cantidad. Proponer PoC midiendo latencia usuario → PoP más cercano con ThousandEyes. Si <20ms, performance es idéntica. (3) Diferenciador Cisco: ThousandEyes DEM integrado permite ver ruta de cada paquete. Zscaler requiere Zscaler Digital Experience add-on (más caro, menos integrado). (4) Realidad operativa: 5-8 PoPs bien estratégicos PoP cerca de hubs geográficos > 150 PoPs mal ubicados. Ejemplo: Tech empresa en USA, Europa, APAC necesita AMER PoP (Dallas/Virginia), EMEA PoP (Londres/Frankfurt), APAC PoP (Singapur/Sydney) = 3-5 PoPs suficientes. Zscaler vende granularidad; Cisco vende simplicidad + integración.', 'quiz')
  },
  {
    id: 'sa-q30', category: tc('Competencia', 'quiz'), difficulty: 'hard',
    q: tc('¿Cuál es la ventaja de Cisco en Gartner Magic Quadrant para SSE/SASE que otros competidores no pueden replicar fácilmente?', 'quiz'),
    options: [tc('Mejor UX que Zscaler', 'quiz'), tc('Integración nativa con ecosistema Cisco existente: SD-WAN (Viptela), ISE (on-prem identity), ThousandEyes (DEM), Secure Endpoint (EDR), Duo (MFA). Un cliente Cisco puede consolidar todo bajo SecureX/XDR platform. Competidores deben integrarse via APIs externas', 'quiz'), tc('Soporte más rápido', 'quiz'), tc('Precio más competitivo', 'quiz')],
    correct: 1,
    explanation: tc('Ventaja sostenible Cisco en Gartner MQ SSE: Cisco ofrece "converged platform" con integración nativa, no silo. Un cliente con ISE campus, Viptela SD-WAN, y Duo MFA puede reemplazar VPN + Umbrella + ASA con Secure Access + Secure Client, todo steered por Viptela inteligentemente, monitoreado por ThousandEyes, correlacionado con XDR. Zscaler/Netskope/Palo Alto compiten punto-a-punto (¿quién tiene mejor SWG? ¿mejor CASB?), pero no tienen el ecosystem glue. TCO de Cisco es menor para cliente Cisco-native, OpEx es menor porque 1 platform + 1 pane of glass (SecureX). Es la razón principal por la que Cisco en MQ quadrant de liderazgo.', 'quiz')
  }
]; }

// ============================================================
// CONTENT: Cisco Secure Access (SSE / ZTNA)
// Trouble Tickets, Customer Briefs, and Zona Mixta Scenarios
// ============================================================

function getSA_TROUBLE_TICKETS() { return [
  {
    id: 'SA-TKT-001',
    title: tc('App privada ZTNA inaccesible — Resource Connector no instalado/conectado', 'ticket'),
    severity: 'critical',
    vertical: tc('Tecnologia', 'ticket'),
    domain: tc('ZTNA', 'ticket'),
    scenario: tc('La empresa TechSoft configuro Secure Access ZTNA para una app interna (servicio web en 192.168.10.50:8443). Los usuarios remotos con Cisco Secure Client instalado reportan "Resource unreachable" al intentar conectar. El dashboard muestra el usuario autenticado pero sin trafico hacia el recurso.', 'ticket'),
    symptoms: `Secure Access Dashboard:
  User: maria.torres@techsoft.com
  Status: Authenticated ✓
  ZTNA Resource: WebApp-Internal (192.168.10.50:8443)
  Bytes Sent: 0 | Bytes Received: 0
  Last Connection Attempt: 2025-03-26 14:32:15 UTC
  Error Code: RC_UNREACHABLE

Secure Client Log:
  [14:32:10] ZTNA Tunnel established to Dallas PoP
  [14:32:12] Attempting to reach WebApp-Internal via Resource Connector
  [14:32:42] Error: Backend connection timeout (30s threshold)
  [14:32:42] Resource Connector status: OFFLINE or UNAVAILABLE

Network Trace (tcpdump):
  Packets sent to 192.168.10.50:8443 = 0
  Packets received from 192.168.10.50:8443 = 0`,
    hint: tc('Verifica si el Resource Connector (el puente entre Secure Access cloud y el servidor on-prem) esta instalado, ejecutandose y conectado. Sin el conector, la cloud no puede alcanzar recursos internos.', 'ticket'),
    question: tc('Cual es la causa raiz probable y cuales son los pasos de diagnostico?', 'ticket'),
    solution: tc(`1. VERIFICAR CONECTIVIDAD DEL RESOURCE CONNECTOR:
   - Ingresar a Secure Access Console > Resources > App Connectors
   - Buscar el conector asignado a WebApp-Internal
   - Estado debe ser "Connected" (verde). Si esta "Disconnected" o "Unhealthy", es el problema

2. VERIFICAR RED DEL CONECTOR:
   - SSH al servidor donde esta el Resource Connector
   - Ejecutar: telnet 192.168.10.50 8443
   - Si timeout: firewall entre conector y app esta bloqueando el puerto

3. REVISAR FIREWALL RULES:
   - Permitir trafico desde IP del conector a 192.168.10.50:8443
   - Permitir trafico outbound desde conector a Secure Access cloud (puerto 443)
   - El conector inicia conexiones salientes hacia el cloud

4. VERIFICAR CONFIGURACION DE RECURSO:
   - En Secure Access Console, confirmar que la app esta mapeada al conector correcto
   - Verificar que el puerto en el recurso (8443) coincide con la configuracion

5. REINICIAR CONECTOR SI ES NECESARIO:
   - Docker: docker restart cisco-app-connector
   - VM: systemctl restart cisco-app-connector`, 'ticket'),
    licensingAngle: tc('Secure Access Essentials permite ZTNA basico con Resource Connectors sin costo adicional de conectores. Advantage agrega DLP en trafico ZTNA. Premier agrega Remote Browser Isolation para apps que requieren aislamiento.', 'ticket'),
    points: 500
  },

  {
    id: 'SA-TKT-002',
    title: tc('SWG bloquea aplicacion SaaS legitima (Salesforce) — SSL inspection quiebra la app', 'ticket'),
    severity: 'high',
    vertical: tc('Ventas', 'ticket'),
    domain: tc('SWG/SSL Inspection', 'ticket'),
    scenario: tc('Equipo de Ventas de GlobalTech no puede acceder a Salesforce desde la oficina. El navegador muestra error SSL certificate untrusted. En Secure Access logs aparece "SSL certificate validation failed" para salesforce.com. El equipo en home office SIN Secure Access cliente (usando proxy diferente) accede sin problemas.', 'ticket'),
    symptoms: `Browser Error:
  Your connection is not private
  NET::ERR_CERT_AUTHORITY_INVALID
  salesforce.com
  
Secure Access Gateway Log (SWG):
  [2025-03-26 14:45:22] User: carlos.mendez@globaltech.com
  [2025-03-26 14:45:22] Domain: login.salesforce.com
  [2025-03-26 14:45:22] Action: SSL Inspection Enabled
  [2025-03-26 14:45:23] Certificate Chain Validation: FAILED
  [2025-03-26 14:45:23] Reason: Certificate pinning detected (cert mismatch on re-inspection)
  [2025-03-26 14:45:23] Block: SSL certificate validation error
  
Client Trace:
  Request: CONNECT login.salesforce.com:443
  Status: 403 Forbidden
  Reason: Certificate validation failed during SSL inspection proxy intercept`,
    hint: tc('Algunas aplicaciones SaaS (especialmente Salesforce, Google Workspace, Microsoft Teams) usan certificate pinning o validacion estricta. El proxy SSL inspection reemplaza el certificado y causa fallo. Necesitas una regla de bypass para apps con certificate pinning.', 'ticket'),
    question: tc('Por que SSL inspection funciona en general pero quiebra ciertas apps? Como se resuelve sin desactivar SSL inspection completamente?', 'ticket'),
    solution: tc(`1. ENTENDER EL PROBLEMA:
   - SSL Inspection intercepta HTTPS reemplazando el certificado con el del proxy
   - Apps con certificate pinning (Salesforce, Teams, AWS Console) rechazan certs reemplazados
   - No es bloqueo de contenido, es fallo de validacion SSL

2. CREAR BYPASS RULE PARA SALESFORCE:
   - Secure Access Console > Policies > SSL Inspection Bypass
   - Agregar dominio: login.salesforce.com
   - Agregar dominio: *.salesforce.com
   - Agregar dominio: api.salesforce.com
   - Action: Do Not Inspect
   - Nota: Trafico a Salesforce pasa sin SSL inspection, pero sigue siendo visible con SNI

3. LISTAR APPS QUE NECESITAN BYPASS:
   - Microsoft Teams (teams.microsoft.com, *.microsoft.com)
   - Google Workspace (gmail.com, drive.google.com)
   - AWS Console (console.aws.amazon.com)
   - Slack (slack.com)
   - Cualquier app con certificate pinning strict

4. MANTENER SSL INSPECTION ACTIVO PARA EL RESTO:
   - Esto permite seguir inspeccionando malware, DLP, categorias web

5. MONITOREAR TRAFICO BYPASEADO:
   - Seguir registrando conexiones a dominios bypaseados en logs
   - Aplicar DLP a nivel DNS si es posible`, 'ticket'),
    licensingAngle: tc('SWG esta incluido en Secure Access Essentials. SSL Inspection es basico. Para DLP avanzado sobre trafico HTTPS (incluso en bypass), se necesita Advantage. Premier agrega sandboxing de descargas.', 'ticket'),
    points: 500
  },

  {
    id: 'SA-TKT-003',
    title: tc('Politica DLP no detecta uploads de tarjetas de credito a Google Drive personal', 'ticket'),
    severity: 'high',
    vertical: tc('Finanzas/PCI', 'ticket'),
    domain: tc('DLP', 'ticket'),
    scenario: tc('Farmacia Innovacion MX implemento DLP en Secure Access para detectar numeros de tarjeta de credito (requisito COFEPRIS). Un empleado sube accidentalmente un archivo CSV con 500 tarjetas a Google Drive personal. DLP no genero alerta. Cuando se descubrio la fuga (el archivo se compartio), ya estaba expuesto 3 dias.', 'ticket'),
    symptoms: `DLP Policy Configuration:
  Policy Name: "Block Credit Card Data"
  Enabled: Yes
  Data Pattern: Keyword-based regex
  Pattern: "\\b[0-9]{4}[\\s-]?[0-9]{4}[\\s-]?[0-9]{4}[\\s-]?[0-9]{4}\\b"
  Action: Alert (not Block)
  
Upload Event:
  User: jose.garcia@farmacia.mx
  Destination: Google Drive (personal account)
  File: "credit_cards_batch_03_2025.csv"
  File Size: 2.3 MB
  DLP Detection: NO MATCH / IGNORED
  
Reason for Miss:
  - File format: CSV (plain text)
  - File content: 500 credit card numbers formatted as: "4532,1234,5678,9999"
  - DLP Pattern expected: "4532-1234-5678-9999" or "4532 1234 5678 9999"
  - CSV format con comas no coincide con regex esperado
  - DLP apenas vio "anomalo pero no es un match exacto" → no alerto

Actual File Sample:
  "credit_card,cvv,exp"
  "4532123456789999,123,12/25"
  "4111111111111111,456,10/26"
  (400 lineas mas...)`,
    hint: tc('DLP basado solo en regex/keywords tiene falsos negativos. Las tarjetas en CSV con comas en lugar de guiones no coinciden con el patron. Necesitas motores DLP mas avanzados: exact data matching, fingerprinting o sandbox.', 'ticket'),
    question: tc('Cual es la limitacion de la politica DLP actual y como se configura correctamente para PCI compliance?', 'ticket'),
    solution: tc(`1. PROBLEMA CON DLP KEYWORD-BASED:
   - Regex solo busca patrones exactos (guiones, espacios)
   - CSV, JSON u otros formatos pueden burlar el regex
   - No hay contexto (ej: "es realmente una tarjeta o solo numeros aleatorios?")

2. MEJORAR A EXACT DATA MATCHING (Secure Access Advantage/Premier):
   - Secure Access no expone exact data matching directamente como Netskope
   - Alternativa: usar Integration con Cisco Secure Data Exfiltration (SDE) si disponible
   - O integrar con CASB backend para inspection de payloads

3. CONFIGURAR CORRECTAMENTE EN SECURE ACCESS:
   - Console > Policies > DLP > Create/Edit Policy
   - Cambiar Detection Method a "Advanced Pattern" (si existe)
   - Agregar MULTIPLES patrones para formatos comunes:
     a) "[0-9]{4}[-\\s]?[0-9]{4}[-\\s]?[0-9]{4}[-\\s]?[0-9]{4}"
     b) "[0-9]{4}[,]?[0-9]{4}[,]?[0-9]{4}[,]?[0-9]{4}" (CSV format)
     c) "4[0-9]{15}|5[1-5][0-9]{14}|3[47][0-9]{13}" (BIN-based Visa/Mastercard/Amex)

4. AGREGAR DICCIONARIOS PREDEFINIDOS:
   - Si Secure Access ofrece, usar Built-in Dictionary "Payment Cards"
   - Esto suele cubrir multiples formatos

5. CAMBIAR ACTION DE ALERT A BLOCK:
   - Seleccionar "Block Upload" para Google Drive, Dropbox, OneDrive
   - Para apps legitimas internas (SAP, contabilidad), usar "Alert + Log"

6. IMPLEMENTAR SANDBOX PARA VALIDAR:
   - Archivos que disparan DLP pueden enviarse a sandbox (si Premier)
   - Reduce falsos positivos: si es troyan disfrazado de CSV, sandbox lo detecta

7. AUDITAR ARCHIVOS HISTORICOS:
   - Google Workspace admin console: Cloud Search
   - Buscar numeros de tarjeta en archivos compartidos
   - Recuperar y eliminar expuestos`, 'ticket'),
    licensingAngle: tc('DLP basico incluido en Secure Access Advantage. Patrones simples (regex keyword-based) son limitados. Para Exact Data Matching, PII fingerprinting y sandbox-based detection, se requiere Secure Access Premier. Para COFEPRIS compliance, se recomienda Premier + Secure Data Exfiltration integration.', 'ticket'),
    points: 500
  },

  {
    id: 'SA-TKT-004',
    title: tc('Secure Client no establece tunel ZTNA — proxy corporativo y DNS interfieren', 'ticket'),
    severity: 'critical',
    vertical: tc('Corporativo', 'ticket'),
    domain: tc('Client/Proxy', 'ticket'),
    scenario: tc('Empresa LogisticaPro implemento Secure Access para empleados remotos. Despues de instalar Cisco Secure Client, usuarios reportan "Cannot connect to Secure Access". El proxy corporativo PAC file y DNS local no estan resolviendo el endpoint cloud correctamente.', 'ticket'),
    symptoms: `Secure Client Status:
  Connection Status: DISCONNECTED
  Error: "Cannot reach Secure Access cloud"
  
Secure Client Log:
  [09:15:32] Initializing Secure Client...
  [09:15:33] Resolving dns.secure.example.com...
  [09:15:33] DNS Resolution: FAILED
  [09:15:33] Attempting to resolve via local proxy PAC...
  [09:15:34] Proxy PAC returned: "PROXY 10.0.0.50:8080"
  [09:15:35] Attempting connection through proxy 10.0.0.50:8080
  [09:15:38] Proxy authentication required
  [09:15:42] Authentication timeout (no credentials provided)
  [09:15:42] Retrying direct DNS resolution...
  [09:15:47] Still cannot resolve cloud endpoint
  [09:15:47] ERROR: No valid connection path to Secure Access cloud
  
Network Trace:
  DNS Query: dns.secure.example.com
  Response: NXDOMAIN (domain not found)
  Proxy Query: Failed (PAC script not accessible)
  Direct Route to Cloud IP: Timeout
  
System Network Config:
  - Corporate DNS: 10.0.0.200 (non-public)
  - Proxy PAC URL: http://proxy.corp.internal/wpad.dat
  - PAC file: Redirects *.example.com to proxy 10.0.0.50:8080
  - Secure Client cloud endpoint: dns.secure.example.com:443
  - Cloud endpoint IP: 52.165.123.45 (non-resolvable locally)`,
    hint: tc('Secure Client necesita resolver el endpoint cloud directamente o via proxy. Si el proxy PAC no conoce la ruta, o DNS local no resuelve la nube publica, el cliente no puede conectar. Necesita split-DNS o proxy bypass para endpoints Secure Access.', 'ticket'),
    question: tc('Como habilitar Secure Client en ambiente con proxy corporativo + DNS privado?', 'ticket'),
    solution: tc(`1. ENTENDER LOS PROBLEMAS:
   - DNS corporativo (10.0.0.200) no resuelve dominios Secure Access (son publicos)
   - Proxy PAC esta interceptando trafico a dns.secure.example.com
   - Cliente falla porque no puede alcanzar el cloud

2. CONFIGURAR SPLIT DNS (RECOMENDADO):
   - En Secure Client settings o via MDM (Meraki/Intune):
   - Configurar "Secure DNS Bypass" para dominios Secure Access
   - Ejemplo: dns.secure.example.com -> usar Google DNS 8.8.8.8 instead de 10.0.0.200
   - Esto permite resolver el endpoint cloud sin pasar por DNS corporativo

3. CONFIGURAR PROXY BYPASS PARA SECURE ACCESS:
   - En proxy PAC corporativo, agregar excepcion:
   - if (shExpMatch(host, "*.secure.example.com")) return "DIRECT";
   - if (shExpMatch(host, "52.165.0.0/16")) return "DIRECT"; (rango IP de Secure Access)
   - Esto evita que trafico Secure Access pase por proxy corporativo

4. CONFIGURAR SECURE CLIENT SETTINGS:
   - Si no hay MDM, manualmente en cliente:
   - Open Secure Client > Preferences > Network
   - Enable "Direct Connection" para dominios cloud-native
   - Disable proxy for Secure Access endpoints

5. SI DEBE PASAR POR PROXY (requisito corporativo):
   - Configurar proxy auth en Secure Client
   - Usar single-sign-on (SPNEGO) si proxy lo soporta
   - O pre-configurar credenciales via MDM (no manual)

6. VALIDAR DNS DESDE CLIENTE:
   - nslookup dns.secure.example.com 8.8.8.8 (debe resolver a IP publica)
   - nslookup dns.secure.example.com 10.0.0.200 (probablemente falle)

7. MONITOREAR CONECTIVIDAD:
   - Ping a 52.165.123.45:443 (debe responder)
   - Traceroute a endpoint cloud (verificar no pasa por proxy)`, 'ticket'),
    licensingAngle: tc('Secure Client esta incluido con cualquier tier de Secure Access (Essentials/Advantage/Premier). Split DNS y proxy bypass son features basicos del cliente. Para deployment a escala, se recomienda Meraki Systems Manager o Intune para push de configuracion centralizada.', 'ticket'),
    points: 500
  },

  {
    id: 'SA-TKT-005',
    title: tc('Usuarios evitan Secure Access usando DoH (DNS over HTTPS) — politica DNS incompleta', 'ticket'),
    severity: 'medium',
    vertical: tc('Educacion', 'ticket'),
    domain: tc('DNS Security / DoH', 'ticket'),
    scenario: tc('Universidad LATAM implemento Secure Access SWG + DNS filtering para estudiantes, bloqueando acceso a sitios de gaming, videos, redes sociales. Estudiantes descubren que pueden usar DoH (Google DNS over HTTPS: dns.google, o Cloudflare: 1.1.1.1) para saltarse el filtrado. El filtro DNS solo cubre UDP/53 tradicional.', 'ticket'),
    symptoms: `Secure Access DNS Policy:
  Filtering Enabled: Yes
  Categories Blocked: Gaming, Social Media, Streaming
  Policy Type: DNS-Layer Security (UDP:53 only)
  
Student Workaround:
  Instead of: nslookup twitch.tv (blocked by policy)
  Student does: curl https://dns.google/resolve?name=twitch.tv
  Result: DNS resolution completes via HTTPS, bypasses policy
  
Traffic Flow:
  Traditional DNS (BLOCKED): Client -> 53/UDP -> Secure Access DNS -> BLOCKED
  DoH (ALLOWED): Client -> 443/HTTPS -> Google DNS -> ALLOWED
  
Network Monitor:
  DoH Traffic: https://dns.google:443
  Protocol: TLS 1.3
  Query: twitch.tv
  Response: IP resolved, access granted`,
    hint: tc('DoH encapsula queries DNS en HTTPS (puerto 443). La politica DNS que solo monitorea 53/UDP no puede ver ni bloquear DoH. Necesitas bloquearlo a nivel de aplicacion (detectar resolver public) o controlar en el cliente.', 'ticket'),
    question: tc('Como se puede bloquear DoH sin romper acceso legitimo a HTTPS?', 'ticket'),
    solution: tc(`1. ENTENDER LIMITACIONES DE DNS FILTER UDP:
   - DNS tradicional: UDP:53 (visible, bloqueadizo)
   - DoH: HTTPS:443 encapsulado (invisible a DNS layer)
   - Firewall solo ve "conexion a dns.google:443" — no diferencia de HTTPS normal

2. BLOQUEAR DOMINIOS DoH A NIVEL DE APLICACION (Secure Access SWG):
   - Secure Access Console > Policies > Web Access Control
   - Create Rule: Block DoH Resolvers
   - Destinaciones a bloquear:
     * dns.google
     * 1.1.1.1 (Cloudflare DNS)
     * 1.0.0.1 (Cloudflare DNS)
     * dns.cloudflare.com
     * quad9.net
   - Action: Block (no permite acceso a estos dominios)
   - Exception: Si la institucion necesita Cloudflare para otros servicios, ser especifico

3. IMPLEMENTAR DNS FILTERING A NIVEL DE CLIENTE (MEJOR):
   - Usar Secure Client + Mobile Device Management (MDM)
   - Forzar DNS via Cisco Umbrella registrados en cliente
   - Chromebook/Mobile: Configurar mediante Knox/Google Workspace policies
   - Deshabilitar capacidad de cambiar DNS manualmente en dispositivo

4. DETECTAR DoH TRAFFIC (avanzado):
   - Secure Access Premier + DEM (si disponible)
   - Identificar conexiones HTTPS a dns.google, cloudflare, etc.
   - Correlacionar con intentos de acceso a categorias bloqueadas

5. EDUCAR A USUARIOS:
   - Explicar politica de acceso a internet en campus
   - Notificar que intentos de bypass generan ticket de disciplina

6. PARA EDUCACION SUPERIOR (RECOMENDADO):
   - Permitir acceso a internet con filtrado basado en categoria (no total bloqueo)
   - Blocar solo sitios maliciosos conocidos, no categorias completas
   - Enfoque menos restrictivo reduce motivacion para bypass`, 'ticket'),
    licensingAngle: tc('DNS filtering basico incluido en Secure Access Essentials con Umbrella DNS. Deteccion avanzada de DoH requiere Premier + DEM. Control a nivel de cliente via Secure Client es Essentials+. MDM (Meraki, Intune) es separado pero integrable.', 'ticket'),
    points: 500
  },

  {
    id: 'SA-TKT-006',
    title: tc('Dashboard CASB muestra "No data" para apps M365 autorizadas — falta API connector auth', 'ticket'),
    severity: 'high',
    vertical: tc('Enterprise', 'ticket'),
    domain: tc('CASB', 'ticket'),
    scenario: tc('Empresa GlobalScale implemento Secure Access CASB para monitorear uso de Microsoft 365. El dashboard CASB muestra aplicaciones "Connected" pero sin datos. El admin trata de acceder a Microsoft Teams, OneDrive y Outlook — el CASB no reporta usuarios, archivos compartidos o actividad. Error en logs: "OAuth token invalid" o "Admin consent not granted".', 'ticket'),
    symptoms: `CASB Dashboard:
  Connected Apps: Microsoft 365 (Teams, OneDrive, Outlook, SharePoint)
  Status: Connected ✓
  Data Collected: 0 events | 0 files | 0 users
  Last Data Refresh: N/A
  
CASB Connector Log:
  [10:22:15] Attempting to fetch Teams channels...
  [10:22:17] Error: invalid_grant - The provided authorization grant is invalid
  [10:22:17] OAuth token expired or revoked
  [10:22:18] Attempting OneDrive read...
  [10:22:20] Error: Insufficient privileges. Admin consent required.
  [10:22:20] Scope: https://graph.microsoft.com/Sites.ReadWrite.All
  [10:22:20] Status: UNAUTHORIZED
  
Azure Active Directory:
  Enterprise Apps > Cisco CASB
  Granted Permissions: None
  Admin Consent: Not Granted
  
App Registration Status:
  Application ID: xxxxxxxxxxx
  Permissions Requested: Teams.Read, OneDrive.ReadWrite, Mail.Read
  Consent Status: PENDING (user consent only, admin override needed)`,
    hint: tc('CASB necesita acceso profundo a Microsoft Graph API. El token OAuth debe estar valido Y el admin de Azure debe haber dado consentimiento administrativo. Sin consent, solo usuarios individuales pueden autorizar, pero CASB necesita scope global.', 'ticket'),
    question: tc('Por que CASB no colecta datos si la app esta "Connected"? Cual es el paso faltante?', 'ticket'),
    solution: tc(`1. VERIFICAR ESTADO DEL TOKEN OAUTH EN AZURE:
   - Azure Portal > Enterprise Applications > Cisco CASB (o nombre similar)
   - Verificar "Permissions" tab
   - Si dice "No permissions granted" o "User consent only" → es el problema

2. OTORGAR ADMIN CONSENT EN AZURE AD:
   - Azure Portal > Enterprise Applications > Cisco CASB
   - Click "Permissions" tab
   - Click "Grant admin consent for [Directory]"
   - Confirmar (require admin credentials)
   - Esperar ~1-2 minutos para que se propague

3. REVALIDAR TOKEN EN SECURE ACCESS CASB:
   - Secure Access Console > CASB > Connected Apps > Microsoft 365
   - Click "Disconnect" y luego "Connect" de nuevo
   - O seleccionar "Refresh Credentials"
   - Seguir OAuth flow nuevamente
   - Browser redirige a Azure login
   - Select "Consent on behalf of organization"
   - Confirm que los scopes aparecen:
     * Teams.Read.All
     * Sites.Read.All (SharePoint)
     * Mail.Read
     * OneDrive.Read.All

4. VERIFICAR PERMISOS ASIGNADOS:
   - Azure Portal > App Registrations > Cisco CASB
   - API Permissions tab
   - Debe haber:
     * Microsoft Graph: Teams.Read.All, OneDrive.Read.All, Mail.Read
     * SharePoint Online: Sites.Read.All
   - Todas deben tener "Admin consent granted" ✓

5. SI EL TOKEN SIGUE INVALIDO:
   - Eliminar la conexion de CASB
   - Ir a Azure Portal > App Registrations > Cisco CASB
   - Secrets & Certificates > regenerar Client Secret si es necesario
   - Reingresar credenciales en Secure Access CASB

6. ESPERAR SINCRONIZACION INICIAL:
   - Despues de grant consent, la primera coleccion de datos toma 10-30 min
   - Dashboard mostrara "Gathering data..." or "Initial sync in progress"
   - No es normal que quede en cero indefinidamente

7. PROBAR ACCESO DIRECTO A MICROSOFT GRAPH:
   - Usar herramienta como Graph Explorer (admin)
   - Query: GET /teams
   - Si retorna auth error, confirm azure admin account tiene permisos`, 'ticket'),
    licensingAngle: tc('CASB incluido en Secure Access Advantage y Premier. Connector para Microsoft 365 es basico. Para multi-cloud CASB (Google Workspace, Salesforce, Slack, AWS) se recomienda Premier. Admin consent management es responsabilidad del cliente (Azure AD admin).', 'ticket'),
    points: 500
  }
]; }

function getSA_CUSTOMER_BRIEFS() { return [
  {
    id: 'sa-brief-01',
    client: tc('GlobalTech Remote', 'brief'),
    industry: tc('Tecnologia / SaaS', 'brief'),
    logo: '🌐',
    employees: '3,200',
    sites: tc('0 (100% remota)', 'brief'),
    endpoints: '4,500',
    budget: tc('$800K USD', 'brief'),
    context: tc('GlobalTech es una empresa 100% remota con empleados distribuidos en 12 paises (America, Europa, Asia). Actualmente usan VPN tradicional (Cisco AnyConnect a ASA in cloud) para acceder a infrastructure interna. Quieren migrar a ZTNA (Zero Trust) y proteger acceso a SaaS (M365, Salesforce, AWS) con CASB + DLP. La junta directiva pide ROI vs VPN actual dentro de 18 meses.', 'brief'),
    painPoints: [
      tc('VPN tradicional otorga acceso completo a la red — blast radius enorme en caso de compromise', 'brief'),
      tc('No hay visibilidad de datos que suben empleados a SaaS personales (Shadow IT)', 'brief'),
      tc('Latencia de VPN desde Asia/Europa — todo backhaul a datacenter unico en Dallas USA', 'brief'),
      tc('Compliance SOC2 Type II requiere DLP para datos sensibles en SaaS (clientes ya lo piden)', 'brief'),
      tc('Tiempos largos de troubleshooting sin visibilidad de rutas de aplicacion', 'brief')
    ],
    constraints: [
      tc('No tienen infraestructura on-prem excepto 2 apps legacy corriendo en AWS', 'brief'),
      tc('Equipo TI es solo 5 personas — necesitan solucion operativamente simple', 'brief'),
      tc('Presupuesto de $800K es ajustado, deben justificar cada dolar vs VPN', 'brief'),
      tc('Adopcion por usuarios debe ser simple (no quieren friccion de client)', 'brief')
    ],
    trickRequirement: tc('Cliente dice "Ya tenemos AnyConnect instalado, solo agreguen ZTNA ahi". El SE debe explicar que Secure Client es la evolucion de AnyConnect (es el mismo agente), PERO el backend cambia completamente: de ASA on-prem a Secure Access cloud. Arquitectura y operaciones son totalmente diferentes.', 'brief'),
    licensingRequirements: {
      description: tc('Requieren ZTNA (acceso a apps AWS legacy), SWG (control de internet), CASB (visibilidad M365/Salesforce), DLP (compliance SOC2). Minimo Secure Access Advantage por usuario.', 'brief'),
      expectedTier: 'Secure Access Advantage',
      endpointCount: 4500,
      deviceAdmin: false,
      deviceAdminDevices: 0,
      subscriptionTerm: '3 años'
    },
    goldStandardBom: {
      iseNodes: tc('No aplica. Empresa full-remote sin infraestructura on-prem. Resource Connector VM en AWS (1x active, 1x standby) para las 2 apps legacy.', 'brief'),
      licensing: tc('Secure Access Advantage x 3,200 usuarios (3Y subscription). Secure Client con DEM (Digital Experience Monitoring). Umbrella DNS para query baseline.', 'brief'),
      integration: tc('ThousandEyes (obligatorio para remote-first company — diagnostica problemas ISP/latencia hop-by-hop). Secure Endpoint (correlacion XDR si hay breach). Duo Security para MFA en apps criticas. Slack + Teams integration para alertas automaticas.', 'brief'),
      commonMistakes: [
        tc('Cotizar por endpoint (4,500) en lugar de por usuario (3,200). Difference = $100K+', 'brief'),
        tc('Olvidar Resource Connector para apps legacy en AWS — sin conector, ZTNA no funciona', 'brief'),
        tc('No incluir ThousandEyes. Critico para remote-first org: diagnostica problemas sin need de helpdesk tecnico', 'brief'),
        tc('Subestimar overhead de DLP testing/tuning (primeras 4 semanas son policy refinement)', 'brief'),
        tc('No planificar rollout graduado (10% -> 50% -> 100%). Necesita 6-8 semanas minimo', 'brief')
      ]
    }
  },

  {
    id: 'sa-brief-02',
    client: tc('Grupo Educativo LATAM', 'brief'),
    industry: tc('Educacion / Universidad', 'brief'),
    logo: '🎓',
    employees: '3,000 staff + 15,000 estudiantes',
    sites: tc('5 campus (Mexico, Colombia, Peru, Chile, Argentina)', 'brief'),
    endpoints: '18,500',
    budget: tc('$350K USD', 'brief'),
    context: tc('Red de universidades privadas en LATAM operando 5 campus. Necesitan filtrado web (bloquear gaming, streaming, redes sociales durante clases) + CASB para Google Workspace (usado por todos). Presupuesto muy ajustado comparado con tamano. Estudiantes acceden desde dispositivos no administrados (BYOD). Staff necesita acceso administrativo a portales y datos estudiantiles.', 'brief'),
    painPoints: [
      tc('Banda ancha compartida — streaming/gaming consume 70% del ancho de banda', 'brief'),
      tc('Google Workspace contratado centralizadamente pero sin visibilidad de compartidos no autorizados', 'brief'),
      tc('No hay DLP — documentos confidenciales (calificaciones, datos personales estudiantes) se comparten facilmente a chats personales', 'brief'),
      tc('Estudiantes usan proxies/VPNs para evadir filtrado web', 'brief'),
      tc('Presupuesto limitado — necesitan maximo licensing tier basico', 'brief')
    ],
    constraints: [
      tc('Presupuesto $350K para 18,500 endpoints es muy ajustado (~$19 por endpoint)', 'brief'),
      tc('Principalmente estudiantes en BYOD — no pueden forzar client pesado', 'brief'),
      tc('Staff en campuses (mixto managed + unmanaged devices)', 'brief'),
      tc('No tienen equipo de TI centralizado — responsable por campus', 'brief'),
      tc('Cambios de politica deben ser faciles (no requieren IT tecnico)', 'brief')
    ],
    trickRequirement: tc('Cliente asume que CASB para Google Workspace es simple "conectar y leer". Realidad: necesita OAuth consent de admin, permisos scope-specific en Google Admin Console, y sincronizacion inicial toma dias. Tambien, Essentials tier tiene capacidad limitada de CASB (solo lectura basica). Para compartidos y colaboracion, necesita Advantage.', 'brief'),
    licensingRequirements: {
      description: tc('Essentials para DNS + SWG basico (DNS filtering + URL categorization) para estudiantes. Staff que administra Google Workspace y datos sensibles requiere Advantage (CASB + DLP light). Mix hybrid.', 'brief'),
      expectedTier: 'Secure Access Essentials (mayoría estudiantes) + Advantage (staff administrativo)',
      endpointCount: 18500,
      deviceAdmin: false,
      deviceAdminDevices: 0,
      subscriptionTerm: '2 años'
    },
    goldStandardBom: {
      iseNodes: tc('No aplica (cloud-native education). DNS Umbrella resolver en cada campus (forwardor local para latencia baja).', 'brief'),
      licensing: tc('Essentials x 15,000 estudiantes (DNS + SWG). Advantage x 3,000 staff (CASB + minimal DLP). Google Workspace connector (1 instance global).', 'brief'),
      integration: tc('Google Admin Console for org unit policies. Canvas/Blackboard LMS integration para synchronization de usuarios. Slack channel webhooks para alertas (budget-friendly). Sin ThousandEyes (not in budget).', 'brief'),
      commonMistakes: [
        tc('Intentar ZTNA para todos (necesita Resource Connector por campus). No necesario — solo web + DNS filtering', 'brief'),
        tc('Presupuestar por user en lugar de por concurrent users. Estudiantes acceden por tuernos — 15K en BD pero 3K concurrentes.', 'brief'),
        tc('No comunicar restricciones de acceso a estudiantes (genera confusion, helpdesk overload)', 'brief'),
        tc('CASB Google sin setup correcto en Google Admin Console — API connector nunca connedcia', 'brief'),
        tc('DLP muy agresivo (bloquea casi todo) → staff frustrado, se presiona para "turn it off"', 'brief')
      ]
    }
  },

  {
    id: 'sa-brief-03',
    client: tc('Pharma Innovacion MX', 'brief'),
    industry: tc('Farmaceutica / Healthcare', 'brief'),
    logo: '💊',
    employees: '6,000',
    sites: tc('3 (Ciudad de Mexico HQ, Monterrey R&D, Guadalajara Manufacturing)', 'brief'),
    endpoints: '7,200',
    budget: tc('$1.2M USD', 'brief'),
    context: tc('Empresa farmaceutica mexicana desarrolla medicinas. Datos altamente sensibles: formulas, estudios clinicos, expedientes de pacientes. Requiere COFEPRIS compliance (regulador mexicano), HIPAA-like PII protection. 60% workforce remoto (researchers, sales). Necesita ZTNA para acceso seguro a lab notebooks digitales + DLP strict para data exfiltration. Presupuesto generoso porque sector healthcare.', 'brief'),
    painPoints: [
      tc('Acceso remoto a lab notebooks digitales actualmente via VPN inseguro — arquetipos y formulas podrían ser robados', 'brief'),
      tc('Riesgo de industrial espionage (competidores intentan sustraer formulas)', 'brief'),
      tc('COFEPRIS requiere audit trail de acceso a datos sensitive + DLP para PII de pacientes', 'brief'),
      tc('Researchers usan personal SaaS (Notion, Google Docs, Dropbox) para colaborar — imposible rastrear', 'brief'),
      tc('Cumplimiento regulatorio requiere sandboxing avanzado (detectar intentos de exfiltration via malware)', 'brief')
    ],
    constraints: [
      tc('COFEPRIS compliance no negocia — todas las recomendaciones del regulador son obligatorias', 'brief'),
      tc('Presupuesto $1.2M es firme pero debe justificarse en compliance y risk mitigation', 'brief'),
      tc('Lab scientists no pueden tener friccion — deben trabajar rapidamente', 'brief'),
      tc('Integracion con existing Electronic Lab Notebook (ELN) system es requerimiento', 'brief'),
      tc('Audits internos trimestrales requieren reportes detallados de acceso/exfiltration attempts', 'brief')
    ],
    trickRequirement: tc('Cliente dice "Necesitamos DLP completo para proteger formulas". DLP basico (keyword matching) es insuficiente — una formula puede describirse de multiples maneras, y patterns regex no capturan semantica. Se necesita Premier con sandboxing + RBI para archivos sospechosos. Tambien, DLP sin contexto de rol (investigator vs sales) genera falsos positivos.', 'brief'),
    licensingRequirements: {
      description: tc('Premier tier obligatorio. Requieren Advanced DLP (fingerprinting de secretos, not just keyword matching), Remote Browser Isolation para descargas sospechosas, sandboxing para detectar malware targeting exfiltration. ZTNA + SWG + CASB + DLP maxed out.', 'brief'),
      expectedTier: 'Secure Access Premier',
      endpointCount: 7200,
      deviceAdmin: true,
      deviceAdminDevices: 3500,
      subscriptionTerm: '3 años'
    },
    goldStandardBom: {
      iseNodes: tc('ISE 3.2 deployment (3 nodes: primary, secondary, tertiary) en HQ (RADIUS auth para VPN legacy + 802.1X para campus network). ISE proporciona contexto de rol/grupo para DLP policies.', 'brief'),
      licensing: tc('Premier x 6,000 usuarios (3Y). Secure Client with DEM + endpoint protection (Advanced Malware Protection integration). Secure Endpoint (correlacion XDR). Secure Data Exfiltration (SDE) add-on si disponible.', 'brief'),
      integration: tc('ISE for user context (researchers, sales, admin). Electronic Lab Notebook API (custom connector para pull/push secrets fingerprinting). Slack para security alerts. ExtraHop para network forensics (detectar lateral movement).', 'brief'),
      commonMistakes: [
        tc('Tier Advantage insuficiente para regulatory requirement. Must be Premier.', 'brief'),
        tc('DLP policies genéricas sin rol-based context → bloquea trabajo legítimo de researchers', 'brief'),
        tc('No calcular overhead de audits/reportes. Necesita 2-3 FTE para COFEPRIS compliance', 'brief'),
        tc('Sandboxing no configurado → malware targeting exfiltration pasa desapercibido', 'brief'),
        tc('ISE no integrado con Secure Access DLP → DLP policies no ven contexto de usuario (solo IP)', 'brief')
      ]
    }
  },

  {
    id: 'sa-brief-04',
    client: tc('LogisticaPro', 'brief'),
    industry: tc('Logistica / Supply Chain', 'brief'),
    logo: '🚚',
    employees: '8,000',
    sites: tc('50 (warehouses + distribution centers across LATAM)', 'brief'),
    endpoints: '9,500',
    budget: tc('$600K USD', 'brief'),
    context: tc('Empresa logistica con 2,000 mobile workers (drivers, warehouse staff). Utilizan dispositivos no administrados (personal smartphones/tablets) para tracking, delivery confirmation, inventory. 50 warehouses + distribution centers. IoT devices (barcode scanners, weight scales) en cada warehouse. Necesitan secure access desde dispositivos no manejables + Umbrella DNS para IoT. Presupuesto moderado.', 'brief'),
    painPoints: [
      tc('Mobile workers en dispositivos BYOD — no pueden instalar Secure Client (BYOD policy no permite)', 'brief'),
      tc('IoT devices (no mobile) no soportan traditional VPN', 'brief'),
      tc('Warehouse networks inseguras — acceso de contratistas temporales sin seguridad', 'brief'),
      tc('Drivers acceden a tracking app desde redes publicas (WiFi cafes) — datos de entrega en riesgo', 'brief'),
      tc('Coordinacion entre sistemas legado (on-prem warehouse mgmt) y nube (AWS tracking app)', 'brief')
    ],
    constraints: [
      tc('No pueden forzar Secure Client en dispositivos BYOD de 2,000 mobile workers', 'brief'),
      tc('Presupuesto $600K debe cubrir 8,000 empleados + 50 sitios (caro distribuir)', 'brief'),
      tc('Warehouse managers necesitan acceso local sin latencia a inventory system', 'brief'),
      tc('IoT devices no tienen capacidad de correr client software', 'brief'),
      tc('Multiple stakeholders (warehouse ops, IT, logistics, security) con prioridades conflictivas', 'brief')
    ],
    trickRequirement: tc('Cliente asume que ZTNA + Secure Client es la solucion unica. Realidad: ZTNA Secure Client solo para managed devices (office staff). Mobile workers requieren clientless ZTNA (browser-based, pero eso introduce friccion). IoT requiere Umbrella DNS + network segmentation, NO ZTNA. Arquitectura es hibrida compleja.', 'brief'),
    licensingRequirements: {
      description: tc('Advantage para office/warehouse staff (Secure Client ZTNA). Essentials para clientless access (web-based para mobile workers). Umbrella DNS para IoT (separado de Secure Access licensing). Mezcla de tiers segun rol.', 'brief'),
      expectedTier: 'Secure Access Advantage (staff) + Essentials (clientless mobile workers)',
      endpointCount: 9500,
      deviceAdmin: false,
      deviceAdminDevices: 2000,
      subscriptionTerm: '2 años'
    },
    goldStandardBom: {
      iseNodes: tc('No ISE (no on-prem 802.1X requirement). DNS Umbrella forwarders en cada warehouse para local resolution de IoT devices.', 'brief'),
      licensing: tc('Advantage x 6,000 office/warehouse staff (Secure Client ZTNA a sistemas on-prem). Essentials x 2,000 mobile workers (clientless ZTNA via browser app, or simple passthrough proxy). Umbrella DNS x 50 sites (IoT + baseband filtering).', 'brief'),
      integration: tc('Warehouse mgmt system (on-prem, requiere Resource Connector). AWS API (inventory sync). Mobile app (Salesforce, custom) para tracking. Slack/Teams for ops alerts.', 'brief'),
      commonMistakes: [
        tc('Intentar instalar Secure Client en todos los 9,500 — BYOD no lo permite en 2,000 mobile', 'brief'),
        tc('Presupuestar solo Advantage tier — mobile workers necesitan Essentials (separate)', 'brief'),
        tc('Ignorar IoT security — tratar barcode scanners como endpoints (no son), necesitan DNS filtering', 'brief'),
        tc('No calcular Resource Connectors para cada warehouse region — latencia a unico conector es inaceptable', 'brief'),
        tc('Warehouse staff sigue accediendo via legacy password VPN por "es mas facil" — migration plan falla', 'brief')
      ]
    }
  }
]; }

function getSA_CURVEBALLS() { return [
  {
    id: 1,
    text: tc("CTO dice: 'Zscaler tiene 150+ PoPs. Cisco cuantos tiene? No confio en la performance de su cloud si no tienen presencia global como ellos.'", "curveball"),
    context: tc('Objecion sobre escala de infraestructura cloud. Cliente asume que cantidad absoluta de PoPs = mejor performance. SE debe redirigir a metricas que importan: latencia real, calidad de servicio, integracion con ecosystem.', 'curveball'),
    strongResponse: tc("Buena pregunta, y aprecio la debida diligencia. Voy a ser transparente: Cisco Secure Access tiene 30+ PoPs globales, menos que Zscaler en numero absoluto. Pero hay dos puntos criticos aqui:\n\n1. LATENCIA REAL, NO CANTIDAD DE POPS: Lo que importa es latencia al PoP mas cercano a tus usuarios, no cuantos PoPs tenemos worldwide. En un PoC podemos medir latencia real: si es <20ms, 150 PoPs vs 30 PoPs es irrelevante. Zscaler's proximos 120 PoPs adicionales no ayudan si todos estan lejos de tu gente.\n\n2. INTEGRACION CON TU INFRAESTRUCTURA: Aqui es donde Cisco gana. Con SD-WAN integrado (Viptela/Meraki), el trafico toma rutas optimas hacia el PoP mas cercano automaticamente. Con ThousandEyes DEM nativo, tienes visibilidad hop-by-hop de cada usuario. Zscaler necesita GRE tunnels + Zscaler Digital Experience (limitado). Tu inversión en SD-WAN + ISE ahora multiplica valor.\n\n3. PoP DISTRIBUTION MATTERS MORE: Nuestros 30+ PoPs estan estrategicamente ubicados en hubs de latencia baja (AWS regions, content delivery networks). Zscaler tiene 150+ pero muchos en zonas redundantes. Mapearemos tus usuarios geograficamente y te mostrare cobertura real.", "curveball"),
    weakResponse: tc("Debil es: (a) inflar los numeros de PoPs de Cisco para parecer igual a Zscaler, (b) atacar a Zscaler sin datos ('Zscaler es overrated'), (c) no tener respuesta y cambiar de tema, (d) decir 'la cantidad de PoPs no importa' sin justificar. Tambien debil es no ofrecer PoC con medidas de latencia reales.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 2,
    text: tc("Gartner dice que Netskope es lider en CASB. Cisco no aparece ni en el cuadrante Magic Quadrant. Por que deberia considerarte?", "curveball"),
    context: tc('Objecion sobre posicionamiento de vendor en analista reports. Cliente asume que Gartner MQ = verdad absoluta. SE debe contextualizar: CASB puro vs SSE integrated, diferentes criterios de evaluacion.', 'curveball'),
    strongResponse: tc("Entiendo la referencia a Gartner. Aqui esta el contexto importante: Gartner tiene dos cuadrantes separados: CASB standalone Y SSE (Security Service Edge). Cisco lidera SSE porque es la evolucion del mercado.\n\nNetskope es fuerte en CASB puro (su historia, su fortaleza), pero CASB aislado tiene limitaciones: no tiene ZTNA, no tiene SWG integrado, no tiene DLP en HTTPS nativamente. Es un point solution.\n\nCisco Secure Access combina ZTNA + SWG + CASB + DLP + RBI en una plataforma. Ese es el futuro del mercado. Clientes gastaban en 5+ vendors (Zscaler, Netskope, Palo Alto, Forrester, etc.). Ahora consolidant a SSE.\n\nSi buscas CASB puro y punto, Netskope es opcion. Si buscas SSE integrado con DLP fuerte, ZTNA + CASB + SWG con una consola, Cisco es mejor. Depende de tu arquitectura objetivo, no del ranking de Gartner.", "curveball"),
    weakResponse: tc("Debil es: (a) negar que Netskope es lider en CASB puro (es verdad, no lo niegues), (b) atacar a Gartner o Netskope sin datos, (c) no entender diferencia entre CASB standalone y SSE integrated, (d) vendery Cisco como mejor sin justificar por que.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 3,
    text: tc("Ya tenemos Umbrella. Por que pagar por Secure Access si Umbrella ya hace DNS filtering y SWG basico?", "curveball"),
    context: tc('Cliente tiene Umbrella (DNS + SWG) y piensa que Secure Access es redundante. Necesita entender que son capas complementarias, no competitivas.', 'curveball'),
    strongResponse: tc("Excelente pregunta. Umbrella y Secure Access son complementarios, no competitivos. Aqui esta la diferencia:\n\nUMBRELLA: DNS filtering + SWG basico = capa 1 de defensa. Detiene categorias web maliciosas, bloquea C2 domains. Funciona globalmente, es lightweight, buena para BYOD.\n\nSECURE ACCESS (SSE): ZTNA + advanced SWG + CASB + DLP = capas 2-5 de defensa. Va mucho mas alla.\n\nDiferencias key:\n- ZTNA: Acceso zero-trust a apps internas, no available en Umbrella\n- DLP: Deteccion de credit cards, PII, secretos empresariales en uploads — Umbrella no lo hace\n- CASB: Visibilidad de uso de SaaS (Google Workspace, Salesforce), cambios de compartidos, anomalias — Umbrella no\n- Advanced SWG: SSL inspection, certificate pinning bypass, RBI — Umbrella es basico\n\nArquitectura RECOMENDADA: Umbrella como DNS layer defensivo (mantén), agregar Secure Access para apps sensibles. Tu Umbrella investment no se desperdicia — se vuelve mas efectiva con contexto de aplicacion de Secure Access.\n\nPensalo como: Umbrella es el perimetro del castillo. Secure Access es el interior del castillo (puertas, guardias, camaras).", "curveball"),
    weakResponse: tc("Debil es: (a) decir que Umbrella y Secure Access hacen lo mismo (no es verdad, tienen roles distintos), (b) presionar para reemplazar Umbrella (mala estrategia, es producto Cisco), (c) no reconocer valor de Umbrella actual, (d) no tener arquitectura clara de complementariedad.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 4,
    text: tc("Palo Alto Prisma Access tiene ZTNA, CASB, DLP, FWaaS y SD-WAN todo en una consola. Ustedes separan todo en productos diferentes. Eso es mas complejo, no mejor.", "curveball"),
    context: tc('Cliente compara integracion de Prisma Access (consolidated) vs Cisco ecosystem (distributed). Asume que "todo en uno" es siempre mejor. SE debe argumentar que integracion profunda a nivel de api > consolidacion en GUI.', 'curveball'),
    strongResponse: tc("Buena observacion sobre Prisma. Tienen una consola unificada, eso es cierto. Pero aqui esta lo importante: INTEGRACION A NIVEL DE API (Cisco) es mas poderosa que integracion a nivel de GUI (Palo Alto).\n\nEJEMPLO: DLP en Cisco Secure Access habla nativamente con ISE (on-prem context), ThousandEyes (user experience), Secure Endpoint (threat intelligence). Cuando detecta upload sospechoso, puede:\n1. Bloquear basado en contexto de usuario (ISE: es contractor o empleado?)\n2. Correlacionar con anomalia de red (ThousandEyes: user conecta desde pais sospechoso?)\n3. Escanear archivo con Secure Endpoint threat engine\n4. Crear incident en SecureX XDR\n\nPrisma Access hace DLP localmente, pero no tiene esa integracion profunda con network context + endpoint + threat intel.\n\nCONSOLA UNIFICADA vs ECOSYSTEM INTEGRADO:\n- Prisma: Una consola lindita, pero cada modulo es medio aislado\n- Cisco: Multiples consolas (SecureX como hub), pero arquitectura XDR integrada via APIs\n\nPara organizacion mediana: Prisma es mas simple de operar. Para grande/compleja: Cisco es mas poderoso. Tu caso es [mapear a caso del cliente].", "curveball"),
    weakResponse: tc("Debil es: (a) criticar a Prisma sin entender su arquitectura, (b) negar que una consola unificada es ventaja operacional (si lo es), (c) no reconocer que Palo Alto tiene buen producto, (d) asumir que Cisco ecosystem es 'mejor' sin justificar con casos uso.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 5,
    text: tc("Por que pagar por usuario si tenemos mas dispositivos que usuarios? Nuestros 5,000 usuarios tienen 8,000 dispositivos. Ustedes quieren cobrarnos por todos, no?", "curveball"),
    context: tc('Cliente objeta modelo de licenciamiento por usuario vs por endpoint. Asume que Secure Access cobra por ambos. SE debe clarificar: es siempre por usuario concurrent, no por dispositivos.', 'curveball'),
    strongResponse: tc("Excelente pregunta, mucha gente tiene la misma confusion. Secure Access SIEMPRE se licencia por usuario concurrente, nunca por dispositivo. Aqui esta la mecanica:\n\nEJEMPLO: 5,000 usuarios, 8,000 dispositivos\n- Usuario 1: Mi laptop, desktop, tablet = 3 dispositivos\n- Usuario 2: Laptop, phone, home PC = 3 dispositivos\n- Usuarios 3-5,000: Similar\n\nCosto licensing: Se basa en cuantos usuarios estan activamente usando Secure Access AL MISMO TIEMPO, no en total de dispositivos.\n\nPARA TI: Si tus 5,000 usuarios, en horario pico, 3,500 estan usando Secure Access concurrentemente, pagas por 3,500. No por 8,000 dispositivos.\n\nMATEMATICAS:\n- Secure Access Advantage: $3 USD por usuario/mes x 3,500 concurrent users = $10.5K/mes\n- NO: $3 x 8,000 (seria error)\n\nPara dispositivos NO administrados (BYOD no-se-instala-Secure Client), esos usuarios pueden usar clientless ZTNA (browser-based) o Essentials tier (DNS only).\n\nAsume que 80% de tus 5,000 tienen Secure Client instalado (managed). 20% BYOD usan clientless = $3 x 4,000 + $1 x 1,000 = $13K/mes.", "curveball"),
    weakResponse: tc("Debil es: (a) aceptar asuncion equivocada del cliente sin corregir, (b) cotizar como si fuera por endpoint, (c) no explicar modelo de pricing usuario-concurrente, (d) no diferenciar managed vs BYOD.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 6,
    text: tc("Nuestra VPN funciona bien. No entendemos por que ZTNA es urgente. Parece marketing puro para vendernos algo nuevo que no necesitamos.", "curveball"),
    context: tc('Cliente es satisfecho con VPN actual. Ve ZTNA como solucion en busca de problema. SE debe cambiar la conversacion: no es sobre VPN vs ZTNA, es sobre risk reduction y compliance.', 'curveball'),
    strongResponse: tc("Lo entiendo — si VPN funciona, por que arreglar algo que no esta roto? Buena mentalidad. Pero aqui esta el punto: ZTNA no es sobre 'VPN esta roto'. Es sobre dos riesgos que VPN no resuelve:\n\n1. BLAST RADIUS DE BREACH: Tu VPN da acceso a TODA la red. Si un usuario se compromete (phishing, malware), el atacante tiene acceso ilimitado a servicios, databases, everything. ZTNA = acceso solo a 3-4 apps que ese usuario necesita. Si se compromete, attackers solo ven esas 3-4 apps, no todo.\n\n2. VISIBILIDAD DE DATOS: VPN es 'conecta a la red'. No hay visibilidad de datos que salen. ZTNA + CASB + DLP te muestran: quien accede a que, cuando, que datos descargan/comparten.\n\nEJEMPLO REAL: Hace 2 meses, un cliente fintech tuvo VPN credential comprometida (password breach). Con VPN tradicional, attacker habria tenido acceso a 40+ sistemas. Con ZTNA, attacker solo podia acceder a 1 app (accounting). Detectamos la anomalia en 2 horas, bloqueamos. Sin ZTNA, la fuga seria masiva.\n\nNo es marketing. Es arquitectura de security que reduce risk y cumple compliance. Muchos clientes solo lo entienden DESPUES de un incident.", "curveball"),
    weakResponse: tc("Debil es: (a) forzar ZTNA como 'siguiente paso' sin contexto de risk, (b) atacar VPN sin datos, (c) no conectar a compliance/regulacion, (d) asumir que cliente entiende zero-trust (mayoria no).", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 7,
    text: tc("Un proxy open source + WireGuard nos da lo mismo gratis. Investigamos y Square usa Tailscale internamente. Por que no hacer eso?", "curveball"),
    context: tc('Cliente referencia solucion open source (Tailscale WireGuard + proxy) como alternativa mas barata. SE debe reconocer que es valido para startups, pero falla en scale/compliance/operability.', 'curveball'),
    strongResponse: tc("Tailscale + WireGuard es una solucion legitimate, especialmente para startups (Square la usa, Tailscale es buena compania). Pero aqui esta donde diverge para enterprise:\n\n1. ESCALA Y OPERABILIDAD: Tailscale es ~50 personas manteniendo. Cisco Secure Access es 500+ engineers + support. Cuando tenes incidente a las 2am, quien te responde?\n\n2. COMPLIANCE Y AUDIT: Tailscale no tiene compliance certifications para healthcare/finance (HIPAA, PCI-DSS, SOC2 Type II). Cisco lo hace. Reguladores no aceptan homemade security.\n\n3. DLP Y CASB: Tailscale es VPN point-to-point. No tiene DLP (detecta credit cards), no tiene CASB (visibilidad SaaS), no tiene advanced threat detection. Lo tuyo seria solo conectividad.\n\n4. OPERACION A LARGO PLAZO: Proxy open source requiere tu team manteniendo patches, seguridad, updates. Eso es FTE cost oculto. Cisco maneja eso.\n\nDICHO ESTO: Si tenes <50 personas, Tailscale es reasonable. Si tenes 500+, si estas en healthcare/finance, si necesitas compliance — Tailscale no es opcion.\n\nPara ti [mapear al cliente]: Tailscale seria viable si [X], pero no es porque [Y]. Te mostramos ROI considerando operacion a 3 anos.", "curveball"),
    weakResponse: tc("Debil es: (a) ignorar que Tailscale es buena opcion para algunos casos, (b) FUDing (spreading fear uncertainty doubt) sin datos, (c) no reconocer trade-off costo vs riesgo/compliance, (d) ser condescendiente sobre open source.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 8,
    text: tc("Necesitamos SASE completo: SSE + SD-WAN + routing. Ustedes dan SSE. Donde esta el SD-WAN? Por que debo comprar de dos vendors?", "curveball"),
    context: tc('Cliente quiere SASE (Secure Access Service Edge) = SSE + SD-WAN en una solucion. Cisco tiene ambos pero estan separados. SE debe explicar integracion vs consolidation.', 'curveball'),
    strongResponse: tc("Entiendo la pregunta — SASE ideal es SSE + SD-WAN unificado. Aqui esta lo que pocos saben: Cisco TIENE ambos, pero la arquitectura es mas inteligente que consolidation simple.\n\nSD-WAN en Cisco es Viptela (adquirido 2017, ahora Cisco SD-WAN). Secure Access es cloud-nativa. Podria forzarlos en una consola (Palo Alto lo intenta con Prisma Access + Prisma SD-WAN), pero eso crea trade-offs feos:\n\n1. SD-WAN maneja WIDE AREA NETWORK (miles de circuitos, sitios). Necesita integracion con providers de carrier, MPLS, etc.\n2. SSE maneja USER EXPERIENCE (identity, apps, threats). Necesita integracion con IdP, endpoints, cloud apps.\n3. Forzar ambos en una consola = cada feature compromised.\n\nLUGAR: Cisco hace INTEGRACION PROFUNDA (APIs entre Viptela y Secure Access). Tu tráfico SD-WAN automaticamente se direcciona al PoP Secure Access mas cercano. DLP en Secure Access puede reaccionar a anomalias de WAN detectadas por Viptela.\n\nARQUITECTURA CISCO SASE:\n- SD-WAN (Viptela) = WAN optimization + routing\n- Secure Access = security inline on optimized path\n- SecureX = orquestracion centralizada\n\nAlternativa Palo Alto: Prisma Access + Prisma SD-WAN en GUI unificada, pero APIs internas son slacker.\n\nPara TI: Planificamos VIPTELA deployment? Si no existe, recomendamos SSE primero, SD-WAN fase 2.", "curveball"),
    weakResponse: tc("Debil es: (a) negar que Cisco tiene SD-WAN (tenemos, Viptela), (b) forzar SASE completo sin diagrama de arquitectura, (c) no explicar integracion profunda vs consolidation de GUI, (d) no tener plan phased.", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 9,
    text: tc("DLP es imposible de implementar sin bloquear el negocio. Nunca funciona en la practica — siempre genera falsos positivos y los usuarios pasan que los bloqueos son ridiculos.", "curveball"),
    context: tc('Cliente es cinico sobre DLP basado en experience mala (probablemente DLP muy agresivo de otro vendor). SE debe reconocer problema real, pero pivot a mejor implementacion.', 'curveball'),
    strongResponse: tc(`Tu frustracion es REAL. Hemos visto clientes con DLP tan agresivo que bloquea absolutamente todo — usuarios usan personal Gmail para trabajar porque DLP de la empresa es inutilizable. Es contraproducente.\n\nDLP MAL IMPLEMENTADO: Reglas basadas solo en keywords, sin rol/contexto. Bloquea attachment 'con numeros' (podrian ser credit cards), cuando realidad es report de ventas legit.\n\nDLP BIEN IMPLEMENTADO: \n1. Context-aware. Sr. Finance puede descargar credit card data (necesaria para su rol). Junior developer no.\n2. Phased rollout. Primero 1-2 semanas en 'LOG/ALERT only' (aprende patrones). No 'BLOCK' desde dia 1.\n3. User education. Comunicar claramente: "Esto se bloquea porque [razon inteligente], aqui como reportar false positive".\n4. Whitelist intelligente. Apps internas de finance, accounting, HR se consideran 'allowed DLP targets'. Personal Dropbox se bloquea.\n\nEN CISCO SECURE ACCESS: DLP tiene 'Profiles' predefinidos (Healthcare, Finance, General). Comienzan mild, puedes tuneary intensificar sobre semanas basado en false positive feedback.\n\nMI RECOMENDACION: DLP Fase 1 = 2 semanas LOG ONLY, zero bloqueos. Mires patron de logs reales. Fase 2 = Configurar rules basado en datos observados, con exceptions para casos legitimos. Fase 3 = BLOCK, pero con appeals process (usuario puede pedir exception).\n\nEso reduce frustracion drasticamente.`, 'curveball'),
    weakResponse: tc("Debil es: (a) negar que DLP tiene problemas operacionales (tiene), (b) forzar DLP aggressive sin tuning iterativo, (c) no tener change management plan, (d) asumir que DLP es 'one size fits all' (no es).", "curveball"),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  },

  {
    id: 10,
    text: tc(`Zscaler y Netskope llevan 10 anos haciendo esto. Cisco llego tarde — tu producto es inmaduro. En startup land, ser "first" es lo que importa.`, 'curveball'),
    context: tc('Cliente/CTO es ideologa de first-mover advantage. Asume que producto veterano > producto mejor. SE debe reframing: maturity importa menos que arquitectura y ecosystem fit.', 'curveball'),
    strongResponse: tc(`Entiendo la logica de first-mover advantage — Zscaler llego primero en ZTNA (2009-ish), Netskope primero en CASB (2010-ish). Pero aqui esta lo que el mercado mostro en ultimos 5 anos:\n\nFIRST-MOVER WINDOW CERRO. El mercado madurou. Ahora lo que importa es:\n\n1. INTEGRACION CON INFRAESTRUCTURA EXISTENTE: Si tenes ISE, ThousandEyes, SD-WAN Cisco, agregar Secure Access multiplica valor. Zscaler/Netskope no estan integrados con tu stack. Eso es ARQUITECTURA, no edad.\n\n2. INNOVACION RECIENTE: Cisco Secure Access (lanzado 2023) fue rediseño completo basado en feedback de 10+ anos con Umbrella. Es mas moderno que Zscaler ZPA (que es basicamente mismo desde 2015) o Netskope (que parchea features).\n\n3. OPERACION A ESCALA: Startups asumen que "first" = "matured". Realidad: Zscaler tiene deuda tecnica (legado), Netskope tiene arquitectura bloated. Cisco empezó fresh en cloud-native. Eso importa operativamente.\n\nEJEMPLO: Zscaler fue diseñado para VPN migration. Netskope fue diseñado para CASB. Secure Access fue diseñado para XDR (correlacion ACROSS vectores). Eso es diferente, mas moderno.\n\nPARA TI: "Primero en mercado" no = mejor para tu caso. Mejor = mejor fit arquitectonico. Podemos probar ambos (PoC de 30 dias, mismos usuarios). Te dejaras llevar por datos reales, no por edad del vendor.`, 'curveball'),
    weakResponse: tc(`Debil es: (a) atacar a Zscaler/Netskope sin respeto a su liderazgo, (b) asumir que Cisco innovation es igual a Zscaler innovation (no es, es diferente), (c) no tener PoC plan concreto para comparar, (d) ser condescendiente con "startup culture".`, 'curveball'),
    scoring: "Weak +100 / Solid +250 / Brilliant +500"
  }
]; }


registerModule({
  id: 'secure-access',
  name: 'Secure Access',
  fullName: 'Cisco Secure Access (SSE)',
  icon: '☁️',
   color: '#9B59B6',
   proctorCode: 'SSE2026',
   get description() { return tc('Domina Secure Access: arquitectura SSE, ZTNA, SWG, CASB, DLP, licenciamiento cloud y objeciones vs Zscaler/Netskope.', 'ui'); },
   get pointsName() { return tc('Puntos', 'ui'); },
  data: {
    get quiz() { return getSA_QUIZ_QUESTIONS(); },
    get tickets() { return getSA_TROUBLE_TICKETS(); },
    get briefs() { return getSA_CUSTOMER_BRIEFS(); },
    get curveballs() { return getSA_CURVEBALLS(); }
  },
  get bomRubric() { return [
    { category: tc('Tier de Licencia', 'ui'), points: 30, check: tc('Ess/Adv/Pre correcto segun requerimientos (ZTNA, CASB, DLP)', 'ui') },
    { category: tc('Conteo de Usuarios', 'ui'), points: 20, check: tc('Usuarios vs endpoints, considerar contratistas y terceros', 'ui') },
    { category: tc('Resource Connectors', 'ui'), points: 20, check: tc('Conectores para apps on-prem/IaaS, sizing y redundancia', 'ui') },
    { category: tc('Integraciones', 'ui'), points: 15, check: tc('ThousandEyes, Secure Endpoint, Duo MFA, IdP', 'ui') },
    { category: tc('Migracion VPN', 'ui'), points: 15, check: tc('Plan de transicion AnyConnect/ASA a Secure Client/Secure Access', 'ui') }
  ]; },
  get categories() { return {
    [tc('Arquitectura', 'ui')]: '#9B59B6', [tc('Licenciamiento', 'ui')]: '#FFD700', [tc('ZTNA', 'ui')]: '#049FD9',
    [tc('CASB/DLP', 'ui')]: '#006847', [tc('Troubleshooting', 'ui')]: '#E74C3C', [tc('Competencia', 'ui')]: '#FF6600'
  }; }
});
