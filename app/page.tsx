import Link from "next/link";
import { AvisoConectarSupabase } from "@/components/pasos";
import { NEGOCIO, supabaseConectado } from "@/lib/config";
import { perfilActual } from "@/lib/perfil";

// Página de inicio. La ve todo el mundo, con o sin cuenta.
export default async function Inicio() {
  const perfil = await perfilActual();
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-principal px-6 py-10 text-white">
        <p className="opacity-90">{NEGOCIO.nombre} · {NEGOCIO.ciudad}</p>
        <h1 className="mt-1 text-3xl font-bold">Los gastos, sin digitar</h1>
        <p className="mt-3 max-w-xl text-lg">{NEGOCIO.lema}</p>
        {supabaseConectado() && !perfil && (
          <Link href="/crear-cuenta" className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 font-medium text-stone-900">Crear mi cuenta</Link>
        )}
      </section>
      {!supabaseConectado() && <AvisoConectarSupabase />}
      <p className="text-center text-sm text-stone-600">App de práctica. No reemplaza la contabilidad del negocio.</p>
    </div>
  );
}
