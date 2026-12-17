import { memo } from 'react';
import { formatDate, relativeDate } from '../lib/format';
import { sectionById } from '../lib/sections';
import type { Post } from '../lib/types';
import { Avatar } from './Avatar';
import { FlairPill } from './FlairPill';
import { IconHeart, IconMoon, IconPlay, SectionIcon } from './Icons';
import { MediaGrid, Thumb } from './Media';

export interface CardActions {
  onOpen: (id: string) => void;
  onFavorite: (id: string, v: boolean) => void;
  onRest: (id: string, v: boolean) => void;
  onRelive: (id: string) => void;
  onSection: (s: Post['section']) => void;
  onFlair: (s: Post['section'], f: string) => void;
}

const LONG = 320;

/** Twitter-shaped post. Used by Home, Wins, Loved Ones and Ideas. */
export const PostCard = memo(function PostCard({
  post,
  name,
  heart,
  showSection,
  a,
}: {
  post: Post;
  name: string;
  heart: string;
  showSection: boolean;
  a: CardActions;
}) {
  const s = sectionById(post.section);
  const long = post.body.length > LONG;
  const isIdea = post.section === 'ideas';
  const flair = post.flair;
  return (
    <article
      className={`post${post.resting ? ' resting' : ''}${isIdea ? ' idea' : ''}`}
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('button, a')) return;
        a.onOpen(post.id);
      }}
    >
      <div className="post-side">
        <Avatar name={name} color={heart} size={40} />
      </div>
      <div className="post-main">
        <header className="post-head">
          <strong>{name || 'You'}</strong>
          {showSection && (
            <button className="post-space" onClick={() => a.onSection(post.section)}>
              <SectionIcon id={post.section} size={13} />
              {s.short}
            </button>
          )}
          <span className="post-dot">·</span>
          <time dateTime={post.occurredAt} title={formatDate(post.occurredAt)}>
            {relativeDate(post.occurredAt)}
          </time>
          {post.sample && <span className="sample-tag">Example</span>}
          {flair && (
            <FlairPill
              section={post.section}
              flair={flair}
              onClick={() => a.onFlair(post.section, flair)}
            />
          )}
        </header>
        {post.title && <h3 className="post-title display">{post.title}</h3>}
        {post.body && (
          <p
            className={`post-body${isIdea && !post.title && post.body.length < 140 ? ' big' : ''}`}
          >
            {long ? `${post.body.slice(0, LONG).trimEnd()}… ` : post.body}
            {long && <span className="read-more">Read more</span>}
          </p>
        )}
        <MediaGrid images={post.images} />
        {post.people.length > 0 && (
          <p className="post-people">
            with{' '}
            {post.people.map((p, i) => (
              <span key={p}>
                {i > 0 && ', '}
                <b>{p}</b>
              </span>
            ))}
          </p>
        )}
        <footer className="post-actions">
          <button
            className={`act heart${post.favorite ? ' on' : ''}`}
            onClick={() => a.onFavorite(post.id, !post.favorite)}
            aria-pressed={post.favorite}
            title="I love this one"
          >
            <IconHeart size={18} filled={post.favorite} />
            {post.favorite ? <span>Loved</span> : <span className="act-label">Love</span>}
          </button>
          {!post.resting && (
            <button className="act" onClick={() => a.onRelive(post.id)} title="Play from here">
              <IconPlay size={15} />
              <span className="act-label">Play</span>
            </button>
          )}
          <button
            className={`act${post.resting ? ' on' : ''}`}
            onClick={() => a.onRest(post.id, !post.resting)}
            title={post.resting ? 'Hidden from slideshows' : 'Hide from slideshows (still saved)'}
          >
            <IconMoon size={17} />
            {post.resting ? <span>Hidden</span> : <span className="act-label">Hide</span>}
          </button>
        </footer>
      </div>
    </article>
  );
});

/** Achievements — a trophy wall. */
export const WallCard = memo(function WallCard({ post, a }: { post: Post; a: CardActions }) {
  const s = sectionById(post.section);
  return (
    <article
      className={`wall-card${post.resting ? ' resting' : ''}`}
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      onClick={(e) => !(e.target as HTMLElement).closest('button') && a.onOpen(post.id)}
    >
      {post.images[0] && <Thumb im={post.images[0]} className="wall-media" />}
      <div className={`wall-body${post.images[0] ? '' : ' text-only'}`}>
        <div className="wall-meta">
          <FlairPill section={post.section} flair={post.flair} />
          <time>{formatDate(post.occurredAt, 'short')}</time>
        </div>
        {post.title && <h3 className="display">{post.title}</h3>}
        {post.body && <p>{post.body}</p>}
      </div>
      <button
        className={`wall-heart${post.favorite ? ' on' : ''}`}
        onClick={() => a.onFavorite(post.id, !post.favorite)}
        aria-label="Favorite"
      >
        <IconHeart size={16} filled={post.favorite} />
      </button>
    </article>
  );
});

/** Good People — a person, not a post. */
export const PersonCard = memo(function PersonCard({ post, a }: { post: Post; a: CardActions }) {
  const s = sectionById(post.section);
  return (
    <article
      className={`person-card${post.resting ? ' resting' : ''}`}
      style={{ ['--sc' as string]: s.color, ['--si' as string]: s.ink }}
      onClick={(e) => !(e.target as HTMLElement).closest('button') && a.onOpen(post.id)}
    >
      <div className="person-banner" />
      <div className="person-photo">
        {post.images[0] ? (
          <Thumb im={post.images[0]} className="person-img" />
        ) : (
          <Avatar name={post.title} color={s.color} size={72} />
        )}
      </div>
      <h3 className="display">{post.title}</h3>
      <FlairPill section={post.section} flair={post.flair} />
      {post.metAt && <p className="person-met hand">met {post.metAt.replace(/^met\s+/i, '')}</p>}
      {post.body && <blockquote>{post.body}</blockquote>}
      <footer>
        <time>{formatDate(post.occurredAt, 'short')}</time>
        <button
          className={`act heart${post.favorite ? ' on' : ''}`}
          onClick={() => a.onFavorite(post.id, !post.favorite)}
          aria-label="Favorite"
        >
          <IconHeart size={16} filled={post.favorite} />
        </button>
      </footer>
    </article>
  );
});
