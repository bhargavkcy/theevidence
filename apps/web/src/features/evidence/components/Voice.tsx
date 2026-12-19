import { useEffect, useRef, useState } from 'react';
import { useEvidence } from '../lib/context';
import { getDraft, setDraft, useDraft } from '../lib/draft';
import { loadUrl } from '../lib/blobUrl';
import { DEVICE_ONLY } from '@/lib/device-only';
import {
  canRecord,
  canWrite,
  length,
  MAX_MS,
  startRecording,
  toWords,
  type Recorder,
  type Recording,
} from '../lib/voice';
import { onLoading, warmUp } from '../lib/whisper';
import { Icon } from './Icons';

type Mode = 'text' | 'voice';
type State = { at: 'idle' } | { at: 'on'; rec: Recorder } | { at: 'writing'; r: Recording };

/**
 * The mic beside Post. While it records, the toolbar becomes a strip: time, a live level,
 * Text · Voice (Text first), Cancel and Done. Text puts the words in the box to read and post;
 * Voice keeps the recording with the memory. Nothing is posted by itself.
 */
export function VoiceTool({ after }: { after?: () => void }) {
  const { people, say } = useEvidence();
  const writes = canWrite();
  const [mode, setMode] = useState<Mode>(writes ? 'text' : 'voice');
  const [state, setState] = useState<State>({ at: 'idle' });
  const [ms, setMs] = useState(0);
  const bars = useRef<HTMLSpanElement>(null);
  const done = useRef<() => void>(() => undefined);
  const live = useRef<Recorder | null>(null);
  /** Which recording's words we are still waiting for; anything else that arrives is ignored. */
  const waitingFor = useRef<Recording | null>(null);
  const [getting, setGetting] = useState<number | null>(null);
  useEffect(() => onLoading(setGetting), []);

  const keepVoice = (r: Recording, why?: string) => {
    setDraft({ voice: { blob: r.blob, ms: r.ms, url: URL.createObjectURL(r.blob) } });
    setState({ at: 'idle' });
    say(why ?? 'Your voice note is ready to post.', null, why ? 'warn' : undefined);
    after?.();
  };

  const start = async () => {
    if (!canRecord()) return say('This browser can’t record. Try Safari or Chrome.', null, 'warn');
    try {
      const rec = await startRecording();
      // The on-device model downloads once; begin while she speaks so it is ready when she stops.
      if (DEVICE_ONLY && mode === 'text') warmUp();
      setMs(0);
      if (mode === 'voice') rec.onlyVoice();
      live.current = rec;
      setState({ at: 'on', rec });
    } catch {
      say(
        'Myraa can’t hear you. Allow the microphone for this site in your browser’s settings, then tap Speak again.',
        null,
        'warn',
      );
    }
  };

  const stop = async (rec: Recorder) => {
    live.current = null;
    const r = await rec.stop();
    if (mode === 'voice') return keepVoice(r);
    waitingFor.current = r;
    setState({ at: 'writing', r });
    const words = await toWords(r, people);
    if (waitingFor.current !== r) return; // she chose to keep her voice meanwhile
    waitingFor.current = null;
    if (!words) return keepVoice(r, 'Couldn’t make out the words, so your voice is kept instead.');
    setState({ at: 'idle' });
    const text = getDraft().text.replace(/\s+$/, '');
    setDraft({ text: text ? `${text}${/\n$/.test(getDraft().text) ? '' : ' '}${words}` : words });
    after?.();
  };
  done.current = () => {
    if (state.at === 'on') void stop(state.rec);
  };

  // The clock, the level, and the five-minute end.
  useEffect(() => {
    if (state.at !== 'on') return;
    let raf = 0;
    const tick = () => {
      const t = state.rec.elapsed();
      setMs(t);
      const lv = state.rec.level();
      bars.current?.style.setProperty('--lv', lv.toFixed(2));
      if (t >= MAX_MS) return done.current();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state]);
  // Leaving the page mid-recording lets the microphone go.
  useEffect(
    () => () => {
      live.current?.cancel();
      waitingFor.current = null;
    },
    [],
  );

  if (state.at === 'idle')
    return (
      <button className="tool mic" type="button" onClick={() => void start()}>
        <Icon name="mic" />
        <span>Speak</span>
      </button>
    );

  if (state.at === 'writing') {
    const r = state.r;
    return (
      <div className="vstrip" role="status">
        <span className="vwait" aria-hidden="true" />
        <span className="vtime">
          {getting === null
            ? 'Writing it down…'
            : `Getting voice ready, just this once… ${Math.round(getting * 100)}%`}
        </span>
        <span className="grow" />
        <button
          className="link"
          type="button"
          onClick={() => {
            waitingFor.current = null;
            keepVoice(r);
          }}
        >
          Keep my voice instead
        </button>
      </div>
    );
  }

  const rec = state.rec;
  return (
    <div className="vstrip" role="group" aria-label="Recording">
      <span className="vdot" aria-hidden="true" />
      <span className="vtime" aria-label={`Recording, ${length(ms)}`}>
        {length(ms)}
      </span>
      <span className="vlevel" ref={bars} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
      <div className="seg" role="group" aria-label="Save as">
        <button
          type="button"
          aria-pressed={mode === 'text'}
          disabled={!writes}
          title={
            writes ? 'Save as text' : 'Writing it down isn’t available here, so your voice is kept.'
          }
          onClick={() => setMode('text')}
        >
          Text
        </button>
        <button
          type="button"
          aria-pressed={mode === 'voice'}
          title="Save as voice"
          onClick={() => {
            rec.onlyVoice();
            setMode('voice');
          }}
        >
          Voice
        </button>
      </div>
      <span className="grow" />
      <button
        className="act"
        type="button"
        aria-label="Cancel recording"
        title="Cancel"
        onClick={() => {
          live.current = null;
          rec.cancel();
          setState({ at: 'idle' });
        }}
      >
        <Icon name="close" />
      </button>
      <button className="btn primary vdone" type="button" onClick={() => void stop(rec)}>
        <Icon name="check" />
        Done
      </button>
      {/* Said before anything is sent, with Voice as the way to avoid it. */}
      <p className="vnote">
        {mode === 'voice'
          ? 'Your recording is kept as it is.'
          : `To write it down, your voice may go to your browser’s speech service${DEVICE_ONLY ? '' : ' or an outside AI service'}.`}
      </p>
    </div>
  );
}

/** The voice note waiting in the post box, with play and remove. */
export function DraftVoiceNote() {
  const { voice } = useDraft();
  if (!voice) return null;
  return (
    <div className="dvoice">
      <VoicePlay src={voice.url} ms={voice.ms} />
      <button
        className="tgx"
        type="button"
        aria-label="Remove the voice note"
        onClick={() => {
          URL.revokeObjectURL(voice.url);
          setDraft({ voice: null });
        }}
      >
        <Icon name="close" />
      </button>
    </div>
  );
}

/** A voice note: play or pause, how far along, how long. Loads only when first played. */
export function VoicePlay({ id, src, ms }: { id?: string; src?: string; ms: number }) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const fill = useRef<HTMLElement>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);

  useEffect(() => () => audio.current?.pause(), []);

  const toggle = async () => {
    if (!audio.current) {
      const url = src ?? (id ? await loadUrl(id, 'original') : null);
      if (!url) return setMissing(true);
      const a = new Audio(url);
      a.ontimeupdate = () => {
        const d = Number.isFinite(a.duration) && a.duration ? a.duration : ms / 1000;
        fill.current?.style.setProperty('--p', String(Math.min(1, a.currentTime / d)));
      };
      a.onended = () => {
        setPlaying(false);
        fill.current?.style.setProperty('--p', '0');
      };
      audio.current = a;
    }
    const a = audio.current;
    if (a.paused) {
      try {
        await a.play();
        setPlaying(true);
      } catch {
        setPlaying(false); // refused this time (no tap yet); a tap tries again
      }
    } else {
      a.pause();
      setPlaying(false);
    }
  };

  return (
    <span className="vplay">
      <button
        type="button"
        aria-label={
          missing ? 'This voice note can’t play here' : playing ? 'Pause' : 'Play the voice note'
        }
        disabled={missing}
        onClick={(e) => {
          e.stopPropagation();
          void toggle();
        }}
      >
        <Icon name={playing ? 'pause' : 'play'} />
      </button>
      <i className="vbar" ref={fill} aria-hidden="true" />
      <span className="vlen">{length(ms)}</span>
    </span>
  );
}
