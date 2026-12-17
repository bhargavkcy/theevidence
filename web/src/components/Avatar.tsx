import { initials } from '../lib/format';

export function Avatar({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.4, ['--av' as string]: color }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
