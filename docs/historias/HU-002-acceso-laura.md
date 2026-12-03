# HU-002 · Acceso de Laura

**Historia:** Como Laura, dueña de la peluquería, quiero entrar con un acceso simple, para que solo yo vea y cambie mi agenda y mi configuración.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 1).
- **Depende de:** que el administrador de Turnos haya dado de alta el negocio (BR-15).
- **Habilita:** HU-001 y HU-005.

## Notas

- Solo Laura ve la agenda completa de todas las empleadas (PRD §5).
- Las empleadas y los clientes no tienen cuenta ni login (PRD §6).
- Laura entra con una clave (BR-04).
- El administrador de Turnos le entrega la clave inicial y se la restablece si la olvida; no hay registro propio ni recuperación por correo (BR-15).
- La sesión dura 30 días en una cookie `httpOnly` y Laura puede cerrarla (supuesto S2, aprobado en la clase 6 con la opción de salir).
- Cada negocio tiene su propia pantalla de acceso, con su nombre corto en la dirección; Laura solo escribe la clave. Si el administrador restablece la clave, se cierran las sesiones abiertas (decisiones de la clase 6).

## Criterios de aceptación

```gherkin
Escenario: Laura entra a su cuenta
  Dado que Laura es la dueña de la peluquería
  Y existe un turno de Ana el 2 de diciembre a las 10:00 con "Marta"
  Cuando Laura se identifica con su acceso
  Entonces ve la agenda del 2 de diciembre con el turno de Ana a las 10:00
  Y puede abrir la configuración del negocio

Escenario: Una persona sin acceso intenta ver la agenda
  Dado que existe un turno de Luis el 2 de diciembre a las 09:30 con "Sofía"
  Y Ana no tiene acceso de dueña
  Cuando Ana abre la dirección de la agenda del 2 de diciembre
  Entonces no ve el turno de Luis de las 09:30
  Y se le pide identificarse

Escenario: Clave incorrecta
  Dado que Laura es la dueña de la peluquería
  Cuando se identifica con una clave equivocada
  Entonces no ve la agenda
  Y se muestra el mensaje "Clave incorrecta"

Escenario: Laura cierra sesión
  Dado que Laura ya entró a su cuenta
  Cuando cierra sesión
  Entonces vuelve a la pantalla de acceso
  Y si abre la dirección de la agenda del 2 de diciembre se le pide identificarse
```
