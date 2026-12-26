import { IDIOMA, ZONA_HORARIA } from "@/lib/config";

const enUTC = (f: string) => {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(Date.UTC(a ?? 1970, (m ?? 1) - 1, d ?? 1));
};

// Una fecha sin hora (date) se muestra tal cual, sin convertirla de zona.
export function verFecha(f: string): string {
  return enUTC(f).toLocaleDateString(IDIOMA, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

// "2026-12" -> "diciembre de 2026"
export function verMes(mes: string): string {
  return enUTC(`${mes}-01`).toLocaleDateString(IDIOMA, { month: "long", year: "numeric", timeZone: "UTC" });
}

// ¿Es una fecha real, escrita AAAA-MM-DD?
export function fechaValida(f: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f)) return false;
  const d = enUTC(f);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === f;
}

// La fecha de hoy en la zona del negocio, como AAAA-MM-DD.
export function hoyAqui(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA_HORARIA }).format(new Date());
}
