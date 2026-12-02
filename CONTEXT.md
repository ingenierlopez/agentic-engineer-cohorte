# CONTEXT.md

Memoria del proyecto entre clases. El agente lee la sección **Estado actual** al iniciar (desde la clase 5, con un hook). Mantenla corta.

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Turnos |
| Clase en curso | 5 · Taller agéntico |
| Última clase completada | 4 · Especificación y arquitectura |
| Fecha | 2026-12-02 |
| Siguiente paso | Fusionar el PR #4 y construir HU-001 con TDD desde `specs/HU-001/spec.md` |
| Progreso | 4 / 7 |

---

## Mi perfil

- Rol actual y experiencia: _(p. ej., backend 3 años, frontend 1 año)_
- Lo que quiero lograr en la cohorte: _(una frase)_
- Horas por semana fuera de clase: _(número)_

## Stack

Por defecto: Next.js + TypeScript, Vitest, Playwright, GitHub Actions, Docker, Terraform, k6. Si cambias algo, enlaza el ADR.

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### Clase 4 · Especificación y arquitectura · 2026-12-02
- Entregable: specs vivas de HU-001 y HU-003 en `specs/`, `docs/dominio.md` (glosario, agregados `Negocio` y `Agenda`, eventos), `docs/arquitectura.md` (C4 niveles 1 y 2 en Mermaid), `docs/adr/0001-stack.md` y esqueleto Next.js que compila (PR #4).
- Decisiones: reglas de negocio BR-01 a BR-24 en el PRD; stack Next.js + TypeScript, Vitest y Playwright en una sola app (ADR 0001); un solo contexto delimitado en el MVP; `Servicio` es entidad y el turno guarda su propia duración (BR-18).
- Aprendí: separar el dominio (`src/dominio`) de Next permite probar las reglas sin servidor; la `Agenda` como agregado atómico resuelve BR-03.
- Pendiente: 8 preguntas abiertas de la spec de HU-001 (horario inválido, nombres, reactivar, editar, zona horaria, forma del enlace, negocio incompleto, duración máxima); ADR 0002 de almacenamiento; specs de HU-002, HU-004 y HU-005.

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
