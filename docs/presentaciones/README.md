# Presentaciones

Una presentación de PowerPoint por clase, generada desde su guía. Siguen el mismo orden que la guía y traen **notas del orador** con el texto completo de lo que no cabe en pantalla.

| Clase | Fecha | Presentación |
|---|---|---|
| 2 · Tu entorno y tu producto | Lun 23 nov | [clase-02-entorno-producto.pptx](clase-02-entorno-producto.pptx) |
| 3 · Tu PRD con IA | Mié 25 nov | [clase-03-prd.pptx](clase-03-prd.pptx) |
| 4 · Especificación y arquitectura | Lun 30 nov | [clase-04-spec-arquitectura.pptx](clase-04-spec-arquitectura.pptx) |
| 5 · Taller agéntico | Mié 2 dic | [clase-05-taller-agentico.pptx](clase-05-taller-agentico.pptx) |
| 6 · Construcción dirigida y calidad | Lun 7 dic | [clase-06-construccion-calidad.pptx](clase-06-construccion-calidad.pptx) |
| 7 · Despliegue | Mié 9 dic | [clase-07-despliegue.pptx](clase-07-despliegue.pptx) |

## Regenerarlas

Si cambias una guía, vuelve a generar su presentación:

```bash
cd tools/presentaciones
npm install
node generar.js 4        # solo la clase 4 (o npm run generar para todas)
```
