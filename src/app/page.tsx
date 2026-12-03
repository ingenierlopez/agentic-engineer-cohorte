import estilos from "./page.module.css";

export default function Inicio() {
  return (
    <main className={`contenedor ${estilos.inicio}`}>
      <section className={estilos.portada}>
        <p className={estilos.etiqueta}>Para peluquerías y consultorios</p>
        <h1>Tus citas, sin cruces de horario</h1>
        <p className="texto-suave">
          Tus clientes reservan un horario libre desde un enlace y tú ves tu agenda del día. Sin ir y venir por
          WhatsApp.
        </p>
      </section>

      <section className={estilos.bloques}>
        <article className="tarjeta">
          <h2>Si vas a reservar</h2>
          <p className="texto-suave">Abre el enlace que te compartió el negocio, elige servicio y hora, y listo.</p>
        </article>
        <article className="tarjeta">
          <h2>Si tienes un negocio</h2>
          <p className="texto-suave">Entra con tu clave desde la dirección que te dio el administrador de Turnos.</p>
        </article>
      </section>
    </main>
  );
}
