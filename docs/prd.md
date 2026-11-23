# PRD: Turnos

Fuente: `docs/ficha-idea.md` y las respuestas del autor en la clase 3.

## 1. Visión

Turnos evita que se crucen las citas que hoy se agendan por WhatsApp: el cliente reserva un horario libre desde un enlace y la dueña ve su agenda del día.

## 2. Problema

Los negocios pequeños agendan citas por WhatsApp, cuaderno o planilla y se les cruzan los horarios. Además:

- Responden las reservas a mano, en horario de atención.
- Olvidan citas.
- No tienen una vista clara del día.

Hoy prácticamente el 100 % de las citas se agendan a mano por WhatsApp.

## 3. Usuarios

### Laura, dueña de la peluquería (o consultorio)

Negocio con 1 a 3 empleadas y entre 20 y 40 citas por semana.

- **Objetivo:** dejar de agendar a mano y ver su día de un vistazo.
- **Dolor:** cruces de horarios, citas olvidadas, tener que responder cada reserva, no tener una vista clara del día.

### Ana, clienta frecuente

32 años. Agenda desde el celular, casi siempre de noche o en pausas del trabajo.

- **Objetivo:** reservar un corte en menos de un minuto, a la hora que le sirve, sin esperar respuesta.
- **Dolor:** escribe por WhatsApp y le responden horas después. A veces el horario que le confirmaron ya estaba ocupado.

## 4. Métricas de éxito

**Principal:** 80 % de las citas reservadas sin intervención manual de Laura.

- **Plazo:** 60 días. **Muestra:** 5 negocios piloto.
- **Intervención manual:** cualquier acción de Laura para que una cita exista o cambie: crearla ella, confirmarla, moverla, o responder por WhatsApp o teléfono para agendarla.
- **No cuenta como intervención:** que el cliente reserve o cancele solo con el enlace, ni que Laura mire su agenda.
- **Cálculo:** citas del período sin intervención manual ÷ total de citas del período.
- **Línea base:** ~0 % (supuesto, ver sección 7).

## 5. Alcance del MVP

Un enlace de reserva por negocio. El MVP son solo los **5 Must**: cubren el flujo de punta a punta y se construyen en 4 bloques con un agente.

| # | Funcionalidad | MoSCoW | Bloque |
|---|---|---|---|
| 1 | Configurar el negocio (lo hace Laura): horario de atención, servicios con su duración y empleadas | Must | 1 |
| 2 | Acceso de Laura: un acceso simple que protege su agenda y su configuración | Must | 1 |
| 3 | Ver horarios libres según servicio y empleada, y reservar con nombre y teléfono, sin crear cuenta. Si el cliente no elige empleada, se asigna la primera libre | Must | 2 |
| 4 | Cancelar el turno desde el enlace de la reserva | Must | 3 |
| 5 | Ver la agenda del día (Laura): completa, de todas las empleadas | Must | 4 |
| 6 | Bloquear horarios o días (vacaciones, feriados, pausas) | Should | |
| 7 | Laura crea una cita a mano (cliente por teléfono o presencial) | Should | |
| 8 | Laura cancela una cita desde la agenda | Should | |
| 9 | Aviso a Laura cuando entra una reserva nueva | Could | |
| 10 | Reporte del % de citas sin intervención manual | Could | |
| 11 | Recordatorios por WhatsApp o SMS | Won't | |
| 12 | Reprogramar una cita | Won't | |
| 13 | Cuentas y login (empleadas y clientes) | Won't | |
| 14 | Varias sedes | Won't | |

Los bloques son el orden de construcción: configuración y acceso → reservar → cancelar → agenda del día.

## 6. Fuera del MVP

Cada punto con su porqué:

- **Recordatorios por WhatsApp o SMS:** dependen de un proveedor de mensajes aún sin elegir y no hacen falta para el flujo reservar → agenda.
- **Reprogramar:** por ahora se cancela y se reserva de nuevo.
- **Cuentas y login de empleadas y clientes:** solo Laura ve la agenda, y reservar sin cuenta es lo que permite a Ana hacerlo en menos de un minuto.
- **Varias sedes:** el piloto son negocios de 1 a 3 empleadas en una sola sede.
- **Pagos, CRM, facturación, marketing e inventario:** no son este producto (ficha §6).
- **Should y Could (filas 6 a 10):** quedan para después del MVP, en ese orden.

## 7. Supuestos y riesgos

### Supuestos

- **S1.** El dolor y el perfil de usuario están por confirmar con 2 o 3 negocios reales (ficha §2 y §3).
- **S2.** La línea base es ~0 % de citas sin intervención, porque hoy casi todo se agenda a mano por WhatsApp. Para confirmarla: durante 2 semanas antes del lanzamiento, Laura anota cada cita y el canal por el que llegó.

### Riesgos

- **R1.** Sin recordatorios, el dolor de las "citas olvidadas" no queda resuelto en el MVP.
- **R2.** Sin cuentas de empleadas, solo Laura ve la agenda completa. Las empleadas dependen de ella para conocer su día.

### Preguntas abiertas

Reglas de negocio que el PRD aún no define. Se resuelven en la spec (clase 4):

- Qué cuenta como "horario libre": descanso entre citas y anticipación mínima para reservar.
- Cómo se identifica y protege el enlace de cancelación de una reserva.
- Qué datos personales del cliente se guardan, y por cuánto tiempo.
- Qué pasa cuando dos clientes intentan reservar el mismo hueco a la vez.
