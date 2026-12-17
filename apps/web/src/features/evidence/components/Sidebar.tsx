import { MOD } from '../lib/format';
import type { View } from '../lib/filters';
import { GROUPS, SECTIONS } from '../lib/sections';
import { useSettings } from '../lib/settings';
import type { Post } from '../lib/types';
import { Avatar } from './Avatar';
import { IconHome, IconLifebuoy, IconPlay, IconSearch, IconSliders, SectionIcon } from './Icons';

interface Props {
  view: View;
  posts: Post[];
  open: boolean;
  onView: (v: View) => void;
  onRelive: () => void;
  onSearch: () => void;
  onSettings: () => void;
  onHelp: () => void;
}

export function Sidebar(p: Props) {
  const settings = useSettings();
  const count = (id: string) => p.posts.filter((x) => x.section === id && !x.resting).length;

  return (
    <nav className={`sidebar${p.open ? ' open' : ''}`} aria-label="Spaces">
      <div className="brand">
        <span className="brand-mark" aria-hidden="true">
          ♥
        </span>
        <span className="display">
          The <em>Evidence</em>
        </span>
      </div>

      <button
        className={`nav-item${p.view === 'home' ? ' on' : ''}`}
        onClick={() => p.onView('home')}
      >
        <IconHome size={18} />
        <span>Home</span>
      </button>
      <button className="nav-item nav-relive" onClick={p.onRelive}>
        <IconPlay size={16} />
        <span>Remind me</span>
        <kbd>space</kbd>
      </button>

      {GROUPS.map((g) => (
        <div key={g.id} className="nav-group">
          <p className="nav-label">{g.label}</p>
          {SECTIONS.filter((s) => s.group === g.id).map((s) => {
            const n = count(s.id);
            return (
              <button
                key={s.id}
                className={`nav-item space${p.view === s.id ? ' on' : ''}`}
                style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
                onClick={() => p.onView(s.id)}
                title={s.tagline}
              >
                <span className="nav-icon">
                  <SectionIcon id={s.id} size={13} />
                </span>
                <span>{s.name}</span>
                {n > 0 && <span className="nav-count">{n}</span>}
              </button>
            );
          })}
        </div>
      ))}

      <div className="nav-spacer" />
      <button className="nav-item small" onClick={p.onSearch}>
        <IconSearch size={17} />
        <span>Search</span>
        <kbd>{MOD} K</kbd>
      </button>
      <button className="nav-item small" onClick={p.onSettings}>
        <IconSliders size={17} />
        <span>Settings</span>
      </button>
      <button className="nav-item small" onClick={p.onHelp}>
        <IconLifebuoy size={17} />
        <span>Need to talk?</span>
      </button>
      <div className="nav-me">
        <Avatar name={settings.name} color={settings.heart} size={34} />
        <div>
          <strong>{settings.name || 'You'}</strong>
          <small>Private to you</small>
        </div>
      </div>
    </nav>
  );
}
