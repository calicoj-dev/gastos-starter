import { redirect } from "next/navigation";
import { BotonEnviar } from "@/components/boton-enviar";
import { AvisoConectarSupabase, AvisoCrearTabla } from "@/components/pasos";
import { CATEGORIAS, supabaseConectado } from "@/lib/config";
import { verDinero } from "@/lib/dinero";
import { faltaLaTabla } from "@/lib/errores";
import { hoyAqui, verFecha, verMes } from "@/lib/fechas";
import { mesDe, misGastos, sumar } from "@/lib/gastos";
import { perfilActual } from "@/lib/perfil";
import { borrarGasto, guardarGasto } from "./acciones";

export default async function Gastos({ searchParams }: { searchParams: Promise<{ error?: string; borrado?: string; guardado?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  const perfil = await perfilActual();
  if (!perfil) redirect("/entrar");
  const { gastos, error: errorLista } = await misGastos();
  if (faltaLaTabla(errorLista)) return <AvisoCrearTabla tabla="gastos" archivo="02_gastos.sql" />;
  if (errorLista) return <p className="error">{errorLista.message}</p>;
  const { error, borrado, guardado } = await searchParams;

  const meses = [...new Set(gastos.map(mesDe))];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Mis gastos</h1>
      {error && <p className="error">{error}</p>}
      {borrado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Gasto borrado.</p>}
      {guardado && <p className="rounded-lg bg-green-50 p-3 text-base text-green-800">Gasto guardado.</p>}

      <form action={guardarGasto} className="tarjeta space-y-4">
        <h2 className="text-xl font-semibold">Nuevo gasto</h2>
        <div>
          <label className="etiqueta" htmlFor="negocio">Negocio</label>
          <input className="campo" id="negocio" name="negocio" maxLength={120} required />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="etiqueta" htmlFor="total">Total</label>
            <input className="campo" id="total" name="total" inputMode="decimal" required />
          </div>
          <div>
            <label className="etiqueta" htmlFor="fecha">Fecha</label>
            <input className="campo" id="fecha" name="fecha" type="date" defaultValue={hoyAqui()} required />
          </div>
        </div>
        <div>
          <label className="etiqueta" htmlFor="categoria">Categoría</label>
          <select className="campo" id="categoria" name="categoria" defaultValue="" required>
            <option value="" disabled>Escoge una</option>
            {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <BotonEnviar enviando="Guardando…">Guardar gasto</BotonEnviar>
      </form>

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
