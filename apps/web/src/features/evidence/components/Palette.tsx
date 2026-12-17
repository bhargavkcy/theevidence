import { useMemo, useState, type ReactNode } from 'react';
import { searchText } from '../lib/filters';
import { formatDate } from '../lib/format';
import { sectionById } from '../lib/sections';
import { useStore } from '../lib/store';
import type { Post } from '../lib/types';
import { SectionIcon } from './Icons';
import { Thumb } from './Media';
import { Sheet } from './Sheet';

export interface PaletteAction {
  id: string;
  label: string;
  icon: ReactNode;
  keys?: string;
  run: () => void;
}

function Mini({ p }: { p: Post }) {
  const s = sectionById(p.section);
  return (
    <span className="pal-mini" style={{ ['--sc' as string]: s.color }}>
      {p.images[0] ? (
        <Thumb im={p.images[0]} className="pal-thumb" />
      ) : (
        <SectionIcon id={p.section} size={14} />
      )}
    </span>
  );
}

export function Palette({
  onClose,
  onOpenItem,
  actions,
}: {
  onClose: () => void;
  onOpenItem: (id: string, list: string[]) => void;
  actions: PaletteAction[];
}) {
  const { posts } = useStore();
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    const acts = actions.filter((a) => !s || a.label.toLowerCase().includes(s));
    const ev = s ? posts.filter((p) => searchText(p).includes(s)).slice(0, 8) : [];
    return { acts, ev };
  }, [q, posts, actions]);

  const evIds = results.ev.map((e) => e.id);
  const flat: (() => void)[] = [
    ...results.ev.map((e) => () => onOpenItem(e.id, evIds)),
    ...results.acts.map((a) => a.run),
  ];
  const run = (i: number) => {
    const f = flat[i];
    if (!f) return;
    onClose();
    f();
  };

  return (
    <Sheet label="Search" onClose={onClose} position="top" className="palette">
      <input
        autoFocus
        className="pal-input"
        placeholder="Search your evidence, people, ideas…"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setSel(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSel((s) => Math.min(s + 1, flat.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSel((s) => Math.max(s - 1, 0));
          } else if (e.key === 'Enter') {
            e.preventDefault();
            run(sel);
          }
        }}
      />
      <div className="pal-list" role="listbox">
        {results.ev.length > 0 && <p className="pal-group">Evidence</p>}
        {results.ev.map((p, i) => (
          <button
            key={p.id}
            className={`pal-row${sel === i ? ' sel' : ''}`}
            onMouseEnter={() => setSel(i)}
            onClick={() => run(i)}
          >
            <Mini p={p} />
            <span className="pal-label">{p.title || p.body || 'A moment'}</span>
            <span className="pal-meta">{formatDate(p.occurredAt, 'short')}</span>
          </button>
        ))}
        {results.acts.length > 0 && <p className="pal-group">Go to</p>}
        {results.acts.map((a, j) => {
          const i = results.ev.length + j;
          return (
            <button
              key={a.id}
              className={`pal-row${sel === i ? ' sel' : ''}`}
              onMouseEnter={() => setSel(i)}
              onClick={() => run(i)}
            >
              <span className="pal-icon">{a.icon}</span>
              <span className="pal-label">{a.label}</span>
              {a.keys && <kbd>{a.keys}</kbd>}
            </button>
          );
        })}
        {flat.length === 0 && <p className="pal-empty">Nothing matches — try another word.</p>}
      </div>
    </Sheet>
  );
}
