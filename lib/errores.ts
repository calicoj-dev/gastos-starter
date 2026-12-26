// Supabase responde con estos códigos cuando la tabla todavía no existe.
export function faltaLaTabla(error: { code?: string; message?: string } | null): boolean {
  if (!error || error.code === "42703") return false; // 42703: la tabla existe, le falta una columna.
  return error.code === "PGRST205" || error.code === "42P01" || /does not exist|could not find the table/i.test(error.message ?? "");
}
