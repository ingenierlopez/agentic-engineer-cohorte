# ADR 0002 · Almacenamiento: PostgreSQL gestionado

## Estado

Aceptado · 2026-12-02

## Contexto

- Turnos guarda la configuración de cada negocio (horario, servicios, empleadas, clave como hash) y sus turnos, con nombre y teléfono del cliente sin plazo de borrado (BR-06).
- **BR-01 y BR-03:** dos turnos reservados de la misma empleada no se solapan, y si dos reservas compiten por el mismo horario gana la que se confirma primero. La `Agenda` debe guardarse de forma atómica (`docs/dominio.md` §3).
- En la clase 7 la app se publica en **Vercel**, que no conserva archivos entre ejecuciones y puede correr varias instancias a la vez, y también en **Docker** con Terraform (ambientes de pruebas y producción).
- El MVP son 5 negocios piloto: el volumen es pequeño, pero la regla de no solapamiento no admite excepciones.

## Decisión

- **PostgreSQL** como almacenamiento, en un proveedor gestionado con capa gratuita para Vercel y en un contenedor de Postgres para Docker y desarrollo local. El proveedor concreto se elige al desplegar (clase 7).
- El no solapamiento también lo garantiza la base de datos, con una **restricción de exclusión** sobre los turnos reservados: misma empleada y rangos de horario que se cruzan (`EXCLUDE USING gist (empleada_id WITH =, horario WITH &&) WHERE (estado = 'reservado')`, con la extensión `btree_gist`).
- El horario del turno es un rango semiabierto `[inicio, fin)`: un turno puede empezar justo cuando termina otro (BR-01, sin descanso), igual que en `src/dominio`.
- Las horas se guardan como `timestamptz` y se interpretan en la zona horaria del negocio, America/Bogota (BR-08, BR-27).
- El dominio no cambia: `src/dominio` sigue sin depender del almacenamiento. Las route handlers leen y guardan por medio de un adaptador fuera del dominio.

## Alternativas consideradas

| Alternativa | Por qué no |
|---|---|
| SQLite alojado (libSQL) | Funciona en Vercel y es simple, pero no tiene restricción de exclusión: el no solapamiento dependería solo del código dentro de la transacción. |
| SQLite en archivo | No funciona en Vercel (los datos se pierden en cada despliegue) y obligaría a publicar solo con Docker. |
| Memoria o archivo JSON | No hay atomicidad entre instancias ni persistencia: incumple BR-03. Sirve solo para tests. |

## Consecuencias

**Positivas**

- BR-01 y BR-03 quedan garantizadas por la base aunque haya varias instancias: si dos reservas compiten, la segunda viola la restricción y se traduce a "Ese horario ya está ocupado".
- La misma base corre en Vercel, en Docker y en local, con distinta cadena de conexión.
- La regla de dominio y la restricción de la base dicen lo mismo, así que los tests de Vitest y los de integración se respaldan.

**Negativas**

- Un servicio externo más: cuenta, cadena de conexión como secreto y límites de la capa gratuita.
- Desarrollar y correr las pruebas de integración necesita Postgres levantado (contenedor).
- Falta decidir el cliente o el ORM y cómo se manejan las migraciones; se decide al construir la primera historia que guarda datos (HU-002 o HU-003), en su PR.
