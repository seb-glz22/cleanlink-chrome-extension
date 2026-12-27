# Project Charter (Acta de Constitución del Proyecto)

**Proyecto:** CleanLink — Extensión de Google Chrome para Eliminación de Trackers en Enlaces  
**Código del proyecto:** `CLNK-EXT-001`  
**Versión del documento:** 1.0  
**Fecha de emisión:** 26 de diciembre de 2026  
**Metodología:** Tradicional / Cascada (*Waterfall*)  
**Estado:** Pendiente de aprobación formal (Fase 1: Iniciación)  
**Documento previo:** [Project Brief](./project-brief.md)

---

## 1. Información General del Proyecto

| Campo | Detalle |
| :--- | :--- |
| **Nombre del proyecto** | CleanLink Chrome Extension (v1.0) |
| **Patrocinador (Sponsor)** | Propietario del Producto / Dirección del Proyecto |
| **Project Manager (PM)** | Responsable de Gestión del Proyecto |
| **Tipo de proyecto** | Desarrollo de software — Extensión de navegador (Chrome Manifest V3) |
| **Marco de gestión** | Cascada (*Waterfall*) con compuertas de calidad (*Quality Gates*) por fase |
| **Duración estimada** | 6 semanas |
| **Desembolso directo estimado** | $0 – $5 USD (registro opcional en Chrome Web Store) |

---

## 2. Justificación y Caso de Negocio (*Business Case*)

El rastreo mediante parámetros de consulta en URLs (*query string trackers*) se ha convertido en una práctica generalizada en campañas de marketing digital y redes sociales. Parámetros añadidos después del carácter `?` no solo permiten atribución publicitaria (`utm_*`, `gclid`, `fbclid`), sino que en plataformas modernas vinculan directamente el enlace compartido con la cuenta o perfil de la persona que lo genera (`igsh`, `si`, `share_id`, `s`, `t`, etc.).

Actualmente, los usuarios deben elegir entre compartir enlaces que exponen su identidad/actividad, editar las URLs manualmente con riesgo de romper parámetros necesarios, o instalar extensiones pesadas que solicitan permisos invasivos sobre todas las páginas web visitadas (`<all_urls>`).

**CleanLink** resuelve esta necesidad mediante una extensión minimalista, auditable y de bajo impacto que opera exclusivamente cuando el usuario pulsa un botón, sin interceptar la navegación y sin enviar ningún dato fuera del equipo local.

---

## 3. Objetivos del Proyecto (Criterios SMART)

### 3.1 Objetivo General
Diseñar, construir, verificar y empaquetar la versión `1.0.0` de la extensión **CleanLink** para Google Chrome (Manifest V3), capaz de limpiar parámetros de rastreo de enlaces copiados en el portapapeles con un solo clic, en un plazo de 6 semanas y cumpliendo estrictos estándares de privacidad y calidad de código.

### 3.2 Objetivos Específicos y Métricas de Éxito (KPIs)

| ID | Objetivo Específico | Indicador / Meta Medible |
| :--- | :--- | :--- |
| **OBJ-01** | Eliminar trackers de marketing y de identificación de perfil sin dañar parámetros funcionales. | ≥ 99 % de precisión en la suite de pruebas (`tests/fixtures/sample-urls.json`) con 0 falsos positivos en parámetros críticos definidos (ej. `v`, `q`, `id`, `page`). |
| **OBJ-02** | Garantizar una experiencia inmediata y de un solo clic desde el popup de Chrome. | Tiempo de limpieza y actualización del portapapeles < 100 ms; flujo completo en máximo 2 clics (abrir icono + pulsar botón). |
| **OBJ-03** | Asegurar privacidad total mediante ejecución estrictamente local. | 0 peticiones de red externas emitidas por la extensión; 0 permisos de lectura global de pestañas/historial. |
| **OBJ-04** | Alcanzar alta mantenibilidad y calidad técnica desde la primera versión. | Cobertura de pruebas unitarias ≥ 90 % sobre `src/core/`; 0 errores de tipado TypeScript y 0 errores de ESLint en CI. |
| **OBJ-05** | Entregar un paquete conforme a las políticas de Google Chrome Web Store. | Validación del 100 % de los ítems de `docs/release-checklist.md` y compatibilidad total con Manifest V3. |

---

## 4. Alcance del Proyecto

### 4.1 Qué SÍ vamos a hacer (*In-Scope*)

1. **Extensión Google Chrome (Manifest V3):**
   - Configuración completa del manifiesto (`public/manifest.json`), iconos oficiales (16, 32, 48 y 128 px) y soporte base de internacionalización (`es` y `en`).
2. **Interfaz desplegable (*Popup*) de una sola opción:**
   - Al hacer clic en el icono de la extensión se abre un menú limpio y accesible con **un único botón principal** («Limpiar enlace copiado»).
   - Indicador visual claro del estado tras pulsar el botón: éxito (cantidad de trackers eliminados), enlace ya limpio, contenido no válido o error de acceso al portapapeles.
3. **Motor local de detección y limpieza de trackers (`src/core`):**
   - Validación de que el texto del portapapeles corresponde a una URL `http://` o `https://` bien formada.
   - Análisis de la cadena de consulta posterior a `?` usando la API estándar `URL` / `URLSearchParams`.
   - Eliminación de un catálogo curado y documentado de:
     - **Trackers de campañas de marketing/analítica:** `utm_*`, `fbclid`, `gclid`, `dclid`, `gbraid`, `wbraid`, `msclkid`, `yclid`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi`, `mkt_tok`, `oly_enc_id`, `vero_id`, `wickedid`, entre otros.
     - **Trackers de perfil/compartición y referencia por plataforma:** `igsh`, `igshid` (Instagram), `si`, `pp`, `feature` (YouTube/Spotify), `s`, `t` (X/Twitter), `ref_src`, `ref_url`, `trk`, `lipi`, `share_id`, parámetros promocionales de e-commerce (`ref`, `tag`, `psc`, `pf_rd_*`, `pd_rd_*`), etc.
   - Preservación íntegra del esquema, host, ruta, parámetros funcionales necesarios y ancla (`#hash`) cuando no constituya un tracker.
4. **Integración con el portapapeles (`src/services`):**
   - Lectura del portapapeles exclusivamente tras el gesto explícito del usuario (clic en el botón) y escritura de la URL limpia de vuelta al portapapeles.
5. **Calidad, documentación y empaquetado:**
   - Documentación de proyecto en cascada (`requirements-srs.md`, `architecture.md`, `test-plan.md`, `privacy-policy.md`, `release-checklist.md`).
   - Suite de pruebas unitarias e integración automatizadas y pipeline básico de CI.
   - Script de empaquetado (`.zip`) listo para instalación en modo desarrollador o subida a Chrome Web Store.

### 4.2 Qué NO vamos a hacer (*Out-of-Scope* en v1.0)

Para evitar desviaciones de alcance (*scope creep*) y respetar la naturaleza determinista de la metodología Cascada, quedan **explícitamente excluidos** de la versión 1.0:

1. **Opciones adicionales en el menú o panel de configuración (*Options Page*):** En v1.0 el menú tendrá exclusivamente el botón de limpieza del enlace copiado.
2. **Reglas personalizadas por el usuario:** No se incluirá interfaz para que el usuario agregue, edite o importe listas propias de parámetros.
3. **Interceptación automática de navegación o portapapeles:** No se monitoreará el portapapeles en segundo plano ni se reescribirán URLs automáticamente al navegar (`declarativeNetRequest` / `content_scripts` en todas las webs).
4. **Resolución de acortadores de URL:** No se seguirán redirecciones de dominios como `bit.ly`, `t.co`, `tinyurl.com` o `amzn.to`, ya que requeriría realizar peticiones HTTP externas.
5. **Historial o estadísticas de enlaces limpiados:** No se almacenarán URLs limpiadas ni contadores persistentes.
6. **Menú contextual (clic derecho) ni atajos de teclado configurables:** Reservados para evaluación en una futura v1.1+.
7. **Soporte multi-navegador fuera de Chrome:** No se empaquetará ni certificará para Firefox (AMO), Safari ni Edge Add-ons en esta versión.
8. **Backend, cuentas de usuario, telemetría o monetización:** El producto es 100 % cliente, gratuito y sin infraestructura de servidor.

---

## 5. Marco de Trabajo y Metodología (Cascada / *Waterfall*)

El proyecto se ejecutará estrictamente bajo el **modelo en Cascada (*Waterfall*)**, adecuado para un producto de alcance compacto, requisitos estables y fuerte énfasis en calidad, seguridad y cumplimiento normativo antes del lanzamiento.

### 5.1 Fases Secuenciales y Compuertas de Calidad (*Quality Gates*)

```text
[1. Iniciación] ──▶ [2. Análisis (SRS)] ──▶ [3. Diseño] ──▶ [4. Implementación] ──▶ [5. Verificación (QA)] ──▶ [6. Despliegue y Cierre]
     Gate 1               Gate 2              Gate 3              Gate 4                   Gate 5                      Cierre Formal
```

1. **Fase 1 — Iniciación:** Definición del problema, alcance, estructura base de ficheros, *Project Brief* y aprobación del *Project Charter*.  
   *Compuerta de salida (Gate 1):* Firma del Project Charter y repositorio estructurado.
2. **Fase 2 — Análisis de Requisitos:** Levantamiento completo de requisitos funcionales y no funcionales (`docs/requirements-srs.md`), casos de borde y catálogo definitivo de trackers v1.0.  
   *Compuerta de salida (Gate 2):* SRS congelado y aprobado.
3. **Fase 3 — Diseño del Sistema:** Diseño de arquitectura modular (`docs/architecture.md`), especificación de permisos Manifest V3, contratos de tipos (`types.ts`) y diseño visual/UX del popup.  
   *Compuerta de salida (Gate 3):* Documento de arquitectura y diseño UI aprobados.
4. **Fase 4 — Implementación:** Desarrollo de los módulos conforme al diseño aprobado (`src/core`, `src/services`, `src/popup`, `src/background`, `public/manifest.json`, `_locales` e iconos) y pruebas unitarias de desarrollador.  
   *Compuerta de salida (Gate 4):* Código completo, build exitoso, lint/typecheck sin errores.
5. **Fase 5 — Verificación y Pruebas (QA):** Ejecución formal del plan de pruebas (`docs/test-plan.md`), pruebas unitarias e integración, pruebas manuales en Chrome con URLs reales de múltiples plataformas y auditoría de privacidad/permisos.  
   *Compuerta de salida (Gate 5):* 0 defectos críticos o bloqueantes y cumplimiento de KPIs.
6. **Fase 6 — Despliegue y Cierre:** Redacción de `docs/privacy-policy.md`, verificación de `docs/release-checklist.md`, generación del paquete distribuible (`scripts/package-extension.mjs`), publicación opcional en Chrome Web Store, documentación de lecciones aprendidas y cierre formal.

### 5.2 Control Formal de Cambios (*Change Control*)
Una vez aprobada la Fase 2 (SRS), cualquier modificación en alcance, catálogo base o funcionalidad deberá tramitarse mediante una **Solicitud de Cambio (*Change Request*)** que evalúe impacto en plazo, esfuerzo, pruebas y riesgos, requiriendo aprobación explícita del Sponsor antes de incorporarse; de lo contrario, pasará al *backlog* de la v2.0.

---

## 6. Arquitectura y Tecnologías a Utilizar

### 6.1 Stack Tecnológico

| Capa / Área | Tecnología | Propósito y Justificación |
| :--- | :--- | :--- |
| **Plataforma** | Google Chrome Extensions API (**Manifest V3**) | Estándar oficial vigente y obligatorio en Chrome Web Store; ofrece mayor seguridad y rendimiento. |
| **Lenguaje principal** | **TypeScript** (modo `strict`) | Seguridad de tipos en tiempo de compilación para el parser de URLs, reglas y contratos internos. |
| **Interfaz (Popup)** | **HTML5 + CSS3** (Custom Properties / Design Tokens) | Cero sobrecarga de frameworks (React/Vue innecesarios para un único botón); apertura instantánea y cumplimiento estricto de CSP MV3. |
| **Motor de URLs** | **Web URL API** (`URL`, `URLSearchParams`) | Estándar nativo del navegador; evita vulnerabilidades y errores típicos de expresiones regulares frágiles. |
| **Portapapeles** | **Async Clipboard API** (`navigator.clipboard`) + permisos mínimos MV3 (`clipboardRead`, `clipboardWrite`) | Interacción segura y auditada bajo gesto explícito del usuario. |
| **Build & Bundling** | **Vite** + **Node.js (LTS)** | Empaquetado rápido, limpio y reproducible para múltiples puntos de entrada (`popup` y `service-worker`). |
| **Pruebas (Testing)** | **Vitest** | Pruebas unitarias e integración rápidas, nativas para TypeScript y compatibles con la configuración de Vite. |
| **Calidad de código** | **ESLint** (flat config) + **Prettier** + **EditorConfig** | Consistencia de estilo, detección temprana de errores y adherencia a buenas prácticas. |
| **Internacionalización** | **Chrome i18n API** (`public/_locales/es`, `en`) | Soporte estructurado multilenguaje desde el inicio sin librerías adicionales. |
| **Control de versiones / CI** | **Git** + **GitHub Actions** (`.github/workflows/ci.yml`) | Trazabilidad de cambios y validación automática de lint, tipado, tests y build en cada PR. |

### 6.2 Organización Arquitectónica del Repositorio
La estructura del proyecto separa claramente responsabilidades:
- `src/core/`: Lógica pura de validación (`url-validator.ts`), sanitización (`url-sanitizer.ts`) y catálogo/reglas (`rules/default-trackers.json`, `rules/platform-rules.ts`), sin dependencia directa de APIs de Chrome para maximizar la testabilidad.
- `src/services/`: Adaptador del portapapeles (`clipboard-service.ts`).
- `src/popup/`: Vista y controlador del menú desplegable (`popup.html`, `popup.css`, `popup.ts`).
- `src/background/`: Service worker mínimo de ciclo de vida Manifest V3 (`service-worker.ts`).
- `src/shared/` y `src/styles/`: Tipos, constantes compartidas y tokens visuales.
- `public/`: Recursos estáticos, manifiesto, iconos e idiomas.
- `tests/`: Fixtures de URLs reales, pruebas unitarias y pruebas de integración.
- `docs/`: Artefactos formales de gestión y documentación de cada fase de Cascada.
- `beta-prototype/`: Prototipo exploratorio ágil (*Walking Skeleton*) y su bitácora técnica (`AGILE_PROTOTYPE.md`), integrado en la estructura del proyecto como registro verificable de hallazgos reales previos a `v1.0.0`.

---

## 7. Entregables Principales (*Deliverables*)

| Fase | Entregable | Ubicación en el Repositorio |
| :--- | :--- | :--- |
| **1. Iniciación** | Brief del proyecto | `docs/project-brief.md` |
| **1. Iniciación** | Project Charter (Cascada) | `docs/project-charter.md` |
| **1. Iniciación** | Esquema de carpetas y ficheros del proyecto | Raíz `cleanlink-chrome-extension/` |
| **2. Análisis** | Especificación de Requisitos de Software (SRS) y catálogo de trackers | `docs/requirements-srs.md` |
| **3. Diseño** | Documento de Arquitectura y Diseño UI del Popup | `docs/architecture.md` |
| **4. Implementación** | Código fuente completo, manifiesto, iconos, locales y configuración | `src/`, `public/`, archivos raíz |
| **5. Verificación** | Plan de Pruebas y suite automatizada (unitaria + integración) | `docs/test-plan.md`, `tests/` |
| **6. Despliegue** | Política de Privacidad, checklist de publicación, README, CHANGELOG y paquete `.zip` | `docs/privacy-policy.md`, `docs/release-checklist.md`, `scripts/package-extension.mjs`, `README.md`, `CHANGELOG.md` |

---

## 8. Cronograma de Alto Nivel e Hitos (*Milestones*)

| Fase | Duración Estimada | Periodo | Hito de Cierre (*Milestone*) |
| :--- | :---: | :---: | :--- |
| **Fase 1: Iniciación** | 0,5 semanas | Semana 1 (días 1–3) | **M1:** Project Charter aprobado y estructura creada |
| **Fase 2: Análisis de Requisitos** | 1,0 semana | Semana 1–2 | **M2:** SRS y catálogo de trackers v1.0 congelados |
| **Fase 3: Diseño** | 1,0 semana | Semana 2–3 | **M3:** Arquitectura y diseño del popup aprobados |
| **Fase 4: Implementación** | 2,0 semanas | Semana 3–5 | **M4:** Código completo y build en verde en CI |
| **Fase 5: Verificación y QA** | 1,0 semana | Semana 5–6 | **M5:** Plan de pruebas superado sin bugs críticos |
| **Fase 6: Despliegue y Cierre** | 0,5 semanas | Semana 6 (días 3–5) | **M6:** Paquete v1.0.0 listo y acta de cierre firmada |
| **Total** | **6 semanas** | — | **Lanzamiento CleanLink v1.0.0** |

---

## 9. Presupuesto y Estimación de Costos

### 9.1 Costos Directos (Infraestructura, Licencias y Publicación)

| Concepto | Costo Estimado (USD) | Notas |
| :--- | :---: | :--- |
| Herramientas de desarrollo (Node.js, TypeScript, Vite, Vitest, ESLint, Git) | $0,00 | Software *open-source* bajo licencias permisivas. |
| Repositorio y CI/CD (GitHub Free / Actions) | $0,00 | Cubierto por plan gratuito. |
| Hosting / Servidores / Base de datos | $0,00 | No aplicable (ejecución 100 % local). |
| Cuenta de Desarrollador en Chrome Web Store *(opcional)* | $5,00 | Pago único de Google si se publica en la tienda oficial. |
| **Subtotal Costos Directos** | **$0,00 – $5,00** | — |

### 9.2 Estimación de Esfuerzo y Costo Referencial de Mano de Obra

> *Nota:* Si el proyecto se ejecuta internamente o como iniciativa personal, esta tabla sirve como referencia de capacidad y valoración del esfuerzo (sin desembolso externo). Tarifa referencial ilustrativa: **$40 USD / hora**.

| Fase | Esfuerzo Estimado (Horas) | Costo Referencial (USD) |
| :--- | :---: | :---: |
| 1. Iniciación | 4 h | $160,00 |
| 2. Análisis de Requisitos (SRS + investigación de trackers) | 10 h | $400,00 |
| 3. Diseño (Arquitectura + UI/UX + iconos) | 10 h | $400,00 |
| 4. Implementación (Core + Servicios + Popup + Build/CI) | 28 h | $1.120,00 |
| 5. Verificación y Pruebas (Unitarias, Integración y QA manual) | 12 h | $480,00 |
| 6. Despliegue, Documentación y Cierre | 6 h | $240,00 |
| **Subtotal Esfuerzo** | **70 h** | **$2.800,00** |
| Reserva de Contingencia (15 %) | 10,5 h | $420,00 |
| **Total Estimado (Esfuerzo + Contingencia + Store)** | **80,5 h** | **$3.225,00** |

---

## 10. Roles, Responsabilidades e Interesados (*Stakeholders*)

> *Nota operativa:* En un equipo reducido o proyecto individual, una misma persona puede desempeñar varios roles manteniendo la separación de responsabilidades en cada compuerta de calidad.

| Rol | Responsabilidades Principales |
| :--- | :--- |
| **Patrocinador (*Sponsor*)** | Aprueba el Project Charter, el alcance, el presupuesto y las solicitudes de cambio; da la aceptación final. |
| **Project Manager (PM)** | Coordina el cronograma en cascada, controla riesgos, gestiona compuertas de fase (*Quality Gates*) y documentación de gestión. |
| **Desarrollador Principal** | Diseña la arquitectura, implementa el motor de limpieza, la integración del portapapeles, el popup, las pruebas unitarias y el empaquetado. |
| **Analista de Calidad (QA)** | Elabora y ejecuta `docs/test-plan.md`, valida casos de borde en Chrome y verifica el cumplimiento de privacidad y políticas de Manifest V3. |
| **Usuario Final (Interesado clave)** | Beneficiario de la extensión; referencia para la validación de usabilidad y claridad del flujo de un clic. |

### Matriz RACI Simplificada por Fase

| Fase | Sponsor | PM | Desarrollador | QA |
| :--- | :---: | :---: | :---: | :---: |
| 1. Iniciación | **A** | **R** | C | I |
| 2. Análisis (SRS) | **A** | **R** | C | C |
| 3. Diseño | **A** | C | **R** | C |
| 4. Implementación | I | **A** | **R** | C |
| 5. Verificación (QA) | I | **A** | C | **R** |
| 6. Despliegue y Cierre | **A** | **R** | R | C |

*(R = Responsable, A = Aprobador/Accountable, C = Consultado, I = Informado)*

---

## 11. Supuestos y Restricciones

### 11.1 Supuestos (*Assumptions*)
- Los usuarios disponen de una versión moderna y soportada de Google Chrome compatible con **Manifest V3**.
- El usuario copia el enlace antes de interactuar con la extensión y otorga la interacción explícita (clic) requerida por el navegador para acceder al portapapeles.
- La mayoría de los enlaces objetivo utilizan parámetros estándar tras `?` conformes a RFC 3986 / WHATWG URL Standard.

### 11.2 Restricciones (*Constraints*)
- **Normativa de Chrome:** Estricto cumplimiento de las políticas del programa de desarrolladores de Chrome Web Store y de la *Content Security Policy* (CSP) de Manifest V3 (sin ejecución remota de código ni `eval`).
- **Privacidad absoluta:** Prohibido incorporar SDKs de analítica, llamadas HTTP externas o permisos no justificados.
- **Alcance congelado:** Bajo metodología Cascada, no se incorporarán nuevas funcionalidades fuera del SRS aprobado sin pasar por control de cambios.
- **Presupuesto acotado:** Dependencia exclusiva de herramientas open-source y cero costos recurrentes de infraestructura.

---

## 12. Riesgos Iniciales y Plan de Mitigación

| ID | Riesgo | Probabilidad | Impacto | Plan de Mitigación |
| :--- | :--- | :---: | :---: | :--- |
| **RSK-01** | **Falsos positivos:** Eliminar un parámetro funcional y romper el enlace (ej. `?v=` en YouTube o `?q=` en buscadores). | Media | Alto | Prohibir el borrado ciego de toda la *query string*; utilizar lista explícita de trackers (`default-trackers.json`) + reglas específicas por dominio (`platform-rules.ts`) respaldadas por una batería extensa de fixtures. |
| **RSK-02** | **Restricciones del navegador al leer/escribir el portapapeles** desde el popup. | Media | Alto | Validar en Fase 3 (Diseño) el comportamiento exacto de `navigator.clipboard` bajo gesto del usuario en Chrome y declarar únicamente los permisos mínimos necesarios en `manifest.json`. |
| **RSK-03** | **Aparición continua de nuevos parámetros de rastreo** en plataformas sociales y publicitarias. | Alta | Medio | Desacoplar el catálogo de reglas en archivos declarativos (`src/core/rules/`) para facilitar actualizaciones rápidas en versiones menores (`v1.0.x`) sin reescribir lógica. |
| **RSK-04** | **Rechazo en revisión de Chrome Web Store** por permisos mal justificados o falta de política de privacidad. | Baja | Medio | Aplicar principio de mínimo privilegio, documentar justificación de cada permiso en `docs/release-checklist.md` y publicar `docs/privacy-policy.md`. |
| **RSK-05** | **Expansión no controlada del alcance (*Scope Creep*)** (agregar opciones extra al menú antes de terminar v1.0). | Media | Medio | Aplicar formalmente la sección 4.2 (*Out-of-Scope*) y el proceso de *Change Request* para posponer mejoras a futuras versiones. |

---

## 13. Criterios de Aceptación y Éxito del Proyecto

El proyecto se considerará exitosamente completado cuando se cumplan **todos** los siguientes criterios:

1. La extensión se carga sin advertencias ni errores en Google Chrome (Manifest V3).
2. Al hacer clic en el icono, se despliega el popup mostrando una única acción clara para limpiar el enlace del portapapeles.
3. Al ejecutar la acción sobre URLs con trackers de marketing y/o identificadores de perfil, el portapapeles queda actualizado con la URL limpia y funcional, mostrando confirmación visual al usuario.
4. Ante entradas no válidas (texto plano, portapapeles vacío, URL sin trackers), la extensión responde de forma controlada, informativa y sin corromper el portapapeles.
5. Todas las pruebas unitarias e integración pasan al 100 % con una cobertura ≥ 90 % en el módulo `src/core/`.
6. La auditoría de red y permisos confirma 0 peticiones externas y cumplimiento total con `docs/privacy-policy.md`.
7. Todos los entregables de las Fases 1 a 6 están completos y aprobados por el Sponsor.

---

## 14. Autorización y Firma del Acta (*Sign-off*)

La aprobación de este documento autoriza formalmente el inicio de la **Fase 2 (Análisis de Requisitos)** y la asignación de recursos conforme al alcance, cronograma y restricciones aquí establecidos.

| Rol | Nombre | Firma | Fecha |
| :--- | :--- | :--- | :--- |
| **Sponsor del Proyecto** | ___________________________ | ___________________ | ____ / ____ / 2026 |
| **Project Manager** | ___________________________ | ___________________ | ____ / ____ / 2026 |
| **Líder Técnico / QA** | ___________________________ | ___________________ | ____ / ____ / 2026 |
