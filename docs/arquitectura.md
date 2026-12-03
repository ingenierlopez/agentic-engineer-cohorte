# Arquitectura de Turnos (C4)

Fuente: `docs/prd.md`, `docs/dominio.md` y `docs/adr/`. Solo el MVP: nada de lo que está en "Fuera del MVP" (PRD §6).

## Nivel 1 · Contexto

```mermaid
flowchart LR
  cliente([Clienta / cliente<br/>Ana]) -->|reserva y cancela<br/>desde el celular, sin cuenta| turnos[Turnos<br/>sistema de reservas]
  duenia([Dueña del negocio<br/>Laura]) -->|configura el negocio<br/>y ve su agenda, con clave| turnos
  admin([Administrador de Turnos]) -.->|da de alta el negocio<br/>y entrega la clave, fuera de la app| turnos
```

- Hay tres personas y ningún sistema externo: el MVP no envía SMS, WhatsApp ni correo (recordatorios y avisos están fuera).
- Ana usa el enlace de reserva del negocio y el enlace de su reserva; no tiene cuenta. Laura entra con su clave.
- El administrador no tiene pantalla: actúa con un script o directamente sobre los datos (BR-15), por eso la línea es punteada.

## Nivel 2 · Contenedores

```mermaid
flowchart LR
  cliente([Clienta / cliente]) -->|HTTPS| web
  duenia([Dueña]) -->|HTTPS| web
  admin([Administrador]) -.->|script| datos

  subgraph app[Aplicacion Next.js, un solo despliegue]
    web[App web<br/>paginas en src/app]
    api[API<br/>route handlers]
    dominio[Dominio<br/>src/dominio, TypeScript puro]
  end

  web -->|fetch JSON| api
  api --> dominio
  api -->|lee y guarda| datos[(PostgreSQL<br/>ADR 0002)]
```

- Es una sola aplicación Next.js (ADR 0001): las páginas, la API y el dominio se despliegan juntos. Para un MVP con 5 negocios piloto no hace falta separar servicios.
- La API valida el acceso de Laura y traduce HTTP ↔ dominio. Las reglas (solapamiento, horario de atención, asignación, mensajes de error) viven en `src/dominio`, sin depender de Next ni del almacenamiento, para probarlas con Vitest.
- El almacenamiento es PostgreSQL (ADR 0002). Una restricción de exclusión impide que dos turnos reservados de la misma empleada se solapen, así que BR-03 (gana quien confirma primero) se cumple aunque haya varias instancias.

## Páginas del MVP

| Página | Quién | Historia |
|---|---|---|
| Acceso (clave), una por negocio | Laura | HU-002 |
| Configuración del negocio | Laura | HU-001 |
| Enlace de reserva del negocio | Ana | HU-003 |
| Enlace de la reserva (ver y cancelar) | Ana | HU-004 |
| Agenda del día | Laura | HU-005 |

Las rutas y el formato de la API se fijan al construir cada historia, en su spec y en el mismo PR que el código. El enlace de reserva del negocio es `/r/<nombre-corto>` (BR-29).

## Decisiones

- [ADR 0001 · Stack del MVP](adr/0001-stack.md)
- [ADR 0002 · Almacenamiento: PostgreSQL gestionado](adr/0002-almacenamiento.md)
- [ADR 0003 · Cliente de PostgreSQL y migraciones: Drizzle](adr/0003-cliente-postgres.md)
