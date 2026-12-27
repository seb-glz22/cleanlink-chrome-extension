# Política de Privacidad / Privacy Policy — CleanLink

**Última actualización / Last updated:** 27 de diciembre de 2026  
**Versión de la extensión:** 1.0.0

---

## Español

### 1. Compromiso de Privacidad (Procesamiento 100 % Local)
**CleanLink** está diseñada bajo el principio de **privacidad por diseño**. Toda lectura, análisis y limpieza de enlaces ocurre exclusivamente de forma local dentro de tu navegador Google Chrome.

- **No recopilamos datos personales** ni identificadores de usuario.
- **No enviamos tus enlaces ni el contenido de tu portapapeles** a ningún servidor propio ni de terceros.
- **No realizamos peticiones de red externas** (`0` llamadas HTTP/HTTPS).
- **No almacenamos historial** de enlaces limpiados, estadísticas de uso ni telemetría.
- **No utilizamos cookies, analítica ni rastreadores** de ningún tipo.

### 2. Uso de Permisos de Google Chrome
CleanLink solicita únicamente los dos permisos mínimos estrictamente necesarios en Manifest V3:

| Permiso | Propósito exclusivo |
| :--- | :--- |
| `clipboardRead` | Leer el texto actualmente copiado en tu portapapeles **únicamente** en el momento en que haces clic explícitamente en el botón *«Limpiar enlace copiado»*. |
| `clipboardWrite` | Reemplazar el contenido de tu portapapeles con la URL limpia **únicamente** cuando se detectan y eliminan parámetros de rastreo. |

La extensión **no** lee tu historial de navegación, **no** accede a tus pestañas abiertas ni a las páginas web que visitas, y **no** monitorea tu portapapeles en segundo plano.

### 3. Cambios a esta Política
Cualquier actualización futura de esta política (por ejemplo, si una versión posterior incorpora funciones opcionales) se publicará de forma transparente en este mismo documento y en las notas de lanzamiento (`CHANGELOG.md`).

### 4. Contacto
Si tienes preguntas sobre privacidad o deseas reportar un enlace con nuevos parámetros de rastreo, puedes abrir un *issue* en el repositorio oficial del proyecto en GitHub.

---

## English

### 1. Privacy Commitment (100% Local Processing)
**CleanLink** is built with **privacy by design**. All URL inspection and tracker removal happens exclusively locally inside your Google Chrome browser.

- **We do not collect personal data** or user identifiers.
- **We never transmit your links or clipboard contents** to any first-party or third-party server.
- **Zero external network requests** (`0` HTTP/HTTPS calls).
- **No browsing or cleaning history** is stored locally or remotely.
- **No cookies, analytics, telemetry, or third-party SDKs.**

### 2. Chrome Permissions Usage
CleanLink requests only the two minimal Manifest V3 permissions strictly required for its single-button workflow:

| Permission | Exclusive Purpose |
| :--- | :--- |
| `clipboardRead` | Reads the text currently in your clipboard **only** when you explicitly click the *"Clean copied link"* button. |
| `clipboardWrite` | Writes the cleaned URL back to your clipboard **only** when tracking parameters are detected and removed. |

CleanLink does **not** access your browsing history, open tabs, or visited websites, and does **not** monitor your clipboard in the background.

### 3. Policy Updates
Any future updates to this policy will be published transparently in this document and recorded in `CHANGELOG.md`.

### 4. Contact
For privacy questions or to report links containing new tracking parameters, please open an issue in the official GitHub repository.
