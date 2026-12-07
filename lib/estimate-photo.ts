const MAX_BYTES = 700000;
const decode = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("format"));
    img.src = url;
  });
export async function preparePhoto(file: File) {
  if (file.size > 20 * 1024 * 1024 || !file.size) throw new Error("size");
  const heic =
    /\.(heic|heif)$/i.test(file.name) || /image\/hei[cf]/.test(file.type);
  if (!heic && !["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("format");
  let url = URL.createObjectURL(file);
  try {
    let image: HTMLImageElement;
    try {
      image = await decode(url);
    } catch (err) {
      if (!heic) throw err;
      const { heicTo } = await import("heic-to/csp");
      const converted = await heicTo({
        blob: file,
        type: "image/jpeg",
        quality: 0.9,
      });
      URL.revokeObjectURL(url);
      url = URL.createObjectURL(converted);
      image = await decode(url);
    }
    const canvas = document.createElement("canvas");
    for (const longEdge of [1800, 1400, 1000, 720]) {
      const ratio = Math.min(
        1,
        longEdge / Math.max(image.naturalWidth, image.naturalHeight),
      );
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("format");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) =>
        canvas.toBlob(done, "image/jpeg", 0.82),
      );
      if (blob && blob.size <= MAX_BYTES)
        return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
    throw new Error("size");
  } finally {
    URL.revokeObjectURL(url);
  }
}
