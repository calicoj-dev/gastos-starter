import Link from "next/link";
import { redirect } from "next/navigation";
import { Barras } from "@/components/barras";
import { AvisoConectarSupabase, AvisoDeGastos } from "@/components/pasos";
import { supabaseConectado } from "@/lib/config";
import { verDinero } from "@/lib/dinero";
import { verMes } from "@/lib/fechas";
import { mesDe, misGastos, sumar, sumarPor } from "@/lib/gastos";
import { perfilActual } from "@/lib/perfil";

export default async function Resumen({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  if (!supabaseConectado()) return <AvisoConectarSupabase />;
  if (!(await perfilActual())) redirect("/entrar");
  const { gastos, error } = await misGastos();
  if (error) return <AvisoDeGastos error={error} />;
  if (gastos.length === 0) return <p className="tarjeta">Todavía no hay gastos para resumir. <Link href="/gastos" className="text-principal underline">Agrega el primero</Link>.</p>;

  // Los meses que tienen gastos, del más nuevo al más viejo. Se abre en el más nuevo.
  const meses = [...new Set(gastos.map(mesDe))];
  const pedido = (await searchParams).mes;
  const mes = pedido && meses.includes(pedido) ? pedido : meses[0]!;
  const delMes = gastos.filter((g) => mesDe(g) === mes);
  const porMes = sumarPor(gastos, mesDe).sort((a, b) => a.nombre.localeCompare(b.nombre)).slice(-6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Resumen</h1>
        <a href="/resumen/descargar" className="boton-claro">Descargar para Excel</a>
      </div>
      <Barras titulo="Gastos por mes" datos={porMes.map((m) => ({ nombre: verMes(m.nombre), total: m.total }))} />
      <nav className="flex flex-wrap gap-2" aria-label="Escoge el mes">
        {meses.map((m) => (
          <Link key={m} href={`/resumen?mes=${m}`} scroll={false} aria-current={m === mes ? "page" : undefined} className={m === mes ? "boton" : "boton-claro"}><span className="inline-block first-letter:uppercase">{verMes(m)}</span></Link>
        ))}
      </nav>
      <Barras titulo={`En qué se gastó en ${verMes(mes)}`} datos={sumarPor(delMes, (g) => g.categoria)} />
      <p className="text-center text-stone-700">{delMes.length === 1 ? "1 gasto" : `${delMes.length} gastos`} · <strong>{verDinero(sumar(delMes))}</strong></p>
    </div>
  );
}
