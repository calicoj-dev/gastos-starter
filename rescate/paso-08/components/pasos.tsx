import { BotonCopiar } from "@/components/boton-copiar";
import { faltaLaTabla } from "@/lib/errores";
import { leerSql } from "@/lib/sql";

// Avisos que aparecen mientras falta un paso. Dicen qué hacer a continuación.

export function AvisoConectarSupabase() {
  return (
    <div className="tarjeta border-amber-300 bg-amber-50">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Falta un paso</p>
      <h2 className="mt-1 text-lg font-semibold">Conecta tu base de datos</h2>
      <p className="mt-2 text-sm text-stone-700">Tu página ya está publicada. Para guardar tus gastos necesita una base de datos.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700">
        <li>En Vercel, abre tu proyecto → <strong>Settings</strong> → <strong>Environment Variables</strong>.</li>
        <li>Agrega <code>NEXT_PUBLIC_SUPABASE_URL</code> y <code>NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY</code>.</li>
        <li>Ve a <strong>Deployments</strong>, abre el menú del primero y pulsa <strong>Redeploy</strong>.</li>
      </ol>
    </div>
  );
}

export function AvisoConectarClaude() {
  return (
    <div className="tarjeta border-amber-300 bg-amber-50">
      <p className="text-sm font-semibold text-amber-800">Falta un paso</p>
      <h2 className="mt-1 text-lg font-semibold">Conecta la clave de Claude</h2>
      <p className="mt-2 text-stone-700">Con ella la app lee las fotos. Mientras tanto puedes escribir los gastos a mano.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-stone-700">
        <li>En Vercel, abre tu proyecto → <strong>Settings</strong> → <strong>Environment Variables</strong>.</li>
        <li>Agrega <code>ANTHROPIC_API_KEY</code>, pega la clave y en <strong>Type</strong> elige <strong>Secret</strong>.</li>
        <li>Ve a <strong>Deployments</strong>, abre el menú del primero y pulsa <strong>Redeploy</strong>.</li>
      </ol>
      <p className="mt-2 text-stone-700">La clave es secreta: no la pegues en GitHub, en un chat ni en el código.</p>
    </div>
  );
}

// Dice qué paso de la base de datos falta para ver los gastos.
export function AvisoDeGastos({ error }: { error: { code?: string; message: string } }) {
  if (error.code === "42703") return <AvisoCrearTabla tabla="recibos" archivo="03_recibos.sql" />;
  if (faltaLaTabla(error)) return <AvisoCrearTabla tabla="gastos" archivo="02_gastos.sql" />;
  return <p className="error">{error.message}</p>;
}

export async function AvisoCrearTabla({ tabla, archivo }: { tabla: string; archivo: string }) {
  const sql = await leerSql(archivo);
  return (
    <div className="tarjeta border-amber-300 bg-amber-50">
      <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">Falta un paso</p>
      <h2 className="mt-1 text-lg font-semibold">Crea la tabla «{tabla}»</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-stone-700">
        <li>Copia el texto con el botón.</li>
        <li>En Supabase, abre <strong>SQL Editor</strong>, pégalo y pulsa <strong>Run</strong>.</li>
        <li>Vuelve aquí y recarga la página.</li>
      </ol>
      <div className="mt-4"><BotonCopiar texto={sql} etiqueta="Copiar SQL" /></div>
      <pre className="mt-4 max-h-72 overflow-auto rounded-lg bg-stone-900 p-4 text-xs text-stone-100">{sql}</pre>
      <p className="mt-2 text-xs text-stone-500">Archivo: supabase/sql/{archivo}</p>
    </div>
  );
}
