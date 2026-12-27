# Especificación de Requisitos de Software (SRS) — CleanLink v1.0

**Proyecto:** CleanLink — Extensión de Google Chrome para Eliminación de Trackers en Enlaces  
**Código del proyecto:** `CLNK-EXT-001`  
**Fase Cascada:** Fase 2 — Análisis de Requisitos  
**Versión del documento:** 1.0  
**Fecha:** 27 de diciembre de 2026  
**Estado:** Listo para revisión y aprobación (*Gate 2*)  
**Documentos relacionados:** [Project Brief](./project-brief.md) · [Project Charter](./project-charter.md) · [Arquitectura](./architecture.md) · [Prototipo Validado](../beta-prototype/AGILE_PROTOTYPE.md)

---

## 1. Introducción

### 1.1 Propósito
Este documento especifica de forma completa, verificable y sin ambigüedades los requisitos funcionales, no funcionales, reglas de negocio y casos de borde de la versión **`1.0.0`** de la extensión **CleanLink** para Google Chrome (Manifest V3). Sirve como línea base congelada para la Fase 3 (Diseño), Fase 4 (Implementación) y Fase 5 (Verificación/QA).

### 1.2 Alcance del Producto (v1.0.0)
**CleanLink** es una extensión de navegador 100 % local que, al hacer clic en su icono de la barra de Chrome, despliega un menú (*popup*) con una única acción principal: leer el enlace copiado en el portapapeles, eliminar los parámetros y segmentos de rastreo (*trackers* de marketing y de identificación del usuario que comparte) preservando los parámetros funcionales, y devolver la URL limpia al portapapeles con confirmación visual inmediata.

Quedan **fuera de alcance** en v1.0 todos los ítems listados en la Sección 4.2 del [Project Charter](./project-charter.md) (resolución HTTP de acortadores, interceptación automática en segundo plano, panel de configuración personalizada, historial persistente, menú contextual, soporte fuera de Chrome y backend).

### 1.3 Definiciones y Acrónimos
- **MV3:** Manifest V3 de Google Chrome Extensions.
- **Tracker:** Parámetro de consulta (tras `?`) o segmento de ruta (ej. `/ref=...`) añadido a una URL para rastreo publicitario, analítica o atribución al perfil del usuario que comparte.
- **Allowlist (Lista blanca):** Regla por plataforma/ruta que conserva exclusivamente parámetros funcionales declarados y elimina cualquier otro parámetro (neutraliza trackers rotativos/ofuscados).
- **Blocklist (Lista negra):** Regla que elimina parámetros/prefijos conocidos de rastreo y conserva todo lo demás.
- **Acortador con rastro en servidor:** Enlace corto (ej. `vm.tiktok.com/...`, `amzn.to/...`) que oculta la atribución en una redirección HTTP del servidor en lugar de exponerla tras `?`.
- **CSP:** *Content Security Policy* (Política de Seguridad de Contenidos).

### 1.4 Entradas del Prototipo Validado (`beta-prototype`)
Esta especificación incorpora cuatro hallazgos verificados en pruebas reales durante el prototipo:
1. Plataformas como Instagram rotan/ofuscan los nombres de parámetros de perfil (`jplx`, `avpt`, etc. en lugar de solo `igsh`), requiriendo **reglas `allowlist`**.
2. Amazon inserta `/ref=...` dentro del *pathname* antes de `?` y múltiples trackers patrocinados (`aref`, `sp_csd`, `psc`, `__mk_*`, `dib`), requiriendo **reglas acotadas por ruta (`pathPattern`)** + limpieza de ruta.
3. Los acortadores móviles de TikTok y Amazon no pueden limpiarse sin red; deben detectarse con un **estado de aviso explícito** para evitar falsos positivos de «enlace limpio».
4. El flujo `navigator.clipboard` + permisos `clipboardRead`/`clipboardWrite` bajo clic del usuario funciona en Chrome MV3 sin requerir permisos sobre pestañas ni ejecución continua en segundo plano.

---

## 2. Descripción General

### 2.1 Perspectiva del Producto
CleanLink opera como una extensión autónoma de Google Chrome sin servidores externos, bases de datos remotas ni dependencias de ejecución en tiempo real. Toda lógica se empaqueta en código estático auditado bajo MV3.

### 2.2 Perfil de Usuarios
- **Usuario final cotidiano:** Copia enlaces desde redes sociales, mensajería o tiendas online y desea compartirlos limpios en un clic sin conocimientos técnicos.
- **Usuario avanzado / creador / profesional:** Comparte frecuentemente enlaces de campañas, productos o videos y necesita garantías de privacidad y de que los parámetros funcionales (ej. minuto exacto de un video de YouTube) no se rompan.

### 2.3 Restricciones Operativas y de Diseño
- **Política de cero red (Confirmada en `ADR-006`):** La extensión no realizará ninguna solicitud HTTP/HTTPS ni usará `host_permissions` en v1.0.
- **Principio de mínimo privilegio:** Únicamente `clipboardRead` y `clipboardWrite` en `manifest.json`.
- **Cumplimiento CSP MV3:** Prohibido código remoto, `eval`, `new Function` o scripts inline en HTML.

---

## 3. Requisitos Funcionales (RF)

| ID | Prioridad | Requisito Funcional | Criterio de Verificación |
| :--- | :---: | :--- | :--- |
| **RF-01** | Must | **Popup de acción única:** Al hacer clic en el icono de CleanLink en la barra de Chrome, debe abrirse un menú desplegable que muestre la identidad de la extensión y un único botón de acción principal («Limpiar enlace copiado» / *Clean copied link*). | Al pulsar el icono de la extensión se renderiza el popup en `< 150 ms` con exactamente una acción interactiva principal y sin scroll vertical innecesario. |
| **RF-02** | Must | **Lectura del portapapeles bajo gesto del usuario:** La extensión solo leerá el texto del portapapeles cuando el usuario pulse el botón principal del popup (nunca de forma automática al abrir el popup ni en segundo plano). | Sin pulsar el botón no se invoca `navigator.clipboard.readText()`. Al pulsar el botón se deshabilita temporalmente para prevenir dobles ejecuciones concurrentes. |
| **RF-03** | Must | **Normalización y validación de URL:** El texto leído debe recortarse (`trim`) y validarse mediante el parser estándar `URL`. Solo se aceptarán URLs bien formadas con protocolo `http:` o `https:`. | Entradas vacías/espacios retornan estado `empty`; texto plano y protocolos no permitidos (`javascript:`, `data:`, `ftp:`, `file:`, `chrome:`) retornan `invalid_url` sin alterar el portapapeles. |
| **RF-04** | Must | **Desenvuelto local de redirecciones y detección de redirecciones opacas en servidor:** Antes de limpiar parámetros: (1) Si la URL es un envoltorio de redirección con destino `http/https` embebido (`google.*/aclk` con `adurl`, `google.*/url` con `q`/`url`, `l.facebook.com`/`l.instagram.com` con `u`, `youtube.com/redirect` con `q`), desenvolverla 100 % en local y sanitizar el destino; (2) Si es un acortador o anuncio opaco sin destino visible en la URL —TikTok (`vm.tiktok.com/*`, `vt.tiktok.com/*`, `tiktok.com/t/*`), Amazon (`a.co/d/*`, `amzn.eu/d/*`, `amzn.asia/d/*`, `amzn.to/*`) o Google Ads (`google.*/aclk` / `googleadservices.com/pagead/aclk` con `adurl`/`q` vacíos)— mostrar aviso explícito sin alterar el portapapeles ni realizar peticiones HTTP. | Desenvuelve y limpia `google.com/aclk?...&adurl=https://...` en 1 clic; retorna `shortened_tracker_link` con guía clara en enlaces opacos (`adurl=` vacío, `vm.tiktok.com`, `amzn.to`) sin corromper `gclid` ni reportar falsamente «enlace limpio». |
| **RF-05** | Must | **Limpieza de trackers incrustados en ruta (*pathname*):** En dominios de Amazon (`amazon.*`), el motor debe eliminar segmentos `/ref=...` presentes en el *pathname* (antes de `?`), conservando `/` si la ruta quedara vacía. | `https://www.amazon.es/Producto/dp/B01MZGUY8B/ref=sr_1_3_sspa` → `https://www.amazon.es/Producto/dp/B01MZGUY8B`, registrando el segmento eliminado en la lista de trackers removidos. |
| **RF-06** | Must | **Motor híbrido de sanitización de parámetros de consulta (`?`):** El motor debe evaluar cada parámetro de `searchParams` (comparación insensible a mayúsculas/minúsculas) usando reglas por plataforma/ruta + catálogo global: <br>• Si aplica una regla `allowlist` (por dominio y, si existe, `pathPattern`), conservar **solo** `allowParams` y eliminar todo lo demás.<br>• En caso contrario, eliminar cualquier parámetro presente en `default-trackers.json` (exactos o prefijos) o en la regla `blocklist` de la plataforma.<br>• Eliminar `?` residual cuando no queden parámetros y preservar intacto el fragmento `#hash`. | Pasan al 100 % todos los casos de `tests/fixtures/sample-urls.json` (Instagram rotativos `jplx`/`avpt`, YouTube preservando `v`/`t`/`list`, Amazon producto vs búsqueda `/s?k=`, TikTok completo, X/Twitter, Spotify, LinkedIn, Facebook, Reddit, AliExpress, MercadoLibre, UTM genéricos y preservación de `#hash`). |
| **RF-07** | Must | **Escritura condicional del portapapeles:** Solo si el resultado es `cleaned` (se eliminó al menos un parámetro o segmento de ruta), la extensión sobrescribirá el portapapeles con `cleanedUrl`. | En estados `already_clean`, `shortened_tracker_link`, `empty`, `invalid_url` y `error`, el contenido original del portapapeles permanece intacto. |
| **RF-08** | Must | **Retroalimentación visual estructurada:** Tras pulsar el botón, el popup debe mostrar un estado visual claro y diferenciado para cada resultado: éxito (cantidad de trackers eliminados + lista resumida + URL limpia resultante), ya limpio, aviso de acortador, portapapeles vacío, URL inválida o error de portapapeles. | Cada estado muestra mensaje textual localizado, estilo semántico distinto (éxito/info/aviso/error) y región accesible `aria-live="polite"`. |
| **RF-09** | Must | **Internacionalización (`es` / `en`):** Todos los textos visibles de la extensión (`manifest.json` y UI del popup) deben resolverse mediante Chrome `i18n` (`public/_locales/es/messages.json` y `public/_locales/en/messages.json`), con `es` como idioma por defecto (`default_locale`). | Cambiar el idioma del navegador entre español e inglés actualiza título, botón y mensajes de estado sin textos codificados de forma rígida en la UI. |
| **RF-10** | Should | **Service Worker mínimo MV3:** Incluir un `service-worker.ts` mínimo conforme a MV3 para eventos de ciclo de vida (`onInstalled`) sin timers persistentes ni consumo en reposo. | El service worker se registra sin errores en `chrome://extensions` y permanece inactivo tras la instalación. |

---

## 4. Requisitos No Funcionales (RNF)

| ID | Categoría | Requisito No Funcional | Criterio de Medición |
| :--- | :--- | :--- | :--- |
| **RNF-01** | **Privacidad** | Procesamiento 100 % local. Prohibido enviar URLs, telemetría, analítica o almacenar historial de enlaces limpiados en `chrome.storage` o `localStorage`. | Auditoría en DevTools (pestaña Network del popup): `0` solicitudes salientes; `0` claves de historial en Storage. |
| **RNF-02** | **Seguridad** | Permisos mínimos (`clipboardRead`, `clipboardWrite`), sin `host_permissions` ni `<all_urls>`. Prevención estricta contra XSS: todo texto proveniente del portapapeles o de URLs debe renderizarse exclusivamente vía `textContent`, nunca `innerHTML`. | Revisión estática de `manifest.json` y código fuente (`0` usos de `innerHTML`/`eval`). |
| **RNF-03** | **Rendimiento** | La validación y sanitización en memoria debe completarse en `< 100 ms` (objetivo `< 10 ms`). El popup debe abrir en `< 150 ms` y el bundle total compilado (sin iconos) debe pesar `< 50 kB`. | Benchmark en Vitest y auditoría del tamaño en `dist/`. |
| **RNF-04** | **Usabilidad y Accesibilidad** | Diseño limpio, legible y compacto (`320 px` de ancho), soporte automático para tema claro y oscuro (`prefers-color-scheme`), contraste mínimo **WCAG 2.1 AA** (≥ 4.5:1 en texto normal), foco visible por teclado (`Tab` + `Enter`/`Space`) y `aria-live="polite"`. | Revisión manual con teclado y en ambos temas del SO/Chrome. |
| **RNF-05** | **Compatibilidad** | Compatible con Google Chrome estable moderno (Manifest V3, Chromium ≥ 114). | Carga sin advertencias en `chrome://extensions/` y pruebas manuales en Chrome estable. |
| **RNF-06** | **Mantenibilidad** | Reglas desacopladas del motor: trackers globales declarados en `src/core/rules/default-trackers.json` y reglas de plataforma en `src/core/rules/platform-rules.ts`, permitiendo añadir nuevos reportes de usuarios en minutos. | Incorporar un nuevo tracker requiere editar solo 1 archivo de reglas + 1 caso de fixture. |
| **RNF-07** | **Calidad de Código** | TypeScript en modo `strict`, ESLint (flat config) y Prettier sin errores; cobertura de pruebas unitarias ≥ 90 % en `src/core/`; pipeline CI verde en GitHub Actions. | `npm run typecheck`, `npm run lint`, `npm test` y `npm run build` con código de salida `0`. |
| **RNF-08** | **Confiabilidad de Build** | Scripts de build y test compatibles con carpetas sincronizadas en Windows/OneDrive usando `--configLoader native` en Vite/Vitest (lección `IMP-06`). | Ejecución reproducible de `npm test` y `npm run build` sin errores de bloqueo en `.vite-temp`. |

---

## 5. Catálogo Base de Reglas de Trackers (v1.0)

### 5.1 Reglas por Plataforma (`src/core/rules/platform-rules.ts`)

| Plataforma | Patrones de Host | `pathPattern` | Modo | Parámetros Permitidos / Bloqueados | Limpieza de Ruta |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Instagram** | `instagram.com` | *(todos)* | `allowlist` | Permite: `img_index`, `hl`, `next` (elimina `igsh`, `jplx`, `avpt`, `utm_*`, rotativos) | — |
| **TikTok** | `tiktok.com` | *(todos)* | `allowlist` | Permite: `q`, `lang` (elimina `sec_uid`, `u_code`, `user_id`, `share_author_id`, `_t`, `_r`, `web_id`, etc.) | Acortadores `vm`/`vt`/`/t/` → aviso |
| **Spotify** | `spotify.com` | *(todos)* | `allowlist` | Permite: `t` (elimina `si`, `pt`, `context`, `nd`, `dl_branch`, rotativos) | — |
| **X / Twitter** | `x.com`, `twitter.com` | *(todos)* | `allowlist` | Permite: `q`, `f`, `lang`, `max_id` (elimina `s`, `t`, `ref_src`, `ref_url`, `cxt`, `cn`, `ref`) | — |
| **Amazon (Producto)** | `amazon.*` | `/\/(?:dp\|gp\/product)\/[A-Z0-9]{10}(?:\/\|$)/i` | `allowlist` | Permite: *(ninguno)* — elimina `aref`, `sp_csd`, `psc`, `dib`, `crid`, `tag`, `keywords`, `__mk_*`, `hv*`, etc. | Elimina `/ref=...` en ruta |
| **Amazon (General/Búsqueda)** | `amazon.*` | *(fallback)* | `blocklist` | Bloquea: `ref`, `ref_`, `aref`, `tag`, `qid`, `sr`, `keywords`, `dib`, `dib_tag`, `sprefix`, `crid`, `dchild`, `linkcode`, `camp`, `creative`, `creativeasin`, `ascsubtag`, `social_share`, `content-id`, `starsleft`, `skiptwisterog`, `ufe`, `mcid`, `sbo`, `nsdoptoutparam`, `hydadcr`, `rnid`, `xpid`, `psc` + prefijos `cm_sw_r`, `__mk_`, `hv`, `sp_` | Elimina `/ref=...` en ruta; acortadores `a.co`/`amzn.eu`/`amzn.to` → aviso |
| **YouTube** | `youtube.com`, `youtu.be` | *(todos)* | `blocklist` | Bloquea: `si`, `pp`, `feature`, `ab_channel`, `kw`, `attr_tag` (preserva `v`, `t`, `list`, `index`, `search_query`, `lc`) | — |
| **Facebook** | `facebook.com` | *(todos)* | `blocklist` | Bloquea: `fbclid`, `mibextid`, `rdid`, `share_url`, `__tn__`, `ref`, `fref`, `hc_ref`, `refsrc` + prefijo `__cft__` | — |
| **LinkedIn** | `linkedin.com` | *(todos)* | `blocklist` | Bloquea: `trk`, `trkinfo`, `lipi`, `licu`, `originalsubdomain`, `refid`, `trackingid`, `ebp`, `midtoken`, `midsig`, `otptoken`, `rcm` | — |
| **Reddit** | `reddit.com` | *(todos)* | `blocklist` | Bloquea: `rdt`, `share_id`, `ref`, `ref_source`, `ref_campaign` (preserva `context`) | — |
| **AliExpress** | `aliexpress.*` | *(todos)* | `blocklist` | Bloquea: `aff_fcid`, `aff_fsk`, `aff_platform`, `aff_trace_key`, `terminal_id`, `afsmartredirect`, `spm`, `algo_pvid`, `algo_exp_id`, `pdp_npi`, `curpageloguid`, `utparam-url` | — |
| **MercadoLibre** | `mercadolibre.*`, `mercadolivre.*` | *(todos)* | `blocklist` | Bloquea: `tracking_id`, `polycard_client`, `sid`, `wid`, `searchvariation`, `position`, `search_layout` | — |

### 5.2 Catálogo Global (`src/core/rules/default-trackers.json`)
- **Parámetros exactos globales:** `fbclid`, `gclid`, `dclid`, `gbraid`, `wbraid`, `msclkid`, `yclid`, `ttclid`, `twclid`, `li_fat_id`, `irclickid`, `rb_clickid`, `click_id`, `gad_source`, `gad_campaignid`, `s_kwcid`, `ef_id`, `epik`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`, `hsctatracking`, `mkt_tok`, `oly_enc_id`, `oly_anon_id`, `vero_id`, `wickedid`, `zanpid`, `_openstat`, `_bta_tid`, `_bta_c`, `dm_i`, `wt_mc`, `cmpid`, `icid`, `ncid`, `ocid`, `scid`, `s_cid`, `src_cmp`, `aff_id`, `aff_sub`, `spm`, `scm`, `igsh`, `igshid`, `si`, `share_id`, `ref_src`, `ref_url`, `tracking_id`.
- **Prefijos globales de alta confianza:** `utm_`, `hsa_`, `mtm_`, `pk_`, `pf_rd_`, `pd_rd_`, `itm_`, `vero_`, `oly_`, `mc_`, `matt_`, `cq_`, `reco_`.

---

## 6. Matriz de Casos de Borde (*Edge Cases*)

| Caso | Ejemplo de Entrada en Portapapeles | Resultado Esperado (`status`) | ¿Sobrescribe Portapapeles? |
| :--- | :--- | :---: | :---: |
| **EC-01** | Portapapeles vacío o solo espacios/saltos de línea | `empty` | No |
| **EC-02** | Texto plano (`"Hola mundo"`) o frase con URL incrustada | `invalid_url` | No |
| **EC-03** | Esquema no HTTP (`javascript:alert(1)`, `ftp://...`, `chrome://extensions`) | `invalid_url` | No |
| **EC-04** | URL con espacios al inicio/fin y sin trackers (`" https://example.com/?id=5 "`) | `already_clean` | No |
| **EC-05** | URL con parámetros duplicados (`?utm_source=a&utm_source=b&id=1`) | `cleaned` (`?id=1`, sin duplicados residuales) | Sí |
| **EC-06** | URL con trackers en mayúsculas (`?UTM_SOURCE=x&trkInfo=1`) | `cleaned` | Sí |
| **EC-07** | URL con trackers + fragmento `#ancla` (`?utm_medium=email#seccion-2`) | `cleaned` (preserva `#seccion-2`) | Sí |
| **EC-08** | Instagram Reel con tracker rotativo (`?avpt=...` o `?jplx=...`) | `cleaned` (URL limpia sin `?`) | Sí |
| **EC-09** | Amazon producto patrocinado (`/dp/B01MZGUY8B/ref=sr_1_3_sspa?aref=...&sp_csd=...`) | `cleaned` (`/dp/B01MZGUY8B`) | Sí |
| **EC-10** | Amazon búsqueda (`/s?k=cafe+quindio&__mk_es_ES=...&crid=...`) | `cleaned` (`/s?k=cafe+quindio`) | Sí |
| **EC-11** | Acortador móvil de TikTok (`https://vm.tiktok.com/ZMh1Ab2Cd/`) | `shortened_tracker_link` (aviso claro) | No |
| **EC-12** | Anuncio patrocinado opaco de Google Ads (`https://www.google.com/aclk?...&q=&adurl=`) | `shortened_tracker_link` (`google_ads`, aviso claro sin tocar `gclid`) | No |
| **EC-13** | Redirección con destino embebido (`google.com/aclk?...&adurl=https://...`, `l.facebook.com/l.php?u=...`, `youtube.com/redirect?q=...`) | `cleaned` (desenvuelve y limpia el destino en 1 clic) | Sí |
| **EC-14** | Error del navegador al leer o escribir el portapapeles | `clipboard_error` (mensaje diagnóstico sin crash) | No |

---

## 7. Matriz de Trazabilidad

| Objetivo Charter | Requisitos Asociados | Módulos Principales | Verificación QA |
| :--- | :--- | :--- | :--- |
| **OBJ-01** (Precisión ≥ 99 %, 0 falsos positivos) | `RF-03`, `RF-04`, `RF-05`, `RF-06` | `src/core/url-validator.ts`, `src/core/url-sanitizer.ts`, `src/core/rules/` | `tests/unit/url-validator.test.ts`, `tests/unit/url-sanitizer.test.ts`, `tests/fixtures/sample-urls.json` |
| **OBJ-02** (1 clic, < 100 ms) | `RF-01`, `RF-02`, `RF-07`, `RF-08`, `RNF-03`, `RNF-04` | `src/popup/`, `src/services/clipboard-service.ts`, `src/styles/tokens.css` | `tests/unit/clipboard-service.test.ts`, `tests/integration/popup-clean-flow.test.ts` |
| **OBJ-03** (Privacidad total, 0 red) | `RF-02`, `RF-04`, `RNF-01`, `RNF-02` | `public/manifest.json`, `src/services/`, `src/core/` | Auditoría DevTools Network + revisión de permisos |
| **OBJ-04** (Cobertura ≥ 90 %, calidad CI) | `RF-09`, `RF-10`, `RNF-06`, `RNF-07`, `RNF-08` | `tsconfig.json`, `eslint.config.mjs`, `.github/workflows/ci.yml` | CI verde + reporte de cobertura Vitest |
| **OBJ-05** (Paquete listo Chrome Web Store) | `RF-09`, `RNF-02`, `RNF-05` | `public/manifest.json`, `public/icons/`, `public/_locales/`, `scripts/package-extension.mjs` | `docs/privacy-policy.md`, `docs/release-checklist.md` |

---

## 8. Compuerta de Aprobación (*Gate 2 Sign-off*)

La aprobación de este SRS congela el alcance funcional de **CleanLink v1.0.0** y habilita formalmente la ejecución conforme al diseño de la Fase 3 ([architecture.md](./architecture.md)). Cualquier requisito nuevo posterior se gestionará mediante *Change Request* o pasará al *backlog* de `v1.1`.

| Rol | Estado | Fecha |
| :--- | :--- | :--- |
| **Sponsor / Product Owner** | Aprobado (Gate 2) | 27 / 12 / 2026 |
| **Arquitecto / Desarrollador** | Elaborado y alineado al prototipo | 27 / 12 / 2026 |
