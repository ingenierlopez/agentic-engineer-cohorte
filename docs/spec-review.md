# Revisión de spec: Turnos (PRD e historias)

Fecha: 2026-11-22 · Skill: `referencia/harness/agents/SKILL_Evaluate.md` · Versión evaluada: `docs/prd.md` y `docs/historias/HU-001` a `HU-005` en `main` (PR #3).

Cambios frente a la revisión anterior (nota C sobre el PRD solo): ahora existen las historias con criterios Gherkin, así que T1 y T2 mejoran. La nota no cambia.

## Artefactos encontrados

- `docs/ficha-idea.md`, `docs/prd.md`, `docs/historias/HU-001` a `HU-005` (con Gherkin).
- **No existen:** `specs/`, `docs/adr/`, `AGENTS.md`, `design.md`.

## 1. Olas

| Ola | Nota | Justificación |
|---|---|---|
| MVP Turnos (5 Must, 4 bloques) | **C** | El alcance y la aceptación existen, pero siguen faltando las reglas de negocio (P4) y la arquitectura (D1). |

Los 4 bloques todavía no son unidades con su propia spec, así que se evalúa una sola ola.

## 2. Recomendación

No planificar todavía. Resolver en la **clase 4**: reglas de negocio con identificador (BR-01…), arquitectura mínima con modelo de datos y las restricciones (concurrencia, datos personales, seguridad). Después volver a evaluar. Se espera pasar a B.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/prd.md` §2 y §3 (Laura y Ana) | Validar con 2 o 3 negocios (S1, §7). |
| P2 (*) Alcance | Cumple | `docs/prd.md` §5: 5 Must; cada uno con su historia en `docs/historias/` | Ninguna. |
| P3 (*) Fuera de alcance | Cumple | `docs/prd.md` §6, cada punto con su porqué | Ninguna. |
| P4 (*) Reglas de negocio | **Falta** | Las reglas conocidas están dispersas en las notas de cada historia, sin identificador; descanso, anticipación y asignación quedan como preguntas abiertas (`docs/prd.md` §7) | Reunirlas en BR-01… y decidir las abiertas. Exige decisiones de producto. |
| P5 Criterio de éxito | Cumple | `docs/prd.md` §4: fórmula y definición de intervención manual | Confirmar la línea base (S2). |
| P6 Decisiones pendientes | Cumple | `docs/prd.md` §7, "Preguntas abiertas" | Asignar responsable y fecha. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | Cumple | Sección "Criterios de aceptación" de cada historia, en bloque `gherkin` | Ninguna. |
| T2 (*) Casos de prueba | Parcial | Escenario feliz y de error con datos concretos en las 5 historias (por ejemplo `HU-003`, "Horario ocupado") | Faltan bordes: dos reservas simultáneas del mismo hueco, reserva fuera del horario de atención, anticipación mínima. Dependen de P4, así que se cierran decidiendo las reglas, no con un supuesto: cuenta como Falta para la nota. |
| T3 Runner y comando | Parcial | `CONTEXT.md` línea 26: Vitest y Playwright por defecto, sin comando ni ubicación | Escribir comando y carpeta cuando exista el código. |
| T4 Declaración TDD | N/A | El equipo no la ha declarado | No imponerla. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | **Falta** | Solo el stack por defecto en `CONTEXT.md` | Componentes, modelo de datos (negocio, empleada, servicio, turno) y un ADR. |
| D2 Contratos | Falta | Ninguno | API de disponibilidad, reserva y cancelación. |
| D3 design.md | Falta | No existe; el producto tiene interfaz | `design.md` mínimo para las pantallas de los 5 Must. |
| D4 Restricciones | Falta | Solo preguntas abiertas en `docs/prd.md` §7 y la nota de `HU-002` | Declarar seguridad del acceso de Laura y del enlace de cancelación, datos personales, concurrencia y zona horaria. |

## 4. Coherencia entre artefactos

- Los escenarios Gherkin traen mensajes de error y nombres de prueba que no vienen del PRD: "Indica la duración del servicio" (`HU-001`), "Este turno ya estaba cancelado" (`HU-004`) y "No hay turnos para este día" (`HU-005`). El de "Ese horario ya está ocupado" viene de la guía de la clase 3. Son supuestos **pendientes de aprobación**.
- "Cancelar un turno ya cancelado" (`HU-004`) es un borde que el PRD no define.
- `HU-003` junta ver horarios y reservar. No cumple Pequeña ni Verificable (INVEST) hasta que se defina "horario libre".
- La métrica (`docs/prd.md` §4) cuenta como intervención que Laura cree una cita, pero crearla a mano es un Should (§5, fila 7): esas citas quedan fuera del sistema.
- `CLAUDE.md` declara `specs/` y `docs/adr/` como fuentes de verdad; no existen todavía.
- `CONTEXT.md`, tabla "Estado actual": sigue con marcadores (producto, fecha) y la clase en curso desactualizada.
- Dependencias a verificar: ninguna externa; los recordatorios quedaron fuera.

## 5. Los tres vacíos más graves

1. **Reglas de negocio sin cerrar (P4, y los bordes de T2).** Sin "horario libre" ni regla de concurrencia, el núcleo (evitar cruces) no es implementable ni verificable.
2. **Sin arquitectura ni modelo de datos (D1, D2).** No hay dónde apoyar las tareas del agente.
3. **Sin restricciones (D4).** Seguridad del acceso de Laura y del enlace de cancelación, y datos personales de los clientes.

## 6. Supuestos propuestos

Ninguno para los críticos: cerrarlos exige decisiones de producto y diseño.

Pendientes de aprobación:
- Los mensajes de error y el borde "cancelar un turno ya cancelado" de las historias (ver sección 4).
- T3: asumir Vitest como runner, a confirmar en la spec.
