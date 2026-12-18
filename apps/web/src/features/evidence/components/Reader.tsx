import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useEvidence, type Dialog } from '../lib/context';
import { LIMIT } from '../lib/draft';
import { uid } from '../lib/format';
import type { MemoryEvent } from '@evidence/core';
import {
  cleanName,
  COLOURS,
  dayAt,
  dayOk,
  dayStamp,
  gist,
  isoDay,
  mondayOf,
  oneDay,
  sameWeek,
  stamp,
  type Mem,
} from '../lib/memory';
import { Body, QuietMark, SpaceName, useLabels } from './Cards';
import { Icon, tint } from './Icons';
import { openEvents, openMove, openPeople, openTags } from './lists';
import { playWeek } from './Pages';

type Field = HTMLInputElement | HTMLTextAreaElement;
/** Say what is wrong on the field itself, and stop saying it once she types. */
function refuse(field: Field | null, why: string) {
  if (!field) return;
  field.setCustomValidity(why);
  field.reportValidity();
  field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
}

/** One modal for reading, editing and naming an event. An unsaved edit is never thrown away by
 *  Esc or a stray click; only Cancel does that. */
export function Modal({
  dialog,
  set,
  children,
}: {
  dialog: Dialog;
  set: (d: Dialog | null) => void;
  /** The popover and toast, which must sit inside the open modal to be reachable. */
  children: ReactNode;
}) {
  const { mem } = useEvidence();
  const ref = useRef<HTMLDialogElement>(null);
  const dirty = useRef(false);
  const close = () => set(null);

  useEffect(() => {
    const el = ref.current;
    const from = document.activeElement;
    el?.showModal();
    return () => {
      el?.close();
      if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    dirty.current = false;
  }, [dialog]);

  const m = dialog.kind === 'event' ? undefined : mem(dialog.id);
  // Deleted from its own menu: nothing left to show.
  const gone = dialog.kind !== 'event' && !m;
  useEffect(() => {
    if (gone) set(null);
  }, [gone, set]);

  return (
    <dialog
      ref={ref}
      aria-label={dialog.kind === 'event' ? 'Chapter' : 'Memory'}
      onCancel={(e) => {
        e.preventDefault();
        if (!dirty.current) close();
      }}
      onClick={(e) => {
        if (e.target === ref.current && !dirty.current) close();
      }}
      onInput={() => {
        dirty.current = dialog.kind !== 'read';
      }}
    >
      {dialog.kind === 'event' ? (
        <EventForm
          key={dialog.ev?.id ?? 'new'}
          dialog={dialog}
          leave={() => set(dialog.back ? { kind: 'read', id: dialog.back } : null)}
        />
      ) : (
        m &&
        (dialog.kind === 'read' ? (
          <Reader m={m} edit={() => set({ kind: 'edit', id: m.id })} close={close} />
        ) : (
          <EditForm m={m} leave={() => set({ kind: 'read', id: m.id })} />
        ))
      )}
      {children}
    </dialog>
  );
}

function Reader({ m, edit, close }: { m: Mem; edit: () => void; close: () => void }) {
  const { space, change, mem, mems, open, play, quieten, remove, say, share } = useEvidence();
  const [around, setAround] = useState(false);
  // Only at the end of the memory, so it's there when she looks for it and never pushed at her.
  const near = m.back ? sameWeek(m, mems) : [];
  const labels = useLabels(m);
  // On a phone the words hide and the icons stay; the name is still read out and shown on hover.
  const add = (
    icon: 'tag' | 'person' | 'chapter',
    label: string,
    show: (a: HTMLElement) => void,
  ) => (
    <button
      className="addtag"
      type="button"
      aria-haspopup="listbox"
      aria-label={label}
      title={label}
      onClick={(e) => show(e.currentTarget)}
    >
      <Icon name={icon} />
      <span className="lbl">{label}</span>
    </button>
  );
  const favLabel = m.fav ? 'Favourite' : 'Add to favourites';
  const quietLabel = m.quiet ? 'Let it back in Moments' : 'Keep out of Moments';
  return (
    <div className={`reader k-${m.type}`} style={tint(space(m.space)?.color)}>
      <div className="top">
        <div className="meta">
          <time dateTime={m.day}>{dayStamp(m)}</time>
          <SpaceName m={m} />
          {m.quiet && <QuietMark />}
        </div>
        <button className="act" type="button" aria-label="Close" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="readbody">
        <Body m={m} full />
      </div>
      <div className="taglist">
        {labels}
        {add('tag', 'Tag', (a) => openTags(a, m))}
        {add('person', 'Person', (a) => openPeople(a, m))}
        {add('chapter', 'Chapter', (a) =>
          openEvents(
            a,
            `event:${m.id}`,
            () => mem(m.id)?.ev ?? null,
            (ev) => void change(m.id, { ev }),
            m.id,
          ),
        )}
      </div>
      <div className="bar">
        <button
          className="btn ghost"
          type="button"
          aria-pressed={m.fav}
          aria-label={favLabel}
          title={favLabel}
          onClick={() => void change(m.id, { fav: !m.fav })}
        >
          <Icon
            name="heart"
            style={m.fav ? { fill: 'var(--accent)', stroke: 'var(--accent)' } : {}}
          />
          <span className="lbl">{favLabel}</span>
        </button>
        <button
          className="btn ghost"
          type="button"
          aria-haspopup="dialog"
          aria-label="Share"
          title="Share"
          onClick={() => share(m.id)}
        >
          <Icon name="share" />
          <span className="lbl">Share</span>
        </button>
        <button className="btn ghost" type="button" aria-label="Edit" title="Edit" onClick={edit}>
          <Icon name="edit" />
          <span className="lbl">Edit</span>
        </button>
        <button
          className="btn ghost"
          type="button"
          aria-haspopup="listbox"
          aria-label="Move to a space"
          title="Move to a space"
          onClick={(e) => openMove(e.currentTarget, m)}
        >
          <Icon name="move" />
          <span className="lbl">Move to a space</span>
        </button>
        <button
          className="btn ghost"
          type="button"
          aria-label={quietLabel}
          title={quietLabel}
          onClick={() => {
            if (!m.quiet) return quieten(m.id);
            void change(m.id, { quiet: false });
            say('It can come back again.');
          }}
        >
          <Icon name={m.quiet ? 'eye' : 'eyeoff'} />
          <span className="lbl">{quietLabel}</span>
        </button>
        <span style={{ flex: 1 }} />
        <button
          className="btn ghost danger"
          type="button"
          aria-label="Delete"
          title="Delete"
          onClick={() => remove(m.id)}
        >
          <Icon name="trash" />
          <span className="lbl">Delete</span>
        </button>
      </div>
      {near.length > 0 && (
        <section className="around" aria-label="Around this time">
          <div className="aroundhead">
            <button
              className="aroundtoggle"
              type="button"
              aria-expanded={around}
              onClick={() => setAround(!around)}
            >
              <h3>Around this time</h3>
              <Icon name="chev" />
            </button>
            {around && (
              <button
                className="link"
                type="button"
                onClick={() => {
                  close();
                  play(playWeek(mondayOf(m.when), [m, ...sameWeek(m, mems, Infinity)]));
                }}
              >
                <Icon name="play" />
                Play this week
              </button>
            )}
          </div>
          {around &&
            near.map((x) => (
              <button key={x.id} type="button" onClick={() => open({ kind: 'read', id: x.id })}>
                <span>{gist(x)}</span>
                <time dateTime={x.day}>{stamp(x)}</time>
              </button>
            ))}
        </section>
      )}
    </div>
  );
}

function EditForm({ m, leave }: { m: Mem; leave: () => void }) {
  const { change, say } = useEvidence();
  const [busy, setBusy] = useState(false);
  const title = useRef<HTMLInputElement>(null);
  const text = useRef<HTMLTextAreaElement>(null);
  const day = useRef<HTMLInputElement>(null);
  const time = useRef<HTMLInputElement>(null);
  const met = useRef<HTMLInputElement>(null);
  const from = useRef<HTMLInputElement>(null);
  useEffect(() => text.current?.focus(), []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const words = text.current?.value.trim() ?? '';
    const head = title.current?.value.trim();
    if (!(head ?? words) && !m.images.length)
      return refuse(title.current ?? text.current, 'Write a few words first.');
    if (words.length > LIMIT)
      return refuse(
        text.current,
        `Shorten it by ${(words.length - LIMIT).toLocaleString('en-US')} to save. Nothing has been cut.`,
      );
    const d = day.current?.value ?? m.day;
    const t = time.current?.value ?? '';
    if (!dayOk(d)) return refuse(day.current, 'Pick a day up to today.');
    if (t && dayAt(d, t) > new Date()) return refuse(time.current, 'That time hasn’t come yet.');
    const moved = d !== m.day || t !== m.time;
    setBusy(true);
    const ok = await change(m.id, {
      text: words,
      ...(head !== undefined ? { title: head } : {}),
      ...(met.current ? { met: met.current.value.trim() } : {}),
      ...(from.current ? { from: from.current.value.trim() } : {}),
      ...(moved ? { day: d, time: t, night: m.night && !t && d === m.day } : {}),
    });
    setBusy(false);
    // Still open with her words in it if the save did not go through.
    if (ok) {
      leave();
      say('Saved.');
    }
  };
  const line = (label: string, ref: React.RefObject<HTMLInputElement | null>, value: string) => (
    <label>
      {label}
      <input ref={ref} className="minput" defaultValue={value} maxLength={120} autoComplete="off" />
    </label>
  );
  return (
    <form className="reader editform" onSubmit={(e) => void save(e)}>
      <h2 className="ptitle">Edit this memory</h2>
      {m.type === 'person'
        ? line('Name', title, m.title)
        : (m.type === 'win' || m.title) && line('Headline', title, m.title)}
      {m.type === 'person' && line('How you know them', met, m.met)}
      <label>
        {m.type === 'quote' ? 'What they said' : 'Your words'}
        <textarea ref={text} className="minput" defaultValue={m.text} />
      </label>
      {m.type === 'quote' && line('Who said it', from, m.from)}
      <div className="twhen">
        <label>
          The day
          <input
            ref={day}
            className="minput"
            type="date"
            min="1900-01-01"
            max={isoDay(new Date())}
            defaultValue={m.day}
            required
          />
        </label>
        <label>
          The time, if you know it
          <input ref={time} className="minput" type="time" defaultValue={m.time} />
        </label>
      </div>
      <div className="bar" style={{ marginTop: 4 }}>
        <button className="btn primary" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button className="btn ghost" type="button" onClick={leave}>
          Cancel
        </button>
      </div>
    </form>
  );
}

/* ---------- Name an event: one day, or a stretch of time. The same ones are her Journey's chapters. ---------- */
function EventForm({
  dialog: { ev, name, done },
  leave,
}: {
  dialog: Extract<Dialog, { kind: 'event' }>;
  leave: () => void;
}) {
  const { events, saveEvent, removeEvent, say } = useEvidence();
  const [single, setSingle] = useState(ev ? oneDay(ev) : true);
  const title = useRef<HTMLInputElement>(null);
  const from = useRef<HTMLInputElement>(null);
  const to = useRef<HTMLInputElement>(null);
  useEffect(() => (title.current?.value ? from : title).current?.focus(), []);
  const today = isoDay(new Date());

  const save = (e: FormEvent) => {
    e.preventDefault();
    const n = cleanName(title.current?.value ?? '');
    const a = from.current?.value ?? '';
    const b = single ? a : (to.current?.value ?? '');
    if (!n) return refuse(title.current, 'Give it a name.');
    if (events.some((x) => x.id !== ev?.id && x.name.toLowerCase() === n.toLowerCase()))
      return refuse(title.current, 'You already have a chapter with this name.');
    if (!dayOk(a)) return refuse(from.current, 'Pick a day up to today.');
    if (b && (!dayOk(b) || b < a)) return refuse(to.current, 'It can’t end before it starts.');
    const next: MemoryEvent = {
      id: ev?.id ?? `e${uid()}`,
      color: ev?.color ?? COLOURS[events.length % COLOURS.length]?.[0] ?? 'plum',
      name: n,
      startDate: a,
      endDate: b || null,
    };
    saveEvent(next);
    leave();
    if (done) done(next);
    else say(ev ? 'Saved.' : `“${n}” is on your journey now.`);
  };
  return (
    <form className="reader editform" onSubmit={save}>
      <h2 className="ptitle">{ev ? 'Edit this chapter' : 'Name a chapter'}</h2>
      <label>
        Name
        <input
          ref={title}
          className="minput"
          defaultValue={ev?.name ?? name}
          maxLength={40}
          autoComplete="off"
          placeholder="Our wedding, the year in Pune…"
          required
        />
      </label>
      <div
        className="seg"
        role="group"
        aria-label="How long it was"
        style={{ justifySelf: 'start' }}
      >
        <button type="button" aria-pressed={single} onClick={() => setSingle(true)}>
          One day
        </button>
        <button type="button" aria-pressed={!single} onClick={() => setSingle(false)}>
          A stretch of time
        </button>
      </div>
      <div className="twhen">
        <label>
          {single ? 'The day' : 'From'}
          <input
            ref={from}
            className="minput"
            type="date"
            min="1900-01-01"
            max={today}
            defaultValue={ev?.startDate}
            required
          />
        </label>
        {!single && (
          <label>
            Until (empty if it’s still going)
            <input
              ref={to}
              className="minput"
              type="date"
              min="1900-01-01"
              max={today}
              defaultValue={ev && !oneDay(ev) ? (ev.endDate ?? '') : ''}
            />
          </label>
        )}
      </div>
      <div className="bar" style={{ marginTop: 4 }}>
        <button className="btn primary" type="submit">
          Save
        </button>
        <button className="btn ghost" type="button" onClick={leave}>
          Cancel
        </button>
        {ev && (
          <>
            <span style={{ flex: 1 }} />
            <button
              className="link danger"
              type="button"
              onClick={() => {
                removeEvent(ev.id);
                leave();
              }}
            >
              Remove this name
            </button>
          </>
        )}
      </div>
    </form>
  );
}
