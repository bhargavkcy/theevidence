/// <reference lib="webworker" />
/**
 * Speech to words on this device, with Whisper (an open speech model) running in the browser.
 * The recording never leaves the device; only the model is downloaded, once, and the browser
 * keeps it. Runs in a worker so the page never freezes while it listens.
 */

import { pipeline, type AutomaticSpeechRecognitionPipeline } from '@huggingface/transformers';

const MODEL = 'onnx-community/whisper-base';

let asr: Promise<AutomaticSpeechRecognitionPipeline> | null = null;

async function make(): Promise<AutomaticSpeechRecognitionPipeline> {
  const progress = (p: unknown) => postMessage({ type: 'progress', p });
  if ('gpu' in navigator) {
    try {
      return (await pipeline('automatic-speech-recognition', MODEL, {
        device: 'webgpu',
        dtype: { encoder_model: 'fp32', decoder_model_merged: 'q4' },
        progress_callback: progress,
      })) as AutomaticSpeechRecognitionPipeline;
    } catch {
      /* no usable GPU: the CPU path below works everywhere */
    }
  }
  return (await pipeline('automatic-speech-recognition', MODEL, {
    device: 'wasm',
    dtype: 'q8',
    progress_callback: progress,
  })) as AutomaticSpeechRecognitionPipeline;
}

function load() {
  asr ??= make().catch((e: unknown) => {
    asr = null;
    throw e;
  });
  return asr;
}

interface Ask {
  id: number;
  type: 'load' | 'text';
  audio?: Float32Array;
  language?: string;
}

self.onmessage = async (e: MessageEvent<Ask>) => {
  const { id, type, audio, language } = e.data;
  try {
    const run = await load();
    if (type === 'load' || !audio) return postMessage({ id, ok: true });
    const out = await run(audio, {
      task: 'transcribe',
      chunk_length_s: 30,
      stride_length_s: 5,
      ...(language ? { language } : {}),
    });
    const text = (Array.isArray(out) ? out : [out]).map((o) => o.text).join(' ');
    postMessage({ id, ok: true, text });
  } catch {
    postMessage({ id, ok: false });
  }
};
