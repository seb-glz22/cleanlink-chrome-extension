# Plan de Pruebas y Reporte de Verificación QA — CleanLink v1.0.0

**Proyecto:** CleanLink — Extensión de Google Chrome (Manifest V3)  
**Código del proyecto:** `CLNK-EXT-001`  
**Fase Cascada:** Fase 5 — Verificación y Pruebas (QA)  
**Versión:** 1.0  
**Fecha:** 27 de diciembre de 2026  
**Estado:** Aprobado (*Gate 5* superado)  
**Documentos relacionados:** [SRS](./requirements-srs.md) · [Arquitectura](./architecture.md) · [Release Checklist](./release-checklist.md)

---

## 1. Objetivo y Alcance de QA

Verificar que **CleanLink v1.0.0** cumple al 100 % con los requisitos funcionales (`RF-01` a `RF-10`), no funcionales (`RNF-01` a `RNF-08`) y criterios de aceptación definidos en el [Project Charter](./project-charter.md) antes de empaquetar y distribuir la extensión.

---

## 2. Estrategia y Niveles de Prueba

| Nivel | Herramienta / Entorno | Cobertura | Ubicación |
| :--- | :--- | :--- | :--- |
| **Análisis estático y tipado** | TypeScript (`strict`), ESLint (flat config), Prettier | 100 % del código fuente, tests y scripts | `tsconfig.json`, `eslint.config.mjs`, `.prettierrc` |
| **Pruebas unitarias** | Vitest (`node` + cobertura `v8`) | Validador, desenvuelto de redirecciones, motor de sanitización, 12 plataformas, catálogo global y adaptador de portapapeles | `tests/unit/*.test.ts`, `tests/fixtures/sample-urls.json` |
| **Pruebas de integración UI** | Vitest + `happy-dom` | Flujo completo del popup (clic → portapapeles → sanitización → feedback semántico → seguridad XSS `textContent`) | `tests/integration/popup-clean-flow.test.ts` |
| **Pruebas manuales E2E** | Google Chrome estable (MV3) + dispositivos móviles (Android/iOS) | Carga sin empaquetar en `chrome://extensions/`, lectura/escritura real del portapapeles, tema claro/oscuro, pruebas cruzadas con Reels de Instagram, productos de Amazon y enlaces de Google Ads | `dist/` |
| **Auditoría de seguridad y privacidad** | Revisión de `manifest.json`, código y DevTools | 0 peticiones de red, permisos mínimos (`clipboardRead`, `clipboardWrite`), 0 usos de `innerHTML`/`eval` | `public/manifest.json`, `src/` |

---

## 3. Resultados de Ejecución Automatizada (v1.0.0)

| Verificación | Comando | Resultado | Métrica |
| :--- | :--- | :---: | :--- |
| **TypeScript strict** | `npm run typecheck` | PASS | `0` errores |
| **ESLint** | `npm run lint` | PASS | `0` errores, `0` warnings |
| **Prettier** | `npm run format:check` | PASS | 100 % conforme |
| **Suite Unitaria + Integración** | `npm run test:coverage` | PASS | **4/4 archivos · 49/49 tests en verde** (~1,6 s) |
| **Cobertura `src/core/`** | Vitest `v8` | PASS | **100 % líneas · 100 % sentencias · 100 % funciones · 96,87 % ramas** (objetivo ≥ 90 %) |
| **Build de producción** | `npm run build` | PASS | Compilado en ~208 ms (~18,7 kB código + iconos + locales) |

### Desglose por Suite de Pruebas
- `tests/unit/url-validator.test.ts` (**7 tests**): entradas vacías, texto plano, rechazo de `javascript:`/`ftp:`/`chrome:`, detección de acortadores (TikTok, Amazon) y anuncios opacos de Google Ads, y desenvuelto de redirecciones con detección anidada.
- `tests/unit/url-sanitizer.test.ts` (**34 tests**): 20 casos reales en `sample-urls.json` (UTM, Instagram `jplx`/`avpt`/`img_index`, Amazon patrocinado y Google Shopping con `/ref=...`, Amazon búsqueda `/s?k=`, YouTube preservando `v`/`t`, TikTok completo, X/Twitter, blogs con `?s=`, Spotify, Facebook, LinkedIn, Reddit, AliExpress, MercadoLibre, desenvuelto `google.com/aclk?adurl=`, `google.com/url?q=`, `l.facebook.com`, `youtube.com/redirect`, `#hash` y claves duplicadas), 3 casos ya limpios, 7 casos de redirecciones opacas/acortadores y pruebas directas de `isTrackerParam`.
- `tests/unit/clipboard-service.test.ts` (**4 tests**): lectura, escritura, error `API_UNAVAILABLE` y propagación tipada de `READ_FAILED` / `WRITE_FAILED` con `cause`.
- `tests/integration/popup-clean-flow.test.ts` (**4 tests**): limpieza y renderizado de chips verificando 0 inyección XSS (`<img onerror=...>`), aviso sin mutación del portapapeles para TikTok y Google Ads opacos, estado `already_clean`, y manejo de portapapeles vacío / `javascript:` / error de lectura.

---

## 4. Hallazgos Detectados en Pruebas Manuales Reales y Resolución

| ID | Hallazgo en Prueba Real (Chrome / Móvil) | Severidad | Resolución Verificada |
| :--- | :--- | :---: | :--- |
| **QA-01** | Instagram rota los nombres del parámetro de perfil (`jplx=...`, `avpt=...` en vez de solo `igsh`). | Alta | Implementada estrategia `allowlist` en Instagram (`img_index`, `hl`, `next`). Revalidado en móvil: ya no aparece la ventana del perfil remitente. |
| **QA-02** | Amazon incrusta `/ref=sr_1_3_sspa` en el *pathname* y añade trackers patrocinados (`aref`, `sp_csd`, `psc`). | Alta | Implementada limpieza de ruta `/ref=...` + regla `allowlist` por `pathPattern` en `/dp/ASIN` y `/gp/product/ASIN` preservando `/s?k=...`. |
| **QA-03** | Acortadores móviles de TikTok (`vm.tiktok.com`, `vt.tiktok.com`, `tiktok.com/t/...`) y Amazon (`a.co`, `amzn.to`) ocultan atribución en servidor. | Media | Detectados como `shortened_tracker_link` con aviso accionable en el popup sin modificar el portapapeles ni emitir peticiones HTTP (`ADR-006`). |
| **QA-04** | Anuncios patrocinados de Google Search (`google.com/aclk?...&q=&adurl=` vacío) ocultaban el destino en servidor; borrar `gclid` devolvía una URL rota con falso éxito. | Alta | Implementado desenvuelto local de redirecciones con URL destino embebida y detección honesta de `google_ads` opacos (`ADR-008`). |

---

## 5. Auditoría de Seguridad y Privacidad

- **Permisos en `dist/manifest.json`:** exclusivamente `["clipboardRead", "clipboardWrite"]` (0 `host_permissions`, 0 `tabs`, 0 `storage`).
- **Peticiones de red:** `0` llamadas `fetch` / `XMLHttpRequest` / recursos externos en todo el código fuente y CSS.
- **Seguridad DOM / XSS:** `0` usos de `innerHTML`, `outerHTML`, `document.write` o `eval` en `src/`. Verificado además mediante prueba de integración específica.
- **Cobertura de defectos críticos abiertos:** `0`.

---

## 6. Compuerta de Aprobación (*Gate 5 Sign-off*)

Todos los criterios de salida de la Fase 5 (0 defectos críticos, 100 % pruebas automatizadas en verde, cobertura ≥ 90 % en `src/core/`, validación manual en Chrome y auditoría de privacidad) se cumplen satisfactoriamente. Se autoriza la **Fase 6 (Empaquetado, Documentación Final y Cierre)**.
