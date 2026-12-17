import { flairOf, sectionById } from '../lib/sections';
import type { SectionId } from '../lib/types';

export function FlairPill({
  section,
  flair,
  onClick,
}: {
  section: SectionId;
  flair: string | null;
  onClick?: () => void;
}) {
  const f = flairOf(section, flair);
  if (!f) return null;
  const s = sectionById(section);
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag
      className="flair"
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      onClick={onClick}
    >
      <span className="dot" aria-hidden="true" />
      {f.label}
    </Tag>
  );
}

/** Multi-select flairs — a post can carry several (e.g. "Partner" + "Making up"). */
export function FlairPicker({
  section,
  values,
  onChange,
}: {
  section: SectionId;
  values: string[];
  onChange: (f: string[]) => void;
}) {
  const s = sectionById(section);
  const toggle = (id: string) =>
    onChange(values.includes(id) ? values.filter((x) => x !== id) : [...values, id]);
  return (
    <div className="flair-picker" role="group" aria-label="Flairs">
      {s.flairs.map((f) => {
        const on = values.includes(f.id);
        return (
          <button
            key={f.id}
            type="button"
            role="checkbox"
            aria-checked={on}
            className={`flair pick${on ? ' on' : ''}`}
            style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
            onClick={() => toggle(f.id)}
          >
            <span className="dot" aria-hidden="true" />
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
