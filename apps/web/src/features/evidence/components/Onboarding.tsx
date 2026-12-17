import { useEffect, useRef, useState } from 'react';
import { MOD } from '../lib/format';
import { HEART_COLORS, SECTIONS } from '../lib/sections';
import { setSettings, useSettings } from '../lib/settings';
import { useStore } from '../lib/store';
import { Avatar } from './Avatar';
import { IconCheck, IconImage, SectionIcon } from './Icons';

function useEnter(fn: () => void, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
}

const d = (ms: number) => ({ ['--d' as string]: `${ms}ms` });

export function Onboarding({ onDone }: { onDone: (withSamples: boolean) => void }) {
  const [step, setStep] = useState(0);
  const s = useSettings();
  const { create } = useStore();
  const [name, setName] = useState(s.name);
  // The account name can arrive after this screen opens; fill it in unless they typed one.
  useEffect(() => {
    if (s.name) setName((typed) => typed || s.name);
  }, [s.name]);
  const [first, setFirst] = useState(0); // how many pieces kept in the last step
  const [firstBody, setFirstBody] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const next = () => setStep((x) => x + 1);
  const finish = (withSamples: boolean) => {
    setSettings({ onboarded: true });
    onDone(withSamples);
  };

  const keepFiles = async (files: File[]) => {
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (!imgs.length) return;
    const res = await create({
      section: 'joys',
      flair: null,
      title: '',
      body: '',
      files: imgs,
      people: [],
    });
    if (res.ok) setFirst((n) => n + imgs.length);
  };
  const keepWritten = async () => {
    if (!firstBody.trim()) return;
    const res = await create({
      section: 'kind',
      flair: null,
      title: '',
      body: firstBody.trim(),
      files: [],
      people: [],
    });
    if (res.ok) {
      setFirstBody('');
      setFirst((n) => n + 1);
    }
  };

  useEnter(() => {
    if (step === 0) next();
    else if (step === 1) {
      setSettings({ name: name.trim() });
      next();
    } else if (step === 2) {
      next();
    } else {
      finish(false);
    }
  }, step !== 3);

  // Paste a screenshot during the "keep your first" step.
  useEffect(() => {
    if (step !== 3) return;
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith('image/'),
      );
      if (files.length) {
        e.preventDefault();
        keepFiles(files);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  return (
    <div className="onboard">
      {step === 0 && (
        <section className="ob-step center" key="0">
          <span className="ob-heart rise" style={d(100)} aria-hidden="true">
            ♥
          </span>
          <h1 className="display ob-title rise" style={d(300)}>
            Some days, you forget who you are.
          </h1>
          <p className="ob-sub rise" style={d(1300)}>
            This is where you keep the proof. The kind words, the wins, the people who love you. So
            on hard days, you can look and remember.
          </p>
          <div className="rise" style={d(2100)}>
            <button className="btn btn-hero" onClick={next}>
              Begin <span className="hint-key on-accent">↵</span>
            </button>
          </div>
          <p className="ob-foot rise" style={d(2600)}>
            Private · only you can see it
          </p>
        </section>
      )}

      {step === 1 && (
        <section className="ob-step" key="1">
          <h1 className="display ob-title sm rise" style={d(100)}>
            Let’s make it yours.
          </h1>
          <label className="ob-field rise" style={d(250)}>
            <span>What should we call you?</span>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              maxLength={32}
            />
          </label>
          <div className="ob-field rise" style={d(400)}>
            <span>Pick a color that feels like you</span>
            <div className="swatches">
              {HEART_COLORS.map((c) => (
                <button
                  key={c.id}
                  className={`swatch${s.heart === c.color ? ' on' : ''}`}
                  style={{ ['--c' as string]: c.color }}
                  onClick={() => setSettings({ heart: c.color })}
                  aria-label={c.label}
                  title={c.label}
                >
                  {s.heart === c.color && <IconCheck size={18} />}
                </button>
              ))}
            </div>
          </div>
          <div className="ob-preview rise" style={d(550)}>
            <Avatar name={name} color={s.heart} size={52} />
            <div>
              <strong>{name || 'You'}</strong>
              <p>Your proof, in your color.</p>
            </div>
          </div>
          <div className="rise" style={d(650)}>
            <button
              className="btn btn-hero"
              onClick={() => {
                setSettings({ name: name.trim() });
                next();
              }}
            >
              Continue <span className="hint-key on-accent">↵</span>
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="ob-step wide" key="2">
          <h1 className="display ob-title sm rise" style={d(100)}>
            Seven places to keep the proof.
          </h1>
          <p className="ob-sub left rise" style={d(250)}>
            Each one answers a mean voice in your head. Only you can see what you keep here.
          </p>
          <div className="ob-spaces">
            {SECTIONS.map((x, i) => (
              <div
                key={x.id}
                className="ob-space rise"
                style={{
                  ...d(400 + i * 110),
                  ['--sc' as string]: x.color,
                  ['--si' as string]: x.ink,
                }}
              >
                <span className="space-badge">
                  <SectionIcon id={x.id} size={20} />
                </span>
                <div>
                  <strong>{x.name}</strong>
                  <small>{x.tagline}</small>
                </div>
                <span className="ob-flairs">{x.voice}</span>
              </div>
            ))}
          </div>
          <p className="ob-anchor rise" style={d(1050)}>
            And one quiet truth: you’d matter even with an empty folder.
          </p>
          <div className="ob-actions rise" style={d(1200)}>
            <button className="btn btn-hero" onClick={next}>
              Next <span className="hint-key on-accent">↵</span>
            </button>
            <button className="btn btn-ghost btn-lg" onClick={() => finish(true)}>
              Show me examples first
            </button>
          </div>
        </section>
      )}

      {step === 3 && (
        <section className="ob-step" key="3">
          <h1 className="display ob-title sm rise" style={d(100)}>
            Keep your first one now.
          </h1>
          <p className="ob-sub rise" style={d(250)}>
            A kind text, a small win, a photo that made you smile. Copy a screenshot and paste it,
            or write a line. You can sort it later.
          </p>

          <button
            className="dropzone rise"
            style={d(400)}
            onClick={() => fileRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              keepFiles(Array.from(e.dataTransfer.files));
            }}
          >
            <IconImage size={22} />
            <span>
              Paste (<kbd>{MOD}</kbd>+<kbd>V</kbd>), drop a screenshot, or <u>choose a photo</u>
            </span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              keepFiles(Array.from(e.target.files ?? []));
              e.target.value = '';
            }}
          />

          <div className="ob-or rise" style={d(500)}>
            or write one
          </div>
          <form
            className="ob-write rise"
            style={d(550)}
            onSubmit={(e) => {
              e.preventDefault();
              keepWritten();
            }}
          >
            <input
              value={firstBody}
              onChange={(e) => setFirstBody(e.target.value)}
              placeholder="“My friend said she’s proud of me.”"
              maxLength={280}
            />
            <button className="btn btn-ghost" disabled={!firstBody.trim()}>
              Keep
            </button>
          </form>

          {first > 0 && (
            <p className="ob-kept rise">
              <IconCheck size={15} /> Kept {first} — that’s all it takes.
            </p>
          )}

          <div className="ob-actions rise" style={d(700)}>
            <button className="btn btn-hero" onClick={() => finish(false)}>
              {first > 0 ? 'See my evidence' : 'Skip for now'}{' '}
              <span className="hint-key on-accent">↵</span>
            </button>
          </div>
        </section>
      )}

      <div className="ob-dots" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i === step ? 'on' : ''} />
        ))}
      </div>
    </div>
  );
}
