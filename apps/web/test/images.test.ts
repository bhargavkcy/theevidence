import { describe, expect, it } from 'vitest';
import { exifDate } from '@/features/evidence/lib/images';

/** A tiny JPEG whose EXIF says when it was taken (big-endian, DateTimeOriginal in the Exif IFD). */
function jpeg(date: string | null): ArrayBuffer {
  const tiff: number[] = [0x4d, 0x4d, 0, 42, 0, 0, 0, 8]; // header, IFD0 at 8
  const u16 = (n: number) => [n >> 8, n & 255];
  const u32 = (n: number) => [n >>> 24, (n >> 16) & 255, (n >> 8) & 255, n & 255];
  tiff.push(...u16(1), ...u16(0x8769), ...u16(4), ...u32(1), ...u32(26), ...u32(0)); // IFD0 → Exif IFD at 26
  tiff.push(...u16(date ? 1 : 0));
  if (date) tiff.push(...u16(0x9003), ...u16(2), ...u32(20), ...u32(44));
  tiff.push(...u32(0));
  if (date) tiff.push(...[...date].map((c) => c.charCodeAt(0)), 0);
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, ...u16(app1.length + 2), ...app1, 0xff, 0xd9])
    .buffer;
}

describe('a photo’s own date', () => {
  it('reads the day and time the photo was taken', () => {
    expect(exifDate(jpeg('2026:06:14 21:04:33'))).toEqual({ day: '2026-06-14', time: '21:04' });
  });
  it('says nothing when the photo has no date, or is not a JPEG', () => {
    expect(exifDate(jpeg(null))).toBeNull();
    expect(exifDate(new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer)).toBeNull();
  });
});
