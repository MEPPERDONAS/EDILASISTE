import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "EdilAsiste Cauca · Planificación jurídica para ediles",
    template: "%s · EdilAsiste Cauca",
  },
  description:
    "Espacio de trabajo con agente de IA para que los ediles de Popayán planifiquen solicitudes legales, citen normativa vigente y hagan seguimiento a sus términos.",
  applicationName: "EdilAsiste Cauca",
  keywords: [
    "ediles",
    "Popayán",
    "Cauca",
    "derecho de petición",
    "JAL",
    "control político",
    "normativa",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0f5132",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
