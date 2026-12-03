import { existsSync } from "node:fs";
import { defineConfig } from "drizzle-kit";

// drizzle-kit no lee .env por su cuenta: en local lo cargamos si existe (ver .env.example).
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/datos/esquema/*.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
