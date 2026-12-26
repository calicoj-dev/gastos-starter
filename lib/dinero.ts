import { IDIOMA, MONEDA } from "@/lib/config";

export function verDinero(n: number): string {
  return new Intl.NumberFormat(IDIOMA, { style: "currency", currency: MONEDA, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(n);
}

// Lee lo que la persona escribe: "$ 85.500", "85500" o "85.500,50".
export function leerDinero(texto: string): number | null {
  const t = texto.replace(/[^\d.,]/g, "");
  if (!t || texto.includes("-")) return null;
  // El último separador es decimal solo si lo siguen 1 o 2 cifras.
  const partes = /^(.*)[.,](\d{1,2})$/.exec(t);
  const n = partes ? Number(`${(partes[1] ?? "").replace(/[.,]/g, "") || "0"}.${partes[2]}`) : Number(t.replace(/[.,]/g, ""));
  return Number.isFinite(n) && n > 0 && n < 1_000_000_000_000 ? n : null;
}
