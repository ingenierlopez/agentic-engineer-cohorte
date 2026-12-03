# Spec · HU-002 · Acceso de Laura

Fuente: `docs/prd.md` (§5, BR-04, BR-15, BR-24), `docs/historias/HU-002-acceso-laura.md`, `docs/dominio.md` §2 y el supuesto S2 de `docs/spec-review.md`, aprobado en la clase 6 con la opción de cerrar sesión. Spec viva: cambia en el mismo PR que el código.

## 1. Contexto

Laura entra con una clave para ver su agenda y configurar su negocio. Nadie más tiene cuenta: ni las empleadas ni los clientes.
El administrador de Turnos le entrega la clave inicial y se la restablece si la olvida, fuera de la app.
Es la puerta de todo lo que hace Laura: HU-001 (configurar) y HU-005 (agenda) dependen de esta historia.

Mientras HU-005 no exista, la página a la que llega Laura al entrar es provisional: lo que se prueba aquí es que sin acceso no se ven datos y que con acceso sí se llega.

## 2. Criterios de aceptación

Copiados de la historia, sin cambios.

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

## 3. Reglas de negocio

| ID | Regla | Origen |
|---|---|---|
| HU002-R01 | Solo la dueña tiene acceso. Las empleadas y los clientes no tienen cuenta ni login. | PRD §5 y §6 |
| HU002-R02 | Laura entra con una clave. Si la clave no coincide, o está vacía, no entra y ve el mensaje "Clave incorrecta". | BR-04 |
| HU002-R03 | La clave inicial la entrega el administrador de Turnos y la restablece si Laura la olvida, fuera de la app. No hay registro propio, ni recuperación por correo, ni cambio de clave desde la app. | BR-15 |
| HU002-R04 | La clave se guarda como hash, nunca en texto plano. Comparar la clave nunca la escribe en logs ni en respuestas. | `docs/dominio.md` §2, S2 |
| HU002-R05 | Con la clave correcta, Laura recibe una sesión en una cookie `httpOnly` que dura 30 días. | S2 |
| HU002-R06 | Sin una sesión válida, las páginas y la API de Laura (agenda y configuración) no muestran ningún dato del negocio y piden identificarse. | PRD §5, historia |
| HU002-R07 | Laura puede cerrar sesión: la sesión deja de valer y vuelve a la pantalla de acceso. | S2 (aprobada con salir) |
| HU002-R08 | Al entrar, Laura llega a la agenda del día de hoy y desde ahí puede abrir la configuración del negocio. | BR-24, historia |
| HU002-R09 | Cada negocio tiene su propia pantalla de acceso, identificada por su nombre corto (el mismo del enlace de reserva, BR-29). Laura solo escribe la clave. El administrador le entrega esa dirección junto con la clave. La sesión vale solo para ese negocio. | Decisión de la clase 6, BR-15, BR-29 |
| HU002-R10 | Cuando el administrador restablece la clave, todas las sesiones abiertas de ese negocio dejan de valer. | Decisión de la clase 6 |

Nombres: `BR-NN` son reglas del PRD, `HU002-RNN` son reglas de esta spec y `R1…R4` (sin prefijo) son riesgos del PRD §7.

## 4. Contrato

Conceptual: rutas y formato se fijan en `docs/arquitectura.md`.

| Operación | Entrada | Salida |
|---|---|---|
| Identificarse | Nombre corto del negocio (de la dirección) y clave | Sesión de 30 días para ese negocio y paso a la agenda de hoy (HU002-R05, HU002-R08, HU002-R09), o el error "Clave incorrecta" (HU002-R02) |
| Cerrar sesión | Sesión actual | Sesión inválida y paso a la pantalla de acceso del negocio (HU002-R07) |
| Comprobar acceso | Cualquier petición a una página o a la API de Laura | Si la sesión es válida, es de ese negocio y es posterior al último restablecimiento de la clave, sigue; si no, ningún dato y se le pide identificarse (HU002-R06, HU002-R09, HU002-R10) |

### Rutas

Fijadas al construir HU-002. `[negocio]` es el nombre corto (HU002-R09).

| Ruta | Qué hace | Regla |
|---|---|---|
| `GET /n/[negocio]/acceso` | Pantalla de acceso: solo pide la clave y no muestra el nombre del negocio. Con `?error=1` muestra `Clave incorrecta` | HU002-R02, R09 |
| `POST /api/n/[negocio]/sesion` | Identificarse. Formulario con el campo `clave`. Responde 303 a `/n/[negocio]/agenda` con la cookie `turnos_sesion` (`httpOnly`, `SameSite=Lax`, `Secure` en producción, 30 días), o 303 a `/n/[negocio]/acceso?error=1` | HU002-R02, R05, R08 |
| `POST /api/n/[negocio]/salir` | Cerrar sesión: borra la sesión guardada y la cookie, y responde 303 a `/n/[negocio]/acceso` | HU002-R07 |
| `GET /n/[negocio]/agenda` | **Provisional** hasta HU-005: agenda de hoy, enlace a configuración y «Cerrar sesión» | HU002-R06, R08 |
| `GET /n/[negocio]/configuracion` | **Provisional** hasta que exista la pantalla de HU-001 | HU002-R06 |

Comprobar acceso en dos pasos:

- `src/proxy.ts`: si una ruta de Laura (`/n/[negocio]/agenda…`, `/n/[negocio]/configuracion…` y lo mismo bajo `/api`) llega sin cookie, redirige al acceso del negocio. En la API responde `401` sin cuerpo.
- Cada página o handler de Laura llama a `src/app/n/[negocio]/sesion.ts`, que valida contra la base de datos el negocio, el vencimiento y el restablecimiento. Las páginas muestran sus datos solo dentro de un `<Suspense>`, después de esa comprobación, como pide `cacheComponents`.

Almacenamiento (`src/datos/esquema/acceso.ts`):

- `claves_de_negocio`: `negocio_id`, `hash` (`scrypt$<sal>$<hash>`) y `restablecida_en`.
- `sesiones`: `id` (SHA-256 del token de la cookie; el token no se guarda), `negocio_id`, `creada_en` y `expira_en`.

### Errores

Los tests comparan el mensaje exacto.

| Caso | Regla | Mensaje |
|---|---|---|
| La clave no coincide o está vacía | HU002-R02 | `Clave incorrecta` |
| El nombre corto de la dirección no es de ningún negocio | HU002-R09 | `Clave incorrecta` (no se revela si el negocio existe) |

Sin sesión no hay mensaje de error: se lleva a la pantalla de acceso (HU002-R06).

## 5. Fuera de alcance

- La agenda del día (HU-005) y la configuración del negocio (HU-001) en sí: aquí solo se protege el acceso a ellas.
- El alta del negocio y la entrega o el restablecimiento de la clave, que hace el administrador fuera de la app (BR-15).
- Cuentas de empleadas y clientes (Won't).
- Cambiar la clave desde la app y recuperarla por correo (BR-15).
- Limitar los intentos fallidos de clave: decidido fuera del MVP. Ver riesgo en §6.

## 6. Riesgos y preguntas abiertas

**Riesgo**

- **Clave adivinada a fuerza de intentos.** No se limitan los intentos fallidos, y la pantalla de acceso es pública. Se revisa en la clase 7, con la revisión de seguridad (OWASP).

**Pendiente para después**

- **Script del administrador para poner o restablecer la clave** (BR-15). Fuera de alcance aquí (§5), pero sin él nadie puede entrar hasta que alguien inserte el hash a mano en `claves_de_negocio`. Debe guardar `hashDeClave(clave)` de `src/dominio/acceso.ts` y poner `restablecida_en = now()`, lo que cierra las sesiones abiertas (HU002-R10). Decidido en la clase 6: se anota y se hace después.
- La migración de `claves_de_negocio` y `sesiones` se genera al integrar en la rama de la clase (ADR 0003).

**Preguntas abiertas**

Ninguna por ahora. Las dos de la primera versión se decidieron en la clase 6 como HU002-R09 (acceso por negocio) y HU002-R10 (restablecer la clave cierra las sesiones). Si aparece una al construir, se agrega aquí en el mismo PR.
