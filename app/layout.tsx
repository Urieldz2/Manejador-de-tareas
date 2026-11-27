import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Organizador de tareas",
  description: "Un gestor de tareas sencillo para organizar lo que sigue.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
