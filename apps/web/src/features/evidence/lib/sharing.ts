import { isInNativeApp, sendToNative } from '@/features/native-bridge/bridge';

/** Getting a share card out: the Myraa app, the system share sheet, or a download. */

const fileOf = (blob: Blob, name: string) => new File([blob], name, { type: 'image/jpeg' });

/** True when Share can hand the picture to other apps (phones, Safari, the Myraa app). */
export function canShareFiles(): boolean {
  if (isInNativeApp()) return true;
  try {
    return !!navigator.canShare?.({ files: [fileOf(new Blob(), 'x.jpg')] });
  } catch {
    return false;
  }
}

const dataUrlOf = (blob: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(r.error ?? new Error('read failed'));
    r.readAsDataURL(blob);
  });

export async function shareImage(blob: Blob, name: string): Promise<'shared' | 'cancelled'> {
  if (isInNativeApp()) {
    sendToNative({
      type: 'SHARE_IMAGE',
      payload: { dataUrl: await dataUrlOf(blob), name, action: 'share' },
    });
    return 'shared';
  }
  try {
    await navigator.share({ files: [fileOf(blob, name)] });
    return 'shared';
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    throw e;
  }
}

/** Download on a laptop; in the Myraa app, Save to Photos. */
export async function downloadImage(blob: Blob, name: string): Promise<void> {
  if (isInNativeApp()) {
    sendToNative({
      type: 'SHARE_IMAGE',
      payload: { dataUrl: await dataUrlOf(blob), name, action: 'save' },
    });
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
