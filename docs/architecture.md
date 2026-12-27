# Documento de Arquitectura y Diseño — CleanLink v1.0

**Proyecto:** CleanLink — Extensión de Google Chrome para Eliminación de Trackers en Enlaces  
**Código del proyecto:** `CLNK-EXT-001`  
**Fase Cascada:** Fase 3 — Diseño del Sistema y UI/UX  
**Versión del documento:** 1.0  
**Fecha:** 27 de diciembre de 2026  
**Estado:** Listo para revisión y aprobación (*Gate 3*)  
**Documentos relacionados:** [Project Charter](./project-charter.md) · [SRS](./requirements-srs.md) · [Prototipo Validado](../beta-prototype/AGILE_PROTOTYPE.md)

---

## 1. Propósito y Principios Arquitectónicos

Este documento define la arquitectura de software, los contratos de datos, el diseño visual/UX del popup, el modelo de seguridad (Manifest V3) y el esquema de empaquetado de **CleanLink v1.0.0**, alineados al 100 % con los requisitos del [SRS](./requirements-srs.md) y la estructura de archivos del repositorio principal.

### Principios Rectores
1. **Arquitectura por Capas / Hexagonal Ligera:** La lógica de dominio (`src/core/`) es 100 % pura, determinista y completamente desacoplada de las APIs del DOM y de Chrome, garantizando pruebas unitarias instantáneas sin mocks complejos.
2. **Privacidad por Diseño (*Zero-Network*):** Cero llamadas `fetch`, cero `host_permissions`, cero persistencia de enlaces.
3. **Cero Dependencias de Runtime:** Ningún framework pesado (React/Vue/etc.) ni librería de terceros entra en el bundle final; se utilizan únicamente APIs nativas de la plataforma web (`URL`, `URLSearchParams`, `navigator.clipboard`, `chrome.i18n`).
4. **Fail-Safe:** Ninguna entrada inesperada ni fallo de portapapeles puede corromper el portapapeles del usuario ni bloquear la interfaz.

---

## 2. Arquitectura de Componentes y Capas

```mermaid
flowchart TD
    User["Usuario en Google Chrome"] --> PopupUI["Capa de Presentacion (src/popup + src/styles + _locales)"]
    PopupUI --> ClipboardSvc["Adaptador Portapapeles (src/services/clipboard-service.ts)"]
    PopupUI --> Sanitizer["Motor de Sanitizacion (src/core/url-sanitizer.ts)"]
    Sanitizer --> Validator["Validador de URLs (src/core/url-validator.ts)"]
    Sanitizer --> PlatformRules["Reglas por Plataforma y Ruta (src/core/rules/platform-rules.ts)"]
    Sanitizer --> GlobalRules["Catalogo Global Declarativo (src/core/rules/default-trackers.json)"]
    Sanitizer --> Shared["Tipos y Constantes (src/shared/types.ts + constants.ts)"]
    PopupUI --> Shared
    ClipboardSvc --> Shared
    ChromeRuntime["Chrome Extension Runtime (MV3)"] --> Manifest["Manifiesto e Iconos (public/manifest.json + public/icons)"]
    ChromeRuntime --> ServiceWorker["Service Worker Minimo (src/background/service-worker.ts)"]
```

### Responsabilidad por Módulo

| Módulo / Archivo | Capa | Responsabilidad Única | Dependencias Permitidas |
| :--- | :--- | :--- | :--- |
| `src/core/url-validator.ts` | Dominio | Recortar (`trim`), parsear con `new URL()`, validar protocolo `http:`/`https:` y detectar acortadores con rastro en servidor. | `src/shared/types.ts`, `src/shared/constants.ts` |
| `src/core/rules/default-trackers.json` | Dominio (Datos) | Catálogo declarativo JSON de parámetros exactos y prefijos de rastreo globales. | Ninguna |
| `src/core/rules/platform-rules.ts` | Dominio (Datos) | Reglas tipadas por plataforma y `pathPattern` (`allowlist` / `blocklist`) y definiciones de acortadores/rutas. | `src/shared/types.ts` |
| `src/core/url-sanitizer.ts` | Dominio | Orquestar validación, limpieza de ruta (Amazon `/ref=...`) y filtrado híbrido de query params preservando `#hash`. | `url-validator.ts`, `rules/*`, `shared/*` |
| `src/services/clipboard-service.ts` | Adaptador | Encapsular `navigator.clipboard.readText()` y `writeText()` traduciendo fallos nativos a errores tipados (`ClipboardServiceError`). | `src/shared/*`, Web Clipboard API |
| `src/popup/popup.html` | Presentación | Estructura semántica accesible del popup (cabecera, botón único, tarjeta de feedback, detalles de limpieza). | `popup.css`, `tokens.css`, `popup.ts` |
| `src/styles/tokens.css` | Presentación | Variables CSS (colores claro/oscuro, tipografía, espaciado, radios, sombras y estados semánticos). | Ninguna |
| `src/popup/popup.css` | Presentación | Estilos específicos de componentes del popup usando exclusivamente tokens de `tokens.css`. | `tokens.css` |
| `src/popup/popup.ts` | Presentación (Controlador) | Resolver cadenas `i18n`, gestionar el clic del botón, invocar `clipboard-service` + `url-sanitizer` y actualizar el DOM de forma segura (`textContent`). | `core/url-sanitizer.ts`, `services/clipboard-service.ts`, `shared/*`, `chrome.i18n` |
| `src/background/service-worker.ts` | Infraestructura MV3 | Ciclo de vida mínimo de la extensión (`chrome.runtime.onInstalled`); sin estado persistente ni listeners de navegación. | `chrome.runtime` |
| `src/shared/types.ts` & `constants.ts` | Compartida | Contratos TypeScript inmutables, estados de vista y códigos de error. | Ninguna |

---

## 3. Flujo de Ejecución Principal

```mermaid
sequenceDiagram
    actor U as Usuario
    participant P as Popup Controller (popup.ts)
    participant C as ClipboardService
    participant V as UrlValidator
    participant S as UrlSanitizer

    U->>P: Clic en "Limpiar enlace copiado"
    P->>P: Deshabilita boton y muestra estado cargando
    P->>C: readText()
    alt Fallo de acceso al portapapeles
        C-->>P: Lanza ClipboardServiceError
        P-->>U: Muestra estado error sin alterar portapapeles
    else Texto obtenido
        C-->>P: rawText
        P->>S: sanitizeUrl(rawText)
        S->>V: validateAndInspectUrl(rawText)
        alt Vacio / URL invalida / Acortador con rastro en servidor
            V-->>S: empty / invalid_url / shortened_tracker_link
            S-->>P: Resultado sin mutar portapapeles
            P-->>U: Muestra mensaje informativo o aviso de acortador
        else URL HTTP/HTTPS procesable
            V-->>S: parsedUrl valido
            S->>S: Limpia ruta (ej. Amazon /ref=...) y filtra query params
            alt Sin trackers detectados
                S-->>P: already_clean
                P-->>U: Muestra "El enlace ya esta limpio"
            else 1 o mas trackers eliminados
                S-->>P: cleaned (cleanedUrl, removedParams)
                P->>C: writeText(cleanedUrl)
                C-->>P: OK
                P-->>U: Muestra exito, contador, trackers removidos y URL limpia
            end
        end
    end
    P->>P: Rehabilita boton
```

---

## 4. Pipeline Interno de Sanitización (`src/core/`)

El procesamiento de una cadena recibida sigue **6 etapas estrictamente ordenadas y deterministas**:

1. **Normalización:** `trimmed = rawInput.trim()`. Si está vacío → retorna `{ status: 'empty' }`.
2. **Parseo y validación de protocolo (`url-validator.ts`):**
   - `new URL(trimmed)`. Si falla → `{ status: 'invalid_url', code: 'MALFORMED_URL' }`.
   - Solo se permite `http:` o `https:`. Cualquier otro esquema (`javascript:`, `data:`, `ftp:`, `file:`, `chrome:`) → `{ status: 'invalid_url', code: 'UNSUPPORTED_PROTOCOL', protocol }`.
3. **Desenvuelto local de redirecciones y detección de redirecciones opacas (`url-validator.ts`):**
   - Evalúa `REDIRECT_WRAPPER_RULES` (`google.*/aclk`, `googleadservices.com/pagead/aclk`, `google.*/url`, `l.facebook.com`, `l.instagram.com`, `youtube.com/redirect`): si alguno de sus parámetros destino (`adurl`, `q`, `url`, `u`) contiene una URL `http:`/`https:` válida, la desenvuelve (hasta profundidad máxima 3) y registra `redirect:<id>` en `removedParams`.
   - Si coincide con un anuncio opaco sin URL destino embebida (`google.*/aclk` con `adurl=` vacío) o con `SHORTENED_TRACKER_RULES` (TikTok `vm`/`vt`/`/t/`, Amazon `a.co`/`amzn.eu`/`amzn.to`), retorna de inmediato `{ status: 'shortened_tracker_link', platform, originalUrl }` sin alterar el portapapeles.
4. **Limpieza de segmentos de ruta (`url-sanitizer.ts`):**
   - Si el host corresponde a `amazon.*`, elimina segmentos `/ref=[^/]+` del `pathname` conservando `'/'` si quedara vacío y registrando `path:ref=...` en `removedParams`.
5. **Filtrado híbrido de parámetros de consulta (`url-sanitizer.ts`):**
   - Selecciona todas las reglas de `PLATFORM_RULES` cuyo `hostPatterns` coincida con `hostname` (normalizando `www.` y subdominios) **y** cuyo `pathPattern` (si está definido) coincida con `pathname`.
   - Recorre las claves únicas de `parsedUrl.searchParams.keys()` normalizando a minúsculas solo para la comparación:
     - **Prioridad 1 — Regla `allowlist`:** si existe una regla `allowlist` aplicable (ej. Instagram, TikTok, Spotify, X o Amazon producto `/dp/ASIN`), se conserva únicamente si la clave está en `allowParams`; en caso contrario se marca para eliminación.
     - **Prioridad 2 — Catálogo global (`default-trackers.json`):** si coincide con `exactParams` o empieza por `prefixes`, se marca para eliminación.
     - **Prioridad 3 — Regla `blocklist` de plataforma:** si coincide con `params` o `prefixes` de la plataforma, se marca para eliminación.
   - Elimina todas las ocurrencias de cada clave marcada mediante `parsedUrl.searchParams.delete(key)` (elimina también claves duplicadas).
6. **Resultado y serialización:**
   - Si no se eliminó ningún segmento ni parámetro → `{ status: 'already_clean', originalUrl: trimmed, cleanedUrl: trimmed }`.
   - En caso contrario → `cleanedUrl = parsedUrl.toString()` (la Web URL API elimina automáticamente el `?` vacío y preserva `#hash`) y retorna `{ status: 'cleaned', originalUrl: trimmed, cleanedUrl, removedParams }`.

---

## 5. Contratos de Datos e Interfaces (`src/shared/types.ts`)

Especificación de contratos que implementará `src/shared/types.ts` en la Fase 4:

```ts
export type InvalidUrlReasonCode = 'MALFORMED_URL' | 'UNSUPPORTED_PROTOCOL';

export type ShortenedLinkPlatform = 'tiktok' | 'amazon';

export type ClipboardErrorCode = 'API_UNAVAILABLE' | 'READ_FAILED' | 'WRITE_FAILED';

export type UrlValidationResult =
  | { status: 'empty' }
  | { status: 'invalid_url'; code: InvalidUrlReasonCode; protocol?: string }
  | { status: 'shortened_tracker_link'; platform: ShortenedLinkPlatform; originalUrl: string }
  | { status: 'valid'; originalUrl: string; parsedUrl: URL };

export type SanitizeResult =
  | {
      status: 'cleaned';
      originalUrl: string;
      cleanedUrl: string;
      removedParams: readonly string[];
    }
  | {
      status: 'already_clean';
      originalUrl: string;
      cleanedUrl: string;
    }
  | {
      status: 'shortened_tracker_link';
      platform: ShortenedLinkPlatform;
      originalUrl: string;
    }
  | { status: 'empty' }
  | { status: 'invalid_url'; code: InvalidUrlReasonCode; protocol?: string };

export interface GlobalTrackerCatalog {
  readonly exactParams: readonly string[];
  readonly prefixes: readonly string[];
}

export type PlatformTrackerRule =
  | {
      readonly id: string;
      readonly mode: 'blocklist';
      readonly hostPatterns: readonly string[];
      readonly pathPattern?: RegExp;
      readonly params: readonly string[];
      readonly prefixes?: readonly string[];
    }
  | {
      readonly id: string;
      readonly mode: 'allowlist';
      readonly hostPatterns: readonly string[];
      readonly pathPattern?: RegExp;
      readonly allowParams: readonly string[];
    };
```

> **Decisión de diseño:** El núcleo (`src/core/`) devuelve **códigos estructurados** (`MALFORMED_URL`, `UNSUPPORTED_PROTOCOL`, `platform: 'tiktok' | 'amazon'`) en lugar de cadenas en español codificadas, de modo que la capa de presentación (`src/popup/popup.ts`) resuelva los mensajes localizados mediante `chrome.i18n.getMessage(...)` (cumpliendo `RF-09` sin acoplar el dominio a Chrome).

---

## 6. Diseño de Interfaz (UI/UX del Popup) e Identidad Visual

### 6.1 Anatomía y Layout del Popup (`320 px`)

```text
+------------------------------------------+
| [Icono] CleanLink                        |  <- Cabecera compacta (marca + subtítulo privacidad)
|         Limpia trackers 100 % en local   |
|------------------------------------------|
|  [     Limpiar enlace copiado     ]      |  <- Único botón de acción principal (ancho 100 %)
|------------------------------------------|
|  (Tarjeta de estado — visible al pulsar) |
|  [OK] 3 trackers eliminados              |  <- Título semántico (verde/azul/ámbar/rojo)
|  Eliminados: utm_source, jplx, ...       |  <- Chips o línea compacta de trackers
|  https://www.instagram.com/reel/...      |  <- Caja monoespaciada con URL resultante
+------------------------------------------+
```

### 6.2 Sistema de Tokens Visuales (`src/styles/tokens.css`)
- **Dimensiones:** Ancho fijo `320px`, padding general `16px`, espaciado modular en múltiplos de `4px` (`--space-1` a `--space-5`).
- **Tipografía:** Pila nativa del sistema (`system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`) para apertura instantánea sin carga de fuentes externas (0 peticiones de red).
- **Tema claro y oscuro automático:** Definido mediante `@media (prefers-color-scheme: dark)` sobre variables CSS (`--bg-surface`, `--bg-card`, `--text-primary`, `--text-secondary`, `--border-subtle`, `--accent-primary`, `--accent-hover`).
- **Estados semánticos (contraste WCAG AA ≥ 4.5:1):**
  - `success` (`cleaned`): tono verde esmeralda suave + borde verde.
  - `info` (`already_clean`): tono azul/pizarra neutro.
  - `warning` (`shortened_tracker_link`, `empty`): tono ámbar suave + guía accionable.
  - `error` (`invalid_url`, `clipboard_error`): tono rojo suave + mensaje claro.
- **Accesibilidad:** Foco visible (`outline: 2px solid var(--accent-primary); outline-offset: 2px`), `aria-live="polite"` en la tarjeta de feedback y soporte completo con teclado (`Enter`/`Space`).

### 6.3 Iconos Oficiales (`public/icons/`)
- Concepto visual: **eslabón de cadena limpio / escudo minimalista con destello de limpieza**, diseño geométrico plano legible incluso en `16×16 px`.
- Formatos requeridos por Manifest V3 y Chrome Web Store: `icon-16.png`, `icon-32.png`, `icon-48.png` y `icon-128.png` (generados desde un maestro vectorial limpio para nitidez exacta en cada resolución).

---

## 7. Diseño de Seguridad, Privacidad y Manifest V3

### 7.1 Estructura de `public/manifest.json`
- `manifest_version`: `3`
- `name`: `"__MSG_extName__"`
- `description`: `"__MSG_extDescription__"`
- `default_locale`: `"es"`
- `version`: `"1.0.0"`
- `icons`: mapa completo a `icons/icon-16.png`, `32`, `48`, `128`
- `action`: `default_title`, `default_icon`, `default_popup: "src/popup/popup.html"`
- `background`: `{ "service_worker": "background/service-worker.js", "type": "module" }`
- `permissions`: `["clipboardRead", "clipboardWrite"]` *(sin `host_permissions`, sin `tabs`, sin `storage`, sin `scripting`)*

### 7.2 Justificación de Permisos (Chrome Web Store)
| Permiso | Justificación Única |
| :--- | :--- |
| `clipboardRead` | Leer el enlace copiado por el usuario únicamente cuando hace clic en el botón del popup. |
| `clipboardWrite` | Sobrescribir el portapapeles con la URL limpia cuando se detectan y eliminan trackers. |

### 7.3 Seguridad en el DOM y CSP
- Se respeta la CSP estricta predeterminada de MV3 (`script-src 'self'; object-src 'self'`).
- Ningún dato del portapapeles se inserta como HTML: solo `element.textContent`.
- Los estilos del popup se compilan en archivos CSS locales enlazados desde `popup.html`.

---

## 8. Estrategia de Build, Calidad, CI y Empaquetado

| Herramienta / Archivo | Diseño de Configuración |
| :--- | :--- |
| **`vite.config.ts`** | Entradas múltiples (`src/popup/popup.html` y `src/background/service-worker.ts`), salida estable `background/service-worker.js` en `dist/`, `base: './'`, `publicDir: 'public'` (copia `manifest.json`, `_locales/` e `icons/`), `css.postcss: { plugins: [] }` (`ADR-003`). |
| **`vitest.config.ts`** | Entorno `node` para `tests/unit/`, entorno `jsdom` (o DOM ligero mockeado) para `tests/integration/popup-clean-flow.test.ts` y reporte de cobertura sobre `src/core/` con umbral ≥ 90 %. |
| **`package.json`** | `"type": "module"`, scripts `build`, `test`, `test:coverage`, `typecheck`, `lint`, `format:check` y `package`; Vite y Vitest invocados con `--configLoader native` (`IMP-06`). |
| **`eslint.config.mjs` + `.prettierrc` + `.editorconfig`** | Reglas estrictas de TypeScript (`typescript-eslint`) + formato uniforme sin conflictos. |
| **`scripts/package-extension.mjs`** | Verifica que `dist/` exista y genera un archivo distribuible `release/cleanlink-v1.0.0.zip` listo para subir a Chrome Web Store o compartir con beta testers. |
| **`.github/workflows/ci.yml`** | Ejecuta en cada push/PR: `npm ci` → `typecheck` → `lint` → `test:coverage` → `build`. |

---

## 9. Decisiones Arquitectónicas Consolidadas (Heredadas de `beta-prototype`)

| ADR | Decisión Adoptada para v1.0 |
| :--- | :--- |
| **ADR-001** | Vite nativo multi-entry (sin plugins de terceros acoplados a versiones antiguas de Vite) + TypeScript strict + Vitest. |
| **ADR-002 / ADR-005** | Motor híbrido: `allowlist` por plataforma/ruta (Instagram, TikTok, Spotify, X, Amazon producto) + `blocklist` global/plataforma (YouTube, Amazon búsqueda, Facebook, LinkedIn, Reddit, AliExpress, MercadoLibre). |
| **ADR-003** | `css.postcss: { plugins: [] }` en `vite.config.ts` para builds reproducibles y sin búsqueda ascendente de PostCSS. |
| **ADR-004** | Lectura/escritura de portapapeles vía `navigator.clipboard` bajo clic explícito + permisos mínimos MV3. |
| **ADR-006** | **0 peticiones de red en v1.0** (confirmado): aviso explícito en acortadores móviles de TikTok/Amazon y limpieza local de `/ref=...` en ruta de Amazon. |
| **ADR-007** *(Nuevo v1.0)* | Separar códigos de resultado del dominio (`src/shared/types.ts`) de los textos localizados (`public/_locales/`), evitando acoplamiento entre `src/core/` y `chrome.i18n`. |
| **ADR-008** *(QA v1.0)* | Desenvolver redirecciones con URL destino embebida (`google.*/aclk?adurl=...`, `google.*/url`, `l.facebook.com`, `youtube.com/redirect`) 100 % en local; ante anuncios patrocinados opacos (`google.com/aclk?...&adurl=` vacío), mostrar aviso claro y **descartar pestañas incógnito en segundo plano / `fetch` automático** en v1.0. |

### Detalle de ADR-008 — Adversidad con enlaces patrocinados opacos de Google Ads (`google.com/aclk?...&adurl=`) y evaluación de resolución en segundo plano

- **Adversidad encontrada (QA real en Chrome):** Al copiar un resultado patrocinado desde Google Search sin abrirlo primero (`https://www.google.com/aclk?...&gclid=...&q=&adurl=`), tanto `q=` como `adurl=` vienen vacíos: la URL final del destino (ej. Amazon) no existe dentro del texto del enlace, sino en los servidores de Google Ads. Eliminar solo `gclid` devolvía una URL `aclk` incompleta/rota con falso mensaje de éxito.
- **Alternativas evaluadas:**
  1. **Abrir una pestaña en modo incógnito «invisible» en segundo plano:** *Inviable en Chromium/MV3*. Chrome prohíbe sesiones incógnito sin ventana (`state: "minimized"` igual aparece en la barra de tareas), requiere que cada usuario active manualmente *«Permitir en modo incógnito»* en `chrome://extensions`, exige permiso `tabs`, descarga la web completa y choca con políticas de Chrome Web Store sobre automatización oculta de anuncios.
  2. **`fetch(..., { credentials: 'omit' })` desde el Service Worker:** Requiere `host_permissions` amplios (hasta `<all_urls>` si el destino es arbitrario, disparando la advertencia invasiva de Chrome), registra un clic real publicitario en Google Ads desde la IP del usuario, falla cuando Google responde con redirección JS/anti-bot y rompe la política de 0 peticiones de red.
  3. **`chrome.webRequest.onBeforeRedirect` con `optional_host_permissions`:** Evita descargar la web destino, pero sigue generando peticiones HTTP hacia Google Ads/TikTok desde la IP del usuario, no resuelve redirecciones JS y agrega complejidad innecesaria de permisos en v1.0.
  4. **Desenvuelto 100 % local cuando existe parámetro destino (`adurl`/`q`/`url`/`u`) + aviso explícito (`shortened_tracker_link` / `google_ads`) cuando el enlace es opaco.**
- **Decisión final y justificación:** Se elige la **opción 4** para `v1.0.0`. Preserva el diferenciador clave de CleanLink (**0 peticiones de red verificables, permisos mínimos `clipboardRead`/`clipboardWrite` y privacidad total**), evita falsos positivos o corrupción de enlaces `aclk`, y garantiza una revisión limpia en Chrome Web Store. Una resolución *opt-in* para acortadores no publicitarios (`vm.tiktok.com` / `amzn.to`) queda documentada únicamente como posible evaluación para `v2.0`.

---

## 10. Compuerta de Aprobación (*Gate 3 Sign-off*)

La aprobación de este documento cierra la **Fase 3 (Diseño)** y autoriza el inicio de la **Fase 4 (Implementación)** sobre los módulos de la raíz del proyecto `cleanlink-chrome-extension/`.

| Rol | Estado | Fecha |
| :--- | :--- | :--- |
| **Sponsor / Product Owner** | Aprobado (Gate 3) | 27 / 12 / 2026 |
| **Arquitecto / Desarrollador** | Elaborado | 27 / 12 / 2026 |
