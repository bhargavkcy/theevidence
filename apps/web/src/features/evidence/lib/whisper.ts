/** Talks to the Whisper worker: warm it up while she speaks, then ask it for the words. */

let worker: Worker | null = null;
/** How much of the one-time model download is done, 0–1, or null when not downloading. */
let loading: number | null = null;
const files = new Map<string, { loaded: number; total: number }>();
const watchers = new Set<(p: number | null) => void>();
const tell = (p: number | null) => {
  loading = p;
  watchers.forEach((f) => f(p));
};
export function onLoading(f: (p: number | null) => void): () => void {
  watchers.add(f);
  f(loading);
  return () => watchers.delete(f);
}
let next = 0;
const waiting = new Map<number, (r: { ok: boolean; text?: string | undefined }) => void>();

function get(): Worker | null {
  if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') return null;
  if (!worker) {
    try {
      worker = new Worker(new URL('./whisper.worker.ts', import.meta.url), { type: 'module' });
    } catch {
      return null;
    }
    // A worker that can't start (no module workers, blocked download) answers everyone with "no".
    worker.onerror = () => {
      waiting.forEach((f) => f({ ok: false }));
      waiting.clear();
      worker = null;
      tell(null);
    };
    worker.onmessage = (
      e: MessageEvent<{
        id?: number;
        ok?: boolean;
        text?: string;
        p?: { status?: string; file?: string; loaded?: number; total?: number };
      }>,
    ) => {
      const { id, p } = e.data;
      if (p) {
        if (p.status === 'progress' && p.file && p.total) {
          files.set(p.file, { loaded: p.loaded ?? 0, total: p.total });
          let a = 0;
          let b = 0;
          for (const f of files.values()) {
            a += f.loaded;
            b += f.total;
          }
          tell(b ? a / b : 0);
        } else if (p.status === 'ready') tell(null);
        return;
      }
      if (id === undefined) return;
      if (loading !== null) tell(null);
      waiting.get(id)?.({ ok: !!e.data.ok, text: e.data.text });
      waiting.delete(id);
    };
  }
  return worker;
}

function ask(msg: object, timeoutMs: number, transfer: Transferable[] = []) {
  const w = get();
  if (!w) return Promise.resolve({ ok: false } as { ok: boolean; text?: string | undefined });
  const id = ++next;
  return new Promise<{ ok: boolean; text?: string | undefined }>((ok) => {
    const t = setTimeout(() => {
      waiting.delete(id);
      ok({ ok: false });
    }, timeoutMs);
    waiting.set(id, (r) => {
      clearTimeout(t);
      ok(r);
    });
    w.postMessage({ id, ...msg }, transfer);
  });
}

/** Starts the one-time model download (cached by the browser after that). */
export function warmUp(): void {
  void ask({ type: 'load' }, 10 * 60_000);
}

/** The recording as 16 kHz mono samples, which is what Whisper listens to. */
async function samples(blob: Blob): Promise<Float32Array> {
  const ctx = new AudioContext({ sampleRate: 16_000 });
  try {
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
    if (audio.numberOfChannels === 1) return new Float32Array(audio.getChannelData(0));
    const a = audio.getChannelData(0);
    const b = audio.getChannelData(1);
    return a.map((v, i) => (v + (b[i] ?? 0)) / 2);
  } finally {
    void ctx.close();
  }
}

const LANG: Record<string, string> = {
  en: 'english',
  hi: 'hindi',
  ta: 'tamil',
  te: 'telugu',
  kn: 'kannada',
  mr: 'marathi',
  bn: 'bengali',
};

/** Words for the recording, worked out on this device; null when it can't. */
export async function hearOnDevice(blob: Blob): Promise<string | null> {
  try {
    const audio = await samples(blob);
    const language = LANG[(navigator.language || 'en').slice(0, 2)];
    const r = await ask({ type: 'text', audio, language }, 5 * 60_000, [audio.buffer]);
    return r.ok && r.text?.trim() ? r.text.trim() : null;
  } catch {
    return null;
  }
}
