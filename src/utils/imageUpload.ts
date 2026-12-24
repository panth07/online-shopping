/**
 * Reads an uploaded image file and resizes/compresses it to a compact data URL
 * so custom product and category images persist cleanly in browser storage.
 */
export async function processImageUpload(
  file: File,
  maxDimension = 960
): Promise<{ dataUrl: string; width: number; height: number; sizeKb: number }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or SVG).');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (file.type === 'image/svg+xml') {
    return {
      dataUrl: rawDataUrl,
      width: 400,
      height: 300,
      sizeKb: Math.max(1, Math.round(rawDataUrl.length / 1024)),
    };
  }

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode uploaded image.'));
    image.src = rawDataUrl;
  });

  const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      dataUrl: rawDataUrl,
      width: img.width,
      height: img.height,
      sizeKb: Math.max(1, Math.round(rawDataUrl.length / 1024)),
    };
  }

  ctx.drawImage(img, 0, 0, width, height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
  return {
    dataUrl,
    width,
    height,
    sizeKb: Math.max(1, Math.round((dataUrl.length * 3) / 4 / 1024)),
  };
}

export function slugifyId(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}
