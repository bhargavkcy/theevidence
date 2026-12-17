import { useBlobUrl } from '../lib/blobUrl';
import type { BlobVariant } from '../lib/db';
import type { ImageRef, Post } from '../lib/types';

/** Short alt text from a post's words, so screen readers and failed images aren't blank. */
export function altFor(p: Pick<Post, 'title' | 'body'> | undefined): string {
  if (!p) return '';
  const t = (p.title || p.body || '').trim();
  return t ? t.slice(0, 120) : 'Saved image';
}

function Cell({ im, single, alt }: { im: ImageRef; single: boolean; alt: string }) {
  const url = useBlobUrl(im.undecoded ? undefined : im.id, 'thumb');
  const ratio = Math.min(Math.max(im.height / Math.max(im.width, 1), 0.2), 1.25);
  if (im.undecoded) {
    return (
      <div
        className="media-cell media-undecoded"
        style={single ? { aspectRatio: '1 / 0.66' } : undefined}
        title={alt}
      >
        <span>iPhone photo — kept, preview not supported here</span>
      </div>
    );
  }
  return (
    <div className="media-cell" style={single ? { aspectRatio: `1 / ${ratio}` } : undefined}>
      {url && <img src={url} alt={alt} loading="lazy" decoding="async" />}
    </div>
  );
}

export function MediaGrid({ images, alt = '' }: { images: ImageRef[]; alt?: string }) {
  if (!images.length) return null;
  const shown = images.slice(0, 4);
  return (
    <div className={`media-grid n${shown.length}`}>
      {shown.map((im) => (
        <Cell key={im.id} im={im} single={shown.length === 1} alt={alt} />
      ))}
      {images.length > 4 && <span className="media-more">+{images.length - 4}</span>}
    </div>
  );
}

export function Thumb({
  im,
  className,
  alt = '',
}: {
  im: ImageRef;
  className?: string;
  alt?: string;
}) {
  const url = useBlobUrl(im.undecoded ? undefined : im.id, 'thumb');
  return (
    <div className={className}>
      {url ? (
        <img src={url} alt={alt} loading="lazy" decoding="async" />
      ) : im.undecoded ? (
        <span className="media-dot" aria-hidden="true" />
      ) : null}
    </div>
  );
}

/** One image at a chosen variant (used by KeepSheet / Palette). */
export function Media({
  im,
  variant = 'thumb',
  className,
  alt = '',
}: {
  im: ImageRef;
  variant?: BlobVariant;
  className?: string;
  alt?: string;
}) {
  const url = useBlobUrl(im.undecoded ? undefined : im.id, variant);
  return url ? (
    <img src={url} alt={alt} className={className} loading="lazy" decoding="async" />
  ) : (
    <span className={className} aria-hidden="true" />
  );
}
