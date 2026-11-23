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

Pendiente: paso 4 de la clase 3.
