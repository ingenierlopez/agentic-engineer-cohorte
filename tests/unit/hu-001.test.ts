import { describe, expect, it } from "vitest";
import {
  Agenda,
  Negocio,
  crearTurno,
  desactivarEmpleada,
  enlaceDeReserva,
  horariosOfrecidos,
  marcaEnAgenda,
  type HorarioSemanal,
} from "@/dominio";

// Fechas de diciembre de 2026, en la zona horaria del negocio (America/Bogota).
// 2 dic = miércoles, 5 dic = sábado, 7 dic = lunes.
const AHORA = "2026-12-01T08:00";

const LUNES_A_VIERNES_9_A_18: HorarioSemanal = {
  lunes: { apertura: "09:00", cierre: "18:00" },
  martes: { apertura: "09:00", cierre: "18:00" },
  miercoles: { apertura: "09:00", cierre: "18:00" },
  jueves: { apertura: "09:00", cierre: "18:00" },
  viernes: { apertura: "09:00", cierre: "18:00" },
  sabado: "cerrado",
  domingo: "cerrado",
};

const ANA = { nombre: "Ana", telefono: "3001234567" };
const LUIS = { nombre: "Luis", telefono: "3007654321" };

function negocioConfigurado() {
  const negocio = new Negocio({ nombre: "Peluquería de Laura" });
  negocio.configurarHorario(LUNES_A_VIERNES_9_A_18);
  const corte = negocio.crearServicio({ nombre: "Corte", duracionMinutos: 30 });
  const marta = negocio.agregarEmpleada("Marta");
  const sofia = negocio.agregarEmpleada("Sofía");
  return { negocio, corte, marta, sofia };
}

describe("HU-001 · Configurar el negocio", () => {
  it("Configurar horario, servicio y empleadas", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();

    const enlace = enlaceDeReserva(negocio);
    expect(enlace.disponible).toBe(true);
    expect(enlace.servicios.map((s) => s.nombre)).toEqual(["Corte"]);
    expect(enlace.empleadas.map((e) => e.nombre)).toEqual(["Marta", "Sofía"]);

    const lunes = horariosOfrecidos(negocio, agenda, {
      servicioId: corte.id,
      fecha: "2026-12-07",
      ahora: AHORA,
    });
    expect(lunes[0]).toBe("09:00");
    expect(lunes.at(-1)).toBe("17:45");
    expect(lunes).toHaveLength(526); // minuto a minuto, de 09:00 a 17:45 (BR-10)

    for (const fecha of ["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11"]) {
      const dia = horariosOfrecidos(negocio, agenda, { servicioId: corte.id, fecha, ahora: AHORA });
      expect(dia[0]).toBe("09:00");
      expect(dia.at(-1)).toBe("17:45");
    }
    for (const fecha of ["2026-12-12", "2026-12-13"]) {
      expect(horariosOfrecidos(negocio, agenda, { servicioId: corte.id, fecha, ahora: AHORA })).toEqual([]);
    }
  });

  it("Servicio sin duración", () => {
    const negocio = new Negocio({ nombre: "Peluquería de Laura" });

    expect(() => negocio.crearServicio({ nombre: "Tinte" })).toThrow(
      "Indica la duración del servicio",
    );
    expect(negocio.servicios).toHaveLength(0);
  });

  it("Desactivar una empleada reasigna sus turnos", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const turnoDeAna = crearTurno({
      cliente: ANA,
      servicioId: corte.id,
      empleadaId: marta.id,
      inicio: "2026-12-02T10:00",
      duracionMinutos: 30,
    });
    const agenda = new Agenda([turnoDeAna]);

    desactivarEmpleada(negocio, agenda, marta.id, AHORA);

    expect(agenda.turno(turnoDeAna.id).empleadaId).toBe(sofia.id);
    expect(agenda.turno(turnoDeAna.id).sinReasignar).toBe(false);
    expect(enlaceDeReserva(negocio).empleadas.map((e) => e.nombre)).toEqual(["Sofía"]);
  });

  it("Turno sin empleada libre para reasignar", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const turnoDeAna = crearTurno({
      cliente: ANA,
      servicioId: corte.id,
      empleadaId: marta.id,
      inicio: "2026-12-02T10:00",
      duracionMinutos: 30,
    });
    const turnoDeLuis = crearTurno({
      cliente: LUIS,
      servicioId: corte.id,
      empleadaId: sofia.id,
      inicio: "2026-12-02T10:00",
      duracionMinutos: 30,
    });
    const agenda = new Agenda([turnoDeAna, turnoDeLuis]);

    desactivarEmpleada(negocio, agenda, marta.id, AHORA);

    const turno = agenda.turno(turnoDeAna.id);
    expect(turno.empleadaId).toBe(marta.id);
    expect(turno.sinReasignar).toBe(true);
    expect(marcaEnAgenda(turno)).toBe("(sin reasignar)");
  });

  it("Desactivar un servicio", () => {
    const { negocio, marta } = negocioConfigurado();
    const tinte = negocio.crearServicio({ nombre: "Tinte", duracionMinutos: 60 });
    const turnoDeAna = crearTurno({
      cliente: ANA,
      servicioId: tinte.id,
      empleadaId: marta.id,
      inicio: "2026-12-02T10:00",
      duracionMinutos: 60,
    });
    const agenda = new Agenda([turnoDeAna]);

    negocio.desactivarServicio(tinte.id);

    expect(enlaceDeReserva(negocio).servicios.map((s) => s.nombre)).toEqual(["Corte"]);
    expect(agenda.turnos.map((t) => t.id)).toContain(turnoDeAna.id);
  });

  it("Cambiar la duración de un servicio", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    const turnoDeAna = crearTurno({
      cliente: ANA,
      servicioId: corte.id,
      empleadaId: marta.id,
      inicio: "2026-12-02T10:00",
      duracionMinutos: 30,
    });
    const agenda = new Agenda([turnoDeAna]);

    negocio.cambiarDuracionDeServicio(corte.id, 45);

    const turno = agenda.turno(turnoDeAna.id);
    expect(turno.inicio).toBe("2026-12-02T10:00");
    expect(turno.fin).toBe("2026-12-02T10:30");
    expect(negocio.servicio(corte.id).duracionMinutos).toBe(45);
  });

  it("Cambiar el horario de atención", () => {
    const { negocio, corte, marta } = negocioConfigurado();
    negocio.configurarHorario({
      ...LUNES_A_VIERNES_9_A_18,
      sabado: { apertura: "09:00", cierre: "14:00" },
    });
    const turnoDeAna = crearTurno({
      cliente: ANA,
      servicioId: corte.id,
      empleadaId: marta.id,
      inicio: "2026-12-05T13:00",
      duracionMinutos: 30,
    });
    const agenda = new Agenda([turnoDeAna]);

    negocio.configurarHorario({ ...LUNES_A_VIERNES_9_A_18, sabado: "cerrado" });

    expect(agenda.turnos.map((t) => t.id)).toContain(turnoDeAna.id);
    expect(
      horariosOfrecidos(negocio, agenda, { servicioId: corte.id, fecha: "2026-12-12", ahora: AHORA }),
    ).toEqual([]);
  });

  it("Duración de 0 minutos", () => {
    const negocio = new Negocio({ nombre: "Peluquería de Laura" });

    expect(() => negocio.crearServicio({ nombre: "Tinte", duracionMinutos: 0 })).toThrow(
      "Indica la duración del servicio",
    );
    expect(negocio.servicios).toHaveLength(0);
  });

  it("Cierre antes de la apertura", () => {
    const negocio = new Negocio({ nombre: "Peluquería de Laura" });
    negocio.configurarHorario(LUNES_A_VIERNES_9_A_18);

    expect(() =>
      negocio.configurarHorario({
        ...LUNES_A_VIERNES_9_A_18,
        lunes: { apertura: "18:00", cierre: "09:00" },
      }),
    ).toThrow("El cierre debe ser después de la apertura");
    expect(negocio.horarioDeAtencion).toEqual(LUNES_A_VIERNES_9_A_18);
  });

  it("Negocio sin horarios disponibles", () => {
    const negocio = new Negocio({ nombre: "Peluquería de Laura" });
    negocio.configurarHorario(LUNES_A_VIERNES_9_A_18);
    negocio.crearServicio({ nombre: "Corte", duracionMinutos: 30 });

    const enlace = enlaceDeReserva(negocio);
    expect(enlace.disponible).toBe(false);
    expect(enlace.mensaje).toBe("Este negocio aún no tiene horarios disponibles");
  });
});

describe("HU-001 · Reglas de la spec", () => {
  it("HU001-R07: las reservas nuevas usan la nueva duración del servicio", () => {
    const { negocio, corte } = negocioConfigurado();
    const agenda = new Agenda();

    negocio.cambiarDuracionDeServicio(corte.id, 45);

    const lunes = horariosOfrecidos(negocio, agenda, {
      servicioId: corte.id,
      fecha: "2026-12-07",
      ahora: AHORA,
    });
    // BR-07 con cierre 18:00: con 45 min el último inicio es 17:37 (antes, con 30 min, 17:45).
    expect(lunes[0]).toBe("09:00");
    expect(lunes.at(-1)).toBe("17:37");
  });

  it("HU001-R12: un horario que empieza justo cuando terminan los turnos sí se ofrece", () => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    const agenda = new Agenda([
      crearTurno({ cliente: ANA, servicioId: corte.id, empleadaId: marta.id, inicio: "2026-12-07T10:00", duracionMinutos: 30 }),
      crearTurno({ cliente: LUIS, servicioId: corte.id, empleadaId: sofia.id, inicio: "2026-12-07T10:00", duracionMinutos: 30 }),
    ]);

    const lunes = horariosOfrecidos(negocio, agenda, {
      servicioId: corte.id,
      fecha: "2026-12-07",
      ahora: AHORA,
    });
    // BR-01 y BR-10: sin descanso entre citas; ocupadas de 09:31 a 10:29, libres otra vez a las 10:30.
    expect(lunes).toContain("09:30");
    expect(lunes).not.toContain("09:31");
    expect(lunes).not.toContain("10:00");
    expect(lunes).not.toContain("10:29");
    expect(lunes).toContain("10:30");
  });

  it.each([0.5, 30.5])("HU001-R06: una duración de %s minutos no se guarda", (duracionMinutos) => {
    const { negocio, corte } = negocioConfigurado();

    expect(() => negocio.crearServicio({ nombre: "Tinte", duracionMinutos })).toThrow(
      "Indica la duración del servicio",
    );
    expect(() => negocio.cambiarDuracionDeServicio(corte.id, duracionMinutos)).toThrow(
      "Indica la duración del servicio",
    );
    expect(negocio.servicios.map((s) => s.nombre)).toEqual(["Corte"]);
    expect(negocio.servicio(corte.id).duracionMinutos).toBe(30);
  });

  it.each([0, -15])(
    "HU001-R06: cambiar la duración a %i minutos no se guarda",
    (duracionMinutos) => {
      const { negocio, corte } = negocioConfigurado();

      expect(() => negocio.cambiarDuracionDeServicio(corte.id, duracionMinutos)).toThrow(
        "Indica la duración del servicio",
      );
      expect(negocio.servicio(corte.id).duracionMinutos).toBe(30);
    },
  );

  it.each([
    [
      "todas las empleadas desactivadas",
      (n: Negocio, ids: { marta: string; sofia: string }) => {
        desactivarEmpleada(n, new Agenda(), ids.marta, AHORA);
        desactivarEmpleada(n, new Agenda(), ids.sofia, AHORA);
      },
    ],
    [
      "sin servicios activos",
      (n: Negocio, ids: { corte: string }) => n.desactivarServicio(ids.corte),
    ],
    [
      "todos los días cerrados",
      (n: Negocio) =>
        n.configurarHorario({
          lunes: "cerrado",
          martes: "cerrado",
          miercoles: "cerrado",
          jueves: "cerrado",
          viernes: "cerrado",
          sabado: "cerrado",
          domingo: "cerrado",
        }),
    ],
  ] as const)("HU001-R15: el enlace no permite reservar: %s", (_caso, preparar) => {
    const { negocio, corte, marta, sofia } = negocioConfigurado();
    expect(enlaceDeReserva(negocio).disponible).toBe(true);

    preparar(negocio, { corte: corte.id, marta: marta.id, sofia: sofia.id });

    const enlace = enlaceDeReserva(negocio);
    expect(enlace.disponible).toBe(false);
    expect(enlace.mensaje).toBe("Este negocio aún no tiene horarios disponibles");
    expect(
      horariosOfrecidos(negocio, new Agenda(), { servicioId: corte.id, fecha: "2026-12-07", ahora: AHORA }),
    ).toEqual([]);
  });
});
