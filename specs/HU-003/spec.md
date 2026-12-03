# Spec · HU-003 · Reservar un turno

Fuente: `docs/prd.md` (§5, reglas BR-01 a BR-20) y `docs/historias/HU-003-reservar-turno.md`. Spec viva: cambia en el mismo PR que el código.

## 1. Contexto

Ana reserva un turno desde el enlace del negocio, sin crear cuenta, eligiendo un servicio, un horario libre y, si quiere, una empleada.
Es el núcleo del producto: evitar que dos turnos se crucen.
Se asume un negocio ya configurado (HU-001), con horario de atención, servicios con duración y empleadas.

## 2. Criterios de aceptación

Copiados de la historia, sin cambios.

```gherkin
Escenario: Reservar un horario libre
  Dado que el negocio atiende de 09:00 a 18:00 y el servicio "Corte" dura 30 minutos
  Y no hay turnos el 2 de diciembre a las 10:00
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 con su nombre y el teléfono "3001234567"
  Entonces el turno queda "reservado" a nombre de Ana
  Y Ana no tuvo que crear una cuenta
  Y Ana ve en pantalla el enlace de su reserva

Escenario: Sin elegir empleada se asigna una que esté libre
  Dado que "Marta" tiene un turno el 2 de diciembre a las 10:00
  Y "Sofía" está libre a esa hora
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 sin elegir empleada
  Entonces el turno queda asignado a "Sofía"

Escenario: Horario ocupado
  Dado que ya existe un turno el 2 de diciembre de 10:00 a 10:30 con "Marta"
  Cuando Luis intenta reservar con "Marta" el 2 de diciembre a las 10:15
  Entonces la reserva se rechaza con el mensaje "Ese horario ya está ocupado"

Escenario: Sin elegir empleada se asigna la que tenga menos turnos
  Dado que "Marta" tiene 3 turnos el 2 de diciembre y "Sofía" tiene 1
  Y ambas están libres a las 10:00
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 sin elegir empleada
  Entonces el turno queda asignado a "Sofía"

Escenario: Empate en el día se resuelve por la semana
  Dado que "Marta" y "Sofía" tienen 2 turnos cada una el 2 de diciembre
  Y en esa semana "Marta" tiene 8 turnos y "Sofía" tiene 5
  Y ambas están libres a las 10:00
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 sin elegir empleada
  Entonces el turno queda asignado a "Sofía"

Escenario: Empate en el día y en la semana
  Dado que Laura agregó primero a "Marta" y después a "Sofía"
  Y ambas tienen 2 turnos el 2 de diciembre y 8 en esa semana
  Y ambas están libres a las 10:00
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 sin elegir empleada
  Entonces el turno queda asignado a "Marta"

Escenario: Dos clientes reservan el mismo horario a la vez
  Dado que "Marta" está libre el 2 de diciembre a las 10:00
  Cuando Ana y Luis reservan con "Marta" el 2 de diciembre a las 10:00 al mismo tiempo
  Y Ana confirma primero
  Entonces el turno queda "reservado" a nombre de Ana
  Y la reserva de Luis se rechaza con el mensaje "Ese horario ya está ocupado"

Escenario: Horario que ya pasó
  Dado que hoy es 2 de diciembre y son las 11:00
  Cuando Ana intenta reservar "Corte" el 2 de diciembre a las 10:00
  Entonces la reserva se rechaza con el mensaje "Ese horario ya pasó"

Escenario: Fuera del horario de atención
  Dado que el negocio atiende de 09:00 a 18:00
  Cuando Ana intenta reservar "Corte" el 2 de diciembre a las 18:30
  Entonces la reserva se rechaza con el mensaje "Fuera del horario de atención"

Escenario: Turno que termina después del cierre
  Dado que el negocio atiende de 09:00 a 18:00 y el servicio "Corte" dura 30 minutos
  Cuando Ana reserva "Corte" el 2 de diciembre a las 17:45
  Entonces el turno queda "reservado" de 17:45 a 18:15

Escenario: Teléfono con o sin indicativo
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 con el teléfono "3001234567"
  Y Luis reserva "Corte" el 2 de diciembre a las 11:00 con el teléfono "+57 3109876543"
  Entonces el teléfono de Ana se guarda como "+573001234567"
  Y el de Luis como "+573109876543"

Escenario: Teléfono inválido
  Cuando Ana intenta reservar "Corte" el 2 de diciembre a las 10:00 con el teléfono "30012"
  Entonces la reserva se rechaza con el mensaje "Datos inválidos"

Escenario: Servicio que no existe
  Dado que el negocio no ofrece el servicio "Manicure"
  Cuando Ana intenta reservar "Manicure" el 2 de diciembre a las 10:00
  Entonces la reserva se rechaza con el mensaje "Servicio no disponible"

Escenario: Menos de la mitad del servicio dentro del horario
  Dado que el negocio atiende de 09:00 a 18:00 y el servicio "Corte" dura 30 minutos
  Cuando Ana intenta reservar "Corte" el 2 de diciembre a las 17:46
  Entonces la reserva se rechaza con el mensaje "Fuera del horario de atención"

Escenario: Día cerrado
  Dado que el negocio está cerrado los domingos
  Cuando Ana intenta reservar "Corte" el domingo 6 de diciembre a las 10:00
  Entonces la reserva se rechaza con el mensaje "Fuera del horario de atención"

Escenario: Nombre vacío
  Cuando Ana intenta reservar "Corte" el 2 de diciembre a las 10:00 sin nombre y con el teléfono "3001234567"
  Entonces la reserva se rechaza con el mensaje "Datos inválidos"
```

## 3. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| HU003-R01 | Un turno ocupa desde su hora de inicio hasta inicio + duración del servicio. | Historia (los horarios dependen de la duración) |
| HU003-R02 | Dos turnos reservados de la misma empleada no se solapan. Un turno puede empezar justo cuando termina otro (sin descanso). | BR-01, escenario "Horario ocupado" |
| HU003-R03 | No se puede reservar un horario cuyo inicio ya pasó. No hay anticipación mínima. | BR-02 |
| HU003-R04 | Si dos reservas compiten por el mismo horario, gana la que se confirma primero; la otra se rechaza. | BR-03 |
| HU003-R05 | El turno debe caer en un día abierto, empezar desde la apertura y tener al menos la mitad de su duración antes del cierre. Con cierre a las 18:00, un "Corte" de 30 min puede empezar hasta las 17:45. | BR-07, BR-13 |
| HU003-R06 | Horas y fechas se interpretan y se guardan en la zona horaria del negocio. | BR-08 |
| HU003-R07 | Si no se elige empleada, se asigna, entre las libres: menos turnos reservados ese día → menos turnos reservados en la semana (lunes a domingo) → la que Laura agregó primero. | BR-09 |
| HU003-R08 | Los turnos cancelados no ocupan horario ni cuentan para HU003-R07. | BR-09, HU-004 |
| HU003-R09 | Se reserva con nombre y teléfono, sin cuenta. Se guardan sin plazo de borrado. | PRD §5, BR-06 |
| HU003-R10 | Al reservar se genera un enlace de la reserva con un código aleatorio imposible de adivinar. | BR-05 |
| HU003-R11 | Los horarios se ofrecen minuto a minuto (10:00, 10:01, 10:02…): cualquier minuto en que el turno completo quepa libre es válido. Un horario sin ninguna empleada libre no se ofrece. | BR-10 |
| HU003-R12 | El nombre no puede estar vacío. El teléfono es colombiano: 10 dígitos, con o sin el indicativo +57; se guarda como `+57` + 10 dígitos. | BR-11 |
| HU003-R13 | El servicio y la empleada elegidos deben existir en el negocio y estar activos. | BR-12, BR-17 |
| HU003-R14 | Todas las empleadas activas atienden en el horario del negocio; no hay horario por empleada. | BR-14 |
| HU003-R15 | La duración del turno es la del servicio en el momento de reservar; cambiarla después no altera el turno. | BR-18 |
| HU003-R16 | Al confirmar, Ana ve en pantalla el enlace de su reserva. | BR-20 |
| HU003-R17 | Un mismo teléfono puede tener varios turnos, sin límite. | BR-23 |

Nombres: `BR-NN` son reglas del PRD, `HU003-RNN` son reglas de esta spec y `R1…R4` (sin prefijo) son riesgos del PRD §7.

## 4. Contrato

Conceptual: rutas y formato se fijan en `docs/arquitectura.md`.

### Ver horarios libres

| | Contenido |
|---|---|
| Entrada | Servicio, fecha y empleada (opcional) |
| Salida | Lista de horas de inicio libres ese día, según HU003-R01 a HU003-R08, HU003-R11, HU003-R13 y HU003-R14. Sin empleada: una hora es libre si al menos una empleada lo está |

### Reservar

| | Contenido |
|---|---|
| Entrada | Servicio, fecha, hora de inicio, empleada (opcional), nombre, teléfono |
| Salida | Turno con estado `reservado`: servicio, fecha, hora de inicio y fin, empleada asignada, nombre del cliente y enlace de la reserva, que se muestra en pantalla (HU003-R10, HU003-R16) |

### Errores

Los tests comparan el mensaje exacto.

| Caso | Regla | Mensaje |
|---|---|---|
| La empleada elegida ya tiene un turno que se solapa, o perdió la carrera con otra reserva. Sin empleada elegida: todas se ocuparon entre ver el horario y confirmar (un horario sin nadie libre no se ofrece) | HU003-R02, HU003-R04 | `Ese horario ya está ocupado` |
| El inicio del turno ya pasó | HU003-R03 | `Ese horario ya pasó` |
| Día cerrado, inicio antes de la apertura o menos de la mitad del servicio antes del cierre | HU003-R05 | `Fuera del horario de atención` |
| Nombre vacío o teléfono que no cumple el formato | HU003-R12 | `Datos inválidos` |
| El servicio o la empleada no existen o están desactivados | HU003-R13 | `Servicio no disponible` |

Si una reserva tiene varios errores, se responde con el primero en este orden: `Datos inválidos` → `Servicio no disponible` → `Fuera del horario de atención` → `Ese horario ya pasó` → `Ese horario ya está ocupado`.

### Rutas (fijadas al construir)

| Qué | Ruta | Respuesta |
|---|---|---|
| Página del enlace de reserva | `/r/<nombre-corto>` (BR-29) | Formulario; al confirmar muestra el enlace de la reserva |
| Ver horarios libres | `GET /api/negocios/<nombre-corto>/horarios?servicio=<id>&fecha=YYYY-MM-DD[&empleada=<id>]` | `200 { horarios: ["09:00", …] }`. Servicio o empleada inexistente o desactivado: lista vacía |
| Reservar | `POST /api/negocios/<nombre-corto>/turnos` con `{ servicioId, fecha, hora, empleadaId?, nombre, telefono }` | `201 { turno: { estado, servicio, fecha, inicio, fin, empleada, cliente, enlace } }` |
| Enlace de la reserva | `/reserva/<código>` | Página de HU-004 (aún no existe) |

Errores de `POST`: cuerpo `{ error: <mensaje exacto de la tabla> }` con `400` (`Datos inválidos`), `409` (`Ese horario ya está ocupado`) o `422` (los demás). Un nombre corto que no existe responde `404 { error: "Negocio no encontrado" }`; una fecha u hora que no existe (por ejemplo `2026-02-30`) es `Datos inválidos`.

HU003-R04 en la base: la restricción de exclusión de `turnos` (ADR 0002) rechaza al segundo. Sin empleada elegida, el servidor vuelve a leer la agenda y reintenta (hasta 3 veces) para asignar otra libre; si no queda ninguna, responde `Ese horario ya está ocupado`.

## 5. Fuera de alcance

- Cancelar el turno (HU-004) y ver la agenda (HU-005).
- Configurar el negocio (HU-001): aquí se asume hecho.
- Bloquear horarios o días, y que Laura cree citas a mano (Should).
- Reprogramar, recordatorios, cuentas de clientes, avisos a Laura (Won't / Could).

## 6. Preguntas abiertas

Ninguna por ahora. Si aparece una al construir, se agrega aquí en el mismo PR.
