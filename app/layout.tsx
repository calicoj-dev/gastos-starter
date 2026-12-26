import type { Metadata } from "next";
import "./globals.css";
import { Encabezado } from "@/components/encabezado";
import { NEGOCIO, NOMBRE_APP } from "@/lib/config";
import { perfilActual } from "@/lib/perfil";

// La app depende de quién la visita: nunca se genera de antemano.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: NOMBRE_APP,
  description: NEGOCIO.lema,
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  const perfil = await perfilActual();
  return (
    <html lang="es">
      <body>
        <Encabezado nombre={perfil?.nombre} />
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
