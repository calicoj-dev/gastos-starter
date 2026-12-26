"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { guardarGasto, leerFoto } from "@/app/gastos/acciones";
import { IDIOMA } from "@/lib/config";
import { achicar } from "@/lib/foto";

type Datos = { negocio: string; fecha: string; total: string; categoria: string; duda: string };

export function NuevoGasto({ hoy, categorias, conFotos }: { hoy: string; categorias: string[]; conFotos: boolean }) {
  const vacio: Datos = { negocio: "", fecha: hoy, total: "", categoria: "", duda: "" };
  const [datos, setDatos] = useState<Datos | null>(null);
  const [foto, setFoto] = useState<{ blob: Blob; url: string } | null>(null);
  const [aviso, setAviso] = useState<{ tipo: "error" | "listo"; texto: string } | null>(null);
  const [repetido, setRepetido] = useState("");
  const [leyendo, setLeyendo] = useState(false);
  const [guardando, empezar] = useTransition();
  const entrada = useRef<HTMLInputElement>(null);
  const router = useRouter();

  function limpiar() {
    if (foto) URL.revokeObjectURL(foto.url);
    setFoto(null);
    setDatos(null);
    setRepetido("");
  }

  async function alEscoger(archivo: File | undefined) {
    if (!archivo) return;
    limpiar();
    setAviso(null);
    setLeyendo(true);
    try {
      const blob = await achicar(archivo);
      setFoto({ blob, url: URL.createObjectURL(blob) });
      const envio = new FormData();
      envio.set("foto", blob, "recibo.jpg");
      const r = await leerFoto(envio);
      if ("error" in r) setAviso({ tipo: "error", texto: r.error });
      else setDatos({ ...r.lectura, total: r.lectura.total === null ? "" : r.lectura.total.toLocaleString(IDIOMA) });
    } catch {
      setAviso({ tipo: "error", texto: "No pude abrir esa foto o no hay internet. Prueba otra vez." });
    } finally {
      setLeyendo(false);
      if (entrada.current) entrada.current.value = "";
    }
  }

  function guardar(igual: boolean) {
    if (!datos) return;
    const envio = new FormData();
    for (const campo of ["negocio", "fecha", "total", "categoria"] as const) envio.set(campo, datos[campo]);
    if (foto) envio.set("foto", foto.blob, "recibo.jpg");
    if (igual) envio.set("guardar_igual", "si");
    setAviso(null);
    setRepetido("");
    empezar(async () => {
      try {
        const r = await guardarGasto(envio);
        if ("error" in r) return setAviso({ tipo: "error", texto: r.error });
        if ("repetido" in r) return setRepetido(r.repetido);
        limpiar();
        setAviso({ tipo: "listo", texto: "Gasto guardado." });
        router.refresh();
      } catch {
        setAviso({ tipo: "error", texto: "No se pudo guardar. Revisa el internet y prueba otra vez." });
      }
    });
  }

  const cambiar = (campo: keyof Datos) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setRepetido("");
    setDatos((d) => (d ? { ...d, [campo]: e.target.value } : d));
  };

  return (
    <section className="tarjeta space-y-4" aria-live="polite">
      {aviso && <p className={aviso.tipo === "error" ? "error" : "rounded-lg bg-green-50 p-3 text-base text-green-800"}>{aviso.texto}</p>}

      {!datos && !leyendo && (
        <div className="flex flex-col gap-3 sm:flex-row">
          {conFotos && (
            <label className="boton flex-1 cursor-pointer py-4 text-lg focus-within:ring-2 focus-within:ring-principal focus-within:ring-offset-2">
              Tomar foto del recibo
              <input ref={entrada} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => alEscoger(e.target.files?.[0])} />
            </label>
          )}
          <button type="button" className={conFotos ? "boton-claro py-4" : "boton flex-1 py-4 text-lg"} onClick={() => { setAviso(null); setDatos(vacio); }}>
            {foto ? "Escribirlo a mano con esta foto" : "Escribirlo a mano"}
          </button>
        </div>
      )}

      {leyendo && (
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {foto && <img src={foto.url} alt="" className="h-28 w-20 rounded-lg object-cover" />}
          <p className="animate-pulse text-lg">Claude está leyendo el recibo…</p>
        </div>
      )}

      {datos && (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); guardar(false); }}>
          <h2 className="text-xl font-semibold">{foto ? "Revisa antes de guardar" : "Nuevo gasto"}</h2>
          {datos.duda && <p className="rounded-lg bg-amber-50 p-3 text-base text-amber-900"><strong>Claude tiene una duda:</strong> {datos.duda}</p>}
          <div className={foto ? "grid gap-5 sm:grid-cols-[13rem_1fr]" : ""}>
            {foto && (
              <a href={foto.url} target="_blank" rel="noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={foto.url} alt="El recibo que fotografiaste" className="max-h-80 w-full rounded-lg border border-stone-200 bg-stone-100 object-contain" />
              </a>
            )}
            <div className="space-y-4">
              <div>
                <label className="etiqueta" htmlFor="negocio">Negocio</label>
                <input className="campo" id="negocio" value={datos.negocio} onChange={cambiar("negocio")} maxLength={120} required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="etiqueta" htmlFor="total">Total</label>
                  <input className="campo" id="total" inputMode="decimal" value={datos.total} onChange={cambiar("total")} required />
                </div>
                <div>
                  <label className="etiqueta" htmlFor="fecha">Fecha</label>
                  <input className="campo" id="fecha" type="date" value={datos.fecha} onChange={cambiar("fecha")} required />
                </div>
              </div>
              <div>
                <label className="etiqueta" htmlFor="categoria">Categoría</label>
                <select className="campo" id="categoria" value={datos.categoria} onChange={cambiar("categoria")} required>
                  <option value="" disabled>Escoge una</option>
                  {categorias.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
          </div>
          {repetido ? (
            <div className="space-y-3 rounded-lg border border-amber-300 bg-amber-50 p-4">
              <p className="text-base"><strong>Puede ser un recibo repetido.</strong> Ya guardaste un gasto de «{repetido}» con la misma fecha y el mismo total.</p>
              <div className="flex flex-wrap gap-3">
                <button type="button" className="boton" onClick={() => { limpiar(); setAviso(null); }}>No guardarlo</button>
                <button type="button" className="boton-claro" disabled={guardando} onClick={() => guardar(true)}>Guardar de todos modos</button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              <button className="boton flex-1" disabled={guardando}>{guardando ? "Guardando…" : "Guardar gasto"}</button>
              <button type="button" className="boton-claro" disabled={guardando} onClick={() => { limpiar(); setAviso(null); }}>Cancelar</button>
            </div>
          )}
        </form>
      )}

      {conFotos && !datos && !leyendo && <p className="text-sm text-stone-600">La foto se envía a Claude para leerla. Usa los recibos de práctica.</p>}
    </section>
  );
}
