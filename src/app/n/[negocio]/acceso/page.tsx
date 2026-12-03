// HU-002 · Pantalla de acceso de un negocio (HU002-R09). No muestra el nombre del negocio
// para no revelar si existe. Formulario HTML simple: funciona sin JavaScript.
import { Suspense } from "react";
import { CLAVE_INCORRECTA } from "@/dominio/acceso";

type Props = {
  params: Promise<{ negocio: string }>;
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
};

export default function Acceso({ params, searchParams }: Props) {
  return (
    <main>
      <h1>Acceso</h1>
      <Suspense>
        <Formulario params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Formulario({ params, searchParams }: Props) {
  const { negocio } = await params;
  const { error } = await searchParams;

  return (
    <>
      <form method="post" action={`/api/n/${encodeURIComponent(negocio)}/sesion`}>
        <label htmlFor="clave">Clave</label>
        <input id="clave" name="clave" type="password" autoComplete="current-password" required />
        <button type="submit">Entrar</button>
      </form>
      {error ? <p role="alert">{CLAVE_INCORRECTA}</p> : null}
    </>
  );
}
