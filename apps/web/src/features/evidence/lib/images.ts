import { APP_CONFIG } from '@evidence/config';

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

/** Said when a photo is over the upload limit and this browser can't make it smaller. */
export const TOO_BIG = 'This photo is too big to add here. Try a JPG or a smaller photo.';

/**
 * The JPEG encodes to try, in order, until one fits: quality 0.9 down to 0.7 at full size, then
 * the long edge 15% smaller each step, at 0.7. Never larger than the photo; stops near 320px.
 */
export function* fitTries(width: number, height: number) {
  for (const quality of [0.9, 0.8, 0.7]) yield { quality, width, height };
  for (let s = 0.85; Math.max(width, height) * s >= 320; s *= 0.85)
    yield { quality: 0.7, width: Math.round(width * s), height: Math.round(height * s) };
}

/**
 * The file to upload: the photo itself when it fits APP_CONFIG.maxUploadBytes, else a smaller
 * JPEG with the same name. Null when it is too big and can't be decoded here (HEIC on Windows).
 */
export async function fitUpload(file: File): Promise<File | null> {
  if (file.size <= APP_CONFIG.maxUploadBytes) return file;
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    return null;
  }
  try {
    const canvas = document.createElement('canvas');
    for (const t of fitTries(bmp.width, bmp.height)) {
      canvas.width = t.width;
      canvas.height = t.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.fillStyle = '#fff'; // a see-through PNG would turn black in a JPEG
      ctx.fillRect(0, 0, t.width, t.height);
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bmp, 0, 0, t.width, t.height);
      const blob = await canvasToBlob(canvas, 'image/jpeg', t.quality);
      if (!blob) return null;
      if (blob.size <= APP_CONFIG.maxUploadBytes)
        return new File([blob], `${file.name.replace(/\.[^.]*$/, '') || 'photo'}.jpg`, {
          type: 'image/jpeg',
          lastModified: file.lastModified,
        });
    }
    return null;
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

/**
 * When a JPEG photo was taken, from its EXIF (DateTimeOriginal, else DateTime): "2026-06-14"
 * and "21:04". Null when the photo doesn't say, so nothing is ever guessed.
 */
export function exifDate(buf: ArrayBuffer): { day: string; time: string } | null {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return null;
  let at = 2;
  while (at + 4 <= v.byteLength) {
    const marker = v.getUint16(at);
    const len = v.getUint16(at + 2);
    if (marker === 0xffe1 && v.getUint32(at + 4) === 0x45786966) return fromTiff(v, at + 10);
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return null;
    at += 2 + len;
  }
  return null;
}

function fromTiff(v: DataView, tiff: number) {
  if (tiff + 8 > v.byteLength) return null;
  const le = v.getUint16(tiff) === 0x4949;
  const u16 = (o: number) => v.getUint16(o, le);
  const u32 = (o: number) => v.getUint32(o, le);
  const entries = (ifd: number) => {
    const out = new Map<number, number>();
    if (ifd + 2 > v.byteLength) return out;
    for (let i = 0, n = u16(ifd); i < n && ifd + 14 + i * 12 <= v.byteLength; i++) {
      const e = ifd + 2 + i * 12;
      out.set(u16(e), u32(e + 8));
    }
    return out;
  };
  const ifd0 = entries(tiff + u32(tiff + 4));
  const sub = ifd0.get(0x8769);
  const off = (sub !== undefined ? entries(tiff + sub).get(0x9003) : undefined) ?? ifd0.get(0x0132);
  if (off === undefined || tiff + off + 19 > v.byteLength) return null;
  const s = String.fromCharCode(...new Uint8Array(v.buffer, v.byteOffset + tiff + off, 19));
  const m = /^(\d{4}):(\d\d):(\d\d) (\d\d):(\d\d)/.exec(s);
  if (!m || m[1] === '0000') return null;
  return { day: `${m[1]}-${m[2]}-${m[3]}`, time: `${m[4]}:${m[5]}` };
}
