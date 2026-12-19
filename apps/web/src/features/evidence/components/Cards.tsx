import type { Photo as PhotoRef } from '@evidence/core';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useBlobUrl } from '../lib/blobUrl';
import { VoicePlay } from './Voice';
import { useEvidence } from '../lib/context';
import {
  dateOf,
  dayStamp,
  eventDates,
  gist,
  named,
  nameRe,
  sizeOf,
  tagHue,
  timeOf,
  type Mem,
} from '../lib/memory';
import { Dot, Icon, tint } from './Icons';
import { openMemoryMenu } from './lists';

/* ---------- Photos ---------- */
export const ratioOf = (im: PhotoRef | undefined) =>
  im && im.width && im.height ? im.width / im.height : 1.5;
export const altOf = (m: Mem) => m.text.slice(0, 200) || m.title || 'Photo';

/** Its size is set before it arrives, so nothing jumps. On a card, very tall photos crop to 4:5. */
export function Photo({ im, alt, full = false }: { im: PhotoRef; alt: string; full?: boolean }) {
  const thumb = useBlobUrl(im.hasPreview ? im.id : undefined, 'thumb');
  const original = useBlobUrl(full && im.hasPreview ? im.id : undefined, 'original');
  if (!im.hasPreview)
    return (
      <span className="nophoto">
        This photo can’t be shown in this browser. The original is safe.
      </span>
    );
  const ratio = full ? ratioOf(im) : Math.max(ratioOf(im), 0.8);
  return (
    <img
      src={original ?? thumb ?? undefined}
      width={im.width || 3}
      height={im.height || 2}
      alt={alt}
      loading="lazy"
      decoding="async"
      style={{ aspectRatio: ratio.toFixed(3) }}
    />
  );
}

/* ---------- Her words ---------- */
/** In Search, mark the words that matched. */
function Marked({ children }: { children: string }) {
  const { view, q } = useEvidence();
  const find = view === 'search' ? q.trim().replace(/^#/, '') : '';
  if (!find) return children;
  const re = find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "['’]");
  return children
    .split(new RegExp(`(${re})`, 'gi'))
    .map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

/** Her words, with each person and the event in them linked once. */
function Words({ m, children }: { m: Mem; children: string }) {
  const { event, toggleFilter } = useEvidence();
  const e = event(m.ev);
  const left = new Set([...m.people, ...(e ? [e.name] : [])]);
  const out: ReactNode[] = [];
  let rest = children;
  for (;;) {
    let at = -1;
    let hit = '';
    for (const n of left) {
      const i = rest.search(nameRe(n));
      if (i >= 0 && (at < 0 || i < at || (i === at && n.length > hit.length))) {
        at = i;
        hit = n;
      }
    }
    if (at < 0) break;
    const name = hit;
    out.push(
      <Marked key={`before ${name}`}>{rest.slice(0, at)}</Marked>,
      <button
        key={name}
        type="button"
        className="pn"
        onClick={() =>
          e?.name === name ? toggleFilter('events', e.id) : toggleFilter('people', name)
        }
      >
        <Marked>{name}</Marked>
      </button>,
    );
    rest = rest.slice(at + name.length);
    left.delete(name);
  }
  out.push(<Marked key="end">{rest}</Marked>);
  return <>{out}</>;
}

function Text({ m, full }: { m: Mem; full: boolean }) {
  // A card shows only the opening of a long memory, so blank lines between paragraphs close up.
  const text = !full && m.text.length > 400 ? m.text.replace(/\n\s*\n/g, '\n') : m.text;
  const para = text && (
    <p className="text">
      <Words m={m}>{text}</Words>
    </p>
  );
  const title = m.title && (
    <h3 className="ptitle">
      <Words m={m}>{m.title}</Words>
    </h3>
  );
  if (m.type === 'quote')
    return (
      <>
        <p className={`q ${sizeOf(m.text)}`}>
          “<Words m={m}>{text}</Words>”
        </p>
        {m.from && (
          <div className="from">
            — <Words m={m}>{m.from}</Words>
          </div>
        )}
      </>
    );
  if (m.type === 'note' && !m.title)
    return (
      <p className={m.text.length < 200 ? 'note' : 'text'}>
        <Words m={m}>{text}</Words>
      </p>
    );
  return (
    <>
      {m.type === 'win' && (
        <div className="winmark">
          <Icon name="star" size={16} />A win
        </div>
      )}
      {title}
      {m.met && <div className="hand">{m.met}</div>}
      {para}
    </>
  );
}

export function Body({ m, full = false }: { m: Mem; full?: boolean }) {
  const [first, ...more] = m.images;
  const words = <Text m={m} full={full} />;
  return (
    <>
      {m.voice && <VoicePlay id={m.voice.id} ms={m.voice.ms} />}
      {m.type !== 'photo' && words}
      {first && (
        <div className="photo">
          <span className="rblur" aria-hidden="true">
            <Photo im={first} alt="" />
          </span>
          <Photo im={first} alt={altOf(m)} full={full} />
        </div>
      )}
      {more.length > 0 && (
        <div className={full ? 'photo all-photos' : 'more-photos'}>
          {more.map((im, i) => (
            <Photo key={im.id} im={im} alt={`Photo ${i + 2}`} full={full} />
          ))}
        </div>
      )}
      {m.type === 'photo' && words}
    </>
  );
}

/* ---------- Labels ---------- */
/** An event or person already named in the words is a link there, so only the others get a label. */
export function useLabels(m: Mem): ReactNode[] {
  const { event, toggleFilter } = useEvidence();
  const e = event(m.ev);
  return [
    ...(e && !named(m, e.name)
      ? [
          <button
            key={`event ${e.id}`}
            type="button"
            className="tg person"
            title={eventDates(e)}
            onClick={() => toggleFilter('events', e.id)}
          >
            <Icon name="chapter" />
            {e.name}
          </button>,
        ]
      : []),
    ...m.people
      .filter((n) => !named(m, n))
      .map((n) => (
        <button
          key={`person ${n}`}
          type="button"
          className="tg person"
          onClick={() => toggleFilter('people', n)}
        >
          <Icon name="person" />
          {n}
        </button>
      )),
    ...m.tags.map((t) => (
      <button
        key={`tag ${t}`}
        type="button"
        className={`tg h${tagHue(t)}`}
        draggable
        data-tag={t}
        onClick={() => toggleFilter('tags', t)}
      >
        {t}
      </button>
    )),
  ];
}

export const QuietMark = () => (
  <span className="quiet">
    <Icon name="eyeoff" size={14} />
    Kept out of Moments
  </span>
);

export function SpaceName({ m }: { m: Mem }) {
  const s = useEvidence().space(m.space);
  return s ? (
    <span className="space">
      <Dot c={s.color} />
      {s.name}
    </span>
  ) : null;
}

export const FavButton = ({ m }: { m: Mem }) => {
  const { change } = useEvidence();
  return (
    <button
      className={`act fav${m.fav ? ' on' : ''}`}
      type="button"
      aria-pressed={m.fav}
      aria-label={m.fav ? 'Remove from favourites' : 'Add to favourites'}
      onClick={() => void change(m.id, { fav: !m.fav })}
    >
      <Icon name="heart" />
    </button>
  );
};

/* ---------- The card: date top left; space and ⋯ top right; labels bottom left; time and heart bottom right ---------- */
export function Card({
  m,
  wall = false,
  noSpace = false,
}: {
  m: Mem;
  wall?: boolean;
  noSpace?: boolean;
}) {
  const e = useEvidence();
  const ref = useRef<HTMLElement>(null);
  const [long, setLong] = useState(false);
  const read = () => e.open({ kind: 'read', id: m.id });

  // In the feed, anything over 9 lines shows 6 and a way to the rest.
  useLayoutEffect(() => {
    const p = wall ? null : ref.current?.querySelector<HTMLElement>('.q,.note,.text');
    if (!p) return;
    const measure = () =>
      setLong(p.scrollHeight > 9.5 * parseFloat(getComputedStyle(p).lineHeight));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(p);
    return () => watch.disconnect();
  }, [wall, m.text]);

  const labels = useLabels(m);
  const more = labels.length - 3;
  const [first] = m.images;
  const name = [
    wall ? 'wcard' : 'post',
    `k-${m.type}`,
    e.fresh === m.id && 'settle',
    long && 'long',
    wall && !first && 'noimg',
  ];
  return (
    <article
      ref={ref}
      className={name.filter(Boolean).join(' ')}
      style={tint(e.space(m.space)?.color)}
      draggable
      data-mem={m.id}
    >
      <div className="ptop">
        <time dateTime={m.day} title={dayStamp(m)}>
          {dateOf(m.when)}
        </time>
        {!noSpace && <SpaceName m={m} />}
        <button
          className="act dots"
          type="button"
          aria-haspopup="dialog"
          aria-label="More for this memory"
          onClick={(ev) => openMemoryMenu(ev.currentTarget, m.id)}
        >
          <Icon name="more" />
        </button>
      </div>
      <div className="body">
        {wall ? (
          <>
            {first && <Photo im={first} alt={altOf(m)} />}
            <div className="in">
              <Text m={m} full={false} />
              {m.quiet && <QuietMark />}
            </div>
          </>
        ) : (
          <>
            <Body m={m} />
            {long && (
              <button className="rmore" type="button" onClick={read}>
                Read more
              </button>
            )}
            {m.quiet && <QuietMark />}
          </>
        )}
      </div>
      <button className="open" type="button" aria-label={`Open: ${gist(m)}`} onClick={read} />
      <div className="pfoot">
        {labels.length > 0 && (
          <div className="taglist">
            {labels.slice(0, 3)}
            {more > 0 && (
              <button
                type="button"
                className="tg rest"
                aria-label={`${more} more, open the memory`}
                onClick={read}
              >
                +{more}
              </button>
            )}
          </div>
        )}
        <span className="pend">
          {timeOf(m)}
          <FavButton m={m} />
        </span>
      </div>
    </article>
  );
}

/* ---------- Lists ---------- */
const shown = new Map<string, number>();
/** Long collections arrive in pages as she scrolls; Back finds as many as she had opened. */
export function usePaged<T>(key: string, list: T[]) {
  const [n, setN] = useState(shown.get(key) ?? 60);
  const end = useRef<HTMLDivElement>(null);
  const more = list.length > n;
  useEffect(() => {
    if (!more || !end.current) return;
    const watch = new IntersectionObserver(
      (es) => {
        if (!es.some((x) => x.isIntersecting)) return;
        shown.set(key, n + 60);
        setN(n + 60);
      },
      { rootMargin: '1200px' },
    );
    watch.observe(end.current);
    return () => watch.disconnect();
  }, [key, more, n]);
  return {
    page: list.slice(0, n),
    end: more ? <div ref={end} /> : null,
    /** Opens at least this many, to jump down to one. */
    reach: (want: number) => {
      const to = Math.max(n, want + 20);
      shown.set(key, to);
      setN(to);
    },
  };
}

/** About how tall a card will be, so cards can be dealt out before they are drawn. */
function guessHeight(m: Mem, width: number): number {
  const [first] = m.images;
  const photo = first ? width / Math.max(ratioOf(first), 0.8) : 0;
  const quote = m.type === 'quote';
  const lines = Math.ceil((m.title.length + m.text.length) / (width / (quote ? 12 : 9)));
  return photo + Math.min(9, lines) * (quote ? 30 : 26) + 110;
}

/** Newest first: each card goes to the shortest column. The page keeps them in date order, for
 *  the keyboard and for anyone listening, and only their places are worked out. */
export function Wall({
  list,
  name,
  noSpace = false,
  style,
}: {
  list: Mem[];
  /** Remembers how far this wall was opened. */
  name: string;
  noSpace?: boolean;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const { page, end } = usePaged(name, list);
  const n = Math.max(1, Math.min(3, Math.floor((width + 14) / 284)));
  const gap = 14;
  const w = (width - gap * (n - 1)) / n;
  const cards = useRef(new Map<string, HTMLElement>());
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(new Map());
  const ids = page.map((m) => m.id).join();
  useLayoutEffect(() => {
    if (n < 2) return;
    const measure = () =>
      setHeights((old) => {
        const next = new Map([...cards.current].map(([id, el]) => [id, el.offsetHeight]));
        const same = next.size === old.size && [...next].every(([id, h]) => old.get(id) === h);
        return same ? old : next;
      });
    measure();
    const watch = new ResizeObserver(measure);
    cards.current.forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [n, w, ids]);
  // Which column is decided from the guess, so a card never changes column as photos arrive.
  const cols = Array.from({ length: n }, () => ({ guess: 0, tall: 0 }));
  const places = page.map((m) => {
    const at = cols.reduce((a, c, i) => (c.guess < (cols[a]?.guess ?? 0) ? i : a), 0);
    const col = cols[at];
    if (!col) return {};
    const guess = guessHeight(m, w);
    const place = { width: w, transform: `translate(${at * (w + gap)}px, ${col.tall}px)` };
    col.guess += guess;
    col.tall += (heights.get(m.id) ?? guess) + gap;
    return place;
  });
  return (
    <>
      <div
        className={`wall${n > 1 ? ' cols' : ''}`}
        ref={ref}
        style={{ ...style, ...(n > 1 ? { height: Math.max(...cols.map((c) => c.tall)) } : {}) }}
      >
        {page.map((m, i) => (
          <div
            className="wcell"
            key={m.id}
            style={n > 1 ? places[i] : undefined}
            ref={(el) => {
              if (el) cards.current.set(m.id, el);
              else cards.current.delete(m.id);
            }}
          >
            <Card m={m} wall noSpace={noSpace} />
          </div>
        ))}
      </div>
      {end}
    </>
  );
}
