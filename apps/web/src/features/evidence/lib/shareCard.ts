import { loadUrl } from './blobUrl';
import { dateOf, stamp, type Mem } from './memory';

/** A share card: one memory drawn as a keepsake postcard (DESIGN.md › Share). */
export type CardShape = 'story' | 'square';

/** Breaks text at spaces so each line fits `width`; a word wider than the width keeps its own line. */
export function wrapLines(measure: (s: string) => number, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > width) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/** The largest size whose lines fit; past the smallest, cuts the last line with "…". */
export function fitWords(
  measure: (s: string, px: number) => number,
  text: string,
  width: number,
  maxLines: (px: number) => number,
  sizes: number[],
): { px: number; lines: string[] } {
  for (const px of sizes) {
    const lines = wrapLines((s) => measure(s, px), text, width);
    if (lines.length <= maxLines(px)) return { px, lines };
  }
  const px = sizes[sizes.length - 1] ?? 20;
  const all = wrapLines((s) => measure(s, px), text, width);
  const lines = all.slice(0, Math.max(1, maxLines(px)));
  const words = (lines.pop() ?? '').split(' ');
  while (words.length > 1 && measure(`${words.join(' ')}…`, px) > width) words.pop();
  lines.push(`${words.join(' ')}…`);
  return { px, lines };
}

export const shareName = (m: Mem) => `Myraa ${dateOf(m.when)}.jpg`;

const C = {
  paper: '#efeee9',
  card: '#fffefb',
  ink: '#272626',
  ink2: '#4c5150',
  ink3: '#5f6766',
  line: '#cfcec7',
  mark: '#2a4954',
  heart: '#ff9933',
  stampLine: '#c99a24',
  stampFill: '#fff0e0',
};
const SERIF = 'Gambetta, Georgia, serif';
const SANS = '"Figtree Variable", system-ui, sans-serif';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, fail) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = fail;
    img.src = src;
  });
}

async function photoOf(m: Mem): Promise<HTMLImageElement | null> {
  const im = m.images[0];
  if (!im || !im.hasPreview) return null;
  try {
    const url = await loadUrl(im.id, 'original');
    return url ? await loadImage(url) : null;
  } catch {
    return null; // a missing photo still makes a card, just without it
  }
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

/** The postage stamp in the paper's corner: dashed gold edge, a saffron heart. */
function drawStamp(g: CanvasRenderingContext2D, cx: number, cy: number, scale: number) {
  g.save();
  g.translate(cx, cy);
  g.scale(scale, scale);
  g.rotate((6 * Math.PI) / 180);
  g.fillStyle = C.stampFill;
  g.strokeStyle = C.stampLine;
  g.lineWidth = 4;
  g.setLineDash([10, 7]);
  roundRect(g, -56, -68, 112, 136, 8);
  g.fill();
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = C.heart;
  g.beginPath();
  g.moveTo(0, 26);
  g.bezierCurveTo(-46, -4, -30, -46, 0, -22);
  g.bezierCurveTo(30, -46, 46, -4, 0, 26);
  g.fill();
  g.restore();
}

/** Draws the card and returns it as a JPEG. */
export async function drawCard(
  m: Mem,
  opts: { shape: CardShape; showWho: boolean },
): Promise<Blob> {
  await Promise.all([
    document.fonts.load(`500 40px ${SERIF}`),
    document.fonts.load(`400 20px ${SANS}`),
    document.fonts.load(`600 20px ${SANS}`),
  ]).catch(() => undefined);
  const photo = await photoOf(m);
  const { cv, g, W, H } = paper(opts.shape);

  // The card: centred, slightly tilted, with a soft shadow.
  const story = opts.shape === 'story';
  const cw = story ? 880 : 860;
  const pad = story ? 64 : 52;
  const inner = cw - pad * 2;
  const photoH = photo ? Math.round(((inner * 3) / 4) * (story ? 1 : 0.62)) : 0;
  const said = (m.title || m.text || '').trim();
  const words = said && m.type === 'quote' ? `“${said}”` : said;
  const who = opts.showWho ? m.from.trim() : '';

  const measure = (s: string, px: number) => {
    g.font = `500 ${px}px ${SERIF}`;
    return g.measureText(s).width;
  };
  const sizes = story ? [64, 56, 48, 42, 36] : photo ? [44, 38, 34, 30] : [56, 48, 42, 36, 32];
  const room = story ? (photo ? 560 : 1100) : photo ? 300 : 620;
  const fit = words
    ? fitWords(measure, words, inner, (px) => Math.max(1, Math.floor(room / (px * 1.32))), sizes)
    : { px: sizes[0] ?? 48, lines: [] };
  const lh = Math.round(fit.px * 1.32);

  const gap = 40;
  const footH = 60;
  const whoH = who ? 64 : 0;
  const ch = pad + (photo ? photoH + gap : 0) + fit.lines.length * lh + whoH + gap + footH + pad;

  g.save();
  g.translate(W / 2, H / 2);
  g.rotate((-1.5 * Math.PI) / 180);
  g.translate(-cw / 2, -ch / 2);

  g.shadowColor = 'rgba(39,38,38,0.16)';
  g.shadowBlur = 48;
  g.shadowOffsetY = 18;
  g.fillStyle = C.card;
  roundRect(g, 0, 0, cw, ch, 28);
  g.fill();
  g.shadowColor = 'transparent';

  let y = pad;
  if (photo) {
    g.save();
    roundRect(g, pad, y, inner, photoH, 16);
    g.clip();
    const s = Math.max(inner / photo.width, photoH / photo.height);
    const dw = photo.width * s;
    const dh = photo.height * s;
    g.drawImage(photo, pad + (inner - dw) / 2, y + (photoH - dh) / 2, dw, dh);
    g.restore();
    y += photoH + gap;
  }

  g.fillStyle = C.ink;
  g.textBaseline = 'alphabetic';
  g.font = `500 ${fit.px}px ${SERIF}`;
  for (const line of fit.lines) {
    y += lh;
    g.fillText(line, pad, y - lh * 0.24);
  }

  if (who) {
    g.fillStyle = C.ink2;
    g.font = `400 ${story ? 32 : 28}px ${SANS}`;
    y += 52;
    g.fillText(`— ${who}`, pad, y - 6);
    y += 12;
  }

  y += gap;
  g.strokeStyle = C.line;
  g.lineWidth = 2;
  g.setLineDash([8, 8]);
  g.beginPath();
  g.moveTo(pad, y);
  g.lineTo(pad + inner, y);
  g.stroke();
  g.setLineDash([]);

  const fy = y + footH / 2 + 10;
  g.textBaseline = 'middle';
  g.fillStyle = C.ink3;
  g.font = `400 ${story ? 30 : 26}px ${SANS}`;
  g.fillText(stamp(m), pad, fy);

  drawMark(g, pad + inner, fy, story);
  g.restore();
  return jpeg(cv);
}

/** "Myraa" in slate with its rounded square, right-aligned at x. */
function drawMark(g: CanvasRenderingContext2D, x: number, y: number, story: boolean) {
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  g.fillStyle = C.mark;
  g.font = `600 ${story ? 34 : 30}px ${SANS}`;
  g.fillText('Myraa', x, y);
  const mw = g.measureText('Myraa').width;
  const sq = story ? 30 : 26;
  roundRect(g, x - mw - 12 - sq, y - sq / 2, sq, sq, 7);
  g.fill();
}

/** The paper and its stamp, ready for a card. */
function paper(shape: CardShape) {
  const W = 1080;
  const H = shape === 'story' ? 1920 : 1080;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  if (!g) throw new Error('no canvas');
  g.fillStyle = C.paper;
  g.fillRect(0, 0, W, H);
  if (shape === 'story') drawStamp(g, W - 150, 150, 1);
  else drawStamp(g, W - 84, 78, 0.7);
  return { cv, g, W, H };
}

const jpeg = (cv: HTMLCanvasElement) =>
  new Promise<Blob>((ok, fail) =>
    cv.toBlob((b) => (b ? ok(b) : fail(new Error('no image'))), 'image/jpeg', 0.92),
  );
