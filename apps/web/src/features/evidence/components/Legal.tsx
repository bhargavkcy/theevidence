import { DEVICE_ONLY } from '@/lib/device-only';

// shortcut: plain-language drafts written from what the app does today; have a lawyer review them,
// and add a contact address, before Myraa is offered to the public.
const UPDATED = '19 Dec 2026';

const Doc = ({ parts }: { parts: [string, string[]][] }) => (
  <article className="legal">
    <p className="legaldate">Updated {UPDATED}</p>
    {parts.map(([h, ps]) => (
      <section key={h}>
        <h2>{h}</h2>
        {ps.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </section>
    ))}
  </article>
);

export const Policy = () => (
  <Doc
    parts={[
      [
        'The short version',
        [
          'Myraa keeps what you write so you can have it back. It doesn’t sell it, show you ads, or use your memories to train AI.',
        ],
      ],
      [
        'What Myraa keeps',
        [
          DEVICE_ONLY
            ? 'Your memories, photos, recordings, spaces, tags, chapters and settings.'
            : 'Your email, your password (stored only as a scrambled hash), your name and username if you give them, and your memories, photos, recordings, spaces, tags, chapters and settings.',
        ],
      ],
      [
        'Where it lives',
        [
          DEVICE_ONLY
            ? 'Only in this browser, on this device. Nothing is sent to a server. Clearing this site’s data removes it, so download a copy now and then.'
            : 'On Myraa’s server, so you can sign in from another device. A few settings, like your passcode, stay only in the browser where you set them.',
        ],
      ],
      [
        'Who can read it',
        [
          DEVICE_ONLY
            ? 'Anyone who can open this browser. A passcode in Privacy & lock keeps Myraa closed to someone picking up the device, but it doesn’t encrypt what is stored.'
            : 'Only your account can open your memories in the app. They aren’t end-to-end encrypted, so the people who run Myraa’s server could technically read them. They don’t look unless you ask for help or the law requires it.',
        ],
      ],
      [
        'When you speak a memory',
        [
          `To turn your voice into words, the recording may go to your browser’s speech service${DEVICE_ONLY ? '' : ' or an outside AI service'}. It is used only for that. Choose Voice while recording to keep the recording and skip the words.`,
        ],
      ],
      [
        'Cookies',
        [
          DEVICE_ONLY
            ? 'None. Your memories are kept in the browser’s own storage.'
            : 'One cookie, to keep you signed in. No advertising or tracking cookies.',
        ],
      ],
      [
        'Your choices',
        [
          'Download a copy of everything at any time, from Your data. It opens without the app.',
          'Deleted memories wait in the Bin for 30 days, then they’re gone for good. Erase everything, in Your data, removes every memory and photo at once.',
          ...(DEVICE_ONLY
            ? []
            : ['Delete my account, in Your data, removes your account and everything in it for good.']),
        ],
      ],
      [
        'If this changes',
        ['You’ll see it in the app before it applies, with the date at the top of this page.'],
      ],
    ]}
  />
);

export const Terms = () => (
  <Doc
    parts={[
      [
        'Your memories are yours',
        [
          'You own what you write, record and upload. You let Myraa store it and show it back to you, and nothing more.',
        ],
      ],
      [
        'Be fair to the people in them',
        [
          'Your memories can mention other people. Keep them private, and only add photos you have the right to keep.',
        ],
      ],
      [
        'Myraa isn’t a crisis service',
        [
          'If you or someone else is in danger, call your local emergency number. Settings › Help lists free, private lines with real people.',
        ],
      ],
      [
        'Keep a copy',
        [
          'Myraa works hard to keep your memories safe, but no service is perfect. Download a copy now and then, from Your data.',
        ],
      ],
      [
        'Your account',
        DEVICE_ONLY
          ? ['There is no account: everything stays in this browser, and you look after it.']
          : [
              'Keep your password to yourself. What happens in your account is your responsibility.',
              'You can stop using Myraa at any time. Myraa may close an account used to break the law or these terms.',
            ],
      ],
      [
        'As it is',
        [
          'Myraa is offered as it is, while it grows. Features may change. If these terms change, you’ll see it in the app before they apply.',
        ],
      ],
    ]}
  />
);
