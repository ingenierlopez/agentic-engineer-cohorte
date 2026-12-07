// PROVISIONAL (HU-002): la agenda del día la construye HU-005. Aquí solo se protege el acceso
// (HU002-R06) y se ofrece abrir la configuración (HU002-R08) y cerrar sesión (HU002-R07).
// La cáscara estática no lleva datos del negocio; lo protegido llega tras comprobar la sesión.
import Link from "next/link";
import { Suspense } from "react";
import { exigirSesion } from "../sesion";
import { CerrarSesion } from "../salir";
import estilos from "../laura.module.css";

type Props = { params: Promise<{ negocio: string }> };

export default function Agenda({ params }: Props) {
  return (
    <main className={`contenedor ${estilos.pagina}`}>
      <h1>Agenda de hoy</h1>
      <Suspense fallback={<p className="texto-suave">Comprobando acceso…</p>}>
        <Contenido params={params} />
      </Suspense>
    </main>
  );
}

async function Contenido({ params }: Props) {
  const { negocio } = await params;
  await exigirSesion(negocio);
  const hoy = new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    dateStyle: "full",
  }).format(new Date());

  return (
    <>
      <p className={estilos.fecha}>{hoy}</p>
      <div className={`tarjeta ${estilos.vacio}`}>
        <p className="texto-suave">Aquí verás los turnos del día.</p>
      </div>
      <div className={estilos.acciones}>
        <nav>
          <Link href={`/n/${encodeURIComponent(negocio)}/configuracion`}>Configuración del negocio</Link>
        </nav>
        <CerrarSesion negocio={negocio} />
      </div>
    </>
  );
}
