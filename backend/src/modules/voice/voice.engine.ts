/**
 * Turns a voice note into tidy words: a speech-to-text service writes down what was said, then
 * Claude fixes grammar and sentences without changing her words. Nothing is stored here: the
 * audio lives only in this request's memory.
 */

import Anthropic from '@anthropic-ai/sdk';
import type { Env } from '../../config/env';

export interface VoiceEngine {
  text(audio: Buffer, mime: string, names: string[]): Promise<string>;
}

const TIDY_PROMPT = `You tidy voice notes that someone dictated into their private journal.
Fix grammar, punctuation, capital letters and sentence breaks. Remove filler sounds (um, uh, hmm) and false starts.
Keep their words, meaning, tone and language exactly, including any Hindi or other non-English words. Do not add, explain, summarise or reword anything beyond what the fixes need.
Reply with only the tidied text.`;

async function transcribe(env: Env, key: string, audio: Buffer, mime: string, names: string[]) {
  const form = new FormData();
  const ext = mime.includes('mp4') || mime.includes('m4a') ? 'm4a' : 'webm';
  form.append('file', new Blob([new Uint8Array(audio)], { type: mime }), `voice.${ext}`);
  form.append('model', env.STT_MODEL);
  // Spelling hints for the names she uses.
  if (names.length) form.append('prompt', names.join(', '));
  const res = await fetch('https://api.openai.com/v1/audio/transcriptions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}` },
    body: form,
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`transcription failed: ${res.status}`);
  const data = (await res.json()) as { text?: unknown };
  return typeof data.text === 'string' ? data.text.trim() : '';
}

/** The tidied words, or what was heard as it was when tidying is not possible. */
async function tidy(client: Anthropic, heard: string, names: string[]): Promise<string> {
  try {
    const response = await client.messages.create({
      model: 'claude-haiku-5-5',
      max_tokens: 16000,
      output_config: { effort: 'low' },
      system: TIDY_PROMPT,
      messages: [
        {
          role: 'user',
          content: `${names.length ? `Names they use: ${names.join(', ')}\n\n` : ''}<transcript>\n${heard}\n</transcript>`,
        },
      ],
    });
    if (response.stop_reason !== 'end_turn') return heard;
    const text = response.content
      .map((b) => (b.type === 'text' ? b.text : ''))
      .join('')
      .trim();
    return text || heard;
  } catch {
    return heard; // her words matter more than the polish
  }
}

/** Null until OPENAI_API_KEY is set: the app then writes words on the device instead. */
export function createVoiceEngine(env: Env): VoiceEngine | null {
  const sttKey = env.OPENAI_API_KEY;
  if (!sttKey) return null;
  const claude = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;
  return {
    async text(audio, mime, names) {
      const heard = await transcribe(env, sttKey, audio, mime, names);
      return heard && claude ? tidy(claude, heard, names) : heard;
    },
  };
}
