// Datos de ejemplo SOLO para desarrollo: un negocio configurado para probar HU-003 en local.
// HU-001 aún no guarda la configuración en la base; mientras tanto, este script hace de administrador.
//
// Uso (con Postgres de compose.yaml arriba y el esquema aplicado con drizzle-kit push):
//   npx tsx scripts/sembrar-negocio.ts
// Luego abre http://localhost:3000/r/peluqueria-laura
//
// Si el negocio ya existe no hace nada.
import { existsSync } from "node:fs";
import { eq } from "drizzle-orm";

if (existsSync(".env")) process.loadEnvFile(".env");

const NOMBRE_CORTO = "peluqueria-laura";

async function main() {
  // Se importa después de cargar .env, porque la conexión lee DATABASE_URL.
  const { baseDeDatos } = await import("../src/datos/conexion");
  const { empleadas, horariosDeAtencion, negocios, servicios } = await import("../src/datos/esquema");
  const db = baseDeDatos();

  try {
    const [existente] = await db.select().from(negocios).where(eq(negocios.nombreCorto, NOMBRE_CORTO));
    if (existente) {
      console.log(`Ya existe /r/${NOMBRE_CORTO}: no se cambió nada.`);
      return;
    }

    await db.transaction(async (tx) => {
      const [negocio] = await tx
        .insert(negocios)
        .values({ nombre: "Peluquería de Laura", nombreCorto: NOMBRE_CORTO })
        .returning();

      const entreSemana = ["lunes", "martes", "miercoles", "jueves", "viernes"] as const;
      await tx.insert(horariosDeAtencion).values([
        ...entreSemana.map((dia) => ({ negocioId: negocio.id, dia, apertura: "09:00", cierre: "18:00" })),
        { negocioId: negocio.id, dia: "sabado" as const, apertura: "09:00", cierre: "14:00" },
        // Domingo: sin fila, cerrado.
      ]);

      await tx.insert(servicios).values([
        { negocioId: negocio.id, nombre: "Corte", duracionMinutos: 30 },
        { negocioId: negocio.id, nombre: "Tinte", duracionMinutos: 90 },
      ]);

      await tx.insert(empleadas).values([
        { negocioId: negocio.id, nombre: "Marta", orden: 1 },
        { negocioId: negocio.id, nombre: "Sofía", orden: 2 },
      ]);
    });

    console.log(`Listo: /r/${NOMBRE_CORTO} (lun–vie 09:00–18:00, sáb 09:00–14:00; Corte y Tinte; Marta y Sofía).`);
  } finally {
    // Cierra el pool para que el script termine. BaseDeDatos no declara $client, aunque existe.
    await (db as typeof db & { $client: { end(): Promise<void> } }).$client.end();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
