// PROVISIONAL (HU-002): la pantalla de configuración es de HU-001. Aquí solo se protege el acceso
// (HU002-R06). La cáscara estática no lleva datos del negocio.
import Link from "next/link";
import { Suspense } from "react";
import { exigirSesion } from "../sesion";
import { CerrarSesion } from "../salir";

type Props = { params: Promise<{ negocio: string }> };

export default function Configuracion({ params }: Props) {
  return (
    <main>
      <h1>Configuración del negocio</h1>
      <Suspense fallback={<p>Comprobando acceso…</p>}>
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
      <nav>
        <Link href={`/n/${encodeURIComponent(negocio)}/agenda`}>Agenda de hoy</Link>
      </nav>
      <CerrarSesion negocio={negocio} />
    </>
  );
}
