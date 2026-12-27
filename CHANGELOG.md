# Changelog

Todos los cambios relevantes de **CleanLink** se documentan en este archivo siguiendo [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [Versionado Semántico](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-27

### Añadido
- Extensión para Google Chrome basada en **Manifest V3** con permisos mínimos (`clipboardRead`, `clipboardWrite`) y procesamiento 100 % local (0 peticiones de red).
- Interfaz popup de acción única (`320 px`) con soporte automático claro/oscuro (`prefers-color-scheme`), contraste WCAG AA, tarjetas semánticas de estado y chips visuales de trackers eliminados renderizados de forma segura (`textContent`).
- Motor híbrido de sanitización de URLs (`src/core/`):
  - Reglas `allowlist` para **Instagram** (neutraliza `igsh` y trackers rotativos como `jplx` o `avpt` conservando `img_index`), **TikTok**, **Spotify**, **X/Twitter** y **productos de Amazon** (`/dp/ASIN` y `/gp/product/ASIN`).
  - Limpieza de segmentos `/ref=...` incrustados en la ruta (*pathname*) de Amazon.
  - Reglas `blocklist` y catálogo global declarativo (`default-trackers.json`) para **YouTube**, **búsquedas de Amazon**, **Facebook**, **LinkedIn**, **Reddit**, **AliExpress**, **MercadoLibre** y campañas `utm_*`/click IDs.
- Desenvuelto 100 % local de redirecciones con URL destino embebida (`google.*/aclk?adurl=...`, `google.*/url?q=...`, `l.facebook.com/l.php?u=...`, `l.instagram.com/?u=...`, `youtube.com/redirect?q=...`).
- Detección y aviso explícito para redirecciones opacas en servidor sin alterar el portapapeles (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`, `a.co/d/...`, `amzn.eu/d/...`, `amzn.to/...` y anuncios de Google Ads `google.*/aclk` con `adurl=` vacío).
- Internacionalización nativa vía Chrome `i18n` en español (`es`, idioma por defecto) e inglés (`en`).
- Iconos oficiales PNG en `16`, `32`, `48` y `128 px`.
- Suite de 49 pruebas automatizadas (unitarias + integración DOM) con cobertura del 100 % en líneas y funciones de `src/core/`.
- Pipeline CI en GitHub Actions, script de empaquetado `.zip` (`scripts/package-extension.mjs`) y documentación completa de proyecto (Brief, Charter, SRS, Arquitectura/ADRs, Plan de Pruebas, Política de Privacidad y Release Checklist).
