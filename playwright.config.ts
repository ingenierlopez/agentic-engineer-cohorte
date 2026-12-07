import { defineConfig, devices } from "@playwright/test";

// E2E de Turnos (clase 6, paso 4). Usa su propia base, turnos_e2e, en el Postgres de compose.yaml:
// tests/e2e/preparar.ts la crea, le aplica el esquema y siembra los datos en cada corrida.
// Puerto 3100, para no reutilizar por error otro servidor de desarrollo en el 3000.
const PUERTO = 3100;
export const URL_DE_LA_BASE_E2E =
  process.env.E2E_DATABASE_URL ?? "postgres://turnos:turnos@localhost:5432/turnos_e2e";

export default defineConfig({
  testDir: "tests/e2e",
  globalSetup: "./tests/e2e/preparar.ts",
  // Las pruebas comparten la base: en serie, para que no se pisen.
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: `http://localhost:${PUERTO}`,
    trace: "on-first-retry",
    screenshot: "on",
    // Para seguir las pruebas a ojo: E2E_LENTO=600 npx playwright test --headed
    launchOptions: { slowMo: Number(process.env.E2E_LENTO ?? 0) },
  },
  webServer: {
    command: process.env.CI ? `npm run build && npm run start -- -p ${PUERTO}` : `npm run dev -- -p ${PUERTO}`,
    url: `http://localhost:${PUERTO}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: { DATABASE_URL: URL_DE_LA_BASE_E2E },
  },
  projects: [{ name: "chromium", use: { ...devices["Pixel 7"] } }],
});
