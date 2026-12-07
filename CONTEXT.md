# CONTEXT.md

Memoria del proyecto entre clases. El agente lee la sección **Estado actual** al iniciar (desde la clase 5, con un hook). Mantenla corta.

## Estado actual

| Campo | Valor |
|---|---|
| Producto | Turnos |
| Clase en curso | 7 · Despliegue |
| Última clase completada | 6 · Construcción dirigida y calidad |
| Fecha | 2026-12-07 |
| Siguiente paso | Fusionar el PR de cierre de la clase 6, abrir `clase-07-despliegue` y llevar `npm test` y `npx playwright test` al pipeline como puertas (hallazgo 4 del revisor) |
| Progreso | 6 / 7 |

---

## Mi perfil

- Rol actual y experiencia: _(p. ej., backend 3 años, frontend 1 año)_
- Lo que quiero lograr en la cohorte: _(una frase)_
- Horas por semana fuera de clase: _(número)_

## Stack

Por defecto: Next.js + TypeScript, Vitest, Playwright, GitHub Actions, Docker, Terraform, k6. Si cambias algo, enlaza el ADR.

- Almacenamiento: PostgreSQL gestionado, con restricción de exclusión para BR-01 y BR-03 ([ADR 0002](docs/adr/0002-almacenamiento.md)).

## Bitácora

Entradas nuevas **arriba**. No se reescriben las anteriores.

### Clase 6 · Construcción dirigida y calidad · 2026-12-07
- Entregable: HU-002 (acceso de Laura) y HU-003 (reservar un turno) construidas en paralelo con TDD, cada una en su worktree y su PR (#7, #8; mejoras en #10), fusionados por mí en la rama de la clase. Rediseño visual (#11) y E2E con Playwright del flujo principal, horario ocupado y acceso de Laura (#12). Revisión de PR con IA (`.github/workflows/revision-ia.yml`), comprobada con su comentario en el PR #15. `npm test` 84/84 y `npx playwright test` 3/3 en verde. Horas fuera de clase: 6.
- Decisiones: PostgreSQL con Drizzle y migraciones solo al integrar en la rama de la clase ([ADR 0003](docs/adr/0003-cliente-postgres.md)); HU-002 y HU-003 en paralelo en worktrees; rediseño claro con acento violeta; el E2E usa su propia base `turnos_e2e` y el puerto 3100 para no tocar los datos de desarrollo; un solo revisor automático (`revision-ia.yml`), se quitó la revisión genérica de `/install-github-app` (PR #14). "Reservar y verlo en la agenda" espera a HU-005.
- Pendiente (hallazgos del revisor de IA en el PR #15, sin verificar):
  1. El E2E de horario ocupado no cubre la carrera real: el rechazo sale del dominio y la restricción `EXCLUDE` aún no se aplica en el esquema.
  2. `FormularioDeReserva.tsx` puede mostrar el mensaje técnico si la API de horarios no responde JSON.
  3. El aviso de horarios que no cargan y el rediseño visual no están en ninguna spec.
  4. El E2E no corre en CI: los resultados solo se verificaron en local (clase 7).
- Limpieza: quitar los worktrees `turnos-hu002` y `turnos-hu003`, y la rama local `chore/quitar-revision-generica`.

### Clase 5 · Taller agéntico · 2026-12-02
- Entregable: harness completo (subagente `revisor` de solo lectura, skill `/cierre-de-clase`, hooks con 35 casos en verde que bloquean commits en `main`, MCP `playwright` conectado) y HU-001 construida con TDD: 19 tests en verde en `tests/unit/hu-001.test.ts` (uno por cada uno de los 10 escenarios Gherkin y 9 de reglas) y dominio en `src/dominio` (PR #5). La prueba de fuego (`<` → `<=` en el solapamiento) hace fallar los tests. ADR 0002 de almacenamiento.
- Decisiones: reglas BR-25 a BR-31 para cerrar las preguntas de HU-001; TDD en rojo → verde → revisión; del revisor se aplicaron solo los hallazgos altos (no hubo) y después se cubrieron los tres medios con tests; la duración de un servicio es un número entero de minutos (HU001-R06); el id del turno es un UUID; `Negocio.desactivarEmpleada` sigue pública porque el `Negocio` no conoce la `Agenda` (`docs/dominio.md` §3); almacenamiento en PostgreSQL gestionado con restricción de exclusión ([ADR 0002](docs/adr/0002-almacenamiento.md)); en la clase 6 se construyen en paralelo HU-002 (acceso) y HU-003 (reservar), las únicas sin dependencias pendientes. HU-002 solo crea archivos nuevos para no chocar con HU-003.
- Pendiente: nada de la clase 5. Lo que sigue es de la clase 6 (ver "Siguiente paso").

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
