import { useEffect, useState } from 'react';
import { MOD } from '../lib/format';
import { SECTIONS, sectionById } from '../lib/sections';
import { useStore } from '../lib/store';
import type { Post } from '../lib/types';
import { FlairPicker } from './FlairPill';
import { IconCheck, SectionIcon } from './Icons';
import { Media } from './Media';
import { Sheet } from './Sheet';

/**
 * Shown right after a paste/drop saved instantly (to its current home), OR when
 * moving a post. Lets you confirm the space (1–7) and flairs without losing the save.
 */
export function KeepSheet({
  post,
  title,
  onClose,
}: {
  post: Post;
  title?: string | undefined;
  onClose: () => void;
}) {
  const { update } = useStore();
  const [section, setSection] = useState(post.section);
  const [flairs, setFlairs] = useState<string[]>(
    post.flairs?.length ? post.flairs : post.flair ? [post.flair] : [],
  );

  // 1–7 pick a space.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (n >= 1 && n <= SECTIONS.length) {
        e.preventDefault();
        const next = SECTIONS[n - 1]?.id;
        if (!next) return;
        setSection(next);
        setFlairs([]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const save = async () => {
    if (section !== post.section || flairs.join() !== (post.flairs ?? []).join()) {
      await update(post.id, { section, flairs, flair: flairs[0] ?? null });
    }
    onClose();
  };

  const s = sectionById(section);
  return (
    <Sheet
      onClose={save}
      label="Where to keep it"
      className="keep-sheet"
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
    >
      <div className="keep-head">
        <div className="keep-preview">
          {post.images[0] ? (
            <Media im={post.images[0]} variant="thumb" className="keep-thumb" />
          ) : (
            <SectionIcon id={section} size={22} />
          )}
        </div>
        <div>
          <h2 className="display">{title ?? 'Kept. ♥'}</h2>
          <p className="keep-sub">
            Where should it live? <kbd>1</kbd>–<kbd>7</kbd>
          </p>
        </div>
      </div>

      <div className="keep-spaces" role="radiogroup" aria-label="Space">
        {SECTIONS.map((x, i) => (
          <button
            key={x.id}
            role="radio"
            aria-checked={section === x.id}
            className={`keep-space${section === x.id ? ' on' : ''}`}
            style={{ ['--sc' as string]: x.color, ['--si' as string]: x.ink }}
            onClick={() => {
              setSection(x.id);
              setFlairs([]);
            }}
          >
            <span className="nav-icon">
              <SectionIcon id={x.id} size={13} />
            </span>
            <span className="keep-space-name">{x.name}</span>
            <kbd>{i + 1}</kbd>
            {section === x.id && <IconCheck size={15} />}
          </button>
        ))}
      </div>

      <p className="keep-flair-label">Add a tag or two (optional)</p>
      <FlairPicker section={section} values={flairs} onChange={setFlairs} />

      <div className="keep-foot">
        <button className="link" onClick={save}>
          Skip
        </button>
        <button className="btn btn-accent" onClick={save}>
          Done <span className="hint-key on-accent">{MOD}+↵</span>
        </button>
      </div>
    </Sheet>
  );
}
