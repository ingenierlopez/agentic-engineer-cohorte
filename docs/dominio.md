# Dominio de Turnos

Fuente: `docs/prd.md`, `docs/historias/` y `specs/`. Los términos marcados con **(nuevo)** no aparecen tal cual en el PRD: son propuestas para el código y se pueden cambiar.

## 1. Glosario (lenguaje ubicuo)

Las mismas palabras en el negocio, la spec y el código. En el código se usan en español y sin tildes (`Turno`, `Empleada`, `HorarioDeAtencion`).

| Término | Definición | Ejemplo |
|---|---|---|
| Negocio | La peluquería o el consultorio que usa Turnos. Una sola sede, 1 a 3 empleadas. | La peluquería de Laura |
| Dueña | La persona que configura el negocio y ve la agenda. Es la única con acceso. | Laura |
| Clienta / cliente | Quien reserva un turno desde el enlace, sin cuenta. Se guarda su nombre y teléfono. | Ana, Luis |
| Administrador de Turnos | El dueño del producto. Da de alta el negocio y entrega o restablece la clave, fuera de la app (BR-15). | — |
| Empleada | Quien atiende los turnos. Puede estar activa o desactivada. | "Marta", "Sofía" |
| Servicio | Lo que se reserva, con nombre y duración en minutos mayor que 0. Puede estar activo o desactivado. | "Corte", 30 min |
| Duración | Minutos que ocupa un servicio. El turno guarda la que tenía el servicio al reservar (BR-18). | 30 min |
| Horario de atención | Por cada día de la semana: cerrado, o un solo tramo con apertura y cierre (BR-13). | Lun–vie 09:00–18:00, sáb y dom cerrado |
| Tramo **(nuevo)** | La apertura y el cierre de un día abierto. En el PRD aparece como "un solo tramo (apertura y cierre)". | 09:00–18:00 |
| Día cerrado | Día de la semana sin atención: no se ofrecen horarios. | Domingo |
| Turno | Una cita reservada: servicio, empleada, fecha, hora de inicio y fin, y cliente. El PRD también dice "cita": en el código siempre es `Turno`. | Ana, "Corte", 2 dic 10:00–10:30 con "Marta" |
| Estado del turno | `reservado` o `cancelado`. Un turno cancelado no ocupa horario ni cuenta para la asignación (BR-09). | "reservado" |
| Horario libre | Hora de inicio en la que al menos una empleada activa puede atender el turno completo, dentro del horario de atención y sin haber pasado. Se ofrece minuto a minuto (BR-10). | 10:01 |
| Asignar empleada | Elegir la empleada cuando el cliente no elige: menos turnos en el día, luego en la semana, luego la que se agregó primero (BR-09). | Se asigna "Sofía" |
| Orden de registro **(nuevo)** | El orden en que Laura agregó a las empleadas. Es el último desempate de BR-09 y el orden de la agenda (BR-19). | "Marta" = 1, "Sofía" = 2 |
| Desactivar | Dejar de ofrecer un servicio o una empleada en reservas nuevas, sin borrar sus turnos (BR-17). Es definitivo (BR-28). | Desactivar "Tinte" |
| Reasignar | Pasar los turnos futuros de una empleada desactivada a otra libre a esa hora (BR-17). | El turno de Ana pasa de "Marta" a "Sofía" |
| Sin reasignar | Marca de la agenda para un turno de una empleada desactivada que no pudo pasar a otra. | "(sin reasignar)" |
| Enlace de reserva | La dirección pública del negocio donde se reserva. Hay una por negocio y la fija el administrador (BR-29). | `/r/peluqueria-laura` |
| Enlace de la reserva | La dirección de un turno concreto, con su código, desde donde se cancela (BR-05, BR-20). Ojo: no confundir con "enlace de reserva". | — |
| Código de la reserva **(nuevo)** | Valor aleatorio imposible de adivinar que identifica el enlace de la reserva (BR-05). | — |
| Agenda del día | Los turnos de un día de todas las empleadas, ordenados por hora de inicio y orden de registro (BR-19). Abre en hoy (BR-24). | Agenda del 2 de diciembre |
| Clave | Lo que usa la dueña para entrar (BR-04). | — |
| Zona horaria del negocio | En la que se muestran y se guardan todas las horas (BR-08). | America/Bogota, fija en el MVP (BR-27) |

## 2. Entidades y objetos de valor

### Entidades (tienen identidad y cambian en el tiempo)

| Entidad | Atributos |
|---|---|
| `Negocio` | id, nombre, zona horaria, horario de atención, clave (guardada como hash), servicios, empleadas |
| `Servicio` | id, nombre, duración, activo |
| `Empleada` | id, nombre, orden de registro, activa |
| `Turno` | id, código de la reserva, servicio, empleada, horario (inicio y fin), cliente, estado, sin reasignar (sí/no) |

`Servicio` es entidad y no objeto de valor: tiene identidad propia, se desactiva y su duración cambia sin afectar los turnos ya reservados. Por eso el `Turno` guarda su propia duración (en su `Horario`) en el momento de reservar.

### Objetos de valor (solo importan por lo que valen, inmutables)

| Objeto de valor | Atributos | Regla que valida al crearse |
|---|---|---|
| `Duracion` | minutos | Número entero mayor que 0 (BR-22, HU001-R06) |
| `Horario` | inicio, fin | El fin es inicio + duración; dos horarios se solapan si uno empieza antes de que termine el otro (BR-01) |
| `Tramo` | apertura, cierre | El cierre es posterior a la apertura (BR-25) |
| `HorarioDeAtencion` | un `Tramo` o "cerrado" por cada día de lunes a domingo | Un solo tramo por día (BR-13) |
| `Cliente` | nombre, teléfono | Nombre no vacío (BR-11) |
| `Telefono` | número normalizado `+57` + 10 dígitos | 10 dígitos colombianos con o sin +57 (BR-11) |
| `CodigoDeReserva` | valor | Aleatorio e imposible de adivinar (BR-05) |

## 3. Agregados

| Agregado | Raíz | Contiene | Regla que protege |
|---|---|---|---|
| Configuración del negocio | `Negocio` | `Servicio`, `Empleada`, `HorarioDeAtencion` | Toda duración es mayor que 0; cada día tiene un solo tramo válido o está cerrado; el orden de registro de las empleadas no cambia. |
| `Agenda` | `Agenda` del negocio | `Turno` | **Dos turnos reservados de la misma empleada no se solapan** (BR-01, BR-03). Además, un turno nuevo cae en el horario de atención (BR-07), no ha pasado (BR-02) y su empleada se asigna con BR-09. |

- Los turnos no viven dentro del `Negocio`: cambiar la configuración (duración, horario, desactivar) no altera los turnos existentes (BR-18, BR-21). La `Agenda` solo lee la configuración vigente al reservar.
- **Concurrencia (BR-03):** la `Agenda` es la unidad que se guarda de forma atómica. Si dos reservas compiten por el mismo horario, la segunda en guardarse ve el solapamiento y se rechaza con "Ese horario ya está ocupado".
- **Desactivar una empleada (BR-17)** cruza los dos agregados: el `Negocio` la marca inactiva y emite `EmpleadaDesactivada`; la `Agenda` reasigna sus turnos futuros en orden de fecha y hora, o los marca "(sin reasignar)".

## 4. Eventos de dominio

En pasado. Ninguno dispara avisos externos en el MVP (no hay SMS ni correo).

| Evento | Cuándo ocurre | Lo emite |
|---|---|---|
| `HorarioDeAtencionConfigurado` | Laura guarda el horario semanal | Negocio |
| `ServicioCreado` | Laura crea un servicio | Negocio |
| `DuracionDeServicioCambiada` | Laura cambia la duración de un servicio | Negocio |
| `ServicioDesactivado` | Laura desactiva un servicio | Negocio |
| `EmpleadaAgregada` | Laura agrega una empleada | Negocio |
| `EmpleadaDesactivada` | Laura desactiva una empleada | Negocio |
| `TurnoReservado` | Una reserva se confirma | Agenda |
| `TurnoCancelado` | Ana cancela desde el enlace de la reserva | Agenda |
| `TurnoReasignado` **(nuevo)** | Un turno pasa a otra empleada al desactivar la suya | Agenda |
| `TurnoSinReasignar` **(nuevo)** | Un turno no encuentra empleada libre al desactivar la suya | Agenda |

El alta del negocio y el cambio de clave los hace el administrador fuera de la app (BR-15): no son eventos del dominio del MVP.

## 5. Contextos delimitados

Uno solo en el MVP: **Turnos** (configuración, acceso, reservas, cancelación y agenda). El vocabulario es el mismo en todo el producto y el equipo es uno, así que dividirlo no aporta nada todavía.

Si llegan los Should y Could (avisos, reportes de la métrica, recordatorios), un candidato a contexto aparte es **Notificaciones**, que escucharía `TurnoReservado` y `TurnoCancelado`.

## 6. Dónde vive en el código

- `src/dominio/`: entidades, objetos de valor, agregados y reglas. TypeScript puro, sin depender de Next.js ni del almacenamiento.
- Los tests de las reglas (Vitest) usan los mensajes exactos de las specs.
