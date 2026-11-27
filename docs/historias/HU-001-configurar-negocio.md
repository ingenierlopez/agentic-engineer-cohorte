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
- El negocio tiene de 1 a 3 empleadas (PRD §3).
- Las empleadas no tienen cuenta propia (PRD §6).
- No hay descanso entre citas (BR-01) ni anticipación mínima para reservar (BR-02).
- Los horarios usan la zona horaria del negocio (BR-08).
- El orden en que Laura agrega a las empleadas es el último desempate al asignar un turno (BR-09).

## Criterios de aceptación

```gherkin
Escenario: Configurar horario, servicio y empleadas
  Dado que Laura ya entró a su cuenta
  Cuando configura el horario de atención de 09:00 a 18:00
  Y crea el servicio "Corte" con duración de 30 minutos
  Y agrega las empleadas "Marta" y "Sofía"
  Entonces el enlace de reserva del negocio ofrece "Corte" con "Marta" y "Sofía"
  Y solo muestra horarios entre las 09:00 y las 18:00

Escenario: Servicio sin duración
  Dado que Laura ya entró a su cuenta
  Cuando intenta crear el servicio "Tinte" sin indicar su duración
  Entonces el servicio no se guarda
  Y se muestra el mensaje "Indica la duración del servicio"
```
