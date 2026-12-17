const MAX_W = 720;
const MAX_H = 2000;

function canvasToBlob(c: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> {
  return new Promise((resolve) => c.toBlob(resolve, type, q));
}

export interface Processed {
  thumb: Blob | null;
  width: number;
  height: number;
  /** True when we could not decode the image (e.g. HEIC on Windows). Original is still kept. */
  undecoded: boolean;
}

/**
 * Make a grid thumbnail. The original file is ALWAYS kept by the caller, even on failure.
 * On an undecodable image (HEIC in Chrome/Firefox, corrupt file) we return undecoded:true
 * instead of throwing, so the post still saves and the user is warned — never silently dropped.
 */
export async function processImage(file: Blob): Promise<Processed> {
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    return { thumb: null, width: 0, height: 0, undecoded: true };
  }
  try {
    const { width, height } = bmp;
    const scale = Math.min(1, MAX_W / width, MAX_H / height);
    const w = Math.max(1, Math.round(width * scale));
    const h = Math.max(1, Math.round(height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return { thumb: null, width, height, undecoded: true };
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bmp, 0, 0, w, h);
    let thumb = await canvasToBlob(canvas, 'image/webp', 0.86);
    if (!thumb || thumb.type !== 'image/webp')
      thumb = await canvasToBlob(canvas, 'image/jpeg', 0.88);
    return { thumb, width, height, undecoded: !thumb };
  } finally {
    bmp.close();
  }
}

export function extFor(mime: string | undefined, fallbackName?: string): string {
  const fromName = fallbackName?.match(/\.([a-z0-9]{2,5})$/i)?.[1];
  if (fromName) return fromName.toLowerCase();
  const map: Record<string, string> = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'image/gif': 'gif',
    'image/heic': 'heic',
    'image/avif': 'avif',
  };
  return (mime && map[mime]) || 'img';
}
