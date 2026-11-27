# HU-005 · Ver la agenda del día

**Historia:** Como Laura, dueña de la peluquería, quiero ver la agenda del día de todas las empleadas, para saber quién atiende a quién y a qué hora.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 4).
- **Depende de:** HU-002 (acceso), HU-001 (negocio configurado) y HU-003 (existen turnos).
- **Habilita:** nada dentro del MVP.

## Notas

- Solo Laura ve la agenda, y es la completa, de todas las empleadas (PRD §5).
- Que Laura mire su agenda no cuenta como intervención manual (PRD §4).
- Las citas canceladas por el cliente dejan de ocupar el horario (HU-004).
- Cada turno muestra hora de inicio y fin, servicio, empleada, nombre y teléfono del cliente; orden por hora y, a la misma hora, por el orden en que Laura agregó a las empleadas (BR-19).
- Un turno de una empleada desactivada que no se pudo reasignar aparece con la marca "(sin reasignar)" (BR-17).
- La agenda abre en el día de hoy y se puede pasar al día anterior o al siguiente (BR-24).
- Fuera del MVP: vista semanal, bloqueo de horarios y crear o cancelar citas desde la agenda (Should, PRD §5).

## Criterios de aceptación

```gherkin
Escenario: Ver la agenda del día de todas las empleadas
  Dado que Laura ya entró a su cuenta
  Y "Marta" tiene un turno de "Corte" el 2 de diciembre a las 10:00 con Ana
  Y "Sofía" tiene un turno de "Corte" el 2 de diciembre a las 09:30 con Luis
  Cuando Laura abre la agenda del 2 de diciembre
  Entonces ve primero el turno de las 09:30 de Sofía con Luis
  Y después el turno de las 10:00 de Marta con Ana
  Y cada turno muestra la hora de inicio y fin, el servicio, la empleada, el nombre y el teléfono del cliente

Escenario: Turnos a la misma hora
  Dado que Laura ya entró a su cuenta
  Y Laura agregó primero a "Marta" y después a "Sofía"
  Y ambas tienen un turno el 2 de diciembre a las 10:00
  Cuando Laura abre la agenda del 2 de diciembre
  Entonces ve primero el turno de "Marta" y después el de "Sofía"

Escenario: Un turno cancelado no aparece en la agenda
  Dado que Laura ya entró a su cuenta
  Y Ana canceló su turno del 2 de diciembre a las 10:00 con "Marta"
  Cuando Laura abre la agenda del 2 de diciembre
  Entonces no ve el turno de Ana

Escenario: Día sin turnos
  Dado que Laura ya entró a su cuenta
  Y no hay turnos el 3 de diciembre
  Cuando Laura abre la agenda del 3 de diciembre
  Entonces ve el mensaje "No hay turnos para este día"
```
