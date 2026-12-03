# Revisión de spec: Turnos (PRD, historias, specs, dominio y arquitectura)

Fecha: 2026-12-02 · Skill: `evaluate-spec` · Versión evaluada: rama `clase-05-taller-agentico` (commit `62d8aa8`).

Cambios frente a la revisión anterior (`010b2c9`, 2026-11-26, nota C en los 4 bloques por falta de D1):

- **D1 pasa de Falta a Parcial:** existen `docs/dominio.md`, `docs/arquitectura.md` (C4 niveles 1 y 2) y `docs/adr/0001-stack.md`. Solo falta elegir el almacenamiento.
- **T3 avanza:** el esqueleto Next.js existe y compila, pero todavía no hay runner de pruebas.
- **P4 sigue en Cumple:** BR-25 a BR-31 cerraron las 8 preguntas abiertas de `specs/HU-001/spec.md`.
- **Nueva:** spec viva de HU-001.

## Artefactos encontrados

- `docs/ficha-idea.md`, `docs/prd.md` (BR-01 a BR-31), `docs/historias/HU-001` a `HU-005` (37 escenarios), `specs/HU-001/spec.md`, `specs/HU-003/spec.md`, `docs/dominio.md`, `docs/arquitectura.md`, `docs/adr/0001-stack.md`, `AGENTS.md`, `package.json`.
- **No existen:** `design.md`, specs de HU-002, HU-004 y HU-005, `docs/adr/0002-*` (almacenamiento), script `test` en `package.json`.

## 1. Olas

| Ola | Historias | Nota | Justificación |
|---|---|---|---|
| Bloque 1 · Configuración y acceso | HU-001, HU-002 | **C → B** | HU-001 tiene spec completa y sin preguntas abiertas. Falta elegir dónde se guardan los datos (D1) y cómo se guarda la clave y la sesión de Laura (HU-002). Pasa a B si apruebas S1 y S2. |
| Bloque 2 · Reservar | HU-003 | **C → B** | Producto, TDD y spec viva listos; el agregado `Agenda` ya dice dónde vive BR-03. Pasa a B con S1. |
| Bloque 3 · Cancelar | HU-004 | **C → B** | Producto y TDD listos; sin spec viva aún. Pasa a B con S1. |
| Bloque 4 · Agenda del día | HU-005 | **C → B** | Producto y TDD listos; sin spec viva aún. Pasa a B con S1. |

«C → B»: hoy es C porque un crítico (D1) está Parcial por un proveedor sin elegir; con el supuesto S1 aprobado, pasa a B.

## 2. Recomendación

- **Tu PRD está en muy buen estado.** Los 6 criterios de producto cumplen. Las reglas de negocio (31, numeradas, con mensajes exactos y sin contradicciones) son el punto más fuerte.
- **Aprueba S1** (almacenamiento en memoria detrás de una interfaz para la clase 5): las 4 olas suben a **B** sin trabajo de diseño adicional. El ADR 0002 puede llegar después, antes de desplegar (clase 7).
- **Planificar primero el bloque 1 con HU-001**, como pide la clase 5: tiene spec viva completa, sus reglas viven en el agregado `Negocio` y no depende de la base de datos si se usa S1. Para los escenarios «Dado que Laura ya entró a su cuenta», aplicar S2 o simular el acceso en los tests de dominio.

## 3. Evaluación por lente

(*) = crítico.

### Producto

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| P1 (*) Problema y usuario | Cumple | `docs/prd.md` §2 y §3 (Laura, Ana y el administrador) | Validar con 2 o 3 negocios (S1 del PRD). |
| P2 (*) Alcance | Cumple | `docs/prd.md` §5: 5 Must, uno por historia, en 4 bloques | Ninguna. |
| P3 (*) Fuera de alcance | Cumple | `docs/prd.md` §6; `specs/HU-001/spec.md` §5 y `specs/HU-003/spec.md` §5 | Ninguna. |
| P4 (*) Reglas de negocio | Cumple | `docs/prd.md` §5 (BR-01 a BR-31); `specs/HU-001/spec.md` §3 (HU001-R01 a R15); `specs/HU-003/spec.md` §3 (HU003-R01 a R17) | Ninguna. Ver coherencia sobre BR-26 y BR-30. |
| P5 Criterio de éxito | Cumple | `docs/prd.md` §4 (80 % en 60 días, 5 pilotos, cálculo definido) | Confirmar la línea base (S2 del PRD). |
| P6 Decisiones pendientes | Cumple | `docs/prd.md` §7 «Preguntas abiertas» (métrica vs. Should de citas a mano) | Asignar responsable y fecha. |

### TDD

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| T1 (*) Aceptación observable | Cumple | Gherkin en las 5 historias; `specs/HU-001/spec.md` §2 y `specs/HU-003/spec.md` §2 idénticos a sus historias | Ninguna. |
| T2 (*) Casos de prueba | Cumple | Feliz, error y bordes con datos concretos: HU-001 (10), HU-002 (3), HU-003 (16), HU-004 (4), HU-005 (4). Mensajes exactos en las tablas de errores de cada spec | Ninguna. |
| T3 Runner y comando | Parcial | `docs/adr/0001-stack.md` decide Vitest y Playwright; `package.json` no tiene script `test` ni Vitest instalado | Instalar Vitest y agregar `npm test` (clase 5, paso de TDD). |
| T4 Declaración TDD | Parcial | Guía de la clase 5 («Los Gherkin son los tests»); `CLAUDE.md` «Código» no lo dice | Agregar a `CLAUDE.md`: test en rojo antes del código, tests del dominio junto a `src/dominio`. |

### Diseño

| Criterio | Estado | Evidencia | Corrección mínima |
|---|---|---|---|
| D1 (*) Arquitectura | Parcial | `docs/arquitectura.md` (C4 1 y 2), `docs/dominio.md` §2 a §4 (entidades, agregados `Negocio` y `Agenda`, eventos), `docs/adr/0001-stack.md`. Falta el almacenamiento: «por decidir en ADR 0002» | Aprobar S1 ahora; ADR 0002 antes de la clase 7. |
| D2 Contratos | Parcial | Contratos conceptuales en `specs/HU-001/spec.md` §4 y `specs/HU-003/spec.md` §4; solo `/r/<nombre-corto>` está fijado (BR-29) | Fijar rutas y formato JSON en la spec de cada historia al construirla (ver coherencia). |
| D3 design.md | Falta | No existe; el producto tiene interfaz | `design.md` mínimo antes del bloque 2. Sigue abierto: elegir entre cientos de minutos libres (BR-10) frente a «reservar en menos de un minuto» (PRD §3). |
| D4 Restricciones | Parcial | BR-04, BR-05, BR-06, BR-08/BR-27, BR-15; `docs/dominio.md` §2 («clave guardada como hash»); riesgos R3 y R4 | Falta: duración de la sesión de Laura, rendimiento esperado y despliegue. Ver S2. |

## 4. Coherencia entre artefactos

- **Referencia circular de rutas:** `specs/HU-001/spec.md` §4 y `specs/HU-003/spec.md` §4 dicen «rutas y formato se fijan en `docs/arquitectura.md`», y `docs/arquitectura.md` dice que se fijan «al construir cada historia, en su spec». Elegir uno: lo más simple es corregir las specs para que digan «se fijan en esta spec al construir la historia».
- **BR-30 está en la historia equivocada:** el escenario «Negocio sin horarios disponibles» tiene como actor a Ana en el enlace de reserva (comportamiento de HU-003), pero vive en HU-001. Moverlo a HU-003 o dejar escrito que HU-001 lo provoca y HU-003 lo muestra.
- **`specs/HU-003/spec.md` desactualizada:** la línea de fuente dice «BR-01 a BR-20» y no recoge BR-27 (zona horaria fija) ni BR-30. No hay contradicción, solo falta actualizarla.
- **BR-26 contra BR-19:** si dos empleadas pueden llamarse igual o tener el nombre vacío, la agenda (BR-19) y la elección de empleada en HU-003 no permiten distinguirlas. No es una contradicción formal, pero es un riesgo de uso. Decisión tuya.
- **HU-001 depende de HU-002**, que no tiene spec ni decisión de sesión. Los escenarios de HU-001 empiezan con «Laura ya entró a su cuenta».
- **«Agenda» con dos sentidos:** en `docs/dominio.md` es el agregado de todos los turnos del negocio y también la vista «agenda del día». Aclararlo en el glosario evita que el agente los mezcle.
- **Resuelto desde la revisión anterior:** `CONTEXT.md` ya está en la clase 5; `docs/adr/` existe; la ruta `specs/HU-001/` coincide con lo que espera la guía de la clase 5.
- **Verificar:** Ley 1581 (habeas data), riesgo R3 del PRD, con una fuente legal antes del piloto.

## 5. Los tres vacíos más graves

1. **Almacenamiento sin elegir (D1).** Es el único crítico que no cumple y afecta a las 4 olas. Se cierra con S1 para la clase 5.
2. **Sesión y clave de Laura (D4, HU-002).** Todo lo que hace Laura pasa por el acceso y no hay decisión de cómo se mantiene la sesión. Se cierra con S2.
3. **Sin `design.md` (D3).** Sin él, la interfaz de reservar minuto a minuto (BR-10) queda a criterio del agente. No bloquea HU-001, sí el bloque 2.

## 6. Supuestos propuestos

**Pendientes de aprobación:**

- **S1 · Almacenamiento (D1):** para la clase 5, los datos se guardan en memoria detrás de una interfaz de repositorio en `src/dominio` (por ejemplo, `RepositorioNegocio` y `RepositorioAgenda`). La `Agenda` se guarda de forma atómica (BR-03). El motor real se decide en el ADR 0002 antes del despliegue.
- **S2 · Acceso de Laura (D4):** la clave se guarda como hash (nunca en texto plano) y, al entrar, Laura recibe una cookie de sesión `httpOnly` que dura 30 días. Cerrar sesión queda fuera del MVP.
- **T3 · Runner:** Vitest con `npm test`; los tests del dominio van junto al código en `src/dominio/**/*.test.ts`.
