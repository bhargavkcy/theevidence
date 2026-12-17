/**
 * Example evidence so the app makes sense on day one.
 * Written as composites in the style of public posts (r/MadeMeSmile, r/stopdrinking,
 * r/getdisciplined, r/GetMotivated, Twitter kudos threads) — no real person's post is copied.
 * Screenshot-style images are drawn on a canvas at load time, so no image files are needed.
 */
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
  flair: string | null;
  date: string;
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

/* ───────────────────────── The sample evidence ───────────────────────── */

export const SAMPLES: Def[] = [
  /* KIND WORDS */
  {
    section: 'kind',
    flair: 'shout-out',
    date: '2026-11-21',
    fav: true,
    body: 'My team lead said she learned something from ME. I read this one a lot.',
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
    section: 'kind',
    flair: 'thank-you',
    date: '2025-06-12',
    fav: true,
    body: 'A parent wrote to me. I read this on bad teaching days.',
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
    section: 'kind',
    flair: 'shout-out',
    date: '2024-09-03',
    body: 'A stranger on the internet thanked me in public 😭',
    img: {
      t: 'tweet',
      name: 'night owl dev',
      handle: '@nightowl_dev',
      text: 'shoutout to the person who answered my dumb question at 2am with zero judgement and a full example. this is why i stay in tech 🫶',
      likes: '1.2K',
    },
  },
  {
    section: 'kind',
    flair: 'review',
    date: '2025-02-17',
    body: 'First 5-star review as a freelancer.',
    img: {
      t: 'review',
      stars: 5,
      text: 'Working with her felt easy. She listened, she asked good questions, and the logo is perfect. We will hire her again.',
      who: '— Client review, Bloom Bakery',
    },
  },
  {
    section: 'kind',
    flair: 'proud',
    date: '2023-12-25',
    fav: true,
    body: 'Nani on the phone: “You have your Nana’s kind eyes and your own brave heart.”',
  },
  {
    section: 'kind',
    flair: 'nice-words',
    date: '2026-03-04',
    body: 'The café guy remembered my name and said, “You always make my morning nicer.” I didn’t know I did that.',
  },
  {
    section: 'kind',
    flair: 'card',
    date: '2024-04-01',
    fav: true,
    body: 'A note from a 7-year-old. Spelling and all.',
    img: {
      t: 'note',
      text: 'To Miss Priya — you are the best teacher in the hole world. you make maths fun. I love you.',
      sign: '— Tara, age 7 ♡',
    },
  },
  {
    section: 'kind',
    flair: 'nice-words',
    date: '2025-12-10',
    body: 'From my yearly review: “She is the person everyone goes to when things break.” Writing it here so I don’t forget.',
  },
  {
    section: 'kind',
    flair: 'thank-you',
    date: '2026-08-30',
    body: 'Helped my neighbour aunty fill her pension form. She came back with laddoos and said “God sent you to this building.”',
  },

  /* MY WINS */
  {
    section: 'wins',
    flair: 'work',
    date: '2025-08-22',
    fav: true,
    title: 'I got the job',
    body: 'After 37 applications and 9 interviews. 37!',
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
    section: 'wins',
    flair: 'money',
    date: '2026-02-01',
    fav: true,
    title: 'Paid off my loan',
    body: 'Four years. Lots of dal-rice. Done.',
    img: {
      t: 'counter',
      big: '₹0',
      label: 'Education loan — fully paid',
      sub: 'Balance left',
      color: '#5E9F88',
    },
  },
  {
    section: 'wins',
    flair: 'body',
    date: '2026-04-14',
    title: 'Ran 5 km without stopping',
    body: 'In January I couldn’t run to the bus stop.',
  },
  {
    section: 'wins',
    flair: 'school',
    date: '2024-11-30',
    title: 'Finished my course',
    body: '6 months of studying after work.',
    img: {
      t: 'cert',
      kicker: 'Certificate of completion',
      title: 'UX Design Professional',
      name: 'Priya Sharma',
      line: 'for completing all 7 courses · November 2024',
    },
  },
  {
    section: 'wins',
    flair: 'little',
    date: '2025-10-02',
    body: 'Cooked a full dinner for 8 people and nobody got sick 😂',
  },
  {
    section: 'wins',
    flair: 'first',
    date: '2025-03-19',
    title: 'First time on a stage',
    body: 'My hands were shaking. I did the whole talk anyway. 40 people clapped.',
  },
  {
    section: 'wins',
    flair: 'little',
    date: '2026-01-30',
    body: 'Made my bed 30 days in a row. Small. Mine.',
  },
  {
    section: 'wins',
    flair: 'school',
    date: '2023-05-15',
    title: 'Passed the class I failed last year',
    img: {
      t: 'counter',
      big: 'A',
      label: 'Organic Chemistry — final grade',
      sub: 'Semester 4 results',
      color: '#CFA248',
    },
  },
  {
    section: 'wins',
    flair: 'big',
    date: '2026-09-01',
    title: 'Moved into my own place',
    body: 'One mattress, two plates, and a lot of peace.',
  },

  /* I GOT THROUGH IT */
  {
    section: 'through',
    flair: 'habit',
    date: '2025-09-09',
    fav: true,
    title: '100 days.',
    body: 'On day 1, I didn’t think I’d reach day 3. And if I ever slip, it won’t erase this.',
    img: {
      t: 'counter',
      big: '100',
      label: 'days without a drink',
      sub: 'So far',
      color: '#6A9BC9',
    },
  },
  {
    section: 'through',
    flair: 'loss',
    date: '2024-07-21',
    fav: true,
    title: 'The year after Appa died',
    body: 'I didn’t think I would laugh again.\n\nThen one Sunday my cousin did his terrible copy of Appa’s sneeze, and we all laughed until we cried.\n\nI’m still sad. But I’m still here. That counts.',
  },
  {
    section: 'through',
    flair: 'mind',
    date: '2025-01-08',
    body: 'Went to therapy for the first time. Sat in the car for 10 minutes first. Went in anyway.',
  },
  {
    section: 'through',
    flair: 'heartbreak',
    date: '2023-10-14',
    body: 'Six months since the breakup. Today our song came on and I just… hummed along. No tears.',
  },
  {
    section: 'through',
    flair: 'health',
    date: '2026-06-02',
    fav: true,
    title: 'All clear',
    body: 'Two months of tests and waiting. Done.',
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
    section: 'through',
    flair: 'hard-times',
    date: '2024-03-28',
    title: 'Got laid off. Got back up.',
    body: 'Three months of “no.” Then one “yes.” Future me: the no’s end.',
  },
  {
    section: 'through',
    flair: 'mind',
    date: '2026-09-17',
    body: 'Panic attack on the metro. I did the 4-7-8 breathing like I practiced. It passed in 6 minutes. I handled it.',
  },

  /* MY PEOPLE */
  {
    section: 'loved',
    flair: 'sweet',
    date: '2026-10-11',
    fav: true,
    people: ['Arjun'],
    body: 'He asks “reached?” every single time. Even after 6 years.',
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
    section: 'loved',
    flair: 'showed-up',
    date: '2023-08-05',
    fav: true,
    people: ['Arjun'],
    title: 'The night he drove three hours',
    body: 'I had the worst panic attack of my life in a hostel in Pune. I called him at 11pm, not even making sense.\n\nHe didn’t ask questions. He just said “stay on the phone” and drove three hours in the rain.\n\nHe sat on the floor next to me until 4am and made terrible Maggi. When we fight, I want to remember this.',
  },
  {
    section: 'loved',
    flair: 'family',
    date: '2026-07-19',
    people: ['Amma'],
    body: 'Amma. Every single day.',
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
    section: 'loved',
    flair: 'making-up',
    date: '2025-05-30',
    fav: true,
    title: 'After our worst fight',
    body: 'She left a sticky note on the fridge: “Still on your team. Always.” We talked it out that night.',
  },
  {
    section: 'loved',
    flair: 'kids',
    date: '2024-09-14',
    body: 'Found this in my laptop bag.',
    img: {
      t: 'note',
      text: 'I love you papa you are my best frend. dont work too much ok',
      sign: '— Kabir ♡',
    },
  },
  {
    section: 'loved',
    flair: 'pets',
    date: '2025-12-02',
    body: 'Bruno slept on my feet all night when I had fever. Dogs just know.',
  },
  {
    section: 'loved',
    flair: 'friends',
    date: '2024-02-11',
    fav: true,
    body: 'I said I was “fine” spending my birthday alone. They did not accept that.',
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
    section: 'loved',
    flair: 'family',
    date: '2026-08-24',
    body: 'Dad doesn’t say “I love you.” He checked my car tyres before my trip. Same thing.',
  },

  /* GOOD HUMANS */
  {
    section: 'humans',
    flair: 'teacher',
    date: '2023-06-05',
    fav: true,
    title: 'Mrs. D’Souza',
    metAt: 'in 6th grade',
    body: 'Told me my essays were “worth reading.” I still write because of that one line.',
  },
  {
    section: 'humans',
    flair: 'stranger',
    date: '2023-11-18',
    title: 'The auto driver in Indiranagar',
    metAt: 'on the worst day of 2023',
    body: 'Saw me crying. Didn’t take money. Said, “It will pass, madam.” It did.',
  },
  {
    section: 'humans',
    flair: 'coworker',
    date: '2024-01-10',
    title: 'Karthik',
    metAt: 'my first week at work',
    body: 'Taught me to test like I care. Stood up for me after my first big mistake.',
  },
  {
    section: 'humans',
    flair: 'helper',
    date: '2026-05-29',
    fav: true,
    title: 'Nurse Anjali',
    metAt: 'during a night shift at the hospital',
    body: 'Held my hand during the scan and talked about her cat so I wouldn’t panic.',
  },
  {
    section: 'humans',
    flair: 'online',
    date: '2025-04-22',
    title: 'u/quietbuilder',
    metAt: 'on a Reddit thread at 3am',
    body: 'Wrote me a long, kind reply when I said I wanted to quit. I didn’t quit.',
  },
  {
    section: 'humans',
    flair: 'mentor',
    date: '2024-12-03',
    title: 'Dr. Rao',
    metAt: 'at my portfolio review',
    body: 'Wrote my recommendation letter in one day. Said, “You don’t need luck. You need a chance.”',
  },
  {
    section: 'humans',
    flair: 'stranger',
    date: '2025-08-09',
    title: 'The lady on the train',
    metAt: 'on the Chennai Express',
    body: 'Shared her lemon rice and her whole life story. I got off feeling like I had a new aunty.',
  },

  /* MY IDEAS */
  {
    section: 'ideas',
    flair: 'make',
    date: '2026-12-01',
    fav: true,
    body: 'An app where you save screenshots of good things and play them on bad days. Wait—',
  },
  {
    section: 'ideas',
    flair: 'question',
    date: '2026-11-14',
    body: 'What if team meetings started with “who helped you this week?”',
  },
  {
    section: 'ideas',
    flair: 'write',
    date: '2026-10-03',
    body: 'Essay title: “Rejections are receipts of courage.”',
  },
  {
    section: 'ideas',
    flair: 'business',
    date: '2026-09-12',
    body: 'Tiffin service for students that tastes like home. Name: Amma’s Box?',
  },
  {
    section: 'ideas',
    flair: 'life',
    date: '2026-08-06',
    body: 'Call one old friend every Sunday. Just one.',
  },
  {
    section: 'ideas',
    flair: 'question',
    date: '2026-07-21',
    body: 'Why do we say “sorry to bother you” when we ask for help we deserve?',
  },
  {
    section: 'ideas',
    flair: 'business',
    date: '2026-06-02',
    body: 'A “library of things” for my building. Borrow a drill, a tent, a sewing machine.',
  },
  {
    section: 'ideas',
    flair: 'random',
    date: '2026-05-11',
    body: 'Every grown-up is just a kid who got taller and got bills.',
  },
  {
    section: 'ideas',
    flair: 'make',
    date: '2026-04-19',
    body: 'A tiny button on my desk that plays my mom’s voice saying “you’ve got this.”',
  },

  /* HAPPY LITTLE THINGS */
  {
    section: 'joys',
    flair: 'pretty',
    date: '2025-11-03',
    fav: true,
    body: 'The sky did this for free.',
    img: {
      t: 'photo',
      caption: 'Marine Drive, 6:42 pm',
      emoji: '🌅',
      colors: ['#F6C38B', '#E9897E', '#5B5F97'],
    },
  },
  {
    section: 'joys',
    flair: 'cozy',
    date: '2026-02-14',
    body: 'The baby next door waved at me for the first time 🥹',
  },
  {
    section: 'joys',
    flair: 'cozy',
    date: '2025-07-08',
    fav: true,
    body: 'Chai + rain + no plans.',
    img: {
      t: 'photo',
      caption: 'Balcony, Sunday',
      emoji: '☕',
      colors: ['#C9D6DF', '#8FA6B8', '#52616B'],
    },
  },
  {
    section: 'joys',
    flair: 'laugh',
    date: '2026-03-21',
    body: 'My best friend, everyone.',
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
    section: 'joys',
    flair: 'luck',
    date: '2025-05-02',
    body: 'Found ₹500 in my old jeans. Bought mango ice cream. Life is good.',
  },
  {
    section: 'joys',
    flair: 'food',
    date: '2026-04-06',
    body: 'Mom’s Sunday biryani. No notes.',
    img: {
      t: 'photo',
      caption: 'Sunday lunch',
      emoji: '🍛',
      colors: ['#F7D9A8', '#E7A65B', '#A0522D'],
    },
  },
  {
    section: 'joys',
    flair: 'fun',
    date: '2024-12-28',
    title: 'Best day of the trip',
    body: 'Got lost in Hampi. Found a tiny temple. An old man gave us bananas and told us stories for an hour.',
  },
  {
    section: 'joys',
    flair: 'pretty',
    date: '2026-01-11',
    body: 'First flower on the plant I almost killed.',
    img: {
      t: 'photo',
      caption: 'She lived!',
      emoji: '🌼',
      colors: ['#E6F0C8', '#B5CC7A', '#6E8B3D'],
    },
  },

  /* A few more lives — a dad, a new parent, a caregiver, an elder, a student */
  {
    section: 'loved',
    flair: 'family',
    date: '2026-11-02',
    body: 'Dad never says “I love you.” He checked my car tyres before my trip and texted “drive slow.” Same thing.',
  },
  {
    section: 'wins',
    flair: 'little',
    date: '2026-10-15',
    title: 'Kept a tiny human alive today',
    body: 'Fed her, bathed her, sang the one song she likes 40 times. On two hours of sleep. That’s a win.',
  },
  {
    section: 'through',
    flair: 'hard-times',
    date: '2026-07-30',
    title: 'Still showing up for Amma',
    body: 'Six months of being her caregiver. Some days I’m tired to my bones. But she held my hand today and said “you’re a good child.” I needed that.',
  },
  {
    section: 'kind',
    flair: 'proud',
    date: '2026-09-20',
    body: 'My son, 9: “Papa, you’re the strongest because you’re tired and you still play with me.”',
  },
  {
    section: 'wins',
    flair: 'school',
    date: '2026-06-11',
    title: 'Results day',
    body: 'Not the rank I wanted. But I passed, and I’m more than a number on a page. Writing that here so I remember it next time.',
  },
];

export async function loadSamples(
  create: (d: Draft) => Promise<unknown>,
  onProgress?: (done: number, total: number) => void,
) {
  let done = 0;
  for (const s of SAMPLES) {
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
      section: s.section,
      flair: s.flair,
      title: s.title ?? '',
      body: s.body ?? '',
      files,
      people: s.people ?? [],
      metAt: s.metAt,
      occurredAt: s.date,
      favorite: !!s.fav,
      sample: true,
    });
    onProgress?.(++done, SAMPLES.length);
  }
}
