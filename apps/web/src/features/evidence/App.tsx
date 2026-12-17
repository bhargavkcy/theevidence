import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { EMPTY_FILTERS, type Filters, type View } from './lib/filters';
import { isTypingTarget } from './lib/format';
import { selectReplay } from './lib/replay';
import { loadSamples } from './lib/samples';
import { MOODS, SECTIONS, sectionById, US_MOODS, type Mood } from './lib/sections';
import { resetSettings, setSettings, useSettings } from './lib/settings';

const setSettingsSafe = () => setSettings({ onboarded: true });
import { ROUTES, type ShellOverlay } from '@evidence/config';
import { api } from '@/lib/api';
import { isInNativeApp, onNativeMessage, sendToNative } from '@/features/native-bridge/bridge';
import { forgetAllUrls } from './lib/blobUrl';
import { useStore } from './lib/store';
import type { Post, SectionId } from './lib/types';
import { CheckIn } from './components/CheckIn';
import { ATTACH_EVENT } from './components/Composer';
import { DropOverlay } from './components/DropOverlay';
import { Help } from './components/Help';
import {
  IconDownload,
  IconHome,
  IconLifebuoy,
  IconPlay,
  IconSliders,
  SectionIcon,
} from './components/Icons';
import { KeepSheet } from './components/KeepSheet';
import { LockScreen } from './components/LockScreen';
import { Main } from './components/Main';
import { Onboarding } from './components/Onboarding';
import { Palette, type PaletteAction } from './components/Palette';
import { PostView } from './components/PostView';
import { Replay } from './components/Replay';
import { RightRail } from './components/RightRail';
import { downloadExport, Settings } from './components/Settings';
import { Sidebar } from './components/Sidebar';
import { Toast, type ToastData } from './components/Toast';

/** What a "play" action asks for. Any field may be absent or explicitly undefined. */
type ReplayRequest = {
  section?: SectionId | undefined;
  mood?: Mood | undefined;
  startWith?: string | undefined;
  flair?: string | null | undefined;
};

interface ReplayState {
  items: Post[];
  mood?: Mood | undefined;
  section?: SectionId | undefined;
  key: number;
  again: () => void;
}

function filesFrom(dt: DataTransfer | null): File[] {
  if (!dt) return [];
  const out: File[] = [];
  if (dt.files?.length) out.push(...Array.from(dt.files));
  else
    for (const it of Array.from(dt.items ?? []))
      if (it.kind === 'file') {
        const f = it.getAsFile();
        if (f) out.push(f);
      }
  return out.filter((f) => f.type.startsWith('image/'));
}
const hasFiles = (e: DragEvent) =>
  !!e.dataTransfer && Array.from(e.dataTransfer.types).includes('Files');

export interface AppProps {
  /** Overlay to open on load — set by the route (/search, /settings, /help). */
  initialOverlay?: ShellOverlay | null;
}

export default function App({ initialOverlay = null }: AppProps) {
  const { posts, ready, loadError, create, remove, refresh } = useStore();
  const settings = useSettings();
  // The account already has the name given at sign-up; use it rather than asking again.
  // Checked once at start, so clearing the name in Settings later sticks.
  const nameAtStart = useRef(settings.name);
  useEffect(() => {
    if (nameAtStart.current) return;
    let live = true;
    void api.auth.me().then((r) => {
      if (live && r.ok && r.data.displayName) setSettings({ name: r.data.displayName });
    });
    return () => {
      live = false;
    };
  }, []);
  const [booted, setBooted] = useState<'boot' | 'onboard' | 'app'>('boot');
  const [view, setViewRaw] = useState<View>('home');
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [seed, setSeed] = useState(1);
  const [viewer, setViewer] = useState<{ id: string; list: string[] } | null>(null);
  const [checkin, setCheckin] = useState<'home' | 'loved' | null>(null);
  const [replay, setReplay] = useState<ReplayState | null>(null);
  const [palette, setPaletteRaw] = useState(initialOverlay === 'search');
  const [showSettings, setShowSettingsRaw] = useState(initialOverlay === 'settings');
  const [help, setHelpRaw] = useState(initialOverlay === 'help');

  // A deep-linked overlay (/search, /settings, /help) returns the URL to Home when it closes,
  // so Back and reload behave like the single-page app always did.
  const closeToHome = useCallback(() => {
    if (window.location.pathname !== ROUTES.home)
      window.history.replaceState(null, '', ROUTES.home);
  }, []);
  const setPalette = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) =>
      setPaletteRaw((prev) => {
        const value = typeof next === 'function' ? next(prev) : next;
        if (!value) closeToHome();
        return value;
      }),
    [closeToHome],
  );
  const setShowSettings = useCallback(
    (value: boolean) => {
      if (!value) closeToHome();
      setShowSettingsRaw(value);
    },
    [closeToHome],
  );
  const setHelp = useCallback(
    (value: boolean) => {
      if (!value) closeToHome();
      setHelpRaw(value);
    },
    [closeToHome],
  );
  const [menu, setMenu] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [toast, setToast] = useState<ToastData | null>(null);
  /** Post shown in the Keep sheet (after an instant paste/drop save, or a Move). */
  const [keep, setKeep] = useState<{ post: Post; title?: string } | null>(null);
  const [locked, setLocked] = useState(false);

  useEffect(() => {
    if (!ready || booted !== 'boot') return;
    const wantsSamples = new URL(window.location.href).searchParams.get('samples') === '1';
    setBooted(settings.onboarded || posts.length > 0 || wantsSamples ? 'app' : 'onboard');
  }, [ready, booted, settings.onboarded, posts.length]);

  useEffect(() => {
    const r = document.documentElement;
    if (settings.appearance === 'system') r.removeAttribute('data-theme');
    else r.setAttribute('data-theme', settings.appearance);
  }, [settings.appearance]);

  useEffect(() => {
    document.documentElement.style.setProperty('--heart', settings.heart);
  }, [settings.heart]);

  // Lock on boot if a PIN is set.
  useEffect(() => {
    if (settings.lockHash) setLocked(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Discreet mode → neutral tab title.
  useEffect(() => {
    document.title = settings.discreet ? 'Notes' : 'The Evidence';
  }, [settings.discreet]);

  const say = useCallback(
    (text: string, extra?: Partial<ToastData>) => setToast({ text, stamp: Date.now(), ...extra }),
    [],
  );

  // Inside the Expo app: tell native we're ready, and obey its (validated) messages.
  const nameRef = useRef(settings.name);
  useEffect(() => {
    nameRef.current = settings.name;
  }, [settings.name]);
  useEffect(() => {
    if (!isInNativeApp()) return;
    document.documentElement.setAttribute('data-shell', 'native');
    sendToNative({ type: 'READY', payload: {} });
    return onNativeMessage((m) => {
      switch (m.type) {
        case 'NAVIGATE':
          setPaletteRaw(m.payload.route === 'search');
          setShowSettingsRaw(m.payload.route === 'settings');
          setHelpRaw(m.payload.route === 'help');
          return;
        case 'THEME_CHANGED':
          setSettings({ appearance: m.payload.appearance });
          return;
        case 'USER_AUTHENTICATED':
          if (!nameRef.current) setSettings({ name: m.payload.displayName });
          return;
        case 'REFRESH_CONTENT':
          void refresh();
          return;
        case 'LOGOUT':
          // Native has ended the session; drop everything private from memory right away.
          resetSettings();
          forgetAllUrls();
          document.body.replaceChildren();
          return;
      }
    });
  }, [refresh]);

  const samplesBusy = useRef(false);
  const addSamples = useCallback(async () => {
    if (samplesBusy.current) return;
    samplesBusy.current = true;
    say('Adding examples…');
    try {
      await loadSamples(create);
      say('Examples added. You can remove them in Settings.');
    } finally {
      samplesBusy.current = false;
    }
  }, [create, say]);

  // Open the app with ?samples=1 to fill it with examples once.
  useEffect(() => {
    if (!ready) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get('samples') !== '1') return;
    url.searchParams.delete('samples');
    window.history.replaceState(null, '', url.toString());
    if (!posts.some((p) => p.sample)) {
      setSettingsSafe();
      addSamples();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Android share target: ?shared=<ids> → pull the files the service worker cached, keep them.
  useEffect(() => {
    if (booted !== 'app') return;
    const url = new URL(window.location.href);
    const shared = url.searchParams.get('shared');
    if (!shared) return;
    url.searchParams.delete('shared');
    window.history.replaceState(null, '', url.toString());
    (async () => {
      const files: File[] = [];
      for (const id of shared.split(',').filter(Boolean)) {
        try {
          const res = await caches.match(`/shared/${id}`);
          if (!res) continue;
          const blob = await res.blob();
          const name = decodeURIComponent(res.headers.get('x-name') || 'shared.jpg');
          files.push(new File([blob], name, { type: blob.type }));
          const c = await caches.open('evidence-share');
          c.delete(`/shared/${id}`);
        } catch {
          /* ignore a missing share */
        }
      }
      if (files.length) ingestRef.current(files);
    })();
  }, [booted]);

  const setView = useCallback((v: View) => {
    setViewRaw(v);
    setFilters((f) => ({ ...f, flair: null }));
    setMenu(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setFiltersAndSeed = useCallback((f: Filters) => {
    setFilters((prev) => {
      if (f.sort === 'shuffle' && prev.sort !== 'shuffle') setSeed(Math.floor(Math.random() * 1e9));
      return f;
    });
  }, []);

  const startReplay = useCallback(
    (opts: ReplayRequest) => {
      const sections = opts.section ? [opts.section] : undefined;
      const items = selectReplay(posts, {
        sections,
        mood: opts.mood,
        startWith: opts.startWith,
        flair: opts.flair,
      });
      if (!items.length) {
        say('Save a few things first — then press play.');
        return;
      }
      setCheckin(null);
      setViewer(null);
      setReplay({
        items,
        mood: opts.mood,
        section: opts.section ?? (opts.mood?.sections?.[0] as SectionId | undefined),
        key: Date.now(),
        again: () => startReplay({ ...opts, startWith: undefined }),
      });
    },
    [posts, say],
  );

  const overlayOpen = !!(viewer || checkin || replay || palette || showSettings || help || keep);
  const live = useRef({ booted, overlayOpen, replay, checkin, view });
  live.current = { booted, overlayOpen, replay, checkin, view };

  /**
   * Keep screenshots the instant they arrive (the 3-second promise). On a space page
   * we attach to that composer; on Home we save straight away to that space and show
   * the Keep sheet so you can re-home it without ever losing the save.
   */
  const ingest = useCallback(
    async (files: File[]) => {
      const s = live.current;
      if (s.view !== 'home' && s.view !== 'ideas') {
        // In a specific space, let the composer collect them (add a caption, flairs…).
        window.dispatchEvent(new CustomEvent(ATTACH_EVENT, { detail: files }));
        return;
      }
      const res = await create({
        section: s.view === 'ideas' ? 'ideas' : 'joys', // Home → "Happy Little Things" by default (never a judgy space)
        flair: null,
        title: '',
        body: '',
        files,
        people: [],
      });
      if (res.ok) {
        setKeep({
          post: res.post,
          title: res.warning ? res.warning : 'Kept. ♥  Where should it live?',
        });
      } else {
        say(res.error, { tone: 'error' });
      }
    },
    [create, say],
  );
  const ingestRef = useRef(ingest);
  ingestRef.current = ingest;

  // Ctrl/⌘+V anywhere → keep it now
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const s = live.current;
      if (s.booted !== 'app' || s.overlayOpen) return;
      const files = filesFrom(e.clipboardData);
      if (!files.length) return;
      e.preventDefault();
      ingestRef.current(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  // Drag from Finder / Explorer anywhere
  useEffect(() => {
    let depth = 0;
    const can = () => live.current.booted === 'app' && !live.current.overlayOpen;
    const enter = (e: DragEvent) => {
      if (!hasFiles(e) || !can()) return;
      e.preventDefault();
      depth++;
      setDragging(true);
    };
    const over = (e: DragEvent) => hasFiles(e) && can() && e.preventDefault();
    const leave = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      depth = Math.max(0, depth - 1);
      if (!depth) setDragging(false);
    };
    const drop = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const files = filesFrom(e.dataTransfer);
      if (can() && files.length) ingestRef.current(files);
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
    };
  }, []);

  // Keyboard — same on Mac (⌘) and Windows (Ctrl)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const s = live.current;
      if (s.booted !== 'app') return;
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      if (mod && k === 'k') {
        e.preventDefault();
        if (!s.replay && !s.checkin) setPalette((p) => !p);
        return;
      }
      if (s.overlayOpen || isTypingTarget(e.target) || mod || e.altKey) return;
      if (k === ' ') {
        e.preventDefault();
        startReplay(s.view === 'home' ? {} : { section: s.view });
      } else if (k === '/') {
        e.preventDefault();
        setPalette(true);
      } else if (k === 'n') {
        e.preventDefault();
        document
          .querySelector<HTMLElement>('.composer textarea, .composer .composer-name')
          ?.focus();
      } else if (k === 'c') setCheckin(s.view === 'loved' ? 'loved' : 'home');
      else if (k === 'g') setView('home');
      else if (k >= '1' && k <= '7') {
        const section = SECTIONS[Number(k) - 1];
        if (section) setView(section.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startReplay, setView, setPalette]);

  const onPosted = useCallback(
    (p: Post, warning?: string) => {
      const s = sectionById(p.section);
      if (warning) say(warning, { tone: 'error', duration: 5000 });
      else
        say(`Saved in ${s.name}. ♥`, {
          action: { label: 'Move', run: () => setKeep({ post: p }) },
        });
    },
    [say],
  );

  const undoableRemove = useCallback(
    async (id: string) => {
      try {
        const undo = await remove(id);
        const undoOrSay = () =>
          undo?.().catch(() =>
            say('Couldn’t undo just now. Check your connection, then try again.', {
              tone: 'error',
            }),
          );
        if (undo) say('Deleted.', { action: { label: 'Undo', run: () => void undoOrSay() } });
      } catch (e) {
        say(e instanceof Error ? e.message : 'Couldn’t delete just now. Nothing changed.', {
          tone: 'error',
        });
      }
    },
    [remove, say],
  );

  const actions: PaletteAction[] = useMemo(
    () => [
      {
        id: 'home',
        label: 'Home',
        icon: <IconHome size={15} />,
        keys: 'G',
        run: () => setView('home'),
      },
      ...SECTIONS.map((s, i) => ({
        id: s.id,
        label: s.name,
        icon: <SectionIcon id={s.id} size={15} style={{ color: s.color }} />,
        keys: String(i + 1),
        run: () => setView(s.id),
      })),
      {
        id: 'relive',
        label: 'Remind me (slideshow)',
        icon: <IconPlay size={15} />,
        keys: 'Space',
        run: () => startReplay({}),
      },
      {
        id: 'checkin',
        label: 'How are you feeling? — check in',
        icon: <IconHome size={15} />,
        keys: 'C',
        run: () => setCheckin('home'),
      },
      {
        id: 'export',
        label: 'Export everything (.zip)',
        icon: <IconDownload size={15} />,
        run: () => downloadExport(posts),
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: <IconSliders size={15} />,
        run: () => setShowSettings(true),
      },
      {
        id: 'help',
        label: 'Need to talk to someone?',
        icon: <IconLifebuoy size={15} />,
        run: () => setHelp(true),
      },
    ],
    [setView, startReplay, posts, setShowSettings, setHelp],
  );

  const openPost = useCallback((id: string, list: string[]) => setViewer({ id, list }), []);
  const onRelive = useCallback((o: ReplayRequest) => startReplay(o), [startReplay]);

  if (booted === 'boot') return null;
  if (locked && settings.lockHash) return <LockScreen onUnlock={() => setLocked(false)} />;
  if (loadError)
    return (
      <div className="boot-error">
        <div>
          <h1 className="display">We couldn’t open your evidence.</h1>
          <p>{loadError}</p>
          <p className="boot-error-sub">
            Your saved posts are usually still safe — this is about reading them right now. Try
            reopening, or a different browser. If you have a backup .zip, you can restore it once it
            opens.
          </p>
          <button className="btn btn-accent btn-lg" onClick={() => window.location.reload()}>
            Try again
          </button>
        </div>
      </div>
    );
  if (booted === 'onboard')
    return (
      <Onboarding
        onDone={(withSamples) => {
          setBooted('app');
          if (withSamples) addSamples();
        }}
      />
    );

  return (
    <>
      <div className="app">
        <Sidebar
          view={view}
          posts={posts}
          open={menu}
          onView={setView}
          onRelive={() => startReplay(view === 'home' ? {} : { section: view })}
          onSearch={() => setPalette(true)}
          onSettings={() => setShowSettings(true)}
          onHelp={() => setHelp(true)}
        />
        {menu && <div className="menu-scrim" onClick={() => setMenu(false)} />}
        <Main
          view={view}
          filters={filters}
          setFilters={setFiltersAndSeed}
          seed={seed}
          onView={setView}
          onOpen={openPost}
          onRelive={onRelive}
          onCheckIn={() => setCheckin(view === 'loved' ? 'loved' : 'home')}
          onPosted={onPosted}
          onError={(msg) => say(msg, { tone: 'error' })}
          onMenu={() => setMenu(true)}
          onSearch={() => setPalette(true)}
        />
        <RightRail
          posts={posts}
          filters={filters}
          setFilters={setFiltersAndSeed}
          onOpen={(id) => openPost(id, [id])}
          onHelp={() => setHelp(true)}
        />
      </div>

      {viewer && (
        <PostView
          id={viewer.id}
          list={viewer.list}
          onNavigate={(id) => setViewer((v) => (v ? { ...v, id } : v))}
          onClose={() => setViewer(null)}
          onRelive={(id) => {
            const p = posts.find((x) => x.id === id);
            startReplay({ startWith: id, section: p?.section === 'ideas' ? 'ideas' : undefined });
          }}
          onRemove={undoableRemove}
          onMove={(p) => setKeep({ post: p, title: 'Move to…' })}
        />
      )}
      {palette && (
        <Palette onClose={() => setPalette(false)} actions={actions} onOpenItem={openPost} />
      )}
      {showSettings && (
        <Settings
          onClose={() => setShowSettings(false)}
          onHelp={() => setHelp(true)}
          onAddSamples={addSamples}
          onToast={(t) => say(t)}
        />
      )}
      {checkin && (
        <CheckIn
          moods={checkin === 'loved' ? US_MOODS : MOODS}
          title={checkin === 'loved' ? 'What’s going on, love?' : 'How are you, really?'}
          sub="Whatever it is, it’s okay to feel it."
          onPick={(m) =>
            startReplay(checkin === 'loved' ? { section: 'loved', mood: m } : { mood: m })
          }
          onClose={() => setCheckin(null)}
          onHelp={() => setHelp(true)}
        />
      )}
      {replay && (
        <Replay
          key={replay.key}
          items={replay.items}
          mood={replay.mood}
          section={replay.section}
          onExit={() => setReplay(null)}
          onAgain={replay.again}
          onHelp={() => setHelp(true)}
        />
      )}
      {keep && <KeepSheet post={keep.post} title={keep.title} onClose={() => setKeep(null)} />}
      {help && <Help onClose={() => setHelp(false)} />}
      <DropOverlay visible={dragging} />
      {toast && <Toast data={toast} />}
    </>
  );
}
