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

### Administrador de Turnos

El dueño del producto. Da de alta cada negocio, entrega la clave inicial a la dueña y la restablece si la olvida (BR-15). Lo hace fuera de la app (script o datos), sin pantalla propia en el MVP.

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

### Reglas de negocio

Decididas por el autor en la clase 4 (BR-01 a BR-24) y en la clase 5 (BR-25 a BR-31).

| ID | Regla | Mensaje si no se cumple |
|---|---|---|
| BR-01 | No hay descanso entre citas: un turno puede empezar justo cuando termina otro. | — |
| BR-02 | No hay anticipación mínima: se puede reservar cualquier horario libre que no haya pasado. | "Ese horario ya pasó" |
| BR-03 | Si dos clientes reservan el mismo horario a la vez, gana quien confirma primero. | "Ese horario ya está ocupado" |
| BR-04 | Laura entra con una clave. | "Clave incorrecta" |
| BR-05 | El enlace de cancelación lleva un código aleatorio imposible de adivinar. | — |
| BR-06 | Se guardan el nombre y el teléfono del cliente, sin plazo de borrado. | — |
| BR-07 | Un turno se rechaza si empieza antes de la apertura, si cae en un día cerrado o si menos de la mitad de su duración queda dentro del horario de atención. Ejemplo con cierre a las 18:00: "Corte" de 30 min puede empezar hasta las 17:45. | "Fuera del horario de atención" |
| BR-08 | Todos los horarios se muestran y se guardan en la zona horaria del negocio. | — |
| BR-09 | Si el cliente no elige empleada, se asigna, entre las libres a esa hora: 1) la que tenga menos turnos reservados ese día; 2) si empatan, la que tenga menos turnos reservados en la semana (lunes a domingo); 3) si siguen empatadas, la que Laura agregó primero. Los turnos cancelados no cuentan. | — |
| BR-10 | Los horarios se ofrecen minuto a minuto (10:00, 10:01, 10:02…). Un horario sin ninguna empleada libre no se ofrece. | — |
| BR-11 | El nombre no puede estar vacío. El teléfono es colombiano de 10 dígitos, con o sin +57, y se guarda como `+57` + 10 dígitos. | "Datos inválidos" |
| BR-12 | El servicio y la empleada elegidos deben existir en el negocio y estar activos. | "Servicio no disponible" |
| BR-13 | Laura configura el horario de atención por día de la semana. Cada día está cerrado o tiene un solo tramo (apertura y cierre). Pausas y fechas especiales quedan en el Should "Bloquear horarios o días". | — |
| BR-14 | Todas las empleadas atienden en el horario del negocio. No hay horario por empleada en el MVP. | — |
| BR-15 | El administrador de Turnos da de alta el negocio, entrega la clave inicial a Laura y la restablece si la olvida. No hay registro propio ni recuperación por correo. | — |
| BR-16 | Ana puede cancelar mientras el turno no haya empezado. Desde la hora de inicio ya no. Un enlace con un código que no existe muestra un error. | "Este turno ya pasó" · "Reserva no encontrada" |
| BR-17 | Laura puede desactivar un servicio o una empleada: deja de ofrecerse en reservas nuevas. No hay límite de empleadas. Los turnos de un servicio desactivado se mantienen. Los turnos futuros de una empleada desactivada pasan automáticamente a una empleada libre a esa hora (criterio de BR-09, en orden de fecha y hora); si no hay ninguna libre, el turno se queda con ella y la agenda lo marca "(sin reasignar)". | — |
| BR-18 | Si Laura cambia la duración de un servicio, los turnos existentes conservan la duración original; la nueva aplica a las reservas nuevas. | — |
| BR-19 | La agenda del día muestra por turno: hora de inicio y fin, servicio, empleada, nombre y teléfono del cliente. Orden por hora de inicio; a la misma hora, por el orden en que Laura agregó a las empleadas. | — |
| BR-20 | Al confirmar la reserva, Ana ve en pantalla el enlace de su reserva (no hay SMS ni correo en el MVP). | — |
| BR-21 | Si Laura cambia el horario de atención, los turnos existentes se mantienen aunque queden fuera; el nuevo horario aplica a las reservas nuevas. | — |
| BR-22 | La duración de un servicio debe ser mayor que 0 minutos. | "Indica la duración del servicio" |
| BR-23 | Un mismo teléfono puede tener varios turnos, sin límite. | — |
| BR-24 | La agenda abre en el día de hoy y Laura puede pasar al día anterior o al siguiente. | — |
| BR-25 | En un día abierto, el cierre debe ser posterior a la apertura. | "El cierre debe ser después de la apertura" |
| BR-26 | Los nombres de servicios y empleadas no se validan: se aceptan vacíos o repetidos. | — |
| BR-27 | La zona horaria de todos los negocios es America/Bogota en el MVP; no se configura. | — |
| BR-28 | Desactivar un servicio o una empleada es definitivo: no se reactivan ni se renombran en el MVP. | — |
| BR-29 | El enlace de reserva del negocio es `/r/<nombre-corto>`. El administrador fija el nombre corto al dar de alta el negocio; Laura no lo cambia. | — |
| BR-30 | Si el negocio no tiene servicios activos, ni empleadas activas, o tiene todos los días cerrados, el enlace de reserva muestra un mensaje y no permite reservar. | "Este negocio aún no tiene horarios disponibles" |
| BR-31 | La duración de un servicio no tiene tope máximo (basta con BR-22). | — |

Mensajes de error aprobados: "Indica la duración del servicio", "El cierre debe ser después de la apertura" y "Este negocio aún no tiene horarios disponibles" (HU-001), "Clave incorrecta" (HU-002), "Ese horario ya está ocupado", "Ese horario ya pasó", "Fuera del horario de atención", "Datos inválidos" y "Servicio no disponible" (HU-003), "Este turno ya estaba cancelado", "Este turno ya pasó" y "Reserva no encontrada" (HU-004) y "No hay turnos para este día" (HU-005).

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
- **R3.** Los datos del cliente se guardan sin plazo (BR-06). En Colombia, la Ley 1581 (habeas data) puede exigir la autorización del cliente y que pueda pedir que se borren sus datos. Está por verificar antes del piloto.
- **R4.** Sin horario por empleada (BR-14) ni bloqueos (Should), si una empleada falta un día el sistema sigue aceptando turnos con ella. Laura tendría que avisar al cliente a mano, y eso cuenta como intervención.

### Preguntas abiertas

Las reglas de "horario libre", concurrencia, acceso, enlace de cancelación y datos personales quedaron decididas en §5 (BR-01 a BR-31). Sigue abierta:

- La métrica (§4) cuenta como intervención que Laura cree una cita, pero crearla a mano es un Should (§5, fila 7): en el MVP esas citas no quedan en el sistema y no se pueden contar.
