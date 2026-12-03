# HU-001 · Configurar el negocio

**Historia:** Como Laura, dueña de la peluquería, quiero configurar el horario de atención, los servicios con su duración y las empleadas, para que los clientes solo vean horarios que de verdad existen.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 1).
- **Depende de:** HU-002 (acceso de Laura).
- **Habilita:** HU-003 y HU-005.

## Notas

- Solo Laura configura el negocio (PRD §5).
- Hay un enlace de reserva por negocio.
- Cada servicio tiene una duración.
- No hay límite de empleadas (BR-17); el piloto son negocios de 1 a 3 (PRD §3).
- Las empleadas no tienen cuenta propia (PRD §6) y atienden en el horario del negocio (BR-14).
- El horario de atención se configura por día de la semana: cerrado o un tramo de apertura a cierre (BR-13).
- Laura puede desactivar servicios y empleadas; los turnos de una empleada desactivada se reasignan solos (BR-17).
- Cambiar la duración de un servicio no cambia los turnos existentes (BR-18); la duración debe ser mayor que 0 (BR-22).
- Cambiar el horario de atención no cambia los turnos existentes (BR-21).
- No hay descanso entre citas (BR-01) ni anticipación mínima para reservar (BR-02).
- Los horarios usan la zona horaria del negocio (BR-08), que en el MVP es America/Bogota (BR-27).
- En un día abierto, el cierre va después de la apertura (BR-25).
- Los nombres de servicios y empleadas no se validan (BR-26). Desactivar es definitivo: no se reactiva ni se renombra (BR-28).
- El enlace de reserva es `/r/<nombre-corto>` y lo fija el administrador (BR-29).
- Si no hay servicios ni empleadas activos, o todos los días están cerrados, el enlace no permite reservar (BR-30).
- La duración no tiene tope (BR-31).
- El orden en que Laura agrega a las empleadas es el último desempate al asignar un turno (BR-09).

## Criterios de aceptación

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
