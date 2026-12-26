"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { leerRecibo, type Lectura } from "@/lib/recibo";
import { CATEGORIAS } from "@/lib/config";
import { leerDinero } from "@/lib/dinero";
import { fechaValida } from "@/lib/fechas";
import { fotoDe } from "@/lib/foto-recibida";
import { crearCliente } from "@/lib/supabase/server";

export async function leerFoto(formulario: FormData): Promise<{ lectura: Lectura } | { error: string }> {
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Tu sesión terminó. Entra otra vez." };
  const foto = await fotoDe(formulario);
  if (!foto) return { error: "No pude abrir esa foto. Prueba con otra." };
  return leerRecibo(foto);
}

export async function guardarGasto(formulario: FormData): Promise<{ ok: true } | { error: string } | { repetido: string }> {
  const negocio = String(formulario.get("negocio") ?? "").trim().slice(0, 120);
  const fecha = String(formulario.get("fecha") ?? "");
  const total = leerDinero(String(formulario.get("total") ?? ""));
  const categoria = String(formulario.get("categoria") ?? "");
  if (!negocio) return { error: "Escribe el nombre del negocio." };
  if (!fechaValida(fecha)) return { error: "Escoge la fecha." };
  if (total === null) return { error: "Escribe el total. Ejemplo: 85500" };
  if (!CATEGORIAS.includes(categoria)) return { error: "Escoge la categoría." };

  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Tu sesión terminó. Entra otra vez." };

  if (formulario.get("guardar_igual") !== "si") {
    const { data: iguales, error } = await supabase.from("gastos").select("negocio").eq("fecha", fecha).eq("total", total);
    if (error) return { error: error.message };
    if (iguales[0]) return { repetido: iguales[0].negocio };
  }

  const foto = await fotoDe(formulario);
  const recibo = foto ? `${data.user.id}/${crypto.randomUUID()}.jpg` : null;
  if (foto && recibo) {
    const { error } = await supabase.storage.from("recibos").upload(recibo, foto, { contentType: "image/jpeg" });
    if (error) return { error: `No se pudo guardar la foto: ${error.message}` };
  }
  const { error } = await supabase.from("gastos").insert({ negocio, fecha, total, categoria, recibo });
  if (error) {
    if (recibo) await supabase.storage.from("recibos").remove([recibo]);
    return { error: error.message };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function borrarGasto(formulario: FormData) {
  const supabase = await crearCliente();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/entrar");
  const { data: borrados, error } = await supabase.from("gastos").delete().eq("id", String(formulario.get("id") ?? "")).select("recibo");
  if (error) redirect(`/gastos?error=${encodeURIComponent(error.message)}`);
  if (!borrados[0]) redirect(`/gastos?error=${encodeURIComponent("Ese gasto ya no existe.")}`);
  if (borrados[0].recibo) await supabase.storage.from("recibos").remove([borrados[0].recibo]);
  revalidatePath("/", "layout");
  redirect("/gastos?borrado=1");
}
