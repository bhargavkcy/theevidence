import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { DEVICE_ONLY } from '@/lib/device-only';
import { sendToNative } from '@/features/native-bridge/bridge';
import { useEvidence } from '../lib/context';
import { exportEverything, parseImportZip } from '../lib/exportZip';
import { todayISO } from '../lib/format';
import { changeLibrary, forgetLibrary, useLibrary } from '../lib/library';
import { mergeLibrary } from '../lib/library-schema';
import { gist, newestFirst, stamp } from '../lib/memory';
import { hashPin, setSettings, useRemember, useSettings, type Settings } from '../lib/settings';
import { unloadSamples, withoutSamples } from '../lib/samples';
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

export function SettingsPage({
  signOut,
  addSamples,
}: {
  signOut: () => Promise<void>;
  addSamples: () => Promise<void>;
}) {
  const s = useSettings();
  const phone = useMedia('(max-width:900px)');
  const remember = useRemember();
  const { mems, spaces, spaceTags, change, say, talk } = useEvidence();
  const { posts, importPosts, eraseAll, removeSamples } = useStore();
  const library = useLibrary();
  const [busy, setBusy] = useState('');
  const [sure, setSure] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const quiet = mems.filter((m) => m.quiet).sort(newestFirst);
  const sampleIds = mems.filter((m) => m.sample).map((m) => m.id);
  const samples = sampleIds.length;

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
        a.href = URL.createObjectURL(
          await exportEverything(posts, withoutSamples(library, sampleIds)),
        );
        a.download = `Mira ${todayISO()}.zip`;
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
        // Spaces and events first, so a memory never arrives before the place it lives in.
        if (!(await changeLibrary((here) => mergeLibrary(here, found.library))))
          throw new Error('Couldn’t restore just now. Nothing changed.');
        const added = await importPosts(found.posts, found.blobs);
        const left = found.skipped
          ? ` ${found.skipped} damaged ${found.skipped === 1 ? 'record was' : 'records were'} left out.`
          : '';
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
        forgetLibrary();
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
        {!phone && (
          <Group title="Spaces & tags">
            {spaces.map((x) => (
              <div className="row" key={x.id}>
                <div className="grow">
                  <b style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Dot c={x.c} />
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
                    // In the phone app, the status bar and the strip under the notch follow.
                    sendToNative({ type: 'APPEARANCE_CHANGED', payload: { appearance: k } });
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </Row>
          <Row title="Pip on Home" about="The panda beside your memories, with a tip now and then.">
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
                  samples ? () => unloadSamples(removeSamples) : addSamples,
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

        <Group title="You">
          <Row title={<label htmlFor="myname">Your name</label>} about="What Pip calls you.">
            <input
              id="myname"
              className="minput nameinput"
              value={s.name}
              maxLength={32}
              autoComplete="off"
              onChange={(e) => setSettings({ name: e.target.value })}
            />
          </Row>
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
