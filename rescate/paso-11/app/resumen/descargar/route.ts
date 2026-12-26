import { misGastos } from "@/lib/gastos";
import { perfilActual } from "@/lib/perfil";

// Excel ejecuta lo que empieza con = + - @. El apóstrofo lo deja como texto.
const celda = (t: string) => `"${(/^[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`;

export async function GET(peticion: Request) {
  if (!(await perfilActual())) return Response.redirect(new URL("/entrar", peticion.url));
  const { gastos, error } = await misGastos();
  if (error) return new Response("No se pudo preparar el archivo. Prueba otra vez.", { status: 500 });
  const filas = gastos.map((g) => [g.fecha, celda(g.negocio), celda(g.categoria), String(g.total).replace(".", ",")].join(";"));
  // La marca del principio le dice a Excel que hay tildes.
  return new Response("\uFEFF" + ["Fecha;Negocio;Categoría;Total", ...filas].join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="gastos.csv"', "Cache-Control": "no-store" },
  });
}
