"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { CATEGORIAS } from "@/lib/config";
import { leerDinero } from "@/lib/dinero";
import { fechaValida } from "@/lib/fechas";
import { crearCliente } from "@/lib/supabase/server";

const fallar = (m: string) => redirect(`/gastos?error=${encodeURIComponent(m)}`);

export async function guardarGasto(formulario: FormData) {
  const negocio = String(formulario.get("negocio") ?? "").trim().slice(0, 120);
  const fecha = String(formulario.get("fecha") ?? "");
  const total = leerDinero(String(formulario.get("total") ?? ""));
  const categoria = String(formulario.get("categoria") ?? "");
  if (!negocio) fallar("Escribe el nombre del negocio.");
  if (!fechaValida(fecha)) fallar("Escoge la fecha.");
  if (total === null) fallar("Escribe el total. Ejemplo: 85500");
  if (!CATEGORIAS.includes(categoria)) fallar("Escoge la categoría.");

  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { error } = await supabase.from("gastos").insert({ negocio, fecha, total, categoria });
  if (error) fallar(error.message);
  revalidatePath("/", "layout");
  redirect("/gastos?guardado=1");
}

export async function borrarGasto(formulario: FormData) {
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { data: borrados, error } = await supabase.from("gastos").delete().eq("id", String(formulario.get("id") ?? "")).select("id");
  if (error) fallar(error.message);
  if (!borrados?.[0]) fallar("Ese gasto ya no existe.");
  revalidatePath("/", "layout");
  redirect("/gastos?borrado=1");
}
