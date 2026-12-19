/**
 * Example memories so the app makes sense on day one, in schema 4.
 * One person's month: Nisha, 33, a software engineer in Bengaluru, with Isha (4), Kabir (2),
 * Rohan and her parents in Mysuru. Composites in the tone of public posts (r/Mommit, r/toddlers,
 * r/CongratsLikeImFive, "kindest thing anyone said" threads); no real person's post is copied.
 * Screenshot-style images are drawn on a canvas at load time, so no image files are needed.
 * Loaded with import() only when asked for, so they stay out of everyone else's download.
 */
import type { MemoryEvent, Space } from '@evidence/core';
import { uid } from './format';
import { EXAMPLE_EVENT } from './sections';
import type { NewMemory, SaveResult } from './store';

type Img =
  | { t: 'chat'; name: string; style?: 'green' | 'blue'; msgs: ['them' | 'me', string][] }
  | { t: 'email'; from: string; subject: string; lines: string[] }
  | { t: 'tweet'; name: string; handle: string; text: string; likes: string }
  | { t: 'review'; stars: number; text: string; who: string }
  | { t: 'note'; text: string; sign: string }
  | { t: 'cert'; kicker: string; title: string; name: string; line: string }
  | { t: 'counter'; big: string; label: string; sub: string; color: string }
  // caption: what the picture shows; only the emoji is drawn.
  | { t: 'photo'; caption: string; emoji: string; colors: [string, string, string] };

interface Def {
  section: 'joys' | 'kind' | 'through';
  /** One of the example spaces, by the end of its id. */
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
  /** Kind words: who said it. */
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

/** Her own spaces. Kind Words is one of the starting four. */
const SPACE = 'example-';
const KIDS: Space = { id: SPACE + 'kids', name: 'Isha & Kabir', color: 'little', order: 0 };
const KITCHEN: Space = { id: SPACE + 'kitchen', name: 'From my kitchen', color: 'wins', order: 1 };
const GIVING: Space = { id: SPACE + 'giving', name: 'Giving back', color: 'sky', order: 3 };
const THROUGH: Space = { id: SPACE + 'through', name: 'I got through it', color: 'plum', order: 4 };
export const SAMPLE_SPACES: Space[] = [KIDS, KITCHEN, GIVING, THROUGH];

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
    body: 'Isha wore her raincoat to school. Not a cloud in the sky. She says it makes her “a superhero who doesn’t get wet.”',
    img: photo('Raincoat, zero rain', '🧥', ['#f6d365', '#fda085', '#f093a0']),
  }),
  kids({
    date: '2026-11-21',
    t: '10:15',
    people: ['Kabir'],
    body: 'Kabir said “Mumma” and “dosa” in one breath. I came first. I’m counting that as a win.',
  }),
  kids({
    date: '2026-11-23',
    t: '19:30',
    people: ['Isha', 'Kabir'],
    body: 'Bath time turned into a bubble-beard contest. Kabir won. Isha says he cheated. I laughed until I cried.',
    img: photo('Bubble beards', '🛁', ['#a1c4fd', '#c2e9fb', '#e0f7fa']),
  }),
  kids({
    date: '2026-11-25',
    t: '16:50',
    fav: true,
    people: ['Isha'],
    body: 'On the way home Isha told me she wants to be “a doctor who also makes cake.” She’s four and already has a side business.',
  }),
  kids({
    date: '2026-11-28',
    t: '09:10',
    ev: 'amma',
    people: ['Isha', 'Amma'],
    body: 'Amma taught Isha to draw a rangoli at the door. Isha’s was mostly one big yellow circle. Amma said it was the best one on the street.',
    img: photo('The best one on the street', '🌼', ['#ffe29f', '#ffa99f', '#ff719a']),
  }),
  kids({
    date: '2026-11-30',
    t: '13:00',
    fav: true,
    people: ['Rohan', 'Isha'],
    body: 'Rohan ran behind Isha’s cycle all around the park. For the last bit she rode alone. We both cheered so loud the watchman came to look.',
    img: photo('The last bit, alone', '🚲', ['#84fab0', '#8fd3f4', '#a6c1ee']),
  }),
  kids({
    date: '2026-12-01',
    t: '09:40',
    people: ['Kabir', 'Meera'],
    body: 'Kabir climbed into my lap in the middle of a work call and waved at everyone. Meera turned her camera on just to wave back.',
  }),
  kids({
    date: '2026-12-03',
    t: '20:45',
    fav: true,
    people: ['Isha'],
    body: 'Found this on my laptop after a long day. I read it ten times.',
    img: {
      t: 'note',
      text: 'MUMMA I LUV YOU. YOU MAK THE BEST DOSA IN THE WOLD',
      sign: '— Isha, 4 ♡',
    },
  }),
  kids({
    date: '2026-12-05',
    t: '11:00',
    people: ['Kabir'],
    body: 'Kabir went down the big slide by himself for the first time. Then eleven more times. He looked back at me every single time to check I saw.',
    img: photo('The big slide', '🎈', ['#ffecd2', '#fcb69f', '#ff9a8b']),
  }),
  kids({
    date: '2026-12-08',
    t: '21:10',
    people: ['Rohan'],
    body: 'Both kids asleep by 8:30. Rohan and I watched a whole episode without pausing once. It felt like a holiday.',
  }),
  kids({
    date: '2026-12-10',
    t: '07:05',
    people: ['Isha', 'Kabir'],
    body: 'Isha counted to twenty in the car and skipped seventeen. Kabir shouted “TWENTY!” at the end like he did it all.',
  }),
  kids({
    date: '2026-12-12',
    t: '10:30',
    ev: 'annualday',
    fav: true,
    people: ['Isha', 'Rohan'],
    body: 'Isha’s Annual Day. She was a sunflower, third from the left, and forgot every step. She waved at us the whole time instead. Best performance on that stage.',
    img: photo('Third sunflower from the left', '🌻', ['#f9d423', '#f6a623', '#e8743b']),
  }),
  kids({
    date: '2026-12-15',
    t: '08:05',
    people: ['Kabir', 'Isha'],
    body: 'Kabir hugged Isha goodbye at daycare all on his own. She acted like she didn’t care. Then she told everyone at pickup.',
  }),
  kids({
    date: '2026-12-17',
    t: '19:45',
    people: ['Isha', 'Kabir'],
    body: 'Isha made up a story for Kabir about a dragon who is scared of the mixer. He was asleep in four minutes. I want to remember her little voice.',
  }),

  /* From my kitchen */
  kitchen({
    date: '2026-11-20',
    t: '21:30',
    fav: true,
    tags: ['Baking'],
    body: 'Finally got the ragi cookies right. Crisp at the edges, soft in the middle. Did a small dance in front of the oven.',
    img: photo('Ragi cookies, finally', '🍪', ['#d4a373', '#e9c46a', '#f4e3c1']),
  }),
  kitchen({
    date: '2026-11-22',
    t: '12:30',
    tags: ['Cooking'],
    body: 'Made rasam the way Amma does, with the tadka right at the end. The whole flat smelled like her kitchen in Mysuru. Missed her a little.',
  }),
  kitchen({
    date: '2026-11-24',
    t: '20:00',
    tags: ['Cooking'],
    people: ['Lakshmi aunty'],
    body: 'Made extra bisi bele bath and took a box down to Lakshmi aunty. The box came back with chakli in it. That’s how our building works.',
  }),
  kitchen({
    date: '2026-11-27',
    t: '14:00',
    ev: 'amma',
    tags: ['Cooking'],
    people: ['Amma', 'Appa'],
    body: 'Amma made obbattu for Appa’s birthday. Appa ate four “just to check they were all the same.”',
    img: photo('Four, for fairness', '🥞', ['#f8b500', '#f4a261', '#e76f51']),
  }),
  kitchen({
    date: '2026-11-29',
    t: '10:30',
    people: ['Isha'],
    body: 'Isha cracked her first egg into the bowl. Only a little shell got in. We kept going.',
  }),
  kitchen({
    date: '2026-12-04',
    t: '22:10',
    tags: ['Baking'],
    body: 'Made bread after a long day. Pressing my fingers into the dough made me feel like myself again.',
  }),
  kitchen({
    date: '2026-12-06',
    t: '16:00',
    people: ['Kabir'],
    body: 'We built a biscuit house out of Marie biscuits and icing. Kabir ate the roof, so now it has a skylight.',
    img: photo('Now with a skylight', '🏠', ['#c97b63', '#e8a87c', '#f6d5b3']),
  }),
  kitchen({
    date: '2026-12-11',
    t: '20:30',
    tags: ['Baking'],
    people: ['Rohan'],
    body: 'Baked forty cupcakes for the Annual Day stall. Rohan did all the sprinkles without being asked. It meant more than he knows.',
  }),
  kitchen({
    date: '2026-12-14',
    t: '18:30',
    tags: ['Cooking'],
    people: ['Meera'],
    body: 'Tried Meera’s mother’s pulao from a voice note she sent. Mine came out a bit mushy. It was still gone in ten minutes.',
  }),
  kitchen({
    date: '2026-12-18',
    t: '08:00',
    tags: ['Breakfast'],
    body: 'Banana pancakes on a Friday, just because. The kids picked off the chocolate chips first, of course.',
    img: photo('Friday pancakes', '🍌', ['#f3d9b1', '#e0b084', '#c58b5c']),
  }),

  /* Kind Words */
  kind({
    date: '2026-11-20',
    t: '17:10',
    fav: true,
    flair: 'shout-out',
    metAt: 'Meera',
    people: ['Meera'],
    body: 'You ran that client call so calmly today. I would have panicked. So proud of you.',
    img: {
      t: 'chat',
      name: 'Meera',
      style: 'green',
      msgs: [
        ['them', 'you ran that client call so calmly today. I would have panicked'],
        ['them', 'so proud of you 🫶'],
        ['me', 'stop, I’ll cry at my desk'],
        ['them', 'cry, then go home and hug those babies'],
      ],
    },
  }),
  kind({
    date: '2026-11-25',
    t: '09:00',
    flair: 'thank-you',
    metAt: 'Lakshmi aunty',
    people: ['Lakshmi aunty'],
    body: 'Kanna, it tasted exactly like my mother’s. Thank you for thinking of an old lady.',
  }),
  kind({
    date: '2026-11-28',
    t: '20:00',
    ev: 'amma',
    fav: true,
    flair: 'proud',
    metAt: 'Amma',
    people: ['Amma'],
    body: 'You are so patient with them. I was not this patient with you. I am proud of you.',
  }),
  kind({
    date: '2026-12-02',
    t: '09:30',
    flair: 'nice-words',
    metAt: 'Arjun',
    people: ['Arjun'],
    body: 'The team trusts you because you listen first.',
    img: {
      t: 'email',
      from: 'Arjun Mehta',
      subject: 'Thank you for last week',
      lines: [
        'Hi Nisha,',
        'I wanted to put this in writing. When the outage hit, you kept everyone calm.',
        'The team trusts you because you listen first. Thank you.',
      ],
    },
  }),
  kind({
    date: '2026-12-05',
    t: '14:00',
    flair: 'thank-you',
    metAt: 'Farah',
    people: ['Farah'],
    body: 'We could not run Saturdays without you. I mean that.',
  }),
  kind({
    date: '2026-12-06',
    t: '19:00',
    flair: 'proud',
    metAt: 'Appa',
    people: ['Appa'],
    body: 'Your Amma tells everyone about you. I do too, only more quietly.',
  }),
  kind({
    date: '2026-12-09',
    t: '23:00',
    ev: 'release',
    fav: true,
    flair: 'nice-words',
    metAt: 'Meera',
    people: ['Meera'],
    body: 'Go to sleep. The bug will still be there tomorrow, and so will I. We’ll fix it together.',
  }),
  kind({
    date: '2026-12-12',
    t: '13:00',
    ev: 'annualday',
    flair: 'shout-out',
    metAt: 'Ms. Fernandes',
    people: ['Ms. Fernandes'],
    body: 'Your cupcakes were gone in fifteen minutes. Three parents asked me for your number.',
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
    metAt: 'Kavya, from Saturday class',
    people: ['Kavya'],
    body: 'Thank you didi for teaching us. I made my first website and it has my name on it.',
    img: {
      t: 'note',
      text: 'Thank you didi for teaching us. I made my first website and it has my name on it!!',
      sign: '— Kavya, Class 8',
    },
  }),

  /* Giving back */
  giving({
    date: '2026-11-19',
    t: '20:15',
    fav: true,
    tags: ['Teaching'],
    body: 'Saturday coding class at the government school. One girl stayed back to ask how I became an engineer. I saw myself at thirteen.',
  }),
  giving({
    date: '2026-11-21',
    t: '09:00',
    tags: ['Community kitchen'],
    people: ['Kabir'],
    body: 'Took Kabir to the community kitchen. He “helped” by stacking onions into a tower.',
    img: photo('Onion tower', '🧅', ['#b5c99a', '#97a97c', '#718355']),
  }),
  giving({
    date: '2026-11-24',
    t: '18:00',
    tags: ['Community kitchen'],
    body: 'Packed eighty ration kits after work. My back hurts. It was worth it.',
  }),
  giving({
    date: '2026-12-02',
    t: '19:30',
    tags: ['Neighbours'],
    body: 'Started a meal sign-up for the Reddys after their baby came. Fourteen families in our building signed up in one day.',
  }),
  giving({
    date: '2026-12-05',
    t: '12:30',
    tags: ['Community kitchen'],
    body: 'Our kitchen served 312 meals in November. I was there every Saturday.',
    img: {
      t: 'counter',
      big: '312',
      label: 'meals served',
      sub: 'Saturday community kitchen · November',
      color: '#62a8cb',
    },
  }),
  giving({
    date: '2026-12-12',
    t: '11:00',
    ev: 'annualday',
    tags: ['School'],
    body: 'The Annual Day stall raised ₹18,400 for the class library. Some of that was my cupcakes.',
    img: photo('₹18,400 for the library', '🧁', ['#ffd1dc', '#ffb7c5', '#f7a1b5']),
  }),
  giving({
    date: '2026-12-15',
    t: '17:30',
    tags: ['Neighbours'],
    people: ['Lakshmi aunty'],
    body: 'Took rasam and rice down to Lakshmi aunty, who has a fever. She asked me to stay and watch her serial for a bit, so I did.',
  }),
  giving({
    date: '2026-12-16',
    t: '18:30',
    tags: ['Neighbours'],
    people: ['Isha'],
    body: 'The blanket drive box at the gate is full. Isha gave her old pink sweater “for a girl who is cold.” I had to look away so she wouldn’t see me cry.',
  }),

  /* I Got Through It */
  through({
    date: '2026-11-23',
    t: '22:40',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'Rohan and I fought about whose turn it was for bedtime. Again. I walked around the building twice so I wouldn’t say something I’d regret.',
  }),
  through({
    date: '2026-11-28',
    t: '22:00',
    ev: 'amma',
    tags: ['Family'],
    people: ['Vikram'],
    body: 'Vikram came for Appa’s birthday lunch. Five hours in one house and no fight. We didn’t really talk either. That still counts.',
  }),
  through({
    date: '2026-12-04',
    t: '15:00',
    tags: ['Work'],
    body: 'Production went down ten minutes before my review with Arjun. I fixed it, wrote up what happened, and still picked the kids up on time.',
  }),
  through({
    date: '2026-12-08',
    t: 'night',
    ev: 'release',
    tags: ['Work'],
    body: 'Release week. Laptop open on the dining table at midnight, filter coffee gone cold. I finished anyway.',
  }),
  through({
    date: '2026-12-10',
    t: '21:45',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'Rohan and I had a big fight about money and the trip home for Sankranti. We both said sorry before bed. It isn’t fixed, but it isn’t broken.',
  }),
  through({
    date: '2026-12-11',
    t: '17:30',
    ev: 'release',
    fav: true,
    tags: ['Work'],
    body: 'The big release went out with no problems. I cried a little in the cab. Then I played the kids’ rhymes all the way home.',
  }),
  through({
    date: '2026-12-13',
    t: '20:00',
    tags: ['Family'],
    people: ['Vikram'],
    body: 'Vikram never called back about Sankranti. I’ve decided that’s his to carry, not mine.',
  }),
  through({
    date: '2026-12-17',
    t: '22:30',
    tags: ['Marriage'],
    people: ['Rohan'],
    body: 'Rohan and I sat on the balcony after the kids fell asleep and really talked, for the first time in weeks. Now we have a date night every other Friday.',
  }),
];

export const SAMPLE_EVENTS: MemoryEvent[] = [
  {
    id: 'amma',
    name: 'Amma & Appa’s visit',
    color: 'kw',
    startDate: '2026-11-26',
    endDate: '2026-11-29',
  },
  {
    id: 'release',
    name: 'Release week',
    color: 'sky',
    startDate: '2026-12-07',
    endDate: '2026-12-11',
  },
  {
    id: 'annualday',
    name: 'Isha’s Annual Day',
    color: 'wins',
    startDate: '2026-12-12',
    endDate: '2026-12-12',
  },
].map((e) => ({ ...e, id: EXAMPLE_EVENT + e.id }));

const TAG: Record<string, string> = {
  'thank-you': 'Thank you',
  'nice-words': 'Nice words',
  proud: 'Proud of you',
  'shout-out': 'Shout-outs',
  card: 'Cards & notes',
};

/** One example as a new memory of schema 4. */
export function toNew(s: Def, id: string): NewMemory {
  const quote = s.section === 'kind' && !!s.body && !s.title;
  return {
    id,
    kind: quote ? 'quote' : s.img ? 'photo' : 'note',
    title: s.title ?? '',
    text: s.body ?? '',
    tags: [...(s.flair ? [TAG[s.flair] ?? s.flair] : []), ...(s.tags ?? [])],
    people: s.people ?? [],
    spaceId: s.space ? SPACE + s.space : s.section === 'kind' ? 'kind' : THROUGH.id,
    eventId: s.ev ? EXAMPLE_EVENT + s.ev : null,
    date: s.date,
    time: s.t ?? null,
    saidBy: quote ? (s.metAt ?? null) : null,
    howWeMet: null,
    personStatus: null,
    isFavorite: !!s.fav,
    isQuiet: false,
    isExample: true,
  };
}

/**
 * Her spaces with the examples' added. A first visit (only the starting four) gets the examples'
 * five in order instead, so it reads as one person's life.
 */
export function withSampleSpaces(list: Space[]): Space[] {
  const first = list.every((s) => ['kind', 'humans', 'joys', 'wins'].includes(s.id));
  if (first) {
    const kind = list.find((s) => s.id === 'kind') ?? {
      id: 'kind',
      name: 'Kind words',
      color: 'kw',
      order: 2,
    };
    return [KIDS, KITCHEN, { ...kind, order: 2 }, GIVING, THROUGH];
  }
  const mine = list.filter((s) => !s.id.startsWith(SPACE));
  return [...mine, ...SAMPLE_SPACES.map((s, i) => ({ ...s, order: mine.length + i }))];
}

export async function loadSamples(
  create: (m: NewMemory, files: File[]) => Promise<SaveResult>,
  saveEvent: (e: MemoryEvent) => Promise<boolean>,
  setSpaces: (change: (list: Space[]) => Space[]) => Promise<boolean>,
) {
  const stop = 'Couldn’t add the examples just now. Try again.';
  // Spaces and events first, so each example arrives with its place and chapter already there.
  if (!(await setSpaces(withSampleSpaces))) throw new Error(stop);
  for (const e of SAMPLE_EVENTS) if (!(await saveEvent(e))) throw new Error(stop);
  for (const s of SAMPLES) {
    const files = s.img
      ? [
          new File([await render(s.img)], 'example.png', {
            type: 'image/png',
            lastModified: new Date(s.date).getTime(),
          }),
        ]
      : [];
    const kept = await create(toNew(s, uid()), files);
    if (!kept.ok) throw new Error(kept.error);
  }
}
