import { describe, expect, it } from 'vitest';
import type { ApiResult } from '@evidence/api-client';
import type { Memory } from '@evidence/core';
import { makeSaver } from '@/features/evidence/lib/store';

const memory = (over: Partial<Memory> = {}): Memory => ({
  id: 'a',
  kind: 'note',
  title: '',
  text: 'Tea',
  photos: [],
  tags: [],
  people: [],
  spaceId: null,
  eventId: null,
  date: '2026-06-01',
  time: null,
  saidBy: null,
  howWeMet: null,
  personStatus: null,
  isFavorite: false,
  isQuiet: false,
  isExample: false,
  createdAt: '2026-06-01T10:00:00.000Z',
  updatedAt: '2026-06-01T10:00:00.000Z',
  ...over,
});

/** A fake server: each save waits until the test answers it. */
function server() {
  const calls: { m: Memory; answer: (r: ApiResult<Memory>) => void }[] = [];
  const put = (m: Memory) => new Promise<ApiResult<Memory>>((answer) => calls.push({ m, answer }));
  return { calls, put };
}
const ok = (m: Memory): ApiResult<Memory> => ({ ok: true, data: m });
const no = (code: 'NETWORK_ERROR' | 'CONFLICT'): ApiResult<Memory> => ({
  ok: false,
  status: code === 'CONFLICT' ? 409 : 0,
  code,
  message: code,
});
const tick = () => new Promise((r) => setTimeout(r, 0));

describe('saving one memory', () => {
  it('sends changes one after another, never at once', async () => {
    const { calls, put } = server();
    const saver = makeSaver(put);
    const shown: Memory[] = [];
    const reload = async () => undefined;
    const fav = memory({ isFavorite: true });
    const tagged = memory({ isFavorite: true, tags: ['Home'] });
    const first = saver.save(fav, (m) => shown.push(m), reload);
    const second = saver.save(tagged, (m) => shown.push(m), reload);
    await tick();
    expect(calls.map((c) => c.m)).toEqual([fav]); // the second waits
    calls[0]?.answer(ok(fav));
    expect(await first).toBe('ok');
    await tick();
    expect(calls.map((c) => c.m)).toEqual([fav, tagged]);
    calls[1]?.answer(ok(tagged));
    expect(await second).toBe('ok');
    // Only the newest copy is put on screen, so the older answer can't undo the newer change.
    expect(shown).toEqual([tagged]);
  });

  it('rolls a failed save back only to the last saved copy, and only if nothing newer is coming', async () => {
    const { calls, put } = server();
    const saver = makeSaver(put);
    const shown: Memory[] = [];
    const reload = async () => undefined;
    const kept = memory();
    saver.saved.set('a', kept);
    const one = saver.save(memory({ text: 'one' }), (m) => shown.push(m), reload);
    const two = saver.save(memory({ text: 'two' }), (m) => shown.push(m), reload);
    await tick();
    calls[0]?.answer(no('NETWORK_ERROR'));
    expect(await one).toBe('failed');
    expect(shown).toEqual([]); // "two" is still on its way: no rollback over it
    await tick();
    calls[1]?.answer(no('NETWORK_ERROR'));
    expect(await two).toBe('failed');
    expect(shown).toEqual([kept]);
  });

  it('on CONFLICT, shows the newer copy and drops saves built on the old one', async () => {
    const { calls, put } = server();
    const saver = makeSaver(put);
    const shown: Memory[] = [];
    const theirs = memory({ text: 'from the phone', updatedAt: '2026-06-02T00:00:00.000Z' });
    const reload = async () => theirs;
    const one = saver.save(memory({ text: 'one' }), (m) => shown.push(m), reload);
    const two = saver.save(memory({ text: 'two' }), (m) => shown.push(m), reload);
    await tick();
    calls[0]?.answer(no('CONFLICT'));
    expect(await one).toBe('conflict');
    expect(await two).toBe('conflict');
    expect(calls).toHaveLength(1); // "two" was never sent
    expect(shown).toEqual([theirs]);
    expect(saver.saved.get('a')).toBe(theirs);
  });

  it('keeps different memories apart', async () => {
    const { calls, put } = server();
    const saver = makeSaver(put);
    const reload = async () => undefined;
    void saver.save(memory({ id: 'a' }), () => undefined, reload);
    void saver.save(memory({ id: 'b' }), () => undefined, reload);
    await tick();
    expect(calls.map((c) => c.m.id)).toEqual(['a', 'b']);
  });

  it('lets a delete wait until saves already on their way have landed', async () => {
    const { calls, put } = server();
    const saver = makeSaver(put);
    void saver.save(memory({ isFavorite: true }), () => {}, async () => undefined);
    let idle = false;
    void saver.idle('a').then(() => (idle = true));
    await tick();
    expect(idle).toBe(false);
    calls[0]?.answer(ok(memory({ isFavorite: true })));
    await tick();
    expect(idle).toBe(true);
  });
});
