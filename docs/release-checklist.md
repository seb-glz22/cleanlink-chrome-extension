# Checklist de Publicación y Cierre — CleanLink v1.0.0

**Proyecto:** CleanLink — Extensión de Google Chrome (Manifest V3)  
**Código del proyecto:** `CLNK-EXT-001`  
**Fase Cascada:** Fase 6 — Despliegue y Cierre  
**Fecha:** 27 de diciembre de 2026

---

## 1. Verificación Técnica y de Calidad

- [x] `npm run typecheck` (`tsc --noEmit`) sin errores.
- [x] `npm run lint` (`eslint .`) sin errores ni advertencias.
- [x] `npm run format:check` (`prettier --check`) conforme al 100 %.
- [x] `npm run test:coverage` con **49/49 pruebas en verde** y cobertura ≥ 90 % en `src/core/` (actual: 100 % líneas/funciones, 96,87 % ramas).
- [x] `npm run build` genera `dist/` completo sin errores (~18,7 kB de código + iconos y locales).
- [x] `npm run package` genera `release/cleanlink-v1.0.0.zip` válido.

## 2. Verificación Manifest V3, Seguridad y Privacidad

- [x] `manifest_version: 3` con versión `1.0.0` sincronizada con `package.json` y `CHANGELOG.md`.
- [x] Permisos estrictamente mínimos: `["clipboardRead", "clipboardWrite"]` (sin `host_permissions`, `tabs`, `storage` ni `<all_urls>`).
- [x] 0 peticiones de red externas verificadas en todo el código y CSS.
- [x] 0 usos de `innerHTML`, `eval` o scripts inline en HTML (CSP MV3 estricta).
- [x] Iconos oficiales PNG presentes en `16`, `32`, `48` y `128 px` (`public/icons/`).
- [x] Internacionalización completa en español (`default_locale: "es"`) e inglés (`en`).
- [x] Política de Privacidad redactada en español e inglés (`docs/privacy-policy.md`).

## 3. Documentación y Repositorio

- [x] `docs/project-brief.md` completado (Fase 1).
- [x] `docs/project-charter.md` completado (Fase 1).
- [x] `docs/requirements-srs.md` aprobado y sincronizado (Fase 2).
- [x] `docs/architecture.md` aprobado y actualizado con `ADR-008` (Fase 3).
- [x] `docs/test-plan.md` completado con reporte de QA (Fase 5).
- [x] `README.md`, `CHANGELOG.md` y `LICENSE` completados (Fase 6).
- [x] `beta-prototype/` y su bitácora ágil (`beta-prototype/AGILE_PROTOTYPE.md`) integrados en la estructura oficial del repositorio.
- [x] `.github/workflows/ci.yml`, `.github/workflows/release.yml` (publicación automática de GitHub Releases con `.zip`), `.github/PULL_REQUEST_TEMPLATE.md` y `.gitignore` listos en GitHub.

## 4. Pasos para Publicación en Chrome Web Store *(Opcional)*

1. Crear cuenta de desarrollador en [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/devconsole) (cuota única de $5 USD).
2. Subir el archivo `release/cleanlink-v1.0.0.zip` generado mediante `npm run build && npm run package`.
3. Completar la ficha de la tienda:
   - Categoría sugerida: **Privacidad y seguridad** (*Privacy & Security*) o **Productividad**.
   - Icono de tienda: `public/icons/icon-128.png`.
   - Capturas recomendadas (`1280×800` o `640×400`): popup en estado limpio/éxito (tema claro y oscuro) + aviso de redirección oculta.
   - URL de Política de Privacidad: enlace público a `docs/privacy-policy.md` en GitHub.
4. En la pestaña **Prácticas de privacidad**, declarar:
   - Propósito único: *Limpiar parámetros de rastreo de URLs copiadas en el portapapeles bajo clic explícito del usuario*.
   - Justificación `clipboardRead`: leer la URL copiada cuando el usuario pulsa el botón del popup.
   - Justificación `clipboardWrite`: escribir de vuelta la URL limpia en el portapapeles.
   - Certificar que **no se recopilan ni transmiten datos de usuario**.
5. Enviar a revisión.

## 5. Cierre Formal del Proyecto (Hito M6)

Con la generación de `release/cleanlink-v1.0.0.zip` y el repositorio preparado para su publicación en GitHub, quedan completados todos los entregables de las Fases 1 a 6 de **CleanLink v1.0.0**.
