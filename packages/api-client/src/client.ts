/**
 * The one way any client talks to the backend. Responsibilities: build URLs from
 * API_ENDPOINTS, attach the session cookie, enforce timeouts, validate every response at
 * runtime, and turn every failure into a typed ApiResult — callers never catch.
 *
 * Platform-neutral: the browser passes origin '' (same-origin `/api/v1/...`); the mobile app
 * passes the web origin. Both reach the backend through the Next.js proxy.
 */

import type { z } from 'zod';
import { API_CONFIG, API_ENDPOINTS, type PhotoVariant } from '@evidence/config';
import {
  API_ERROR,
  CLIENT_ERROR,
  type ApiErrorCode,
  type ClientErrorCode,
} from '@evidence/constants';
import type { Memory, MemoryEvent, Settings, Space } from '@evidence/core';
import {
  ApiErrorSchema,
  DeletedListResponseSchema,
  EventListResponseSchema,
  MemoryPageResponseSchema,
  MemoryResponseSchema,
  MemorySchema,
  VoiceTextResponseSchema,
  OkResponseSchema,
  PhotoUploadResponseSchema,
  RestoreResponseSchema,
  SettingsResponseSchema,
  SpaceListResponseSchema,
  UserResponseSchema,
  type DeletedMemory,
  type LoginInput,
  type PasswordChange,
  type ProfilePatch,
  type RegisterInput,
  type SettingsPatch,
  type User,
} from '@evidence/validation';

export type ApiFailure = {
  ok: false;
  /** HTTP status, or 0 when the request never got a response. */
  status: number;
  code: ApiErrorCode | ClientErrorCode;
  message: string;
};
export type ApiResult<T> = { ok: true; data: T } | ApiFailure;

export interface ApiClientOptions {
  /** '' for same-origin (browser), or e.g. 'https://app.example.com' (mobile). */
  origin: string;
  /** Injected for tests and for runtimes with a custom fetch. */
  fetchImpl?: typeof fetch;
  /** Called when the server says the session is missing or expired. */
  onUnauthenticated?: () => void;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface RequestSpec<T> {
  method: Method;
  path: string;
  schema: z.ZodType<T>;
  json?: unknown;
  form?: FormData;
  query?: Record<string, string>;
  timeoutMs?: number;
}

const API_ERROR_CODES: ReadonlySet<string> = new Set(Object.values(API_ERROR));
const isApiErrorCode = (code: string): code is ApiErrorCode => API_ERROR_CODES.has(code);

function failure(status: number, code: ApiFailure['code'], message: string): ApiFailure {
  return { ok: false, status, code, message };
}

export function createApiClient(options: ApiClientOptions) {
  const doFetch = options.fetchImpl ?? globalThis.fetch.bind(globalThis);

  function urlFor(path: string, query?: Record<string, string>): string {
    const qs = query ? `?${new URLSearchParams(query).toString()}` : '';
    return `${options.origin}${API_CONFIG.basePath}${path}${qs}`;
  }

  /** Sends, then `read`s the reply, all inside the timeout: a reply that stalls midway can't hang. */
  async function sendRaw<R>(
    spec: {
      method: Method;
      path: string;
      json?: unknown;
      form?: FormData;
      query?: Record<string, string>;
      timeoutMs?: number;
    },
    read: (res: Response) => Promise<R>,
  ): Promise<R | ApiFailure> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), spec.timeoutMs ?? API_CONFIG.timeoutMs);
    const headers: Record<string, string> = { Accept: 'application/json' };
    // FormData or a JSON string: valid request bodies in browsers and in React Native alike.
    let body: FormData | string | undefined;
    if (spec.form) body = spec.form;
    else if (spec.json !== undefined) {
      headers['Content-Type'] = 'application/json';
      body = JSON.stringify(spec.json);
    }
    try {
      const res = await doFetch(urlFor(spec.path, spec.query), {
        method: spec.method,
        headers,
        credentials: 'include',
        signal: controller.signal,
        ...(body !== undefined ? { body } : {}),
      });
      return await read(res);
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return failure(0, CLIENT_ERROR.timeout, 'The request took too long. Please try again.');
      }
      return failure(0, CLIENT_ERROR.network, 'Can’t reach Myraa. Check your connection.');
    } finally {
      clearTimeout(timer);
    }
  }

  async function errorFrom(res: Response): Promise<ApiFailure> {
    let parsed: unknown = null;
    try {
      parsed = await res.json();
    } catch {
      /* non-JSON error body: fall through to the generic message */
    }
    const body = ApiErrorSchema.safeParse(parsed);
    const code: ApiFailure['code'] =
      body.success && isApiErrorCode(body.data.error.code)
        ? body.data.error.code
        : API_ERROR.internal;
    const message = body.success ? body.data.error.message : `Request failed (${res.status}).`;
    if (code === API_ERROR.unauthenticated) options.onUnauthenticated?.();
    return failure(res.status, code, message);
  }

  function request<T>(spec: RequestSpec<T>): Promise<ApiResult<T>> {
    return sendRaw(spec, async (res): Promise<ApiResult<T>> => {
      if (!res.ok) return errorFrom(res);
      let raw: unknown;
      try {
        raw = await res.json();
      } catch {
        return failure(res.status, CLIENT_ERROR.badResponse, 'The server sent an unreadable reply.');
      }
      const parsed = spec.schema.safeParse(raw);
      if (!parsed.success) {
        return failure(res.status, CLIENT_ERROR.badResponse, 'The server sent an unexpected reply.');
      }
      return { ok: true, data: parsed.data };
    });
  }

  const map = <A, B>(r: ApiResult<A>, f: (a: A) => B): ApiResult<B> =>
    r.ok ? { ok: true, data: f(r.data) } : r;

  const ok = <A>(r: ApiResult<A>): ApiResult<true> => map(r, () => true as const);
  const get = <T>(path: string, schema: z.ZodType<T>) => request({ method: 'GET', path, schema });
  const send = <T>(method: Method, path: string, json: unknown, schema: z.ZodType<T>) =>
    request({ method, path, json, schema });

  /** Every memory, read a page at a time. A record that fails its check is skipped, not fatal. */
  async function listMemories(): Promise<ApiResult<{ memories: Memory[]; skipped: number }>> {
    const memories: Memory[] = [];
    let skipped = 0;
    let cursor: string | null = null;
    do {
      const page: ApiResult<{ memories: unknown[]; nextCursor: string | null }> = await request({
        method: 'GET',
        path: API_ENDPOINTS.memories.list,
        schema: MemoryPageResponseSchema,
        ...(cursor ? { query: { cursor } } : {}),
      });
      if (!page.ok) return page;
      for (const raw of page.data.memories) {
        const m = MemorySchema.safeParse(raw);
        if (m.success) memories.push(m.data);
        else skipped++;
      }
      cursor = page.data.nextCursor;
    } while (cursor);
    return { ok: true, data: { memories, skipped } };
  }

  return {
    auth: {
      register: async (input: RegisterInput): Promise<ApiResult<User>> =>
        map(
          await send('POST', API_ENDPOINTS.auth.register, input, UserResponseSchema),
          (d) => d.user,
        ),
      login: async (input: LoginInput): Promise<ApiResult<User>> =>
        map(await send('POST', API_ENDPOINTS.auth.login, input, UserResponseSchema), (d) => d.user),
      logout: async (): Promise<ApiResult<true>> =>
        ok(await send('POST', API_ENDPOINTS.auth.logout, {}, OkResponseSchema)),
      me: async (): Promise<ApiResult<User>> =>
        map(await get(API_ENDPOINTS.auth.me, UserResponseSchema), (d) => d.user),
    },

    users: {
      /** Change name and/or username. */
      update: async (patch: ProfilePatch): Promise<ApiResult<User>> =>
        map(await send('PATCH', API_ENDPOINTS.users.me, patch, UserResponseSchema), (d) => d.user),
      /** Signs out every other device. */
      changePassword: async (input: PasswordChange): Promise<ApiResult<true>> =>
        ok(await send('POST', API_ENDPOINTS.users.password, input, OkResponseSchema)),
    },

    memories: {
      list: listMemories,
      /**
       * Create or replace. Rejected with `CONFLICT` when the saved copy is newer than this one,
       * so an old device can't overwrite a newer edit.
       */
      put: async (memory: Memory): Promise<ApiResult<Memory>> =>
        map(
          await send('PUT', API_ENDPOINTS.memories.one(memory.id), memory, MemoryResponseSchema),
          (d) => d.memory,
        ),
      /** `keep`: hold a copy for 30 days so it can be restored. */
      remove: async (id: string, keep: boolean): Promise<ApiResult<true>> =>
        ok(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.memories.one(id),
            query: { keep: keep ? '1' : '0' },
            schema: OkResponseSchema,
          }),
        ),
      deleted: async (): Promise<ApiResult<DeletedMemory[]>> =>
        map(await get(API_ENDPOINTS.memories.deleted, DeletedListResponseSchema), (d) => d.deleted),
      restore: async (id: string): Promise<ApiResult<Memory | null>> =>
        map(
          await send('POST', API_ENDPOINTS.memories.restore(id), {}, RestoreResponseSchema),
          (d) => d.memory,
        ),
    },

    spaces: {
      list: async (): Promise<ApiResult<Space[]>> =>
        map(await get(API_ENDPOINTS.spaces.list, SpaceListResponseSchema), (d) => d.spaces),
      put: async (space: Space): Promise<ApiResult<true>> =>
        ok(await send('PUT', API_ENDPOINTS.spaces.one(space.id), space, OkResponseSchema)),
      remove: async (id: string): Promise<ApiResult<true>> =>
        ok(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.spaces.one(id),
            schema: OkResponseSchema,
          }),
        ),
    },

    events: {
      list: async (): Promise<ApiResult<MemoryEvent[]>> =>
        map(await get(API_ENDPOINTS.events.list, EventListResponseSchema), (d) => d.events),
      put: async (event: MemoryEvent): Promise<ApiResult<true>> =>
        ok(await send('PUT', API_ENDPOINTS.events.one(event.id), event, OkResponseSchema)),
      remove: async (id: string): Promise<ApiResult<true>> =>
        ok(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.events.one(id),
            schema: OkResponseSchema,
          }),
        ),
    },

    photos: {
      /** Multipart body with fields `key` (`<photoId>:<variant>`) and `file`. */
      upload: async (form: FormData): Promise<ApiResult<string>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.photos.upload,
            form,
            schema: PhotoUploadResponseSchema,
            timeoutMs: API_CONFIG.uploadTimeoutMs,
          }),
          (d) => d.key,
        ),
      /** The URL to put straight in an <img src>, so the browser caches it. */
      url: (photoId: string, variant: PhotoVariant): string =>
        urlFor(API_ENDPOINTS.photos.one(photoId, variant)),
      get: async (photoId: string, variant: PhotoVariant): Promise<ApiResult<Blob>> => {
        return sendRaw(
          { method: 'GET', path: API_ENDPOINTS.photos.one(photoId, variant) },
          async (res): Promise<ApiResult<Blob>> => {
            if (!res.ok) return errorFrom(res);
            try {
              return { ok: true, data: await res.blob() };
            } catch {
              return failure(res.status, CLIENT_ERROR.badResponse, 'The photo could not be read.');
            }
          },
        );
      },
    },

    settings: {
      get: async (): Promise<ApiResult<Settings>> =>
        map(await get(API_ENDPOINTS.settings, SettingsResponseSchema), (d) => d.settings),
      put: async (settings: SettingsPatch): Promise<ApiResult<true>> =>
        ok(await send('PUT', API_ENDPOINTS.settings, settings, OkResponseSchema)),
    },

    voice: {
      /** Multipart body with `file` (the recording) and `names` (her people, comma-separated). */
      text: async (form: FormData): Promise<ApiResult<string>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.voice.text,
            form,
            schema: VoiceTextResponseSchema,
            timeoutMs: API_CONFIG.uploadTimeoutMs,
          }),
          (d) => d.text,
        ),
    },

    account: {
      eraseData: async (): Promise<ApiResult<true>> =>
        ok(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.account.data,
            schema: OkResponseSchema,
          }),
        ),
      /** Erases everything and the account itself, after her password. */
      remove: async (password: string): Promise<ApiResult<true>> =>
        ok(await send('DELETE', API_ENDPOINTS.account.remove, { password }, OkResponseSchema)),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
