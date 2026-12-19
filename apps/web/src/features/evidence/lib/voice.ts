/**
 * Voice notes: recording, and turning speech into words.
 * Words come from the server when it is set up (it transcribes and tidies with AI), and
 * otherwise from the browser's own speech recognition, tidied here by `tidy`.
 */

import { api } from '@/lib/api';
import { DEVICE_ONLY } from '@/lib/device-only';
import { hearOnDevice } from './whisper';

/** A recording stops by itself after five minutes. */
export const MAX_MS = 5 * 60 * 1000;

const QUESTION =
  /^(what|why|how|when|where|who|whom|whose|which|is|are|am|was|were|do|does|did|can|could|would|will|should|shall|have|has|may|might)\b/i;
const FILLER = /\b(um+|uh+|erm+|er|hmm+|uhm+|mm+)\b[,.]?\s*/gi;
const SPOKEN: [RegExp, string][] = [
  [/\s*\bnew paragraph\b\s*/gi, '\n\n'],
  [/\s*\bnew line\b\s*/gi, '\n'],
  [/\s*\bquestion mark\b/gi, '?'],
  [/\s*\bexclamation (mark|point)\b/gi, '!'],
  [/\s*\bfull stop\b/gi, '.'],
  [/\s*\bcomma\b/gi, ','],
];
const capital = (s: string) =>
  s.replace(/^(\s*)(\p{Ll})/u, (_, a: string, b: string) => a + b.toUpperCase());

/** One sentence (or a few, if she spoke punctuation) from one stretch of speech. */
function sentence(raw: string, names: RegExp | null): string {
  let s = raw.replace(FILLER, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/\b(\w+)(\s+\1\b)+/gi, '$1'); // "the the" → "the"
  for (const [re, to] of SPOKEN) s = s.replace(re, to);
  s = s
    .replace(/\bi\b(?=$|[\s,.?!’'])/g, 'I')
    .replace(/\bI'(m|ve|ll|d)\b/g, 'I’$1')
    .replace(/\s+([,.?!])/g, '$1')
    .replace(/([,.?!])(?=\p{L})/gu, '$1 ');
  if (names) s = s.replace(names, (n) => n.charAt(0).toUpperCase() + n.slice(1));
  // Each part ends with a stop; a part that starts like a question ends with "?".
  const parts = s.split(/(?<=[.?!])\s+|(\n+)/).filter((p) => p !== undefined && p !== '');
  return parts
    .map((p) => {
      if (/^\n+$/.test(p)) return p;
      const t = capital(p.trim());
      if (!t) return '';
      if (/[.?!]$/.test(t)) return t;
      return t.replace(/,$/, '') + (QUESTION.test(t) ? '?' : '.');
    })
    .join(' ')
    .replace(/ ?(\n+) ?/g, '$1')
    .trim();
}

/** True when a and b differ by at most one letter added, dropped or changed. */
function oneOff(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (i === Math.max(a.length, b.length)) return true;
  const rest = (x: string, y: string) => x.slice(i + 1) === y;
  return rest(a, b.slice(i + 1)) || rest(a, b.slice(i)) || rest(a.slice(i), b.slice(i + 1));
}

/** Speech models often spell her people's names a letter off ("Arjan"); put them right. */
function mendNames(text: string, people: string[]): string {
  const names = people.filter((n) => /^\p{Lu}\p{Ll}{3,}$/u.test(n));
  if (!names.length) return text;
  return text.replace(/\b\p{Lu}\p{Ll}{3,}\b/gu, (w) =>
    names.includes(w)
      ? w
      : (names.find((n) => n[0] === w[0] && oneOff(n.toLowerCase(), w.toLowerCase())) ?? w),
  );
}

/** Tidies what the browser heard: a sentence per pause, capitals, stops, no "um". */
export function tidy(segments: string[], people: string[] = []): string {
  const esc = people.filter(Boolean).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const names = esc.length ? new RegExp(`\\b(${esc.join('|')})\\b`, 'gi') : null;
  const text = segments
    .map((s) => sentence(s, names))
    .filter(Boolean)
    .join(' ')
    .replace(/ ?(\n+) ?/g, '$1');
  return mendNames(text, people);
}

/* ---------- Recording ---------- */

interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult:
    | ((e: {
        resultIndex: number;
        results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
      }) => void)
    | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, unknown>;
  const c = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  return typeof c === 'function' ? (c as RecognitionCtor) : null;
}

export const canRecord = () =>
  typeof window !== 'undefined' &&
  !!navigator.mediaDevices?.getUserMedia &&
  typeof MediaRecorder !== 'undefined';

/** True when words can come from somewhere: the server, Whisper on this device, or the browser. */
export const canWrite = () =>
  !DEVICE_ONLY ||
  (typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined') ||
  !!recognitionCtor();

export interface Recording {
  blob: Blob;
  ms: number;
  /** What the browser heard, one entry per pause. Empty without speech recognition. */
  heard: string[];
}
export interface Recorder {
  /** 0–1, how loud it is right now. */
  level(): number;
  elapsed(): number;
  stop(): Promise<Recording>;
  onlyVoice(): void;
  cancel(): void;
}

const MIME = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'];

export async function startRecording(): Promise<Recorder> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const mimeType = MIME.find((t) => MediaRecorder.isTypeSupported(t));
  const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  rec.start(1000);
  const began = performance.now();

  // Loudness for the live line.
  const ctx = new AudioContext();
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  ctx.createMediaStreamSource(stream).connect(analyser);
  const buf = new Uint8Array(analyser.fftSize);

  // The browser's own words, heard alongside the recording.
  const heard: string[] = [];
  let listening = true;
  const Ctor = recognitionCtor();
  let sr: Recognition | null = null;
  if (Ctor) {
    sr = new Ctor();
    sr.lang = navigator.language || 'en-IN';
    sr.continuous = true;
    sr.interimResults = false;
    sr.maxAlternatives = 1;
    sr.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r?.isFinal && r[0].transcript.trim()) heard.push(r[0].transcript.trim());
      }
    };
    // Browsers stop listening after a silence; keep going until she stops.
    sr.onend = () => {
      if (listening) {
        try {
          sr?.start();
        } catch {
          /* already starting */
        }
      }
    };
    sr.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') listening = false;
    };
    try {
      sr.start();
    } catch {
      sr = null;
    }
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    stream.getTracks().forEach((t) => t.stop());
    void ctx.close().catch(() => undefined);
  };

  return {
    level() {
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (const v of buf) sum += ((v - 128) / 128) ** 2;
      return Math.min(1, Math.sqrt(sum / buf.length) * 4);
    },
    elapsed: () => performance.now() - began,
    stop() {
      const ms = Math.min(MAX_MS, Math.round(performance.now() - began));
      return new Promise<Recording>((ok) => {
        let audio = false;
        let words = !sr;
        const done = () => {
          if (!audio || !words) return;
          finish();
          ok({ blob: new Blob(chunks, { type: rec.mimeType || 'audio/webm' }), ms, heard });
        };
        rec.onstop = () => {
          audio = true;
          done();
        };
        rec.stop();
        if (sr) {
          listening = false;
          // The last words arrive just after stopping; wait for them, but not for long.
          const settle = setTimeout(() => {
            words = true;
            done();
          }, 1500);
          sr.onend = () => {
            clearTimeout(settle);
            words = true;
            done();
          };
          sr.stop();
        }
      });
    },
    /** She wants her voice kept, not words: the browser's speech service stops hearing it. */
    onlyVoice() {
      listening = false;
      sr?.abort();
      sr = null;
    },
    cancel() {
      if (finished) return;
      listening = false;
      sr?.abort();
      rec.onstop = null;
      if (rec.state !== 'inactive') rec.stop();
      finish();
    },
  };
}

/* ---------- Words ---------- */

/**
 * The words she said, from the best source that answers: the server (transcribed and tidied by
 * AI, once it is set up), then Whisper on this device, then what the browser heard. Empty when
 * nothing was heard.
 */
export async function toWords(r: Recording, people: string[]): Promise<string> {
  if (!DEVICE_ONLY) {
    const form = new FormData();
    form.append('file', r.blob, r.blob.type.includes('mp4') ? 'voice.m4a' : 'voice.webm');
    form.append('names', people.slice(0, 50).join(','));
    const res = await api.voice.text(form);
    if (res.ok && res.data.trim()) return res.data.trim();
  }
  const own = await hearOnDevice(r.blob);
  return tidy(own ? [own] : r.heard, people);
}

/** "0:42", "3:05". */
export const length = (ms: number) => {
  const s = Math.round(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
