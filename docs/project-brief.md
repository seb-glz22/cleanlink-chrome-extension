# Project Brief — CleanLink (Extensión para Google Chrome)

**Versión:** 1.0  
**Fecha:** 26 de diciembre de 2026  
**Estado:** Borrador inicial (Fase de Iniciación)  
**Documento relacionado:** [Project Charter](./project-charter.md)

---

## 1. Resumen Ejecutivo

**CleanLink** es una extensión ligera y enfocada en la privacidad para **Google Chrome** (Manifest V3). Al hacer clic en su icono en la barra del navegador, despliega un menú minimalista con una única acción en su primera versión: analizar el enlace copiado en el portapapeles, eliminar automáticamente los parámetros de rastreo (*trackers*) y sobrescribir el portapapeles con la URL limpia, lista para pegar y compartir.

## 2. Problema

Al copiar enlaces desde redes sociales, boletines de correo, tiendas en línea o plataformas de contenido, las URLs suelen incorporar múltiples parámetros de consulta después del signo de interrogación (`?`), por ejemplo:

- **Trackers de campañas de marketing y analítica:** `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, `yclid`.
- **Identificadores de perfil o de compartición (*share IDs*):** `igsh` (Instagram), `si` (YouTube / Spotify), `s` y `t` (X/Twitter), `ref_src`, `trk` y `lipi` (LinkedIn), `share_id`, entre otros.

Estos parámetros alargan innecesariamente los enlaces, degradan su legibilidad y exponen información sobre quién comparte el contenido, desde qué plataforma y bajo qué campaña publicitaria. Limpiarlos manualmente es lento y propenso a errores (especialmente cuando conviven con parámetros funcionales indispensables, como `?v=...` en YouTube).

## 3. Solución Propuesta (v1.0)

Ofrecer una experiencia de **un solo clic** directamente desde Google Chrome:

1. El usuario copia cualquier enlace como de costumbre.
2. Hace clic en el icono de **CleanLink** en la barra de herramientas de Chrome.
3. Se despliega un menú (*popup*) limpio con una única opción/botón: **«Limpiar enlace copiado»**.
4. Al pulsarlo, la extensión lee el portapapeles de forma **100 % local**, valida que se trate de una URL válida, elimina únicamente los parámetros de rastreo conocidos (preservando parámetros funcionales) y escribe de nuevo la URL saneada en el portapapeles.
5. El menú muestra una confirmación visual clara con el resultado (enlace limpiado, sin trackers detectados o aviso si el portapapeles no contiene un enlace válido).

## 4. Público Objetivo

- Usuarios cotidianos de Google Chrome preocupados por su privacidad digital.
- Profesionales, creadores de contenido, equipos de comunicación y desarrolladores que comparten enlaces con frecuencia y desean URLs limpias, cortas y libres de rastreo.

## 5. Propuesta de Valor y Principios de Diseño

| Principio | Compromiso |
| :--- | :--- |
| **Privacidad por diseño** | Procesamiento 100 % local en el navegador. Cero servidores externos, cero telemetría, cero historial persistente. |
| **Mínimo privilegio** | Solo se solicitan los permisos estrictamente indispensables de Manifest V3. |
| **Simplicidad extrema** | Interfaz focalizada en una única tarea sin fricción ni configuraciones complejas en v1.0. |
| **Limpieza segura** | Eliminación basada en catálogo de trackers y reglas por plataforma para no romper enlaces funcionales. |
| **Arquitectura mantenible** | Separación estricta entre lógica de dominio (`src/core`), adaptadores del navegador (`src/services`) e interfaz (`src/popup`). |

## 6. Resumen de Alcance v1.0

- **Incluido:** Popup de un botón, lectura/escritura del portapapeles bajo acción del usuario, motor local de eliminación de trackers (marketing + identificadores de compartición), retroalimentación visual, pruebas automatizadas y empaquetado listo para Chrome.
- **Excluido (posibles versiones futuras):** Limpieza automática en segundo plano, resolución de acortadores (`bit.ly`, `t.co`), reglas editables por el usuario, historial de enlaces, menú contextual y soporte para otros navegadores.

> Para el detalle formal de objetivos, metodología Cascada, tecnologías, cronograma, costos, roles y gestión de riesgos, consultar el [Project Charter](./project-charter.md).
