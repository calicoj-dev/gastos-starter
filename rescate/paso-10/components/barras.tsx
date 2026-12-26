import { verDinero } from "@/lib/dinero";

// Barras con su valor escrito al lado: se entienden sin tocar nada.
export function Barras({ titulo, datos }: { titulo: string; datos: { nombre: string; total: number }[] }) {
  const mayor = Math.max(...datos.map((d) => d.total), 1);
  return (
    <section className="tarjeta">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <ul className="mt-4 space-y-3">
        {datos.map((d) => (
          <li key={d.nombre}>
            <div className="flex justify-between gap-3">
              <span className="first-letter:uppercase">{d.nombre}</span>
              <span className="font-semibold tabular-nums">{verDinero(d.total)}</span>
            </div>
            <div className="mt-1 h-3 rounded-full bg-stone-100" aria-hidden>
              <div className="h-3 rounded-full bg-principal" style={{ width: `${Math.max(1, (d.total / mayor) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
