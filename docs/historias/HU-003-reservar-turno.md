# HU-003 · Reservar un turno

**Historia:** Como Ana, clienta de la peluquería, quiero ver los horarios libres de un servicio y reservar con mi nombre y teléfono, sin crear cuenta, para agendar en menos de un minuto sin esperar respuesta.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 2).
- **Depende de:** HU-001 (negocio configurado).
- **Habilita:** HU-004 y HU-005.

## Notas

- Se reserva con nombre y teléfono, sin crear cuenta ni login.
- El cliente elige el servicio y, si quiere, la empleada. Si no elige, se asigna según BR-09.
- Los horarios libres dependen del servicio (su duración) y de la empleada.
- Reservar sin intervención de Laura es lo que mide la métrica principal (PRD §4).
- Horario libre: día abierto según el horario por día de la semana (BR-13), al menos la mitad del servicio dentro del horario de atención (BR-07), no ha pasado (BR-02), sin descanso entre citas (BR-01) y minuto a minuto (BR-10).
- Todas las empleadas activas atienden en el horario del negocio (BR-14).
- Al confirmar, Ana ve en pantalla el enlace de su reserva (BR-20).
- Un mismo teléfono puede tener varios turnos (BR-23).
- Nombre obligatorio y teléfono colombiano de 10 dígitos, con o sin +57 (BR-11). Servicio y empleada deben existir (BR-12).
- Si dos clientes reservan el mismo horario a la vez, gana quien confirma primero (BR-03).
- Se guardan nombre y teléfono, sin plazo de borrado (BR-06, ver riesgo R3 del PRD).
- Al reservar, el cliente recibe el enlace de su reserva con un código imposible de adivinar (BR-05).

## Criterios de aceptación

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
