# Revisión de spec: Turnos

Fecha: 2026-11-22 · Skill: `referencia/harness/agents/SKILL_Evaluate.md`

## Artefactos encontrados

- `docs/ficha-idea.md` (6 secciones).
- **No existen:** `docs/prd.md`, `specs/`, `docs/adr/`, `AGENTS.md`, `design.md`.

La única fuente evaluable es la ficha de idea. Lo que falta se registra como vacío; no se reconstruye.

## 1. Olas

| Ola | Nota | Justificación |
|---|---|---|
| MVP Turnos (reserva por enlace + agenda del día) | **D** | Hay problema, usuario y métrica, pero no hay PRD, reglas de negocio ni requisitos verificables. |

Solo hay una ola: todavía no existen unidades de trabajo separadas.

## 2. Recomendación

No planificar. Volver a la definición: **clase 3 (PRD)** y **clase 4 (spec y arquitectura)**. Cuando exista el PRD con reglas y criterios de aceptación, volver a evaluar. Se espera pasar a C o B.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/ficha-idea.md` §1 y §2 | Validar el supuesto con 2 o 3 negocios (ya anotado en §2). |
| P2 (*) Alcance | **Falta** | §4: solo dos frases ("reservar desde un enlace", "ver agenda del día") | Listar capacidades concretas en el PRD: servicios y duración, horarios por empleado, reserva, cancelación, vista diaria. Exige decisiones de producto. |
| P3 (*) Fuera de alcance | Cumple | §6: pagos, CRM, facturación, marketing, inventario | Aclarar si recordatorios y cancelaciones entran (§3 menciona "citas olvidadas" como dolor, pero no como capacidad). |
| P4 (*) Reglas de negocio | **Falta** | No hay reglas en ningún archivo | Definir reglas identificables: qué es "horario libre", duración, descanso entre citas, anticipación mínima, quién puede cancelar. |
| P5 Criterio de éxito | Parcial | §5: 80 %, 60 días, 5 negocios, línea base | Definir qué cuenta como "sin intervención manual" y cómo se mide. |
| P6 Decisiones pendientes | Parcial | Hay supuestos sueltos en §2 y §3, sin lista de preguntas abiertas | Reunirlos en una sección "Preguntas abiertas" del PRD. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | **Falta** | No hay requisitos con resultado observable | Un criterio por capacidad (dado / cuando / entonces). |
| T2 (*) Casos de prueba | **Falta** | Ninguno | Incluir al menos: cruce de horarios, dos clientes al mismo hueco, horario fuera de atención. |
| T3 Runner y comando | Parcial | `CONTEXT.md` línea 26 nombra Vitest y Playwright por defecto; no hay comando ni ubicación | Escribir el comando y la carpeta cuando exista el código. |
| T4 Declaración TDD | N/A | El equipo no ha declarado TDD | No imponerlo. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | **Falta** | Ninguna (solo stack por defecto en `CONTEXT.md`) | Spec de clase 4: componentes, modelo de datos (negocio, empleado, servicio, cita) y ADR. |
| D2 Contratos | Falta | Ninguno | Definir la API de disponibilidad y de reserva. |
| D3 design.md | Falta | No existe; el producto tiene interfaz (enlace de reserva y agenda) | Crear un `design.md` mínimo. |
| D4 Restricciones | Falta | No hay nada sobre datos personales (nombre y teléfono del cliente), concurrencia ni zona horaria | Declararlas en el PRD. |

## 4. Coherencia entre artefactos

- `CLAUDE.md` declara como fuentes de verdad `docs/prd.md`, `specs/` y `docs/adr/`. Ninguna existe todavía.
- `CONTEXT.md` (tabla "Estado actual") está desactualizado: producto y fecha siguen como marcadores, y el siguiente paso dice "Completar la ficha de la idea", que ya existe.
- `turnos-ensayo/` (sin versionar) parece una copia del repositorio de la cohorte, con su propio `.git`. Verificar si es intencional.
- Dependencias a verificar: la ficha no da por hecho ningún servicio externo. Si se piensa notificar por WhatsApp, eso no está dicho y habría que verificar el proveedor y sus condiciones.

## 5. Los tres vacíos más graves

1. **No hay reglas de negocio (P4).** Sin la definición de "horario libre" no se puede implementar el núcleo del producto: evitar cruces.
2. **No hay requisitos verificables ni casos de prueba (T1, T2).** El agente no tendría cómo saber cuándo terminó.
3. **No hay arquitectura ni modelo de datos (D1, D4).** Falta decidir cómo se garantiza que dos reservas no ocupen el mismo hueco y cómo se tratan los datos de los clientes.

## 6. Supuestos propuestos

Ninguno aplicable: no hay parciales críticos que se puedan cerrar con un supuesto. P2 y P4 exigen decisiones de producto.

Para P5 (no crítico), se propone el supuesto de que "sin intervención manual" significa que el dueño no escribe ni edita nada en la reserva. **Pendiente de aprobación.**
