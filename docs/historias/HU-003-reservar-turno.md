# HU-003 · Reservar un turno

**Historia:** Como Ana, clienta de la peluquería, quiero ver los horarios libres de un servicio y reservar con mi nombre y teléfono, sin crear cuenta, para agendar en menos de un minuto sin esperar respuesta.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 2).
- **Depende de:** HU-001 (negocio configurado).
- **Habilita:** HU-004 y HU-005.

## Notas

- Se reserva con nombre y teléfono, sin crear cuenta ni login.
- El cliente elige el servicio y, si quiere, la empleada. Si no elige, se asigna la primera libre.
- Los horarios libres dependen del servicio (su duración) y de la empleada.
- Reservar sin intervención de Laura es lo que mide la métrica principal (PRD §4).
- Pendiente de definir: qué cuenta como "horario libre" (descanso entre citas, anticipación mínima) y qué pasa si dos clientes reservan el mismo hueco a la vez (PRD §7).
- Pendiente de definir: qué datos personales se guardan y por cuánto tiempo (PRD §7).

## Criterios de aceptación

```gherkin
Escenario: Reservar un horario libre
  Dado que el negocio atiende de 09:00 a 18:00 y el servicio "Corte" dura 30 minutos
  Y no hay turnos el 2 de diciembre a las 10:00
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 con su nombre y el teléfono "3001234567"
  Entonces el turno queda "reservado" a nombre de Ana
  Y Ana no tuvo que crear una cuenta

Escenario: Sin elegir empleada se asigna la primera libre
  Dado que "Marta" tiene un turno el 2 de diciembre a las 10:00
  Y "Sofía" está libre a esa hora
  Cuando Ana reserva "Corte" el 2 de diciembre a las 10:00 sin elegir empleada
  Entonces el turno queda asignado a "Sofía"

Escenario: Horario ocupado
  Dado que ya existe un turno el 2 de diciembre de 10:00 a 10:30 con "Marta"
  Cuando Luis intenta reservar con "Marta" el 2 de diciembre a las 10:15
  Entonces la reserva se rechaza con el mensaje "Ese horario ya está ocupado"
```
