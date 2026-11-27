# Revisión de spec: Turnos (PRD, historias y spec de HU-003)

Fecha: 2026-11-26 · Skill: `referencia/harness/agents/SKILL_Evaluate.md` · Versión evaluada: rama `clase-04-spec-arquitectura` (commit `71216dc`).

Cambios frente a la revisión anterior (22 nov, nota C): el PRD ya tiene reglas con identificador (BR-01 a BR-12, `docs/prd.md` §5) y existe la spec viva de HU-003 con 13 escenarios. P4 pasa a Cumple para el bloque 2. La nota sigue en C para todos los bloques porque falta la arquitectura (D1, crítico).

## Artefactos encontrados

- `docs/ficha-idea.md`, `docs/prd.md`, `docs/historias/HU-001` a `HU-005`, `specs/HU-003/spec.md`.
- **No existen:** `docs/adr/`, `docs/arquitectura.md`, `docs/dominio.md`, `design.md`, `AGENTS.md`, `package.json`.

## 1. Olas

Una ola por bloque de construcción (`docs/prd.md` §5): ahora están en estados distintos.

| Ola | Historias | Nota | Justificación |
|---|---|---|---|
| Bloque 1 · Configuración y acceso | HU-001, HU-002 | **C** | Faltan decisiones de producto: horario por día de la semana, alta de Laura y recuperación de la clave, clave incorrecta. Y falta D1. |
| Bloque 2 · Reservar | HU-003 | **C** | Producto y TDD están listos (spec con 13 escenarios y 5 errores con mensaje). Solo falta D1. Con la arquitectura mínima pasa a **B**. |
| Bloque 3 · Cancelar | HU-004 | **C** | Falta decidir hasta cuándo se puede cancelar y qué pasa con un enlace inválido. Y falta D1. |
| Bloque 4 · Agenda del día | HU-005 | **C** | Falta decidir qué datos muestra cada turno. Y falta D1. |

## 2. Recomendación

- **El PRD en sí está casi afinado.** P1 a P6 cumplen para el bloque 2. Quedan 6 decisiones de producto (sección 5) que afectan sobre todo a los bloques 1, 3 y 4, y una de ellas (horario por día) también al bloque 2.
- **Ninguna ola puede llegar a B solo afinando el PRD.** D1 (arquitectura) es crítico y es trabajo de la clase 4 (pasos 2 a 4: dominio, C4 y ADR).
- Orden sugerido: cerrar las 6 decisiones → aceptar los supuestos de la sección 6 → hacer dominio, arquitectura y ADR → volver a evaluar. El bloque 2 debería quedar en **B** y ser el primero en planificarse.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/prd.md` §2 y §3 (Laura y Ana) | Validar con 2 o 3 negocios (S1). |
| P2 (*) Alcance | Cumple | `docs/prd.md` §5: 5 Must, cada uno con su historia | Ninguna. |
| P3 (*) Fuera de alcance | Cumple | `docs/prd.md` §6 con su porqué; `specs/HU-003/spec.md` §5 | Ninguna. |
| P4 (*) Reglas de negocio | Bloque 2: **Cumple**. Bloques 1, 3 y 4: **Falta** | `docs/prd.md` §5 líneas 74–85 (BR-01 a BR-12), sin contradicciones; `specs/HU-003/spec.md` §3 (R1 a R13) | Bloque 1: horario por día, alta y recuperación de clave, límite de 3 empleadas, editar o borrar servicios con turnos. Bloque 3: plazo para cancelar, enlace inválido. Bloque 4: datos visibles del turno. Exigen decisiones de producto. |
| P5 Criterio de éxito | Cumple | `docs/prd.md` §4 | Confirmar la línea base (S2). |
| P6 Decisiones pendientes | Cumple | `docs/prd.md` §7 "Preguntas abiertas" (métrica vs. Should) | Asignar responsable y fecha. Agregar ahí las decisiones de la sección 5 de este informe. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | Cumple | Gherkin en las 5 historias; `specs/HU-003/spec.md` §2 | Ninguna. |
| T2 (*) Casos de prueba | Bloque 2: **Cumple**. Bloques 1, 3 y 4: **Parcial** | HU-003: 13 escenarios con concurrencia, pasado, fuera de horario, teléfono y desempates. HU-001, HU-002 y HU-004: 2 escenarios cada una; HU-005: 3 | Bloque 2: borde de las 18:00 exactas y nombre vacío (ver supuestos). Resto: clave incorrecta (HU-002), cuarta empleada (HU-001), enlace inválido (HU-004). Dependen de P4. |
| T3 Runner y comando | Parcial | `CONTEXT.md` línea 26 (Vitest por defecto); `docs/clases/clase-05-taller-agentico/README.md` línea 115 | Escribir `npm test` y la carpeta de pruebas cuando exista el esqueleto (clase 4, paso 5). |
| T4 Declaración TDD | Parcial | La guía de la clase 5 (línea 1 y 33) declara TDD y "los Gherkin son los tests"; no está en `CLAUDE.md` | Agregar la declaración a `CLAUDE.md` en la clase 5. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | **Falta** | Solo el stack por defecto en `CONTEXT.md` línea 26; no existen `docs/arquitectura.md` ni `docs/dominio.md` | Clase 4, pasos 2 y 3: componentes, modelo de datos (Negocio, Empleada, Servicio, Turno, Agenda) y dónde vive la regla de no solaparse. |
| D2 Contratos | Parcial | `specs/HU-003/spec.md` §4: entradas, salidas y errores conceptuales | Rutas y formato en `docs/arquitectura.md`. |
| D3 design.md | Falta | No existe; el producto tiene interfaz | `design.md` mínimo. Clave por BR-10: elegir entre cientos de minutos libres puede chocar con "reservar en menos de un minuto" (`docs/prd.md` §3, Ana). |
| D4 Restricciones | Parcial | BR-04, BR-05, BR-06, BR-08 y R3 (`docs/prd.md` §5 y §7) | Falta: cómo se guarda la clave (no en texto plano), duración de la sesión, rendimiento esperado (20–40 citas por semana) y despliegue. Va en el ADR. |

## 4. Coherencia entre artefactos

- **Ruta de la spec:** las guías de las clases 4 y 5 esperan `specs/HU-001/spec.md` "Reservar un turno"; en este repo esa historia es HU-003 y su spec está en `specs/HU-003/`. Ajustar los comandos de la clase 5.
- **HU-001 vs. BR-07:** el escenario "Configurar horario…" dice "solo muestra horarios entre las 09:00 y las 18:00"; con BR-07 un turno puede terminar después de las 18:00. Se entiende como horario de **inicio**; conviene decirlo en el escenario.
- **Horario de atención:** el PRD y las historias hablan de "09:00 a 18:00" sin distinguir días. BR-09 habla de "semana lunes a domingo", lo que sugiere que hay días distintos, pero ninguna regla dice qué días abre el negocio.
- **HU-003 demasiado grande:** 13 escenarios. No cumple "Pequeña" de INVEST. Se puede partir en "ver horarios libres" y "reservar", o construir la asignación (BR-09) como tarea aparte.
- **Métrica vs. Should:** ya anotada en `docs/prd.md` §7.
- **Estado del proceso desactualizado:** `CONTEXT.md` "Estado actual" sigue en la clase 2 con marcadores; la bitácora no tiene la clase 4.
- `CLAUDE.md` declara `docs/adr/` como fuente de verdad y todavía no existe.
- **Dependencias a verificar:** Ley 1581 (habeas data), riesgo R3: verificar con una fuente legal antes del piloto.

## 5. Los tres vacíos más graves

1. **Sin arquitectura ni modelo de datos (D1).** Bloquea a todas las olas. Es la clase 4.
2. **Decisiones de producto de los bloques 1, 3 y 4 (P4).** Las 6 que siguen:
   1. ¿El horario de atención es igual todos los días o cambia por día? ¿Hay días cerrados?
   2. ¿Cada empleada tiene su propio horario o todas usan el del negocio?
   3. ¿Cómo se crea el negocio y la clave de Laura la primera vez? ¿Puede recuperarla si la olvida? ¿Qué mensaje ve si se equivoca?
   4. ¿Hasta cuándo puede Ana cancelar? ¿Puede cancelar un turno que ya pasó? ¿Qué ve si el enlace no existe?
   5. ¿Qué pasa si Laura borra un servicio o una empleada que tiene turnos futuros? ¿Qué ve si intenta agregar una cuarta empleada?
   6. ¿Qué datos ve Laura de cada turno en la agenda (hora, servicio, empleada, nombre, teléfono)?
3. **Restricciones de seguridad (D4).** Cómo se guarda la clave y cuánto dura la sesión de Laura.

## 6. Supuestos propuestos

Pendientes de aprobación:

- **18:00 exactas:** con horario de 09:00 a 18:00, el último inicio válido es 17:59; a las 18:00 se responde "Fuera del horario de atención".
- **Nombre vacío:** se rechaza con "Datos inválidos" (ya está en BR-11; falta su escenario).
- **Enlace de la reserva:** se le muestra a Ana en pantalla al confirmar (no hay SMS ni correo en el MVP).
- **Agenda:** si dos turnos empiezan a la misma hora, se ordenan por el orden en que Laura agregó a las empleadas.
- **T3:** runner Vitest con `npm test`, a confirmar en la clase 5.
