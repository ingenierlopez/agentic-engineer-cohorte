# HU-002 · Acceso de Laura

**Historia:** Como Laura, dueña de la peluquería, quiero entrar con un acceso simple, para que solo yo vea y cambie mi agenda y mi configuración.

## Prioridad y dependencias

- **Prioridad:** Must (bloque 1).
- **Depende de:** ninguna.
- **Habilita:** HU-001 y HU-005.

## Notas

- Solo Laura ve la agenda completa de todas las empleadas (PRD §5).
- Las empleadas y los clientes no tienen cuenta ni login (PRD §6).
- Pendiente de definir: el método de acceso (por ejemplo, clave o enlace por correo) y su seguridad (PRD §7).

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
```

> El método de acceso (clave, enlace por correo) sigue sin decidir; los escenarios no lo fijan.
