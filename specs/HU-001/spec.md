# Spec · HU-001 · Configurar el negocio

Fuente: `docs/prd.md` (§5, reglas BR-01 a BR-24) y `docs/historias/HU-001-configurar-negocio.md`. Spec viva: cambia en el mismo PR que el código.

## 1. Contexto

Laura configura el horario de atención por día de la semana, los servicios con su duración y las empleadas de su negocio.
Sin esta configuración el enlace de reserva no puede ofrecer horarios reales: es la base de HU-003 y HU-005.
También puede desactivar servicios y empleadas sin perder los turnos ya reservados.

## 2. Criterios de aceptación

Copiados de la historia, sin cambios.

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
```

## 3. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| HU001-R01 | Solo Laura, con su acceso (HU-002), configura el negocio. | PRD §5, historia |
| HU001-R02 | Hay un enlace de reserva por negocio. | PRD §5 |
| HU001-R03 | El horario de atención se define por día de la semana (lunes a domingo). Cada día está cerrado o tiene un solo tramo, con apertura y cierre. | BR-13 |
| HU001-R04 | Todas las empleadas activas atienden en el horario del negocio; no hay horario por empleada. | BR-14 |
| HU001-R05 | Horas y fechas se interpretan y se guardan en la zona horaria del negocio. | BR-08 |
| HU001-R06 | Un servicio necesita una duración en minutos mayor que 0. | BR-22 |
| HU001-R07 | Cambiar la duración de un servicio no altera los turnos existentes; aplica a las reservas nuevas. | BR-18 |
| HU001-R08 | Cambiar el horario de atención no altera los turnos existentes, aunque queden fuera; aplica a las reservas nuevas. | BR-21 |
| HU001-R09 | No hay límite de empleadas. Se guarda el orden en que Laura las agrega: es el último desempate de la asignación (BR-09) y el orden de la agenda (BR-19). | BR-17, BR-09, BR-19 |
| HU001-R10 | Un servicio desactivado deja de ofrecerse en reservas nuevas; sus turnos existentes se mantienen y siguen en la agenda. | BR-17 |
| HU001-R11 | Una empleada desactivada deja de ofrecerse. Sus turnos futuros, en orden de fecha y hora, pasan a una empleada activa libre a esa hora, con el criterio de BR-09. Si no hay ninguna libre, el turno se queda con ella y la agenda lo marca "(sin reasignar)". | BR-17 |
| HU001-R12 | El enlace de reserva ofrece solo servicios y empleadas activos, y horarios que cumplen BR-07 (al menos la mitad del servicio dentro del horario) y BR-10 (minuto a minuto). | BR-07, BR-10, BR-12 |

Nombres: `BR-NN` son reglas del PRD, `HU001-RNN` son reglas de esta spec y `R1…R4` (sin prefijo) son riesgos del PRD §7.

## 4. Contrato

Conceptual: rutas y formato se fijan en `docs/arquitectura.md`. Todas las operaciones exigen el acceso de Laura (HU-002); sin él, se le pide identificarse.

| Operación | Entrada | Salida |
|---|---|---|
| Configurar horario de atención | Para cada día de la semana: cerrado, o apertura y cierre | Horario semanal guardado |
| Crear servicio | Nombre y duración en minutos | Servicio activo |
| Cambiar la duración de un servicio | Servicio y nueva duración en minutos | Servicio con la nueva duración (HU001-R07) |
| Desactivar servicio | Servicio | Servicio inactivo (HU001-R10) |
| Agregar empleada | Nombre | Empleada activa, con su orden de registro (HU001-R09) |
| Desactivar empleada | Empleada | Empleada inactiva y lista de sus turnos futuros: reasignados (a quién) o marcados "(sin reasignar)" (HU001-R11) |

### Errores

Los tests comparan el mensaje exacto.

| Caso | Regla | Mensaje |
|---|---|---|
| Crear o cambiar un servicio sin duración, o con duración de 0 minutos o menos | HU001-R06 | `Indica la duración del servicio` |

Los demás errores de validación no tienen mensaje aprobado: ver Preguntas abiertas.

## 5. Fuera de alcance

- El acceso de Laura y la clave (HU-002) y el alta del negocio, que hace el administrador de Turnos (BR-15).
- Reservar (HU-003), cancelar (HU-004) y ver la agenda (HU-005).
- Pausas, fechas especiales, vacaciones y ausencias de una empleada: Should "Bloquear horarios o días".
- Horario propio por empleada (BR-14), cuentas de empleadas y varias sedes (Won't).

## 6. Preguntas abiertas

No salen del PRD ni de la historia. Cada una necesita una decisión del autor.

1. **Horario inválido:** si el cierre es igual o anterior a la apertura (por ejemplo, de 18:00 a 09:00), ¿se rechaza? ¿Con qué mensaje?
2. **Nombres:** ¿un servicio o una empleada pueden tener el nombre vacío o repetido? ¿Con qué mensaje se rechaza?
3. **Reactivar:** ¿Laura puede volver a activar un servicio o una empleada desactivados?
4. **Editar:** ¿Laura puede cambiar el nombre de un servicio o una empleada?
5. **Zona horaria:** ¿quién la fija, el administrador al dar de alta el negocio o Laura? ¿Hay un valor por defecto (por ejemplo, Bogotá)?
6. **Dirección del enlace de reserva:** ¿quién la define y qué forma tiene (por ejemplo, `turnos.app/peluqueria-laura`)?
7. **Negocio incompleto:** ¿qué ve Ana en el enlace si no hay servicios o empleadas activos, o si todos los días están cerrados?
8. **Duración máxima:** ¿hay un tope para la duración de un servicio?
