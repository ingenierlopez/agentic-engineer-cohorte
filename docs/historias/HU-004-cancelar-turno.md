# HU-004 · Cancelar un turno

**Historia:** Como Ana, clienta de la peluquería, quiero cancelar mi turno desde el enlace de mi reserva, para liberar el horario sin escribirle a Laura.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 3).
- **Depende de:** HU-003 (existe una reserva con su enlace).
- **Habilita:** nada dentro del MVP.

## Notas

- Se cancela desde el enlace de la reserva, sin cuenta.
- Cancelar por cuenta propia no cuenta como intervención manual de Laura (PRD §4).
- No existe reprogramar: se cancela y se reserva de nuevo (PRD §6).
- Al cancelar, el horario vuelve a quedar libre.
- Pendiente de definir: cómo se identifica y protege el enlace de cancelación (PRD §7).

## Criterios de aceptación

```gherkin
Escenario: Cancelar un turno desde el enlace
  Dado que Ana tiene un turno "reservado" el 2 de diciembre a las 10:00
  Cuando abre el enlace de su reserva y cancela el turno
  Entonces el turno queda "cancelado"
  Y el 2 de diciembre a las 10:00 vuelve a aparecer como horario libre

Escenario: Cancelar un turno que ya estaba cancelado
  Dado que el turno de Ana del 2 de diciembre a las 10:00 está "cancelado"
  Cuando Ana vuelve a abrir el enlace de su reserva y pide cancelar
  Entonces no cambia nada
  Y se muestra el mensaje "Este turno ya estaba cancelado"
```
