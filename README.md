# Investigación Teórica: Integración de Refresh Tokens

A continuación se presentan las respuestas fundamentadas sobre la arquitectura de seguridad y la implementación de Refresh Tokens en ecosistemas distribuidos.

## 1. Dado que los JWT son Stateless y en nuestra práctica expiran en 1 minuto, ¿de qué manera la implementación teórica de un Refresh Token solucionaría la experiencia del usuario sin comprometer la seguridad de los servicios distribuidos?

La implementación teórica de un *Refresh Token* soluciona este dilema mediante la emisión de dos tokens con propósitos distintos: un **Access Token** (de corta duración, como el de 1 minuto) y un **Refresh Token** (de larga duración, ej. 7 días).

**Mejora de la experiencia del usuario:**
Al expirar el Access Token tras 1 minuto, el usuario normal tendría que volver a escribir su usuario y contraseña, lo cual arruinaría por completo su experiencia. El Refresh Token evita esto: cuando el cliente detecta que el Access Token expiró (al recibir un error HTTP 401/403 de los microservicios), realiza automáticamente en segundo plano una petición al servidor de identidad (Auth Server) enviando el Refresh Token. El servidor lo valida y le devuelve un Access Token nuevo por otro minuto, todo sin que el usuario se dé cuenta ni tenga que loguearse de nuevo manualmente.

**Mantenimiento de la seguridad:**
La seguridad no se compromete porque los microservicios (distribuidos) siguen validando el Access Token de forma rápida y Stateless (sin consultar la base de datos). Si un atacante intercepta y roba el Access Token, su ventana de oportunidad es mínima (apenas 1 minuto). Si el atacante intenta usar el Refresh Token, tendría que hacerlo contra el servidor de autenticación central, el cual sí mantiene estado (Stateful) sobre los Refresh Tokens y puede revocarlo, detectando actividades anómalas de forma inmediata.

---

## 2. ¿En qué lugar del ecosistema (Cliente o Servidor) se debería almacenar y gestionar el ciclo de vida del Refresh Token según las buenas prácticas analizadas sobre la persistencia de cookies seguras?

Según las buenas prácticas arquitectónicas orientadas a la seguridad, el ciclo de vida del Refresh Token debe gestionarse de forma híbrida, con responsabilidades estrictas tanto en el Cliente como en el Servidor:

### En el Cliente (Almacenamiento Seguro)
El Refresh Token **jamás** debe almacenarse en el `localStorage` o `sessionStorage` del navegador, ya que estas memorias son altamente vulnerables a ataques de Cross-Site Scripting (XSS), permitiendo que un script malicioso inyectado robe el token.
La práctica obligatoria es almacenarlo en una **Cookie HTTP-Only**. Al configurar la cookie desde el servidor con las banderas `HttpOnly`, `Secure` y `SameSite=Strict`, se garantiza que:
*   Ningún código en JavaScript (ni siquiera el del propio frontend) pueda leerla, neutralizando por completo el riesgo de XSS.
*   El token viaje obligatoriamente encriptado a través del protocolo HTTPS.
*   Se mitiguen ataques de falsificación de peticiones a través de sitios cruzados (CSRF).

### En el Servidor (Gestión del Ciclo de Vida)
A diferencia del Access Token (que se verifica de forma completamente Stateless usando criptografía asimétrica), el Refresh Token **sí debe persistirse** en una base de datos o en un almacenamiento en memoria (como Redis) del lado del Servidor de Identidades.
Esta persistencia Stateful es obligatoria para poder gestionar el ciclo de vida y habilitar la **revocación activa de tokens**. Si un usuario decide presionar "Cerrar sesión en todos los dispositivos" o el administrador detecta que la cuenta fue comprometida, el servidor simplemente elimina o marca como inválido el Refresh Token en su base de datos. Así, cuando el Access Token de 1 minuto expire en el cliente, este no podrá canjear un nuevo token, cerrándose el acceso de manera contundente y segura.
