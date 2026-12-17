import { useEffect, useRef, useState } from 'react';
import { exportEverything, parseImportZip } from '../lib/exportZip';
import { formatBytes, todayISO } from '../lib/format';
import { HEART_COLORS } from '../lib/sections';
import { api } from '@/lib/api';
import { isInNativeApp } from '@/features/native-bridge/bridge';
import {
  hashPin,
  resetSettings,
  setSettings,
  useSettings,
  type Settings as S,
} from '../lib/settings';
import { useStore } from '../lib/store';
import { IconCheck, IconDownload, IconLock, IconUpload } from './Icons';
import { Sheet } from './Sheet';

function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="seg" role="radiogroup">
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          role="radio"
          aria-checked={value === v}
          className={value === v ? 'on' : ''}
          onClick={() => onChange(v)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      className={`toggle${on ? ' on' : ''}`}
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
    >
      <span />
    </button>
  );
}

export async function downloadExport(posts: Parameters<typeof exportEverything>[0]) {
  const blob = await exportEverything(posts);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `The Evidence ${todayISO()}.zip`;
  a.click();
  setSettings({ lastBackup: Date.now() });
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export function Settings({
  onClose,
  onHelp,
  onAddSamples,
  onToast,
}: {
  onClose: () => void;
  onHelp: () => void;
  onAddSamples: () => void;
  onToast: (t: string) => void;
}) {
  const s = useSettings();
  const { posts, eraseAll, removeSamples, importPosts } = useStore();
  const sampleCount = posts.filter((p) => p.sample).length;
  const realCount = posts.length - sampleCount;
  const [usage, setUsage] = useState<number | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [erase, setErase] = useState(false);
  const [pin, setPin] = useState('');
  const [pinMode, setPinMode] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    const result = await api.auth.logout();
    if (!result.ok) {
      // Still signed in: keep this device's settings (and its PIN lock) exactly as they are.
      setSigningOut(false);
      onToast('Couldn’t sign out. Check your connection, then try again.');
      return;
    }
    resetSettings();
    window.location.assign('/login');
  };

  useEffect(() => {
    navigator.storage
      ?.estimate?.()
      .then((e) => setUsage(e.usage ?? null))
      .catch(() => {});
    navigator.storage
      ?.persisted?.()
      .then(setPersisted)
      .catch(() => {});
  }, [posts.length]);

  const doImport = async (file: File) => {
    setBusy('import');
    try {
      const { posts: inPosts, blobs, skipped } = await parseImportZip(file);
      const added = await importPosts(inPosts, blobs);
      const left = skipped
        ? ` ${skipped} damaged ${skipped === 1 ? 'record was' : 'records were'} left out.`
        : '';
      onToast(
        (added
          ? `Restored ${added} ${added === 1 ? 'post' : 'posts'}. ♥`
          : 'Nothing new to restore — all already here.') + left,
      );
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Couldn’t read that backup.');
    } finally {
      setBusy(null);
    }
  };

  const daysSinceBackup = s.lastBackup ? Math.floor((Date.now() - s.lastBackup) / 86400000) : null;
  const nudgeBackup = realCount >= 5 && (daysSinceBackup === null || daysSinceBackup >= 30);

  return (
    <Sheet label="Settings" onClose={onClose} className="settings">
      <h2 className="display sheet-title">Settings</h2>

      {nudgeBackup && (
        <div className="backup-nudge">
          <div>
            <strong>Keep a backup of your evidence</strong>
            <p>
              {daysSinceBackup === null
                ? 'You haven’t saved a backup yet.'
                : `Last backup was ${daysSinceBackup} days ago.`}{' '}
              If this browser’s data is ever cleared, a backup brings it all back.
            </p>
          </div>
          <button
            className="btn btn-accent"
            onClick={async () => {
              setBusy('export');
              try {
                await downloadExport(posts);
              } finally {
                setBusy(null);
              }
            }}
          >
            <IconDownload size={15} /> Back up now
          </button>
        </div>
      )}

      <section className="set-group">
        <h3>You</h3>
        <div className="set-row">
          <p>Your name</p>
          <input
            className="set-input"
            value={s.name}
            onChange={(e) => setSettings({ name: e.target.value })}
            placeholder="Your name"
            maxLength={32}
          />
        </div>
        <div className="set-row">
          <div>
            <p>Colour of your heart</p>
            <small>Your avatar and buttons.</small>
          </div>
          <div className="swatches small">
            {HEART_COLORS.map((c) => (
              <button
                key={c.id}
                className={`swatch${s.heart === c.color ? ' on' : ''}`}
                style={{ ['--c' as string]: c.color }}
                onClick={() => setSettings({ heart: c.color })}
                aria-label={c.label}
                title={c.label}
              >
                {s.heart === c.color && <IconCheck size={14} />}
              </button>
            ))}
          </div>
        </div>
        <div className="set-row">
          <p>Appearance</p>
          <Seg<S['appearance']>
            value={s.appearance}
            options={[
              ['light', 'Paper'],
              ['dark', 'Night'],
              ['system', 'Auto'],
            ]}
            onChange={(v) => setSettings({ appearance: v })}
          />
        </div>
      </section>

      <section className="set-group">
        <h3>Slideshow</h3>
        <div className="set-row">
          <div>
            <p>Pace</p>
            <small>How long each one stays on screen.</small>
          </div>
          <Seg<S['pace']>
            value={s.pace}
            options={[
              [9, 'Slow'],
              [7, 'Gentle'],
              [5, 'Brisk'],
            ]}
            onChange={(v) => setSettings({ pace: v })}
          />
        </div>
        <div className="set-row">
          <div>
            <p>Breathe first</p>
            <small>One slow breath before it starts.</small>
          </div>
          <Toggle
            on={s.breathe}
            onChange={(v) => setSettings({ breathe: v })}
            label="Breathe first"
          />
        </div>
        <div className="set-row">
          <div>
            <p>Dim at night</p>
            <small>After dark, the slideshow goes soft and dim — easier on tired eyes.</small>
          </div>
          <Toggle
            on={s.nightReplay}
            onChange={(v) => setSettings({ nightReplay: v })}
            label="Dim at night"
          />
        </div>
      </section>

      <section className="set-group">
        <h3>Private</h3>
        <div className="set-row">
          <div>
            <p>
              <IconLock size={14} /> Lock with a PIN
            </p>
            <small>
              {s.lockHash
                ? 'On. You’ll enter your PIN when you open the app.'
                : 'Ask for a 4-digit PIN before showing your evidence.'}
            </small>
          </div>
          {s.lockHash ? (
            <button className="btn btn-ghost" onClick={() => setSettings({ lockHash: null })}>
              Turn off
            </button>
          ) : pinMode ? (
            <form
              className="pin-set"
              onSubmit={async (e) => {
                e.preventDefault();
                if (pin.length < 4) return;
                setSettings({ lockHash: await hashPin(pin) });
                setPin('');
                setPinMode(false);
                onToast('Lock on. ♥');
              }}
            >
              <input
                autoFocus
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={8}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="4+ digits"
                className="set-input pin-input"
              />
              <button className="btn btn-accent" disabled={pin.length < 4}>
                Set
              </button>
            </form>
          ) : (
            <button className="btn btn-ghost" onClick={() => setPinMode(true)}>
              Set a PIN
            </button>
          )}
        </div>
        <div className="set-row">
          <div>
            <p>Discreet mode</p>
            <small>
              Shows a plain name and icon in the tab, in case someone shares your screen.
            </small>
          </div>
          <Toggle
            on={s.discreet}
            onChange={(v) => setSettings({ discreet: v })}
            label="Discreet mode"
          />
        </div>
      </section>

      <section className="set-group">
        <h3>Examples</h3>
        <div className="set-row">
          <div>
            <p>Example posts</p>
            <small>
              {sampleCount
                ? `${sampleCount} examples are mixed in with your posts.`
                : 'Fill the app with examples to see how it works.'}
            </small>
          </div>
          {sampleCount ? (
            <button className="btn btn-ghost" onClick={() => removeSamples()}>
              Remove examples
            </button>
          ) : (
            <button
              className="btn btn-ghost"
              onClick={() => {
                onAddSamples();
                onClose();
              }}
            >
              Add examples
            </button>
          )}
        </div>
      </section>

      <section className="set-group">
        <h3>Your data</h3>
        <div className="set-row">
          <div>
            <p>Stored on this device, in this browser</p>
            <small>
              {realCount} {realCount === 1 ? 'post' : 'posts'}
              {usage !== null ? ` · ${formatBytes(usage)}` : ''}. Nothing is uploaded.
            </small>
          </div>
        </div>
        <div className="set-row">
          <div>
            <p>{persisted ? 'Protected from clean-up' : 'Protect from browser clean-up'}</p>
            <small>
              {persisted
                ? 'Your browser agreed not to clear this automatically.'
                : 'Browsers can clear site data when space runs low.'}
            </small>
          </div>
          {!persisted && (
            <button
              className="btn btn-ghost"
              onClick={async () =>
                setPersisted(!!(await navigator.storage?.persist?.().catch(() => false)))
              }
            >
              Protect it
            </button>
          )}
        </div>
        <div className="set-row">
          <div>
            <p>Back up everything</p>
            <small>A .zip with your words and images. Open it without the app.</small>
          </div>
          <button
            className="btn btn-ghost"
            disabled={busy !== null || !realCount}
            onClick={async () => {
              setBusy('export');
              try {
                await downloadExport(posts);
              } finally {
                setBusy(null);
              }
            }}
          >
            <IconDownload size={15} /> {busy === 'export' ? 'Packing…' : 'Back up'}
          </button>
        </div>
        <div className="set-row">
          <div>
            <p>Restore from backup</p>
            <small>Bring a .zip back. New posts are added; nothing is overwritten.</small>
          </div>
          <button
            className="btn btn-ghost"
            disabled={busy !== null}
            onClick={() => importRef.current?.click()}
          >
            <IconUpload size={15} /> {busy === 'import' ? 'Restoring…' : 'Restore'}
          </button>
          <input
            ref={importRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) doImport(f);
            }}
          />
        </div>
      </section>

      <section className="set-group">
        <h3>Privacy</h3>
        <p className="set-prose">
          Your words and photos are kept in your private account. No one else can see them, and
          nothing goes to trackers or advertisers. Download a copy now and then, so it is always
          yours.{' '}
          <button className="link" onClick={onHelp}>
            Need to talk?
          </button>
        </p>
      </section>

      {!isInNativeApp() && (
        <section className="set-group">
          <h3>Account</h3>
          <div className="set-row">
            <div>
              <p>Sign out</p>
              <small>Everything stays safe in your account.</small>
            </div>
            <button className="btn btn-ghost" disabled={signingOut} onClick={signOut}>
              Sign out
            </button>
          </div>
        </section>
      )}

      <section className="set-group danger">
        <div className="set-row">
          <div>
            <p>Erase everything</p>
            <small>Removes all your evidence from your account, for good.</small>
          </div>
          {!erase ? (
            <button className="btn btn-ghost" onClick={() => setErase(true)}>
              Erase…
            </button>
          ) : (
            <div className="erase-confirm">
              <button className="btn btn-ghost" onClick={() => setErase(false)}>
                Keep it all
              </button>
              <button
                className="btn btn-danger"
                onClick={async () => {
                  await eraseAll();
                  onClose();
                }}
              >
                Yes, erase
              </button>
            </div>
          )}
        </div>
      </section>
      <p className="set-version">The Evidence · v0.3 · made from the heart</p>
    </Sheet>
  );
}
