import Link from "next/link";
import { Barras } from "@/components/barras";
import { AvisoConectarSupabase } from "@/components/pasos";
import { NEGOCIO, supabaseConectado } from "@/lib/config";
import { verDinero } from "@/lib/dinero";
import { verMes } from "@/lib/fechas";
import { mesDe, misGastos, sumar, sumarPor } from "@/lib/gastos";
import { perfilActual } from "@/lib/perfil";

// Página de inicio. Un visitante ve la bienvenida; con la sesión iniciada, el último mes.
export default async function Inicio() {
  const perfil = await perfilActual();
  const gastos = perfil ? (await misGastos()).gastos : [];
  const mes = gastos[0] ? mesDe(gastos[0]) : null;
  const delMes = gastos.filter((g) => mesDe(g) === mes);
  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-principal px-6 py-10 text-white">
        <p className="opacity-90">{NEGOCIO.nombre} · {NEGOCIO.ciudad}</p>
        {mes ? (
          <>
            <h1 className="mt-1 text-4xl font-bold tabular-nums">{verDinero(sumar(delMes))}</h1>
            <p className="mt-1">en gastos de {verMes(mes)}</p>
          </>
        ) : (
          <>
            <h1 className="mt-1 text-3xl font-bold">Los gastos, sin digitar</h1>
            <p className="mt-3 max-w-xl text-lg">{NEGOCIO.lema}</p>
          </>
        )}
        {supabaseConectado() && (
          <Link href={perfil ? "/gastos" : "/crear-cuenta"} className="mt-6 inline-flex rounded-lg bg-white px-5 py-3 font-medium text-stone-900">{perfil ? "Agregar un gasto" : "Crear mi cuenta"}</Link>
        )}
      </section>
      {mes && <Barras titulo="En qué se gastó" datos={sumarPor(delMes, (g) => g.categoria)} />}
      {!supabaseConectado() && <AvisoConectarSupabase />}
      <p className="text-center text-sm text-stone-600">App de práctica. No reemplaza la contabilidad del negocio.</p>
    </div>
  );
}
