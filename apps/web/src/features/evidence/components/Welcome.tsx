import { useRef, useState } from 'react';
import { DEVICE_ONLY } from '@/lib/device-only';
import { useEvidence } from '../lib/context';
import { getDraft, LIMIT, setDraft, useDraft } from '../lib/draft';
import { stamp } from '../lib/memory';
import { Body } from './Cards';
import { Thumbs } from './Composer';
import { Icon, Mark } from './Icons';

/** First visit: one thing worth keeping, before anything is explained. */
export function Welcome({ done }: { done: () => void }) {
  const { post, posting: busy, pickFiles, mem } = useEvidence();
  const d = useDraft();
  const [problem, setProblem] = useState('');
  const [kept, setKept] = useState<string | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  const m = kept ? mem(kept) : undefined;
  const ready = !busy && (!!d.text.trim() || d.photos.length > 0) && d.text.length <= LIMIT;

  const keep = async () => {
    setProblem('');
    const r = await post(getDraft());
    if (!r.ok) return r.error && setProblem(`Not posted yet. Your words are safe here. ${r.error}`);
    setKept(r.id);
    requestAnimationFrame(() => next.current?.focus());
  };
  return (
    <div className="first" role="dialog" aria-modal="true" aria-label="Welcome">
      <div className="ftop">
        <div className="brand" style={{ padding: 0 }}>
          <Mark />
          Myraa
        </div>
        {!m && (
          // What she typed is not thrown away: it waits in the post box on Home.
          <button className="link" type="button" style={{ color: 'var(--ink-2)' }} onClick={done}>
            Skip for now
          </button>
        )}
      </div>
      {m ? (
        <div className="stage">
          <span className="bigcheck">
            <Icon name="check" />
          </span>
          <h1 style={{ fontSize: 'clamp(30px,4vw,44px)' }}>Your first memory is kept.</h1>
          <div className="receipt">
            <Body m={m} />
            <div className="meta" style={{ marginTop: 8 }}>
              <time>{stamp(m)}</time>
            </div>
          </div>
          <p>It’s yours now, for the days you’ll need it.</p>
          <button ref={next} className="btn ink big" type="button" onClick={done}>
            See your collection
          </button>
        </div>
      ) : (
        <div className="stage">
          <p className="promise">Keep the good things. Have them back on the hard days.</p>
          <h1>What’s one thing you want to remember?</h1>
          <p>
            A kind message, a photo, a small win.{' '}
            {DEVICE_ONLY ? 'It stays in this browser.' : 'It’s private to your account.'}
          </p>
          <textarea
            autoFocus
            aria-label="Your first memory"
            placeholder="Something someone said…"
            value={d.text}
            onChange={(e) => setDraft({ text: e.target.value })}
          />
          <Thumbs />
          <p role="alert">{problem}</p>
          <div className="firstbar">
            <button className="btn ghost" type="button" onClick={pickFiles}>
              <Icon name="image" />
              Add a photo
            </button>
            <button
              className="btn ink big"
              type="button"
              disabled={!ready}
              onClick={() => void keep()}
            >
              {busy ? 'Posting…' : 'Post'}
            </button>
          </div>
        </div>
      )}
      <div className="foot">
        {DEVICE_ONLY
          ? 'Saved only in this browser. Clearing its data removes your memories.'
          : 'No streaks and no reminders. Come back when you want to.'}
      </div>
    </div>
  );
}
