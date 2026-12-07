import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import estilos from "./layout.module.css";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Turnos",
  description: "Reserva un horario libre desde un enlace, sin cruces de citas.",
};

export const viewport: Viewport = {
  themeColor: "#6d28d9",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className={estilos.barra}>
          <span className={estilos.marca}>
            <span className={estilos.logo} aria-hidden="true" />
            Turnos
          </span>
        </header>
        {children}
      </body>
    </html>
  );
}
