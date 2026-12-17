import { useCallback, useMemo, useState } from 'react';
import { applyFilters, HOME_SECTIONS, isFiltered, type Filters, type View } from '../lib/filters';
import { greeting } from '../lib/format';
import { SECTIONS, sectionById } from '../lib/sections';
import { useSettings } from '../lib/settings';
import { useStore } from '../lib/store';
import type { Post, SectionId } from '../lib/types';
import { Composer } from './Composer';
import { IconMenu, IconPlay, IconSearch, SectionIcon } from './Icons';
import { PersonCard, PostCard, WallCard, type CardActions } from './PostCard';

interface Props {
  view: View;
  filters: Filters;
  setFilters: (f: Filters) => void;
  seed: number;
  onView: (v: View) => void;
  onOpen: (id: string, list: string[]) => void;
  onRelive: (opts: { startWith?: string | undefined; section?: SectionId | undefined }) => void;
  onCheckIn: () => void;
  onPosted: (p: Post, warning?: string) => void;
  onError?: (msg: string) => void;
  onMenu: () => void;
  onSearch: () => void;
}

export function Main(p: Props) {
  const { posts, update } = useStore();
  const settings = useSettings();
  const [hello] = useState(greeting);
  const { onOpen, onRelive, onView, setFilters, filters } = p;

  const list = useMemo(
    () => applyFilters(posts, p.view, p.filters, p.seed),
    [posts, p.view, p.filters, p.seed],
  );
  const ids = useMemo(() => list.map((x) => x.id), [list]);

  const actions: CardActions = useMemo(
    () => ({
      onOpen: (id) => onOpen(id, ids),
      onFavorite: (id, v) => update(id, { favorite: v }),
      onRest: (id, v) => update(id, { resting: v }),
      onRelive: (id) => {
        const post = posts.find((x) => x.id === id);
        onRelive({ startWith: id, section: post?.section === 'ideas' ? 'ideas' : undefined });
      },
      onSection: (s) => onView(s),
      onFlair: (s, f) => {
        onView(s);
        setFilters({ ...filters, flair: f });
      },
    }),
    [onOpen, ids, update, posts, onRelive, onView, setFilters, filters],
  );
  const relive = useCallback(
    () => (p.view === 'home' ? p.onRelive({}) : p.onRelive({ section: p.view })),
    [p],
  );

  const section = p.view === 'home' ? null : sectionById(p.view);
  const homeTotal = posts.filter((x) => HOME_SECTIONS.includes(x.section) && !x.resting).length;
  const sectionTotal = section
    ? posts.filter((x) => x.section === section.id && !x.resting).length
    : 0;
  const filtered = isFiltered(p.filters);

  return (
    <main
      className="main"
      style={
        section ? { ['--sc' as string]: section.color, ['--si' as string]: section.ink } : undefined
      }
    >
      <div className="main-inner">
        {/* Phones and tablets: the sidebar is hidden, so name the app and keep search in reach. */}
        <div className="topbar">
          <button className="menu-btn" onClick={p.onMenu} aria-label="Open menu">
            <IconMenu size={20} />
          </button>
          <span className="topbar-brand display">
            <span className="brand-mark" aria-hidden="true">
              ♥
            </span>
            The <em>Evidence</em>
          </span>
          <button className="menu-btn topbar-search" onClick={p.onSearch} aria-label="Search">
            <IconSearch size={20} />
          </button>
        </div>

        {section ? (
          <header className="page-head" key={section.id}>
            <span className="space-badge">
              <SectionIcon id={section.id} size={22} />
            </span>
            <p className="page-voice">
              For when the mean voice says {section.voice} — a thought, not a fact.
            </p>
            <h1 className="display">{section.name}</h1>
            <p className="page-sub">{section.tagline}</p>
            <div className="page-actions">
              {sectionTotal > 0 && (
                <button
                  className="btn btn-space"
                  onClick={section.id === 'loved' ? p.onCheckIn : relive}
                >
                  <IconPlay size={15} /> {section.relive}
                </button>
              )}
              <span className="page-count">{sectionTotal} saved</span>
            </div>
            <div className="flair-row" role="tablist">
              <button
                className={`flair-tab${!p.filters.flair ? ' on' : ''}`}
                onClick={() => p.setFilters({ ...p.filters, flair: null })}
              >
                All
              </button>
              {section.flairs.map((f) => (
                <button
                  key={f.id}
                  className={`flair-tab${p.filters.flair === f.id ? ' on' : ''}`}
                  onClick={() =>
                    p.setFilters({ ...p.filters, flair: p.filters.flair === f.id ? null : f.id })
                  }
                >
                  <span className="dot" aria-hidden="true" />
                  {f.label}
                </button>
              ))}
            </div>
          </header>
        ) : (
          <header className="page-head home">
            <h1 className="display hello">
              {hello.replace('.', '')}
              {settings.name ? (
                <>
                  , <span className="name-ink">{settings.name}</span>.
                </>
              ) : (
                '.'
              )}
            </h1>
            <p className="page-sub">
              {homeTotal === 0
                ? 'This is where you keep the proof. Start with one good thing — however small.'
                : homeTotal === 1
                  ? 'One piece of proof that you’re doing better than you think.'
                  : `${homeTotal} pieces of proof that you’re doing better than you think.`}
            </p>
            {homeTotal > 0 && (
              <div className="page-actions">
                <button className="btn btn-accent btn-lg" onClick={relive}>
                  <IconPlay size={17} /> Remind me who I am
                </button>
                <button className="link-btn" onClick={p.onCheckIn}>
                  How are you feeling?
                </button>
              </div>
            )}
          </header>
        )}

        <Composer section={section?.id ?? null} onPosted={p.onPosted} onError={p.onError} />

        {filtered && (
          <div className="filter-note">
            Showing {list.length} {list.length === 1 ? 'result' : 'results'}
            <button
              className="link"
              onClick={() =>
                p.setFilters({
                  ...p.filters,
                  q: '',
                  kind: 'all',
                  from: '',
                  to: '',
                  favOnly: false,
                  sort: 'new',
                  flair: null,
                  showResting: false,
                })
              }
            >
              Clear filters
            </button>
          </div>
        )}

        {list.length === 0 ? (
          <div className="empty">
            {filtered ? (
              <p className="display">Nothing matches — and that’s okay.</p>
            ) : section ? (
              <>
                <span className="space-badge big">
                  <SectionIcon id={section.id} size={28} />
                </span>
                <p className="display">{section.empty}</p>
              </>
            ) : (
              <div className="home-empty">
                <p className="display">Seven places to keep the proof:</p>
                <div className="space-cards">
                  {SECTIONS.map((s) => (
                    <button
                      key={s.id}
                      className="space-card"
                      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
                      onClick={() => p.onView(s.id)}
                    >
                      <span className="space-badge">
                        <SectionIcon id={s.id} size={20} />
                      </span>
                      <strong>{s.name}</strong>
                      <small>{s.tagline}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : section?.layout === 'wall' ? (
          <div className="wall">
            {list.map((x) => (
              <WallCard key={x.id} post={x} a={actions} />
            ))}
          </div>
        ) : section?.layout === 'people' ? (
          <div className="people-grid">
            {list.map((x) => (
              <PersonCard key={x.id} post={x} a={actions} />
            ))}
          </div>
        ) : (
          <div className="feed">
            {list.map((x) => (
              <PostCard
                key={x.id}
                post={x}
                name={settings.name}
                heart={settings.heart}
                showSection={p.view === 'home' || !!p.filters.q}
                a={actions}
              />
            ))}
          </div>
        )}
        <div className="main-foot">Private to your account. Only you can see it.</div>
      </div>
    </main>
  );
}
