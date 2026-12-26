const MAX_EDGE = 1440;
const QUALITY = 0.82;

function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to decode image"));
      img.src = url;
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function sourceSize(source: ImageBitmap | HTMLImageElement): {
  width: number;
  height: number;
} {
  if ("naturalWidth" in source) {
    return { width: source.naturalWidth, height: source.naturalHeight };
  }
  return { width: source.width, height: source.height };
}

/** Resize so the longest edge is at most 1440px; prefer WebP, else JPEG. */
export async function compressImageFile(file: File): Promise<Blob> {
  const source = await loadBitmap(file);
  const { width, height } = sourceSize(source);
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height, 1));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    if ("close" in source) source.close();
    throw new Error("Canvas unsupported");
  }
  ctx.drawImage(source, 0, 0, w, h);
  if ("close" in source) source.close();

  const webp = await canvasToBlob(canvas, "image/webp", QUALITY);
  if (webp && webp.size > 0 && webp.type === "image/webp") {
    return webp;
  }
  const jpeg = await canvasToBlob(canvas, "image/jpeg", QUALITY);
  if (jpeg && jpeg.size > 0) return jpeg;
  throw new Error("Failed to compress image");
}
