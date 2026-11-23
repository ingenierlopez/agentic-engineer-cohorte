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
  Cuando se identifica con su acceso
  Entonces ve su agenda y su configuración

Escenario: Una persona sin acceso intenta ver la agenda
  Dado que Ana no tiene acceso de dueña
  Cuando abre la dirección de la agenda del día
  Entonces no ve ninguna cita
  Y se le pide identificarse
```

> El método de acceso (clave, enlace por correo) sigue sin decidir; los escenarios no lo fijan.
