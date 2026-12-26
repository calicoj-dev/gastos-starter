import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { NuevoGasto } from "@/components/nuevo-gasto";
import { AvisoConectarClaude, AvisoConectarSupabase, AvisoDeGastos } from "@/components/pasos";
import { claudeConectado } from "@/lib/claude";
import { CATEGORIAS, supabaseConectado } from "@/lib/config";
import { verDinero } from "@/lib/dinero";
import { hoyAqui, verFecha, verMes } from "@/lib/fechas";
import { mesDe, misGastos, sumar } from "@/lib/gastos";
import { perfilActual } from "@/lib/perfil";
import { crearCliente } from "@/lib/supabase/server";
import { borrarGasto } from "./acciones";

// Leer una foto puede tardar unos segundos.
export const maxDuration = 60;

export default async function Gastos({ searchParams }: { searchParams: Promise<{ error?: string; borrado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  const { gastos, error: errorLista } = await misGastos();
  if (errorLista) return <AvisoDeGastos error={errorLista} />;
  const { error, borrado } = await searchParams;

  // Un enlace de 10 minutos para abrir cada foto.
  const fotos = gastos.flatMap((g) => (g.recibo ? [g.recibo] : []));
  const supabase = await crearCliente();
  const { data: firmados } = fotos.length ? await supabase.storage.from("recibos").createSignedUrls(fotos, 600) : { data: [] };
  const enlaces = new Map((firmados ?? []).map((f) => [f.path, f.signedUrl]));
  const meses = [...new Set(gastos.map(mesDe))];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Mis gastos</h1>
      {error && <p className="error">{error}</p>}
      {borrado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Gasto borrado.</p>}

      <NuevoGasto hoy={hoyAqui()} categorias={CATEGORIAS} conFotos={claudeConectado()} />
      {!claudeConectado() && <AvisoConectarClaude />}

      {gastos.length === 0 && <p className="tarjeta text-stone-700">Todavía no hay gastos. Agrega el primero arriba.</p>}
      {meses.map((mes) => {
        const delMes = gastos.filter((g) => mesDe(g) === mes);
        return (
          <section key={mes}>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <h2 className="text-lg font-semibold first-letter:uppercase">{verMes(mes)}</h2>
              <p className="font-semibold tabular-nums">{verDinero(sumar(delMes))}</p>
            </div>
            <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white">
              {delMes.map((g) => (
                <li key={g.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-medium break-words">{g.negocio}</p>
                    <p className="text-sm text-stone-600">{verFecha(g.fecha)} · {g.categoria}</p>
                  </div>
                  <p className="font-semibold tabular-nums">{verDinero(g.total)}</p>
                  <div className="flex items-center gap-4 text-sm">
                    {g.recibo && enlaces.get(g.recibo) && <a href={enlaces.get(g.recibo) ?? undefined} target="_blank" rel="noreferrer" className="py-2 text-principal underline">Ver foto</a>}
                    <form action={borrarGasto}>
                      <input type="hidden" name="id" value={g.id} />
                      <BotonEnviar className="py-2 text-stone-600 underline" enviando="Borrando…">Borrar</BotonEnviar>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
