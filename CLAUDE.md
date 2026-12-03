# CLAUDE.md

> Plantilla inicial. En la **clase 2** la completas con tu producto y la vas mejorando en cada clase.

## Producto
- Nombre: Turnos
- En una frase: Evita que se crucen los horarios de las citas que hoy se agendan por WhatsApp, para dueños de peluquerías y consultorios pequeños (1 a 3 empleados): el cliente reserva un horario libre desde un enlace y el dueño ve su agenda del día.
- Fuentes de verdad, en este orden: `docs/ficha-idea.md` → `docs/prd.md` → `specs/` → `docs/adr/`.

## Cómo trabajamos
- Explica antes de cambiar código: qué harás y por qué.
- Si el cambio toca varios archivos, propón un plan y espera mi "ok".
- Construye solo lo de la clase actual (guía en `docs/clases/`). Si algo es de otra clase, anótalo y no lo hagas.
- No inventes requisitos: si algo no está en el PRD o la spec, pregúntame.

## Código
- Lee `AGENTS.md` antes de escribir código de Next.js: la versión instalada puede ser más nueva que lo que conoces.
- El dominio va en `src/dominio`, en TypeScript puro y sin depender de Next ni del almacenamiento (ver `docs/dominio.md`).
- La UI va en `src/app`; la API, en sus route handlers. Arquitectura en `docs/arquitectura.md`, decisiones en `docs/adr/`.
- Los datos van en `src/datos` (Drizzle sobre PostgreSQL, ADR 0003). Cada historia edita solo su archivo de `src/datos/esquema/`. Las migraciones se generan solo al integrar en la rama de la clase, nunca en un worktree.

## Git
- Trabaja en la rama de la clase (`clase-NN-slug`). Nunca hagas commit en `main`.
- Commits pequeños, en español, con prefijo: `feat:`, `fix:`, `docs:`, `test:`, `chore:`.
- No hagas merge ni push a `main`: los PR los fusiono yo.

## Idioma
Español, Markdown limpio.
