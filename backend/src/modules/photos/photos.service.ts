import type { AppDeps } from '../../types/deps';
import { createMemoriesRepository } from '../memories/memories.repository';
import { createPhotosRepository, type PhotoFileRef } from './photos.repository';

const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
const HEIC_BRANDS = new Set(['heic', 'heix', 'heim', 'heis', 'hevc', 'hevx']);

/**
 * The file's real type from its first bytes, or null when it is not a photo we keep. The type
 * the browser claims is never trusted: it decides how the file is served back.
 */
export function photoTypeOf(b: Buffer): string | null {
  const ascii = (from: number, to: number): string => b.toString('latin1', from, to);
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(PNG)) return 'image/png';
  if (ascii(0, 6) === 'GIF87a' || ascii(0, 6) === 'GIF89a') return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (b.length >= 12 && ascii(4, 8) === 'ftyp') {
    // An ISO box: the main brand, then compatible brands up to the box's end.
    const end = Math.min(b.readUInt32BE(0), b.length, 256);
    const brands = [ascii(8, 12)];
    for (let i = 16; i + 4 <= end; i += 4) brands.push(ascii(i, i + 4));
    if (brands.some((x) => x === 'avif' || x === 'avis')) return 'image/avif';
    if (brands.some((x) => HEIC_BRANDS.has(x))) return 'image/heic';
    if (brands.some((x) => x === 'mif1' || x === 'msf1')) return 'image/heif';
    // A voice note recorded by Safari.
    if (brands.some((x) => x === 'M4A ' || x === 'mp42' || x === 'isom')) return 'audio/mp4';
  }
  return audioTypeOf(b);
}

/** A kept voice note's real type from its first bytes (Chrome and Firefox record WebM or Ogg). */
function audioTypeOf(b: Buffer): string | null {
  const ascii = (from: number, to: number): string => b.toString('latin1', from, to);
  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return 'audio/webm';
  if (ascii(0, 4) === 'OggS') return 'audio/ogg';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return 'audio/wav';
  if (ascii(0, 3) === 'ID3' || (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0)) return 'audio/mpeg';
  return null;
}

const HOUR = 60 * 60 * 1000;
/** An upload younger than this may still be waiting for its memory to be saved. */
const ORPHAN_GRACE_MS = 24 * HOUR;
/**
 * shortcut: only uploads from the last week are checked, so the work per run stays small; the
 * job runs once a day, so each file is checked about six times first. An orphan made while the
 * job was down for over a week stays; widen the window (or sweep once by hand) if that happens.
 */
const ORPHAN_WINDOW_MS = 7 * 24 * HOUR;

export function createPhotosService({ db }: AppDeps) {
  const photos = createPhotosRepository(db);
  const memories = createMemoriesRepository(db);

  return {
    /**
     * Delete photos no memory points at: uploaded, then the save failed or was abandoned.
     * Returns how many files were removed.
     */
    async sweepOrphans(now: Date = new Date()): Promise<number> {
      const files = await photos.uploadedBetween(
        new Date(now.getTime() - ORPHAN_WINDOW_MS),
        new Date(now.getTime() - ORPHAN_GRACE_MS),
      );
      const referenced = new Map<string, Set<string>>();
      const orphans: PhotoFileRef['fileId'][] = [];
      for (const f of files) {
        let ids = referenced.get(f.userId);
        if (!ids) {
          ids = await memories.referencedPhotoIds(f.userId);
          referenced.set(f.userId, ids);
        }
        if (!ids.has(f.photoId)) orphans.push(f.fileId);
      }
      await photos.deleteFiles(orphans);
      return orphans.length;
    },
  };
}
