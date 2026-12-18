import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { now, useEvidence, type PopRow } from '../lib/context';
import { getDraft, isEmpty, LIMIT, setDraft, useDraft, type Kind } from '../lib/draft';
import type { MemoryEvent } from '@evidence/core';
import {
  addDays,
  clock,
  dateOf,
  dayAt,
  dayMonth,
  dayOk,
  eventDates,
  eventEnd,
  flip,
  inDays,
  isoDay,
  oneDay,
  tagHue,
} from '../lib/memory';
import { useMedia } from '../lib/useMedia';
import { Dot, Icon, type IconName } from './Icons';
import { DraftVoiceNote, VoiceTool } from './Voice';
import { eventRows, isNew, openEvents, personRows, spaceRows, tagRows } from './lists';

const KINDS: Record<
  Kind,
  { label: string; icon: IconName; ask?: string; extra?: string; space?: string }
> = {
  note: { label: 'Just words', icon: 'text' },
  quote: {
    label: 'Kind words',
    icon: 'quote',
    ask: 'What did they say?',
    extra: 'Who said it?',
    space: 'kind',
  },
  win: {
    label: 'A win',
    icon: 'star',
    ask: 'What did you do? The first line becomes the headline.',
    space: 'wins',
  },
  person: {
    label: 'A person',
    icon: 'person',
    ask: 'Their name on the first line, then why they matter.',
    extra: 'How do you know them?',
    space: 'humans',
  },
};

export function setKind(kind: Kind) {
  const space = KINDS[kind].space;
  setDraft({ kind, ...(space && !getDraft().space ? { space } : {}) });
}

/** Where the caret is, so a list opens beside the word and never over it. */
function caretRect(box: HTMLTextAreaElement, at: number): DOMRect {
  const cs = getComputedStyle(box);
  const copy = document.createElement('div');
  const mark = document.createElement('span');
  const r = box.getBoundingClientRect();
  for (const k of ['font', 'letterSpacing', 'padding', 'width', 'boxSizing'] as const)
    copy.style[k] = cs[k];
  copy.style.cssText +=
    ';position:fixed;top:0;left:-9999px;white-space:pre-wrap;overflow-wrap:break-word';
  copy.textContent = box.value.slice(0, at);
  mark.textContent = box.value[at] || '.';
  copy.append(mark);
  document.body.append(copy);
  const top = Math.min(r.bottom, Math.max(r.top, r.top + mark.offsetTop - box.scrollTop));
  const left = r.left + mark.offsetLeft;
  copy.remove();
  return new DOMRect(left, top, 0, parseFloat(cs.lineHeight));
}

/* ---------- When it happened. It starts at now; an older day has no time until she gives one. ---------- */
type Asking = { what: 'day'; within?: MemoryEvent | undefined } | { what: 'time' } | null;

function WhenRow({
  asking,
  setAsking,
  toWords,
}: {
  asking: Asking;
  setAsking: (a: Asking) => void;
  toWords: () => void;
}) {
  const { pop, say } = useEvidence();
  const { when: w } = useDraft();
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 20000);
    return () => clearInterval(t);
  }, []);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = input.current;
    if (!el) return;
    el.focus();
    try {
      el.showPicker();
    } catch {
      /* the browser wants a tap on the field itself */
    }
  }, [asking]);

  const today = new Date();
  const yesterday = isoDay(addDays(today, -1));
  const date = w && dayAt(w.day, w.time, w.night);
  const near = w?.night
    ? 'Last night, '
    : w?.day === isoDay(today)
      ? 'Today, '
      : w?.day === yesterday
        ? 'Yesterday, '
        : '';
  const label = date
    ? `${near}${dateOf(date)}${w?.time ? ` · ${clock(date)}` : ''}`
    : `Today, ${clock(today)}`;
  const set = (day: string, night = false) => setDraft({ when: { day, time: '', night } });
  const setTime = (time: string) => {
    if (!w) return;
    if (time && dayAt(w.day, time) > new Date()) say('That time hasn’t come yet.');
    else setDraft({ when: { ...w, time } });
  };
  const done = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    setAsking(null);
    toWords();
  };
  const hint = (t: string) => <small style={{ marginLeft: 'auto' }}>{t}</small>;
  const menu = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'when',
      label: 'When it happened',
      header: 'When did it happen?',
      after: toWords,
      rows: () => [
        {
          key: 'now',
          node: <>Now{hint(clock(new Date()))}</>,
          sel: !w,
          run: () => setDraft({ when: null }),
        },
        {
          key: 'night',
          node: <>Last night{hint(dayMonth(addDays(today, -1)))}</>,
          sel: !!w?.night,
          run: () => set(yesterday, true),
        },
        {
          key: 'yesterday',
          node: <>Yesterday{hint(dayMonth(addDays(today, -1)))}</>,
          sel: !!w && !w.night && w.day === yesterday,
          run: () => set(yesterday),
        },
        {
          key: 'day',
          node: 'Pick a day',
          sel: !!w && !w.night && w.day !== yesterday,
          run: () => setAsking({ what: 'day' }),
        },
      ],
    });

  const within = asking?.what === 'day' ? asking.within : undefined;
  return (
    <div className="whenrow">
      {asking?.what === 'day' ? (
        <label>
          <span className={within ? '' : 'sr'}>Which day? </span>
          <input
            ref={input}
            className="whenin"
            type="date"
            min={within?.startDate ?? '1900-01-01'}
            max={within ? eventEnd(within) : isoDay(today)}
            defaultValue={w?.day ?? (within ? '' : isoDay(today))}
            onChange={(e) => dayOk(e.target.value) && set(e.target.value)}
            onKeyDown={done}
          />
        </label>
      ) : (
        <button
          className="whenbtn"
          type="button"
          aria-haspopup="listbox"
          aria-label={`When it happened: ${label}`}
          onClick={(e) => menu(e.currentTarget)}
        >
          {label}
          <Icon name="down" />
        </button>
      )}
      {w && asking?.what === 'time' ? (
        <label>
          <span className="sr">The time it happened</span>
          <input
            ref={input}
            className="whenin"
            type="time"
            defaultValue={w.time}
            onChange={(e) => setTime(e.target.value)}
            onKeyDown={done}
          />
        </label>
      ) : w?.time ? (
        <button
          className="tgx"
          type="button"
          aria-label="Remove the time"
          onClick={() => setTime('')}
        >
          <Icon name="close" />
        </button>
      ) : (
        w &&
        !w.night && (
          <button className="whenbtn" type="button" onClick={() => setAsking({ what: 'time' })}>
            Add a time
          </button>
        )
      )}
    </div>
  );
}

/* ---------- The post box ---------- */
export function Composer({ onPosted }: { onPosted?: (id: string) => void }) {
  const ev = useEvidence();
  const { view, space, event, pop } = ev;
  const d = useDraft();
  const page = view === 'post';
  const phone = useMedia('(max-width:900px)');
  const empty = isEmpty(d);
  const [open, setOpen] = useState(false);
  const [asking, setAsking] = useState<Asking>(null);
  const [problem, setProblem] = useState('');
  const [tall, setTall] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const caret = useRef<number | null>(null);
  const on = page || open || !empty;
  const s = space(d.space);
  const k = KINDS[d.kind];
  const toWords = () => requestAnimationFrame(() => box.current?.focus({ preventScroll: true }));
  // Shared by every post box: the draft is one, so the wait is too.
  const busy = ev.posting;

  useEffect(() => {
    const el = box.current;
    if (!page || !el) return;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [page]);
  // With nothing written, a tap elsewhere puts the box back to rest.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target;
      if (t instanceof Element && !form.current?.contains(t) && !t.closest('.pop,dialog'))
        setOpen(false);
    };
    document.addEventListener('click', away as EventListener);
    return () => document.removeEventListener('click', away as EventListener);
  }, [open]);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    if (caret.current !== null) {
      el.focus({ preventScroll: true });
      el.setSelectionRange(caret.current, caret.current);
      caret.current = null;
    }
    if (!CSS.supports('field-sizing', 'content')) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
    setTall(el.scrollHeight > el.clientHeight + 4);
  }, [d.text, on]);

  /** A one-day event knows its day, so it fills it in. A stretch opens the calendar on those
   *  weeks, and she picks the day. A day she chose herself always stays. */
  const setEvent = (id: string | null) => {
    const e = now().event(id);
    const kept = getDraft().when?.by ? null : getDraft().when;
    const fill = e && oneDay(e) && !kept;
    setDraft({
      ev: id,
      when: fill ? { day: e.startDate, time: '', night: false, by: e.id } : kept,
    });
    setOpen(true);
    if (e && !oneDay(e) && !kept && !inDays(isoDay(new Date()), e))
      setAsking({ what: 'day', within: e });
    else {
      setAsking(null);
      toWords();
    }
  };

  /** Put a name where the typed `@…` was, or take the typed `#…` or `/…` out. */
  const replaceTyped = (at: number, end: number, put: string) => {
    const text = getDraft().text;
    const after = text.slice(end);
    const gap = put && !/^[\s.,!?’']/.test(after) ? ' ' : '';
    caret.current = at + put.length + gap.length;
    setDraft({ text: text.slice(0, at) + put + gap + after });
  };

  const typed = (el: HTMLTextAreaElement, at: number, sign: string) => {
    const word = () => {
      const end = el.selectionStart;
      const w = el.value.slice(at + 1, end);
      return el.value[at] !== sign || end <= at || /^\s|\n/.test(w) || w.length > 40 ? null : w;
    };
    const typing = { box: el, at: () => caretRect(el, at) };
    const swap = (put: string) => replaceTyped(at, el.selectionStart, put);
    const knows = (names: string[], w: string) =>
      names.some((n) => n.toLowerCase().startsWith(w.toLowerCase()));
    if (sign === '/') {
      pop({
        anchor: el,
        id: 'slash',
        label: 'Add to this memory',
        header: 'Add to this memory',
        empty: 'Nothing matches',
        after: toWords,
        typing: { ...typing, query: () => (/\s/.test(word() ?? ' ') ? null : word()) },
        rows: (v) => slashRows(v, () => swap('')),
      });
      return;
    }
    const people = sign === '@';
    pop({
      anchor: el,
      id: `typed${sign}`,
      label: people ? 'People and chapters' : 'Tags',
      header: people ? 'Who or what is this about?' : 'What is it about?',
      empty: people ? 'Type a name to add someone' : 'Type a word to create a tag',
      after: toWords,
      typing: {
        ...typing,
        query: () => {
          const w = word();
          if (w === null || !/\s/.test(w)) return w;
          const e = now();
          const names = people
            ? [...e.people, ...getDraft().people, ...e.events.map((x) => x.name)]
            : e.spaceTags();
          return knows(names, w) ? w : null;
        },
      },
      rows: (v) => {
        const draft = getDraft();
        if (!people)
          return tagRows(v, draft.space, draft.tags, (t) => {
            swap('');
            setDraft({ tags: [...new Set([...getDraft().tags, t])] });
          });
        const who = personRows(v, draft.people, (n) => {
          swap(n);
          setDraft({ people: [...new Set([...getDraft().people, n])] });
        });
        const what = eventRows(
          v,
          draft.ev,
          (e) => {
            swap(e.name);
            setEvent(e.id);
          },
          (name) => {
            const end = el.selectionStart;
            now().open({
              kind: 'event',
              ev: null,
              name,
              back: null,
              done: (e) => {
                replaceTyped(at, end, e.name);
                setEvent(e.id);
              },
            });
          },
        );
        const rows = v ? [...who, ...what] : [...who.slice(0, 5), ...what.slice(0, 4)];
        return [...rows.filter((r) => !isNew(r)), ...(v ? rows.filter(isNew) : [])];
      },
    });
  };

  const button = (what: string) =>
    form.current?.querySelector<HTMLElement>(`[data-add="${what}"]`) ?? null;
  const addPerson = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'draft people',
      label: 'People',
      header: 'Who is in this memory?',
      search: 'Search or add a person',
      empty: 'Type a name to add someone',
      multi: true,
      after: toWords,
      backspace: () => setDraft({ people: getDraft().people.slice(0, -1) }),
      rows: (v) =>
        personRows(v, getDraft().people, (n) => setDraft({ people: flip(getDraft().people, n) })),
    });
  const addTag = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'draft tags',
      label: 'Tags',
      header: s ? `Tags in ${s.name}` : 'Pick a tag or create one',
      search: 'Search or create a tag',
      empty: 'Type a word to create a tag',
      multi: true,
      after: toWords,
      backspace: () => setDraft({ tags: getDraft().tags.slice(0, -1) }),
      rows: (v) =>
        tagRows(v, getDraft().space, getDraft().tags, (t) =>
          setDraft({ tags: flip(getDraft().tags, t) }),
        ),
    });
  const addSpace = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'draft space',
      label: 'Choose a space',
      header: 'Where does it live?',
      after: toWords,
      rows: () =>
        spaceRows(getDraft().space, (id) => {
          setDraft({ space: id, picked: true });
          toWords();
        }),
    });
  const addEvent = (anchor: HTMLElement) =>
    openEvents(anchor, 'draft event', () => getDraft().ev, setEvent, null, toWords);

  const slashRows = (v: string, first: () => void): PopRow[] => {
    const with_ = (what: string, open: (a: HTMLElement) => void) => () => {
      const b = button(what) ?? button('more');
      if (b) open(b);
    };
    const kind = (to: Kind) => () => {
      setKind(to);
      toWords();
    };
    const rows: [string, string, string, IconName, () => void][] = [
      ['photo', 'Photo', 'Add a picture', 'image', () => now().pickFiles()],
      ['who', 'Person', 'Or type @ and their name', 'person', with_('person', addPerson)],
      ['event', 'Chapter', 'A day or a stretch you’ve named', 'chapter', with_('more', addEvent)],
      ['tag', 'Tag', 'What it’s about. Or type #', 'tag', with_('tag', addTag)],
      ['space', 'Space', 'Choose where it lives', 'folder', with_('space', addSpace)],
      ['quote', 'Kind words', 'Something someone said to you', 'quote', kind('quote')],
      ['win', 'A win', 'Something you did', 'star', kind('win')],
      ['person', 'Someone who matters', 'A page for one person', 'heart', kind('person')],
      ['note', 'Just words', 'A plain note', 'text', kind('note')],
      [
        'quiet',
        'Keep out of Moments',
        'It won’t come back on its own',
        'eyeoff',
        () => {
          setDraft({ quiet: true });
          toWords();
        },
      ],
    ];
    return rows
      .filter(
        ([key, label]) =>
          (key !== 'note' || getDraft().kind !== 'note') &&
          label.toLowerCase().includes(v.toLowerCase()),
      )
      .map(([key, label, about, icon, run]) => ({
        key,
        node: (
          <>
            <span className="opti">
              <Icon name={icon} />
            </span>
            <span>
              <b>{label}</b>
              <small>{about}</small>
            </span>
          </>
        ),
        run: () => {
          first();
          run();
        },
      }));
  };

  const ask =
    k.ask ??
    (page && !phone
      ? 'Start anywhere. One line is enough.'
      : (s?.prompt ?? 'What’s worth keeping today?'));
  const write = () => ev.go('post', { carry: true });

  // On a phone the box is a way in: writing opens on its own full screen.
  if (phone && !page)
    return (
      <div className="composer" role="group" aria-label="Post a memory">
        <button className={`restask${d.text.trim() ? ' has' : ''}`} type="button" onClick={write}>
          {d.text.trim().slice(0, 200) || ask}
        </button>
        <div className="ctools">
          <button className="tool" type="button" onClick={ev.pickFiles}>
            <Icon name="image" />
            <span>Photo</span>
          </button>
          <span className="grow" />
          <VoiceTool after={write} />
          <button className="btn primary" type="button" onClick={write}>
            {empty ? 'Post' : 'Continue'}
          </button>
        </div>
      </div>
    );

  // No counting until the end is near. Over the limit nothing is cut; Post just waits.
  const left = LIMIT - d.text.trim().length;
  const n = (v: number) => v.toLocaleString('en-US');
  const count =
    left < 0
      ? `Shorten by ${n(-left)} to post`
      : left > 1000
        ? ''
        : `${n(left > 100 ? Math.ceil(left / 100) * 100 : left)} ${left === 1 ? 'character' : 'characters'} left`;
  const spoken =
    left < 0
      ? 'Too long to post. Nothing has been cut.'
      : left > 100
        ? count
        : 'Fewer than 100 characters left';
  const ready = left >= 0 && (!!d.text.trim() || d.photos.length > 0 || !!d.voice) && !busy;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    setProblem('');
    const r = await ev.post(getDraft());
    if (!r.ok) {
      setProblem(r.error);
      return;
    }
    setOpen(false);
    setAsking(null);
    onPosted?.(r.id);
  };

  const named = event(d.ev);
  return (
    <form
      ref={form}
      className={`composer${on ? ' live' : ''}`}
      aria-label="Post a memory"
      data-composer=""
      onSubmit={(e) => void submit(e)}
    >
      <button
        className="act shut"
        type="button"
        aria-label="Close. Your words are kept."
        onClick={() =>
          (history.state as { in?: boolean } | null)?.in ? history.back() : ev.go('home')
        }
      >
        <Icon name="close" />
      </button>
      {on && <WhenRow asking={asking} setAsking={setAsking} toWords={toWords} />}
      {d.kind !== 'note' && (
        <div className="kindbar">
          <span className="kindchip">
            <Icon name={k.icon} />
            {k.label}
          </span>
          <button
            className="tgx"
            type="button"
            aria-label="Make it a plain note"
            onClick={() => setKind('note')}
          >
            <Icon name="close" />
          </button>
        </div>
      )}
      <textarea
        ref={box}
        rows={1}
        aria-label="Memory"
        placeholder={ask}
        value={d.text}
        readOnly={busy}
        onFocus={() => setOpen(true)}
        onPointerDown={() => setAsking(null)}
        onChange={(e) => {
          const el = e.currentTarget;
          setDraft({ text: el.value });
          const p = el.selectionStart;
          const sign = el.value[p - 1] ?? '';
          if ('/@#'.includes(sign) && sign && (p === 1 || /[\s(“"]/.test(el.value[p - 2] ?? '')))
            if (!document.querySelector('.pop')) typed(el, p - 1, sign);
        }}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            e.preventDefault();
            form.current?.requestSubmit();
          }
        }}
      />
      {k.extra && (
        <input
          className="extra"
          aria-label={k.extra}
          placeholder={k.extra}
          value={d.extra}
          readOnly={busy}
          autoComplete="off"
          maxLength={80}
          onChange={(e) => setDraft({ extra: e.target.value })}
        />
      )}
      {!page && tall && (
        <button className="fullbtn" type="button" onClick={write}>
          Open full page
        </button>
      )}
      <div className="props">
        {named && (
          <span className="tg person" title={eventDates(named)}>
            <Icon name="chapter" />
            {named.name}
            <Remove what={named.name} run={() => setEvent(null)} />
          </span>
        )}
        {d.people.map((p) => (
          <span className="tg person" key={p}>
            <Icon name="person" />
            {p}
            <Remove
              what={p}
              run={() => {
                setDraft({ people: d.people.filter((x) => x !== p) });
                toWords();
              }}
            />
          </span>
        ))}
        {d.tags.map((t) => (
          <span className={`tg h${tagHue(t)}`} key={t} draggable data-tag={t} data-draft-tag={t}>
            {t}
            <Remove
              what={`tag ${t}`}
              run={() => {
                setDraft({ tags: d.tags.filter((x) => x !== t) });
                toWords();
              }}
            />
          </span>
        ))}
        <button
          className="addtag"
          type="button"
          data-add="tag"
          aria-haspopup="listbox"
          onClick={(e) => addTag(e.currentTarget)}
        >
          <Icon name="tag" />
          Tag
        </button>
        {d.quiet && (
          <span className="quiet">
            <Icon name="eyeoff" size={14} />
            Kept out of Moments
            <Remove what="“Kept out of Moments”" run={() => setDraft({ quiet: false })} />
          </span>
        )}
      </div>
      <Thumbs />
      <div className="postmsg" role="alert">
        {problem && (
          <>
            Not posted yet. Your words are safe here. {problem}
            <button className="link" type="submit">
              Try again
            </button>
          </>
        )}
      </div>
      <div className="ctools">
        <button className="tool" type="button" onClick={ev.pickFiles}>
          <Icon name="image" />
          <span>Photo</span>
        </button>
        <button
          className="tool more"
          type="button"
          data-add="person"
          aria-haspopup="listbox"
          onClick={(e) => addPerson(e.currentTarget)}
        >
          <b aria-hidden="true">@</b>
          <span>Person</span>
        </button>
        <button
          className="tool more"
          type="button"
          data-add="space"
          aria-haspopup="listbox"
          onClick={(e) => addSpace(e.currentTarget)}
        >
          {s ? (
            <>
              <Dot c={s.color} />
              <span className="sname">{s.name}</span>
            </>
          ) : (
            <>
              <Icon name="folder" />
              <span>Space</span>
            </>
          )}
        </button>
        <button
          className="tool more"
          type="button"
          data-add="more"
          aria-haspopup="listbox"
          aria-label="More to add"
          title="More to add"
          onClick={(e) =>
            pop({
              anchor: e.currentTarget,
              id: 'slash',
              label: 'Add to this memory',
              header: 'Add to this memory',
              after: toWords,
              rows: () => slashRows('', () => undefined),
            })
          }
        >
          <Icon name="more" />
        </button>
        <span className="grow" />
        <span className={`left${left < 0 ? ' over' : ''}`} aria-hidden="true">
          {count}
        </span>
        <span className="sr" role="status">
          {count && spoken}
        </span>
        <VoiceTool />
        <button className="btn primary postbtn" type="submit" disabled={!ready}>
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  );
}

const Remove = ({ what, run }: { what: string; run: () => void }) => (
  <button className="tgx" type="button" aria-label={`Remove ${what}`} onClick={run}>
    <Icon name="close" />
  </button>
);

export function Thumbs() {
  const { photos } = useDraft();
  return (
    <div className="thumbs">
      <DraftVoiceNote />
      {photos.map((p, i) => (
        <span className="thumb" key={p.url}>
          <img src={p.url} alt={`Photo ${i + 1} to post`} />
          <button
            type="button"
            aria-label={`Remove photo ${i + 1}`}
            onClick={() => {
              URL.revokeObjectURL(p.url);
              setDraft({ photos: photos.filter((x) => x !== p) });
            }}
          >
            <Icon name="close" />
          </button>
        </span>
      ))}
    </div>
  );
}
