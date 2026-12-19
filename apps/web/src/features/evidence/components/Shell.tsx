import { useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DEVICE_ONLY } from '@/lib/device-only';
import { isInNativeApp } from '@/features/native-bridge/bridge';
import { useEvidence, type View } from '../lib/context';
import { MOD } from '../lib/format';
import { COLOURS, type Space } from '../lib/memory';
import { saveSetting } from '../lib/account';
import { getSettings, openSettings, setSettings, useSettings } from '../lib/settings';
import { Dot, Icon, Mark, tint, type IconName } from './Icons';

function NavItem({
  v,
  icon,
  label,
  className = '',
  title,
  children,
}: {
  v: View;
  icon: IconName;
  label: string;
  className?: string;
  title?: string | undefined;
  children?: ReactNode;
}) {
  const { view, go } = useEvidence();
  return (
    <button
      type="button"
      className={className}
      title={title}
      aria-current={view === v ? 'page' : undefined}
      onClick={() => go(v)}
    >
      <Icon name={icon} />
      <span>{label}</span>
      {children}
    </button>
  );
}

/* ---------- A space's name and colour ---------- */
export function SpaceMenuButton({
  s,
  className,
  children,
}: {
  s: Space;
  className: string;
  children: ReactNode;
}) {
  const [at, setAt] = useState<DOMRect | null>(null);
  return (
    <>
      <button
        type="button"
        className={className}
        data-space-menu={s.id}
        aria-label={`Rename or recolour ${s.name}`}
        aria-haspopup="dialog"
        aria-expanded={!!at}
        onClick={(e) => setAt(at ? null : e.currentTarget.getBoundingClientRect())}
      >
        {children}
      </button>
      {at && createPortal(<SpaceMenu s={s} at={at} close={() => setAt(null)} />, document.body)}
    </>
  );
}

function SpaceMenu({ s, at, close }: { s: Space; at: DOMRect; close: () => void }) {
  const { saveSpace, removeSpace, mems, spaces } = useEvidence();
  const [asking, setAsking] = useState(false);
  const holds = mems.some((m) => m.space === s.id);
  const last = spaces.length === 1;
  const pinned = useSettings().pinnedSpaces.includes(s.id);
  const remove = () => {
    close();
    removeSpace(s.id);
  };
  const box = useRef<HTMLDivElement>(null);
  const name = useRef<HTMLInputElement>(null);
  const done = useRef(close);
  useEffect(() => {
    done.current = () => {
      const v = name.current?.value.replace(/\s+/g, ' ').trim();
      if (v && v !== s.name) saveSpace(s.id, { name: v });
      close();
    };
  });
  useEffect(() => {
    name.current?.focus();
    name.current?.select();
    const away = (e: PointerEvent) => {
      const t = e.target;
      if (!(t instanceof Element) || box.current?.contains(t)) return;
      if (!t.closest('[data-space-menu]')) done.current();
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);
  const wide = innerWidth > 900;
  const left = Math.max(8, wide ? Math.min(at.right + 8, innerWidth - 260) : innerWidth - 260);
  return (
    <div
      ref={box}
      className="smenu"
      role="dialog"
      aria-label={`Edit ${s.name}`}
      style={{ left, top: Math.max(8, Math.min(at.top - 8, innerHeight - 220)) }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' && e.key !== 'Enter') return;
        if (e.key === 'Enter' && e.target !== name.current) return;
        e.preventDefault();
        e.stopPropagation();
        if (e.key === 'Enter') done.current();
        else close();
      }}
    >
      <label className="mlabel" htmlFor={`name-${s.id}`}>
        Name
      </label>
      <input
        ref={name}
        id={`name-${s.id}`}
        className="minput"
        defaultValue={s.name}
        maxLength={24}
        autoComplete="off"
      />
      <div className="mlabel">Colour</div>
      <div className="swatches" role="group" aria-label="Colour">
        {COLOURS.map(([c, label]) => (
          <button
            key={c}
            className="sw"
            type="button"
            style={tint(c)}
            aria-label={label}
            aria-pressed={s.color === c}
            onClick={() => saveSpace(s.id, { color: c })}
          />
        ))}
      </div>
      <hr className="mrule" />
      <button
        className="mdelete mpin"
        type="button"
        onClick={() => {
          // shortcut: pins are kept on this device only; move them onto the space if they should sync.
          const pins = getSettings().pinnedSpaces;
          setSettings({
            pinnedSpaces: pins.includes(s.id) ? pins.filter((x) => x !== s.id) : [...pins, s.id],
          });
          close();
        }}
      >
        <Icon name="pin" />
        {pinned ? 'Unpin' : 'Pin to top'}
      </button>
      {asking ? (
        <div className="mconfirm" role="alert">
          <p>Delete “{s.name}”? Its memories stay. They just won’t be in a space.</p>
          <div>
            <button className="btn ghost" type="button" onClick={() => setAsking(false)}>
              Keep it
            </button>
            <button className="btn danger" type="button" onClick={remove}>
              Delete
            </button>
          </div>
        </div>
      ) : (
        <button
          className="mdelete"
          type="button"
          disabled={last}
          title={last ? 'Keep at least one space.' : undefined}
          onClick={() => (holds ? setAsking(true) : remove())}
        >
          <Icon name="trash" />
          Delete space
        </button>
      )}
    </div>
  );
}

/** Shared by the sidebar and the phone's spaces sheet. Folded, only the space she is on shows. */
function Spaces({ folded = false, add = true }: { folded?: boolean; add?: boolean }) {
  const { spaces, view, go, newSpace, moveSpace } = useEvidence();
  // Pinned spaces stay where they are: they can't be dragged, and nothing drops among them.
  const { pinnedSpaces: pins } = useSettings();
  const [drag, setDrag] = useState<string | null>(null);
  const [mark, setMark] = useState<{ id: string; after: boolean } | null>(null);
  const shown = folded ? spaces.filter((s) => view === `space:${s.id}`) : spaces;
  const isSpace = (e: DragEvent) => e.dataTransfer.types.includes('text/x-space');
  const refocus = (id: string) =>
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`.side [data-space-drop="${id}"]`)?.focus(),
    );
  return (
    <>
      {shown.map((s, i) => (
        <div
          className={`sitem${pins.includes(s.id) ? ' pinned' : ''}${drag === s.id ? ' lifted' : ''}${mark?.id === s.id ? (mark.after ? ' dropafter' : ' dropbefore') : ''}`}
          key={s.id}
          style={tint(s.color)}
          onDragOver={(e) => {
            if (!isSpace(e) || pins.includes(s.id)) return;
            e.preventDefault();
            const r = e.currentTarget.getBoundingClientRect();
            setMark({ id: s.id, after: e.clientY > r.top + r.height / 2 });
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMark(null);
          }}
          onDrop={(e) => {
            const id = e.dataTransfer.getData('text/x-space');
            if (!id || !mark) return;
            e.preventDefault();
            moveSpace(id, mark.after ? (spaces[i + 1]?.id ?? null) : s.id);
            setMark(null);
          }}
        >
          <button
            type="button"
            draggable={!folded && !pins.includes(s.id)}
            data-space-drop={s.id}
            aria-current={view === `space:${s.id}` ? 'page' : undefined}
            aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
            onClick={() => go(`space:${s.id}`)}
            onDragStart={(e) => {
              e.dataTransfer.setData('text/x-space', s.id);
              e.dataTransfer.effectAllowed = 'move';
              setDrag(s.id);
            }}
            onDragEnd={() => {
              setDrag(null);
              setMark(null);
            }}
            // Right-click opens the same menu as the ⋯, as it would in any Mac sidebar.
            onContextMenu={(e) => {
              e.preventDefault();
              e.currentTarget.parentElement
                ?.querySelector<HTMLElement>('[data-space-menu]')
                ?.click();
            }}
            // The full name, only when it doesn't fit.
            onPointerEnter={(e) => {
              const n = e.currentTarget.querySelector('.sname');
              e.currentTarget.title = n && n.scrollWidth > n.clientWidth ? s.name : '';
            }}
            onKeyDown={(e) => {
              if (!e.altKey || folded || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
              e.preventDefault();
              const up = e.key === 'ArrowUp';
              const before = up ? spaces[i - 1]?.id : (spaces[i + 2]?.id ?? null);
              if (pins.includes(s.id) || (up && pins.includes(before ?? ''))) return;
              if (before === undefined || (!up && i === spaces.length - 1)) return;
              moveSpace(s.id, before);
              refocus(s.id);
            }}
          >
            <Dot c={s.color} />
            <span className="sname">{s.name}</span>
            {pins.includes(s.id) && <Icon name="pin" />}
          </button>
          <SpaceMenuButton s={s} className="sdots">
            <Icon name="more" />
          </SpaceMenuButton>
        </div>
      ))}
      {!folded && add && (
        <button type="button" className="newspace" onClick={newSpace}>
          <Icon name="plus" />
          <span>New space</span>
        </button>
      )}
    </>
  );
}

/** On the phone, tapping Myraa while already on Home reloads it, like a native app's refresh. */
const Brand = ({ reload = false }: { reload?: boolean }) => {
  const { go, view } = useEvidence();
  return (
    <button
      className="brand"
      type="button"
      aria-label="Myraa, go to Home"
      onClick={() => (reload && view === 'home' ? location.reload() : go('home'))}
    >
      <Mark />
      Myraa
    </button>
  );
};

export const THEMES = [
  ['light', 'Day'],
  ['dark', 'Night'],
  ['system', 'Auto'],
] as const;

export function Sidebar({ signOut }: { signOut: () => Promise<void> }) {
  const { name, spacesFolded, appearance, sideHidden: thin } = useSettings();
  const { view, newSpace, say } = useEvidence();
  const [menu, setMenu] = useState(false);
  const me = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    me.current?.querySelector<HTMLElement>('.menu button')?.focus();
    const away = (e: PointerEvent) => {
      if (e.target instanceof Node && !me.current?.contains(e.target)) setMenu(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [menu]);
  const pick = (run: () => void) => () => {
    setMenu(false);
    run();
  };
  return (
    <aside className="side" aria-label="Sidebar">
      <div className="stop">
        <Brand />
        <button
          className="sidetoggle"
          type="button"
          aria-label={thin ? 'Open the sidebar' : 'Make the sidebar thin'}
          aria-expanded={!thin}
          title={`${thin ? 'Open the sidebar' : 'Make the sidebar thin'} · ${MOD} \\`}
          onClick={() => setSettings({ sideHidden: !thin })}
        >
          <Icon name="menu" />
        </button>
        <nav className="nav" aria-label="Main">
          <NavItem v="post" icon="plus" label="Post" className="postnav" title="Post · N" />
          <NavItem v="home" icon="home" label="Home" title={thin ? 'Home' : undefined} />
          <NavItem
            v="fav"
            icon="heart"
            label="Favourites"
            title={thin ? 'Favourites' : undefined}
          />
          <NavItem v="search" icon="search" label="Search" title={thin ? 'Search' : undefined}>
            <kbd>{MOD === '⌘' ? '⌘K' : 'Ctrl K'}</kbd>
          </NavItem>
          <NavItem
            v="moments"
            icon="moments"
            label="Moments"
            title={thin ? 'Moments' : undefined}
          />
          <NavItem
            v="journey"
            icon="journey"
            label="Your story"
            title={thin ? 'Your story' : undefined}
          />
        </nav>
      </div>
      <nav className="nav spaces" aria-label="Spaces">
        <div className="sidehead">
          <button
            type="button"
            className="label"
            aria-expanded={thin ? false : !spacesFolded}
            title={thin ? 'Spaces' : undefined}
            onClick={() =>
              setSettings(
                thin ? { sideHidden: false, spacesFolded: false } : { spacesFolded: !spacesFolded },
              )
            }
          >
            <Icon name="folder" />
            <span>Spaces</span>
            <Icon name="chev" />
          </button>
          <button
            type="button"
            className="sadd"
            aria-label="New space"
            title="New space"
            onClick={newSpace}
          >
            <Icon name="plus" />
          </button>
        </div>
        <Spaces folded={spacesFolded} add={false} />
      </nav>
      <div className="spacer" />
      <div className="sbottom">
        <div
          ref={me}
          className="mewrap"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setMenu(false);
          }}
        >
          <button
            className={`me${view === 'settings' ? ' here' : ''}`}
            type="button"
            aria-haspopup="menu"
            aria-expanded={menu}
            aria-label={thin ? `${name || 'You'}: appearance and settings` : undefined}
            onClick={() => setMenu(!menu)}
          >
            <span className="avatar">
              <Icon name="person" />
            </span>
            <span className="sname" style={{ flex: 1 }}>
              {name || 'You'}
            </span>
            <Icon name="up" />
          </button>
          {menu && (
            <div className="menu" role="menu" aria-label="You">
              <div className="mrow" role="group" aria-label="Appearance">
                <span>Appearance</span>
                <div className="seg">
                  {THEMES.map(([k, label]) => (
                    <button
                      key={k}
                      role="menuitemradio"
                      type="button"
                      aria-checked={appearance === k}
                      onClick={() =>
                        void saveSetting({ appearance: k }).then((ok) => {
                          if (!ok)
                            say(
                              'Changed here, but couldn’t save it to your account.',
                              null,
                              'warn',
                            );
                        })
                      }
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <button role="menuitem" type="button" onClick={pick(() => openSettings('profile'))}>
                <Icon name="person" />
                Profile
              </button>
              <button
                role="menuitem"
                type="button"
                aria-current={view === 'settings' ? 'page' : undefined}
                onClick={pick(() => openSettings())}
              >
                <Icon name="settings" />
                Settings
              </button>
              {!DEVICE_ONLY && (
                <>
                  <hr />
                  <button role="menuitem" type="button" onClick={() => void signOut()}>
                    <Icon name="out" />
                    Sign out
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

/* ---------- Phone: a header, a sheet with every space, and the tab bar ---------- */
export function PhoneHeader() {
  const { go, view } = useEvidence();
  // Where a second tap on the Settings button goes back to.
  const before = useRef<View>('home');
  useEffect(() => {
    if (view !== 'settings') before.current = view;
  }, [view]);
  return (
    <div className="mtop">
      <Brand reload />
      <div>
        <button
          className="tool"
          type="button"
          aria-current={view === 'search' ? 'page' : undefined}
          onClick={() => go('search')}
        >
          <Icon name="search" />
          Search
        </button>
        <button
          className="tool"
          type="button"
          aria-label={view === 'settings' ? 'Close settings' : 'You and settings'}
          aria-pressed={view === 'settings'}
          onClick={() => go(view === 'settings' ? before.current : 'settings')}
        >
          <Icon name="person" />
          You
        </button>
      </div>
    </div>
  );
}

export function Tabs({ openPlaces }: { openPlaces: () => void }) {
  const { view, go } = useEvidence();
  const tab = (v: View, icon: IconName, label: string) => (
    <button type="button" aria-current={view === v ? 'page' : undefined} onClick={() => go(v)}>
      <Icon name={icon} />
      {label}
    </button>
  );
  return (
    <nav className="tabs" aria-label="Main">
      {tab('home', 'home', 'Home')}
      <button
        type="button"
        aria-haspopup="dialog"
        aria-current={view.startsWith('space:') ? 'page' : undefined}
        onClick={openPlaces}
      >
        <Icon name="folder" />
        Spaces
      </button>
      <button
        className="keep"
        type="button"
        aria-current={view === 'post' ? 'page' : undefined}
        onClick={() => go('post')}
      >
        <span className="k">
          <Icon name="plus" />
        </span>
        Post
      </button>
      {tab('moments', 'moments', 'Moments')}
      {tab('journey', 'journey', 'Journey')}
    </nav>
  );
}

export function PlacesSheet({ close }: { close: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const from = document.activeElement;
    ref.current?.querySelector<HTMLElement>('.act')?.focus({ preventScroll: true });
    return () => {
      requestAnimationFrame(() => {
        if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
      });
    };
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      // Esc in the colour menu closes only that menu.
      if (e.key === 'Escape' && !e.defaultPrevented) close();
    };
    document.addEventListener('keydown', key);
    return () => document.removeEventListener('keydown', key);
  }, [close]);
  return (
    <>
      <div className="scrim" onClick={close} />
      <div ref={ref} className="sheet" role="dialog" aria-modal="true" aria-label="Your spaces">
        <div className="sheethead">
          <h2>Your spaces</h2>
          <button className="act" type="button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <nav className="nav" aria-label="Spaces">
          {/* The phone app's own tab bar has no room for these two. */}
          {isInNativeApp() && (
            <>
              <NavItem v="moments" icon="moments" label="Moments" />
              <NavItem v="journey" icon="journey" label="Your story" />
            </>
          )}
          <NavItem v="fav" icon="heart" label="Favourites" />
          <NavItem v="chapters" icon="chapter" label="Chapters" />
          <Spaces />
        </nav>
      </div>
    </>
  );
}
