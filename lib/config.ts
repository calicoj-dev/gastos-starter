// Los datos de tu negocio. Son lo primero que vas a cambiar.
export const NEGOCIO = {
  nombre: "Mi Negocio",
  ciudad: "Cali",
  lema: "Toma una foto del recibo. La app anota el gasto por ti.",
};

// Las categorías de tus gastos. «Otros» debe quedar siempre de última.
export const CATEGORIAS = ["Ingredientes", "Insumos", "Transporte", "Servicios", "Reparaciones", "Publicidad", "Comidas", "Otros"];

export const NOMBRE_APP = `Gastos de ${NEGOCIO.nombre}`;
export const ZONA_HORARIA = "America/Bogota";
export const IDIOMA = "es-CO";
export const MONEDA = "COP";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function supabaseConectado(): boolean {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_KEY.length > 20;
}
