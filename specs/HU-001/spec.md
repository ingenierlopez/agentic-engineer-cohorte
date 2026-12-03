# Spec · HU-001 · Configurar el negocio

Fuente: `docs/prd.md` (§5, reglas BR-01 a BR-31) y `docs/historias/HU-001-configurar-negocio.md`. Spec viva: cambia en el mismo PR que el código.

## 1. Contexto

Laura configura el horario de atención por día de la semana, los servicios con su duración y las empleadas de su negocio.
Sin esta configuración el enlace de reserva no puede ofrecer horarios reales: es la base de HU-003 y HU-005.
También puede desactivar servicios y empleadas sin perder los turnos ya reservados.

## 2. Criterios de aceptación

Copiados de la historia, sin cambios.

```gherkin
Escenario: Configurar horario, servicio y empleadas
  Dado que Laura ya entró a su cuenta
  Cuando configura el horario de atención de lunes a viernes de 09:00 a 18:00, y sábado y domingo cerrado
  Y crea el servicio "Corte" con duración de 30 minutos
  Y agrega las empleadas "Marta" y "Sofía"
  Entonces el enlace de reserva del negocio ofrece "Corte" con "Marta" y "Sofía"
  Y solo ofrece horarios de lunes a viernes, desde las 09:00 hasta las 17:45

Escenario: Servicio sin duración
  Dado que Laura ya entró a su cuenta
  Cuando intenta crear el servicio "Tinte" sin indicar su duración
  Entonces el servicio no se guarda
  Y se muestra el mensaje "Indica la duración del servicio"

Escenario: Desactivar una empleada reasigna sus turnos
  Dado que "Marta" tiene un turno de Ana el 2 de diciembre a las 10:00
  Y "Sofía" está libre a esa hora
  Cuando Laura desactiva a "Marta"
  Entonces el turno de Ana queda asignado a "Sofía"
  Y el enlace de reserva ya no ofrece a "Marta"

Escenario: Turno sin empleada libre para reasignar
  Dado que "Marta" tiene un turno de Ana el 2 de diciembre a las 10:00
  Y "Sofía" tiene otro turno a esa hora
  Cuando Laura desactiva a "Marta"
  Entonces el turno de Ana sigue con "Marta"
  Y en la agenda aparece con la marca "(sin reasignar)"

Escenario: Desactivar un servicio
  Dado que Ana tiene un turno de "Tinte" el 2 de diciembre a las 10:00
  Cuando Laura desactiva "Tinte"
  Entonces el enlace de reserva ya no ofrece "Tinte"
  Y el turno de Ana sigue en la agenda

Escenario: Cambiar la duración de un servicio
  Dado que Ana tiene un turno de "Corte" el 2 de diciembre de 10:00 a 10:30
  Cuando Laura cambia la duración de "Corte" a 45 minutos
  Entonces el turno de Ana sigue de 10:00 a 10:30
  Y las reservas nuevas de "Corte" duran 45 minutos

Escenario: Cambiar el horario de atención
  Dado que el negocio atiende el sábado de 09:00 a 14:00
  Y Ana tiene un turno el sábado 5 de diciembre a las 13:00
  Cuando Laura cambia el horario del sábado a cerrado
  Entonces el turno de Ana sigue en la agenda
  Y el enlace de reserva ya no ofrece horarios el sábado

Escenario: Duración de 0 minutos
  Dado que Laura ya entró a su cuenta
  Cuando intenta crear el servicio "Tinte" con duración de 0 minutos
  Entonces el servicio no se guarda
  Y se muestra el mensaje "Indica la duración del servicio"

Escenario: Cierre antes de la apertura
  Dado que Laura ya entró a su cuenta
  Cuando configura el lunes con apertura a las 18:00 y cierre a las 09:00
  Entonces el horario no se guarda
  Y se muestra el mensaje "El cierre debe ser después de la apertura"

Escenario: Negocio sin horarios disponibles
  Dado que el negocio no tiene empleadas activas
  Cuando Ana abre el enlace de reserva del negocio
  Entonces no puede reservar
  Y se muestra el mensaje "Este negocio aún no tiene horarios disponibles"
```

## 3. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| HU001-R01 | Solo Laura, con su acceso (HU-002), configura el negocio. | PRD §5, historia |
| HU001-R02 | Hay un enlace de reserva por negocio, con la forma `/r/<nombre-corto>`. El nombre corto lo fija el administrador al dar de alta el negocio; Laura no lo cambia. | PRD §5, BR-29 |
| HU001-R03 | El horario de atención se define por día de la semana (lunes a domingo). Cada día está cerrado o tiene un solo tramo, con apertura y cierre; el cierre debe ser posterior a la apertura. | BR-13, BR-25 |
| HU001-R04 | Todas las empleadas activas atienden en el horario del negocio; no hay horario por empleada. | BR-14 |
| HU001-R05 | Horas y fechas se interpretan y se guardan en la zona horaria del negocio, que en el MVP es siempre America/Bogota. | BR-08, BR-27 |
| HU001-R06 | Un servicio necesita una duración en minutos enteros, mayor que 0 y sin tope máximo. | BR-22, BR-31 |
| HU001-R07 | Cambiar la duración de un servicio no altera los turnos existentes; aplica a las reservas nuevas. | BR-18 |
| HU001-R08 | Cambiar el horario de atención no altera los turnos existentes, aunque queden fuera; aplica a las reservas nuevas. | BR-21 |
| HU001-R09 | No hay límite de empleadas. Se guarda el orden en que Laura las agrega: es el último desempate de la asignación (BR-09) y el orden de la agenda (BR-19). | BR-17, BR-09, BR-19 |
| HU001-R10 | Un servicio desactivado deja de ofrecerse en reservas nuevas; sus turnos existentes se mantienen y siguen en la agenda. | BR-17 |
| HU001-R11 | Una empleada desactivada deja de ofrecerse. Sus turnos futuros, en orden de fecha y hora, pasan a una empleada activa libre a esa hora, con el criterio de BR-09. Si no hay ninguna libre, el turno se queda con ella y la agenda lo marca "(sin reasignar)". | BR-17 |
| HU001-R13 | Los nombres de servicios y empleadas no se validan: se aceptan vacíos o repetidos. | BR-26 |
| HU001-R14 | Desactivar un servicio o una empleada es definitivo: no se reactivan ni se renombran. | BR-28 |
| HU001-R15 | Si no hay servicios activos, ni empleadas activas, o todos los días están cerrados, el enlace de reserva no permite reservar y muestra un mensaje. | BR-30 |
| HU001-R12 | El enlace de reserva ofrece solo servicios y empleadas activos, y horarios que cumplen BR-07 (al menos la mitad del servicio dentro del horario) y BR-10 (minuto a minuto). | BR-07, BR-10, BR-12 |

Nombres: `BR-NN` son reglas del PRD, `HU001-RNN` son reglas de esta spec y `R1…R4` (sin prefijo) son riesgos del PRD §7.

## 4. Contrato

Conceptual: rutas y formato se fijan en `docs/arquitectura.md`. Todas las operaciones exigen el acceso de Laura (HU-002); sin él, se le pide identificarse.

| Operación | Entrada | Salida |
|---|---|---|
| Configurar horario de atención | Para cada día de la semana: cerrado, o apertura y cierre | Horario semanal guardado |
| Crear servicio | Nombre y duración en minutos | Servicio activo |
| Cambiar la duración de un servicio | Servicio y nueva duración en minutos | Servicio con la nueva duración (HU001-R07) |
| Desactivar servicio | Servicio | Servicio inactivo (HU001-R10) |
| Agregar empleada | Nombre | Empleada activa, con su orden de registro (HU001-R09) |
| Desactivar empleada | Empleada | Empleada inactiva y lista de sus turnos futuros: reasignados (a quién) o marcados "(sin reasignar)" (HU001-R11) |

### Errores

Los tests comparan el mensaje exacto.

| Caso | Regla | Mensaje |
|---|---|---|
| Crear o cambiar un servicio sin duración, con duración de 0 minutos o menos, o con minutos no enteros | HU001-R06 | `Indica la duración del servicio` |
| Un día abierto con el cierre igual o anterior a la apertura | HU001-R03 | `El cierre debe ser después de la apertura` |
| Ana abre el enlace de un negocio sin servicios activos, sin empleadas activas o con todos los días cerrados | HU001-R15 | `Este negocio aún no tiene horarios disponibles` |

## 5. Fuera de alcance

- El acceso de Laura y la clave (HU-002) y el alta del negocio, que hace el administrador de Turnos (BR-15).
- Reservar (HU-003), cancelar (HU-004) y ver la agenda (HU-005).
- Pausas, fechas especiales, vacaciones y ausencias de una empleada: Should "Bloquear horarios o días".
- Horario propio por empleada (BR-14), cuentas de empleadas y varias sedes (Won't).
- Reactivar o renombrar servicios y empleadas (BR-28), elegir la zona horaria (BR-27) y cambiar el enlace de reserva (BR-29).

## 6. Preguntas abiertas

Ninguna por ahora. Las 8 preguntas de la clase 4 quedaron decididas en la clase 5 como BR-25 a BR-31. Si aparece una al construir, se agrega aquí en el mismo PR.
