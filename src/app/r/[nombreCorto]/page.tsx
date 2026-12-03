// HU-003 · Enlace de reserva del negocio: /r/<nombre-corto> (BR-29). Ana reserva sin cuenta.
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { enlaceDeReserva } from "@/dominio";
import { ahoraEnElNegocio, cargarNegocio } from "@/datos/reservas";
import { FormularioDeReserva } from "./FormularioDeReserva";
import estilos from "./reserva.module.css";

export default function PaginaDeReserva({ params }: PageProps<"/r/[nombreCorto]">) {
  return (
    <main className={estilos.pagina}>
      <Suspense fallback={<p>Cargando…</p>}>
        <Reserva params={params} />
      </Suspense>
    </main>
  );
}

async function Reserva({ params }: { params: Promise<{ nombreCorto: string }> }) {
  await connection(); // lee la base y la hora actual en cada visita
  const { nombreCorto } = await params;
  const guardado = await cargarNegocio(nombreCorto);
  if (!guardado) notFound();

  const enlace = enlaceDeReserva(guardado.negocio);
  return (
    <>
      <h1>{guardado.negocio.nombre}</h1>
      {enlace.disponible ? (
        <FormularioDeReserva
          nombreCorto={nombreCorto}
          hoy={ahoraEnElNegocio().slice(0, 10)}
          servicios={enlace.servicios.map((s) => ({ id: s.id, nombre: s.nombre, duracionMinutos: s.duracionMinutos }))}
          empleadas={enlace.empleadas.map((e) => ({ id: e.id, nombre: e.nombre }))}
        />
      ) : (
        <p role="status">{enlace.mensaje}</p>
      )}
    </>
  );
}
