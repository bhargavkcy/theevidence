/**
 * Turns a picked photo into the two files the server stores (same contract as the web app):
 *   original — longest edge capped at 2048px, JPEG
 *   thumb    — fits 720 × 2000, JPEG (the grid size the web app uses)
 *
 * Re-encoding also strips EXIF, so a photo's GPS location never leaves the phone.
 */

import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Crypto from 'expo-crypto';
import type { Photo } from '@evidence/core';
import { fitWithin } from './image-size';

const ORIGINAL_MAX_EDGE = 2048;
const THUMB_MAX_W = 720;
const THUMB_MAX_H = 2000;

export interface PickedPhoto {
  uri: string;
  width: number;
  height: number;
  fileName?: string | null | undefined;
  fileSize?: number | null | undefined;
}

export interface PreparedImage {
  photo: Photo;
  originalUri: string;
  thumbUri: string;
}

async function render(uri: string, size: { width: number; height: number }, compress: number) {
  const context = ImageManipulator.manipulate(uri);
  context.resize(size);
  const image = await context.renderAsync();
  return image.saveAsync({ format: SaveFormat.JPEG, compress });
}

/** A short random id that fits the server's media-key rule ([A-Za-z0-9_-]). */
export function newId(): string {
  return Crypto.randomUUID().replace(/-/g, '').slice(0, 16);
}

export async function prepareImage(photo: PickedPhoto): Promise<PreparedImage> {
  const id = newId();
  const original = await render(
    photo.uri,
    fitWithin(photo.width, photo.height, ORIGINAL_MAX_EDGE, ORIGINAL_MAX_EDGE),
    0.9,
  );
  const thumb = await render(
    photo.uri,
    fitWithin(photo.width, photo.height, THUMB_MAX_W, THUMB_MAX_H),
    0.86,
  );
  return {
    photo: {
      id,
      width: original.width,
      height: original.height,
      type: 'image/jpeg',
      fileName: photo.fileName ? photo.fileName.slice(0, 500) : null,
      // The picked file's size, as the schema asks; the upload is the re-encoded copy.
      sizeBytes: photo.fileSize != null && photo.fileSize >= 0 ? Math.round(photo.fileSize) : null,
      hasPreview: true,
    },
    originalUri: original.uri,
    thumbUri: thumb.uri,
  };
}
