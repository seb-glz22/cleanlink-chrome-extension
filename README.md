# CleanLink — Extensión de Chrome para Limpiar Trackers en Enlaces

Extensión ligera y enfocada en la privacidad para **Google Chrome (Manifest V3)**. Con un solo clic limpia los parámetros de rastreo de campañas de marketing e identificadores de perfil del enlace que tienes copiado en tu portapapeles, **100 % en local y con 0 peticiones de red**.

---

## Cómo instalar y usar en Google Chrome (sin instalar programas extra)

No necesitas Node, `npm`, consola ni compilar nada — la extensión ya viene lista para cargar en Chrome:

1. **Descarga la extensión lista para usar:**
   - Desde la sección **[Releases](https://github.com/seb-glz22/cleanlink-chrome-extension/releases)** (botón derecho del repositorio) descargando `cleanlink-v1.0.0.zip`, **o**
   - Directamente desde la carpeta [`release/cleanlink-v1.0.0.zip`](./release/cleanlink-v1.0.0.zip) de este repositorio.
2. **Descomprime el archivo `.zip`** en una carpeta que conserves en tu PC (por ejemplo `Documentos/CleanLink`).
3. **Cárgala en Google Chrome:**
   - Abre Chrome y entra en `chrome://extensions/`.
   - Activa **Modo de desarrollador** (esquina superior derecha).
   - Haz clic en **Cargar sin empaquetar** (*Load unpacked*) y selecciona la carpeta que descomprimiste.
4. **¡Listo!** Fija el icono de **CleanLink** en tu barra de extensiones, copia cualquier enlace, pulsa el icono y haz clic en **«Limpiar enlace copiado»**.

---

## Qué hace CleanLink

- **Un clic, cero fricción:** abre CleanLink desde la barra de Chrome y pulsa **«Limpiar enlace copiado»**; el enlace limpio reemplaza automáticamente tu portapapeles.
- **Privacidad absoluta (*Zero-Network*):** todo ocurre localmente en tu navegador, con 0 peticiones de red, 0 historial, 0 telemetría y solo los permisos mínimos (`clipboardRead` y `clipboardWrite`).
- **Limpieza inteligente (sin romper enlaces):**
  - **Lista blanca (*Allowlist*)** para plataformas con trackers rotativos/ofuscados o ID único en ruta: **Instagram** (elimina `igsh` y parámetros rotativos como `jplx` o `avpt` conservando `img_index`), **TikTok** (elimina `sec_uid`, `u_code`, `user_id`, etc.), **Spotify**, **X/Twitter** y **productos de Amazon** (`/dp/ASIN` y `/gp/product/ASIN`).
  - **Limpieza en ruta (*pathname*):** elimina `/ref=...` en enlaces de Amazon (ej. `/dp/B01MZGUY8B/ref=sr_1_3_sspa` → `/dp/B01MZGUY8B`).
  - **Lista negra (*Blocklist*)** para plataformas con parámetros funcionales complejos: **YouTube** (conserva `v`, `t`, `list`), **búsquedas de Amazon** (conserva `k`), **Facebook**, **LinkedIn**, **Reddit** (conserva `context`), **AliExpress**, **MercadoLibre** y trackers globales (`utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, etc.).
- **Desenvuelto local de redirecciones:** extrae y limpia en un clic redirecciones que incluyan la URL destino (`google.*/aclk?adurl=...`, `google.*/url?q=...`, `l.facebook.com/l.php?u=...`, `l.instagram.com/?u=...`, `youtube.com/redirect?q=...`).
- **Aviso honesto en redirecciones opacas:** si un acortador móvil de **TikTok** (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`), **Amazon** (`a.co`, `amzn.eu`, `amzn.to`) o un anuncio patrocinado de **Google Ads** (`google.com/aclk` con `adurl=` vacío) oculta el destino en servidor, CleanLink te avisa claramente sin dañar tu portapapeles ni conectarse a internet.
- **Interfaz clara y accesible:** tema claro/oscuro automático, español e inglés nativos, y chips visuales mostrando qué trackers se eliminaron.

---

## ¿Quieres mejorar CleanLink o reportar un tracker nuevo?

- **Reportar un enlace:** si un enlace conserva algún parámetro de rastreo (o se borró un parámetro útil), abre un **Issue** pegando el enlace de ejemplo (puedes cambiar tu ID personal por `EXAMPLE`) y el resultado esperado.
- **Contribuir con código (Pull Request):** haz un *fork* o *pull* del repositorio; las reglas están organizadas de forma declarativa en `src/core/rules/default-trackers.json` y `src/core/rules/platform-rules.ts`, y el repositorio cuenta con integración continua en `.github/workflows/ci.yml` y publicación automática en `.github/workflows/release.yml`.

---

## Estructura del proyecto

```text
cleanlink-chrome-extension/
├── release/
│   └── cleanlink-v1.0.0.zip      # Extensión lista para descomprimir y cargar en Chrome
├── .github/workflows/
│   ├── ci.yml                    # Validación automática en cada push / Pull Request
│   └── release.yml               # Publicación automática en GitHub Releases
├── beta-prototype/               # Prototipo exploratorio Ágil/Scrum (Walking Skeleton)
│   ├── AGILE_PROTOTYPE.md        # Plan ágil, bitácora, impedimentos (IMP) y Mini-ADRs
│   └── src/ & tests/             # Implementación ligera inicial validada en Chrome
├── docs/                         # Documentación Cascada (Brief, Charter, SRS, Arquitectura, QA, Privacidad)
├── public/
│   ├── _locales/{es,en}/         # Traducciones Chrome i18n
│   ├── icons/                    # Iconos oficiales PNG (16, 32, 48, 128 px)
│   └── manifest.json             # Manifiesto Chrome Extension Manifest V3 (v1.0.0)
├── scripts/
│   └── package-extension.mjs     # Generador del paquete .zip
├── src/
│   ├── background/               # Service worker mínimo MV3
│   ├── core/                     # Validador, motor de sanitización y reglas declarativas
│   ├── popup/                    # Vista y controlador del popup
│   ├── services/                 # Adaptador de portapapeles
│   ├── shared/                   # Tipos y constantes compartidas
│   └── styles/                   # Design tokens claro/oscuro
└── tests/                        # Fixtures reales, pruebas unitarias e integración DOM
```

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
