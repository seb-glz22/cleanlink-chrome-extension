# CleanLink — Extensión de Chrome para Limpiar Trackers en Enlaces

Extensión ligera y enfocada en la privacidad para **Google Chrome (Manifest V3)**. Con un solo clic limpia los parámetros de rastreo de campañas de marketing e identificadores de perfil del enlace que tienes copiado en tu portapapeles, **100 % en local y con 0 peticiones de red**.

---

## Características principales

- **Un clic, cero fricción:** abre CleanLink desde la barra de Chrome y pulsa **«Limpiar enlace copiado»**.
- **Privacidad absoluta (*Zero-Network*):** procesamiento 100 % local en el navegador, sin servidores externos, sin historial, sin telemetría y solo con los permisos mínimos (`clipboardRead` y `clipboardWrite`).
- **Motor híbrido inteligente (sin romper enlaces):**
  - **Lista blanca (*Allowlist*)** en plataformas con trackers rotativos/ofuscados o páginas de producto con ID único: **Instagram** (elimina `igsh` y rotativos como `jplx` o `avpt` conservando `img_index`), **TikTok** (elimina `sec_uid`, `u_code`, `user_id`, etc.), **Spotify**, **X/Twitter** y **productos de Amazon** (`/dp/ASIN` y `/gp/product/ASIN`).
  - **Limpieza en ruta (*pathname*):** elimina `/ref=...` en enlaces de Amazon (ej. `/dp/B01MZGUY8B/ref=sr_1_3_sspa` → `/dp/B01MZGUY8B`).
  - **Lista negra (*Blocklist*)** en plataformas con parámetros funcionales complejos: **YouTube** (conserva `v`, `t`, `list`), **búsquedas de Amazon** (conserva `k`), **Facebook**, **LinkedIn**, **Reddit** (conserva `context`), **AliExpress**, **MercadoLibre** y trackers globales (`utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, etc.).
- **Desenvuelto local de redirecciones:** extrae y limpia automáticamente enlaces con URL de destino embebida (`google.*/aclk?adurl=...`, `google.*/url?q=...`, `l.facebook.com/l.php?u=...`, `l.instagram.com/?u=...`, `youtube.com/redirect?q=...`).
- **Aviso honesto en redirecciones opacas:** si un acortador móvil de **TikTok** (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`), **Amazon** (`a.co`, `amzn.eu`, `amzn.to`) o un anuncio patrocinado de **Google Ads** (`google.com/aclk` con `adurl=` vacío) oculta el destino en servidor, CleanLink te avisa claramente sin corromper tu portapapeles ni hacer peticiones externas.
- **UI moderna y accesible:** tema claro y oscuro automático (`prefers-color-scheme`), contraste WCAG AA, internacionalización en **español** e **inglés**, y chips visuales con los trackers eliminados.

---

## Instalación en Google Chrome

### Opción 1 — Descarga directa desde Releases (sin compilar)
1. Ve a la sección **Releases** de este repositorio y descarga `cleanlink-v1.0.0.zip`.
2. Descomprime el archivo en una carpeta local.
3. Abre Google Chrome, ve a `chrome://extensions/`, activa **Modo de desarrollador** y haz clic en **Cargar sin empaquetar** (*Load unpacked*) seleccionando la carpeta descomprimida.

### Opción 2 — Compilar desde el código fuente
1. Instala dependencias y compila la extensión:
   ```bash
   npm install
   npm run build
   ```
2. Abre Google Chrome y ve a `chrome://extensions/`.
3. Activa **Modo de desarrollador** (esquina superior derecha).
4. Haz clic en **Cargar sin empaquetar** (*Load unpacked*) y selecciona la carpeta `dist/`.

Para generar el paquete distribuible (`.zip`) listo para Chrome Web Store o Releases:
```bash
npm run build
npm run package
```
El archivo se generará en `release/cleanlink-v1.0.0.zip`. Al empujar un tag `v*` (por ejemplo `v1.0.0`), el workflow [release.yml](./.github/workflows/release.yml) ejecuta todas las pruebas, empaqueta el `.zip` y publica el **GitHub Release** automáticamente.

---

## Desarrollo y Scripts

Requiere **Node.js ≥ 22** (verificado en Node `v26.15.1`).

| Comando | Descripción |
| :--- | :--- |
| `npm run build` | Compila la extensión lista para Chrome en `dist/` |
| `npm run typecheck` | Verificación estricta de tipos con TypeScript (`tsc --noEmit`) |
| `npm run lint` | Análisis estático con ESLint |
| `npm run format` / `npm run format:check` | Formateo y verificación con Prettier |
| `npm test` | Ejecuta las pruebas unitarias e integración con Vitest |
| `npm run test:coverage` | Ejecuta las pruebas verificando cobertura ≥ 90 % en `src/core/` |
| `npm run package` | Empaqueta `dist/` en `release/cleanlink-v<version>.zip` |

---

## Estructura del proyecto

```text
cleanlink-chrome-extension/
├── .github/workflows/
│   ├── ci.yml                    # Pipeline de CI (v1.0 + beta-prototype)
│   └── release.yml               # Publicación automática de GitHub Releases + .zip
├── beta-prototype/               # Prototipo exploratorio Ágil/Scrum (Walking Skeleton)
│   ├── AGILE_PROTOTYPE.md        # Plan ágil, bitácora, impedimentos (IMP) y Mini-ADRs
│   ├── public/manifest.json      # Manifest V3 mínimo del prototipo
│   ├── src/                      # Implementación ligera inicial validada en Chrome
│   └── tests/                    # Pruebas rápidas iniciales del prototipo
├── docs/                         # Documentación Cascada (Brief, Charter, SRS, Arquitectura, QA, Privacidad)
├── public/
│   ├── _locales/{es,en}/         # Traducciones Chrome i18n
│   ├── icons/                    # Iconos oficiales PNG (16, 32, 48, 128 px)
│   └── manifest.json             # Manifiesto Chrome Extension Manifest V3 (v1.0.0)
├── scripts/
│   └── package-extension.mjs     # Generador de paquete .zip
├── src/
│   ├── background/               # Service worker mínimo MV3
│   ├── core/                     # Validador, motor de sanitización y reglas declarativas
│   ├── popup/                    # Vista y controlador del popup
│   ├── services/                 # Adaptador de portapapeles
│   ├── shared/                   # Tipos y constantes compartidas
│   └── styles/                   # Design tokens claro/oscuro
└── tests/                        # Fixtures reales, pruebas unitarias e integración DOM
```

### Prototipo exploratorio Ágil (`beta-prototype/`)

Antes de construir `v1.0.0`, se ejecutó un prototipo funcional ligero bajo principios Agile/Scrum (*Walking Skeleton*) dentro de `beta-prototype/`. Sus pruebas reales en Chrome y móvil permitieron descubrir hallazgos críticos (trackers rotativos de Instagram como `jplx`/`avpt`, rutas `/ref=...` de Amazon y acortadores con rastro en servidor) que alimentaron directamente el SRS y la arquitectura de producción.

Si deseas compilar o probar el prototipo por separado:
```bash
npm --prefix beta-prototype install
npm --prefix beta-prototype test
npm --prefix beta-prototype run build
```

---

## ¿Encontraste un enlace con trackers nuevos?

El catálogo de reglas está desacoplado en `src/core/rules/default-trackers.json` y `src/core/rules/platform-rules.ts`. Si encuentras un enlace cuyo parámetro de rastreo no se eliminó (o un parámetro funcional que no debería borrarse), abre un *issue* indicando:
1. El enlace de ejemplo (puedes reemplazar tu ID personal por `EXAMPLE` si deseas).
2. Qué resultado esperabas obtener.

---

## Documentación del proyecto

- [Project Brief](./docs/project-brief.md)
- [Project Charter (Cascada)](./docs/project-charter.md)
- [Plan Ágil, Bitácora e Impedimentos del Prototipo (`beta-prototype`)](./beta-prototype/AGILE_PROTOTYPE.md)
- [Especificación de Requisitos (SRS)](./docs/requirements-srs.md)
- [Arquitectura y Decisiones Técnicas (ADRs)](./docs/architecture.md)
- [Plan de Pruebas y Reporte QA](./docs/test-plan.md)
- [Política de Privacidad](./docs/privacy-policy.md)
- [Checklist de Publicación](./docs/release-checklist.md)

## Licencia

Distribuido bajo licencia [MIT](./LICENSE).
