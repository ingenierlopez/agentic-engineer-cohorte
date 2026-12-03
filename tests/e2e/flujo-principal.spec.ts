// Flujo principal de Turnos de punta a punta: Ana reserva (HU-003) y Laura entra a su cuenta (HU-002).
// La agenda con los turnos es HU-005 y aún no existe: "reservar y verlo en la agenda" queda para entonces.
import { expect, test, type Page } from "@playwright/test";
import { CLAVE_DE_LAURA, NEGOCIO, diaHabil } from "./datos";

/**
 * El mensaje de error de la pantalla. Next agrega su propio `role="alert"` (el anunciador de rutas,
 * siempre vacío), así que se filtra el que tiene texto.
 */
function mensaje(page: Page) {
  return page.getByRole("alert").filter({ hasText: /\S/ });
}

async function llenarReserva(
  page: Page,
  datos: { fecha: string; hora: string; empleada?: string; nombre: string; telefono: string },
) {
  await page.goto(`/r/${NEGOCIO}`);
  await expect(page.getByRole("heading", { name: "Peluquería de Laura" })).toBeVisible();
  await page.getByLabel("Servicio").selectOption({ label: "Corte (30 min)" });
  await page.getByLabel("Fecha").fill(datos.fecha);
  if (datos.empleada) await page.getByLabel("Empleada").selectOption({ label: datos.empleada });
  // selectOption espera a que la hora aparezca entre los horarios libres.
  await page.getByLabel("Hora").selectOption(datos.hora);
  await page.getByLabel("Nombre").fill(datos.nombre);
  await page.getByLabel("Teléfono").fill(datos.telefono);
}

test.describe("HU-003 · Reservar un turno", () => {
  test("Ana reserva un horario libre y recibe el enlace de su reserva", async ({ page }) => {
    const fecha = diaHabil(1);
    await llenarReserva(page, { fecha, hora: "09:00", nombre: "Ana", telefono: "3001234567" });

    await page.getByRole("button", { name: "Reservar" }).click();

    const confirmacion = page.getByRole("status");
    await expect(confirmacion.getByRole("heading", { name: "Turno reservado" })).toBeVisible();
    await expect(confirmacion).toContainText(`Ana: Corte el ${fecha} de 09:00 a 09:30 con Marta.`);
    await expect(confirmacion.getByRole("link")).toHaveAttribute("href", /^\/reserva\/[A-Za-z0-9_-]+$/);
  });

  test("Horario ocupado: si otra persona confirma primero, la reserva se rechaza", async ({ browser }) => {
    const fecha = diaHabil(2);
    const ana = await (await browser.newContext()).newPage();
    const luis = await (await browser.newContext()).newPage();

    // Los dos ven libre a Marta a las 10:00.
    await llenarReserva(ana, { fecha, hora: "10:00", empleada: "Marta", nombre: "Ana", telefono: "3001234567" });
    await llenarReserva(luis, { fecha, hora: "10:00", empleada: "Marta", nombre: "Luis", telefono: "3007654321" });

    await ana.getByRole("button", { name: "Reservar" }).click();
    await expect(ana.getByRole("heading", { name: "Turno reservado" })).toBeVisible();

    await luis.getByRole("button", { name: "Reservar" }).click();
    await expect(mensaje(luis)).toHaveText("Ese horario ya está ocupado");
    await expect(luis.getByRole("heading", { name: "Turno reservado" })).toHaveCount(0);
    // Tras el rechazo se vuelven a pedir los horarios: 10:00 ya no se ofrece con Marta.
    await expect(luis.getByLabel("Hora").getByRole("option", { name: "10:00", exact: true })).toHaveCount(0);
    await expect(luis.getByLabel("Hora").getByRole("option", { name: "10:30", exact: true })).toHaveCount(1);
  });
});

test.describe("HU-002 · Acceso de Laura", () => {
  test("Sin acceso se pide identificarse; con la clave correcta Laura entra y luego cierra sesión", async ({
    page,
  }) => {
    // Una persona sin acceso abre la agenda: se le pide identificarse.
    await page.goto(`/n/${NEGOCIO}/agenda`);
    await expect(page).toHaveURL(`/n/${NEGOCIO}/acceso`);
    await expect(page.getByRole("heading", { name: "Acceso" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar sesión" })).toHaveCount(0);

    // Clave incorrecta.
    await page.getByLabel("Clave").fill("no-es-la-clave");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(mensaje(page)).toHaveText("Clave incorrecta");
    await expect(page.getByRole("heading", { name: "Agenda de hoy" })).toHaveCount(0);

    // Laura entra: llega a la agenda de hoy y puede abrir la configuración.
    await page.getByLabel("Clave").fill(CLAVE_DE_LAURA);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(`/n/${NEGOCIO}/agenda`);
    await expect(page.getByRole("heading", { name: "Agenda de hoy" })).toBeVisible();
    await page.getByRole("link", { name: "Configuración del negocio" }).click();
    await expect(page.getByRole("heading", { name: "Configuración del negocio" })).toBeVisible();

    // Laura cierra sesión: vuelve al acceso y la agenda pide identificarse otra vez.
    await page.getByRole("button", { name: "Cerrar sesión" }).click();
    await expect(page).toHaveURL(`/n/${NEGOCIO}/acceso`);
    await page.goto(`/n/${NEGOCIO}/agenda`);
    await expect(page).toHaveURL(`/n/${NEGOCIO}/acceso`);
  });
});
