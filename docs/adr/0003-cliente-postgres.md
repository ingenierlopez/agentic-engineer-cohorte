# ADR 0003 · Cliente de PostgreSQL y migraciones: Drizzle

## Estado

Aceptado · 2026-12-02

## Contexto

- El ADR 0002 eligió PostgreSQL y dejó abierto con qué cliente se consulta y cómo se migra el esquema.
- La restricción de exclusión que impide turnos solapados (`EXCLUDE USING gist` con `btree_gist` y rangos `tstzrange`) tiene que poder escribirse tal cual.
- La app corre en Vercel y en Docker (clase 7): el cliente no puede depender de binarios nativos ni de un paso de generación pesado.
- En la clase 6, dos agentes construyen HU-002 y HU-003 a la vez, cada uno en su worktree. Si los dos tocan el mismo archivo de esquema o generan migraciones, chocan al integrar.

## Decisión

- **Drizzle ORM** con el driver **`pg`** (node-postgres) para consultar, y **drizzle-kit** para generar y aplicar migraciones (`npm run db:generar`, `npm run db:migrar`).
- El esquema vive en `src/datos/esquema/`, un archivo por dueño:

| Archivo | Dueño | Contenido |
|---|---|---|
| `negocio.ts` | Compartido (preparación de la clase 6) | Tabla `negocios`. Las historias la referencian, no la cambian. |
| `acceso.ts` | HU-002 | Clave como hash y sesiones |
| `agenda.ts` | HU-003 | Configuración del negocio y turnos |
| `index.ts` | Compartido | Ya reúne los tres archivos: nadie lo edita |

- La conexión está en `src/datos/conexion.ts` y lee `DATABASE_URL`. En local, Postgres 17 corre con `docker compose up -d` y `.env` se copia de `.env.example`.
- **Regla de migraciones:** nunca se generan dentro de un worktree. Al integrar cada historia en la rama de la clase, se genera su migración, una tras otra. La restricción de exclusión de HU-003 se agrega a mano a su migración.
- `src/dominio` no importa nada de `src/datos`: las route handlers traducen entre los dos.

## Alternativas consideradas

| Alternativa | Por qué no |
|---|---|
| Prisma | No soporta restricciones de exclusión ni `tstzrange`: habría que usar tipos no soportados y SQL a mano igualmente. Cliente más pesado y paso de generación extra en Docker. |
| Kysely | Buenos tipos, pero las tablas se tipan a mano o con una herramienta aparte, y los agentes lo conocen menos. |
| `pg` con SQL a mano | Control total, pero sin tipos que salgan del esquema y con más riesgo de que cada agente arme sus consultas a su manera. |

## Consecuencias

**Positivas**

- Consultas con tipos que salen del esquema, que es lo que más ayuda a dos agentes trabajando a la vez.
- Las migraciones son SQL legible: la restricción de exclusión se revisa en el PR como una línea de SQL.
- Con un archivo de esquema por historia, los worktrees no editan el mismo archivo.

**Negativas**

- Drizzle no modela restricciones de exclusión: esa parte es SQL a mano y hay que recordarla si se regenera la migración.
- drizzle-kit arrastra una versión vieja de `esbuild` con un aviso de seguridad moderado (servidor de desarrollo de esbuild). Es una herramienta solo de desarrollo y no levanta ese servidor; se revisa en la clase 7. `npm audit fix --force` no sirve: bajaría drizzle-kit a 0.18.
- Las migraciones se generan al integrar, no al construir: el agente de cada historia prueba su esquema solo con `drizzle-kit push` contra su base local, sin guardar migraciones.
