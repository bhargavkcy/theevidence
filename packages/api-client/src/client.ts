/**
 * The one way any client talks to the backend. Responsibilities: build URLs from
 * API_ENDPOINTS, attach the session cookie, enforce timeouts, validate every response at
 * runtime, and turn every failure into a typed ApiResult — callers never catch.
 *
 * Platform-neutral: the browser passes origin '' (same-origin `/api/v1/...`); the mobile app
 * passes the web origin. Both reach the backend through the Next.js proxy.
 */

import type { z } from 'zod';
import { API_CONFIG, API_ENDPOINTS, type MediaVariant } from '@evidence/config';
import {
  API_ERROR,
  CLIENT_ERROR,
  type ApiErrorCode,
  type ClientErrorCode,
} from '@evidence/constants';
import type { Post } from '@evidence/core';
import {
  ApiErrorSchema,
  MediaUploadResponseSchema,
  VoiceTextResponseSchema,
  MetaResponseSchema,
  OkResponseSchema,
  PostListResponseSchema,
  PostResponseSchema,
  RestoreResponseSchema,
  UserResponseSchema,
  type LoginInput,
  type RegisterInput,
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

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';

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

  async function send(spec: {
    method: Method;
    path: string;
    json?: unknown;
    form?: FormData;
    query?: Record<string, string>;
    timeoutMs?: number;
  }): Promise<Response | ApiFailure> {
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
      return await doFetch(urlFor(spec.path, spec.query), {
        method: spec.method,
        headers,
        credentials: 'include',
        signal: controller.signal,
        ...(body !== undefined ? { body } : {}),
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        return failure(0, CLIENT_ERROR.timeout, 'The request took too long. Please try again.');
      }
      return failure(0, CLIENT_ERROR.network, 'Can’t reach Mira. Check your connection.');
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

  async function request<T>(spec: RequestSpec<T>): Promise<ApiResult<T>> {
    const res = await send(spec);
    if (!(res instanceof Response)) return res;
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
  }

  const map = <A, B>(r: ApiResult<A>, f: (a: A) => B): ApiResult<B> =>
    r.ok ? { ok: true, data: f(r.data) } : r;

  return {
    auth: {
      register: async (input: RegisterInput): Promise<ApiResult<User>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.auth.register,
            json: input,
            schema: UserResponseSchema,
          }),
          (d) => d.user,
        ),
      login: async (input: LoginInput): Promise<ApiResult<User>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.auth.login,
            json: input,
            schema: UserResponseSchema,
          }),
          (d) => d.user,
        ),
      logout: async (): Promise<ApiResult<true>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.auth.logout,
            json: {},
            schema: OkResponseSchema,
          }),
          () => true as const,
        ),
      me: async (): Promise<ApiResult<User>> =>
        map(
          await request({ method: 'GET', path: API_ENDPOINTS.auth.me, schema: UserResponseSchema }),
          (d) => d.user,
        ),
    },

    posts: {
      list: async (): Promise<ApiResult<Post[]>> =>
        map(
          await request({
            method: 'GET',
            path: API_ENDPOINTS.posts.list,
            schema: PostListResponseSchema,
          }),
          (d) => d.posts,
        ),
      /** Idempotent create-or-update (ARCHITECTURE D7). */
      put: async (post: Post): Promise<ApiResult<Post>> =>
        map(
          await request({
            method: 'PUT',
            path: API_ENDPOINTS.posts.one(post.id),
            json: post,
            schema: PostResponseSchema,
          }),
          (d) => d.post,
        ),
      remove: async (id: string, keepTombstone: boolean): Promise<ApiResult<true>> =>
        map(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.posts.one(id),
            query: { tombstone: keepTombstone ? '1' : '0' },
            schema: OkResponseSchema,
          }),
          () => true as const,
        ),
      restore: async (id: string): Promise<ApiResult<Post | null>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.posts.restore(id),
            json: {},
            schema: RestoreResponseSchema,
          }),
          (d) => d.post,
        ),
    },

    media: {
      /** Multipart body with fields `key` (`<imageId>:<variant>`) and `file`. */
      upload: async (form: FormData): Promise<ApiResult<string>> =>
        map(
          await request({
            method: 'POST',
            path: API_ENDPOINTS.media.upload,
            form,
            schema: MediaUploadResponseSchema,
            timeoutMs: API_CONFIG.uploadTimeoutMs,
          }),
          (d) => d.key,
        ),
      get: async (imageId: string, variant: MediaVariant): Promise<ApiResult<Blob>> => {
        const res = await send({ method: 'GET', path: API_ENDPOINTS.media.one(imageId, variant) });
        if (!(res instanceof Response)) return res;
        if (!res.ok) return errorFrom(res);
        try {
          return { ok: true, data: await res.blob() };
        } catch {
          return failure(res.status, CLIENT_ERROR.badResponse, 'The image could not be read.');
        }
      },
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

    meta: {
      get: async (key: string): Promise<ApiResult<unknown>> =>
        map(
          await request({
            method: 'GET',
            path: API_ENDPOINTS.meta.one(key),
            schema: MetaResponseSchema,
          }),
          (d) => d.value,
        ),
      put: async (key: string, value: unknown): Promise<ApiResult<true>> =>
        map(
          await request({
            method: 'PUT',
            path: API_ENDPOINTS.meta.one(key),
            json: { value },
            schema: OkResponseSchema,
          }),
          () => true as const,
        ),
    },

    account: {
      eraseData: async (): Promise<ApiResult<true>> =>
        map(
          await request({
            method: 'DELETE',
            path: API_ENDPOINTS.account.data,
            schema: OkResponseSchema,
          }),
          () => true as const,
        ),
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
