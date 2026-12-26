// La foto de un celular pesa mucho. Se achica aquí, antes de enviarla.
export async function achicar(archivo: File): Promise<Blob> {
  const imagen = await createImageBitmap(archivo, { imageOrientation: "from-image" });
  const escala = Math.min(1, 1600 / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const pincel = lienzo.getContext("2d")!;
  pincel.fillStyle = "white";
  pincel.fillRect(0, 0, lienzo.width, lienzo.height);
  pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((si, no) => lienzo.toBlob((b) => (b ? si(b) : no(new Error("foto"))), "image/jpeg", 0.85));
}
