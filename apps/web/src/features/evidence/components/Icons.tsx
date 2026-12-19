import type { CSSProperties } from 'react';
import type { IconType } from 'react-icons';
import {
  LuCheck,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuChevronUp,
  LuCircleHelp,
  LuEllipsis,
  LuEye,
  LuEyeOff,
  LuCalendarRange,
  LuHistory,
  LuDownload,
  LuMic,
  LuFolder,
  LuHeart,
  LuHouse,
  LuImage,
  LuImages,
  LuLayoutDashboard,
  LuList,
  LuListFilter,
  LuLogOut,
  LuMenu,
  LuPause,
  LuPencil,
  LuPlay,
  LuPlus,
  LuQuote,
  LuRoute,
  LuShare,
  LuSearch,
  LuSettings,
  LuShuffle,
  LuCircleAlert,
  LuHourglass,
  LuSun,
  LuStar,
  LuTag,
  LuText,
  LuTrash2,
  LuPin,
  LuUser,
  LuX,
} from 'react-icons/lu';

/** Every icon is from React Icons (the Lucide set), drawn at 18px with a 1.7 stroke by `svg.i`. */
const ICONS = {
  home: LuHouse,
  moments: LuImages,
  search: LuSearch,
  heart: LuHeart,
  share: LuShare,
  mic: LuMic,
  download: LuDownload,
  plus: LuPlus,
  image: LuImage,
  person: LuUser,
  tag: LuTag,
  chapter: LuCalendarRange, // a chapter is a day or a stretch of time
  goto: LuHistory, // jump back to a month
  folder: LuFolder,
  journey: LuRoute,
  more: LuEllipsis,
  chev: LuChevronRight,
  up: LuChevronUp,
  menu: LuMenu,
  close: LuX,
  shuffle: LuShuffle,
  eye: LuEye,
  eyeoff: LuEyeOff,
  play: LuPlay,
  pause: LuPause,
  prev: LuChevronLeft,
  next: LuChevronRight,
  down: LuChevronDown,
  filter: LuListFilter,
  settings: LuSettings,
  help: LuCircleHelp,
  out: LuLogOut,
  edit: LuPencil,
  trash: LuTrash2,
  pin: LuPin,
  list: LuList,
  wall: LuLayoutDashboard,
  check: LuCheck,
  warn: LuCircleAlert,
  wait: LuHourglass,
  proof: LuSun, // something good, for a hard day
  star: LuStar,
  quote: LuQuote,
  text: LuText,
} satisfies Record<string, IconType>;
export type IconName = keyof typeof ICONS;

export function Icon({
  name,
  size,
  style,
}: {
  name: IconName;
  size?: number;
  style?: CSSProperties;
}) {
  const Glyph = ICONS[name];
  return (
    <Glyph
      className="i"
      aria-hidden="true"
      style={{
        ...(size ? { width: size, height: size } : {}),
        ...style,
      }}
    />
  );
}

export const Mark = () => (
  <span className="mark">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 21C-8 8 6-2 12 7c6-9 20 1 0 14Z" />
    </svg>
  </span>
);

/** A space's colour as the CSS variable its card, dot or page reads. */
export const tint = (c: string | undefined): CSSProperties => ({
  ['--c' as string]: `var(--${c ?? 'stone'})`,
});
export const Dot = ({ c }: { c: string }) => <span className="dot" style={tint(c)} />;
