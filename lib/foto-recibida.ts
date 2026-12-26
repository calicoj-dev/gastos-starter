const MAXIMO = 4 * 1024 * 1024;

// Saca la foto de un formulario, o null si no sirve. Una foto JPG de verdad empieza con estos tres números.
export async function fotoDe(formulario: FormData): Promise<Buffer | null> {
  const foto = formulario.get("foto");
  if (!(foto instanceof File) || foto.size === 0 || foto.size > MAXIMO) return null;
  const datos = Buffer.from(await foto.arrayBuffer());
  return datos[0] === 0xff && datos[1] === 0xd8 && datos[2] === 0xff ? datos : null;
}
