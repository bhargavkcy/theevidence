/**
 * Centralized API endpoint paths, relative to API_CONFIG.basePath. One responsibility: the
 * backend's URL space. Path builders encode their parameters so no caller concatenates URLs.
 */

const enc = encodeURIComponent;

export type MediaVariant = 'thumb' | 'original';

export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  posts: {
    list: '/posts',
    one: (id: string): string => `/posts/${enc(id)}`,
    restore: (id: string): string => `/posts/${enc(id)}/restore`,
  },
  media: {
    upload: '/media',
    one: (imageId: string, variant: MediaVariant): string => `/media/${enc(imageId)}/${variant}`,
  },
  meta: {
    one: (key: string): string => `/meta/${enc(key)}`,
  },
  voice: {
    text: '/voice/text',
  },
  account: {
    data: '/account/data',
  },
} as const;
