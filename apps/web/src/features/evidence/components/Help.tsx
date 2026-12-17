import { Sheet } from './Sheet';

/** tel: links where there's a diallable number, so one tap calls. */
const LINES = [
  {
    where: 'India',
    name: 'Tele-MANAS',
    how: '14416',
    tel: '14416',
    note: 'Free, 24/7, many languages',
  },
  {
    where: 'India',
    name: 'iCall (TISS)',
    how: '9152987821',
    tel: '9152987821',
    note: 'Mon–Sat, 8am–10pm',
  },
  {
    where: 'United States',
    name: '988 Suicide & Crisis Lifeline',
    how: 'Call or text 988',
    tel: '988',
    note: '24/7',
  },
  { where: 'UK & Ireland', name: 'Samaritans', how: '116 123', tel: '116123', note: 'Free, 24/7' },
  {
    where: 'Anywhere else',
    name: 'Find a Helpline',
    how: 'findahelpline.com',
    href: 'https://findahelpline.com',
    note: 'Free, confidential lines worldwide',
  },
];

const SAFETY = [
  { where: 'India', name: 'Women Helpline', how: '181', tel: '181', note: '24/7' },
  { where: 'India', name: 'Emergency', how: '112', tel: '112', note: 'Police / ambulance' },
  {
    where: 'United States',
    name: 'Domestic Violence Hotline',
    how: '1-800-799-7233',
    tel: '18007997233',
    note: 'or text START to 88788',
  },
  {
    where: 'UK',
    name: 'National Domestic Abuse Helpline',
    how: '0808 2000 247',
    tel: '08082000247',
    note: 'Free, 24/7',
  },
];

function Line({
  l,
}: {
  l: { where: string; name: string; how: string; note: string; tel?: string; href?: string };
}) {
  return (
    <li>
      <span className="help-where">{l.where}</span>
      <strong>{l.name}</strong>
      {l.href ? (
        <a href={l.href} target="_blank" rel="noreferrer">
          {l.how}
        </a>
      ) : l.tel ? (
        <a className="help-how" href={`tel:${l.tel}`}>
          {l.how}
        </a>
      ) : (
        <span className="help-how">{l.how}</span>
      )}
      <small>{l.note}</small>
    </li>
  );
}

/** A moral floor, not a feature. */
export function Help({ onClose }: { onClose: () => void }) {
  return (
    <Sheet label="Need to talk to someone?" onClose={onClose} className="help">
      <h2 className="display sheet-title">You don’t have to carry it alone.</h2>
      <p className="help-lede">
        If you’re thinking about ending your life, or just can’t carry today, please talk to
        someone. These lines are free and confidential. Tap a number to call. If you’re in immediate
        danger, call your local emergency number.
      </p>
      <ul className="help-list">
        {LINES.map((l) => (
          <Line key={l.where + l.name} l={l} />
        ))}
      </ul>
      <h3 className="help-h">If you feel unsafe with someone you love</h3>
      <p className="help-lede">
        Fights are normal. Fear isn’t. Good memories never mean you have to stay somewhere that
        hurts you. These lines are for anyone — any gender.
      </p>
      <ul className="help-list">
        {SAFETY.map((l) => (
          <Line key={l.where + l.name} l={l} />
        ))}
      </ul>
      <p className="help-foot display">Reaching out is evidence too. It takes courage.</p>
    </Sheet>
  );
}
