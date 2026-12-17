import { useEffect, useState } from 'react';
import { useBlobUrl } from '../lib/blobUrl';
import { formatDate, isTypingTarget, MOD } from '../lib/format';
import { sectionById } from '../lib/sections';
import { useStore } from '../lib/store';
import type { ImageRef, PersonStatus, Post } from '../lib/types';
import { FlairPicker, FlairPill } from './FlairPill';
import { altFor } from './Media';
import {
  IconClose,
  IconEdit,
  IconHeart,
  IconMoon,
  IconMove,
  IconNext,
  IconPlay,
  IconPrev,
  IconTrash,
  SectionIcon,
} from './Icons';

function Big({ im, alt }: { im: ImageRef; alt: string }) {
  const o = useBlobUrl(im.undecoded ? undefined : im.id, 'original');
  const t = useBlobUrl(im.undecoded ? undefined : im.id, 'thumb');
  const url = o ?? t;
  if (!url)
    return (
      <div className="reader-undecoded">
        iPhone photo (HEIC) — kept safely, but this browser can’t preview it.
      </div>
    );
  return <img src={url} alt={alt} />;
}

/** Reader + editor for one post. */
export function PostView({
  id,
  list,
  onNavigate,
  onClose,
  onRelive,
  onRemove,
  onMove,
}: {
  id: string;
  list: string[];
  onNavigate: (id: string) => void;
  onClose: () => void;
  onRelive: (id: string) => void;
  onRemove: (id: string) => void;
  onMove: (p: Post) => void;
}) {
  const { posts, update } = useStore();
  const post = posts.find((x) => x.id === id);
  const [img, setImg] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [closing, setClosing] = useState(false);
  const [d, setD] = useState({
    title: '',
    body: '',
    people: '',
    metAt: '',
    flairs: [] as string[],
    occurredAt: '',
  });
  const idx = list.indexOf(id);

  useEffect(() => {
    setImg(0);
    setEditing(false);
    setConfirm(false);
  }, [id]);

  const startEdit = () => {
    if (!post) return;
    setD({
      title: post.title,
      body: post.body,
      people: post.people.join(', '),
      metAt: post.metAt ?? '',
      flairs: post.flairs?.length ? post.flairs : post.flair ? [post.flair] : [],
      occurredAt: post.occurredAt,
    });
    setEditing(true);
  };
  const save = () => {
    if (!post) return;
    update(post.id, {
      title: d.title.trim(),
      body: d.body.trim(),
      people: d.people
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
      metAt: d.metAt.trim() || undefined,
      flairs: d.flairs,
      flair: d.flairs[0] ?? null,
      occurredAt: d.occurredAt || post.occurredAt,
    });
    setEditing(false);
  };
  const close = () => {
    setClosing(true);
    setTimeout(onClose, 200);
  };
  const go = (k: number) => {
    const target = list[idx + k];
    if (target) onNavigate(target);
  };
  const doDelete = () => {
    const next = list[idx + 1] ?? list[idx - 1];
    onRemove(id);
    if (next && next !== id) onNavigate(next);
    else onClose();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (editing) setEditing(false);
        else if (confirm) setConfirm(false);
        else close();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && editing) {
        e.preventDefault();
        save();
        return;
      }
      if (isTypingTarget(e.target) || editing || !post) return;
      if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key.toLowerCase() === 'e') {
        e.preventDefault();
        startEdit();
      } else if (e.key.toLowerCase() === 'f') update(post.id, { favorite: !post.favorite });
      else if (e.key.toLowerCase() === 'm') onMove(post);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!post) return null;
  const s = sectionById(post.section);
  const isPerson = post.section === 'humans';
  const alt = altFor(post);
  const setStatus = (status: PersonStatus | undefined) => update(post.id, { status });

  return (
    <div
      className={`modal${closing ? ' closing' : ''}`}
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      role="dialog"
      aria-modal="true"
      aria-label="Evidence"
    >
      <div className="modal-scrim" onClick={close} />
      {idx > 0 && (
        <button className="modal-nav left" onClick={() => go(-1)} aria-label="Previous">
          <IconPrev size={22} />
        </button>
      )}
      {idx < list.length - 1 && idx >= 0 && (
        <button className="modal-nav right" onClick={() => go(1)} aria-label="Next">
          <IconNext size={22} />
        </button>
      )}
      <article className="reader" key={id}>
        <button className="reader-close icon-btn" onClick={close} aria-label="Close">
          <IconClose size={18} />
        </button>
        {post.images.length > 0 && (
          <div className="reader-media">
            {post.images[img] && <Big im={post.images[img]} alt={alt} />}
            {post.images.length > 1 && (
              <div className="reader-dots">
                {post.images.map((im, i) => (
                  <button
                    key={im.id}
                    className={i === img ? 'on' : ''}
                    onClick={() => setImg(i)}
                    aria-label={`Image ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
        <div className="reader-body">
          <div className="reader-meta">
            <button
              className="space-chip space-chip-btn"
              onClick={() => onMove(post)}
              title="Move to another space (M)"
            >
              <SectionIcon id={post.section} size={14} /> {s.short}
            </button>
            {!editing &&
              (post.flairs?.length ? post.flairs : post.flair ? [post.flair] : []).map((f) => (
                <FlairPill key={f} section={post.section} flair={f} />
              ))}
            <time>{formatDate(post.occurredAt)}</time>
          </div>

          {editing ? (
            <div className="edit">
              <input
                className="edit-title display"
                placeholder={isPerson ? 'Their name' : 'Title (optional — makes it a story)'}
                value={d.title}
                onChange={(e) => setD({ ...d, title: e.target.value })}
              />
              {isPerson && (
                <input
                  className="edit-met hand"
                  placeholder="where you met them…"
                  value={d.metAt}
                  onChange={(e) => setD({ ...d, metAt: e.target.value })}
                />
              )}
              <textarea
                className="edit-body"
                rows={6}
                value={d.body}
                onChange={(e) => setD({ ...d, body: e.target.value })}
                placeholder="Your words…"
                autoFocus
              />
              <FlairPicker
                section={post.section}
                values={d.flairs}
                onChange={(f) => setD({ ...d, flairs: f })}
              />
              <div className="edit-row">
                <label>
                  <span>When</span>
                  <input
                    type="date"
                    value={d.occurredAt}
                    onChange={(e) => setD({ ...d, occurredAt: e.target.value })}
                  />
                </label>
                {!isPerson && (
                  <label className="grow">
                    <span>With</span>
                    <input
                      value={d.people}
                      onChange={(e) => setD({ ...d, people: e.target.value })}
                      placeholder="Names, comma separated"
                    />
                  </label>
                )}
              </div>
              <div className="edit-actions">
                <button className="btn btn-ghost" onClick={() => setEditing(false)}>
                  Cancel
                </button>
                <button className="btn btn-accent" onClick={save}>
                  Save <span className="hint-key on-accent">{MOD}+↵</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {post.title && <h2 className="reader-title display">{post.title}</h2>}
              {isPerson && post.metAt && (
                <p className="reader-met hand">met {post.metAt.replace(/^met\s+/i, '')}</p>
              )}
              {post.body && (
                <div
                  className={`reader-text${post.title || post.body.length > 200 ? ' story' : ''}`}
                >
                  {post.body}
                </div>
              )}
              {post.people.length > 0 && (
                <p className="reader-people">with {post.people.join(', ')}</p>
              )}
              {post.status === 'memory' && (
                <p className="status-note">In loving memory — never added to slideshows.</p>
              )}
              {post.status === 'past' && (
                <p className="status-note">Not in your life now — never added to slideshows.</p>
              )}
            </>
          )}

          {!editing && (
            <div className="reader-actions">
              {confirm ? (
                <div className="confirm">
                  <span>Delete this? You’ll have a few seconds to undo.</span>
                  <button className="btn btn-ghost" onClick={() => setConfirm(false)} autoFocus>
                    Keep it
                  </button>
                  <button className="btn btn-danger" onClick={doDelete}>
                    Delete
                  </button>
                </div>
              ) : (
                <>
                  <button
                    className={`act heart${post.favorite ? ' on' : ''}`}
                    onClick={() => update(post.id, { favorite: !post.favorite })}
                  >
                    <IconHeart size={18} filled={post.favorite} />{' '}
                    <span>{post.favorite ? 'Loved' : 'Love'}</span>
                  </button>
                  {!post.resting && (
                    <button className="act" onClick={() => onRelive(post.id)}>
                      <IconPlay size={15} /> <span>Play</span>
                    </button>
                  )}
                  <button
                    className={`act${post.resting ? ' on' : ''}`}
                    onClick={() => update(post.id, { resting: !post.resting })}
                    title="Hide from slideshows (still saved)"
                  >
                    <IconMoon size={17} /> <span>{post.resting ? 'Hidden' : 'Hide'}</span>
                  </button>
                  <button
                    className="act"
                    onClick={() => onMove(post)}
                    title="Move to another space (M)"
                  >
                    <IconMove size={16} /> <span>Move</span>
                  </button>
                  <span className="grow" />
                  <button className="act" onClick={startEdit} title="Edit (E)">
                    <IconEdit size={16} /> <span>Edit</span>
                  </button>
                  <button
                    className="act danger"
                    onClick={() => setConfirm(true)}
                    aria-label="Delete"
                  >
                    <IconTrash size={16} />
                  </button>
                </>
              )}
            </div>
          )}

          {!editing && (isPerson || post.people.length > 0) && (
            <div className="status-row">
              <span className="status-label">Is this person still in your life?</span>
              <div className="status-opts">
                <button className={!post.status ? 'on' : ''} onClick={() => setStatus(undefined)}>
                  Yes
                </button>
                <button
                  className={post.status === 'memory' ? 'on' : ''}
                  onClick={() => setStatus('memory')}
                >
                  In memory
                </button>
                <button
                  className={post.status === 'past' ? 'on' : ''}
                  onClick={() => setStatus('past')}
                >
                  Not now
                </button>
              </div>
            </div>
          )}
          {post.resting && !editing && (
            <p className="resting-note">Hidden from slideshows. Still saved.</p>
          )}
        </div>
      </article>
    </div>
  );
}
