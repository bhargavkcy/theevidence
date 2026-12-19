import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { PHOTO_TOO_BIG, type Memory } from '@evidence/core';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ROUTES, type ShellOverlay } from '@evidence/config';
import { DEVICE_ONLY } from '@/lib/device-only';
import { isInNativeApp, onNativeMessage, sendToNative } from '@/features/native-bridge/bridge';
import { api } from '@/lib/api';
import { takeUpgradeNote } from '@/lib/device-api';
import { AskProof, Player, Talk } from './components/Cinema';
import { Home } from './components/Home';
import { FloatNav } from './components/Page';
import { Icon, tint } from './components/Icons';
import { Chapters, Journey } from './components/Journey';
import { LockScreen } from './components/LockScreen';
import { Favourites, Moments, PostPage, Search, SpacePage } from './components/Pages';
import { spaceRows } from './components/lists';
import { Pop } from './components/Pop';
import { Modal } from './components/Reader';
import { ShareSheet } from './components/ShareSheet';
import { SettingsPage } from './components/SettingsPage';
import { PhoneHeader, PlacesSheet, Sidebar, Tabs } from './components/Shell';
import { Welcome } from './components/Welcome';
import { forgetAllUrls } from './lib/blobUrl';
import {
  EvidenceContext,
  live,
  type Changes,
  type Dialog,
  type Evidence,
  type Playlist,
  type PopSpec,
  type View,
} from './lib/context';
import {
  claimDraft,
  clearPosted,
  forgetDraft,
  getDraft,
  LIMIT,
  setDraft,
  type PostDraft,
} from './lib/draft';
import { uid } from './lib/format';
import { putPhoto } from './lib/db';
import { exifDate, fitUpload } from './lib/images';
import {
  cleanName,
  dateOf,
  dayAt,
  dayOk,
  flip,
  isoDay,
  isoTime,
  NO_FILTER,
  passes,
  pinnedFirst,
  silence,
  spacesOf,
  toMem,
  topTags,
  type Filter,
  type Mem,
} from './lib/memory';
import { SAMPLES_SET } from './lib/sections';
import { saveSetting } from './lib/account';
import { getSettings, resetSettings, setSettings, useSettings } from './lib/settings';
import { useStore } from './lib/store';

const NAMES = {
  home: 'Home',
  post: 'Post',
  moments: 'Moments',
  journey: 'Your story',
  chapters: 'Chapters',
  search: 'Search',
  settings: 'Settings',
  fav: 'Favourites',
} satisfies Partial<Record<View, string>>;
const isPage = (v: string): v is keyof typeof NAMES => Object.hasOwn(NAMES, v);
const pageSpace = (v: View) => (v.startsWith('space:') ? v.slice(6) : null);

/** Every page has its own address, so Back, Forward and reload work. */
function viewFromUrl(): View {
  if (location.pathname === ROUTES.search) return 'search';
  if (location.pathname === ROUTES.settings) return 'settings';
  // A settings page adds its own part: #settings/profile.
  const v = decodeURIComponent(location.hash.slice(1)).split('/')[0] ?? '';
  return isPage(v) || v.startsWith('space:') ? (v as View) : 'home';
}

type Full = { kind: 'play'; show: Playlist; key: number } | { kind: 'ask' } | { kind: 'talk' };
interface Said {
  text: string;
  actions: ReactNode;
  key: number;
  tone?: 'warn' | 'wait' | 'brief' | undefined;
}

const FAILED = 'Couldn’t save just now. Nothing changed.';
const types = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])];
const at = (e: Event, sel: string) =>
  e.target instanceof Element ? e.target.closest<HTMLElement>(sel) : null;

/** A plain message leaves by itself. One with something to press (Undo) stays ten seconds at
 *  least, and then until she taps or scrolls elsewhere; never while she is on it. */
function Toast({ said, hush }: { said: Said; hush: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [ripe, setRipe] = useState(false);
  const { key, actions, tone } = said;
  // A brief one (deleting) has Undo but leaves after five seconds; the bin keeps it anyway.
  const stays = (!!actions && tone !== 'brief') || tone === 'wait';
  useEffect(() => {
    setRipe(false);
    const t = setTimeout(() => setRipe(true), stays ? 10_000 : tone === 'warn' ? 7000 : tone === 'brief' ? 5000 : 4000);
    return () => clearTimeout(t);
  }, [key, stays, tone]);
  useEffect(() => {
    if (!ripe || tone === 'wait') return;
    const free = () => !box.current?.matches(':hover, :focus-within');
    if (!stays) {
      if (free()) return hush();
      const t = setInterval(() => free() && hush(), 500);
      return () => clearInterval(t);
    }
    const away = (e: Event) => {
      const t = e.target;
      if (t instanceof Element && t.closest('.toast, .pop')) return;
      if (e.type !== 'scroll' || free()) hush();
    };
    addEventListener('pointerdown', away);
    addEventListener('scroll', away, { passive: true });
    return () => {
      removeEventListener('pointerdown', away);
      removeEventListener('scroll', away);
    };
  }, [ripe, stays, tone, hush]);
  return (
    <div ref={box} className="toast">
      <Icon name={tone === 'brief' || !tone ? 'check' : tone} />
      <span>{said.text}</span>
      {actions}
    </div>
  );
}

export interface AppProps {
  /** The page the route asked for (/search, /settings) or the help screen (/help). */
  initialOverlay?: ShellOverlay | null;
}

export default function App({ initialOverlay = null }: AppProps) {
  const store = useStore();
  const { memories, events, ready, loadError, create, update, refresh, removeSamples, setSpaces } =
    store;
  const settings = useSettings();
  const { sideHidden, silencedPeople, silencedEvents } = settings;
  const [locked, setLocked] = useState(!!settings.lockHash);
  const [welcome, setWelcome] = useState<boolean | null>(null);
  const [view, setView] = useState<View>(viewFromUrl);
  const [filters, setFilters] = useState<Partial<Record<View, Filter>>>({});
  const [q, setQ] = useState('');
  const [fresh, setFresh] = useState<string | null>(null);
  /** Just posted, shown as a receipt on the Post page. */
  const [done, setDone] = useState<string | null>(null);
  /** Still on its way to the server: not shown until it is really kept. */
  const [posting, setPosting] = useState<string | null>(null);
  const postingNow = useRef(false);
  /** Photos still being made small enough to upload. */
  const shrinking = useRef<Promise<unknown>>(Promise.resolve());
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [popSpec, setPopSpec] = useState<PopSpec | null>(null);
  const [full, setFull] = useState<Full | null>(
    initialOverlay === 'help' ? { kind: 'talk' } : null,
  );
  const [places, setPlaces] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const [said, setSaid] = useState<Said | null>(null);
  const picker = useRef<HTMLInputElement>(null);
  const scrolls = useRef(new Map<View, number>());
  const nextScroll = useRef<number | null>(null);

  /* ---------- Start ---------- */
  useEffect(() => {
    let here = true;
    void api.auth.me().then((r) => {
      if (!here || !r.ok) return;
      claimDraft(r.data.id);
      if (r.data.name) setSettings({ name: r.data.name });
    });
    // Day or night follows her account; the passcode and the sidebar stay with this device.
    void api.settings.get().then((r) => {
      if (here && r.ok) setSettings(r.data);
    });
    return () => {
      here = false;
    };
  }, []);

  const loaded = ready && !loadError;
  // With no backend the site is a showcase: the first visit opens with the examples in it.
  const showExamples =
    DEVICE_ONLY &&
    (!settings.examples ||
      (settings.examplesSet < SAMPLES_SET && memories.some((m) => m.isExample)));
  useEffect(() => {
    if (!loaded || welcome !== null) return;
    const samples = new URL(location.href).searchParams.get('samples') === '1';
    setWelcome(!settings.onboarded && !memories.length && !samples && !showExamples);
  }, [loaded, welcome, settings.onboarded, memories.length, showExamples]);

  /* ---------- What is kept ---------- */
  // Pinned spaces come first, in the order she pinned them.
  const pins = settings.pinnedSpaces;
  const spaces = useMemo(() => pinnedFirst(spacesOf(store.spaces), pins), [store.spaces, pins]);
  const mems = useMemo(() => {
    const hushed = events.filter((e) => silencedEvents.includes(e.id));
    return memories
      .filter((m) => m.id !== posting)
      .map((m) => silence(toMem(m, spaces, events), silencedPeople, hushed));
  }, [memories, posting, spaces, events, silencedPeople, silencedEvents]);
  const byId = useMemo(() => new Map(mems.map((m) => [m.id, m])), [mems]);
  const people = useMemo(() => {
    const count = new Map<string, number>();
    for (const m of mems) for (const n of m.people) count.set(n, (count.get(n) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [mems]);

  const say = useCallback(
    (text: string, actions: ReactNode = null, tone?: Said['tone']) =>
      setSaid({ text, actions, key: Date.now(), tone }),
    [],
  );
  const hush = useCallback(() => setSaid(null), []);
  useEffect(() => {
    if (!DEVICE_ONLY) return;
    void takeUpgradeNote()
      .then((n) => {
        if (n)
          say(
            n === 1
              ? '1 older memory couldn’t be opened. It’s kept safely on this device.'
              : `${n} older memories couldn’t be opened. They’re kept safely on this device.`,
            null,
            'warn',
          );
      })
      .catch(() => undefined);
  }, [say]);
  const closePop = useCallback(() => setPopSpec(null), []);
  const chip = (label: string, run: () => void) => (
    <button
      className="chip"
      type="button"
      onClick={() => {
        hush();
        run();
      }}
    >
      {label}
    </button>
  );

  /* ---------- Moving around ---------- */
  const show = useCallback((v: View, top: number, carry: boolean) => {
    const apply = () => {
      const space = pageSpace(v);
      if (!getDraft().picked && !carry) setDraft({ space });
      nextScroll.current = top;
      setDone(null);
      setFresh(null);
      setPlaces(false);
      setPopSpec(null);
      setView(v);
    };
    // Pages cross-fade while the sidebar stays still; nothing moves with reduced motion.
    if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches)
      document.startViewTransition(() => flushSync(apply));
    else apply();
  }, []);
  const go = useCallback<Evidence['go']>(
    (v, { carry = false, replace = false } = {}) => {
      if (v !== view) {
        scrolls.current.set(view, scrollY);
        const url = v === 'home' ? ROUTES.home : `${ROUTES.home}#${encodeURIComponent(v)}`;
        if (replace) history.replaceState({ in: true }, '', url);
        else history.pushState({ in: true }, '', url);
      }
      show(v, 0, carry);
    },
    [show, view],
  );
  useEffect(() => {
    history.scrollRestoration = 'manual';
    const back = () => {
      scrolls.current.set(view, scrollY);
      setFull(null);
      setDialog(null);
      const v = viewFromUrl();
      show(v, scrolls.current.get(v) ?? 0, v === 'post');
    };
    addEventListener('popstate', back);
    return () => removeEventListener('popstate', back);
  }, [show, view]);
  useLayoutEffect(() => {
    if (nextScroll.current === null) return;
    window.scrollTo({ top: nextScroll.current, behavior: 'instant' });
    nextScroll.current = null;
  });
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current) return;
    opened.current = true;
    const space = pageSpace(view);
    if (space) setDraft({ space });
  }, [view]);

  const known = !pageSpace(view) || spaces.some((s) => s.id === pageSpace(view));
  const page: View = known ? view : 'home';
  const filter = filters[page] ?? NO_FILTER;
  const setFilter = (f: Filter) => setFilters((all) => ({ ...all, [page]: f }));
  const here = spaces.find((s) => s.id === pageSpace(page));

  /* ---------- Keeping and changing ---------- */
  const post = async (asked: PostDraft): ReturnType<Evidence['post']> => {
    // One at a time: a second Post while the first is on its way would keep it twice.
    if (postingNow.current) return { ok: false, error: '' };
    // A photo still being made smaller is waited for, so Post never leaves it behind.
    await shrinking.current;
    if (postingNow.current) return { ok: false, error: '' };
    const d = { ...asked, photos: getDraft().photos };
    const id = uid();
    const text = d.text.trim();
    if ((!text && !d.photos.length && !d.voice) || text.length > LIMIT)
      return { ok: false, error: 'It’s a little too long. Nothing has been cut.' };
    const extra = d.extra.trim();
    const [first = '', ...rest] = text.split('\n');
    const headed =
      (d.kind === 'win' || d.kind === 'person') && !!text && first.trim().length <= 500;
    const kind =
      d.kind === 'quote' && text ? 'quote' : headed ? d.kind : d.photos.length ? 'photo' : 'note';
    // "Who said it?" and a person's own page already name someone.
    const said = cleanName(extra.split(',')[0] ?? '').toLowerCase();
    const by =
      kind === 'quote'
        ? people.find((n) => n.toLowerCase() === said)
        : kind === 'person' && first.trim().length <= 40
          ? cleanName(first)
          : undefined;
    const now = new Date();
    postingNow.current = true;
    // The voice note goes first: a memory that points at a missing recording is worse.
    let voice: { id: string; ms: number } | undefined;
    if (d.voice) {
      voice = { id: uid(), ms: d.voice.ms };
      try {
        await putPhoto(voice.id, 'original', d.voice.blob);
      } catch {
        postingNow.current = false;
        return { ok: false, error: 'Couldn’t keep the voice note. Try again.' };
      }
    }
    setPosting(id);
    const kept = await create(
      {
        id,
        kind,
        title: headed ? first.trim() : '',
        text: (headed ? rest.join('\n') : text).trim(),
        tags: d.tags,
        people: by && !d.people.includes(by) ? [...d.people, by] : d.people,
        spaceId: d.space,
        eventId: d.ev,
        date: d.when?.day ?? isoDay(now),
        time: d.when ? (d.when.night ? 'night' : d.when.time || null) : isoTime(now),
        saidBy: kind === 'quote' ? extra || null : null,
        howWeMet: kind === 'person' ? extra || null : null,
        personStatus: null,
        isFavorite: false,
        isQuiet: d.quiet,
        isExample: false,
        voice,
      },
      d.photos.map((p) => p.file),
    ).finally(() => {
      postingNow.current = false;
      setPosting(null);
    });
    if (!kept.ok) return { ok: false, error: kept.error };
    // She may have moved on while it saved: the draft follows the page she is on now.
    const on = live.current?.view ?? page;
    clearPosted(d, pageSpace(on));
    setFilter(NO_FILTER);
    setFresh(id);
    if (kept.warning) say(kept.warning, null, 'warn');
    else if (on !== 'post' && !welcome) {
      if (d.when)
        say(
          `Posted to ${dateOf(new Date(`${d.when.day}T12:00`))}.`,
          chip('Open it', () => setDialog({ kind: 'read', id })),
        );
      else if (d.space)
        say(`Posted in ${spaces.find((x) => x.id === d.space)?.name ?? 'its space'}.`);
      else
        say(
          'Posted.',
          <button
            className="chip"
            type="button"
            aria-haspopup="listbox"
            onClick={(e) =>
              setPopSpec({
                anchor: e.currentTarget,
                id: 'posted',
                label: 'Add to a space',
                rows: () =>
                  spaceRows(null, (to) => {
                    hush();
                    live.current?.move(id, to);
                  }),
              })
            }
          >
            Add to a space
          </button>,
        );
      // Posted from further down the page: bring the new card into view.
      requestAnimationFrame(() => {
        const card = document.querySelector(`#view [data-mem="${id}"]`);
        const r = card?.getBoundingClientRect();
        if (r && (r.bottom < 80 || r.top > innerHeight - 80))
          card?.scrollIntoView({ block: 'center', behavior: 'instant' });
      });
    }
    return { ok: true, id };
  };

  const change = async (id: string, c: Changes): Promise<boolean> => {
    if (!byId.has(id)) return false;
    const patch: Partial<Memory> = {};
    if (c.fav !== undefined) patch.isFavorite = c.fav;
    if (c.quiet !== undefined) patch.isQuiet = c.quiet;
    if (c.people) patch.people = c.people;
    if (c.tags) patch.tags = c.tags;
    if (c.ev !== undefined) patch.eventId = c.ev;
    if (c.space !== undefined) patch.spaceId = c.space;
    if (c.title !== undefined) patch.title = c.title;
    if (c.text !== undefined) patch.text = c.text;
    if (c.from !== undefined) patch.saidBy = c.from || null;
    if (c.met !== undefined) patch.howWeMet = c.met || null;
    if (c.day !== undefined) {
      patch.date = c.day;
      patch.time = c.night ? 'night' : c.time || null;
    }
    const saved = await update(id, patch);
    if (saved === 'ok') return true;
    say(
      saved === 'conflict'
        ? 'This memory was changed on another device, so that version is here now. Your last change wasn’t saved.'
        : FAILED,
      null,
      'warn',
    );
    return false;
  };

  const name = (id: string | null) => spaces.find((s) => s.id === id)?.name ?? 'its space';
  const move = (id: string, to: string | null) => {
    const was = byId.get(id)?.space ?? null;
    if (was === to) return;
    say(
      to ? `${was ? 'Moved' : 'Added'} to ${name(to)}.` : 'Taken out of its space.',
      chip('Undo', () => void live.current?.change(id, { space: was })),
    );
    void change(id, { space: to });
  };
  const quieten = (id: string) => {
    say(
      'It won’t come back on its own. You can still find it.',
      chip('Undo', () => void live.current?.change(id, { quiet: false })),
    );
    void change(id, { quiet: true });
  };
  const hushWho = (kind: 'people' | 'events', who: string, on: boolean) => {
    const key = kind === 'people' ? 'silencedPeople' : 'silencedEvents';
    const set = (to: boolean) => {
      const rest = getSettings()[key].filter((x) => x !== who);
      void saveSetting({ [key]: to ? [...rest, who] : rest }).then((ok) => {
        if (!ok) say('Changed here, but couldn’t save it to your account.', null, 'warn');
      });
    };
    set(on);
    const what =
      kind === 'people' ? `with ${who}` : `from ${store.findEvent(who)?.name ?? 'there'}`;
    say(
      on
        ? `Memories ${what} won’t come back on their own. You can still find them.`
        : `Memories ${what} can come back again.`,
      chip('Undo', () => set(!on)),
    );
  };
  const remove = async (id: string) => {
    const cards = [...document.querySelectorAll<HTMLElement>('#view [data-mem]')].map(
      (c) => c.dataset.mem,
    );
    const at = cards.indexOf(id);
    const next = cards[at + 1] ?? cards[at - 1];
    try {
      const undo = await store.remove(id);
      if (!undo) return;
      // The keyboard moves on to the next card rather than back to the top.
      requestAnimationFrame(() => {
        if (next && document.activeElement === document.body)
          document
            .querySelector<HTMLElement>(`#view [data-mem="${next}"] .open`)
            ?.focus({ preventScroll: true });
      });
      say(
        'Moved to the bin. It stays there for 30 days.',
        chip('Undo', () => {
          undo().catch(() =>
            say('Couldn’t undo just now. Check your connection, then try again.', null, 'warn'),
          );
        }),
        'brief',
      );
    } catch {
      say('Couldn’t delete just now. Nothing changed.', null, 'warn');
    }
  };
  /** The starting spaces are written down the first time she changes any of them. */
  const saveSpaces = (f: Parameters<typeof setSpaces>[0]) =>
    void setSpaces(f).then((ok) => {
      if (!ok) say(FAILED, null, 'warn');
    });
  const saveEvent = (e: Parameters<typeof store.saveEvent>[0]) =>
    void store.saveEvent(e).then((ok) => {
      if (!ok) say(FAILED, null, 'warn');
    });

  const addFiles = (files: File[]) => {
    const photos = files.filter((f) => f.type.startsWith('image/'));
    if (!photos.length) {
      if (files.length) say('Only photos can be added.', null, 'warn');
      return;
    }
    if (getDraft().photos.length + photos.length > 50) {
      say('A memory can hold up to 50 photos.', null, 'warn');
      return;
    }
    const first = !getDraft().photos.length;
    // Photos over the upload limit are made smaller here, so the preview is what gets kept.
    const fitting = Promise.all(photos.map(fitUpload));
    shrinking.current = Promise.all([shrinking.current, fitting])
      .then(([, fitted]) => {
        const ok = fitted.filter((f): f is File => f !== null);
        if (ok.length < photos.length) say(PHOTO_TOO_BIG, null, 'warn');
        if (ok.length)
          setDraft({
            photos: [
              ...getDraft().photos,
              ...ok.map((file) => ({ file, url: URL.createObjectURL(file) })),
            ],
          });
      })
      .catch(() => say(PHOTO_TOO_BIG, null, 'warn'));
    // The first photo's own date fills the day she hasn't set. A photo that doesn't say leaves it at now.
    const [lead] = photos;
    if (first && lead && !getDraft().when)
      void lead
        .slice(0, 256 * 1024)
        .arrayBuffer()
        .then((buf) => {
          const taken = exifDate(buf);
          if (!taken || getDraft().when || !dayOk(taken.day) || taken.day === isoDay(new Date()))
            return;
          const time = dayAt(taken.day, taken.time) <= new Date() ? taken.time : '';
          setDraft({ when: { day: taken.day, time, night: false } });
        })
        .catch(() => undefined);
    if (welcome) return;
    if (!document.querySelector('[data-composer]')) {
      setDone(null);
      go('post', { carry: true });
    } else document.querySelector<HTMLElement>('[data-composer] textarea')?.focus();
  };

  const ev: Evidence = {
    mems,
    spaces,
    events,
    people,
    mem: (id) => byId.get(id),
    space: (id) => spaces.find((s) => s.id === id),
    // Read at call time: a list may ask for the event it has just named.
    event: store.findEvent,
    spaceTags: (id) =>
      id
        ? [
            ...new Set([
              ...(spaces.find((s) => s.id === id)?.tags ?? []),
              ...topTags(mems.filter((m) => m.space === id)),
            ]),
          ]
        : [...new Set([...topTags(mems), ...spaces.flatMap((s) => s.tags)])],
    view: page,
    go,
    filter,
    setFilter,
    toggleFilter: (kind, value) => {
      const to: View = page === 'post' || page === 'settings' ? 'home' : page;
      const f = filters[to] ?? NO_FILTER;
      setDialog(null);
      setFilters((all) => ({ ...all, [to]: { ...f, [kind]: flip(f[kind], value) } }));
      if (to !== page) go(to);
      else window.scrollTo({ top: 0 });
    },
    filtered: (list: Mem[]) => list.filter((m) => passes(m, filter, events)),
    q,
    setQ,
    fresh,
    posting: !!posting,
    post,
    change,
    move,
    quieten,
    silence: hushWho,
    remove: (id) => void remove(id),
    saveSpace: (id, patch) =>
      saveSpaces((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s))),
    removeSpace: (id) => {
      const it = spaces.find((x) => x.id === id);
      if (!it || spaces.length === 1) return;
      // The server takes the space off its memories; Undo puts them back.
      const held = mems.filter((m) => m.space === id).map((m) => m.id);
      const next = spaces[spaces.indexOf(it) + 1]?.id;
      saveSpaces((list) => list.filter((x) => x.id !== id));
      if (view === `space:${id}`) go('home', { replace: true });
      say(
        held.length
          ? `Deleted “${it.name}”. Its memories are still here.`
          : `Deleted “${it.name}”.`,
        chip('Undo', () => {
          // put back only this space, where it was, so other changes since stay
          void setSpaces((list) => {
            const rest = list.filter((x) => x.id !== id);
            const at = rest.findIndex((x) => x.id === next);
            rest.splice(at < 0 ? rest.length : at, 0, it);
            return rest;
          }).then((ok) => {
            if (!ok) say(FAILED, null, 'warn');
            else held.forEach((m) => void live.current?.change(m, { space: id }));
          });
        }),
      );
    },
    moveSpace: (id, before) =>
      saveSpaces((list) => {
        const it = list.find((s) => s.id === id);
        if (!it || id === before) return list;
        const rest = list.filter((s) => s !== it);
        const at = before ? rest.findIndex((s) => s.id === before) : -1;
        return at < 0 ? [...rest, it] : [...rest.slice(0, at), it, ...rest.slice(at)];
      }),
    newSpace: () => {
      setPopSpec(null);
      setDialog({ kind: 'space' });
    },
    addSpace: (called, color) => {
      const id = `s${uid()}`;
      // A new space goes to the top, under any she pinned.
      saveSpaces((list) => [{ id, name: called, color, order: 0 }, ...list]);
      go(`space:${id}`);
    },
    saveEvent,
    removeEvent: (id) => {
      // Memories keep pointing at it, so Undo brings every link back.
      const e = events.find((x) => x.id === id);
      if (!e) return;
      void store.removeEvent(id).then((ok) => {
        if (!ok) say(FAILED, null, 'warn');
      });
      if (getDraft().ev === id)
        setDraft({ ev: null, ...(getDraft().when?.by === id ? { when: null } : {}) });
      say(
        'Name removed. Every memory is still here.',
        chip('Undo', () => saveEvent(e)),
      );
    },
    say,
    hush,
    pop: (spec) =>
      setPopSpec((p) =>
        p?.id === spec.id && p.anchor === spec.anchor && !spec.typing ? null : spec,
      ),
    open: (d) => {
      setPopSpec(null);
      setDialog(d);
    },
    play: (list) => setFull({ kind: 'play', show: list, key: Date.now() }),
    share: (id) => {
      setPopSpec(null);
      setSharing(id);
    },
    ask: () => setFull({ kind: 'ask' }),
    talk: () => setFull({ kind: 'talk' }),
    addFiles,
    pickFiles: () => picker.current?.click(),
  };
  const shared = sharing ? byId.get(sharing) : undefined;
  const busy = !!(dialog || full || places || sharing || locked || welcome !== false);
  const state = useRef({ busy, welcome });
  useLayoutEffect(() => {
    live.current = ev;
    state.current = { busy, welcome };
  });

  /* ---------- The page around it ---------- */
  useEffect(() => {
    const dark = matchMedia('(prefers-color-scheme: dark)');
    const paint = () => {
      const night =
        settings.appearance === 'dark' || (settings.appearance === 'system' && dark.matches);
      document.documentElement.dataset.theme = night ? 'night' : 'light';
      document
        .querySelector('meta[name=theme-color]')
        ?.setAttribute('content', night ? '#0e181c' : '#f7f6f2');
    };
    paint();
    dark.addEventListener('change', paint);
    return () => dark.removeEventListener('change', paint);
  }, [settings.appearance]);

  const title = isPage(page) ? NAMES[page] : (here?.name ?? 'Home');
  useEffect(() => {
    const want = settings.discreet || locked ? 'Notes' : `${title} · Myraa`;
    const put = () => {
      if (document.title !== want) document.title = want;
    };
    put();
    // Next writes the route's own title a moment later, which would undo a discreet one.
    const watch = new MutationObserver(put);
    watch.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => watch.disconnect();
  }, [settings.discreet, locked, title]);

  const writing = page === 'post' && !done;
  useEffect(() => {
    document.body.classList.toggle('writing', writing);
    return () => document.body.classList.remove('writing');
  }, [writing]);

  // The phone keyboard covers the page, so the writing tools sit just above it.
  useEffect(() => {
    const seen = window.visualViewport;
    if (!seen) return;
    const lift = () =>
      document.documentElement.style.setProperty(
        '--kb',
        `${Math.max(0, innerHeight - seen.height - seen.offsetTop)}px`,
      );
    seen.addEventListener('resize', lift);
    seen.addEventListener('scroll', lift);
    return () => {
      seen.removeEventListener('resize', lift);
      seen.removeEventListener('scroll', lift);
    };
  }, []);

  useEffect(() => {
    const ask = (e: BeforeUnloadEvent) => {
      if (getDraft().photos.length) e.preventDefault();
    };
    const key = (e: KeyboardEvent) => {
      if (state.current.busy) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key === '\\') {
        e.preventDefault();
        setSettings({ sideHidden: !getSettings().sideHidden });
        return;
      }
      const typing = (e.target as Element | null)?.closest?.(
        'input,textarea,select,[contenteditable]',
      );
      if (
        !mod &&
        !e.altKey &&
        e.key.toLowerCase() === 'n' &&
        !typing &&
        !document.querySelector('.pop')
      ) {
        e.preventDefault();
        live.current?.go('post');
        return;
      }
      if (!mod || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      live.current?.go('search');
      requestAnimationFrame(() => document.getElementById('q')?.focus());
    };
    addEventListener('beforeunload', ask);
    addEventListener('keydown', key);
    return () => {
      removeEventListener('beforeunload', ask);
      removeEventListener('keydown', key);
    };
  }, []);

  // Paste or drop photos anywhere; drag a memory onto a space, or a tag onto a memory.
  useEffect(() => {
    let depth = 0;
    const body = document.body.classList;
    const open = () => !state.current.busy || state.current.welcome === true;
    const settle = () => {
      depth = 0;
      body.remove('dragging', 'dragmem', 'dragtag');
      document.querySelectorAll('.dropok').forEach((x) => x.classList.remove('dropok'));
    };
    const target = (e: DragEvent) =>
      types(e).includes('text/x-mem')
        ? at(e, '[data-space-drop]')
        : types(e).includes('text/x-tag')
          ? at(e, '[data-draft-tag],[data-mem],[data-composer]')
          : null;
    const start = (e: DragEvent) => {
      const tag = at(e, '[data-tag]')?.dataset.tag;
      const mem = at(e, '[data-mem]')?.dataset.mem;
      if (!e.dataTransfer) return;
      if (tag) {
        e.dataTransfer.setData('text/x-tag', tag);
        e.dataTransfer.effectAllowed = 'copyMove';
        body.add('dragtag');
      } else if (mem) {
        e.dataTransfer.setData('text/x-mem', mem);
        e.dataTransfer.effectAllowed = 'move';
        body.add('dragmem');
      }
    };
    const enter = (e: DragEvent) => {
      if (types(e).includes('Files') && open()) {
        depth++;
        body.add('dragging');
      }
    };
    const leave = (e: DragEvent) => {
      if (types(e).includes('Files') && --depth <= 0) settle();
    };
    const over = (e: DragEvent) => {
      const t = target(e);
      document.querySelectorAll('.dropok').forEach((x) => {
        if (x !== t) x.classList.remove('dropok');
      });
      t?.classList.add('dropok');
      if (t || types(e).includes('Files')) e.preventDefault();
    };
    const drop = (e: DragEvent) => {
      const now = live.current;
      const t = target(e);
      const files = [...(e.dataTransfer?.files ?? [])];
      const mem = e.dataTransfer?.getData('text/x-mem');
      const tag = e.dataTransfer?.getData('text/x-tag');
      settle();
      if (files.length) e.preventDefault();
      if (!now) return;
      if (files.length) {
        if (open()) now.addFiles(files);
      } else if (t && mem) {
        e.preventDefault();
        now.move(mem, t.dataset.spaceDrop ?? null);
      } else if (t && tag) {
        e.preventDefault();
        const { tags } = getDraft();
        const onTag = t.dataset.draftTag;
        const onMem = now.mem(t.dataset.mem ?? '');
        if (onTag && onTag !== tag) {
          const rest = tags.filter((x) => x !== tag);
          const i = rest.indexOf(onTag);
          setDraft({ tags: [...rest.slice(0, i), tag, ...rest.slice(i)] });
        } else if (onMem && !onMem.tags.includes(tag)) {
          void now.change(onMem.id, { tags: [...onMem.tags, tag] }).then((ok) => {
            if (ok) now.say(`Tagged “${tag}”.`);
          });
        } else if (!onTag && !onMem && !tags.includes(tag)) setDraft({ tags: [...tags, tag] });
      }
    };
    const paste = (e: ClipboardEvent) => {
      const files = [...(e.clipboardData?.files ?? [])];
      if (!files.length || !open()) return;
      e.preventDefault();
      live.current?.addFiles(files);
    };
    const all: [string, (e: never) => void][] = [
      ['dragstart', start],
      ['dragend', settle],
      ['dragenter', enter],
      ['dragleave', leave],
      ['dragover', over],
      ['drop', drop],
      ['paste', paste],
    ];
    all.forEach(([k, f]) => addEventListener(k, f as EventListener));
    return () => all.forEach(([k, f]) => removeEventListener(k, f as EventListener));
  }, []);

  /* ---------- Examples, shared photos, and the phone app ---------- */
  const samplesBusy = useRef(false);
  const { saveEvent: keepEvent } = store;
  const addSamples = useCallback(async () => {
    if (samplesBusy.current) return;
    samplesBusy.current = true;
    say('Adding examples…', null, 'wait');
    try {
      // Loaded only when asked for, so the examples stay out of everyone else's download.
      const { loadSamples } = await import('./lib/samples');
      await removeSamples(); // an older set, or one cut short by a reload
      await loadSamples(create, keepEvent, store.setSpaces);
      setSettings({ examples: true, examplesSet: SAMPLES_SET });
      say('Examples added. You can remove them in Settings.');
    } finally {
      samplesBusy.current = false;
    }
  }, [create, keepEvent, removeSamples, say, store.setSpaces]);

  useEffect(() => {
    if (welcome !== false) return;
    const url = new URL(location.href);
    const samples = url.searchParams.get('samples') === '1';
    const shared = url.searchParams.get('shared');
    if (!samples && !shared && !showExamples) return;
    url.searchParams.delete('samples');
    url.searchParams.delete('shared');
    history.replaceState(null, '', url.toString());
    if (showExamples || (samples && !memories.some((m) => m.isExample))) {
      setSettings({ onboarded: true });
      addSamples().catch((e: Error) => say(e.message, null, 'warn'));
    }
    // Android share target: the service worker cached the photos; bring them into the post box.
    void (async () => {
      const files: File[] = [];
      for (const id of (shared ?? '').split(',').filter(Boolean)) {
        try {
          const res = await caches.match(`/shared/${id}`);
          if (!res) continue;
          const blob = await res.blob();
          const label = decodeURIComponent(res.headers.get('x-name') || 'shared.jpg');
          files.push(new File([blob], label, { type: blob.type }));
          await (await caches.open('evidence-share')).delete(`/shared/${id}`);
        } catch {
          /* ignore a missing share */
        }
      }
      if (files.length) live.current?.addFiles(files);
    })();
  }, [welcome, memories, addSamples, say, showExamples]);

  useEffect(() => {
    if (!isInNativeApp()) return;
    document.documentElement.setAttribute('data-shell', 'native');
    sendToNative({ type: 'READY', payload: {} });
    return onNativeMessage((msg) => {
      switch (msg.type) {
        case 'NAVIGATE':
          setDialog(null);
          setFull(msg.payload.route === 'help' ? { kind: 'talk' } : null);
          if (msg.payload.route !== 'help') live.current?.go(msg.payload.route);
          return;
        case 'THEME_CHANGED':
          setSettings({ appearance: msg.payload.appearance });
          return;
        case 'USER_AUTHENTICATED':
          setSettings({ name: msg.payload.displayName });
          return;
        case 'REFRESH_CONTENT':
          void refresh(); // what is on screen stays if it fails
          return;
        case 'LOGOUT':
          // Native has ended the session; drop everything private from memory right away.
          forgetThisPerson();
          document.body.replaceChildren();
          return;
      }
    });
  }, [refresh]);

  const signOut = async () => {
    const r = await api.auth.logout();
    if (!r.ok) {
      // Still signed in: this device keeps its settings (and its passcode) exactly as they are.
      say('Couldn’t sign out. Check your connection, then try again.', null, 'warn');
      return;
    }
    forgetThisPerson();
    // In the phone app, its own sign-in screen takes over.
    if (isInNativeApp()) sendToNative({ type: 'AUTH_REQUIRED', payload: {} });
    else location.assign(ROUTES.login);
  };

  /* ---------- On screen ---------- */
  if (locked && settings.lockHash) return <LockScreen onUnlock={() => setLocked(false)} signOut={signOut} />;
  if (loadError)
    return (
      <div className="first">
        <div className="stage">
          <h1>Myraa couldn’t open your memories just now.</h1>
          <p>{loadError}</p>
          <p>
            Everything you’ve kept is still safe in {DEVICE_ONLY ? 'this browser' : 'your account'}.
          </p>
          <button className="btn ink big" type="button" onClick={() => location.reload()}>
            Try again
          </button>
        </div>
      </div>
    );
  if (!loaded || welcome === null) return null;

  const layers = (
    <>
      {popSpec && <Pop key={popSpec.id} spec={popSpec} onClose={closePop} />}
      <FloatNav />
      <div role="status" aria-live="polite">
        {said && <Toast said={said} hush={hush} />}
      </div>
    </>
  );
  const covered = !!full || places || welcome;
  return (
    <EvidenceContext.Provider value={ev}>
      <div className="drop" aria-hidden="true">
        Drop to add your photo
      </div>
      <a
        className="skip"
        href="#view"
        inert={covered}
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('view')?.focus();
        }}
      >
        Skip to your memories
      </a>
      <div className={`app${sideHidden ? ' noside' : ''}`} inert={covered}>
        <Sidebar signOut={signOut} />
        <main className={here ? 'tinted' : ''} style={here ? tint(here.color) : {}}>
          <PhoneHeader />
          <div id="view" tabIndex={-1} style={{ outline: 0 }}>
            {page === 'home' && <Home />}
            {page === 'post' && <PostPage done={done} setDone={setDone} />}
            {page === 'moments' && <Moments />}
            {page === 'journey' && <Journey />}
            {page === 'chapters' && <Chapters />}
            {page === 'search' && <Search />}
            {page === 'settings' && <SettingsPage signOut={signOut} addSamples={addSamples} />}
            {page === 'fav' && <Favourites />}
            {here && <SpacePage key={here.id} s={here} />}
          </div>
        </main>
      </div>
      <div inert={covered}>
        <Tabs openPlaces={() => setPlaces(true)} />
      </div>
      {places && <PlacesSheet close={() => setPlaces(false)} />}
      {full?.kind === 'play' && (
        <Player key={full.key} show={full.show} close={() => setFull(null)} />
      )}
      {full?.kind === 'ask' && <AskProof close={() => setFull(null)} />}
      {full?.kind === 'talk' && (
        <Talk
          close={() => {
            setFull(null);
            if (location.pathname === ROUTES.help) history.replaceState(null, '', ROUTES.home);
          }}
        />
      )}
      {welcome && (
        <Welcome
          done={() => {
            setSettings({ onboarded: true });
            setWelcome(false);
          }}
        />
      )}
      {dialog ? (
        <Modal dialog={dialog} set={setDialog}>
          {layers}
        </Modal>
      ) : (
        layers
      )}
      {shared && <ShareSheet m={shared} close={() => setSharing(null)} />}
      <input
        ref={picker}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = '';
          addFiles(files);
        }}
      />
    </EvidenceContext.Provider>
  );
}

/** Nothing of one person is left on this device for the next. */
function forgetThisPerson() {
  resetSettings();
  forgetAllUrls();
  forgetDraft();
}
