/**
 * Example memories so the app makes sense on day one, in schema 4.
 * Written as composites in the style of public posts (r/MadeMeSmile, r/stopdrinking,
 * r/getdisciplined, r/GetMotivated, Twitter kudos threads) — no real person's post is copied.
 * Screenshot-style images are drawn on a canvas at load time, so no image files are needed.
 * Loaded with import() only when asked for, so they stay out of everyone else's download.
 */
import type { MemoryEvent } from '@evidence/core';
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
  | { t: 'photo'; caption: string; emoji: string; colors: [string, string, string] };

type Example = Partial<Omit<NewMemory, 'id' | 'isExample'>> &
  Pick<NewMemory, 'kind' | 'date'> & { img?: Img };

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

/* ───────────────────────── The example memories ───────────────────────── */

export const SAMPLES: Example[] = [
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-11-21',
    text: 'My team lead said she learned something from ME. I read this one a lot.',
    tags: ['Shout-outs'],
    isFavorite: true,
    img: {
      t: 'chat',
      name: 'Riya (Team Lead)',
      msgs: [
        [
          'them',
          'Hey, I just wanted to say — the way you handled that client call today? Calm, clear, kind.',
        ],
        ['them', 'I learned something from you. Seriously.'],
        ['me', 'omg thank you 🥹'],
      ],
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2025-06-12',
    text: 'A parent wrote to me. I read this on bad teaching days.',
    tags: ['Thank you'],
    isFavorite: true,
    img: {
      t: 'email',
      from: 'Mr. Fernandes',
      subject: 'Thank you, from Arjun’s dad',
      lines: [
        'Dear Ma’am,',
        'Arjun talks about your class every single day. He used to hate maths. Now he says he wants to be an engineer.',
        'I don’t think you know how much you changed things for our family. Thank you.',
      ],
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2024-09-03',
    text: 'A stranger on the internet thanked me in public 😭',
    tags: ['Shout-outs'],
    img: {
      t: 'tweet',
      name: 'night owl dev',
      handle: '@nightowl_dev',
      text: 'shoutout to the person who answered my dumb question at 2am with zero judgement and a full example. this is why i stay in tech 🫶',
      likes: '1.2K',
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2025-02-17',
    text: 'First 5-star review as a freelancer.',
    tags: ['Reviews'],
    img: {
      t: 'review',
      stars: 5,
      text: 'Working with her felt easy. She listened, she asked good questions, and the logo is perfect. We will hire her again.',
      who: '— Client review, Bloom Bakery',
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2023-12-25',
    text: 'Nani on the phone: “You have your Nana’s kind eyes and your own brave heart.”',
    tags: ['Proud of you'],
    isFavorite: true,
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-03-04',
    text: 'The café guy remembered my name and said, “You always make my morning nicer.” I didn’t know I did that.',
    tags: ['Nice words'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2024-04-01',
    text: 'A note from a 7-year-old. Spelling and all.',
    tags: ['Cards & notes'],
    isFavorite: true,
    img: {
      t: 'note',
      text: 'To Miss Priya — you are the best teacher in the hole world. you make maths fun. I love you.',
      sign: '— Tara, age 7 ♡',
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2025-12-10',
    text: 'From my yearly review: “She is the person everyone goes to when things break.” Writing it here so I don’t forget.',
    tags: ['Nice words'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-08-30',
    text: 'Helped my neighbour aunty fill her pension form. She came back with laddoos and said “God sent you to this building.”',
    tags: ['Thank you'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2025-08-22',
    title: 'I got the job',
    text: 'After 37 applications and 9 interviews. 37!',
    tags: ['Work'],
    isFavorite: true,
    img: {
      t: 'email',
      from: 'Talent Team, Northwind',
      subject: 'We’d love to have you! 🎉',
      lines: [
        'Hi Priya,',
        'We’re so happy to offer you the role of Product Designer.',
        'Everyone you met said the same thing: you think about people first. That’s exactly what we need.',
      ],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-02-01',
    title: 'Paid off my loan',
    text: 'Four years. Lots of dal-rice. Done.',
    tags: ['Money'],
    isFavorite: true,
    img: {
      t: 'counter',
      big: '₹0',
      label: 'Education loan — fully paid',
      sub: 'Balance left',
      color: '#5E9F88',
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-04-14',
    title: 'Ran 5 km without stopping',
    text: 'In January I couldn’t run to the bus stop.',
    tags: ['Body & health'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2024-11-30',
    title: 'Finished my course',
    text: '6 months of studying after work.',
    tags: ['School'],
    img: {
      t: 'cert',
      kicker: 'Certificate of completion',
      title: 'UX Design Professional',
      name: 'Priya Sharma',
      line: 'for completing all 7 courses · November 2024',
    },
  },
  {
    kind: 'note',
    spaceId: 'wins',
    date: '2025-10-02',
    text: 'Cooked a full dinner for 8 people and nobody got sick 😂',
    tags: ['Little win'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2025-03-19',
    title: 'First time on a stage',
    text: 'My hands were shaking. I did the whole talk anyway. 40 people clapped.',
    tags: ['First time'],
  },
  {
    kind: 'note',
    spaceId: 'wins',
    date: '2026-01-30',
    text: 'Made my bed 30 days in a row. Small. Mine.',
    tags: ['Little win'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2023-05-15',
    title: 'Passed the class I failed last year',
    tags: ['School'],
    img: {
      t: 'counter',
      big: 'A',
      label: 'Organic Chemistry — final grade',
      sub: 'Semester 4 results',
      color: '#CFA248',
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-09-01',
    title: 'Moved into my own place',
    text: 'One mattress, two plates, and a lot of peace.',
    tags: ['Big win'],
  },
  {
    kind: 'photo',
    date: '2025-09-09',
    title: '100 days.',
    text: 'On day 1, I didn’t think I’d reach day 3. And if I ever slip, it won’t erase this.',
    tags: ['Quit a habit'],
    isFavorite: true,
    img: {
      t: 'counter',
      big: '100',
      label: 'days without a drink',
      sub: 'So far',
      color: '#6A9BC9',
    },
  },
  {
    kind: 'note',
    date: '2024-07-21',
    title: 'The year after Appa died',
    text: 'I didn’t think I would laugh again.\n\nThen one Sunday my cousin did his terrible copy of Appa’s sneeze, and we all laughed until we cried.\n\nI’m still sad. But I’m still here. That counts.',
    tags: ['Losing someone'],
    isFavorite: true,
  },
  {
    kind: 'note',
    date: '2025-01-08',
    text: 'Went to therapy for the first time. Sat in the car for 10 minutes first. Went in anyway.',
    tags: ['Mind & feelings'],
  },
  {
    kind: 'note',
    date: '2023-10-14',
    text: 'Six months since the breakup. Today our song came on and I just… hummed along. No tears.',
    tags: ['Heartbreak'],
  },
  {
    kind: 'photo',
    date: '2026-06-02',
    title: 'All clear',
    text: 'Two months of tests and waiting. Done.',
    tags: ['Health'],
    isFavorite: true,
    img: {
      t: 'chat',
      name: 'Dr. Mehta’s Clinic',
      msgs: [
        ['them', 'Hello Priya, your new reports are all normal 😊'],
        ['them', 'Very good recovery. See you in 6 months.'],
        ['me', 'Thank you doctor 🙏🙏'],
      ],
    },
  },
  {
    kind: 'note',
    date: '2024-03-28',
    title: 'Got laid off. Got back up.',
    text: 'Three months of “no.” Then one “yes.” Future me: the no’s end.',
    tags: ['Hard times'],
  },
  {
    kind: 'note',
    date: '2026-09-17',
    text: 'Panic attack on the metro. I did the 4-7-8 breathing like I practiced. It passed in 6 minutes. I handled it.',
    tags: ['Mind & feelings'],
  },
  {
    kind: 'photo',
    date: '2026-10-11',
    text: 'He asks “reached?” every single time. Even after 6 years.',
    tags: ['Sweet texts'],
    people: ['Arjun'],
    isFavorite: true,
    img: {
      t: 'chat',
      name: 'Arjun ❤️',
      msgs: [
        ['them', 'reached?'],
        ['me', 'yes'],
        ['them', 'good. text me when you sleep. love you idiot'],
      ],
    },
  },
  {
    kind: 'note',
    date: '2023-08-05',
    title: 'The night he drove three hours',
    text: 'I had the worst panic attack of my life in a hostel in Pune. I called him at 11pm, not even making sense.\n\nHe didn’t ask questions. He just said “stay on the phone” and drove three hours in the rain.\n\nHe sat on the floor next to me until 4am and made terrible Maggi. When we fight, I want to remember this.',
    tags: ['They showed up'],
    people: ['Arjun'],
    isFavorite: true,
  },
  {
    kind: 'photo',
    date: '2026-07-19',
    text: 'Amma. Every single day.',
    tags: ['Family'],
    people: ['Amma'],
    img: {
      t: 'chat',
      name: 'Amma',
      msgs: [
        ['them', 'Eat properly kanna. Don’t skip lunch for meetings.'],
        ['them', 'I made your favourite mango pickle. Sending with Ravi uncle 🥭'],
        ['me', 'Love you Amma'],
      ],
    },
  },
  {
    kind: 'note',
    date: '2025-05-30',
    title: 'After our worst fight',
    text: 'She left a sticky note on the fridge: “Still on your team. Always.” We talked it out that night.',
    tags: ['Making up'],
    isFavorite: true,
  },
  {
    kind: 'photo',
    date: '2024-09-14',
    text: 'Found this in my laptop bag.',
    tags: ['Kids'],
    img: {
      t: 'note',
      text: 'I love you papa you are my best frend. dont work too much ok',
      sign: '— Kabir ♡',
    },
  },
  {
    kind: 'note',
    date: '2025-12-02',
    text: 'Bruno slept on my feet all night when I had fever. Dogs just know.',
    tags: ['Pets'],
  },
  {
    kind: 'photo',
    date: '2024-02-11',
    text: 'I said I was “fine” spending my birthday alone. They did not accept that.',
    tags: ['Friends'],
    isFavorite: true,
    img: {
      t: 'chat',
      name: 'The Gang 🍕',
      style: 'blue',
      msgs: [
        ['them', 'not letting you sit alone on your birthday'],
        ['them', 'we’re outside. open the door 🎉🎂'],
        ['me', 'WHAT 😭😭'],
      ],
    },
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2023-06-05',
    title: 'Mrs. D’Souza',
    text: 'Told me my essays were “worth reading.” I still write because of that one line.',
    tags: ['Teacher'],
    howWeMet: 'in 6th grade',
    isFavorite: true,
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2023-11-18',
    title: 'The auto driver in Indiranagar',
    text: 'Saw me crying. Didn’t take money. Said, “It will pass, madam.” It did.',
    tags: ['Kind stranger'],
    howWeMet: 'on the worst day of 2023',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2024-01-10',
    title: 'Karthik',
    text: 'Taught me to test like I care. Stood up for me after my first big mistake.',
    tags: ['Coworker'],
    howWeMet: 'my first week at work',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2026-05-29',
    title: 'Nurse Anjali',
    text: 'Held my hand during the scan and talked about her cat so I wouldn’t panic.',
    tags: ['Doctor & helper'],
    howWeMet: 'during a night shift at the hospital',
    isFavorite: true,
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2025-04-22',
    title: 'u/quietbuilder',
    text: 'Wrote me a long, kind reply when I said I wanted to quit. I didn’t quit.',
    tags: ['Online friend'],
    howWeMet: 'on a Reddit thread at 3am',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2024-12-03',
    title: 'Dr. Rao',
    text: 'Wrote my recommendation letter in one day. Said, “You don’t need luck. You need a chance.”',
    tags: ['Mentor'],
    howWeMet: 'at my portfolio review',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2025-08-09',
    title: 'The lady on the train',
    text: 'Shared her lemon rice and her whole life story. I got off feeling like I had a new aunty.',
    tags: ['Kind stranger'],
    howWeMet: 'on the Chennai Express',
  },
  {
    kind: 'note',
    date: '2026-12-01',
    text: 'An app where you save screenshots of good things and play them on bad days. Wait—',
    tags: ['Things to make'],
    isFavorite: true,
  },
  {
    kind: 'note',
    date: '2026-11-14',
    text: 'What if team meetings started with “who helped you this week?”',
    tags: ['Questions'],
  },
  {
    kind: 'note',
    date: '2026-10-03',
    text: 'Essay title: “Rejections are receipts of courage.”',
    tags: ['Things to write'],
  },
  {
    kind: 'note',
    date: '2026-09-12',
    text: 'Tiffin service for students that tastes like home. Name: Amma’s Box?',
    tags: ['Business'],
  },
  {
    kind: 'note',
    date: '2026-08-06',
    text: 'Call one old friend every Sunday. Just one.',
    tags: ['Life ideas'],
  },
  {
    kind: 'note',
    date: '2026-07-21',
    text: 'Why do we say “sorry to bother you” when we ask for help we deserve?',
    tags: ['Questions'],
  },
  {
    kind: 'note',
    date: '2026-06-02',
    text: 'A “library of things” for my building. Borrow a drill, a tent, a sewing machine.',
    tags: ['Business'],
  },
  {
    kind: 'note',
    date: '2026-05-11',
    text: 'Every grown-up is just a kid who got taller and got bills.',
    tags: ['Random thoughts'],
  },
  {
    kind: 'note',
    date: '2026-04-19',
    text: 'A tiny button on my desk that plays my mom’s voice saying “you’ve got this.”',
    tags: ['Things to make'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2025-11-03',
    text: 'The sky did this for free.',
    tags: ['Pretty sights'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'Marine Drive, 6:42 pm',
      emoji: '🌅',
      colors: ['#F6C38B', '#E9897E', '#5B5F97'],
    },
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-02-14',
    text: 'The baby next door waved at me for the first time 🥹',
    tags: ['Cozy moments'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2025-07-08',
    text: 'Chai + rain + no plans.',
    tags: ['Cozy moments'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'Balcony, Sunday',
      emoji: '☕',
      colors: ['#C9D6DF', '#8FA6B8', '#52616B'],
    },
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-03-21',
    text: 'My best friend, everyone.',
    tags: ['Made me laugh'],
    img: {
      t: 'chat',
      name: 'Meera 🌻',
      msgs: [
        ['them', 'I just tripped in front of my crush'],
        ['them', 'and then I said “nice weather” 😭😭'],
        ['me', 'IT’S RAINING MEERA'],
      ],
    },
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2025-05-02',
    text: 'Found ₹500 in my old jeans. Bought mango ice cream. Life is good.',
    tags: ['Little luck'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-04-06',
    text: 'Mom’s Sunday biryani. No notes.',
    tags: ['Good food'],
    img: {
      t: 'photo',
      caption: 'Sunday lunch',
      emoji: '🍛',
      colors: ['#F7D9A8', '#E7A65B', '#A0522D'],
    },
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2024-12-28',
    title: 'Best day of the trip',
    text: 'Got lost in Hampi. Found a tiny temple. An old man gave us bananas and told us stories for an hour.',
    tags: ['Fun days'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-01-11',
    text: 'First flower on the plant I almost killed.',
    tags: ['Pretty sights'],
    img: {
      t: 'photo',
      caption: 'She lived!',
      emoji: '🌼',
      colors: ['#E6F0C8', '#B5CC7A', '#6E8B3D'],
    },
  },
  {
    kind: 'note',
    date: '2026-11-02',
    text: 'Dad never says “I love you.” He checked my car tyres before my trip and texted “drive slow.” Same thing.',
    tags: ['Family'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-10-15',
    title: 'Kept a tiny human alive today',
    text: 'Fed her, bathed her, sang the one song she likes 40 times. On two hours of sleep. That’s a win.',
    tags: ['Little win'],
  },
  {
    kind: 'note',
    date: '2026-07-30',
    title: 'Still showing up for Amma',
    text: 'Six months of being her caregiver. Some days I’m tired to my bones. But she held my hand today and said “you’re a good child.” I needed that.',
    tags: ['Hard times'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-09-20',
    text: 'My son, 9: “Papa, you’re the strongest because you’re tired and you still play with me.”',
    tags: ['Proud of you'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-06-11',
    title: 'Results day',
    text: 'Not the rank I wanted. But I passed, and I’m more than a number on a page. Writing that here so I remember it next time.',
    tags: ['School'],
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-12-17',
    time: '22:40',
    text: 'Power cut. We lit the one good candle and played antakshari with the neighbours through the wall.',
    tags: ['Home'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-12-16',
    time: '18:12',
    text: 'You made the new intern feel like she belonged on day one. That’s rarer than good design.',
    tags: ['Work'],
    people: ['Riya'],
    saidBy: 'Riya',
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-12-15',
    time: '08:20',
    text: 'Filter coffee came out exactly right. Frothy to the top. I stood there and looked at it for a minute.',
    tags: ['Food'],
    img: {
      t: 'photo',
      caption: 'Tuesday, before everything',
      emoji: '☕',
      colors: ['#EFD9BE', '#B98559', '#5A3A28'],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-12-13',
    time: '11:05',
    title: 'Drove on the highway alone',
    text: 'Both hands on the wheel, no music, 41 km. Parked badly. Still counts.',
    tags: ['Courage'],
    isFavorite: true,
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2026-12-11',
    title: 'Security Murugan anna',
    text: 'Kept my parcel inside his own cabin because it looked like rain.',
    howWeMet: 'at our building gate',
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-12-09',
    time: '16:30',
    title: 'Said “I don’t know” in a big meeting',
    text: 'Nobody laughed. Two other people said they didn’t know either.',
    tags: ['Work', 'Learning'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-12-06',
    time: 'night',
    text: 'Saw the Geminids start from the terrace. Three. I wished on all of them, just in case.',
    tags: ['Firsts'],
    img: {
      t: 'photo',
      caption: 'Terrace, wrapped in a bedsheet',
      emoji: '🌠',
      colors: ['#1B2440', '#35406B', '#7A6C9D'],
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-12-04',
    time: '21:04',
    text: 'You sound like yourself again.',
    people: ['Amma'],
    saidBy: 'Amma',
    isFavorite: true,
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-11-07',
    time: '17:45',
    eventId: 'example-diwali',
    text: 'Amma and I burnt the first batch of murukku and ate it anyway, standing at the stove.',
    tags: ['Home', 'Food'],
    people: ['Amma'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-11-08',
    time: '19:30',
    eventId: 'example-diwali',
    text: 'Every balcony on our street lit up at once. Forty diyas on ours. I counted.',
    tags: ['Home'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'Diwali, our balcony',
      emoji: '🪔',
      colors: ['#3B2346', '#A34A4A', '#F0A95B'],
    },
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-11-09',
    time: '10:15',
    eventId: 'example-diwali',
    text: 'This house is only loud when you come. Come more.',
    people: ['Paati'],
    saidBy: 'Paati',
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-10-25',
    time: '07:10',
    title: 'First 10K',
    text: 'One hour, eleven minutes. A man dressed as a banana beat me and I have made my peace with it.',
    tags: ['Health'],
    img: {
      t: 'counter',
      big: '10K',
      label: '1 hour 11 minutes',
      sub: 'Finished',
      color: '#CFA248',
    },
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-10-18',
    time: '13:20',
    text: 'Meera and I split one thali and got two free refills because she complimented the sambar.',
    tags: ['Food'],
    people: ['Meera'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-10-07',
    text: 'My mother is 71 and she did it without calling me. Whoever designed this, thank you.',
    tags: ['Work'],
    saidBy: 'A user, in a support email',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2026-09-25',
    title: 'Plumber Salim bhai',
    text: 'Came at 9 at night. Fixed it, mopped the floor, and refused extra money.',
    howWeMet: 'the week the kitchen flooded',
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-08-29',
    time: '23:15',
    eventId: 'example-flat',
    text: 'First night in the new flat. Pizza on a cardboard box table with Arjun and Meera.',
    tags: ['Home', 'Firsts'],
    people: ['Arjun', 'Meera'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'No furniture yet',
      emoji: '🍕',
      colors: ['#F4D8B0', '#DE8C5A', '#8C4A3C'],
    },
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-09-03',
    time: '06:35',
    eventId: 'example-flat',
    text: 'Found out the kitchen window gets the sunrise. Nobody told me. It wasn’t in the listing.',
    tags: ['Home'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-09-05',
    time: '15:00',
    eventId: 'example-flat',
    title: 'Put up a shelf by myself',
    text: 'It’s slightly tilted. So am I.',
    tags: ['Home'],
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-08-12',
    title: 'My design went live',
    text: 'Saw a stranger using it on the metro. Nearly tapped him on the shoulder.',
    tags: ['Work'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-07-12',
    time: '05:50',
    text: 'Missed my stop because the fields were so green. Worth the extra auto.',
    tags: ['Travel'],
    img: {
      t: 'photo',
      caption: 'Somewhere after Mandya',
      emoji: '🌾',
      colors: ['#DCE9B5', '#8DB36B', '#3F6B4B'],
    },
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2026-06-20',
    title: 'Fathima from the third floor',
    text: 'Now we have tea every Thursday. I didn’t know you could still make friends like this.',
    howWeMet: 'in the lift, both holding too many bags',
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-06-14',
    time: '20:22',
    text: 'You are my second best friend. First is Bruno.',
    people: ['Kabir'],
    saidBy: 'Kabir, age 5',
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-05-17',
    time: '14:10',
    text: 'First mangoes of the year. Ate three over the sink like an animal.',
    tags: ['Food'],
    img: {
      t: 'photo',
      caption: 'Banganapalli season',
      emoji: '🥭',
      colors: ['#FBE3A1', '#F2B544', '#C9772B'],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-05-06',
    title: 'Asked for the raise',
    text: 'Practised in the shower for a week. Said the number out loud. They said yes.',
    tags: ['Courage'],
    isFavorite: true,
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-03-15',
    time: '19:40',
    title: 'Swam one full length',
    text: 'Thirty-one years old and I finally put my face in the water.',
    tags: ['Learning'],
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2026-01-23',
    time: '06:05',
    eventId: 'example-goa',
    text: 'Goa with Arjun, Meera and Karthik. Eleven hours on a night bus and nobody fought.',
    tags: ['Travel', 'Firsts'],
    people: ['Arjun', 'Meera', 'Karthik'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2026-01-24',
    time: '18:21',
    eventId: 'example-goa',
    text: 'We stopped talking when the sun went down. All four of us. That never happens.',
    tags: ['Travel'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'Palolem, 6:21 pm',
      emoji: '🏖️',
      colors: ['#F9CF9A', '#EE8F78', '#4F6D8F'],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2026-01-25',
    time: '11:30',
    eventId: 'example-goa',
    title: 'Went past where my feet touch',
    text: 'Karthik held my hand for the first ten seconds. Then I let go.',
    tags: ['Courage'],
    people: ['Karthik'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2026-01-26',
    time: 'night',
    eventId: 'example-goa',
    text: 'I’d be so much more scared of everything if I hadn’t met you.',
    people: ['Meera'],
    saidBy: 'Meera',
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2025-11-27',
    time: '16:00',
    eventId: 'example-wedding',
    text: 'Divya’s mehendi. The artist hid my name in the pattern too, just for fun.',
    tags: ['Food'],
    people: ['Divya'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2025-11-29',
    time: '21:50',
    eventId: 'example-wedding',
    text: 'Divya walked in to the song Appa used to sing while shaving. Everyone who knew, knew.',
    tags: ['Firsts'],
    people: ['Divya', 'Appa'],
    isFavorite: true,
    img: {
      t: 'photo',
      caption: 'Divya’s wedding',
      emoji: '💐',
      colors: ['#F8D7DA', '#D98C9A', '#8A3F56'],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2025-11-30',
    eventId: 'example-wedding',
    title: 'Gave the toast without crying',
    text: 'Until the last line. The last line doesn’t count.',
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2025-09-15',
    time: '09:00',
    eventId: 'example-northwind',
    title: 'First day at Northwind',
    text: 'Got lost twice, forgot everyone’s name, and loved it.',
    tags: ['Work', 'Firsts'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2025-09-15',
    time: '18:30',
    eventId: 'example-northwind',
    text: 'You asked the question we’ve all been avoiding for a year. Keep doing that.',
    tags: ['Work'],
    people: ['Karthik'],
    saidBy: 'Karthik',
  },
  {
    kind: 'person',
    spaceId: 'humans',
    date: '2025-07-24',
    title: 'Librarian Mr. Iyer',
    text: 'Remembered a book I asked for in 2019. He had kept a note.',
    howWeMet: 'at the old city library',
  },
  {
    kind: 'note',
    spaceId: 'joys',
    date: '2024-12-27',
    time: '08:45',
    eventId: 'example-hampi',
    text: 'Breakfast by the river in Hampi. The idlis were bigger than my hand.',
    tags: ['Travel', 'Food'],
  },
  {
    kind: 'photo',
    spaceId: 'joys',
    date: '2024-12-29',
    time: '17:55',
    eventId: 'example-hampi',
    text: 'Climbed Matanga Hill for the sunset. 600 steps. A dog came with us the whole way and left without saying bye.',
    tags: ['Travel'],
    img: {
      t: 'photo',
      caption: 'Matanga Hill',
      emoji: '⛰️',
      colors: ['#F3C79A', '#C77F5B', '#6A4B52'],
    },
  },
  {
    kind: 'win',
    spaceId: 'wins',
    date: '2024-06-18',
    title: 'Read 12 books this year already',
    text: 'Two of them were comics. They count.',
    tags: ['Learning'],
  },
  {
    kind: 'quote',
    spaceId: 'kind',
    date: '2023-09-05',
    text: 'I kept one of your essays. I show it to the new batch every year.',
    people: ['Mrs. D’Souza'],
    saidBy: 'Mrs. D’Souza',
  },
];

export const SAMPLE_EVENTS: MemoryEvent[] = [
  {
    id: 'diwali',
    name: 'Diwali at home',
    color: 'wins',
    startDate: '2026-11-07',
    endDate: '2026-11-09',
  },
  {
    id: 'flat',
    name: 'The new flat',
    color: 'sky',
    startDate: '2026-08-28',
    endDate: '2026-09-06',
  },
  {
    id: 'goa',
    name: 'Goa',
    color: 'little',
    startDate: '2026-01-23',
    endDate: '2026-01-26',
  },
  {
    id: 'wedding',
    name: 'Divya’s wedding',
    color: 'kw',
    startDate: '2025-11-27',
    endDate: '2025-11-30',
  },
  {
    id: 'northwind',
    name: 'First day at Northwind',
    color: 'plum',
    startDate: '2025-09-15',
    endDate: '2025-09-15',
  },
  {
    id: 'hampi',
    name: 'Hampi trip',
    color: 'people',
    startDate: '2024-12-26',
    endDate: '2024-12-30',
  },
].map((e) => ({ ...e, id: EXAMPLE_EVENT + e.id }));

/** What an example leaves out is empty, null or false. */
const BLANK: Omit<NewMemory, 'id' | 'kind' | 'date'> = {
  title: '',
  text: '',
  tags: [],
  people: [],
  spaceId: null,
  eventId: null,
  time: null,
  saidBy: null,
  howWeMet: null,
  personStatus: null,
  isFavorite: false,
  isQuiet: false,
  isExample: true,
};

export async function loadSamples(
  create: (m: NewMemory, files: File[]) => Promise<SaveResult>,
  saveEvent: (e: MemoryEvent) => Promise<boolean>,
) {
  // Events first, so each example arrives with its chapter already there.
  for (const e of SAMPLE_EVENTS)
    if (!(await saveEvent(e))) throw new Error('Couldn’t add the examples just now. Try again.');
  for (const { img, ...example } of SAMPLES) {
    const files = img
      ? [
          new File([await render(img)], 'example.png', {
            type: 'image/png',
            lastModified: new Date(example.date).getTime(),
          }),
        ]
      : [];
    const kept = await create({ ...BLANK, ...example, id: uid() }, files);
    if (!kept.ok) throw new Error(kept.error);
  }
}
