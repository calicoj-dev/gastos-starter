import { crearCliente } from "@/lib/supabase/server";

export type Gasto = { id: string; negocio: string; fecha: string; total: number; categoria: string; recibo: string | null };

// Todos los gastos de la persona. Supabase entrega de a 1.000: se piden por partes para que ninguna suma quede corta.
export async function misGastos() {
  const supabase = await crearCliente();
  const gastos: Gasto[] = [];
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await supabase
      .from("gastos")
      .select("id, negocio, fecha, total, categoria, recibo")
      .order("fecha", { ascending: false })
      .order("creado_en", { ascending: false })
      .order("id")
      .range(desde, desde + 999);
    if (error) return { gastos: [], error };
    gastos.push(...data.map((g) => ({ ...g, total: Number(g.total) })));
    if (data.length < 1000) return { gastos, error: null };
  }
}

export const mesDe = (g: Gasto) => g.fecha.slice(0, 7);
export const sumar = (gastos: Gasto[]) => gastos.reduce((s, g) => s + g.total, 0);

// Suma por grupo (mes o categoría), del grupo mayor al menor.
export function sumarPor(gastos: Gasto[], grupo: (g: Gasto) => string): { nombre: string; total: number }[] {
  const sumas = new Map<string, number>();
  for (const g of gastos) sumas.set(grupo(g), (sumas.get(grupo(g)) ?? 0) + g.total);
  return [...sumas].map(([nombre, total]) => ({ nombre, total })).sort((a, b) => b.total - a.total);
}
