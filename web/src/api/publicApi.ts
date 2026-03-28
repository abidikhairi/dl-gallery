import api from './axiosInstance';
import type { Page, Playlist, Summary, Tag } from '../types';

export const publicApi = {
  getPlaylists: (params?: { page?: number; size?: number; tag?: string }) =>
    api.get<Page<Playlist>>('/public/playlists', { params }),

  getPlaylist: (slug: string) =>
    api.get<Playlist>(`/public/playlists/${slug}`),

  getSummary: (slug: string) =>
    api.get<Summary>(`/public/summaries/${slug}`),

  getTags: () =>
    api.get<Tag[]>('/public/tags'),

  search: (q: string, params?: { page?: number; size?: number }) =>
    api.get<Page<Summary>>('/public/search', { params: { q, ...params } }),
};
