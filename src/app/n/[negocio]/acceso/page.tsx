// HU-002 · Pantalla de acceso de un negocio (HU002-R09). No muestra el nombre del negocio
// para no revelar si existe. Formulario HTML simple: funciona sin JavaScript.
import { Suspense } from "react";
import { CLAVE_INCORRECTA } from "@/dominio/acceso";
import estilos from "../laura.module.css";

type Props = {
  params: Promise<{ negocio: string }>;
  searchParams: Promise<{ [clave: string]: string | string[] | undefined }>;
};

export default function Acceso({ params, searchParams }: Props) {
  return (
    <main className={`contenedor ${estilos.acceso}`}>
      <div className="tarjeta">
        <div className={estilos.encabezado}>
          <h1>Acceso</h1>
          <p className="texto-suave">Escribe tu clave para ver tu agenda.</p>
        </div>
        <Suspense>
          <Formulario params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

async function Formulario({ params, searchParams }: Props) {
  const { negocio } = await params;
  const { error } = await searchParams;

  return (
    <form className={estilos.formulario} method="post" action={`/api/n/${encodeURIComponent(negocio)}/sesion`}>
      <div className={estilos.campo}>
        <label htmlFor="clave">Clave</label>
        <input id="clave" name="clave" type="password" autoComplete="current-password" required />
      </div>
      {error ? <p role="alert">{CLAVE_INCORRECTA}</p> : null}
      <button type="submit">Entrar</button>
    </form>
  );
}
