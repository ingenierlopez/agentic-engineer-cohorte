// PROVISIONAL (HU-002): la pantalla de configuración es de HU-001. Aquí solo se protege el acceso
// (HU002-R06). La cáscara estática no lleva datos del negocio.
import Link from "next/link";
import { Suspense } from "react";
import { exigirSesion } from "../sesion";
import { CerrarSesion } from "../salir";
import estilos from "../laura.module.css";

type Props = { params: Promise<{ negocio: string }> };

export default function Configuracion({ params }: Props) {
  return (
    <main className={`contenedor ${estilos.pagina}`}>
      <h1>Configuración del negocio</h1>
      <Suspense fallback={<p className="texto-suave">Comprobando acceso…</p>}>
        <Contenido params={params} />
      </Suspense>
    </main>
  );
}

async function Contenido({ params }: Props) {
  const { negocio } = await params;
  await exigirSesion(negocio);

  return (
    <>
      <div className={`tarjeta ${estilos.vacio}`}>
        <p className="texto-suave">Aquí configurarás horario, servicios y empleadas.</p>
      </div>
      <div className={estilos.acciones}>
        <nav>
          <Link href={`/n/${encodeURIComponent(negocio)}/agenda`}>Agenda de hoy</Link>
        </nav>
        <CerrarSesion negocio={negocio} />
      </div>
    </>
  );
}
