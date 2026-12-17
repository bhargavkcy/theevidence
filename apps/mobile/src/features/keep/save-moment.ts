/**
 * Saves a moment from the native Keep screen. Order matters (same as the web app): photos
 * first, the post last — a post is never saved pointing at media the server does not have.
 * If any step fails, nothing the person typed is lost; the screen keeps the draft for retry.
 */

import type { ApiResult } from '@evidence/api-client';
import type { Post } from '@evidence/core';
import { api } from '@/lib/api';
import type { PreparedImage } from './prepare-image';

function mediaForm(imageId: string, variant: 'original' | 'thumb', uri: string): FormData {
  const form = new FormData();
  form.append('key', `${imageId}:${variant}`);
  // React Native's FormData streams a local file from its uri.
  form.append('file', { uri, name: `${imageId}-${variant}.jpg`, type: 'image/jpeg' });
  return form;
}

export async function saveMoment(
  post: Post,
  images: readonly PreparedImage[],
): Promise<ApiResult<Post>> {
  for (const image of images) {
    const original = await api.media.upload(mediaForm(image.ref.id, 'original', image.originalUri));
    if (!original.ok) return original;
    const thumb = await api.media.upload(mediaForm(image.ref.id, 'thumb', image.thumbUri));
    if (!thumb.ok) return thumb;
  }
  return api.posts.put(post);
}
