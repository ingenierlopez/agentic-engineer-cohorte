"use client";
// HU-003: elegir servicio, fecha, empleada (opcional) y un horario libre; reservar con nombre y teléfono.
import { useEffect, useState, type FormEvent } from "react";
import estilos from "./reserva.module.css";

interface Props {
  nombreCorto: string;
  hoy: string;
  servicios: { id: string; nombre: string; duracionMinutos: number }[];
  empleadas: { id: string; nombre: string }[];
}

interface TurnoReservado {
  servicio: string;
  fecha: string;
  inicio: string;
  fin: string;
  empleada: string;
  cliente: string;
  enlace: string;
}

export function FormularioDeReserva({ nombreCorto, hoy, servicios, empleadas }: Props) {
  const [servicioId, setServicioId] = useState(servicios[0]?.id ?? "");
  const [fecha, setFecha] = useState(hoy);
  const [empleadaId, setEmpleadaId] = useState("");
  const [horarios, setHorarios] = useState<string[] | null>(null);
  const [hora, setHora] = useState("");
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [error, setError] = useState("");
  const [errorDeHorarios, setErrorDeHorarios] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [reservado, setReservado] = useState<TurnoReservado | null>(null);
  const [consulta, setConsulta] = useState(0);

  useEffect(() => {
    const parametros = new URLSearchParams({ servicio: servicioId, fecha });
    if (empleadaId) parametros.set("empleada", empleadaId);
    let vigente = true;
    fetch(`/api/negocios/${nombreCorto}/horarios?${parametros}`)
      .then(async (r) => {
        const datos: { horarios?: string[]; error?: string } = await r.json();
        if (!r.ok || !datos.horarios) throw new Error(datos.error);
        return datos.horarios;
      })
      .then((libres) => {
        if (!vigente) return;
        setErrorDeHorarios("");
        setHorarios(libres);
        setHora((actual) => (libres.includes(actual) ? actual : (libres[0] ?? "")));
      })
      .catch((e: unknown) => {
        if (!vigente) return;
        setHorarios([]);
        setHora("");
        setErrorDeHorarios(
          e instanceof Error && e.message ? e.message : "No se pudieron cargar los horarios. Intenta de nuevo.",
        );
      });
    return () => {
      vigente = false;
    };
  }, [nombreCorto, servicioId, fecha, empleadaId, consulta]);

  async function reservar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setError("");
    try {
      const respuesta = await fetch(`/api/negocios/${nombreCorto}/turnos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ servicioId, fecha, hora, empleadaId: empleadaId || undefined, nombre, telefono }),
      });
      const datos = await respuesta.json();
      if (respuesta.ok) {
        setReservado(datos.turno);
      } else {
        setError(datos.error ?? "No se pudo reservar");
        setConsulta((n) => n + 1); // el horario pudo ocuparse: vuelve a pedir los libres
      }
    } finally {
      setEnviando(false);
    }
  }

  if (reservado) {
    const enlace = `${window.location.origin}${reservado.enlace}`;
    return (
      <section className={estilos.confirmacion} role="status">
        <h2>Turno reservado</h2>
        <p>
          {reservado.cliente}: {reservado.servicio} el {reservado.fecha} de {reservado.inicio} a {reservado.fin} con{" "}
          {reservado.empleada}.
        </p>
        <p>Guarda el enlace de tu reserva:</p>
        <p>
          <a href={reservado.enlace}>{enlace}</a>
        </p>
      </section>
    );
  }

  return (
    <form className={estilos.formulario} onSubmit={reservar}>
      <label>
        Servicio
        <select value={servicioId} onChange={(e) => setServicioId(e.target.value)}>
          {servicios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre} ({s.duracionMinutos} min)
            </option>
          ))}
        </select>
      </label>

      <label>
        Fecha
        <input type="date" value={fecha} min={hoy} required onChange={(e) => setFecha(e.target.value)} />
      </label>

      <label>
        Empleada
        <select value={empleadaId} onChange={(e) => setEmpleadaId(e.target.value)}>
          <option value="">Cualquiera</option>
          {empleadas.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nombre}
            </option>
          ))}
        </select>
      </label>

      <label>
        Hora
        <select value={hora} required onChange={(e) => setHora(e.target.value)} disabled={!horarios?.length}>
          {horarios === null && <option value="">Cargando…</option>}
          {horarios?.length === 0 && !errorDeHorarios && <option value="">No hay horarios libres ese día</option>}
          {horarios?.map((h) => (
            <option key={h} value={h}>
              {h}
            </option>
          ))}
        </select>
      </label>
      {errorDeHorarios && (
        <p className={estilos.error} role="alert">
          {errorDeHorarios}
        </p>
      )}

      <label>
        Nombre
        <input value={nombre} required autoComplete="name" onChange={(e) => setNombre(e.target.value)} />
      </label>

      <label>
        Teléfono
        <input
          type="tel"
          value={telefono}
          required
          autoComplete="tel"
          placeholder="3001234567"
          onChange={(e) => setTelefono(e.target.value)}
        />
      </label>

      {error && (
        <p className={estilos.error} role="alert">
          {error}
        </p>
      )}

      <button type="submit" disabled={enviando || !hora}>
        {enviando ? "Reservando…" : "Reservar"}
      </button>
    </form>
  );
}
