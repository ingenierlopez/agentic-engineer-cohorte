# CONTEXT.md

Memoria del proyecto entre clases. El agente lee la sección **Estado actual** al iniciar (desde la clase 5, con un hook). Mantenla corta.

## Estado actual

| Campo | Valor |
|---|---|
| Producto | _(nombre de tu producto)_ |
| Clase en curso | 2 · Tu entorno y tu producto |
| Última clase completada | — |
| Fecha | _(AAAA-MM-DD)_ |
| Siguiente paso | Completar la ficha de la idea |
| Progreso | 1 / 7 |

---

## Mi perfil

- Rol actual y experiencia: _(p. ej., backend 3 años, frontend 1 año)_
- Lo que quiero lograr en la cohorte: _(una frase)_
- Horas por semana fuera de clase: _(número)_

## Stack

Por defecto: Next.js + TypeScript, Vitest, Playwright, GitHub Actions, Docker, Terraform, k6. Si cambias algo, enlaza el ADR.

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### Clase 3 · Tu PRD con IA · 2026-11-22
- Entregable: `docs/prd.md` con 7 secciones y 5 Must (PR #3), 5 historias con criterios Gherkin en `docs/historias/` y revisión de la spec con nota C en `docs/spec-review.md`.
- Decisiones: el acceso de Laura entra como Must; máximo 5 Must, por eso "ver horarios libres" y "reservar" se fusionaron en HU-003.
- Pendiente: reglas de negocio abiertas (descanso entre citas, anticipación mínima, método de acceso de Laura, seguridad del enlace de cancelación, reservas simultáneas) y el laboratorio del crítico del PRD.

### Clase 2 · Tu entorno y tu producto · 2026-11-22
- Entregable: entorno verificado (`gh` autenticado como `ingenierlopez`) y `docs/ficha-idea.md` con 6 secciones, commit `fb0ca4f` en `clase-02-entorno-producto`.
- Pendiente: ese commit aún no está en `main` (solo tiene `49accc8`); `turnos-ensayo/` sigue sin versionar.
- Siguiente paso: abrir el PR de la rama a `main` para que lo fusiones tú y seguir con el PRD.

```
### Clase N · Título · AAAA-MM-DD
- Entregable: …
- Decisiones: … (enlace al ADR si aplica)
- Aprendí: …
- Pendiente: …
```
