function getTROUBLE_TICKETS() { return [
  {
    id: "TKT-2026-001",
    title: tc("Dispositivos biomédicos clasificados como 'Unknown' en red hospitalaria", "ticket"),
    severity: "critical",
    vertical: tc("🏥 Salud / NOM-024", "ticket"),
    domain: tc("Profiling", "ticket"),
    scenario: tc("El Grupo Hospitalario San Rafael reporta que 350+ dispositivos biomédicos (monitores de paciente GE Healthcare, bombas de infusión Baxter, ventiladores Dräger) aparecen como 'Unknown' en ISE después de conectarlos a la red. El equipo de TI del hospital activó 802.1X en los switches de acceso del área de cuidados intensivos.\n\nLos dispositivos obtienen IP por DHCP y pueden comunicarse, pero ISE los clasifica como 'Unknown Endpoint' y les aplica una política restrictiva que bloquea su comunicación con el servidor central de monitoreo (PACS). El personal médico reporta alarmas perdidas.\n\nEl administrador de ISE muestra que tiene habilitados los probes DHCP y HTTP, pero los dispositivos biomédicos no generan tráfico HTTP. El Profiling Feed Service no se ha actualizado en 8 meses.", "ticket"),
    symptoms: `=== ISE Profiler Log (prrt-server.log) ===
DEBUG,Profiler-RadiusProbe,MAC=00:09:FB:A1:23:45,EndpointPolicy=Unknown
DEBUG,Profiler-DhcpProbe,MAC=00:09:FB:A1:23:45,dhcp-class-identifier=MSFT 5.0
WARN,ProfilerManager,No matching profile found for endpoint 00:09:FB:A1:23:45
INFO,Profiler,Endpoint 00:09:FB:A1:23:45 profiled to: Unknown

=== Switch Config (Catalyst 9300) ===
interface GigabitEthernet1/0/15
 description MONITOR-PACIENTE-UCI-3
 switchport access vlan 150
 switchport mode access
 authentication port-control auto
 dot1x pae authenticator
 mab

=== ISE Profiler Configuration ===
DHCP Probe: Enabled (DHCP SPAN)
HTTP Probe: Enabled
RADIUS Probe: Enabled
SNMP Query Probe: DISABLED
NMAP Scan Probe: DISABLED
NetFlow Probe: DISABLED
DNS Probe: DISABLED
Feed Service: Last update 2025-07-15 (8 months ago)

=== Endpoint Identity (ISE GUI) ===
MAC: 00:09:FB:A1:23:45
OUI: GE Healthcare
Profile: Unknown
IP: 10.150.3.47
Static Assignment: No`,
    question: tc("¿Por qué ISE no puede perfilar correctamente estos dispositivos biomédicos y qué pasos se deben seguir para solucionarlo? Considere también si el licenciamiento actual es adecuado.", "ticket"),
    hint: tc("Los dispositivos IoMT raramente generan tráfico HTTP. Revisa qué probes están habilitados y cuáles podrían identificar estos dispositivos por sus servicios de red (SNMP, puertos abiertos).", "ticket"),
    solution: tc("El problema tiene múltiples capas:\n\n1. PROBES INSUFICIENTES: Los dispositivos biomédicos no generan HTTP, así que el HTTP probe es inútil. Se necesita habilitar SNMP Query Probe (para leer sysDescr/sysObjectID) y NMAP Scan Probe (para detectar puertos y servicios específicos de cada fabricante). También habilitar DNS probe para resolver nombres de host descriptivos.\n\n2. FEED SERVICE DESACTUALIZADO: Con 8 meses sin actualizar, ISE no tiene las firmas más recientes de GE Healthcare, Baxter y Dräger. Actualizar el Profiling Feed inmediatamente (Administration > Feed Service > Update Now).\n\n3. CUSTOM PROFILES: Crear perfiles personalizados basados en OUI (00:09:FB = GE Healthcare) + DHCP class + puertos DICOM (104, 11112) para clasificar correctamente cada tipo de dispositivo biomédico.\n\n4. LICENCIAMIENTO: El Profiling está disponible solo en Advantage o Premier. Si el cliente tiene Essentials, NO puede usar profiling con enforcement. Verificar licencia y upgrade a Advantage si es necesario.\n\n5. POLÍTICA: Una vez perfilados, crear authorization policies específicas que permitan comunicación con el servidor PACS (DICOM) y el servidor de monitoreo central.", "ticket"),
    licensingAngle: tc("Profiling con enforcement requiere licencia Advantage. Si el cliente solo tiene Essentials, el profiling no está disponible. Verificar en Administration > System > Licensing que Advantage esté activo para la cantidad correcta de endpoints.", "ticket"),
    points: 500
  },
  {
    id: "TKT-2026-002",
    title: tc("Endpoints atrapados en loop Posture Pending → Non-Compliant después de upgrade a ISE 3.3", "ticket"),
    severity: "critical",
    vertical: tc("🏦 Banca / PCI-DSS v4.0", "ticket"),
    domain: tc("Posture", "ticket"),
    scenario: tc("Banco Nacional del Sureste completó el upgrade de ISE 3.2 a 3.3 el fin de semana. El lunes, el 70% de las estaciones de trabajo (Windows 11) quedan atrapadas en un ciclo: se autentican correctamente, ISE asigna el perfil de autorización 'Posture_Redirect', pero el Cisco Secure Client 5.1 nunca completa la evaluación de posture.\n\nEn el dashboard de ISE, los endpoints aparecen como 'Posture Assessment - Pending' y después de 5 minutos cambian a 'Non-Compliant' por timeout. Los usuarios quedan con acceso limitado y no pueden acceder a la aplicación de banca core.\n\nEl equipo de red menciona que tienen un F5 load balancer enfrente de los 2 PSN y que 'no han cambiado nada en el load balancer'. También reportan que algunos endpoints muestran un warning de certificado en el browser durante la redirección, pero aseguran que 'eso siempre ha estado'.", "ticket"),
    symptoms: `=== ISE Live Log ===
Authentication: PASS - 802.1X (PEAP-MSCHAPv2), User=juan.garcia@banconas.mx
Authorization: Posture_Redirect (DACL: POSTURE-REDIRECT-ACL, URL-Redirect)
Posture: [5 min later] TIMEOUT - No posture report received
Result: Non-Compliant → Limited_Access authorization

=== ISE Posture Log (ise-psc.log) ===
ERROR,PostureManager,Session not found for MAC AA:BB:CC:DD:EE:01
WARN,PostureManager,Received posture request for unknown session ID
INFO,PostureManager,Creating new session - MAC=AA:BB:CC:DD:EE:01 (PSN=ise-psn02)
DEBUG,PostureManager,Original auth session was on PSN=ise-psn01

=== Cisco Secure Client Log (AnyConnect) ===
[Posture] Discovery: Attempting Stage 1 (default gateway probe)
[Posture] Discovery: Probing https://ise-vip.banconas.mx:8443/auth/discovery
[Posture] Discovery: Response from PSN ise-psn02.banconas.mx
[Posture] ERROR: Session mismatch - PSN responded "session not found"
[Posture] Discovery: Retrying... (attempt 3 of 5)
[Posture] Discovery: FAILED after 5 attempts

=== F5 Load Balancer Config ===
ltm pool ISE_PSN_Pool {
    load-balancing-mode round-robin
    members {
        10.1.1.10:1812 { }
        10.1.1.11:1812 { }
    }
}
# Note: No persistence profile configured`,
    question: tc("Identifica la causa raíz del loop de posture y explica por qué el upgrade a 3.3 'destapó' el problema. ¿Qué red herring hay en el caso?", "ticket"),
    hint: tc("Observa qué PSN autentica la sesión y cuál recibe el posture report. ¿Qué tipo de persistencia debería tener el load balancer?", "ticket"),
    solution: tc("CAUSA RAÍZ: El F5 load balancer está configurado con 'round-robin' SIN session persistence. Cuando el endpoint se autentica, RADIUS va al PSN1. Cuando el Cisco Secure Client intenta posture discovery, la conexión HTTPS va al PSN2 via round-robin. PSN2 no tiene la sesión → 'session not found'.\n\nPor qué funcionaba antes: En ISE 3.2, el posture agent tenía un mecanismo de fallback más tolerante que eventualmente encontraba el PSN correcto. ISE 3.3 cambió el behavior del posture discovery, haciéndolo más estricto con session validation.\n\nSOLUCIÓN:\n1. Configurar Source IP persistence (o MAC-based stickiness) en el F5 para que todas las conexiones de un mismo endpoint vayan al mismo PSN.\n2. Alternativa: Usar el FQDN del PSN específico en el redirect URL en vez del VIP del load balancer.\n3. Verificar que la URL de discovery en el Cisco Secure Client apunte al PSN correcto.\n\nRED HERRING: El warning de certificado en el browser NO es la causa del problema. Es un issue cosmético separado (posiblemente el certificado del portal no tiene el FQDN del VIP en el SAN). Distrae del problema real del load balancer.\n\nNOTA ADICIONAL: Verificar que la licencia Premier esté activa post-upgrade, ya que Posture requiere Premier.", "ticket"),
    licensingAngle: tc("Posture requiere licencia Premier. Después de un upgrade, verificar en Administration > Licensing que las licencias Premier estén correctamente registradas en CSSM y que el consumo sea adecuado.", "ticket"),
    points: 500
  },
  {
    id: "TKT-2026-003",
    title: tc("SGTs no se propagan a switches de distribución en planta remota", "ticket"),
    severity: "high",
    vertical: tc("🏭 Manufactura / OT-IT Convergence", "ticket"),
    domain: tc("TrustSec/SGT", "ticket"),
    scenario: tc("Aceros del Norte tiene una planta de manufactura en Monterrey conectada al corporativo en CDMX via MPLS. En el corporativo, TrustSec funciona correctamente: los endpoints reciben SGTs y las políticas de segmentación se aplican. Sin embargo, en la planta remota, los switches de distribución (Catalyst 9500) no tienen SGTs asignados.\n\nEl equipo de red configuró SXP (SGT Exchange Protocol) entre el core de CDMX y la distribución de Monterrey para propagar los SGTs sobre la WAN MPLS (que no soporta inline tagging). Los túneles SXP estaban funcionando hace 2 semanas, pero después de un 'maintenance window' del equipo de red, dejaron de funcionar.\n\nLos PLCs y sistemas SCADA en la planta de Monterrey que deberían estar en el SGT 'OT_Devices' (tag 100) aparecen sin tag, permitiendo comunicación no segmentada entre IT y OT.", "ticket"),
    symptoms: `=== Switch Core CDMX (Catalyst 9500) ===
CDMX-CORE#show cts sxp connections
 SXP              : Enabled
 Default Password : Set
 Peer IP          : 10.200.1.1 (MTY-DIST)
 Source IP        : 10.100.1.1
 Connection state : OFF (Last error: Password mismatch)
 Duration         : 0:00:00:00

=== Switch Distribución Monterrey (Catalyst 9500) ===
MTY-DIST#show cts sxp connections
 SXP              : Enabled
 Default Password : Set
 Peer IP          : 10.100.1.1 (CDMX-CORE)
 Source IP        : 10.200.1.1
 Connection state : OFF (Last error: Password mismatch)

MTY-DIST#show cts role-based permissions
 No permissions installed

MTY-DIST#show cts role-based sgt-map all
 No SGT-IP mappings found

=== Interface Config (Monterrey) ===
interface Vlan200
 description OT_SCADA_Network
 ip address 10.200.200.1 255.255.255.0
 ! Missing: cts role-based enforcement

interface Vlan100
 description IT_Users
 ip address 10.200.100.1 255.255.255.0
 cts role-based enforcement

=== ISE TrustSec Config ===
SGT Matrix: OT_Devices(100) ↔ IT_Users(10) = DENY_ALL
SGT Matrix: OT_Devices(100) ↔ OT_Servers(101) = PERMIT_SCADA
SXP Device Registration: Both switches registered`,
    question: tc("¿Por qué los SGTs no se propagan a Monterrey y qué configuraciones faltan para lograr la segmentación IT/OT?", "ticket"),
    hint: tc("Revisa el estado de la conexión SXP y busca discrepancias en la configuración entre los dos switches. También verifica si el enforcement está habilitado en TODAS las interfaces relevantes.", "ticket"),
    solution: tc("El problema tiene dos causas:\n\n1. SXP PASSWORD MISMATCH: Después del maintenance window, el equipo de red cambió las contraseñas de SXP en un switch pero no en el otro. La conexión SXP muestra 'OFF - Password mismatch'. Solución: Alinear el password de SXP en ambos switches (cts sxp default password [password]).\n\n2. ENFORCEMENT FALTANTE: En el switch de Monterrey, la interfaz VLAN 200 (OT/SCADA) NO tiene 'cts role-based enforcement' configurado. Sin este comando, aunque los SGTs se propaguen, las políticas SGACL no se aplican en esa VLAN. Solución: Agregar 'cts role-based enforcement' en la VLAN 200.\n\nPASOS COMPLETOS:\n- Corregir password SXP en ambos extremos\n- Verificar que la conexión SXP suba a estado 'ON'\n- Agregar 'cts role-based enforcement' en VLAN 200\n- Verificar propagación: 'show cts role-based sgt-map all' debe mostrar los mappings\n- Verificar políticas: 'show cts role-based permissions' debe mostrar las matrices SGACL\n- Probar segmentación: el tráfico IT→OT debe ser denegado según la matriz ISE", "ticket"),
    licensingAngle: tc("TrustSec/SGT requiere licencia Advantage. Verificar que los switches de Monterrey también estén reportando a ISE y que las licencias Advantage cubran los endpoints de ambos sitios.", "ticket"),
    points: 500
  },
  {
    id: "TKT-2026-004",
    title: tc("Command Authorization no aplica — todos los administradores obtienen privilege 15", "ticket"),
    severity: "high",
    vertical: tc("🏛️ Gobierno / Cumplimiento NOM", "ticket"),
    domain: tc("TACACS+", "ticket"),
    scenario: tc("La Secretaría de Infraestructura Digital reporta que configuraron ISE para Device Administration con TACACS+ en 200 switches y routers. La autenticación funciona: los administradores pueden hacer login con sus credenciales de Active Directory. Sin embargo, todos obtienen privilege 15 completo sin importar su rol.\n\nEl plan era tener 3 niveles: 'Admin_Full' (privilege 15), 'Admin_Red' (show commands + interface config), y 'Helpdesk' (solo show commands). En ISE configuraron Shell Profiles y Command Sets para cada rol, pero no se aplican.\n\nEl equipo de seguridad nota que en ISE Live Logs aparece 'TACACS+ Authentication succeeded' pero no hay registros de command authorization. Sospechan que el problema está en ISE.", "ticket"),
    symptoms: `=== Switch Config (Catalyst 9200) ===
aaa new-model
aaa authentication login default group tacacs+ local
aaa authorization exec default local
aaa authorization commands 15 default local
aaa accounting exec default start-stop group tacacs+
!
tacacs server ISE-PSN1
 address ipv4 10.10.10.50
 key 7 08354942071C11
tacacs server ISE-PSN2
 address ipv4 10.10.10.51
 key 7 08354942071C11
!
aaa group server tacacs+ ISE-TACACS
 server name ISE-PSN1
 server name ISE-PSN2

=== ISE Device Admin Policy ===
Policy Set: GOB_Device_Admin
 Authentication: ISE-AD (Active Directory)
 Authorization Rules:
   Rule 1: IF AD-Group = "IT-Full-Admin" THEN Shell Profile: PRIV15
   Rule 2: IF AD-Group = "IT-Network-Ops" THEN Shell Profile: PRIV7 + CmdSet: NETWORK_OPS
   Rule 3: IF AD-Group = "IT-Helpdesk" THEN Shell Profile: PRIV1 + CmdSet: SHOW_ONLY
   Default: DenyAccess

=== ISE Live Logs ===
Event: TACACS+ Authentication - PASS
User: carlos.mendez@gobierno.mx
Device: SW-PISO3 (10.20.30.40)
Protocol: TACACS+
Status: AuthenticationPassed
[No TACACS+ Authorization entries found in logs]

=== ISE Node Config ===
PSN ise-psn01: Personas = Policy Service
  RADIUS: Enabled
  TACACS+: DISABLED  ← !!!
PSN ise-psn02: Personas = Policy Service
  RADIUS: Enabled
  TACACS+: DISABLED  ← !!!`,
    question: tc("¿Por qué la command authorization no se aplica y todos obtienen privilege 15? Identifica TODOS los errores de configuración (hay al menos 3).", "ticket"),
    hint: tc("Revisa la configuración AAA en el switch: ¿a dónde apuntan los comandos de authorization? También verifica si TACACS+ está realmente habilitado en los PSN de ISE.", "ticket"),
    solution: tc("Hay TRES errores:\n\n1. AAA AUTHORIZATION EN SWITCH APUNTA A LOCAL: Las líneas 'aaa authorization exec default local' y 'aaa authorization commands 15 default local' usan 'local' en vez de 'group tacacs+ local'. Esto significa que la autorización se resuelve localmente en el switch (privilege 15 por default) sin consultar a ISE. Corrección: 'aaa authorization exec default group tacacs+ local' y 'aaa authorization commands 15 default group tacacs+ local'.\n\n2. TACACS+ DESHABILITADO EN PSN: Aunque ISE tiene las políticas de Device Admin configuradas, el servicio TACACS+ está DISABLED en ambos PSN. La autenticación pasa porque el switch está usando el server group TACACS+ para authentication pero local para authorization. Corrección: Habilitar TACACS+ en cada PSN (Administration > System > Deployment > PSN > Edit > Enable Device Admin Service).\n\n3. COMMAND SETS NO VINCULADOS: Aunque existen Shell Profiles y Command Sets, es necesario verificar que estén correctamente vinculados en las Authorization Rules y que el switch envíe las solicitudes de command authorization a ISE.\n\nORDEN DE CORRECCIÓN: Primero habilitar TACACS+ en los PSN, luego corregir la config AAA en los switches (empezar con un switch de prueba), verificar en ISE Live Logs que aparezcan eventos de TACACS+ Authorization.", "ticket"),
    licensingAngle: tc("Device Admin con TACACS+ requiere L-ISE-TACACS-ND= por cada PSN donde se habilite el servicio. Verificar que las licencias estén instaladas para los 2 PSN. No se requiere Essentials si solo usan TACACS+.", "ticket"),
    points: 500
  },
  {
    id: "TKT-2026-005",
    title: tc("Portal de Guest no carga — sponsors crean cuentas pero invitados ven 'Site Unavailable'", "ticket"),
    severity: "high",
    vertical: tc("🎓 Educación / BYOD Masivo", "ticket"),
    domain: tc("Guest Access", "ticket"),
    scenario: tc("La Universidad Tecnológica del Valle tiene un evento de bienvenida con 2,000 estudiantes de nuevo ingreso que necesitan acceso WiFi temporal. Los sponsors (coordinadores de carrera) crean cuentas guest exitosamente en el Sponsor Portal de ISE.\n\nEl problema: cuando los estudiantes se conectan al SSID 'UTValle-Invitados' y abren un browser, son redirigidos a una URL de ISE pero el portal muestra 'Site Unavailable' o 'No se puede acceder a este sitio'. Algunos estudiantes con Android ven el captive portal detector pero la página está en blanco.\n\nAdemás, las notificaciones de credenciales por email que configura el sponsor nunca llegan a los estudiantes. El equipo de TI tiene un WLC Catalyst 9800 con APs 9115AXE en modo FlexConnect.", "ticket"),
    symptoms: `=== WLC 9800 Config ===
wlan UTValle-Invitados 5 UTValle-Invitados
 security web-auth authentication-list ISE-WEBAUTH
 security web-auth parameter-map global

ip access-list extended REDIRECT-ACL
 permit ip any any        ← Problem!

=== WLC Client Status ===
Client MAC: AA:BB:CC:11:22:33
Status: Web Auth Pending
IP: 172.16.50.100
VLAN: 50 (Guest)

=== DNS Test (from Guest VLAN) ===
$ nslookup ise-guest.utvalle.edu.mx
** server can't find ise-guest.utvalle.edu.mx: NXDOMAIN

$ nslookup ise-psn01.utvalle.local
Server: 172.16.1.10
Address: 172.16.1.10
Name: ise-psn01.utvalle.local
Address: 10.10.10.50

=== ISE Portal Config ===
Portal Name: UTValle_Guest_Portal
FQDN: ise-guest.utvalle.edu.mx
Interface: GigabitEthernet 0 (Management - 10.10.10.50)
Port: 8443

=== ISE Email/SMS Config ===
SMTP Server: smtp.utvalle.edu.mx
From: noreply@utvalle.edu.mx
Test Email: FAILED - Connection refused (port 25)

=== FlexConnect Profile ===
Flex Profile: CAMPUS_FLEX
 ACL mapping: [empty - no redirect ACL mapped]`,
    question: tc("Identifica todas las causas por las que el portal Guest no funciona y las notificaciones no llegan. Propón la solución completa.", "ticket"),
    hint: tc("En Catalyst 9800 con IOS-XE, el redirect ACL funciona diferente que en AireOS. También revisa si el FQDN del portal es resolvible desde la VLAN de invitados.", "ticket"),
    solution: tc("Hay CUATRO problemas:\n\n1. REDIRECT ACL INCORRECTO: En Catalyst 9800 (IOS-XE), el redirect ACL funciona al revés que AireOS. 'permit' significa 'redirigir este tráfico'. Con 'permit ip any any' se redirige TODO incluyendo HTTPS, causando que el WLC presente su propio certificado (no el de ISE). Corrección: La ACL debe ser 'deny ip any host 10.10.10.50' (excluir ISE de redirección), 'deny udp any any eq 53' (permitir DNS), 'permit tcp any any eq 80' (solo redirigir HTTP).\n\n2. DNS NO RESUELVE FQDN DEL PORTAL: El FQDN 'ise-guest.utvalle.edu.mx' no tiene registro A en el DNS accesible desde la VLAN Guest. Los clientes no pueden resolver el nombre. Corrección: Crear registro A en el DNS público/interno que apunte al IP de ISE (10.10.10.50) y asegurar que la VLAN Guest tenga acceso al DNS server.\n\n3. FLEX PROFILE SIN ACL: En modo FlexConnect, el redirect ACL debe estar mapeado en el Flex Profile con el botón 'Central Web Auth'. Sin esto, la redirección no funciona en APs en modo flex. Corrección: Agregar la ACL al Flex Profile.\n\n4. SMTP NO CONFIGURADO: Las notificaciones fallan porque el servidor SMTP rechaza la conexión en puerto 25. Posiblemente necesita autenticación o usa puerto 587. Corrección: Verificar configuración SMTP, puerto, credenciales y relay permissions.\n\nLa combinación de estos 4 problemas causa la experiencia 'Site Unavailable' + notificaciones perdidas.", "ticket"),
    licensingAngle: tc("Guest Access está incluido en Essentials. No se requiere upgrade de licencia para este use case. Sin embargo, si la universidad quiere Profiling para clasificar los dispositivos BYOD de estudiantes, necesitarían Advantage.", "ticket"),
    points: 500
  },
  {
    id: "TKT-2026-006",
    title: tc("EAP-TLS falla intermitentemente en Windows 11 — 'certificate verify failed'", "ticket"),
    severity: "critical",
    vertical: tc("🏢 Corporativo / Zero Trust", "ticket"),
    domain: tc("Certificates", "ticket"),
    scenario: tc("Consultora GlobalTech migró de PEAP-MSCHAPv2 a EAP-TLS como parte de su iniciativa Zero Trust. La migración fue exitosa para el 60% de los endpoints (Windows 10, macOS). Sin embargo, las laptops con Windows 11 23H2 fallan intermitentemente: algunas funcionan, otras reciben 'Authentication Failed' y quedan sin acceso.\n\nEl equipo de PKI emitió nuevos certificados de máquina desde una CA interna renovada hace 3 meses. Los endpoints Windows 11 que fallan tienen los certificados nuevos. Los que funcionan tienen certificados antiguos de la CA anterior (que aún no expiran).\n\nEl equipo de seguridad también reporta que configuraron TEAP como método de autenticación en ISE, pero algunos Windows 11 envían el certificado de máquina cuando deberían enviar el de usuario, causando que la política de autorización aplique el perfil incorrecto.", "ticket"),
    symptoms: `=== ISE Live Log (Failed Auth) ===
Event: Authentication Failed
User: MACHINE\\LAPTOP-W11-042
Auth Method: EAP-TLS
Failure Reason: OpenSSL:error:0A000086:SSL routines::certificate verify failed
Detail: EKU validation failed - Required: 1.3.6.1.5.5.7.3.2 (Client Auth), Found: 1.3.6.1.5.5.7.3.1 (Server Auth only)

=== ISE Certificate Store ===
Trusted Certificates:
  - GlobalTech-RootCA (old) - Valid until 2027 - Installed 2022
  - GlobalTech-SubCA-v1 (old) - Valid until 2026 - Installed 2022
  - GlobalTech-SubCA-v2 (NEW) - NOT INSTALLED ← !!!

=== New Certificate Template (from CA) ===
Template: "Machine-Auth-v2"
EKU: 1.3.6.1.5.5.7.3.1 (Server Authentication) ← WRONG!
     Should be: 1.3.6.1.5.5.7.3.2 (Client Authentication)
Subject: CN=LAPTOP-W11-042.globaltech.com
Issuer: GlobalTech-SubCA-v2

=== Old Certificate (working machines) ===
Template: "Machine-Auth-v1"
EKU: 1.3.6.1.5.5.7.3.2 (Client Authentication) ← CORRECT
Issuer: GlobalTech-SubCA-v1

=== TEAP Configuration Issue ===
ISE Authentication Policy: Allow TEAP
TEAP Inner Method: EAP-TLS (Machine) + EAP-TLS (User)
Windows 11 Behavior: Sends Machine cert in outer TLS AND inner TLS
Expected: Machine cert in outer, User cert in inner
Result: Authorization rule matches "Machine" context instead of "User"

=== ISE Certificate Auth Profile ===
Certificate Authentication Profile: EAP-TLS-Profile
  Principal Username: Subject - Common Name
  Certificate Status: OCSP check enabled
  EKU Validation: Enabled ← Blocks certs without Client Auth EKU`,
    question: tc("¿Por qué falla EAP-TLS en los Windows 11 nuevos pero no en los antiguos? Explica la cadena completa de errores y la solución para cada uno.", "ticket"),
    hint: tc("Compara los certificados de las máquinas que funcionan vs las que fallan. Presta atención al Extended Key Usage (EKU) y a la cadena de confianza (CA intermedia).", "ticket"),
    solution: tc("Hay TRES problemas encadenados:\n\n1. EKU INCORRECTO EN TEMPLATE NUEVO: El template 'Machine-Auth-v2' de la nueva CA tiene EKU '1.3.6.1.5.5.7.3.1' (Server Authentication) en vez de '1.3.6.1.5.5.7.3.2' (Client Authentication). ISE tiene EKU Validation habilitado y rechaza los certificados nuevos. Las máquinas con certs viejos (template v1 con Client Auth correcto) funcionan. Solución: Corregir el template en la CA para incluir Client Authentication EKU y re-emitir los certificados.\n\n2. CA INTERMEDIA NO IMPORTADA: La nueva SubCA-v2 NO está en el Trust Store de ISE. Aunque el Root CA es el mismo, ISE no puede validar la cadena de confianza de los certs nuevos porque falta el intermediate. Solución: Importar GlobalTech-SubCA-v2 en Administration > System > Certificates > Trusted Certificates.\n\n3. TEAP + WINDOWS 11 BEHAVIOR: Windows 11 23H2 tiene un comportamiento conocido donde envía el certificado de máquina tanto en el outer como inner TLS de TEAP, en vez de machine-outer/user-inner. Esto causa que ISE aplique autorización en contexto 'Machine' en vez de 'User'. Solución: Configurar el supplicant de Windows via GPO para especificar explícitamente qué certificado usar en cada fase, o ajustar las authorization rules de ISE para manejar ambos contextos.\n\nPRIORIDAD: Primero importar SubCA-v2, luego corregir el template EKU, re-emitir certs, y finalmente ajustar TEAP.", "ticket"),
    licensingAngle: tc("EAP-TLS y TEAP están disponibles en Essentials (son métodos de autenticación RADIUS básicos). No se requiere upgrade de licencia. Sin embargo, si quieren agregar Posture assessment post-autenticación como parte de Zero Trust, necesitarían Premier.", "ticket"),
    points: 500
  }
]; }
Object.defineProperty(window, 'TROUBLE_TICKETS', { get: getTROUBLE_TICKETS, configurable: true });
