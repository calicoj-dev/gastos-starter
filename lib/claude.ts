import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

// La clave vive en Vercel. Este archivo solo corre en el servidor: la clave nunca llega al celular.
const CLAVE = (process.env.ANTHROPIC_API_KEY ?? "").trim();
const MODELO = "claude-haiku-5-5";

export const claudeConectado = () => CLAVE.startsWith("sk-ant-");

// Le muestra una foto JPG a Claude y recibe los datos con la forma que pide el esquema.
export async function mirarFoto<T>(foto: Buffer, instrucciones: string, esquema: z.ZodType<T>): Promise<{ datos: T } | { error: string }> {
  if (!claudeConectado()) return { error: "Falta conectar la clave de Claude." };
  const claude = new Anthropic({ apiKey: CLAVE, timeout: 25_000, maxRetries: 1 });
  try {
    const respuesta = await claude.messages.parse({
      model: MODELO,
      max_tokens: 4000,
      system: instrucciones,
      output_config: { effort: "low", format: zodOutputFormat(esquema) },
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: "image/jpeg", data: foto.toString("base64") } },
            { type: "text", text: "Lee esta foto." },
          ],
        },
      ],
    });
    const datos = respuesta.parsed_output;
    return datos ? { datos } : { error: "Claude no pudo leer esta foto. Toma otra o escríbelo a mano." };
  } catch (e) {
    return { error: explicar(e) };
  }
}

// Convierte los errores más comunes en mensajes claros. La clave nunca aparece en ellos.
function explicar(e: unknown): string {
  if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) return "La clave de Claude no funciona: está mal copiada o ya la borraron.";
  if (e instanceof Anthropic.RateLimitError) return "Hay muchas fotos al mismo tiempo. Espera un momento y prueba otra vez.";
  if (e instanceof Anthropic.BadRequestError && e.message.includes("usage limits")) return "La clave llegó a su límite de gasto. Puedes escribir el gasto a mano.";
  if (e instanceof Anthropic.APIConnectionError) return "Claude tardó demasiado en responder. Prueba otra vez.";
  console.error("mirarFoto", e instanceof Anthropic.APIError ? e.status : e);
  return "Claude no pudo leer la foto. Prueba otra vez o escribe el gasto a mano.";
}
