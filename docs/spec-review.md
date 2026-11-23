# Revisión de spec: Turnos (PRD)

Fecha: 2026-11-22 · Skill: `referencia/harness/agents/SKILL_Evaluate.md` · Versión evaluada: `docs/prd.md` en el commit `e8b9eb3`.

La revisión anterior evaluaba solo la ficha de idea (nota D). Quedó en el historial de git.

## Artefactos encontrados

- `docs/ficha-idea.md` y `docs/prd.md`.
- **No existen:** `specs/`, `docs/adr/`, `AGENTS.md`, `design.md`.

## 1. Olas

| Ola | Nota | Justificación |
|---|---|---|
| MVP Turnos (5 Must, 4 bloques) | **C** | El alcance es concreto y tiene fuera de alcance explícito, pero faltan críticos: reglas de negocio, aceptación observable, casos de prueba y arquitectura. |

Es C y no D porque las capacidades de `docs/prd.md` §5 son concretas y de ellas se pueden derivar criterios de aceptación. Los 4 bloques de construcción todavía no son unidades de trabajo con su propia spec, así que se evalúa una sola ola.

## 2. Recomendación

No planificar todavía. Resolver los vacíos críticos en la **clase 4 (spec y arquitectura)**: reglas de negocio, criterios de aceptación con casos de prueba y arquitectura mínima. Después volver a evaluar. Con eso se espera llegar a B o A.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/prd.md` §2 y §3 (Laura y Ana, con objetivo y dolor) | Validar con 2 o 3 negocios (S1, §7). |
| P2 (*) Alcance | Cumple | §5: 5 Must como capacidades concretas, con bloques de construcción | Ninguna. |
| P3 (*) Fuera de alcance | Cumple | §6: cada punto con su porqué | Ninguna. |
| P4 (*) Reglas de negocio | **Falta** | Solo aparecen como preguntas abiertas en §7 (horario libre, enlace de cancelación, datos personales, reservas simultáneas) | Definir reglas identificables (BR-01…): descanso entre citas, anticipación mínima, asignación de la primera empleada libre, cancelación. Exige decisiones de producto. |
| P5 Criterio de éxito | Cumple | §4: 80 %, 60 días, 5 negocios, fórmula y definición de intervención manual | La línea base es un supuesto (S2); confirmarla con el registro de 2 semanas. |
| P6 Decisiones pendientes | Cumple | §7, "Preguntas abiertas" | Asignar responsable y fecha a cada una. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | **Falta** | Ningún requisito de §5 trae un resultado observable | Un criterio por Must (dado, cuando, entonces). |
| T2 (*) Casos de prueba | **Falta** | No hay entradas ni resultados esperados | Incluir al menos: cruce de horarios, dos clientes al mismo hueco, reserva fuera del horario de atención, cancelar una cita ya cancelada. |
| T3 Runner y comando | Parcial | `CONTEXT.md` línea 26: Vitest y Playwright por defecto, sin comando ni ubicación | Escribir comando y carpeta cuando exista el código. |
| T4 Declaración TDD | N/A | El equipo no la ha declarado | No imponerla. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | **Falta** | Solo el stack por defecto en `CONTEXT.md` | Componentes y modelo de datos (negocio, empleada, servicio, cita) y un ADR. |
| D2 Contratos | Falta | Ninguno | API de disponibilidad, reserva y cancelación. |
| D3 design.md | Falta | No existe; el producto tiene interfaz (enlace de reserva y agenda) | `design.md` mínimo para las pantallas de los 5 Must. |
| D4 Restricciones | Falta | Solo aparecen como preguntas abiertas en §7 (datos personales) | Declarar seguridad del acceso de Laura y del enlace de cancelación, datos personales, concurrencia y zona horaria. |

## 4. Coherencia entre artefactos

- `CLAUDE.md` declara como fuentes de verdad `specs/` y `docs/adr/`, que no existen todavía.
- `CONTEXT.md` (tabla "Estado actual") sigue desactualizado: producto y fecha como marcadores, y el siguiente paso apunta a la ficha, que ya existe.
- Dependencias a verificar: ninguna externa, porque los recordatorios quedaron fuera. Si vuelven, verificar el proveedor de mensajes.
- La métrica cuenta como intervención que Laura cree una cita (§4), pero crearlas a mano es un Should (§5, fila 7). Mientras no exista, las citas por teléfono o presencial quedan fuera del sistema y la línea base no se registra en la herramienta.
- `docs/presentaciones/clase-02-teoria.pptx` aparece modificado en el árbol de trabajo. No forma parte de esta revisión.

## 5. Los tres vacíos más graves

1. **Sin reglas de negocio de disponibilidad (P4).** Sin definir qué es un "horario libre" no se puede implementar el núcleo del producto.
2. **Sin criterios de aceptación ni casos de prueba (T1, T2).** El agente no sabría cuándo terminó cada Must.
3. **Sin arquitectura ni restricciones (D1, D4).** Falta decidir cómo se evita que dos reservas ocupen el mismo hueco y cómo se protegen el acceso de Laura y el enlace de cancelación.

## 6. Supuestos propuestos

Ninguno para los críticos: cerrarlos exige decisiones de producto y diseño, así que cuentan como **Falta**.

Para T3 (no crítico): asumir Vitest como runner. **Pendiente de aprobación.** Confirmar el comando en la spec.
