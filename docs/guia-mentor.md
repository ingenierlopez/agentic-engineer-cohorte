# Guía para el mentor

Cómo dictar las clases 2–7 de la cohorte en **2 horas** cada una.

## Estructura de cada clase

| Bloque | Tiempo | Qué se hace | En la guía |
|---|---|---|---|
| Arranque | 5 min | Todos corren `iniciar-clase` y abren Claude Code | "0. Arranque" |
| Conceptos | 20 min | Un concepto por diapositiva, con un ejemplo del producto Turnos | "Conceptos clave" |
| Demo + construcción | 75 min | Haces cada paso en vivo con Turnos; ellos lo aplican a su producto | "Paso a paso" |
| Verificación | 10 min | Cada uno comprueba su entregable con los comandos de la guía | "Verificación" |
| Cierre y tarea | 10 min | Commit, PR y lo que queda para el laboratorio | "Cierre" |
| *Miércoles:* dudas | +30 min | Preguntas abiertas, sin tema nuevo | — |

**Control del tiempo:** cada paso trae su minutaje. Si a los 60 min de demo no llegaste al último paso, salta a la verificación con lo que haya y mueve el resto a **⏩ Laboratorio**. Lo que nunca se recorta es el **entregable**: es la entrada de la clase siguiente.

## Antes de cada clase

- Abre la presentación de la clase en `docs/presentaciones/`: sigue el mismo orden que la guía y trae notas del orador.
- Ensaya la guía completa con Turnos en una rama aparte y **cronométrala**.
- **Deja un tag por paso** (`git tag c04-paso3`) para rescatarte si algo falla en vivo: `git switch -c rescate c04-paso3`.
- Corre `./scripts/verificar-entorno.sh` en la máquina de la demo.
- Graba la sesión (ver la configuración de grabación de Meet de la organización).

## Durante la clase

- **Una idea por estudiante:** su propio producto. Si alguien no tiene idea en la clase 2, que use Turnos y la cambie después.
- **Prompts visibles:** cada guía trae los prompts. Pégalos tal cual para que todos obtengan resultados parecidos.
- **Plan mode primero** (`Shift + Tab`) en cualquier paso que toque varios archivos.
- **Lee en voz alta lo que hace el agente:** así aprenden a detectar cuándo se desvía.
- Si alguien se atrasa, que siga desde tu tag y lo complete en el laboratorio. No detengas a todos.

## Reglas que no se negocian

1. **El merge lo hace la persona**, no el agente.
2. **Ningún secreto en el repo.** Si alguien sube una clave, se rota de inmediato. Borrar el commit no basta.
3. **Nada sin verificar:** "el agente dice que funciona" no es evidencia. Lo es una prueba que pasa o una captura.

## Evaluación sugerida

| Criterio | Peso |
|---|---|
| Entregable de cada clase completo y verificado | 50 % |
| Historial de commits limpio (pequeños, en español, con prefijo) | 20 % |
| PR con descripción y revisión del agente | 20 % |
| Bitácora de `CONTEXT.md` al día | 10 % |

## Material de apoyo

- El repositorio completo de 15 sesiones (`agentic-engineer-clases`) tiene versiones más profundas de casi todos los temas. Úsalo si un estudiante avanzado pide más.
- `referencia/harness/` es la solución de la clase 5.
