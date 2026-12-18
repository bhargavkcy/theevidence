/**
 * Saves a memory from the native Post screen. Order matters (same as the web app): photos
 * first, the memory last — a memory is never saved pointing at photos the server does not have.
 * If any step fails, nothing the person typed is lost; the screen holds the draft for retry.
 */

import type { ApiResult } from '@evidence/api-client';
import type { Memory } from '@evidence/core';
import { api } from '@/lib/api';
import type { PreparedImage } from './prepare-image';

function photoForm(photoId: string, variant: 'original' | 'thumb', uri: string): FormData {
  const form = new FormData();
  form.append('key', `${photoId}:${variant}`);
  // React Native's FormData streams a local file from its uri.
  form.append('file', { uri, name: `${photoId}-${variant}.jpg`, type: 'image/jpeg' });
  return form;
}

export async function saveMemory(
  memory: Memory,
  images: readonly PreparedImage[],
): Promise<ApiResult<Memory>> {
  for (const image of images) {
    const original = await api.photos.upload(photoForm(image.photo.id, 'original', image.originalUri));
    if (!original.ok) return original;
    const thumb = await api.photos.upload(photoForm(image.photo.id, 'thumb', image.thumbUri));
    if (!thumb.ok) return thumb;
  }
  return api.memories.put(memory);
}
