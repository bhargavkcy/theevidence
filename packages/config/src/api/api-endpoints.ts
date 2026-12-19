/**
 * Centralized API endpoint paths, relative to API_CONFIG.basePath. One responsibility: the
 * backend's URL space. Path builders encode their parameters so no caller concatenates URLs.
 */

const enc = encodeURIComponent;

export type PhotoVariant = 'thumb' | 'original';

export const API_ENDPOINTS = {
  auth: {
    register: '/auth/register',
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
  },
  users: {
    me: '/users/me',
    password: '/users/me/password',
  },
  memories: {
    list: '/memories',
    one: (id: string): string => `/memories/${enc(id)}`,
    deleted: '/memories/deleted',
    restore: (id: string): string => `/memories/${enc(id)}/restore`,
  },
  spaces: {
    list: '/spaces',
    one: (id: string): string => `/spaces/${enc(id)}`,
  },
  events: {
    list: '/events',
    one: (id: string): string => `/events/${enc(id)}`,
  },
  photos: {
    upload: '/photos',
    one: (photoId: string, variant: PhotoVariant): string => `/photos/${enc(photoId)}/${variant}`,
  },
  settings: '/settings',
  voice: {
    text: '/voice/text',
  },
  account: {
    data: '/account/data',
    remove: '/account',
  },
} as const;
