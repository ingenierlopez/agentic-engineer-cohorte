# Revisión de spec: Turnos (PRD, historias y spec de HU-003)

Fecha: 2026-11-26 · Skill: `referencia/harness/agents/SKILL_Evaluate.md` · Versión evaluada: rama `clase-04-spec-arquitectura` (commit `010b2c9`).

Cambios frente a la revisión anterior (`5b49dd5`, mismo día): se cerraron las 6 decisiones de producto (BR-13 a BR-20, administrador de Turnos, riesgo R4) y cada historia ganó escenarios de error. **P4 y T2 pasan a Cumple en los 4 bloques** (el bloque 1 con un supuesto). La nota sigue en C solo porque falta la arquitectura (D1, crítico).

## Artefactos encontrados

- `docs/ficha-idea.md`, `docs/prd.md` (BR-01 a BR-20), `docs/historias/HU-001` a `HU-005` (33 escenarios en total), `specs/HU-003/spec.md`.
- **No existen:** `docs/adr/`, `docs/arquitectura.md`, `docs/dominio.md`, `design.md`, `AGENTS.md`, `package.json`.

## 1. Olas

| Ola | Historias | Nota | Justificación |
|---|---|---|---|
| Bloque 1 · Configuración y acceso | HU-001, HU-002 | **C** | Producto y TDD listos con un supuesto (cambio de horario con turnos futuros). Falta D1. |
| Bloque 2 · Reservar | HU-003 | **C** | Producto, TDD y spec viva listos. Falta D1. |
| Bloque 3 · Cancelar | HU-004 | **C** | Producto y TDD listos. Falta D1. |
| Bloque 4 · Agenda del día | HU-005 | **C** | Producto y TDD listos. Falta D1. |

## 2. Recomendación

- **El PRD está afinado.** Los criterios de producto (P1 a P6) y de TDD críticos (T1, T2) cumplen en los 4 bloques. No quedan decisiones de producto que bloqueen; solo un supuesto por aprobar (sección 6).
- **El único crítico que falta es D1**, y es justamente el trabajo de la clase 4: dominio (paso 2), C4 (paso 3) y ADR (paso 4). Con eso, los 4 bloques deberían pasar a **B**.
- Planificar primero el **bloque 2** (HU-003): es el núcleo y ya tiene su spec viva.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/prd.md` §2 y §3 (Laura, Ana y el administrador de Turnos) | Validar con 2 o 3 negocios (S1). |
| P2 (*) Alcance | Cumple | `docs/prd.md` §5: 5 Must, cada uno con su historia | Ninguna. |
| P3 (*) Fuera de alcance | Cumple | `docs/prd.md` §6; BR-13, BR-14 y BR-15 dicen qué queda en el Should; `specs/HU-003/spec.md` §5 | Ninguna. |
| P4 (*) Reglas de negocio | Bloques 2, 3 y 4: **Cumple**. Bloque 1: **Parcial** | `docs/prd.md` §5, tabla "Reglas de negocio" (BR-01 a BR-20), sin contradicciones; `specs/HU-003/spec.md` §3 | Bloque 1: qué pasa con los turnos futuros si Laura cambia el horario de atención. Se cierra con un supuesto análogo a BR-18 (sección 6). |
| P5 Criterio de éxito | Cumple | `docs/prd.md` §4 | Confirmar la línea base (S2). |
| P6 Decisiones pendientes | Cumple | `docs/prd.md` §7 "Preguntas abiertas" (métrica vs. Should) | Asignar responsable y fecha. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | Cumple | Gherkin en las 5 historias; `specs/HU-003/spec.md` §2 idéntico a la historia | Ninguna. |
| T2 (*) Casos de prueba | Cumple | Feliz, error y bordes con datos concretos: HU-001 (6, incluye reasignación y "(sin reasignar)"), HU-002 (3, clave incorrecta), HU-003 (16, incluye concurrencia, 17:45/17:46 y día cerrado), HU-004 (4, turno empezado y enlace inexistente), HU-005 (4, misma hora) | Bordes menores en la sección 6 (duración 0, cambio de horario). |
| T3 Runner y comando | Parcial | `CONTEXT.md` línea 26 (Vitest); `docs/clases/clase-05-taller-agentico/README.md` línea 115 | Escribir `npm test` y la carpeta de pruebas cuando exista el esqueleto (clase 4, paso 5). |
| T4 Declaración TDD | Parcial | Guía de la clase 5, líneas 1 y 33 ("los Gherkin son los tests"); no está en `CLAUDE.md` | Agregarla a `CLAUDE.md` en la clase 5. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | **Falta** | Solo el stack por defecto en `CONTEXT.md` línea 26; no existen `docs/arquitectura.md` ni `docs/dominio.md` | Clase 4, pasos 2 a 4: componentes, modelo de datos (Negocio, Horario por día, Empleada, Servicio, Turno) y dónde viven las reglas de solapamiento (BR-03) y reasignación (BR-17). |
| D2 Contratos | Parcial | `specs/HU-003/spec.md` §4 (conceptual) | Rutas y formato en `docs/arquitectura.md`. |
| D3 design.md | Falta | No existe; el producto tiene interfaz | `design.md` mínimo. Ojo con BR-10: elegir entre cientos de minutos libres puede chocar con "reservar en menos de un minuto" (`docs/prd.md` §3, Ana). |
| D4 Restricciones | Parcial | BR-04, BR-05, BR-06, BR-08, BR-15, R3 y R4 | Falta: cómo se guarda la clave (nunca en texto plano), duración de la sesión, rendimiento esperado y despliegue. Va en el ADR. |

## 4. Coherencia entre artefactos

- **Colisión de nombres:** el PRD usa R1 a R4 para **riesgos** (§7) y la spec usa R1 a R16 para **reglas** (`specs/HU-003/spec.md` §3). Un agente puede confundirlos. Corrección: renombrar las reglas de la spec a `HU003-R1…` o enlazar directo a los BR.
- **Ruta de la spec:** las guías de las clases 4 y 5 esperan `specs/HU-001/spec.md` "Reservar un turno"; aquí es `specs/HU-003/`. Ajustar los comandos de la clase 5.
- **HU-003 demasiado grande:** 16 escenarios. No cumple "Pequeña" (INVEST). Sugerencia para el plan: tareas separadas para disponibilidad (BR-07, BR-10, BR-13), asignación (BR-09) y validación (BR-11, BR-12).
- **PRD §3 dice "1 a 3 empleadas"** y BR-17 dice "sin límite": no se contradicen (uno describe el piloto, otro el sistema) y HU-001 ya lo aclara.
- **Estado del proceso desactualizado:** `CONTEXT.md` "Estado actual" sigue en la clase 2; la bitácora no tiene la clase 4.
- `CLAUDE.md` declara `docs/adr/` como fuente de verdad y todavía no existe.
- **Dependencias a verificar:** Ley 1581 (habeas data), riesgo R3: verificar con una fuente legal antes del piloto.

## 5. Los tres vacíos más graves

1. **Sin arquitectura ni modelo de datos (D1).** Único crítico que falta; bloquea las 4 olas. Es la clase 4.
2. **Restricciones de seguridad (D4).** Cómo se guarda la clave de Laura y cuánto dura su sesión. Va en el ADR.
3. **Sin `design.md` (D3).** BR-10 (minuto a minuto) necesita una decisión de interfaz para que reservar siga tomando menos de un minuto.

## 6. Supuestos propuestos

Pendientes de aprobación:

- **Cambio de horario con turnos futuros (bloque 1):** si Laura cambia el horario de atención, los turnos existentes se mantienen aunque queden fuera; el nuevo horario aplica a las reservas nuevas. Es el mismo criterio que BR-18.
- **Duración inválida:** una duración de 0 minutos o menos se rechaza con "Indica la duración del servicio".
- **Reservas por cliente:** no hay límite de turnos por teléfono.
- **Agenda:** Laura puede moverse al día anterior y al siguiente; por defecto abre el día de hoy.
- **T3:** runner Vitest con `npm test`, a confirmar en la clase 5.
