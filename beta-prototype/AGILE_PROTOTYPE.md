# Plan Ágil de Prototipación — CleanLink Beta Prototype

**Enfoque:** Agile / Scrum ligero (*Walking Skeleton* + Prototipación rápida)  
**Fecha:** 26 de diciembre de 2026  
**Objetivo:** Tener un prototipo **100 % funcional** cargable directamente en Google Chrome para validar el valor central en el menor tiempo posible, sin burocracia ni detalles estéticos prematuros.

---

## 1. Objetivo del Prototipo (*Product Goal*)

Construir y probar en Google Chrome real la funcionalidad núcleo de **CleanLink**:

> **Copiar un enlace → abrir la extensión → pulsar un botón → obtener el enlace limpio sin trackers de vuelta en el portapapeles.**

### Regla de oro (YAGNI — *You Aren't Gonna Need It*)
Este prototipo **NO** busca estar listo para producción ni para GitHub. Quedan fuera deliberadamente:
- Iconos personalizados (Chrome genera uno por defecto en Manifest V3).
- Diseño UX/UI, CSS elaborado, animaciones o modo oscuro.
- Internacionalización (`_locales`), CI/CD, linters estrictos o documentación extensa.
- Opciones extra en el menú, configuración o historial.

---

## 2. Principios Ágiles y Scrum Aplicados

| Principio / Práctica | Aplicación concreta en `beta-prototype` |
| :--- | :--- |
| **Software funcionando > documentación** | Un solo documento vivo (este archivo) como hoja de ruta ágil (*lightweight roadmap*). |
| **Iteraciones cortas (*Timeboxing*)** | 1 Sprint corto de prototipación dividido en incrementos pequeños y verificables. |
| **Feedback temprano en entorno real** | Compilar a `dist/` y probar en `chrome://extensions` con enlaces reales lo antes posible. |
| **Simplicidad radical** | Solo los archivos mínimos indispensables (sin `service-worker` ni hojas de estilo). |
| **Alineación técnica (*Walking Skeleton*)** | Usar TypeScript + Vite + Vitest para que lo aprendido aquí alimente directamente el proyecto principal sin retrabajo. |

---

## 3. Product Backlog del Prototipo

Historias de usuario priorizadas con **MoSCoW** para este prototipo beta:

### US-01 — Menú popup con botón único `[Must Have]`
*Como usuario de Chrome, quiero hacer clic en el icono de la extensión y ver un botón «Limpiar enlace» para disparar la limpieza bajo demanda.*
- **Criterios de aceptación:**
  - Dado que la extensión está cargada en Chrome, cuando hago clic en su icono, entonces se despliega un popup con un botón visible y un área de texto para feedback.

### US-02 — Motor de limpieza de trackers `[Must Have]`
*Como usuario, quiero que la extensión elimine trackers de marketing y de identificación de perfil tras `?` sin romper el enlace original.*
- **Criterios de aceptación:**
  - Elimina trackers de campañas (`utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, etc.).
  - Elimina identificadores de perfil/compartición (`igsh`, `si`, `s`, `t`, `ref_src`, `trk`, `lipi`, `share_id`, etc.).
  - Preserva parámetros funcionales esenciales (ej. `?v=...` en YouTube, `?q=...` en búsquedas).
  - Si no quedan parámetros tras limpiar, elimina también el `?` sobrante.

### US-03 — Integración con portapapeles y feedback inmediato `[Must Have]`
*Como usuario, quiero que al pulsar el botón lea el texto copiado, sobrescriba el portapapeles con la URL limpia y me indique qué ocurrió.*
- **Criterios de aceptación:**
  - Si el portapapeles tiene una URL con trackers: la limpia, la vuelve a copiar y muestra confirmación (ej. *"Listo: se eliminaron N trackers"*).
  - Si la URL ya está limpia: no la altera y muestra *"El enlace ya está limpio"*.
  - Si el portapapeles está vacío o no contiene una URL `http/https`: no modifica el portapapeles y muestra un aviso claro.

### US-04 — Verificación rápida automatizada `[Should Have]`
*Como desarrollador, quiero pruebas rápidas en Vitest sobre enlaces reales para ajustar la lista de trackers con confianza en segundos.*
- **Criterios de aceptación:**
  - `tests/sanitizer.test.ts` cubre enlaces reales de YouTube, Instagram, X/Twitter, Spotify, Amazon y URLs con UTM + entradas inválidas.

---

## 4. Hoja de Ruta del Sprint (*Sprint Backlog* e Incrementos)

Ejecución incremental en **4 bloques cortos**:

1. **Incremento 0 — Setup y entorno (Listo al terminar esta fase):**
   - Estructura mínima de carpetas/ficheros dentro de `beta-prototype/`.
   - Instalación de herramientas base (`typescript`, `vite`, `@types/chrome`, `vitest`).
   - Configurar `tsconfig.json`, `vite.config.ts` y scripts en `package.json` para compilar directo a `dist/`.
2. **Incremento 1 — Núcleo de limpieza (`src/core/`):**
   - Definir catálogo inicial de trackers en `src/core/trackers.ts`.
   - Implementar la función pura de validación y limpieza en `src/core/sanitizer.ts`.
   - Ejecutar pruebas rápidas en `tests/sanitizer.test.ts` hasta pasar todos los casos reales.
3. **Incremento 2 — Portapapeles + Popup + Manifest (`src/services/`, `src/popup/`, `public/`):**
   - Implementar lectura/escritura del portapapeles en `src/services/clipboard.ts`.
   - Crear el HTML funcional mínimo (1 botón + `<p>` de estado) en `src/popup/popup.html` y su lógica en `src/popup/popup.ts`.
   - Declarar Manifest V3 mínimo (`manifest_version: 3`, `action.default_popup`, permisos mínimos) en `public/manifest.json`.
4. **Incremento 3 — Validación en Chrome real (*Sprint Review* + *Retro*):**
   - Compilar la extensión en `beta-prototype/dist/`.
   - Cargar en Chrome y probar manualmente con enlaces reales de distintas plataformas.
   - Registrar en 5 líneas qué funcionó y qué ajustar antes de llevar el aprendizaje al proyecto principal.

---

## 5. Estructura Mínima del Prototipo

```text
beta-prototype/
├── AGILE_PROTOTYPE.md     # Este plan ágil (único documento del prototipo)
├── public/
│   └── manifest.json      # Manifest V3 mínimo (sin iconos ni locales)
├── src/
│   ├── core/
│   │   ├── trackers.ts    # Lista base de trackers (marketing + perfil/compartición)
│   │   └── sanitizer.ts   # Validación y limpieza pura de URLs
│   ├── services/
│   │   └── clipboard.ts   # Lectura y escritura del portapapeles
│   └── popup/
│       ├── popup.html     # Interfaz cruda funcional (1 botón + mensaje de estado)
│       └── popup.ts       # Controlador del clic del botón
├── tests/
│   └── sanitizer.test.ts  # Pruebas rápidas del motor de limpieza
├── dist/                  # Salida compilada lista para cargar directo en Chrome
├── package.json           # Dependencias y scripts de build/test
├── tsconfig.json          # Configuración de TypeScript
└── vite.config.ts         # Build mínimo hacia dist/
```

---

## 6. Dependencias a Instalar

| Paquete (devDependency) | Rol en el prototipo |
| :--- | :--- |
| `typescript` | Tipado y compilación segura sin fricción. |
| `vite` | Empaquetado rápido hacia `dist/` copiando `public/manifest.json` automáticamente. |
| `@types/chrome` | Tipos oficiales de las APIs de Chrome Extensions (Manifest V3). |
| `vitest` | Ejecución instantánea de pruebas de URLs durante las iteraciones. |

---

## 7. Definition of Done (DoD) del Prototipo

El prototipo se da por **terminado** cuando:
- [x] Compila sin errores en `beta-prototype/dist/`.
- [x] Se carga correctamente en `chrome://extensions` mediante **Cargar sin empaquetar** sin errores críticos.
- [x] Al pulsar el botón limpia enlaces reales con trackers de marketing y de perfil y actualiza el portapapeles *(validado en Chrome + móvil con Instagram y Amazon patrocinado)*.
- [x] Maneja correctamente enlaces ya limpios, acortadores y texto que no es URL sin fallar *(11/11 pruebas automatizadas + validación manual en Chrome)*.
- [x] Las pruebas de `tests/sanitizer.test.ts` pasan al 100 % (11/11 en Vitest).

---

## 8. Prueba Rápida en Google Chrome (cuando esté implementado)

1. Generar la carpeta lista para Chrome desde `beta-prototype/`:
   ```bash
   npm run build
   ```
2. Abrir Google Chrome e ir a `chrome://extensions/`.
3. Activar **Modo de desarrollador** (esquina superior derecha).
4. Hacer clic en **Cargar sin empaquetar** (*Load unpacked*) y seleccionar la carpeta `beta-prototype/dist`.
5. Copiar un enlace con trackers, hacer clic en el icono de **CleanLink Beta** y pulsar el botón.

---

## 9. Bitácora Ágil de Prototipación (*Dev Log* + *Impediment Log* + *Mini-ADRs*)

En el ecosistema Agile/Scrum no existe una sola plantilla monolítica para todo esto, sino **tres artefactos ligeros estándar** que en prototipación rápida se consolidan en una única sección viva:

1. ***Dev / Spike Log* (Bitácora de Incrementos — XP / Scrum):** Registro cronológico breve de avances, experimentos y errores detectados en cada incremento.
2. ***Impediment Log* (Registro de Impedimentos — Scrum):** Lista viva de bloqueos, limitaciones técnicas inesperadas o restricciones del entorno (p. ej. políticas de Chrome MV3 o compatibilidad de herramientas) y cómo se desbloquearon.
3. ***Mini-ADRs* (*Architecture Decision Records* — Evolutionary Architecture):** El estándar ágil por excelencia para documentar **Contexto / Limitación → Alternativas evaluadas → Decisión elegida y por qué → Consecuencias**.

### 9.1 Bitácora de Incrementos (*Dev / Spike Log*)

| Fecha | Incremento | Resumen de avances | Errores / Hallazgos |
| :--- | :--- | :--- | :--- |
| 2026-12-26 | **Inc. 0 (Setup)** | Inicialización de `beta-prototype`, instalación de `typescript`, `vite`, `@types/chrome` y `vitest` bajo Node `v26.15.1`; configuración de `package.json`, `tsconfig.json` y `vite.config.ts`. | `IMP-01` (red en sandbox) e `IMP-03` (evitar `node:*` sin `@types/node`). |
| 2026-12-26 | **Inc. 1 (Core)** | Implementados `src/core/trackers.ts` (globales + 11 plataformas), `src/core/sanitizer.ts` y 10 casos de prueba en `tests/sanitizer.test.ts`. | `tsc --noEmit` en 0 errores y 10/10 tests en verde (14 ms). |
| 2026-12-26 | **Inc. 2 (Popup + MV3)** | Implementados `src/services/clipboard.ts`, `src/popup/popup.html`, `src/popup/popup.ts` y `public/manifest.json`. Build compilado en `dist/` (113 ms, ~6,4 kB). | Apareció `IMP-02` al compilar CSS inline por colisión con `package.json` vacío del proyecto padre; resuelto vía `ADR-003`. |
| 2026-12-26 | **Inc. 3 (Review Chrome #1)** | Prueba real en Chrome con enlaces de Instagram (web y iPhone). La extensión cargó y leyó/escribió el portapapeles sin fricción. | **Hallazgo crítico (`IMP-04`):** Instagram rota el nombre del tracker de perfil (`jplx=...`, `avpt=...`), evadiendo la lista negra estática (`igsh`). Se iteró el motor a modo `allowlist` (`ADR-005`) y se recompiló `dist/`. |
| 2026-12-26 | **Inc. 3 (Review Chrome #2)** | Re-prueba en Chrome confirmada exitosa tras el cambio a `allowlist` (`ADR-005`). | Validado OK; proyecto en pausa para continuar en la próxima sesión (comando guardado en `resume-session.txt`). |
| 2026-12-27 | **Inc. 3 (Review TikTok + Amazon)** | Reforzado TikTok (`allowlist` sin `t` + detección explícita de acortadores `vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`) y Amazon (limpieza de `/ref=...` en la ruta + prefijos `__mk_*`, `hv*` y detección de `a.co`/`amzn.eu`/`amzn.to`). | Detectada limitación estructural `IMP-05` (enlaces acortados de app móvil ocultan el usuario en servidor); pendiente decisión del usuario sobre resolución HTTP opcional (`ADR-006`). |
| 2026-12-27 | **Inc. 3 (Review Amazon patrocinado)** | Prueba real con enlace patrocinado de `amazon.es` (`sr_1_3_sspa` con `aref`, `sp_csd`, `psc`). Se añadió `pathPattern` a `PlatformTrackerRule` para aplicar `allowlist` vacía en páginas de producto (`/dp/ASIN` y `/gp/product/ASIN`) y preservar búsquedas (`/s?k=...`). | El enlace real queda reducido al `/dp/B01MZGUY8B` exacto verificado manualmente por el usuario. |
| 2026-12-27 | **Cierre de Sprint** | Prototipo validado por el usuario y cerrado formalmente (`DoD` 5/5). Se confirma `ADR-006` (0 peticiones de red en v1.0) y se transfiere el aprendizaje al proyecto principal en Cascada (Fase 2 SRS y Fase 3 Diseño). | Sprint concluido con éxito; `beta-prototype/` queda congelado como referencia funcional. |

### 9.2 Registro de Impedimentos y Limitaciones (*Impediment Log*)

| ID | Fecha | Limitación / Error encontrado | Impacto | Estado | Resolución aplicada |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **IMP-01** | 2026-12-26 | `npm install` dentro del entorno aislado inicial quedó bloqueado sin red. | Bloqueo de setup | Resuelto | Se ejecutó la instalación con acceso a red habilitado; las ejecuciones locales (`tsc`, `vite`, `vitest`) corren offline sin problemas. |
| **IMP-02** | 2026-12-26 | `vite build` falló con `[plugin vite:css] Failed to load PostCSS config: Unexpected end of JSON input`. El cargador de PostCSS escaló al directorio padre `cleanlink-chrome-extension/` e intentó hacer `JSON.parse` sobre el `package.json` vacío (0 bytes) del esqueleto principal. | Bloqueo de build | Resuelto | Se aisló `css.postcss: { plugins: [] }` en `beta-prototype/vite.config.ts` (`ADR-003`), sin alterar los archivos vacíos del esqueleto padre. |
| **IMP-03** | 2026-12-26 | Importar `node:path` y `node:url` en `vite.config.ts` requeriría `@types/node` para pasar `tsc --noEmit`. | Fricción de tipado | Resuelto | Se utilizaron rutas relativas soportadas nativamente por Vite (`publicDir: 'public'`, `outDir: 'dist'`), manteniendo 0 dependencias extra. |
| **IMP-04** | 2026-12-26 | En pruebas reales con Reels de Instagram (`?jplx=...` en web y `?avpt=...` en iPhone), la extensión no eliminó el identificador de perfil porque Instagram rota/ofusca el nombre del parámetro (ya no usa solo `igsh`). Al abrir `?avpt=...` en móvil seguía apareciendo la ventana con el perfil y botón «Seguir» del remitente. | Falla de privacidad en caso real | Resuelto | Se introdujo el modo `allowlist` por plataforma en `trackers.ts` y `sanitizer.ts` (`ADR-005`), eliminando cualquier parámetro no funcional en Instagram, TikTok, X y Spotify. |
| **IMP-05** | 2026-12-27 | Los enlaces compartidos desde la app móvil de TikTok (`vm.tiktok.com/...`, `vt.tiktok.com/...`, `tiktok.com/t/...`) no exponen `sec_uid`/`u_code` tras `?`, sino que asocian el perfil del remitente **en el servidor** mediante redirección 301/302. Además, Amazon coloca `/ref=...` dentro de la ruta (antes de `?`). | Falso positivo de «enlace limpio» en acortadores y rastro residual en rutas de Amazon | Resuelto | Confirmado por el usuario mantener 0 peticiones de red en v1.0 (`ADR-006`): se limpia `/ref=...` en ruta de Amazon y se muestra aviso explícito (`shortened_tracker_link`) en acortadores. |
| **IMP-06** | 2026-12-27 | Al residir el proyecto dentro de OneDrive (`Documentos`), OneDrive marcó `node_modules\.vite-temp` y `dist\` como `ReparsePoint`/`ReadOnly`, causando `EPERM` en el cargador por defecto de `vite.config.ts` y al limpiar `dist/`. | Fricción de build/tests en Windows + OneDrive | Resuelto | Se añadió `--configLoader native` en los scripts `build` y `test` de `package.json` (aprovechando soporte nativo TS de Node v26 para no escribir en `.vite-temp`). |

### 9.3 Registro de Decisiones Técnicas (*Mini-ADRs*)

#### ADR-001 — Stack mínimo del prototipo (`TypeScript + Vite + Vitest` sin plugins de terceros)
- **Contexto / Restricción:** Queremos un prototipo rápido pero alineado al stack del proyecto principal (*Walking Skeleton*), evitando fricciones de compatibilidad entre plugins externos de Chrome y versiones recientes de Vite (`v8.4.6`).
- **Alternativas evaluadas:**
  1. JavaScript puro sin bundler (más rápido al minuto 0, pero no valida TypeScript ni build real).
  2. Vite + `@crxjs/vite-plugin` (HMR cómodo, pero suele tener desfases de compatibilidad con versiones mayores recientes de Vite).
  3. **Vite nativo (HTML entry) + `public/manifest.json` + TypeScript + Vitest.**
- **Decisión y por qué:** Se elige la **opción 3** porque tiene cero dependencias frágiles, compila directo a `beta-prototype/dist/` en ~113 ms y mantiene compatibilidad total con Vite 8 y TypeScript 7.
- **Consecuencias:** Tras cada cambio se ejecuta `npm run build` y se pulsa recargar en `chrome://extensions` (flujo simple y determinista).

#### ADR-002 — Separación de reglas de trackers en Globales + Específicas por Plataforma
- **Contexto / Restricción:** Borrar ciegamente todo lo que aparece después de `?` rompe enlaces legítimos (`?v=` y `?t=` en YouTube, `?s=` en búsquedas de WordPress, `?q=` en buscadores, `?img_index=` en Instagram). Sin embargo, en X/Twitter `?s=` y `?t=` sí son trackers de compartición.
- **Alternativas evaluadas:**
  1. Borrar toda la *query string* tras `?` (simple, pero alto índice de enlaces rotos).
  2. Lista global única de trackers (no permite limpiar `s`/`t` en X sin romper YouTube o WordPress).
  3. **Catálogo híbrido: lista global + prefijos de alta confianza + reglas específicas por dominio (`PLATFORM_RULES`).**
- **Decisión y por qué:** Se elige la **opción 3** en `src/core/trackers.ts` porque maximiza la limpieza real (campañas + identificadores de perfil en 11 plataformas) manteniendo 0 falsos positivos en parámetros funcionales.
- **Consecuencias:** Si una plataforma añade un nuevo tracker, basta con agregar una entrada en `trackers.ts` y un caso en `tests/sanitizer.test.ts`.

#### ADR-003 — Aislamiento explícito de PostCSS en `vite.config.ts`
- **Contexto / Restricción:** Al vivir `beta-prototype/` dentro del esqueleto del proyecto padre (donde `package.json` es un archivo vacío de 0 bytes), `vite:css` escaló directorios y falló al intentar leerlo como JSON (`IMP-02`).
- **Alternativas evaluadas:**
  1. Rellenar `{}` en el `package.json` del proyecto padre (rompe la regla de mantener el esqueleto principal vacío).
  2. Eliminar completamente el bloque `<style>` de `popup.html` (el popup en Chrome se vería colapsado a ~100 px de ancho).
  3. **Configurar `css: { postcss: { plugins: [] } }` en `beta-prototype/vite.config.ts`.**
- **Decisión y por qué:** Se elige la **opción 3** porque desactiva la búsqueda ascendente de PostCSS, respeta al 100 % el esqueleto padre y mantiene el popup legible en Chrome.
- **Consecuencias:** `beta-prototype` queda totalmente aislado del directorio superior durante el build.

#### ADR-004 — Portapapeles mediante `navigator.clipboard` + permisos mínimos MV3 sin Service Worker
- **Contexto / Restricción:** En Manifest V3, los permisos amplios (`<all_urls>`, `tabs`) comprometen la privacidad y complican la revisión en Chrome Web Store. El prototipo solo necesita actuar cuando el usuario pulsa el botón del popup.
- **Alternativas evaluadas:**
  1. *Content script* o *background service worker* escuchando eventos de copiado (excede el alcance y requiere permisos invasivos).
  2. **`navigator.clipboard.readText/writeText` ejecutado dentro del clic del popup + permisos `clipboardRead` y `clipboardWrite` en `manifest.json`.**
- **Decisión y por qué:** Se elige la **opción 2** porque requiere cero código en segundo plano, 0 peticiones de red y se activa exclusivamente bajo gesto explícito del usuario.
- **Consecuencias:** Requiere validar en Chrome real (Incremento 3) que no aparezcan prompts inesperados al leer el portapapeles desde el popup. *(Confirmado OK en Review #1).*

#### ADR-005 — Modo Lista Blanca (*Allowlist*) para plataformas con trackers rotativos/ofuscados
- **Contexto / Restricción:** Durante la prueba real (`IMP-04`) se comprobó que Instagram rota el nombre del parámetro que identifica a quien comparte un Reel (`jplx`, `avpt`, etc., en vez del clásico `igsh`). Mantener una lista negra estática contra nombres aleatorios es insostenible.
- **Alternativas evaluadas:**
  1. Agregar manualmente `jplx` y `avpt` a la lista negra de Instagram (reactivo; volverá a fallar en la próxima rotación de Meta).
  2. Detección heurística por regex (ej. claves de 4 letras con valor Base64) — frágil si cambian longitud o codificación y propenso a falsos positivos en otros dominios.
  3. **Extender `PlatformTrackerRule` con `mode: 'allowlist'` en plataformas cerradas con pocos parámetros funcionales (Instagram, TikTok, X/Twitter, Spotify)** y mantener `mode: 'blocklist'` en sitios con consultas complejas (YouTube, Amazon, Facebook, etc.).
- **Decisión y por qué:** Se elige la **opción 3** porque neutraliza de forma permanente tanto `igsh`/`jplx`/`avpt` como cualquier parámetro futuro que roten esas plataformas, preservando explícitamente los únicos parámetros funcionales necesarios (ej. `img_index`, `hl`, `next` en Instagram; `q`, `f`, `lang`, `max_id` en X; `t` en Spotify).
- **Consecuencias:** Si una plataforma en `allowlist` introduce un parámetro verdaderamente funcional en el futuro, solo se agrega a su `allowParams`. En el proyecto principal (`v1.0`), esta estrategia híbrida (`allowlist` + `blocklist`) pasará directo al diseño de `src/core/rules/`.

#### ADR-006 — Manejo de enlaces acortados con rastro en servidor (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`, `amzn.to`/`a.co`) y limpieza de `/ref=...` en ruta de Amazon
- **Contexto / Restricción:** A diferencia de las URLs completas de TikTok (donde `u_code`, `sec_uid` y `user_id` aparecen tras `?` y la `allowlist` los elimina al 100 %), los acortadores móviles de TikTok guardan el identificador del remitente del lado del servidor antes de redirigir. Reportar «El enlace ya está limpio» generaría una falsa sensación de privacidad. En Amazon, el tracker `/ref=sr_1_1` o `/ref=cm_sw_r_...` suele ir incrustado en el *pathname* antes de `?`.
- **Alternativas evaluadas:**
  1. Ignorar acortadores (riesgo: el usuario cree que el enlace de TikTok quedó limpio y filtra su perfil).
  2. Resolver redirecciones vía `fetch(..., { credentials: 'omit' })` añadiendo `host_permissions` para TikTok/Amazon en `manifest.json` (resuelve el 1 clic, pero introduce tráfico de red y permisos adicionales fuera del alcance original v1.0).
  3. **Mantener 0 peticiones de red por defecto, detectar explícitamente acortadores con rastro en servidor (`shortened_tracker_link`) con aviso claro en el popup, y limpiar `/ref=...` en rutas de Amazon localmente.**
- **Decisión y por qué:** Se confirma definitivamente la **opción 3** para **v1.0** (decisión aprobada el 2026-12-27) para preservar privacidad 100 % local, permisos mínimos y cero tráfico de red. La opción 2 queda en el *backlog* de futuras versiones (`v2.0+`) como función opcional (*opt-in*).
- **Consecuencias:** Ningún enlace acortado de TikTok o Amazon volverá a mostrarse falsamente como limpio; el detector `detectShortenedTrackerLink` pasa directamente a los requisitos formales del proyecto principal (`docs/requirements-srs.md`).

---

## 10. Cierre del Sprint y Retrospectiva (Lecciones Aprendidas para v1.0)

**Estado del prototipo:** **COMPLETADO Y CERRADO** (27 de diciembre de 2026).

### Qué funcionó muy bien
- **Flujo de un clic en Chrome MV3:** `navigator.clipboard` + permisos `clipboardRead`/`clipboardWrite` funcionaron sin fricciones ni ventanas molestas, sin necesidad de `service-worker` activo para la limpieza.
- **Stack ligero:** TypeScript 7 + Vite 8 + Vitest 5 compilaron el bundle en ~180 ms (~7 kB totales) con ejecución instantánea de pruebas.
- **Validación temprana con enlaces reales:** Probar en dispositivos reales (Chrome desktop + móvil Android/iPhone) descubrió fallos críticos invisibles en pruebas teóricas.

### Hallazgos transferidos directamente al proyecto principal (`v1.0`)
1. **Estrategia híbrida (`allowlist` + `blocklist`):** Indispensable frente a trackers rotativos/ofuscados (ej. `jplx`, `avpt` en Instagram).
2. **Reglas acotadas por ruta (`pathPattern`) + limpieza de *pathname*:** Indispensable para limpiar páginas de producto de Amazon (`/dp/ASIN/ref=...`) sin romper búsquedas (`/s?k=...`).
3. **Detección explícita de acortadores con rastro en servidor:** Evita dar falsa sensación de seguridad en enlaces móviles de TikTok (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`) y Amazon (`a.co`, `amzn.eu`, `amzn.to`) manteniendo 0 peticiones de red.
4. **Compatibilidad con entornos Windows + OneDrive:** Usar `--configLoader native` en Vite/Vitest evita bloqueos `EPERM` en `node_modules/.vite-temp`.
5. **Catálogo fácil de extender:** Mantener las reglas declarativas permitirá incorporar en minutos nuevos trackers que reporten los primeros usuarios de `v1.0`.


