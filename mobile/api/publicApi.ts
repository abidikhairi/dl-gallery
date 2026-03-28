import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: `${API_URL}/api/v1/public`,
  headers: { 'Content-Type': 'application/json' },
});

export interface Section {
  title: string;
  description: string;
  text: string;
}

export interface Summary {
  id: number;
  slug: string;
  title: string;
  shortTitle?: string;
  authors: string;
  venue?: string;
  year?: number;
  tags: string[];
  tldr?: string;
  sections: Section[];
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
}

export interface Playlist {
  id: number;
  slug: string;
  title: string;
  description?: string;
  status: string;
  tags: Tag[];
  summaries: { sortOrder: number; summary: Summary }[];
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export const publicApi = {
  getPlaylists: (params?: { page?: number; size?: number; tag?: string }) =>
    api.get<Page<Playlist>>('/playlists', { params }),
  getPlaylist: (slug: string) =>
    api.get<Playlist>(`/playlists/${slug}`),
  getSummary: (slug: string) =>
    api.get<Summary>(`/summaries/${slug}`),
  getTags: () =>
    api.get<Tag[]>('/tags'),
  search: (q: string) =>
    api.get<Page<Summary>>('/search', { params: { q } }),
};
