const pad = (n: number) => String(n).padStart(2, '0');

/** YYYY-MM-DD in the person's own time zone (the day they lived it, not UTC's). */
export const localDay = (d: Date): string =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** HH:MM, 24-hour, local. Stored this way; shown as 12-hour with AM/PM. */
export const localTime = (d: Date): string => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
