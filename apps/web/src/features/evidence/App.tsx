import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { ROUTES, type ShellOverlay } from '@evidence/config';
import { DEVICE_ONLY } from '@/lib/device-only';
import { isInNativeApp, onNativeMessage, sendToNative } from '@/features/native-bridge/bridge';
import { api } from '@/lib/api';
import { AskProof, Player, Talk } from './components/Cinema';
import { Home } from './components/Home';
import { Icon, tint } from './components/Icons';
import { Chapters, Journey } from './components/Journey';
import { LockScreen } from './components/LockScreen';
import { Favourites, Moments, PostPage, Search, SpaceChips, SpacePage } from './components/Pages';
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
  useEvidence,
  type Changes,
  type Dialog,
  type Evidence,
  type Playlist,
  type PopSpec,
  type View,
} from './lib/context';
import {
  claimDraft,
  clearDraft,
  forgetDraft,
  getDraft,
  LIMIT,
  setDraft,
  type PostDraft,
} from './lib/draft';
import { uid } from './lib/format';
import { putBlob } from './lib/db';
import { exifDate } from './lib/images';
import { changeLibrary, forgetLibrary, getLibrary, loadLibrary, useLibrary } from './lib/library';
import { withExtra, type Extra } from './lib/library-schema';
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
  placeOf,
  spacesOf,
  toMem,
  topTags,
  type Filter,
  type Mem,
} from './lib/memory';
import { loadSamples, SAMPLES_SET, unloadSamples } from './lib/samples';
import { getSettings, resetSettings, setSettings, useSettings } from './lib/settings';
import { useStore } from './lib/store';
import type { Post } from './lib/types';

const NAMES = {
  home: 'Home',
  post: 'Post',
  moments: 'Moments',
  journey: 'Your journey',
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
  const v = decodeURIComponent(location.hash.slice(1));
  return isPage(v) || v.startsWith('space:') ? (v as View) : 'home';
}

type Full = { kind: 'play'; show: Playlist; key: number } | { kind: 'ask' } | { kind: 'talk' };
interface Said {
  text: string;
  actions: ReactNode;
  key: number;
  /** How long it stays when no one is pointing at it. */
  ms?: number | undefined;
}

/** A delete's Undo leaves after a second, unless she is pointing at it. */
const GONE = 1000;
const FAILED = 'Couldn’t save just now. Nothing changed.';
const types = (e: DragEvent) => [...(e.dataTransfer?.types ?? [])];
const at = (e: Event, sel: string) =>
  e.target instanceof Element ? e.target.closest<HTMLElement>(sel) : null;

function Toast({ said, hush }: { said: Said; hush: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const ms = said.ms ?? (said.actions ? 9000 : 3500);
  const start = useCallback(() => {
    clearTimeout(timer.current);
    timer.current = setTimeout(hush, ms);
  }, [hush, ms]);
  useEffect(() => {
    start();
    return () => clearTimeout(timer.current);
  }, [start, said.key]);
  const hold = () => clearTimeout(timer.current);
  return (
    // Undo waits for as long as she is pointing at it (a mouse: a tap never leaves).
    <div
      className="toast"
      onPointerEnter={(e) => e.pointerType === 'mouse' && hold()}
      onPointerLeave={(e) => e.pointerType === 'mouse' && start()}
      onFocus={hold}
      onBlur={start}
    >
      <Icon name="check" />
      <span>{said.text}</span>
      {said.actions}
    </div>
  );
}

export interface AppProps {
  /** The page the route asked for (/search, /settings) or the help screen (/help). */
  initialOverlay?: ShellOverlay | null;
}

export default function App({ initialOverlay = null }: AppProps) {
  const store = useStore();
  const { posts, ready, loadError, create, update, refresh, removeSamples } = store;
  const settings = useSettings();
  const sideHidden = settings.sideHidden;
  const library = useLibrary();
  const [libraryState, setLibraryState] = useState<'loading' | 'ok' | 'failed'>('loading');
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
  const openLibrary = useCallback(
    () =>
      loadLibrary().then(
        () => setLibraryState('ok'),
        () => setLibraryState('failed'),
      ),
    [],
  );
  // The account's name is used once at the start, so clearing it in Settings later sticks.
  const nameAtStart = useRef(settings.name);
  useEffect(() => {
    void openLibrary();
    let here = true;
    void api.auth.me().then((r) => {
      if (!here || !r.ok) return;
      claimDraft(r.data.id);
      if (!nameAtStart.current && r.data.displayName) setSettings({ name: r.data.displayName });
    });
    return () => {
      here = false;
    };
  }, [openLibrary]);

  const loaded = ready && !loadError && libraryState === 'ok';
  // With no backend the site is a showcase: the first visit opens with the examples in it.
  const showExamples =
    DEVICE_ONLY &&
    (!settings.examples || (settings.examplesSet < SAMPLES_SET && posts.some((p) => p.sample)));
  useEffect(() => {
    if (!loaded || welcome !== null) return;
    const samples = new URL(location.href).searchParams.get('samples') === '1';
    setWelcome(!settings.onboarded && !posts.length && !samples && !showExamples);
  }, [loaded, welcome, settings.onboarded, posts.length, showExamples]);

  /* ---------- What is kept ---------- */
  const spaces = useMemo(() => spacesOf(library, posts), [library, posts]);
  const mems = useMemo(
    () => posts.filter((p) => p.id !== posting).map((p) => toMem(p, library, spaces)),
    [posts, posting, library, spaces],
  );
  const byId = useMemo(() => new Map(mems.map((m) => [m.id, m])), [mems]);
  const people = useMemo(() => {
    const count = new Map<string, number>();
    for (const m of mems) for (const n of m.people) count.set(n, (count.get(n) ?? 0) + 1);
    return [...count].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  }, [mems]);

  const say = useCallback(
    (text: string, actions: ReactNode = null, ms?: number) =>
      setSaid({ text, actions, key: Date.now(), ms }),
    [],
  );
  const hush = useCallback(() => setSaid(null), []);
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
  const putExtra = (id: string, was: Extra | undefined) =>
    changeLibrary((lib) => {
      const extras = { ...lib.extras };
      if (was) extras[id] = was;
      else delete extras[id];
      return { ...lib, extras };
    });

  const post = async (d: PostDraft): ReturnType<Evidence['post']> => {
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
    const { section, s } = placeOf(d.space);
    // The voice note goes first: a memory that points at a missing recording is worse.
    let v: { id: string; ms: number } | undefined;
    if (d.voice) {
      v = { id: uid(), ms: d.voice.ms };
      try {
        await putBlob(`${v.id}:original`, d.voice.blob);
      } catch {
        return { ok: false, error: 'Couldn’t keep the voice note. Try again.' };
      }
    }
    const details = changeLibrary((lib) =>
      withExtra(lib, id, {
        s,
        k: kind,
        t: d.when ? (d.when.night ? 'night' : d.when.time) : isoTime(now),
        e: d.ev ?? undefined,
        v,
      }),
    );
    setPosting(id);
    const [kept, detailed] = await Promise.all([
      create({
        id,
        section,
        flair: null,
        flairs: d.tags,
        title: headed ? first : '',
        body: headed ? rest.join('\n') : text,
        files: d.photos.map((p) => p.file),
        people: by && !d.people.includes(by) ? [...d.people, by] : d.people,
        metAt: kind === 'quote' || kind === 'person' ? extra : undefined,
        occurredAt: d.when?.day ?? isoDay(now),
        resting: d.quiet,
      }),
      details,
    ]);
    setPosting(null);
    if (!kept.ok) {
      void putExtra(id, undefined);
      return { ok: false, error: kept.error };
    }
    clearDraft(pageSpace(page));
    setFilter(NO_FILTER);
    setFresh(id);
    if (kept.warning) say(kept.warning);
    else if (!detailed)
      say('Posted, but its time, space and chapter couldn’t be saved. Edit it to add them.');
    else if (page !== 'post' && !welcome) {
      if (d.when)
        say(
          `Posted to ${dateOf(new Date(`${d.when.day}T12:00`))}.`,
          chip('Open it', () => setDialog({ kind: 'read', id })),
        );
      else if (d.space)
        say(`Posted in ${spaces.find((x) => x.id === d.space)?.name ?? 'its space'}.`);
      else
        say(
          'Posted. Add it to a space?',
          <>
            <PostedChips id={id} />
            {chip('Not now', () => undefined)}
          </>,
        );
    }
    return { ok: true, id };
  };

  const change = async (id: string, c: Changes): Promise<boolean> => {
    const p = posts.find((x) => x.id === id);
    const m = byId.get(id);
    if (!p || !m) return false;
    const patch: Partial<Post> = {};
    const extra: { [K in keyof Extra]?: Extra[K] | undefined } = {};
    if (c.fav !== undefined) patch.favorite = c.fav;
    if (c.quiet !== undefined) patch.resting = c.quiet;
    if (c.people) patch.people = c.people;
    if (c.tags) {
      patch.flairs = c.tags;
      patch.flair = c.tags[0] ?? null;
    }
    if (c.ev !== undefined) extra.e = c.ev ?? undefined;
    const worded = c.title ?? c.text ?? c.from ?? c.met;
    if (worded !== undefined || c.space !== undefined) {
      // Older posts are read by the section they sit in, so what they are is written down
      // before that section or their words change.
      extra.k = m.type;
      patch.title = c.title ?? p.title;
      patch.body = c.text ?? p.body;
      const line = m.type === 'quote' ? (c.from ?? m.from) : (c.met ?? m.met);
      if (m.type === 'quote' || m.type === 'person') patch.metAt = line || undefined;
      if (m.type === 'quote' && !patch.metAt) patch.metAt = '';
    }
    if (c.space !== undefined) {
      const { section, s } = placeOf(c.space);
      patch.section = section;
      extra.s = s;
      extra.t = m.night ? 'night' : m.time;
      patch.flairs = c.tags ?? m.tags;
      patch.flair = patch.flairs[0] ?? null;
    }
    if (c.day !== undefined) {
      patch.occurredAt = c.day;
      extra.t = c.night ? 'night' : (c.time ?? '');
    }
    const was = getLibrary().extras[id];
    const inPost = Object.keys(patch).length > 0;
    const inLibrary = Object.keys(extra).length > 0;
    const [a, b] = await Promise.all([
      inPost ? update(id, patch) : true,
      inLibrary ? changeLibrary((lib) => withExtra(lib, id, extra)) : true,
    ]);
    if (a && b) return true;
    // Never leave it half changed.
    if (a && inPost) void update(id, p);
    if (b && inLibrary) void putExtra(id, was);
    say(FAILED);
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
  /** A person or a chapter kept out: every memory with them, at once, with one Undo. */
  const quietenAll = (ids: string[], what: string) => {
    const now = ids.filter((id) => byId.get(id)?.quiet === false);
    if (!now.length) return;
    say(
      `Memories ${what} won’t come back on their own. You can still find them.`,
      chip('Undo', () => now.forEach((id) => void live.current?.change(id, { quiet: false }))),
    );
    now.forEach((id) => void change(id, { quiet: true }));
  };
  const remove = async (id: string) => {
    const was = getLibrary().extras[id];
    try {
      const undo = await store.remove(id);
      if (!undo) return;
      void putExtra(id, undefined);
      say(
        'Deleted.',
        chip('Undo', () => {
          if (was) void putExtra(id, was);
          undo().catch(() => say('Couldn’t undo just now. Check your connection, then try again.'));
        }),
        GONE,
      );
    } catch {
      say('Couldn’t delete just now. Nothing changed.');
    }
  };
  const saveLibrary = (f: Parameters<typeof changeLibrary>[0]) =>
    void changeLibrary(f).then((ok) => {
      if (!ok) say(FAILED);
    });
  /** The built-in spaces are written down the first time she changes any of them. */
  const ownSpaces = (lib: typeof library) =>
    spacesOf(lib, posts).map(({ id, name: n, c }) => ({ id, name: n, c }));

  const addFiles = (files: File[]) => {
    const photos = files.filter((f) => f.type.startsWith('image/'));
    if (!photos.length) {
      if (files.length) say('Only photos can be added.');
      return;
    }
    if (getDraft().photos.length + photos.length > 50) {
      say('A memory can hold up to 50 photos.');
      return;
    }
    const first = !getDraft().photos.length;
    setDraft({
      photos: [
        ...getDraft().photos,
        ...photos.map((file) => ({ file, url: URL.createObjectURL(file) })),
      ],
    });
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
    events: library.events,
    people,
    mem: (id) => byId.get(id),
    space: (id) => spaces.find((s) => s.id === id),
    // Read at call time: a list may ask for the event it has just named.
    event: (id) => getLibrary().events.find((e) => e.id === id),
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
    filtered: (list: Mem[]) => list.filter((m) => passes(m, filter, library.events)),
    q,
    setQ,
    fresh,
    post,
    change,
    move,
    quieten,
    quietenAll,
    remove: (id) => void remove(id),
    saveSpace: (id, patch) =>
      saveLibrary((lib) => ({
        ...lib,
        spaces: ownSpaces(lib).map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    removeSpace: (id) => {
      const it = spaces.find((x) => x.id === id);
      if (!it || spaces.length === 1) return;
      const held = mems.filter((m) => m.space === id).map((m) => m.id);
      const lib0 = ownSpaces(getLibrary());
      const at0 = lib0.findIndex((x) => x.id === id);
      const was = lib0[at0];
      const next = lib0[at0 + 1]?.id;
      saveLibrary((lib) => ({ ...lib, spaces: ownSpaces(lib).filter((x) => x.id !== id) }));
      held.forEach((m) => void change(m, { space: null }));
      if (view === `space:${id}`) go('home', { replace: true });
      say(
        held.length
          ? `Deleted “${it.name}”. Its memories are still here.`
          : `Deleted “${it.name}”.`,
        chip('Undo', () => {
          // put back only this space, where it was, so other changes since stay
          void changeLibrary((lib) => {
            const list = ownSpaces(lib).filter((x) => x.id !== id);
            if (!was) return lib;
            const at = list.findIndex((x) => x.id === next);
            list.splice(at < 0 ? list.length : at, 0, was);
            return { ...lib, spaces: list };
          });
          held.forEach((m) => void live.current?.change(m, { space: id }));
        }),
        GONE,
      );
    },
    moveSpace: (id, before) =>
      saveLibrary((lib) => {
        const list = ownSpaces(lib);
        const it = list.find((s) => s.id === id);
        if (!it || id === before) return lib;
        const rest = list.filter((s) => s !== it);
        const at = before ? rest.findIndex((s) => s.id === before) : -1;
        return {
          ...lib,
          spaces: at < 0 ? [...rest, it] : [...rest.slice(0, at), it, ...rest.slice(at)],
        };
      }),
    newSpace: () => {
      const id = `s${uid()}`;
      saveLibrary((lib) => ({
        ...lib,
        spaces: [...ownSpaces(lib), { id, name: 'New space', c: 'sky' }],
      }));
      // On a phone its name is edited in the sheet that is already open.
      if (!places) go(`space:${id}`);
      requestAnimationFrame(() =>
        [...document.querySelectorAll<HTMLElement>(`[data-space-menu="${id}"]`)]
          .find((b) => b.offsetParent)
          ?.click(),
      );
    },
    saveEvent: (e) =>
      saveLibrary((lib) => ({
        ...lib,
        events: lib.events.some((x) => x.id === e.id)
          ? lib.events.map((x) => (x.id === e.id ? e : x))
          : [...lib.events, e],
      })),
    removeEvent: (id) => {
      // Memories keep pointing at it, so Undo brings every link back.
      const i = library.events.findIndex((e) => e.id === id);
      const e = library.events[i];
      if (!e) return;
      saveLibrary((lib) => ({ ...lib, events: lib.events.filter((x) => x.id !== id) }));
      if (getDraft().ev === id)
        setDraft({ ev: null, ...(getDraft().when?.by === id ? { when: null } : {}) });
      say(
        'Name removed. Every memory is still here.',
        chip('Undo', () =>
          saveLibrary((lib) => ({
            ...lib,
            events: [...lib.events.slice(0, i), e, ...lib.events.slice(i)],
          })),
        ),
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
    const want = settings.discreet || locked ? 'Notes' : `${title} · Mira`;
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
  const addSamples = useCallback(async () => {
    if (samplesBusy.current) return;
    samplesBusy.current = true;
    say('Adding examples…');
    try {
      await unloadSamples(removeSamples); // an older set, or one cut short by a reload
      await loadSamples(create);
      setSettings({ examples: true, examplesSet: SAMPLES_SET });
      say('Examples added. You can remove them in Settings.');
    } finally {
      samplesBusy.current = false;
    }
  }, [create, removeSamples, say]);

  useEffect(() => {
    if (welcome !== false) return;
    const url = new URL(location.href);
    const samples = url.searchParams.get('samples') === '1';
    const shared = url.searchParams.get('shared');
    if (!samples && !shared && !showExamples) return;
    url.searchParams.delete('samples');
    url.searchParams.delete('shared');
    history.replaceState(null, '', url.toString());
    if (showExamples || (samples && !posts.some((p) => p.sample))) {
      setSettings({ onboarded: true });
      addSamples().catch((e: Error) => say(e.message));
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
  }, [welcome, posts, addSamples, say, showExamples]);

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
          if (!nameAtStart.current) setSettings({ name: msg.payload.displayName });
          return;
        case 'REFRESH_CONTENT':
          void refresh();
          void loadLibrary().catch(() => undefined); // what is on screen stays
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
      say('Couldn’t sign out. Check your connection, then try again.');
      return;
    }
    forgetThisPerson();
    // In the phone app, its own sign-in screen takes over.
    if (isInNativeApp()) sendToNative({ type: 'AUTH_REQUIRED', payload: {} });
    else location.assign(ROUTES.login);
  };

  /* ---------- On screen ---------- */
  if (locked && settings.lockHash) return <LockScreen onUnlock={() => setLocked(false)} />;
  if (loadError || libraryState === 'failed')
    return (
      <div className="first">
        <div className="stage">
          <h1>We couldn’t open your evidence.</h1>
          <p>{loadError ?? 'Check your connection, then try again.'}</p>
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
        <main className={here ? 'tinted' : ''} style={here ? tint(here.c) : {}}>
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
  forgetLibrary();
  forgetDraft();
}

function PostedChips({ id }: { id: string }) {
  const m = useEvidence().mem(id);
  return m ? <SpaceChips m={m} /> : null;
}
