import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MOD, todayISO } from '../lib/format';
import { SECTIONS, sectionById } from '../lib/sections';
import { useSettings } from '../lib/settings';
import { useStore } from '../lib/store';
import type { Post, SectionId } from '../lib/types';
import { Avatar } from './Avatar';
import { FlairPicker } from './FlairPill';
import { IconAt, IconCalendar, IconClose, IconImage, IconStory, SectionIcon } from './Icons';

export const ATTACH_EVENT = 'evidence:attach';

interface Props {
  /** null = Home (lets you pick the space). */
  section: SectionId | null;
  onPosted: (p: Post, warning?: string) => void;
  onError?: ((msg: string) => void) | undefined;
}

function useAutosize(ref: React.RefObject<HTMLTextAreaElement | null>, value: string) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = `${el.scrollHeight}px`;
  }, [ref, value]);
}

export function Composer({ section, onPosted, onError }: Props) {
  const settings = useSettings();
  const { create } = useStore();
  const [picked, setPicked] = useState<SectionId>('kind');
  const sid = section ?? picked;
  const s = sectionById(sid);

  const [open, setOpen] = useState(false);
  const isPeople = sid === 'humans' && (section !== null || open);
  const [story, setStory] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [metAt, setMetAt] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [flairs, setFlairs] = useState<string[]>([]);
  const [date, setDate] = useState(todayISO());
  const [people, setPeople] = useState('');
  const [showPeople, setShowPeople] = useState(false);
  const [busy, setBusy] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  useAutosize(ta, body);

  useEffect(() => setFlairs([]), [sid]);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  // ⌘V / Ctrl+V or drag-drop anywhere attaches here.
  useEffect(() => {
    const onAttach = (e: Event) => {
      const incoming = (e as CustomEvent<File[]>).detail;
      setFiles((f) => [...f, ...incoming].slice(0, 8));
      setOpen(true);
      requestAnimationFrame(() => {
        rootRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        (isPeople
          ? rootRef.current?.querySelector<HTMLInputElement>('.composer-name')
          : ta.current
        )?.focus();
      });
    };
    window.addEventListener(ATTACH_EVENT, onAttach);
    return () => window.removeEventListener(ATTACH_EVENT, onAttach);
  }, [isPeople]);

  const reset = () => {
    setTitle('');
    setBody('');
    setMetAt('');
    setFiles([]);
    setFlairs([]);
    setDate(todayISO());
    setPeople('');
    setShowPeople(false);
    setStory(false);
    setOpen(false);
    if (section === null) setPicked('kind');
  };

  const canPost = isPeople ? !!title.trim() : !!(body.trim() || title.trim() || files.length);
  const limit = sid === 'ideas' && !story ? 280 : 0;
  const over = limit && body.length > limit;

  const post = async () => {
    if (!canPost || busy) return;
    setBusy(true);
    try {
      const res = await create({
        section: sid,
        flair: flairs[0] ?? null,
        flairs,
        title: isPeople || story ? title : '',
        body,
        files,
        people: people
          .split(',')
          .map((x) => x.replace(/^@/, '').trim())
          .filter(Boolean),
        metAt: isPeople ? metAt : undefined,
        occurredAt: date,
      });
      if (res.ok) {
        reset();
        onPosted(res.post, res.warning);
      } else {
        onError?.(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      post();
    } else if (e.key === 'Escape' && !canPost) {
      (e.target as HTMLElement).blur();
      setOpen(false);
    }
  };

  const pct = limit ? Math.min(body.length / limit, 1) : 0;

  return (
    <div
      ref={rootRef}
      className={`composer${open ? ' open' : ''}`}
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      onKeyDown={onKeyDown}
      onClick={() => !open && setOpen(true)}
    >
      <Avatar name={settings.name} color={settings.heart} size={42} />
      <div className="composer-main">
        {section === null && open && (
          <div className="space-switch" role="radiogroup" aria-label="Space">
            {SECTIONS.map((x) => (
              <button
                key={x.id}
                type="button"
                role="radio"
                aria-checked={picked === x.id}
                className={picked === x.id ? 'on' : ''}
                style={{ ['--sc' as string]: x.color, ['--si' as string]: x.ink }}
                onClick={() => setPicked(x.id)}
              >
                <SectionIcon id={x.id} size={14} />
                {x.short}
              </button>
            ))}
          </div>
        )}

        {isPeople ? (
          <>
            <input
              className="composer-name display"
              placeholder={open ? 'Their name' : s.prompt}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onFocus={() => setOpen(true)}
            />
            {open && (
              <input
                className="composer-met hand"
                placeholder="where you met them…"
                value={metAt}
                onChange={(e) => setMetAt(e.target.value)}
              />
            )}
            {open && (
              <textarea
                ref={ta}
                className="composer-text"
                rows={2}
                placeholder="What did they do for you?"
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            )}
          </>
        ) : (
          <>
            {story && open && (
              <input
                className="composer-title display"
                placeholder="Give it a title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                autoFocus
              />
            )}
            <textarea
              ref={ta}
              className={`composer-text${story ? ' long' : ''}`}
              rows={1}
              placeholder={
                story
                  ? 'Tell the whole story…'
                  : section === null && !open
                    ? `What’s worth keeping today${settings.name ? `, ${settings.name}` : ''}?`
                    : settings.name
                      ? s.prompt.replace('today?', `today, ${settings.name}?`)
                      : s.prompt
              }
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onFocus={() => setOpen(true)}
            />
          </>
        )}

        {files.length > 0 && (
          <div className={`media-grid n${files.length} composer-media`}>
            {previews.map((u, i) => (
              <div key={u} className="media-cell">
                <img src={u} alt="" />
                <button
                  className="media-remove"
                  onClick={() => setFiles((f) => f.filter((_, j) => j !== i))}
                  aria-label="Remove image"
                >
                  <IconClose size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {open && (
          <>
            <FlairPicker section={sid} values={flairs} onChange={setFlairs} />
            {showPeople && !isPeople && (
              <input
                className="composer-people"
                placeholder="Who was there? (use commas)"
                value={people}
                onChange={(e) => setPeople(e.target.value)}
                autoFocus
              />
            )}
            <div className="composer-bar">
              <div className="composer-tools">
                <button
                  type="button"
                  className="tool"
                  onClick={() => fileRef.current?.click()}
                  title="Add images"
                  aria-label="Add images"
                  disabled={files.length >= 8}
                >
                  <IconImage size={19} />
                </button>
                {!isPeople && (
                  <button
                    type="button"
                    className={`tool${story ? ' on' : ''}`}
                    onClick={() => setStory((v) => !v)}
                    title="Write a longer story"
                    aria-label="Story mode"
                  >
                    <IconStory size={19} />
                  </button>
                )}
                {!isPeople && (
                  <button
                    type="button"
                    className={`tool${showPeople ? ' on' : ''}`}
                    onClick={() => setShowPeople((v) => !v)}
                    title="Tag people"
                    aria-label="Tag people"
                  >
                    <IconAt size={19} />
                  </button>
                )}
                <label className="tool date-tool" title="When did it happen?">
                  <IconCalendar size={19} />
                  <span>{date === todayISO() ? 'Today' : date}</span>
                  <input
                    type="date"
                    value={date}
                    max={todayISO()}
                    onChange={(e) => e.target.value && setDate(e.target.value)}
                  />
                </label>
              </div>
              <div className="composer-send">
                {limit > 0 && body.length > 0 && (
                  <span
                    className={`ring${over ? ' over' : ''}`}
                    style={{ ['--p' as string]: pct }}
                    title={over ? 'Long one — make it a story?' : `${limit - body.length} left`}
                  >
                    {over ? limit - body.length : ''}
                  </span>
                )}
                <span className="hint-key">{MOD}+↵</span>
                <button className="btn btn-accent" onClick={post} disabled={!canPost || busy}>
                  Keep it
                </button>
              </div>
            </div>
          </>
        )}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const fs = Array.from(e.target.files ?? []);
          e.target.value = '';
          if (fs.length) setFiles((f) => [...f, ...fs].slice(0, 8));
        }}
      />
    </div>
  );
}
