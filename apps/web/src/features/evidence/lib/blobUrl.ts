import { useEffect, useState } from 'react';
import { getBlob, type BlobVariant } from './db';

/**
 * Object-URL cache. Thumbnails are small and reused across the grid, so they stay.
 * Originals are large (full-res slideshow images) — we keep only the most recent few
 * so a long slideshow of big photos can't leak memory and crash on mobile.
 */
const thumbs = new Map<string, string>();
const originals = new Map<string, string>(); // insertion-ordered → LRU
const ORIGINAL_MAX = 12;

const key = (id: string, v: BlobVariant) => `${v}:${id}`;

function store(id: string, variant: BlobVariant, url: string) {
  if (variant === 'thumb') {
    thumbs.set(key(id, variant), url);
    return;
  }
  const k = key(id, variant);
  originals.delete(k);
  originals.set(k, url);
  while (originals.size > ORIGINAL_MAX) {
    const oldest = originals.keys().next().value as string | undefined;
    if (!oldest) break;
    const u = originals.get(oldest);
    if (u) URL.revokeObjectURL(u);
    originals.delete(oldest);
  }
}

function peek(id: string, variant: BlobVariant): string | undefined {
  const k = key(id, variant);
  if (variant === 'thumb') return thumbs.get(k);
  const u = originals.get(k);
  if (u) {
    originals.delete(k); // refresh LRU position
    originals.set(k, u);
  }
  return u;
}

export function seedUrl(id: string, variant: BlobVariant, blob: Blob) {
  if (!peek(id, variant)) store(id, variant, URL.createObjectURL(blob));
}

export function forgetUrls(id: string) {
  for (const v of ['thumb', 'original'] as const) {
    const k = key(id, v);
    const map = v === 'thumb' ? thumbs : originals;
    const u = map.get(k);
    if (u) URL.revokeObjectURL(u);
    map.delete(k);
  }
}

export function forgetAllUrls() {
  for (const m of [thumbs, originals]) {
    m.forEach((u) => URL.revokeObjectURL(u));
    m.clear();
  }
}

export async function loadUrl(id: string, variant: BlobVariant): Promise<string | null> {
  const hit = peek(id, variant);
  if (hit) return hit;
  const b = await getBlob(id, variant);
  if (!b) return null;
  const u = URL.createObjectURL(b);
  store(id, variant, u);
  return u;
}

export function useBlobUrl(id: string | undefined, variant: BlobVariant): string | null {
  const [url, setUrl] = useState<string | null>(() => (id ? (peek(id, variant) ?? null) : null));
  useEffect(() => {
    if (!id) {
      setUrl(null);
      return;
    }
    const hit = peek(id, variant);
    if (hit) {
      setUrl(hit);
      return;
    }
    let alive = true;
    loadUrl(id, variant).then((u) => alive && setUrl(u));
    return () => {
      alive = false;
    };
  }, [id, variant]);
  return url;
}
