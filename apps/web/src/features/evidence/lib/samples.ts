/**
 * Example evidence so the app makes sense on day one.
 * Written as composites in the style of public posts (r/MadeMeSmile, r/stopdrinking,
 * r/getdisciplined, r/GetMotivated, Twitter kudos threads) — no real person's post is copied.
 * Screenshot-style images are drawn on a canvas at load time, so no image files are needed.
 */
import { changeLibrary } from './library';
import { withExtra, type EventRecord, type Library, type SpaceRecord } from './library-schema';
import { uid } from './format';
import type { Draft } from './store';
import type { SectionId } from './types';

type Img =
  | { t: 'chat'; name: string; style?: 'green' | 'blue'; msgs: ['them' | 'me', string][] }
  | { t: 'email'; from: string; subject: string; lines: string[] }
  | { t: 'tweet'; name: string; handle: string; text: string; likes: string }
  | { t: 'review'; stars: number; text: string; who: string }
  | { t: 'note'; text: string; sign: string }
  | { t: 'cert'; kicker: string; title: string; name: string; line: string }
  | { t: 'counter'; big: string; label: string; sub: string; color: string }
  | { t: 'photo'; caption: string; emoji: string; colors: [string, string, string] };

interface Def {
  section: SectionId;
  /** One of SAMPLE_SPACES, by the end of its id. */
  space?: string;
  flair?: string;
  /** Her own tags, for memories with no flair. */
  tags?: string[];
  date: string;
  /** "HH:MM" or "night". Left out when no time is known. */
  t?: string;
  /** The end of an id in SAMPLE_EVENTS. */
  ev?: string;
  title?: string;
  body?: string;
  people?: string[];
  metAt?: string;
  fav?: boolean;
  img?: Img;
}

const UI = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const HAND = '"Segoe Print", "Bradley Hand", "Comic Sans MS", cursive';

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const w of para.split(' ')) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > max && line) {
        out.push(line);
        line = w;
      } else line = test;
    }
    out.push(line);
  }
  return out;
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draws with a measuring pass first so every image is exactly as tall as it needs to be. */
function draw(
  w: number,
  paint: (ctx: CanvasRenderingContext2D, measure: boolean) => number,
): Promise<Blob> {
  const S = 2;
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return Promise.reject(new Error('This browser can’t draw the examples.'));
  const h = Math.ceil(paint(probe, true));
  const c = document.createElement('canvas');
  c.width = w * S;
  c.height = h * S;
  const ctx = c.getContext('2d');
  if (!ctx) return Promise.reject(new Error('This browser can’t draw the examples.'));
  ctx.scale(S, S);
  paint(ctx, false);
  return new Promise((res, rej) =>
    c.toBlob(
      (b) => (b ? res(b) : rej(new Error('This browser can’t draw the examples.'))),
      'image/png',
    ),
  );
}

function render(img: Img): Promise<Blob> {
  switch (img.t) {
    case 'chat': {
      const green = img.style !== 'blue';
      return draw(440, (ctx, m) => {
        ctx.font = `15px ${UI}`;
        let y = 64;
        const rows = img.msgs.map(([who, text]) => {
          const lines = wrap(ctx, text, 260);
          const bw = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 24;
          const bh = lines.length * 21 + 16;
          const r = { who, lines, bw, bh, y };
          y += bh + 8;
          return r;
        });
        const H = y + 14;
        if (m) return H;
        ctx.fillStyle = green ? '#F2EFE8' : '#FFFFFF';
        ctx.fillRect(0, 0, 440, H);
        ctx.fillStyle = green ? '#6B7A6E' : '#F6F6F6';
        ctx.fillRect(0, 0, 440, 50);
        ctx.fillStyle = green ? '#FFFFFF' : '#111111';
        ctx.font = `600 16px ${UI}`;
        ctx.fillText(img.name, green ? 56 : 220 - ctx.measureText(img.name).width / 2, 31);
        if (green) {
          ctx.fillStyle = '#ffffff55';
          ctx.beginPath();
          ctx.arc(30, 25, 14, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.font = `15px ${UI}`;
        for (const r of rows) {
          const x = r.who === 'me' ? 440 - 14 - r.bw : 14;
          ctx.fillStyle =
            r.who === 'me' ? (green ? '#E7EDE4' : '#0B84FF') : green ? '#FBFAF7' : '#E9E9EB';
          rr(ctx, x, r.y, r.bw, r.bh, green ? 9 : 17);
          ctx.fill();
          ctx.fillStyle = r.who === 'me' && !green ? '#FFFFFF' : '#1C1B19';
          r.lines.forEach((l, i) => ctx.fillText(l, x + 12, r.y + 23 + i * 21));
        }
        return H;
      });
    }
    case 'email':
      return draw(560, (ctx, m) => {
        ctx.font = `15px ${UI}`;
        const body = img.lines.flatMap((l) => [...wrap(ctx, l, 500), '']);
        const H = 118 + body.length * 22 + 10;
        if (m) return H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 560, H);
        ctx.fillStyle = '#5F6368';
        ctx.font = `13px ${UI}`;
        ctx.fillText(`From: ${img.from}`, 30, 34);
        ctx.fillStyle = '#202124';
        ctx.font = `600 20px ${UI}`;
        ctx.fillText(img.subject, 30, 70);
        ctx.fillStyle = '#E8EAED';
        ctx.fillRect(30, 88, 500, 1);
        ctx.fillStyle = '#3C4043';
        ctx.font = `15px ${UI}`;
        body.forEach((l, i) => ctx.fillText(l, 30, 122 + i * 22));
        return H;
      });
    case 'tweet':
      return draw(520, (ctx, m) => {
        ctx.font = `17px ${UI}`;
        const lines = wrap(ctx, img.text, 460);
        const H = 82 + lines.length * 25 + 46;
        if (m) return H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 520, H);
        ctx.fillStyle = '#CFD9DE';
        ctx.beginPath();
        ctx.arc(50, 46, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F1419';
        ctx.font = `700 16px ${UI}`;
        ctx.fillText(img.name, 84, 42);
        ctx.fillStyle = '#536471';
        ctx.font = `15px ${UI}`;
        ctx.fillText(img.handle, 84, 62);
        ctx.fillStyle = '#0F1419';
        ctx.font = `17px ${UI}`;
        lines.forEach((l, i) => ctx.fillText(l, 30, 104 + i * 25));
        ctx.fillStyle = '#536471';
        ctx.font = `14px ${UI}`;
        ctx.fillText(
          `♡ ${img.likes}    ↻ ${Math.round(parseFloat(img.likes) * 0.2) || 3}    💬 12`,
          30,
          H - 22,
        );
        return H;
      });
    case 'review':
      return draw(500, (ctx, m) => {
        ctx.font = `16px ${UI}`;
        const lines = wrap(ctx, img.text, 440);
        const H = 76 + lines.length * 24 + 44;
        if (m) return H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 500, H);
        ctx.fillStyle = '#F5A623';
        ctx.font = `22px ${UI}`;
        ctx.fillText('★'.repeat(img.stars) + '☆'.repeat(5 - img.stars), 30, 46);
        ctx.fillStyle = '#222';
        ctx.font = `16px ${UI}`;
        lines.forEach((l, i) => ctx.fillText(l, 30, 84 + i * 24));
        ctx.fillStyle = '#888';
        ctx.font = `13px ${UI}`;
        ctx.fillText(img.who, 30, H - 22);
        return H;
      });
    case 'note':
      return draw(440, (ctx, m) => {
        ctx.font = `24px ${HAND}`;
        const lines = wrap(ctx, img.text, 370);
        const H = 60 + lines.length * 40 + 70;
        if (m) return H;
        ctx.fillStyle = '#FFF8E6';
        ctx.fillRect(0, 0, 440, H);
        ctx.strokeStyle = '#E9DDBF';
        for (let y = 54; y < H; y += 40) {
          ctx.beginPath();
          ctx.moveTo(0, y + 8);
          ctx.lineTo(440, y + 8);
          ctx.stroke();
        }
        ctx.fillStyle = '#E8A0A8';
        ctx.fillRect(40, 0, 2, H);
        ctx.fillStyle = '#26408B';
        ctx.font = `24px ${HAND}`;
        lines.forEach((l, i) => ctx.fillText(l, 56, 60 + i * 40));
        ctx.textAlign = 'right';
        ctx.fillText(img.sign, 410, H - 26);
        ctx.textAlign = 'left';
        return H;
      });
    case 'cert':
      return draw(600, (_ctx, m) => {
        const H = 400;
        if (m) return H;
        const ctx = _ctx;
        ctx.fillStyle = '#FBF7EE';
        ctx.fillRect(0, 0, 600, H);
        ctx.strokeStyle = '#C9A64B';
        ctx.lineWidth = 3;
        ctx.strokeRect(18, 18, 564, H - 36);
        ctx.lineWidth = 1;
        ctx.strokeRect(28, 28, 544, H - 56);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8A6516';
        ctx.font = `600 13px ${UI}`;
        ctx.fillText(img.kicker.toUpperCase().split('').join(' '), 300, 92);
        ctx.fillStyle = '#222';
        ctx.font = `30px ${SERIF}`;
        ctx.fillText(img.title, 300, 150);
        ctx.fillStyle = '#666';
        ctx.font = `14px ${UI}`;
        ctx.fillText('is proudly presented to', 300, 196);
        ctx.fillStyle = '#1C1B19';
        ctx.font = `italic 36px ${SERIF}`;
        ctx.fillText(img.name, 300, 250);
        ctx.fillStyle = '#666';
        ctx.font = `14px ${UI}`;
        ctx.fillText(img.line, 300, 300);
        ctx.fillStyle = '#C9A64B';
        ctx.beginPath();
        ctx.arc(300, 338, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.textAlign = 'left';
        return H;
      });
    case 'counter':
      return draw(420, (ctx, m) => {
        const H = 420;
        if (m) return H;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 420, H);
        ctx.textAlign = 'center';
        ctx.fillStyle = '#8E8E93';
        ctx.font = `600 13px ${UI}`;
        ctx.fillText(img.sub.toUpperCase(), 210, 70);
        ctx.strokeStyle = img.color;
        ctx.lineWidth = 10;
        ctx.beginPath();
        ctx.arc(210, 205, 92, -Math.PI / 2, Math.PI * 1.5);
        ctx.stroke();
        ctx.fillStyle = '#111';
        ctx.font = `700 58px ${UI}`;
        ctx.fillText(img.big, 210, 225);
        ctx.fillStyle = '#333';
        ctx.font = `600 19px ${UI}`;
        ctx.fillText(img.label, 210, 350);
        ctx.textAlign = 'left';
        return H;
      });
    case 'photo':
      return draw(600, (ctx, m) => {
        const H = 440;
        if (m) return H;
        const g = ctx.createLinearGradient(0, 0, 600, H);
        g.addColorStop(0, img.colors[0]);
        g.addColorStop(0.55, img.colors[1]);
        g.addColorStop(1, img.colors[2]);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 600, H);
        ctx.font = `120px ${UI}`;
        ctx.textAlign = 'center';
        ctx.fillText(img.emoji, 300, 230);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,.35)';
        ctx.shadowBlur = 10;
        ctx.font = `600 22px ${UI}`;
        ctx.fillText(img.caption, 28, H - 30);
        ctx.shadowBlur = 0;
        return H;
      });
  }
}

/* ───────────────────────── The sample evidence ─────────────────────────
 * One person, one month (19 Nov – 18 Dec 2026), 50 memories, so a first look feels like a life, not a pile.
 *
 * Nisha, 33. A software engineer on a busy team, near Austin, Texas, in a quiet neighbourhood
 * (Cedar Hollow) in a four-bedroom house. Two children: Isha, 4, and Kabir, 2. Married to Rohan;
 * they love each other and argue a lot lately. Close to her mom and dad (Houston), distant from her
 * brother Vik. Her colleague Lauren is the sister she chose. Empathetic, bakes to unwind, cooks for
 * her family, and gives her Saturdays to the neighbourhood food pantry.
 */

/** Her own spaces, besides Kind Words and I Got Through It. */
const SPACE = 'example-';
const KIDS = { id: SPACE + 'kids', name: 'Isha & Kabir', c: 'little' };
const KITCHEN = { id: SPACE + 'kitchen', name: 'From my kitchen', c: 'wins' };
const GIVING = { id: SPACE + 'giving', name: 'Giving back', c: 'sky' };
export const SAMPLE_SPACES: SpaceRecord[] = [KIDS, KITCHEN, GIVING];
/** The spaces a first visit shows, in order. */
const FIRST_SPACES: SpaceRecord[] = [
  KIDS,
  KITCHEN,
  { id: 'kind', name: 'Kind Words', c: 'kw' },
  GIVING,
  { id: 'through', name: 'I Got Through It', c: 'stone' },
];

const kids = (d: Omit<Def, 'section' | 'space'>): Def => ({ ...d, section: 'joys', space: 'kids' });
const kitchen = (d: Omit<Def, 'section' | 'space'>): Def => ({
  ...d,
  section: 'joys',
  space: 'kitchen',
});
const giving = (d: Omit<Def, 'section' | 'space'>): Def => ({
  ...d,
  section: 'joys',
  space: 'giving',
});
const kind = (d: Omit<Def, 'section'>): Def => ({ ...d, section: 'kind' });
const through = (d: Omit<Def, 'section'>): Def => ({ ...d, section: 'through' });
const photo = (caption: string, emoji: string, colors: [string, string, string]): Img => ({
  t: 'photo',
  caption,
  emoji,
  colors,
});

export const SAMPLES: Def[] = [
  /* Isha & Kabir */
  kids({
    date: '2026-11-19',
    t: '07:40',
    people: ['Isha'],
    body: 'Isha insisted on her rain boots for school. It was 74 and sunny.',
    img: photo('Rain boots, zero rain', '🥾', ['#f6d365', '#fda085', '#f093a0']),
  }),
  kids({
    date: '2026-11-21',
    t: '10:15',
    people: ['Kabir'],
    body: 'Kabir said “Mama” and then “cookie” in the same breath. He knows his priorities.',
  }),
  kids({
    date: '2026-11-23',
    t: '19:30',
    people: ['Isha', 'Kabir'],
    body: 'Bath time became a bubble beard contest. Kabir won. Isha says it was rigged.',
    img: photo('Bubble beards', '🛁', ['#a1c4fd', '#c2e9fb', '#e0f7fa']),
  }),
  kids({
    date: '2026-11-25',
    t: '16:50',
    fav: true,
    people: ['Isha'],
    body: 'Isha told her teacher she wants to be “a doctor who bakes.” Seems fair.',
  }),
  kids({
    date: '2026-11-28',
    t: '09:10',
    tags: ['Weekend'],
    body: 'Pancakes shaped like their initials. Isha’s “I” was just a line and she still clapped.',
  }),
  kids({
    date: '2026-11-30',
    t: '13:00',
    fav: true,
    people: ['Rohan', 'Isha'],
    body: 'Rohan ran down our whole street behind Isha on the balance bike. She did the last bit alone.',
    img: photo('Down the street, alone', '🚲', ['#84fab0', '#8fd3f4', '#a6c1ee']),
  }),
  kids({
    date: '2026-12-01',
    t: '09:40',
    people: ['Kabir', 'Lauren'],
    body: 'Kabir climbed into my lap during standup and waved at everyone. Lauren unmuted just to wave back.',
  }),
  kids({
    date: '2026-12-03',
    t: '20:45',
    fav: true,
    people: ['Isha'],
    body: 'Found this on my laptop keyboard after a long day.',
    img: {
      t: 'note',
      text: 'MAMA I LUV YOU. YOU MAK THE BEST COOKEES IN THE WOLD',
      sign: '— Isha, 4 ♡',
    },
  }),
  kids({
    date: '2026-12-05',
    t: '11:00',
    people: ['Kabir'],
    body: 'First time Kabir went down the big slide by himself. Then eleven more times.',
    img: photo('The big slide', '🎈', ['#ffecd2', '#fcb69f', '#ff9a8b']),
  }),
  kids({
    date: '2026-12-08',
    t: '21:10',
    people: ['Rohan'],
    body: 'Both kids asleep by 8:30. Rohan and I watched a whole episode without pausing it once.',
  }),
  kids({
    date: '2026-12-10',
    t: '07:05',
    people: ['Isha', 'Kabir'],
    body: 'Isha counted to 20 in the car and skipped 17. Kabir shouted “TWENTY” at the end like he’d done it all.',
  }),
  kids({
    date: '2026-12-13',
    t: '15:30',
    fav: true,
    tags: ['Christmas'],
    body: 'We put the tree up. Nearly every ornament is on the bottom three branches. It’s perfect.',
    img: photo('Bottom-heavy and perfect', '🎄', ['#134e5e', '#3a7a5c', '#71b280']),
  }),
  kids({
    date: '2026-12-15',
    t: '08:05',
    people: ['Kabir', 'Isha'],
    body: 'Kabir hugged Isha goodbye at daycare without being asked. She pretended not to care, then told everyone at pickup.',
  }),
  kids({
    date: '2026-12-17',
    t: '19:45',
    people: ['Isha', 'Kabir'],
    body: 'Isha “read” Kabir a story she made up, about a dragon who’s scared of the vacuum. He was asleep in four minutes.',
  }),

  /* From my kitchen */
  kitchen({
    date: '2026-11-20',
    t: '21:30',
    fav: true,
    tags: ['Baking'],
    body: 'Finally got the brown butter chocolate chip cookies right. Crisp at the edges, soft in the middle.',
    img: photo('Brown butter, finally', '🍪', ['#d4a373', '#e9c46a', '#f4e3c1']),
  }),
  kitchen({
    date: '2026-11-22',
    t: '12:30',
    tags: ['Cooking'],
    body: 'Sunday dal and rice. The whole house smelled like Mom’s kitchen.',
  }),
  kitchen({
    date: '2026-11-24',
    t: '20:00',
    tags: ['Baking'],
    people: ['Mrs. Alvarez'],
    body: 'A double batch of pumpkin bread: one loaf for us, one for Mrs. Alvarez next door.',
  }),
  kitchen({
    date: '2026-11-26',
    t: '14:00',
    ev: 'thanksgiving',
    tags: ['Baking'],
    people: ['Dad'],
    body: 'The pie table: pecan, pumpkin and Mom’s chai-spiced apple. Dad had a slice of each “to be fair.”',
    img: photo('Three pies, one dad', '🍰', ['#f8b500', '#f4a261', '#e76f51']),
  }),
  kitchen({
    date: '2026-11-29',
    t: '10:30',
    people: ['Isha'],
    body: 'Isha cracked her first egg into the bowl. Only a little shell. We kept going.',
  }),
  kitchen({
    date: '2026-12-04',
    t: '22:10',
    tags: ['Baking'],
    body: 'Focaccia after a long day. Pressing dimples into the dough with my fingers fixes more than it should.',
  }),
  kitchen({
    date: '2026-12-06',
    t: '16:00',
    people: ['Kabir'],
    body: 'Gingerbread house. Kabir ate the roof, so now it has a skylight.',
    img: photo('Now with a skylight', '🏠', ['#c97b63', '#e8a87c', '#f6d5b3']),
  }),
  kitchen({
    date: '2026-12-11',
    t: '20:30',
    tags: ['Baking'],
    people: ['Rohan'],
    body: 'Six dozen sugar cookies for tomorrow’s bake sale. Rohan did all the sprinkles without being asked.',
  }),
  kitchen({
    date: '2026-12-14',
    t: '18:30',
    tags: ['Cooking'],
    people: ['Lauren'],
    body: 'Tried Lauren’s grandma’s tamale recipe. Mine came out lumpy and were still gone in ten minutes.',
  }),
  kitchen({
    date: '2026-12-18',
    t: '08:00',
    tags: ['Baking'],
    body: 'Cinnamon rolls on a Friday, just because. The kids ate the icing first, obviously.',
    img: photo('Friday cinnamon rolls', '🥐', ['#f3d9b1', '#e0b084', '#c58b5c']),
  }),

  /* Kind Words */
  kind({
    date: '2026-11-20',
    t: '17:10',
    fav: true,
    flair: 'shout-out',
    metAt: 'Lauren',
    people: ['Lauren'],
    body: 'You carried that incident review today. Calm, clear, no blame. I’m so proud of you.',
    img: {
      t: 'chat',
      name: 'Lauren',
      style: 'blue',
      msgs: [
        [
          'them',
          'you carried that incident review today. calm, clear, no blame. I’m so proud of you',
        ],
        ['me', 'stop, I’ll cry at my desk'],
        ['them', 'cry, then go home and hug those babies 💛'],
      ],
    },
  }),
  kind({
    date: '2026-11-25',
    t: '09:00',
    flair: 'thank-you',
    metAt: 'Mrs. Alvarez',
    people: ['Mrs. Alvarez'],
    body: 'Mija, that pumpkin bread tasted like my mother’s. Thank you.',
  }),
  kind({
    date: '2026-11-27',
    t: '20:00',
    ev: 'thanksgiving',
    fav: true,
    flair: 'proud',
    metAt: 'Mom',
    people: ['Mom'],
    body: 'You are so patient with them. I see how hard you work, and I am proud of you.',
  }),
  kind({
    date: '2026-12-02',
    t: '09:30',
    flair: 'nice-words',
    metAt: 'Mike',
    people: ['Mike'],
    body: 'The team trusts you because you listen first.',
    img: {
      t: 'email',
      from: 'Mike Torres',
      subject: 'Thank you for last week',
      lines: [
        'Nisha,',
        'I wanted to put this in writing. The way you ran the incident review kept everyone calm and honest.',
        'The team trusts you because you listen first. Thank you.',
      ],
    },
  }),
  kind({
    date: '2026-12-05',
    t: '14:00',
    flair: 'thank-you',
    metAt: 'Denise',
    people: ['Denise'],
    body: 'We couldn’t run Saturdays without you. I mean that.',
  }),
  kind({
    date: '2026-12-06',
    t: '19:00',
    flair: 'proud',
    metAt: 'Dad',
    people: ['Dad'],
    body: 'Your mother tells everyone about you. So do I, quietly.',
  }),
  kind({
    date: '2026-12-09',
    t: '23:00',
    ev: 'release',
    fav: true,
    flair: 'nice-words',
    metAt: 'Lauren',
    people: ['Lauren'],
    body: 'We’re sisters now. That’s just how it is.',
  }),
  kind({
    date: '2026-12-12',
    t: '13:00',
    ev: 'bakesale',
    flair: 'shout-out',
    metAt: 'Ms. Carter',
    people: ['Ms. Carter'],
    body: 'Your sugar cookies sold out first. The kids keep asking for the recipe.',
  }),
  kind({
    date: '2026-12-14',
    t: '21:30',
    fav: true,
    flair: 'nice-words',
    metAt: 'Rohan',
    people: ['Rohan'],
    body: 'I know I’ve been short with you lately. You’re holding all of us together, and I see it.',
  }),
  kind({
    date: '2026-12-16',
    t: '15:20',
    flair: 'card',
    metAt: 'A family from the pantry',
    body: 'Thank you for the warm food and the cookies for my boys.',
    img: {
      t: 'note',
      text: 'Thank you for the warm food and the cookies for my boys. God bless you and your family.',
      sign: '— a family from Saturday',
    },
  }),

  /* Giving back */
  giving({
    date: '2026-11-19',
    t: '20:15',
    fav: true,
    tags: ['Teaching'],
    body: 'Taught a free intro-to-coding hour at the library. One girl stayed after to ask how I became an engineer.',
  }),
  giving({
    date: '2026-11-21',
    t: '09:00',
    tags: ['Food pantry'],
    people: ['Kabir'],
    body: 'Sorted produce at the Cedar Hollow food pantry. Kabir “helped” by stacking potatoes.',
    img: photo('Potato tower', '🥔', ['#b5c99a', '#97a97c', '#718355']),
  }),
  giving({
    date: '2026-11-24',
    t: '18:00',
    tags: ['Food pantry'],
    body: 'Packed 60 Thanksgiving boxes with the pantry crew after work. My back hurts. Worth it.',
  }),
  giving({
    date: '2026-12-02',
    t: '19:30',
    tags: ['Neighbours'],
    body: 'Started a meal train for the Nguyens after their baby came. Fourteen neighbours signed up in a day.',
  }),
  giving({
    date: '2026-12-05',
    t: '12:30',
    tags: ['Food pantry'],
    body: 'Our pantry served 312 meals in November. I was there every Saturday.',
    img: {
      t: 'counter',
      big: '312',
      label: 'meals served',
      sub: 'Cedar Hollow pantry · November',
      color: '#62a8cb',
    },
  }),
  giving({
    date: '2026-12-12',
    t: '11:00',
    ev: 'bakesale',
    tags: ['School'],
    body: 'The Little Oaks bake sale raised $640 for the classroom reading corner.',
    img: photo('$640 for the reading corner', '🧁', ['#ffd1dc', '#ffb7c5', '#f7a1b5']),
  }),
  giving({
    date: '2026-12-15',
    t: '17:30',
    tags: ['Neighbours'],
    people: ['Mrs. Alvarez'],
    body: 'Took soup and a loaf of bread to Mrs. Alvarez, who has the flu. She waved me in to watch her show for a bit.',
  }),
  giving({
    date: '2026-12-16',
    t: '18:30',
    tags: ['Neighbours'],
    people: ['Isha'],
    body: 'The coat drive boxes are full. Isha put in her old pink jacket “for a girl who is cold.”',
  }),

  /* I Got Through It */
  through({
    date: '2026-11-23',
    t: '22:40',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'Rohan and I argued about whose turn it was to do bedtime. Again. I walked around the block instead of saying the thing I’d regret.',
  }),
  through({
    date: '2026-11-27',
    t: '22:00',
    ev: 'thanksgiving',
    tags: ['Family'],
    people: ['Vik'],
    body: 'Vik and I were in the same house for six hours and didn’t fight. We didn’t really talk either. That still counts.',
  }),
  through({
    date: '2026-12-04',
    t: '15:00',
    tags: ['Work'],
    body: 'Prod went down twenty minutes before my one-to-one. Rolled back, wrote it up, still picked the kids up on time.',
  }),
  through({
    date: '2026-12-08',
    t: 'night',
    ev: 'release',
    tags: ['Work'],
    body: 'Release week. Laptop open on the kitchen counter at midnight, cold chai beside it. Shipped anyway.',
  }),
  through({
    date: '2026-12-10',
    t: '21:45',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'A big fight with Rohan about money and the holidays. We both said sorry before bed. Not fixed, but not broken.',
  }),
  through({
    date: '2026-12-11',
    t: '17:30',
    ev: 'release',
    fav: true,
    tags: ['Work'],
    body: 'The release is out with zero rollbacks. I cried a little in the car, then put on the kids’ playlist and drove home.',
  }),
  through({
    date: '2026-12-13',
    t: '20:00',
    tags: ['Family'],
    people: ['Vik'],
    body: 'Vik didn’t call back about Christmas. I decided that one is his to carry, not mine.',
  }),
  through({
    date: '2026-12-17',
    t: '22:30',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'Rohan and I sat on the back porch after the kids slept and actually talked, for the first time in weeks. Date night every other Friday, starting now.',
  }),
];

const EVENT = 'example-';
/** Raise when the examples change: an older set still in place is swapped once. */
export const SAMPLES_SET = 2;
export const SAMPLE_EVENTS: EventRecord[] = [
  {
    id: 'thanksgiving',
    name: 'Thanksgiving at Mom & Dad’s',
    c: 'kw',
    from: '2026-11-26',
    to: '2026-11-27',
  },
  { id: 'release', name: 'Release week', c: 'sky', from: '2026-12-07', to: '2026-12-11' },
  {
    id: 'bakesale',
    name: 'Little Oaks bake sale',
    c: 'wins',
    from: '2026-12-12',
    to: '2026-12-12',
  },
].map((e) => ({ ...e, id: EVENT + e.id }));

/** The library without the examples' spaces, events, times and other details. */
export const withoutSamples = (lib: Library, ids: string[]): Library => {
  const spaces = lib.spaces.filter((s) => !s.id.startsWith(SPACE));
  // A first visit's spaces were put there by the examples: without them she gets the usual ones.
  const onlyFirst =
    spaces.length === 2 && spaces.every((s) => s.id === 'kind' || s.id === 'through');
  return {
    ...lib,
    spaces: onlyFirst && lib.spaces.length !== spaces.length ? [] : spaces,
    events: lib.events.filter((e) => !e.id.startsWith(EVENT)),
    extras: Object.fromEntries(
      Object.entries(lib.extras)
        .filter(([id]) => !ids.includes(id))
        // One of her own memories may have been put in an example event or space.
        .map(([id, { e, s, ...x }]) => [
          id,
          {
            ...x,
            ...(e && !e.startsWith(EVENT) ? { e } : {}),
            ...(s !== undefined && !s?.startsWith(SPACE) ? { s } : {}),
          },
        ]),
    ),
  };
};

/** Take the examples away, and everything saved about them. */
export async function unloadSamples(remove: () => Promise<string[]>) {
  const ids = await remove();
  if (ids.length) await changeLibrary((lib) => withoutSamples(lib, ids));
}

export async function loadSamples(
  create: (d: Draft) => Promise<unknown>,
  onProgress?: (done: number, total: number) => void,
) {
  let done = 0;
  const list = SAMPLES.map((s) => ({ ...s, id: uid() }));
  // In one go and first, so each example appears with its time and event already right.
  const detailed = await changeLibrary((lib) =>
    list
      .filter((s) => s.t || s.ev || s.space)
      .reduce(
        (l, s) =>
          withExtra(l, s.id, {
            t: s.t,
            e: s.ev && EVENT + s.ev,
            s: s.space && SPACE + s.space,
          }),
        {
          ...lib,
          spaces: lib.spaces.length
            ? [...lib.spaces.filter((s) => !s.id.startsWith(SPACE)), ...SAMPLE_SPACES]
            : FIRST_SPACES,
          events: [...lib.events.filter((e) => !e.id.startsWith(EVENT)), ...SAMPLE_EVENTS],
        },
      ),
  );
  if (!detailed) throw new Error('Couldn’t add the examples just now. Try again.');
  for (const s of list) {
    const files: File[] = [];
    if (s.img) {
      const blob = await render(s.img);
      files.push(
        new File([blob], `${s.section}-example.png`, {
          type: 'image/png',
          lastModified: new Date(s.date).getTime(),
        }),
      );
    }
    await create({
      id: s.id,
      section: s.section,
      flair: s.flair ?? null,
      flairs: s.tags,
      title: s.title ?? '',
      body: s.body ?? '',
      files,
      people: s.people ?? [],
      metAt: s.metAt,
      occurredAt: s.date,
      favorite: !!s.fav,
      sample: true,
    });
    onProgress?.(++done, list.length);
  }
}
