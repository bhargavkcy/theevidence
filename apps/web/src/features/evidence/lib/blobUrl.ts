import { useEffect, useState } from 'react';
import type { PhotoVariant as BlobVariant } from '@evidence/config';
import { getBlob } from './db';

/**
 * Object-URL caches, least recently used first out. Thumbnails are small and reused across the
 * grid, so many stay; originals are large (full-size slideshow photos), so only a few do, or a
 * long slideshow could run a phone out of memory.
 */
const thumbs = new Map<string, string>();
const originals = new Map<string, string>();
const MAX = { thumb: 400, original: 12 } as const;
/** Fetches on their way, so two cards asking for one photo share one request and one URL. */
const loading = new Map<string, Promise<string | null>>();

const key = (id: string, v: BlobVariant) => `${v}:${id}`;
const mapOf = (v: BlobVariant) => (v === 'thumb' ? thumbs : originals);

function store(id: string, variant: BlobVariant, url: string) {
  const map = mapOf(variant);
  const k = key(id, variant);
  const had = map.get(k);
  if (had && had !== url) URL.revokeObjectURL(had);
  map.delete(k);
  map.set(k, url);
  while (map.size > MAX[variant]) {
    const oldest = map.keys().next().value as string | undefined;
    if (!oldest) break;
    const u = map.get(oldest);
    if (u) URL.revokeObjectURL(u);
    map.delete(oldest);
  }
}

function peek(id: string, variant: BlobVariant): string | undefined {
  const map = mapOf(variant);
  const k = key(id, variant);
  const u = map.get(k);
  if (u) {
    map.delete(k); // most recently used goes to the end
    map.set(k, u);
  }
  return u;
}

export function seedUrl(id: string, variant: BlobVariant, blob: Blob) {
  if (!peek(id, variant)) store(id, variant, URL.createObjectURL(blob));
}

export function forgetUrls(id: string) {
  for (const v of ['thumb', 'original'] as const) {
    const k = key(id, v);
    const map = mapOf(v);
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

export function loadUrl(id: string, variant: BlobVariant): Promise<string | null> {
  const hit = peek(id, variant);
  if (hit) return Promise.resolve(hit);
  const k = key(id, variant);
  let job = loading.get(k);
  if (!job) {
    job = getBlob(id, variant)
      .then((b) => {
        if (!b) return null;
        const u = URL.createObjectURL(b);
        store(id, variant, u);
        return u;
      })
      .finally(() => loading.delete(k));
    loading.set(k, job);
  }
  return job;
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
