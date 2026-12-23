/** The server keeps pictures up to 1.9 MB. */
const ROOM = 1_800_000;
const PLAIN = /^image\/(png|jpeg|gif|webp)$/;
const PICTURE = /\.(png|jpe?g|gif|webp|heic|heif|avif|bmp|tiff?)$/i;

export const isPicture = (file: File) => (file.type.startsWith("image/") && file.type !== "image/svg+xml") || PICTURE.test(file.name);

/** A picture small enough to keep, still large enough to read. */
export async function shrink(file: File): Promise<File> {
  if (file.size <= ROOM && PLAIN.test(file.type)) return file;
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("This browser can’t open that picture. Try a PNG or a JPEG.");
  });
  let scale = Math.min(1, 2000 / image.width, 8000 / image.height);
  try {
    for (const quality of [0.9, 0.82, 0.75, 0.7, 0.65, 0.6]) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      const pen = canvas.getContext("2d")!;
      pen.fillStyle = "#fff"; // look: colour what is behind a see-through picture
      pen.fillRect(0, 0, canvas.width, canvas.height);
      pen.drawImage(image, 0, 0, canvas.width, canvas.height);
      const made = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", quality));
      if (made && made.size <= ROOM) return new File([made], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
      scale *= 0.85;
    }
  } finally {
    image.close();
  }
  throw new Error("This picture is too big to keep.");
}
