// HU002-R07: botón de cerrar sesión, compartido por las páginas de Laura.
export function CerrarSesion({ negocio }: { negocio: string }) {
  return (
    <form method="post" action={`/api/n/${encodeURIComponent(negocio)}/salir`}>
      <button type="submit" className="boton-secundario">
        Cerrar sesión
      </button>
    </form>
  );
}
