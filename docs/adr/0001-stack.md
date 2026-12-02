# ADR 0001 · Stack del MVP: Next.js con TypeScript, Vitest y Playwright

## Estado

Aceptado · 2026-12-02

## Contexto

- Turnos es una app web: Ana reserva desde el celular con un enlace y Laura ve su agenda en el navegador. No hace falta app móvil ni instalar nada.
- El MVP son 5 historias Must, construidas en 4 bloques con un agente, para 5 negocios piloto.
- Las reglas de negocio (BR-01 a BR-24) tienen mensajes de error exactos que los tests deben comparar, y los criterios Gherkin deben poder probarse de punta a punta.
- El agente trabaja mejor con un stack conocido, tipado y con una sola forma de hacer las cosas.

## Decisión

- **Next.js (App Router) con TypeScript** para la interfaz y la API (route handlers) en una sola aplicación.
- **Vitest** para los tests unitarios del dominio (`src/dominio`).
- **Playwright** para los tests de punta a punta de los escenarios Gherkin.

## Alternativas consideradas

| Alternativa | Por qué no |
|---|---|
| Frontend (React o Vue) y backend separado (Express o NestJS) | Dos proyectos, dos despliegues y un contrato HTTP que mantener a mano. Más trabajo para el MVP sin ganancia con 5 negocios piloto. |
| App móvil (React Native o Flutter) | Ana reserva desde un enlace sin instalar nada; Laura usa el navegador. Una app añade tiendas y versiones sin resolver un dolor del PRD. |
| Jest en lugar de Vitest | Funciona, pero necesita más configuración con TypeScript y ESM, y es más lento. Vitest corre TypeScript directamente. |
| Cypress en lugar de Playwright | Playwright prueba varios navegadores y móvil con la misma API, y corre en paralelo sin costo extra. |

## Consecuencias

**Positivas**

- Un solo repositorio, un solo lenguaje y un solo despliegue.
- El dominio en TypeScript puro se prueba con Vitest sin levantar el servidor.
- Los Gherkin se traducen a tests de Playwright casi uno a uno.
- El esqueleto trae `AGENTS.md` con instrucciones de Next.js para el agente.

**Negativas**

- Next.js cambia rápido: el agente puede proponer APIs viejas. Por eso `CLAUDE.md` le pide leer `AGENTS.md` antes de escribir código de Next.
- La lógica de negocio podría filtrarse a las páginas o a los route handlers. Se evita con la regla: el dominio va en `src/dominio` sin depender de Next.
- El almacenamiento no queda decidido aquí (ADR 0002).
