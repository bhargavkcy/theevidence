/**
 * Persistence for the Myraa UI, through the API (or this browser's store when there is no
 * backend; see src/lib/device-api.ts). Reads resolve, writes resolve only once stored, and
 * failures throw a StorageError whose message is safe to show.
 */

import type { ApiResult } from '@evidence/api-client';
import type { PhotoVariant } from '@evidence/config';
import { api } from '@/lib/api';

/** A failed read or write, with a message written for the person using the app. */
export class StorageError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
    this.name = 'StorageError';
  }
}

export function unwrap<T>(result: ApiResult<T>): T {
  if (result.ok) return result.data;
  throw new StorageError(result.message, result.code);
}

/** Store one photo file under `<photoId>:<variant>`. */
export async function putPhoto(id: string, variant: PhotoVariant, blob: Blob): Promise<void> {
  const form = new FormData();
  form.append('key', `${id}:${variant}`);
  form.append('file', blob, `${id}-${variant}`);
  unwrap(await api.photos.upload(form));
}

/** A stored photo, or undefined when it is missing or unreachable (the UI shows a placeholder). */
export async function getBlob(id: string, variant: PhotoVariant): Promise<Blob | undefined> {
  const result = await api.photos.get(id, variant);
  return result.ok ? result.data : undefined;
}
