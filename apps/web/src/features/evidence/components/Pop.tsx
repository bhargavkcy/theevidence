import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PopSpec } from '../lib/context';
import { useDraft } from '../lib/draft';
import { useMedia } from '../lib/useMedia';
import { Icon } from './Icons';

/** The one Notion-style list: tags, people, events, spaces, filters, menus and typed `/ @ #`. */
export function Pop({ spec, onClose }: { spec: PopSpec; onClose: () => void }) {
  const draft = useDraft(); // ticks and typed words follow the draft while the list is open
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState('');
  const [idx, setIdx] = useState(0);
  const [, redraw] = useState(0);
  const { typing, anchor } = spec;
  const sheet = useMedia('(max-width:900px)') && !!spec.big;
  const query = typing ? (typing.query() ?? '') : typed.trim();
  const rows = spec.rows(query);
  const at = Math.min(idx, Math.max(rows.length - 1, 0));

  const leave = () => {
    onClose();
    if (spec.after) spec.after();
    else anchor.focus({ preventScroll: true });
  };
  const choose = (i: number) => {
    const row = rows[i];
    if (!row) return;
    if (spec.multi) {
      row.run();
      setTyped('');
      setIdx(0);
      redraw((x) => x + 1);
      return;
    }
    onClose();
    row.run();
    requestAnimationFrame(() => {
      if (document.activeElement === document.body && anchor.isConnected)
        anchor.focus({ preventScroll: true });
    });
  };

  const onKey = useRef<(e: KeyboardEvent) => void>(() => undefined);
  useLayoutEffect(() => {
    onKey.current = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (rows.length) setIdx((at + (e.key === 'ArrowDown' ? 1 : rows.length - 1)) % rows.length);
      } else if (e.key === 'Enter' && !e.metaKey && !e.ctrlKey) {
        if (!rows.length) return;
        choose(at);
      } else if (e.key === 'Escape' || e.key === 'Tab') leave();
      else if (e.key === 'Backspace' && !typing && !typed && spec.backspace) spec.backspace();
      else return;
      e.preventDefault();
      e.stopPropagation();
    };
  });

  useEffect(() => {
    const target = typing?.box ?? field.current ?? box.current;
    if (!target) return;
    const key = (e: Event) => onKey.current(e as KeyboardEvent);
    target.addEventListener('keydown', key);
    if (!typing) target.focus({ preventScroll: true });
    const outside = (e: PointerEvent) => {
      const t = e.target;
      if (t instanceof Node && !box.current?.contains(t) && !anchor.contains(t)) onClose();
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      target.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, [anchor, onClose, typing]);
  // After the post box has taken the letter: closing sooner would redraw it with the old words.
  useEffect(() => {
    if (!typing) return;
    if (typing.query() === null) onClose();
    else setIdx(0);
  }, [draft.text, onClose, typing]);

  // The phone keyboard covers part of the page, so measure what can really be seen.
  const place = useCallback(() => {
    const el = box.current;
    if (!el || sheet || (!typing && !anchor.isConnected)) return;
    const r = typing ? typing.at() : anchor.getBoundingClientRect();
    const seen = window.visualViewport?.height ?? innerHeight;
    const below = seen - r.bottom - 14;
    const above = r.top - 14;
    const up = el.offsetHeight > below && above > below;
    el.style.maxHeight = `${Math.min(spec.big ? seen * 0.7 : 360, Math.max(130, up ? above : below))}px`;
    // clientWidth leaves out the scrollbar; near the right edge the list lines up with its button's right side.
    const seenW = document.documentElement.clientWidth;
    const w = el.offsetWidth;
    let left = Math.max(
      12,
      Math.min(r.left + w > seenW - 12 ? r.right - w : r.left, seenW - w - 12),
    );
    let top = up ? Math.max(8, r.top - 6 - el.offsetHeight) : r.bottom + 6;
    el.style.setProperty('--ox', `${r.left + r.width / 2 - left}px`);
    el.style.setProperty('--oy', up ? '100%' : '0');
    const dialog = el.closest('dialog');
    if (dialog) {
      const d = dialog.getBoundingClientRect();
      el.style.position = 'absolute';
      left -= d.left;
      top -= d.top;
    }
    el.style.left = `${left}px`;
    // Opening upward, it hangs from its bottom edge, so content that fills in late grows up, not off screen.
    if (up && !dialog) {
      el.style.top = 'auto';
      el.style.bottom = `${seen - r.top + 6}px`;
    } else {
      el.style.bottom = 'auto';
      el.style.top = `${top}px`;
    }
  }, [anchor, typing, sheet, spec.big]);
  useLayoutEffect(() => {
    place();
    // The page can shift under an open list (the post box closing, say): stay with the button.
    const watch = new ResizeObserver(place);
    watch.observe(document.body);
    if (box.current) watch.observe(box.current);
    return () => watch.disconnect();
  }, [place]);

  useEffect(() => {
    box.current?.querySelector('.opt.on')?.scrollIntoView({ block: 'nearest' });
  }, [at, query]);

  return (
    <div
      ref={box}
      className={`pop${spec.big ? ' big' : ''}${sheet ? ' low' : ''}`}
      role="dialog"
      aria-label={spec.label}
      tabIndex={-1}
    >
      {sheet && (
        <div className="sheethead">
          <h2>{spec.label}</h2>
          <button className="btn primary" type="button" onClick={leave}>
            Done
          </button>
        </div>
      )}
      {spec.search && (
        <input
          ref={field}
          className="popq"
          placeholder={spec.search}
          aria-label={spec.search}
          autoComplete="off"
          maxLength={40}
          value={typed}
          onChange={(e) => {
            setTyped(e.target.value);
            setIdx(0);
          }}
        />
      )}
      {spec.head?.()}
      {spec.header && <div className="poph">{spec.header}</div>}
      <div className="popl" role="listbox" aria-label={spec.label}>
        {rows.map((r, i) => (
          <Fragment key={r.key}>
            {r.rule && <hr className="mrule" aria-hidden="true" />}
            {r.group && r.group !== rows[i - 1]?.group && (
              <div className="popg" role="presentation">
                {r.group}
              </div>
            )}
            <button
              type="button"
              role="option"
              className={`opt${i === at ? ' on' : ''}`}
              aria-selected={!!r.sel}
              tabIndex={-1}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setIdx(i)}
              onClick={() => choose(i)}
            >
              {r.node}
              {r.sel && (
                <span className="ck">
                  <Icon name="check" />
                </span>
              )}
            </button>
          </Fragment>
        ))}
        {!rows.length && <p className="popempty">{spec.empty ?? 'Nothing here'}</p>}
      </div>
    </div>
  );
}
