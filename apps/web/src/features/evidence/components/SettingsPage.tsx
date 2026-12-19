import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { plainMessage } from '@evidence/api-client';
import { API_ERROR } from '@evidence/constants';
import {
  PasswordChangeSchema,
  UsernameSchema,
  type DeletedMemory,
  type User,
} from '@evidence/validation';
import { api } from '@/lib/api';
import { ANDROID_APK_URL, IPHONE_STEPS, phoneApp } from '@/lib/android-app';
import { DEVICE_ONLY } from '@/lib/device-only';
import { useEvidence } from '../lib/context';
import { unwrap } from '../lib/db';
import { exportEverything, parseImportZip } from '../lib/exportZip';
import { dateOf, gist, isoDay, newestFirst, stamp, toMem } from '../lib/memory';
import { saveSetting } from '../lib/account';
import {
  hashPin,
  openSettings,
  settingsSubOf,
  type SettingsSub,
  setSettings, useRemember, useSettings, type Settings } from '../lib/settings';
import { useStore } from '../lib/store';
import { useMedia } from '../lib/useMedia';
import { Dot, Icon } from './Icons';
import { Policy, Terms } from './Legal';
import { actionRow, Tag } from './lists';
import { SpaceMenuButton } from './Shell';

const Group = ({
  title,
  about,
  children,
}: {
  title?: string;
  about?: string;
  children: ReactNode;
}) => (
  <section className="sgroup">
    {title && <h2>{title}</h2>}
    {about && <p>{about}</p>}
    <div className="rows">{children}</div>
  </section>
);
const Row = ({
  title,
  about,
  tap = false,
  children,
}: {
  title: ReactNode;
  about?: ReactNode;
  /** The whole row works its one switch. */
  tap?: boolean;
  children?: ReactNode;
}) => {
  const Box = tap ? 'label' : 'div';
  return (
    <Box className={`row${tap ? ' tap' : ''}`}>
      <span className="grow">
        <b>{title}</b>
        {about && (typeof about === 'string' ? <small>{about}</small> : about)}
      </span>
      {children}
    </Box>
  );
};
const Switch = ({ on, label, set }: { on: boolean; label: string; set: (v: boolean) => void }) => (
  <button
    className="switch"
    type="button"
    role="switch"
    aria-checked={on}
    aria-label={label}
    onClick={() => set(!on)}
  />
);

/** A passcode is asked for when the app opens. It is stored only as a hash, on this device. */
function Passcode() {
  const { lockHash } = useSettings();
  const { say } = useEvidence();
  const [asking, setAsking] = useState(false);
  const [pin, setPin] = useState('');
  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (pin.length < 4) return;
    setSettings({ lockHash: await hashPin(pin) });
    setPin('');
    setAsking(false);
    say('Passcode on. It will be asked for next time.');
  };
  return (
    <Row
      title="Lock with a passcode"
      tap={!asking || !!lockHash}
      about={
        asking && !lockHash ? (
          <form className="pinform" onSubmit={(e) => void save(e)}>
            <input
              autoFocus
              className="minput"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={8}
              aria-label="New passcode, 4 to 8 digits"
              placeholder="4 to 8 digits"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
            />
            <button className="btn ghost" type="submit" disabled={pin.length < 4}>
              Set
            </button>
          </form>
        ) : (
          'Ask for a passcode when Myraa opens on this device.'
        )
      }
    >
      <Switch
        on={!!lockHash || asking}
        label="Lock with a passcode"
        set={(on) => {
          setAsking(on);
          if (!on) setSettings({ lockHash: null });
        }}
      />
    </Row>
  );
}

/** Name, username, email and password. With no backend only the name means anything. */
function Account() {
  const s = useSettings();
  const { say } = useEvidence();
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState('');
  const [userError, setUserError] = useState('');
  const [pw, setPw] = useState(false);
  const [pwError, setPwError] = useState('');
  useEffect(() => {
    void api.auth.me().then((r) => {
      if (!r.ok) return;
      setUser(r.data);
      setUsername(r.data.username ?? '');
    });
  }, []);

  const saveName = async (v: string) => {
    const name = v.trim();
    if (!name || !user || name === user.name) return;
    const r = await api.users.update({ name });
    if (r.ok) setUser(r.data);
    else say('Couldn’t save your name just now. Try again.', null, 'warn');
  };
  const saveUsername = async () => {
    const want = UsernameSchema.safeParse(username);
    if (!want.success) return setUserError('Use 3 to 30 letters, numbers, dots or underscores.');
    if (!user || want.data === user.username) return setUserError('');
    const r = await api.users.update({ username: want.data });
    if (!r.ok) return setUserError(plainMessage(r));
    setUser(r.data);
    setUsername(r.data.username ?? '');
    setUserError('');
    say('Username saved.');
  };
  const changePassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const input = PasswordChangeSchema.safeParse({
      currentPassword: form.get('current'),
      newPassword: form.get('new'),
    });
    if (!input.success)
      return setPwError(
        input.error.issues[0]?.path[0] === 'currentPassword'
          ? 'Enter your current password.'
          : 'Use at least 8 characters for the new password.',
      );
    const r = await api.users.changePassword(input.data);
    if (!r.ok)
      return setPwError(
        r.code === API_ERROR.invalidCredentials ? 'That isn’t your current password.' : r.message,
      );
    setPw(false);
    setPwError('');
    say('Password changed. Your other devices are signed out.');
  };
  const error = (id: string, text: string) =>
    text ? (
      <small className="fielderr" id={id} role="alert">
        {text}
      </small>
    ) : null;

  return (
    <>
      <Row
        title={<label htmlFor="myname">Your name</label>}
        about={`What ${s.mascot === 'penguin' ? 'Pebble' : 'Pip'} calls you. Only if you want it to.`}
      >
        <input
          id="myname"
          className="minput nameinput"
          value={s.name}
          maxLength={80}
          autoComplete="name"
          onChange={(e) => setSettings({ name: e.target.value })}
          onBlur={(e) => void saveName(e.target.value)}
        />
      </Row>
      {!DEVICE_ONLY && user && (
        <>
          <Row
            title={<label htmlFor="myuser">Username</label>}
            about={
              <>
                <small>Letters, numbers, dots or underscores.</small>
                {error('myuser-err', userError)}
              </>
            }
          >
            <input
              id="myuser"
              className="minput nameinput"
              value={username}
              maxLength={30}
              autoComplete="username"
              spellCheck={false}
              aria-invalid={!!userError}
              aria-describedby={userError ? 'myuser-err' : undefined}
              onChange={(e) => setUsername(e.target.value)}
              onBlur={() => void saveUsername()}
              onKeyDown={(e) => e.key === 'Enter' && void saveUsername()}
            />
          </Row>
          <Row title="Email" about={user.email} />
          <Row
            title="Password"
            about={
              <>
                <small>Changing it signs you out on your other devices.</small>
                {pw && (
                  <form className="acctform" onSubmit={(e) => void changePassword(e)}>
                    <input
                      autoFocus
                      className="minput"
                      name="current"
                      type="password"
                      autoComplete="current-password"
                      aria-label="Current password"
                      placeholder="Current password"
                    />
                    <input
                      className="minput"
                      name="new"
                      type="password"
                      autoComplete="new-password"
                      aria-label="New password, at least 8 characters"
                      placeholder="New password, 8 or more"
                    />
                    <button className="btn ghost" type="submit">
                      Change password
                    </button>
                  </form>
                )}
                {error('pw-err', pwError)}
              </>
            }
          >
            {!pw && (
              <button className="link" type="button" onClick={() => setPw(true)}>
                Change…
              </button>
            )}
          </Row>
        </>
      )}
    </>
  );
}

/** Deleted memories wait 30 days, then they are gone for good. */
function RecentlyDeleted() {
  const { restore } = useStore();
  const { say } = useEvidence();
  const [list, setList] = useState<DeletedMemory[] | null>(null);
  useEffect(() => {
    void api.memories.deleted().then((r) => setList(r.ok ? r.data : []));
  }, []);
  const back = async (id: string) => {
    try {
      say((await restore(id)) ? 'It’s back where it was.' : 'That one can’t be restored any more.');
      setList((l) => l && l.filter((d) => d.memory.id !== id));
    } catch {
      say('Couldn’t restore just now. Check your connection, then try again.', null, 'warn');
    }
  };
  return (
    <Group about="Deleted memories wait here for 30 days, then they’re gone for good. Restore puts one back where it was.">
      {list === null ? null : list.length ? (
        <ul className="held binlist">
          {list.map(({ memory, deletedAt }) => {
            const what = gist(toMem(memory, [], []));
            return (
              <li key={memory.id}>
                <span>
                  {what}
                  <time>Deleted {dateOf(new Date(deletedAt))}</time>
                </span>
                <button
                  className="link"
                  type="button"
                  aria-label={`Restore: ${what}`}
                  onClick={() => void back(memory.id)}
                >
                  Restore
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <Row title="The bin is empty" about="Nothing deleted in the last 30 days." />
      )}
    </Group>
  );
}

const SUBS: Record<SettingsSub, [title: string, about: string]> = {
  profile: ['Profile', 'Your name, how you sign in, and your friend on Home.'],
  appearance: ['Appearance', 'Day, night, or follow your device.'],
  privacy: ['Privacy & lock', 'Passcode, discreet tab, and who can read this.'],
  comeback: ['What comes back', 'Choose what returns on its own.'],
  spaces: ['Spaces & tags', 'Rename and colour your spaces.'],
  data: ['Your data', 'Download a copy, bring one back, or erase.'],
  bin: ['Bin', 'Deleted memories, kept for 30 days.'],
  phone: ['On your phone', 'Get Myraa on your phone.'],
  policy: ['Privacy policy', 'What Myraa keeps, and why.'],
  terms: ['Terms of use', 'The plain rules for using Myraa.'],
};

export function SettingsPage({
  signOut,
  addSamples,
}: {
  signOut: () => Promise<void>;
  addSamples: () => Promise<void>;
}) {
  const s = useSettings();
  const phone = phoneApp();
  const narrow = useMedia('(max-width:900px)');
  const remember = useRemember();
  const { mems, spaces, people, event, spaceTags, change, say, talk, ask, silence, pop } =
    useEvidence();
  const { memories, events, importAll, eraseAll, removeSamples } = useStore();
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const [sub, setSub] = useState(() => settingsSubOf(location.hash));
  useEffect(() => {
    const read = () => {
      setSub(settingsSubOf(location.hash));
      scrollTo(0, 0);
    };
    addEventListener('popstate', read);
    return () => removeEventListener('popstate', read);
  }, []);
  const quiet = mems.filter((m) => m.quiet).sort(newestFirst);
  const samples = mems.filter((m) => m.sample).length;

  const quietWho: ['people' | 'events', string, string][] = [
    ...s.silencedPeople.map((n): ['people', string, string] => ['people', n, n]),
    // A chapter whose name was removed has nothing left to silence.
    ...s.silencedEvents.flatMap((id): ['events', string, string][] => {
      const e = event(id);
      return e ? [['events', id, e.name]] : [];
    }),
  ];
  const choose = (anchor: HTMLElement) =>
    pop({
      anchor,
      id: 'silence',
      label: 'Who or what shouldn’t come back',
      header: 'Don’t bring back',
      search: 'Find a person or chapter',
      rows: (v) => {
        const ok = (n: string) => n.toLowerCase().includes(v.toLowerCase());
        return [
          ...people
            .filter((n) => ok(n) && !s.silencedPeople.includes(n))
            .map((n) => actionRow(`p ${n}`, 'person', n, () => silence('people', n, true))),
          ...events
            .filter((e) => ok(e.name) && !s.silencedEvents.includes(e.id))
            .map((e) =>
              actionRow(`e ${e.id}`, 'chapter', e.name, () => silence('events', e.id, true)),
            ),
        ];
      },
    });

  /** One long job at a time, and the truth if it fails. */
  const run = async (name: string, job: () => Promise<string | void>, failed: string) => {
    setBusy(name);
    try {
      const done = await job();
      if (done) say(done);
    } catch (e) {
      say(e instanceof Error && e.message ? e.message : failed, null, 'warn');
    } finally {
      setBusy('');
    }
  };
  const download = () =>
    run(
      'copy',
      async () => {
        const a = document.createElement('a');
        const kept = spaces.map(({ id, name, color, order }) => ({ id, name, color, order }));
        const { zip, missing } = await exportEverything(memories, kept, events);
        a.href = URL.createObjectURL(zip);
        a.download = `Myraa ${isoDay(new Date())}.zip`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        // Not marked as backed up: the reminder stays until a whole copy is made.
        if (!missing) return setSettings({ lastBackup: Date.now() });
        return `Your copy is saved, but ${missing === 1 ? 'one photo' : `${missing} photos`} couldn’t be fetched. Try again on a steady connection.`;
      },
      'Couldn’t make your copy. Check your connection, then try again.',
    );
  const restore = (zip: File) =>
    run(
      'restore',
      async () => {
        const found = await parseImportZip(zip);
        const { added, tooBig } = await importAll(found);
        const left =
          (found.skipped
            ? ` ${found.skipped} damaged ${found.skipped === 1 ? 'record was' : 'records were'} left out.`
            : '') +
          (tooBig
            ? ` ${tooBig} ${tooBig === 1 ? 'photo was' : 'photos were'} too big to bring back here.`
            : '');
        return added
          ? `Restored ${added} ${added === 1 ? 'memory' : 'memories'}.${left}`
          : `Nothing new to restore. It’s all here already.${left}`;
      },
      'Couldn’t read that backup.',
    );
  const erase = () =>
    run(
      'erase',
      async () => {
        await eraseAll();
        setSure(false);
        return 'Everything is erased.';
      },
      'Couldn’t erase just now. Nothing changed.',
    );
  const leave = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get('password');
    if (typeof password !== 'string' || !password) return;
    void run(
      'leave',
      async () => {
        unwrap(await api.account.remove(password));
        // The server already ended the session; this clears the device and goes to sign-in.
        await signOut();
      },
      'Couldn’t delete your account just now. Nothing changed.',
    );
  };

  return (
    <div className="page">
      <div className="settings">
        {sub && (
          <button
            className="link sback"
            type="button"
            onClick={() => (history.state?.sub ? history.back() : openSettings())}
          >
            <Icon name="prev" />
            Settings
          </button>
        )}
        <h1 className="title">{sub ? SUBS[sub][0] : 'Settings'}</h1>

        {!sub && (
          <>
            <Group title="Help">
          <Row title="Hard day?" about="A few good things you kept, one at a time.">
            <button className="btn ghost" type="button" onClick={ask}>
              See them
            </button>
          </Row>
          <Row
            title="Need to talk to someone?"
            about="Real people on free, private lines. Your memories stay just as they are."
          >
            <button className="btn ghost" type="button" onClick={talk}>
              Find help
            </button>
          </Row>
            </Group>
            {(
              [
                ['profile', 'appearance', 'privacy', 'comeback', ...(narrow ? [] : ['spaces']), 'data', 'bin', ...(phone ? ['phone'] : [])],
                ['policy', 'terms'],
              ] as SettingsSub[][]
            ).map((list, i) => (
              <Group key={i} title={i ? 'About Myraa' : 'Settings'}>
                {list.map((k) => (
                  <button key={k} className="row navrow" type="button" onClick={() => openSettings(k)}>
                    <span className="grow">
                      <b>{SUBS[k][0]}</b>
                      <small>{SUBS[k][1]}</small>
                    </span>
                    <Icon name="next" />
                  </button>
                ))}
              </Group>
            ))}
          </>
        )}

        {sub === 'profile' && (
        <Group>
          <Account />
          {!DEVICE_ONLY && (
            <Row title="Sign out" about="Everything stays safe in your account.">
              <button
                className="btn ghost"
                type="button"
                disabled={!!busy}
                onClick={() => void run('out', signOut, 'Couldn’t sign out. Try again.')}
              >
                Sign out
              </button>
            </Row>
          )}
        </Group>
        )}
        {sub === 'profile' && (
          <Group title="Your friend on Home" about="A small friend beside your memories, with a tip now and then.">
            <Row title="Who sits on Home">
              <div className="seg" role="group" aria-label="Your friend on Home">
                {(
                  [
                    ['duck', 'Pip the duck'],
                    ['penguin', 'Pebble the penguin'],
                    ['none', 'No one'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={k === 'none' ? !s.pip : s.pip && s.mascot === k}
                    onClick={() => setSettings(k === 'none' ? { pip: false } : { pip: true, mascot: k })}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </Row>
          </Group>
        )}

        {sub === 'privacy' && (
        <Group>
          <Passcode />
          <Row
            tap
            title="Discreet tab"
            about="Shows “Notes” as the tab’s name, in case someone sees your screen."
          >
            <Switch
              on={s.discreet}
              label="Discreet tab"
              set={(discreet) => setSettings({ discreet })}
            />
          </Row>
          <Row
            title="Who can read this"
            about={
              DEVICE_ONLY
                ? 'What you write stays in this browser. Anyone who can open this browser can read it, so set a passcode if you share it.'
                : 'Only your account can open your memories in Myraa. They aren’t end-to-end encrypted, so whoever runs Myraa’s server could technically read them.'
            }
          />
          <Row
            title="When you speak a memory"
            about={`To write down what you say, your voice may go to your browser’s speech service${DEVICE_ONLY ? '' : ' or an outside AI service'}. Choose Voice while recording to keep only the recording.`}
          />
        </Group>
        )}

        {sub === 'data' && (
        <Group>
          {DEVICE_ONLY && (
            <Row
              title="Saved only in this browser"
              about="There is no account yet. Clearing this site’s data removes your memories, so download a copy now and then."
            />
          )}
          <Row
            title="Download a copy"
            about={
              mems.length === samples
                ? 'Nothing of yours to download yet. Examples aren’t included.'
                : 'A ZIP of every memory and original photo. You can open it without the app.'
            }
          >
            <button
              className="btn ghost"
              type="button"
              disabled={!!busy || mems.length === samples}
              onClick={() => void download()}
            >
              {busy === 'copy' ? 'Packing…' : 'Download'}
            </button>
          </Row>
          <Row
            title="Bring a copy back"
            about="Adds what’s missing from a downloaded ZIP. Nothing is overwritten."
          >
            <button
              className="btn ghost"
              type="button"
              disabled={!!busy}
              onClick={() => file.current?.click()}
            >
              {busy === 'restore' ? 'Restoring…' : 'Restore'}
            </button>
            <input
              ref={file}
              type="file"
              accept=".zip,application/zip"
              hidden
              onChange={(e) => {
                const zip = e.target.files?.[0];
                e.target.value = '';
                if (zip) void restore(zip);
              }}
            />
          </Row>
          <Row
            title="Example memories"
            about={
              samples
                ? 'Examples are mixed in with yours. They are never in your copy.'
                : 'Fill the app with examples to see how it works.'
            }
          >
            <button
              className="btn ghost"
              type="button"
              disabled={!!busy}
              onClick={() =>
                void run(
                  'samples',
                  async () => {
                    if (!samples) return addSamples();
                    await removeSamples();
                    say(
                      'Examples removed.',
                      <button
                        className="chip"
                        type="button"
                        onClick={() =>
                          void run('samples', addSamples, 'Couldn’t do that just now. Try again.')
                        }
                      >
                        Undo
                      </button>,
                    );
                  },
                  'Couldn’t do that just now. Try again.',
                )
              }
            >
              {busy === 'samples' ? 'One moment…' : samples ? 'Remove' : 'Add'}
            </button>
          </Row>
          <Row
            title={<span className="danger">Erase everything</span>}
            about={
              sure
                ? 'This removes every memory and photo for good. Download a copy first if you might want them.'
                : `Removes every memory and photo from ${DEVICE_ONLY ? 'this browser' : 'your account'}. Downloaded copies stay with you.`
            }
          >
            {sure ? (
              <span className="wpb">
                <button className="btn ghost" type="button" onClick={() => setSure(false)}>
                  Keep it all
                </button>
                <button
                  className="link danger"
                  type="button"
                  disabled={!!busy}
                  onClick={() => void erase()}
                >
                  {busy === 'erase' ? 'Erasing…' : 'Yes, erase'}
                </button>
              </span>
            ) : (
              <button className="link danger" type="button" onClick={() => setSure(true)}>
                Erase…
              </button>
            )}
          </Row>
          {!DEVICE_ONLY && (
            <Row
              title={<span className="danger">Delete my account</span>}
              about={
                <>
                  <small>
                    {leaving
                      ? 'Your account, memories and photos go for good. Enter your password to confirm.'
                      : 'Removes your account and everything in it. Downloaded copies stay with you.'}
                  </small>
                  {leaving && (
                    <form className="acctform" onSubmit={leave}>
                      <input
                        autoFocus
                        className="minput"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        aria-label="Your password"
                        placeholder="Your password"
                      />
                      <button className="btn ghost" type="button" onClick={() => setLeaving(false)}>
                        Keep my account
                      </button>
                      <button className="link danger" type="submit" disabled={!!busy}>
                        {busy === 'leave' ? 'Deleting…' : 'Delete for good'}
                      </button>
                    </form>
                  )}
                </>
              }
            >
              {!leaving && (
                <button className="link danger" type="button" onClick={() => setLeaving(true)}>
                  Delete…
                </button>
              )}
            </Row>
          )}
        </Group>
        )}

        {sub === 'comeback' && (
        <Group
          about="Memories only return when you allow it. Nothing is sent as a notification."
        >
          <Row
            tap
            title="“Remember this?” on Home"
            about="Up to ten older memories. They stay still until you press Play."
          >
            <Switch
              on={remember}
              label="Remember this on Home"
              set={(on) => setSettings({ remember: on })}
            />
          </Row>
          <Row
            title="Only when I look"
            about={
              <>
                <small>
                  Everything with them stays in your collection, and stays out of Moments, “Remember
                  this?” and hard days.
                </small>
                {quietWho.length > 0 && (
                  <ul className="held">
                    {quietWho.map(([kind, who, label]) => (
                      <li key={`${kind} ${who}`}>
                        <span>{label}</span>
                        <button
                          className="link"
                          type="button"
                          aria-label={`Let back: ${label}`}
                          onClick={() => silence(kind, who, false)}
                        >
                          Let back
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            }
          >
            {(people.length > 0 || events.length > 0) && (
              <button
                className="btn ghost"
                type="button"
                aria-haspopup="listbox"
                onClick={(e) => choose(e.currentTarget)}
              >
                Choose
              </button>
            )}
          </Row>
          <Row
            title="Not shown again"
            about={
              <>
                <small>These stay in your collection but never come back on their own.</small>
                {quiet.length ? (
                  <ul className="held">
                    {quiet.map((m) => (
                      <li key={m.id}>
                        <span>
                          {gist(m)}
                          <time>{stamp(m)}</time>
                        </span>
                        <button
                          className="link"
                          type="button"
                          aria-label={`Let it back: ${gist(m)}`}
                          onClick={() => void change(m.id, { quiet: false })}
                        >
                          Let it back
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <small> None right now.</small>
                )}
              </>
            }
          />
        </Group>
        )}

        {/* Phones edit spaces from the Spaces tab instead. */}
        {sub === 'spaces' && !narrow && (
          <Group>
            {spaces.map((x) => (
              <div className="row" key={x.id}>
                <div className="grow">
                  <b style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Dot c={x.color} />
                    {x.name}
                  </b>
                  <div className="tokens">
                    {spaceTags(x.id).map((t) => (
                      <Tag key={t} t={t} />
                    ))}
                  </div>
                </div>
                <SpaceMenuButton s={x} className="link">
                  Edit
                </SpaceMenuButton>
              </div>
            ))}
          </Group>
        )}

        {sub === 'appearance' && (
        <Group>
          <Row
            title="Theme"
            about="Day is warm paper. Night is a calm midnight blue. Auto follows your device."
          >
            <div className="seg" role="group" aria-label="Theme">
              {(
                [
                  ['light', 'Day'],
                  ['dark', 'Night'],
                  ['system', 'Auto'],
                ] satisfies [Settings['appearance'], string][]
              ).map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={s.appearance === k}
                  onClick={() =>
                    // The same on every device she signs in on.
                    void saveSetting({ appearance: k }).then((ok) => {
                      if (!ok)
                        say('Changed here, but couldn’t save it to your account.', null, 'warn');
                    })
                  }
                >
                  {label}
                </button>
              ))}
            </div>
          </Row>
        </Group>
        )}

        {sub === 'phone' && phone === 'android' && (
          <Group>
            <Row
              title="Get the Android app"
              about="Android may ask you to allow installs from this browser."
            >
              <a className="btn ghost" href={ANDROID_APK_URL}>
                Download
              </a>
            </Row>
          </Group>
        )}
        {sub === 'phone' && phone === 'iphone' && (
          <Group>
            <Row title="Get Myraa on your iPhone" about={IPHONE_STEPS} />
          </Group>
        )}

        {sub === 'bin' && <RecentlyDeleted />}
        {sub === 'policy' && <Policy />}
        {sub === 'terms' && <Terms />}
      </div>
    </div>
  );
}
