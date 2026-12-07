import { describe, expect, it } from "vitest";
import {
  Agenda,
  ErrorDeDominio,
  MENSAJES,
  Negocio,
  crearTurno,
  enlaceDeLaReserva,
  esFechaHoraValida,
  horariosOfrecidos,
  normalizarTelefono,
  reservarTurno,
  type FechaHora,
  type HorarioSemanal,
  type Turno,
} from "@/dominio";

// Fechas de diciembre de 2026, en la zona horaria del negocio (America/Bogota).
// 30 nov = lunes, 2 dic = miércoles, 6 dic = domingo: la semana de lunes a domingo es 30 nov–6 dic.
const AHORA = "2026-12-01T08:00";

const LUNES_A_SABADO_9_A_18: HorarioSemanal = {
  lunes: { apertura: "09:00", cierre: "18:00" },
  martes: { apertura: "09:00", cierre: "18:00" },
  miercoles: { apertura: "09:00", cierre: "18:00" },
  jueves: { apertura: "09:00", cierre: "18:00" },
  viernes: { apertura: "09:00", cierre: "18:00" },
  sabado: { apertura: "09:00", cierre: "18:00" },
  domingo: "cerrado",
};

const ANA = { nombre: "Ana", telefono: "3001234567" };
const LUIS = { nombre: "Luis", telefono: "3109876543" };
const OTRA = { nombre: "Otra", telefono: "3000000000" };

function negocioConfigurado() {
  const negocio = new Negocio({ nombre: "Peluquería de Laura" });
  negocio.configurarHorario(LUNES_A_SABADO_9_A_18);
  const corte = negocio.crearServicio({ nombre: "Corte", duracionMinutos: 30 });
  const marta = negocio.agregarEmpleada("Marta");
  const sofia = negocio.agregarEmpleada("Sofía");
  return { negocio, corte, marta, sofia };
}

/** Turnos de 30 minutos ya reservados para una empleada, uno por cada hora de inicio. */
function turnosDe(empleadaId: string, servicioId: string, inicios: FechaHora[]): Turno[] {
  return inicios.map((inicio) =>
    crearTurno({ cliente: OTRA, servicioId, empleadaId, inicio, duracionMinutos: 30 }),
  );
}

function mensajeDeError(accion: () => unknown): string {
  try {
    accion();
  } catch (e) {
    expect(e).toBeInstanceOf(ErrorDeDominio);
    return (e as Error).message;
  }
  throw new Error("Se esperaba que la reserva se rechazara");
}

describe("HU-003 · Reservar un turno", () => {
  it("Reservar un horario libre", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.estado).toBe("reservado");
    // Sin cuenta: solo nombre y teléfono (HU003-R09).
    expect(turno.cliente).toEqual({ nombre: "Ana", telefono: "+573001234567" });
    expect(turno.inicio).toBe("2026-12-02T10:00");
    expect(turno.fin).toBe("2026-12-02T10:30");
    expect(agenda.turnos).toContainEqual(turno);
    // HU003-R10 y HU003-R16: enlace de la reserva con su código.
    expect(enlaceDeLaReserva(turno)).toBe(`/reserva/${turno.codigo}`);
  });

  it("Sin elegir empleada se asigna una que esté libre", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.empleadaId).toBe(sofia.id);
  });

  it("Horario ocupado", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        agenda,
        { servicioId: corte.id, empleadaId: marta.id, inicio: "2026-12-02T10:15", ...LUIS },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Ese horario ya está ocupado");
  });

  it("Sin elegir empleada se asigna la que tenga menos turnos", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const agenda = new Agenda([
      ...turnosDe(marta.id, corte.id, ["2026-12-02T14:00", "2026-12-02T15:00", "2026-12-02T16:00"]),
      ...turnosDe(sofia.id, corte.id, ["2026-12-02T14:00"]),
    ]);

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.empleadaId).toBe(sofia.id);
  });

  it("Empate en el día se resuelve por la semana", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const agenda = new Agenda([
      // Marta: 2 el 2 de diciembre y 8 en la semana.
      ...turnosDe(marta.id, corte.id, [
        "2026-12-02T14:00",
        "2026-12-02T15:00",
        "2026-11-30T10:00",
        "2026-11-30T11:00",
        "2026-12-01T10:00",
        "2026-12-01T11:00",
        "2026-12-03T10:00",
        "2026-12-04T10:00",
      ]),
      // Sofía: 2 el 2 de diciembre y 5 en la semana.
      ...turnosDe(sofia.id, corte.id, [
        "2026-12-02T14:00",
        "2026-12-02T15:00",
        "2026-11-30T10:00",
        "2026-12-03T10:00",
        "2026-12-05T10:00",
      ]),
    ]);

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.empleadaId).toBe(sofia.id);
  });

  it("Empate en el día y en la semana", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const ochoEnLaSemana: FechaHora[] = [
      "2026-12-02T14:00",
      "2026-12-02T15:00",
      "2026-11-30T10:00",
      "2026-11-30T11:00",
      "2026-12-01T10:00",
      "2026-12-01T11:00",
      "2026-12-03T10:00",
      "2026-12-04T10:00",
    ];
    const agenda = new Agenda([
      ...turnosDe(marta.id, corte.id, ochoEnLaSemana),
      ...turnosDe(sofia.id, corte.id, ochoEnLaSemana),
    ]);

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.empleadaId).toBe(marta.id);
  });

  it("Dos clientes reservan el mismo horario a la vez", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda();
    const solicitud = { servicioId: corte.id, empleadaId: marta.id, inicio: "2026-12-02T10:00" };

    // Ana confirma primero; la Agenda se guarda de forma atómica (HU003-R04).
    const deAna = reservarTurno(negocio, agenda, { ...solicitud, ...ANA }, AHORA);
    const mensaje = mensajeDeError(() =>
      reservarTurno(negocio, agenda, { ...solicitud, ...LUIS }, AHORA),
    );

    expect(deAna.estado).toBe("reservado");
    expect(deAna.cliente.nombre).toBe("Ana");
    expect(mensaje).toBe("Ese horario ya está ocupado");
    expect(agenda.turnos).toHaveLength(1);
  });

  it("Horario que ya pasó", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA },
        "2026-12-02T11:00",
      ),
    );

    expect(mensaje).toBe("Ese horario ya pasó");
  });

  it("Fuera del horario de atención", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-02T18:30", ...ANA },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Fuera del horario de atención");
  });

  it("Turno que termina después del cierre", () => {
    const { negocio, corte } = negocioConfigurado();

    const turno = reservarTurno(
      negocio,
      new Agenda(),
      { servicioId: corte.id, inicio: "2026-12-02T17:45", ...ANA },
      AHORA,
    );

    expect(turno.estado).toBe("reservado");
    expect(turno.inicio).toBe("2026-12-02T17:45");
    expect(turno.fin).toBe("2026-12-02T18:15");
  });

  it("Teléfono con o sin indicativo", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();

    const deAna = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T10:00", nombre: "Ana", telefono: "3001234567" },
      AHORA,
    );
    const deLuis = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, inicio: "2026-12-02T11:00", nombre: "Luis", telefono: "+57 3109876543" },
      AHORA,
    );

    expect(deAna.cliente.telefono).toBe("+573001234567");
    expect(deLuis.cliente.telefono).toBe("+573109876543");
  });

  it("Teléfono inválido", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-02T10:00", nombre: "Ana", telefono: "30012" },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Datos inválidos");
  });

  it("Servicio que no existe", () => {
    const { negocio } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: "manicure", inicio: "2026-12-02T10:00", ...ANA },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Servicio no disponible");
  });

  it("Menos de la mitad del servicio dentro del horario", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-02T17:46", ...ANA },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Fuera del horario de atención");
  });

  it("Día cerrado", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-06T10:00", ...ANA },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Fuera del horario de atención");
  });

  it("Nombre vacío", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(
        negocio,
        new Agenda(),
        { servicioId: corte.id, inicio: "2026-12-02T10:00", nombre: "  ", telefono: "3001234567" },
        AHORA,
      ),
    );

    expect(mensaje).toBe("Datos inválidos");
  });
});

describe("HU-003 · Reglas de la spec", () => {
  it("HU003-R02: un turno puede empezar justo cuando termina otro", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));

    const turno = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, empleadaId: marta.id, inicio: "2026-12-02T10:30", ...ANA },
      AHORA,
    );

    expect(turno.empleadaId).toBe(marta.id);
  });

  it("HU003-R04: sin empleada, si todas se ocuparon el horario está ocupado", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const agenda = new Agenda([
      ...turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]),
      ...turnosDe(sofia.id, corte.id, ["2026-12-02T10:00"]),
    ]);

    const mensaje = mensajeDeError(() =>
      reservarTurno(negocio, agenda, { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA }, AHORA),
    );

    expect(mensaje).toBe(MENSAJES.horarioOcupado);
  });

  it("HU003-R05: no se reserva antes de la apertura", () => {
    const { negocio, corte } = negocioConfigurado();

    const mensaje = mensajeDeError(() =>
      reservarTurno(negocio, new Agenda(), { servicioId: corte.id, inicio: "2026-12-02T08:59", ...ANA }, AHORA),
    );

    expect(mensaje).toBe("Fuera del horario de atención");
  });

  it("HU003-R08: un turno cancelado no ocupa el horario", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const [turno] = turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]);
    const agenda = new Agenda([{ ...turno, estado: "cancelado" }]);

    const nuevo = reservarTurno(
      negocio,
      agenda,
      { servicioId: corte.id, empleadaId: marta.id, inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(nuevo.empleadaId).toBe(marta.id);
  });

  it("HU003-R10: cada reserva tiene un código aleatorio distinto de 128 bits", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();
    const uno = reservarTurno(negocio, agenda, { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA }, AHORA);
    const otro = reservarTurno(negocio, agenda, { servicioId: corte.id, inicio: "2026-12-02T10:00", ...LUIS }, AHORA);

    expect(uno.codigo).toMatch(/^[0-9a-f]{32}$/);
    expect(otro.codigo).not.toBe(uno.codigo);
    expect(uno.codigo).not.toBe(uno.id);
  });

  it("HU003-R13: la empleada elegida debe existir y estar activa", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    negocio.desactivarEmpleada(marta.id);
    const solicitud = { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA };

    expect(mensajeDeError(() => reservarTurno(negocio, new Agenda(), { ...solicitud, empleadaId: marta.id }, AHORA))).toBe(
      "Servicio no disponible",
    );
    expect(mensajeDeError(() => reservarTurno(negocio, new Agenda(), { ...solicitud, empleadaId: "nadie" }, AHORA))).toBe(
      "Servicio no disponible",
    );
  });

  it("HU003-R13: un servicio desactivado no se reserva", () => {
    const { negocio, corte } = negocioConfigurado();
    negocio.desactivarServicio(corte.id);

    const mensaje = mensajeDeError(() =>
      reservarTurno(negocio, new Agenda(), { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA }, AHORA),
    );

    expect(mensaje).toBe("Servicio no disponible");
  });

  it("HU003-R15: la duración del turno es la del servicio al reservar", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();
    const turno = reservarTurno(negocio, agenda, { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA }, AHORA);

    negocio.cambiarDuracionDeServicio(corte.id, 60);

    expect(agenda.turno(turno.id).fin).toBe("2026-12-02T10:30");
  });

  it("Con varios errores se responde el primero en el orden de la spec §4", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));
    const rechazo = (solicitud: Partial<Parameters<typeof reservarTurno>[2]>, ahora = AHORA) =>
      mensajeDeError(() =>
        reservarTurno(negocio, agenda, { servicioId: corte.id, inicio: "2026-12-02T10:00", ...ANA, ...solicitud }, ahora),
      );

    // Teléfono inválido + servicio inexistente → datos primero.
    expect(rechazo({ telefono: "30012", servicioId: "manicure" })).toBe("Datos inválidos");
    // Servicio inexistente + domingo → servicio antes que horario de atención.
    expect(rechazo({ servicioId: "manicure", inicio: "2026-12-06T10:00" })).toBe("Servicio no disponible");
    // Domingo + ya pasó → horario de atención antes que pasado.
    expect(rechazo({ inicio: "2026-12-06T10:00" }, "2026-12-07T08:00")).toBe("Fuera del horario de atención");
    // Ya pasó + ocupado con Marta → pasado antes que ocupado.
    expect(rechazo({ empleadaId: marta.id }, "2026-12-02T11:00")).toBe("Ese horario ya pasó");
  });

  it("Una fecha u hora que no existe son datos inválidos", () => {
    const { negocio, corte } = negocioConfigurado();
    expect(esFechaHoraValida("2026-12-02T10:00")).toBe(true);
    for (const inicio of ["2026-02-30T10:00", "2026-12-02T24:00", "2026-12-02 10:00", "mañana"]) {
      expect(esFechaHoraValida(inicio)).toBe(false);
      expect(mensajeDeError(() => reservarTurno(negocio, new Agenda(), { servicioId: corte.id, inicio, ...ANA }, AHORA))).toBe(
        "Datos inválidos",
      );
    }
  });

  it("HU003-R12: el teléfono se normaliza a +57 y 10 dígitos", () => {
    expect(normalizarTelefono("3001234567")).toBe("+573001234567");
    expect(normalizarTelefono("+57 300 123 4567")).toBe("+573001234567");
    expect(normalizarTelefono("+573001234567")).toBe("+573001234567");
    expect(normalizarTelefono("30012")).toBeUndefined();
    expect(normalizarTelefono("+1 3001234567")).toBeUndefined();
    expect(normalizarTelefono("300123456a")).toBeUndefined();
  });
});

describe("HU-003 · Negocio leído del almacenamiento", () => {
  it("Un negocio reconstruido conserva sus ids y se puede reservar en él", () => {
    const negocio = Negocio.reconstruir({
      nombre: "Peluquería de Laura",
      horario: LUNES_A_SABADO_9_A_18,
      servicios: [{ id: "s-corte", nombre: "Corte", duracionMinutos: 30, activo: true }],
      empleadas: [
        { id: "e-sofia", nombre: "Sofía", orden: 2, activa: true },
        { id: "e-marta", nombre: "Marta", orden: 1, activa: true },
      ],
    });

    const turno = reservarTurno(
      negocio,
      new Agenda(),
      { servicioId: "s-corte", inicio: "2026-12-02T10:00", ...ANA },
      AHORA,
    );

    expect(turno.servicioId).toBe("s-corte");
    expect(turno.empleadaId).toBe("e-marta"); // empate total: la de menor orden de registro
  });

  it("Un horario inválido no se reconstruye", () => {
    expect(() =>
      Negocio.reconstruir({
        nombre: "X",
        horario: { ...LUNES_A_SABADO_9_A_18, lunes: { apertura: "18:00", cierre: "09:00" } },
        servicios: [],
        empleadas: [],
      }),
    ).toThrow("El cierre debe ser después de la apertura");
  });
});

describe("HU-003 · Ver horarios libres", () => {
  it("Con empleada elegida se ofrecen solo sus horarios libres", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));

    const deMarta = horariosOfrecidos(negocio, agenda, {
      servicioId: corte.id,
      fecha: "2026-12-02",
      ahora: AHORA,
      empleadaId: marta.id,
    });

    expect(deMarta).toContain("09:30");
    expect(deMarta).not.toContain("09:31");
    expect(deMarta).not.toContain("10:00");
    expect(deMarta).not.toContain("10:29");
    expect(deMarta).toContain("10:30");
  });

  it("Sin empleada una hora es libre si al menos una lo está", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const agenda = new Agenda(turnosDe(marta.id, corte.id, ["2026-12-02T10:00"]));

    const libres = horariosOfrecidos(negocio, agenda, { servicioId: corte.id, fecha: "2026-12-02", ahora: AHORA });

    expect(libres).toContain("10:00");
  });

  it("Con una empleada desactivada o que no existe no se ofrece nada", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    negocio.desactivarEmpleada(marta.id);
    const consulta = { servicioId: corte.id, fecha: "2026-12-02", ahora: AHORA };

    expect(horariosOfrecidos(negocio, new Agenda(), { ...consulta, empleadaId: marta.id })).toEqual([]);
    expect(horariosOfrecidos(negocio, new Agenda(), { ...consulta, empleadaId: "nadie" })).toEqual([]);
  });

  it("Un servicio que no existe no ofrece horarios", () => {
    const { negocio } = negocioConfigurado();

    expect(horariosOfrecidos(negocio, new Agenda(), { servicioId: "manicure", fecha: "2026-12-02", ahora: AHORA })).toEqual(
      [],
    );
  });
});
