import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { DEVICE_ONLY } from '@/lib/device-only';
import { isInNativeApp } from '@/features/native-bridge/bridge';
import { useEvidence, type View } from '../lib/context';
import { MOD } from '../lib/format';
import { COLOURS, type Space } from '../lib/memory';
import { useSettings } from '../lib/settings';
import { Dot, Icon, Mark, tint, type IconName } from './Icons';

const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '♥';

function NavItem({
  v,
  icon,
  label,
  className = '',
  children,
}: {
  v: View;
  icon: IconName;
  label: string;
  className?: string;
  children?: ReactNode;
}) {
  const { view, go } = useEvidence();
  return (
    <button
      type="button"
      className={className}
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
  const { saveSpace } = useEvidence();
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
            aria-pressed={s.c === c}
            onClick={() => saveSpace(s.id, { c })}
          />
        ))}
      </div>
    </div>
  );
}

/** Shared by the sidebar and the phone's spaces sheet. */
function Spaces() {
  const { spaces, view, go, newSpace } = useEvidence();
  return (
    <>
      {spaces.map((s) => (
        <div className="sitem" key={s.id}>
          <button
            type="button"
            data-space-drop={s.id}
            aria-current={view === `space:${s.id}` ? 'page' : undefined}
            onClick={() => go(`space:${s.id}`)}
          >
            <Dot c={s.c} />
            <span className="sname">{s.name}</span>
          </button>
          <SpaceMenuButton s={s} className="sdots">
            <Icon name="more" />
          </SpaceMenuButton>
        </div>
      ))}
      <button type="button" style={{ color: 'var(--ink-3)' }} onClick={newSpace}>
        <Icon name="plus" />
        <span>New space</span>
      </button>
    </>
  );
}

const Brand = () => {
  const { go } = useEvidence();
  return (
    <button
      className="brand"
      type="button"
      aria-label="The Evidence, go to Home"
      onClick={() => go('home')}
    >
      <Mark />
      The Evidence
    </button>
  );
};

export function Sidebar({ signOut }: { signOut: () => Promise<void> }) {
  const { name } = useSettings();
  const { talk } = useEvidence();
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
  return (
    <aside className="side" aria-label="Sidebar">
      <Brand />
      <nav className="nav" aria-label="Main">
        <NavItem v="post" icon="plus" label="Post" className="postnav" />
        <NavItem v="home" icon="home" label="Home" />
        <NavItem v="moments" icon="moments" label="Moments" />
        <NavItem v="search" icon="search" label="Search">
          <kbd>{MOD === '⌘' ? '⌘K' : 'Ctrl K'}</kbd>
        </NavItem>
        <NavItem v="fav" icon="heart" label="Favourites" />
        <div className="label">Spaces</div>
        <Spaces />
      </nav>
      <div className="spacer" />
      <nav className="nav nav2" aria-label="You">
        <NavItem v="journey" icon="journey" label="Your journey" />
        <NavItem v="settings" icon="settings" label="Settings" />
      </nav>
      <div
        ref={me}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setMenu(false);
        }}
      >
        <button
          className="me"
          type="button"
          aria-haspopup="menu"
          aria-expanded={menu}
          onClick={() => setMenu(!menu)}
        >
          <span className="avatar">{initial(name)}</span>
          <span className="sname" style={{ flex: 1 }}>
            {name || 'You'}
            <small>Only you can see this</small>
          </span>
          <Icon name="more" />
        </button>
        {menu && (
          <div className="menu" role="menu">
            <button
              role="menuitem"
              type="button"
              onClick={() => {
                setMenu(false);
                talk();
              }}
            >
              <Icon name="help" />
              Need to talk to someone?
            </button>
            {!DEVICE_ONLY && (
              <button role="menuitem" type="button" onClick={() => void signOut()}>
                <Icon name="out" />
                Sign out
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}

/* ---------- Phone: a header, a sheet with every space, and the tab bar ---------- */
export function PhoneHeader({ openPlaces }: { openPlaces: () => void }) {
  const { name } = useSettings();
  const { go } = useEvidence();
  return (
    <div className="mtop">
      <Brand />
      <div>
        <button className="tool" type="button" aria-haspopup="dialog" onClick={openPlaces}>
          <Icon name="folder" />
          Spaces
        </button>
        <button
          className="avatar"
          type="button"
          aria-label="Settings"
          onClick={() => go('settings')}
        >
          {initial(name)}
        </button>
      </div>
    </div>
  );
}

export function Tabs() {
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
      {tab('search', 'search', 'Search')}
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
              <NavItem v="journey" icon="journey" label="Your journey" />
            </>
          )}
          <NavItem v="fav" icon="heart" label="Favourites" />
          <Spaces />
        </nav>
      </div>
    </>
  );
}
