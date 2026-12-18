import { useEffect, useRef, useState } from 'react';
import { isInNativeApp } from '@/features/native-bridge/bridge';
import type { Mem } from '../lib/memory';
import { drawCard, shareName, type CardShape } from '../lib/shareCard';
import { canShareFiles, downloadImage, shareImage } from '../lib/sharing';
import { useMedia } from '../lib/useMedia';
import { Icon } from './Icons';

/** Share one memory as a keepsake postcard: Story or Square, then Download or Share. */
export function ShareSheet({ m, close }: { m: Mem; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const phone = useMedia('(max-width:900px)');
  const [shape, setShape] = useState<CardShape>('story');
  const [showWho, setShowWho] = useState(true);
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [error, setError] = useState('');
  const [canShare] = useState(canShareFiles);
  const inApp = isInNativeApp();
  const name = shareName(m);

  useEffect(() => {
    const el = ref.current;
    const from = document.activeElement;
    el?.showModal();
    return () => {
      el?.close();
      if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    let live = true;
    let url = '';
    setError('');
    drawCard(m, { shape, showWho: showWho && !!m.from })
      .then((blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch(() => live && setError('Couldn’t make the picture. Try again.'));
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [m, shape, showWho]);

  const share = async () => {
    if (!card) return;
    try {
      await shareImage(card.blob, name);
    } catch {
      setError('Couldn’t share just now. You can download it instead.');
    }
  };
  const save = () => {
    if (card) void downloadImage(card.blob, name);
  };

  // On a phone Share leads; on a laptop Download does, and Share shows only where it works.
  const shareFirst = phone && canShare;
  const saveLabel = inApp ? 'Save to Photos' : 'Download';
  const buttons = [
    <button
      key="save"
      className={`btn ${shareFirst ? 'ghost' : 'primary'}`}
      type="button"
      disabled={!card}
      onClick={save}
    >
      <Icon name="download" />
      {saveLabel}
    </button>,
    canShare && (
      <button
        key="share"
        className={`btn ${shareFirst ? 'primary' : 'ghost'}`}
        type="button"
        disabled={!card}
        onClick={() => void share()}
      >
        <Icon name="share" />
        Share
      </button>
    ),
  ];

  return (
    <dialog
      ref={ref}
      className="sharesheet"
      aria-label="Share this memory"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className={`sharebox ${shape}`}>
        <div className="sharehead">
          <h2>Share this memory</h2>
          <button className="act" type="button" aria-label="Close" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="sharepic">
          {card ? (
            <img src={card.url} alt="The picture you are about to share" />
          ) : (
            <span className="sharewait" aria-hidden="true" />
          )}
        </div>
        <div className="shareside">
          <div className="seg" role="group" aria-label="Shape">
            {(['story', 'square'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)}>
                {s === 'story' ? 'Story' : 'Square'}
              </button>
            ))}
          </div>
          {m.from && (
            <div className="shareopt">
              <span>Show who said it</span>
              <button
                className="switch"
                type="button"
                role="switch"
                aria-checked={showWho}
                aria-label="Show who said it"
                onClick={() => setShowWho(!showWho)}
              />
            </div>
          )}
          {!phone && (
            <p className="sharenote">
              {canShare
                ? 'Download saves a picture you can post anywhere. Share opens your computer’s share menu.'
                : 'Download saves a picture you can post anywhere.'}
            </p>
          )}
          {error && (
            <p className="sharenote shareerr" role="alert">
              {error}
            </p>
          )}
          <div className="sharebtns">{buttons}</div>
        </div>
      </div>
    </dialog>
  );
}
