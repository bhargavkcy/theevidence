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
import { sendToNative } from '@/features/native-bridge/bridge';
import { useEvidence } from '../lib/context';
import { exportEverything, parseImportZip } from '../lib/exportZip';
import { dateOf, gist, isoDay, newestFirst, stamp, toMem } from '../lib/memory';
import { hashPin, setSettings, useRemember, useSettings, type Settings } from '../lib/settings';
import { useStore } from '../lib/store';
import { useMedia } from '../lib/useMedia';
import { Dot } from './Icons';
import { Tag } from './lists';
import { SpaceMenuButton } from './Shell';

const Group = ({
  title,
  about,
  children,
}: {
  title: string;
  about?: string;
  children: ReactNode;
}) => (
  <section className="sgroup">
    <h2>{title}</h2>
    {about && <p>{about}</p>}
    <div className="rows">{children}</div>
  </section>
);
const Row = ({
  title,
  about,
  children,
}: {
  title: ReactNode;
  about?: ReactNode;
  children?: ReactNode;
}) => (
  <div className="row">
    <div className="grow">
      <b>{title}</b>
      {about && (typeof about === 'string' ? <small>{about}</small> : about)}
    </div>
    {children}
  </div>
);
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
          'Ask for a passcode when Mira opens on this device.'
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
    else say('Couldn’t save your name just now. Try again.');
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
      <Row title={<label htmlFor="myname">Your name</label>} about="What Pip calls you.">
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
  const [list, setList] = useState<DeletedMemory[]>([]);
  useEffect(() => {
    void api.memories.deleted().then((r) => r.ok && setList(r.data));
  }, []);
  const back = async (id: string) => {
    try {
      say((await restore(id)) ? 'It’s back where it was.' : 'That one can’t be restored any more.');
      setList((l) => l.filter((d) => d.memory.id !== id));
    } catch {
      say('Couldn’t restore just now. Check your connection, then try again.');
    }
  };
  return (
    <Row
      title="Deleted in the last 30 days"
      about={
        <>
          <small>After 30 days they’re gone for good.</small>
          {list.length ? (
            <ul className="held">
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
            <small> Nothing deleted in the last 30 days.</small>
          )}
        </>
      }
    />
  );
}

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
  const { mems, spaces, spaceTags, change, say, talk } = useEvidence();
  const { memories, events, importAll, eraseAll, removeSamples } = useStore();
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const quiet = mems.filter((m) => m.quiet).sort(newestFirst);
  const samples = mems.filter((m) => m.sample).length;

  /** One long job at a time, and the truth if it fails. */
  const run = async (name: string, job: () => Promise<string | void>, failed: string) => {
    setBusy(name);
    try {
      const done = await job();
      if (done) say(done);
    } catch (e) {
      say(e instanceof Error && e.message ? e.message : failed);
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
        a.href = URL.createObjectURL(await exportEverything(memories, kept, events));
        a.download = `Mira ${isoDay(new Date())}.zip`;
        a.click();
        setSettings({ lastBackup: Date.now() });
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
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

  return (
    <div className="page">
      <div className="settings">
        <h1 className="title">Settings</h1>
        <p className="sub">Only you can see what’s in here.</p>

        <Group title="Privacy">
          <Passcode />
          <Row
            title="Discreet tab"
            about="Shows “Notes” as the tab’s name, in case someone sees your screen."
          >
            <Switch
              on={s.discreet}
              label="Discreet tab"
              set={(discreet) => setSettings({ discreet })}
            />
          </Row>
        </Group>

        <Group
          title="What can come back"
          about="Memories only return when you allow it. Nothing is sent as a notification."
        >
          <Row
            title="“Remember this?” on Home"
            about="Ten older memories that slide by slowly, and “Hard day? Ask for proof”. Pauses whenever you press pause."
          >
            <Switch
              on={remember}
              label="Remember this on Home"
              set={(on) => setSettings({ remember: on })}
            />
          </Row>
          <Row
            title="Kept out of Moments"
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
                  <small> Nothing is held back right now.</small>
                )}
              </>
            }
          />
        </Group>

        {/* Phones edit spaces from the Spaces tab instead. */}
        {!narrow && (
          <Group title="Spaces & tags">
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

        <Group title="Appearance">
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
                  onClick={() => {
                    setSettings({ appearance: k });
                    // The same on every device she signs in on.
                    void api.settings.put({ appearance: k }).then((r) => {
                      if (!r.ok) say('Changed here, but couldn’t save it to your account.');
                    });
                    // In the phone app, the status bar and the strip under the notch follow.
                    sendToNative({ type: 'APPEARANCE_CHANGED', payload: { appearance: k } });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </Row>
          <Row title="Pip on Home" about="The duck beside your memories, with a tip now and then.">
            <Switch on={s.pip} label="Pip on Home" set={(pip) => setSettings({ pip })} />
          </Row>
        </Group>

        <Group title="Your data">
          {DEVICE_ONLY && (
            <Row
              title="Saved only in this browser"
              about="There is no account yet. Clearing this site’s data removes your memories, so download a copy now and then."
            />
          )}
          <Row
            title="Download a copy"
            about="A ZIP of every memory and original photo. You can open it without the app."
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
                  samples ? removeSamples : addSamples,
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
        </Group>

        <Group title="Recently deleted">
          <RecentlyDeleted />
        </Group>

        <Group title={DEVICE_ONLY ? 'You' : 'Your account'}>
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

        {phone === 'android' && (
          <Group title="On your phone">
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
        {phone === 'iphone' && (
          <Group title="On your phone">
            <Row title="Get Mira on your iPhone" about={IPHONE_STEPS} />
          </Group>
        )}

        <Group title="Help">
          <Row
            title="Need to talk to someone?"
            about="Free, private help lines, any time. Your memories stay just as they are."
          >
            <button className="btn ghost" type="button" onClick={talk}>
              Find help
            </button>
          </Row>
        </Group>
      </div>
    </div>
  );
}
