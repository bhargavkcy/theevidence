import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { loadUrl, useBlobUrl } from '../lib/blobUrl';
import { getMeta, setMeta } from '../lib/db';
import { formatDate } from '../lib/format';
import { sectionById, type Mood } from '../lib/sections';
import { useSettings } from '../lib/settings';
import { useStore } from '../lib/store';
import type { Post, SectionId } from '../lib/types';
import { altFor } from './Media';
import { Avatar } from './Avatar';
import {
  IconClose,
  IconExpand,
  IconHeart,
  IconLifebuoy,
  IconNext,
  IconPause,
  IconPlay,
  IconPrev,
} from './Icons';

/** The private mood check-in log. Stored per user; never sent to analytics. */
const CheckinLogSchema = z
  .array(z.object({ at: z.string(), felt: z.string(), mood: z.string().optional() }))
  .nullable();

type Phase = 'breathe' | 'line' | 'slides' | 'closing';

/** After 7pm / before 7am, dim to night (if the user left that on). */
const isNight = () => {
  const h = new Date().getHours();
  return h >= 19 || h < 7;
};

interface Props {
  items: Post[];
  mood?: Mood | undefined;
  section?: SectionId | undefined;
  onExit: () => void;
  onAgain: () => void;
  onHelp: () => void;
}

const reduceMotion = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);

function Slide({
  post,
  state,
  pace,
  paused,
}: {
  post: Post;
  state: 'in' | 'out';
  pace: number;
  paused: boolean;
}) {
  const im = post.images[0];
  const url = useBlobUrl(im?.id, 'original');
  const thumb = useBlobUrl(im?.id, 'thumb');
  const s = sectionById(post.section);
  const [drift] = useState(() => {
    const a = Math.random() * Math.PI * 2;
    return { x: `${(Math.cos(a) * 1.4).toFixed(2)}%`, y: `${(Math.sin(a) * 1.2).toFixed(2)}%` };
  });
  const style = {
    ['--dx' as string]: drift.x,
    ['--dy' as string]: drift.y,
    ['--drift-dur' as string]: `${pace + 2}s`,
    ['--sc' as string]: s.color,
  };
  const isPerson = post.section === 'humans';
  const words = post.body || post.title;
  const alt = altFor(post);

  return (
    <div
      className={`slide slide-${state}${paused ? ' paused' : ''}`}
      style={style}
      aria-hidden={state === 'out'}
    >
      <p className="slide-date">
        <span className="slide-dot" /> {s.short} · {formatDate(post.occurredAt)}
      </p>
      {isPerson ? (
        <div className="slide-person drift">
          {im && !im.undecoded ? (
            <div className="slide-person-img">
              {(url || thumb) && <img src={url ?? thumb ?? ''} alt={alt} />}
            </div>
          ) : (
            <Avatar name={post.title} color={s.color} size={120} />
          )}
          <h2 className="display">{post.title}</h2>
          {post.metAt && <p className="hand">met {post.metAt.replace(/^met\s+/i, '')}</p>}
          {post.body && <p className="slide-note">“{clip(post.body, 200)}”</p>}
        </div>
      ) : im && !im.undecoded ? (
        <>
          <div className="slide-media drift">
            {(url || thumb) && <img src={url ?? thumb ?? ''} alt={alt} />}
          </div>
          {post.title && <p className="slide-title display">{post.title}</p>}
          {post.body && <p className="slide-note">{clip(post.body, 180)}</p>}
        </>
      ) : (
        <>
          <blockquote
            className={`slide-quote display drift${!post.title && words.length > 120 ? ' long' : ''}`}
          >
            {post.title || clip(words, 240)}
          </blockquote>
          {post.title && post.body && <p className="slide-note">{clip(post.body, 170)}</p>}
        </>
      )}
      {post.people.length > 0 && <p className="slide-with">with {post.people.join(', ')}</p>}
    </div>
  );
}

export function Replay({ items, mood, section, onExit, onAgain, onHelp }: Props) {
  const settings = useSettings();
  const { update, posts } = useStore();
  const pace = settings.pace;
  const [phase, setPhase] = useState<Phase>(() =>
    mood && settings.breathe ? 'breathe' : mood ? 'line' : 'slides',
  );
  const [cur, setCur] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [controls, setControls] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [felt, setFelt] = useState<string | null>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const prevTimer = useRef<number | undefined>(undefined);

  const exit = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setLeaving(true);
    setTimeout(onExit, 800);
  }, [onExit]);
  const afterIntro = useCallback(() => setPhase(mood ? 'line' : 'slides'), [mood]);

  useEffect(() => {
    if (phase === 'breathe') {
      const t = setTimeout(afterIntro, 8200);
      return () => clearTimeout(t);
    }
    if (phase === 'line') {
      const t = setTimeout(() => setPhase('slides'), 4600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [phase, afterIntro]);

  const go = useCallback(
    (n: number) => {
      if (n >= items.length) return setPhase('closing');
      if (n < 0) return;
      setPrev(cur);
      setCur(n);
      window.clearTimeout(prevTimer.current);
      prevTimer.current = window.setTimeout(() => setPrev(null), 1500);
    },
    [cur, items.length],
  );

  useEffect(() => {
    if (phase !== 'slides' || paused) return;
    const t = setTimeout(() => go(cur + 1), pace * 1000);
    return () => clearTimeout(t);
  }, [phase, paused, cur, pace, go]);

  useEffect(() => {
    for (const p of items.slice(cur + 1, cur + 3)) {
      const im = p.images[0];
      if (!im) continue;
      loadUrl(im.id, 'original').then((u) => {
        if (!u) return;
        const img = new Image();
        img.src = u;
        img.decode?.().catch(() => {});
      });
    }
  }, [cur, items]);

  const poke = useCallback(() => {
    setControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setControls(false), 2200);
  }, []);
  useEffect(() => {
    poke();
    return () => window.clearTimeout(hideTimer.current);
  }, [poke]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };

  const current = items[cur];
  const live = posts.find((p) => p.id === current?.id);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        return exit();
      }
      if (phase === 'breathe' || phase === 'line') {
        if (k === ' ' || k === 'ArrowRight' || k === 'Enter') {
          e.preventDefault();
          if (phase === 'breathe') afterIntro();
          else setPhase('slides');
        }
        return;
      }
      if (phase !== 'slides') return;
      poke();
      if (k === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (k === 'ArrowRight') go(cur + 1);
      else if (k === 'ArrowLeft') go(cur - 1);
      else if (k.toLowerCase() === 'f') toggleFullscreen();
      else if (k.toLowerCase() === 'h' && live) update(live.id, { favorite: !live.favorite });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, []);

  const recordFeeling = async (f: string) => {
    setFelt(f);
    try {
      const stored = CheckinLogSchema.safeParse(await getMeta('checkins'));
      const log = stored.success && stored.data ? stored.data : [];
      log.push({ at: new Date().toISOString(), felt: f, mood: mood?.id });
      await setMeta('checkins', log.slice(-500));
    } catch {
      /* private by design; fine if it fails */
    }
  };

  const sec = section ? sectionById(section) : undefined;
  const closing = sec?.closing ?? ['All of this was you.', 'It still is.'];
  const isUs = section === 'loved' || mood?.sections?.includes('loved');
  const [dim] = useState(() => settings.nightReplay && isNight());
  const touchX = useRef<number | null>(null);

  // People you could reach out to right now (one small step after the replay).
  const someone = items.find((p) => p.people[0] && p.status !== 'memory' && p.status !== 'past')
    ?.people[0];

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const end = e.changedTouches[0];
    if (phase !== 'slides' || touchX.current === null || !end) return;
    const dx = end.clientX - touchX.current;
    if (Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
    else setPaused((p) => !p);
    touchX.current = null;
  };

  return (
    <div
      className={`night replay${dim ? ' dim' : ''}${leaving ? ' leave' : ''}${controls ? '' : ' hide-cursor'}${reduceMotion() ? ' still' : ''}`}
      onMouseMove={poke}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="dialog"
      aria-modal="true"
      aria-label="Your slideshow"
    >
      {phase === 'breathe' && (
        <div className="breathe-phase" onClick={afterIntro}>
          <div
            className="breath-orb"
            style={{ ['--c' as string]: settings.heart }}
            aria-hidden="true"
          />
          <p className="display breath-in">Breathe in…</p>
          <p className="display breath-out">and out.</p>
          <p className="skip-hint">space to skip</p>
        </div>
      )}

      {phase === 'line' && mood && (
        <div className="line-phase" onClick={() => setPhase('slides')}>
          <p className="display line-main rise" style={{ ['--d' as string]: '200ms' }}>
            {mood.line}
          </p>
          {mood.sub && (
            <p className="display line-sub rise" style={{ ['--d' as string]: '1500ms' }}>
              {mood.sub}
            </p>
          )}
        </div>
      )}

      {phase === 'slides' && current && (
        <>
          <div className="slides">
            {prev !== null && items[prev] && (
              <Slide key={`s-${prev}`} post={items[prev]} state="out" pace={pace} paused={paused} />
            )}
            <Slide key={`s-${cur}`} post={current} state="in" pace={pace} paused={paused} />
          </div>
          <div className={`replay-controls${controls ? ' show' : ''}`}>
            <button onClick={() => go(cur - 1)} disabled={cur === 0} aria-label="Previous">
              <IconPrev size={20} />
            </button>
            <button
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Play' : 'Pause'}
              className="primary"
            >
              {paused ? <IconPlay size={20} /> : <IconPause size={20} />}
            </button>
            <button onClick={() => go(cur + 1)} aria-label="Next">
              <IconNext size={20} />
            </button>
            <span className="ctrl-sep" />
            <button
              onClick={() => live && update(live.id, { favorite: !live.favorite })}
              aria-label="Love this"
              className={live?.favorite ? 'on' : ''}
            >
              <IconHeart size={18} filled={live?.favorite} />
            </button>
            <button onClick={toggleFullscreen} aria-label="Full screen">
              <IconExpand size={18} />
            </button>
            <button onClick={onHelp} aria-label="Need to talk?" title="Need to talk?">
              <IconLifebuoy size={18} />
            </button>
            <button onClick={exit} aria-label="Close">
              <IconClose size={18} />
            </button>
          </div>
          <div className="replay-progress" aria-hidden="true">
            {items.map((p, i) => (
              <span
                key={p.id}
                className={i < cur ? 'done' : i === cur ? `now${paused ? ' paused' : ''}` : ''}
                style={i === cur ? { ['--dur' as string]: `${pace}s` } : undefined}
              />
            ))}
          </div>
          {paused && <p className="paused-label">Paused · space to continue</p>}
        </>
      )}

      {phase === 'closing' && (
        <div className="closing">
          <h1 className="display rise" style={{ ['--d' as string]: '400ms' }}>
            {closing[0]}
          </h1>
          <p className="display closing-sub rise" style={{ ['--d' as string]: '1600ms' }}>
            {closing[1]}
          </p>
          <p className="hand closing-sign rise" style={{ ['--d' as string]: '2500ms' }}>
            — from you, to you {settings.name ? `· ${settings.name}` : ''} ♥
          </p>
          {section !== 'ideas' && (
            <div className="feel rise" style={{ ['--d' as string]: '3200ms' }}>
              {!felt ? (
                <>
                  <p>How do you feel now?</p>
                  <div className="feel-options">
                    <button onClick={() => recordFeeling('better')}>A little better</button>
                    <button onClick={() => recordFeeling('same')}>About the same</button>
                    <button onClick={() => recordFeeling('heavy')}>Still heavy</button>
                  </div>
                </>
              ) : felt === 'heavy' ? (
                <p className="feel-reply">
                  That’s okay. Some days are heavier than a slideshow.{' '}
                  <button className="link-btn night-link" onClick={onHelp}>
                    Would talking to someone help?
                  </button>
                </p>
              ) : (
                <div className="feel-reply">
                  <p>
                    {isUs
                      ? 'Talk when you’re ready. Gently.'
                      : felt === 'better'
                        ? 'I’m glad. Keep this feeling close.'
                        : 'That’s okay. You showed up for yourself anyway.'}
                  </p>
                  {someone && felt !== 'heavy' && (
                    <p className="feel-step">One small thing: maybe text {someone} today. ♥</p>
                  )}
                </div>
              )}
            </div>
          )}
          <div className="closing-actions rise" style={{ ['--d' as string]: '3600ms' }}>
            <button className="btn btn-glass" onClick={onAgain}>
              Play again
            </button>
            <button className="btn btn-accent" onClick={exit}>
              Back home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
