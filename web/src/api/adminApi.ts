import api from './axiosInstance';
import type { Page, Playlist, Summary, Tag } from '../types';

export const adminApi = {
  // Summaries
  getSummaries: (params?: { page?: number; size?: number }) =>
    api.get<Page<Summary>>('/admin/summaries', { params }),
  getSummary: (id: number) =>
    api.get<Summary>(`/admin/summaries/${id}`),
  createSummary: (data: Partial<Summary>) =>
    api.post<Summary>('/admin/summaries', data),
  updateSummary: (id: number, data: Partial<Summary>) =>
    api.put<Summary>(`/admin/summaries/${id}`, data),
  deleteSummary: (id: number) =>
    api.delete(`/admin/summaries/${id}`),

  // Playlists
  getPlaylists: (params?: { page?: number; size?: number }) =>
    api.get<Page<Playlist>>('/admin/playlists', { params }),
  getPlaylist: (id: number) =>
    api.get<Playlist>(`/admin/playlists/${id}`),
  createPlaylist: (data: Partial<Playlist>) =>
    api.post<Playlist>('/admin/playlists', data),
  updatePlaylist: (id: number, data: Partial<Playlist>) =>
    api.put<Playlist>(`/admin/playlists/${id}`, data),
  deletePlaylist: (id: number) =>
    api.delete(`/admin/playlists/${id}`),
  publishPlaylist: (id: number) =>
    api.patch(`/admin/playlists/${id}/publish`),
  unpublishPlaylist: (id: number) =>
    api.patch(`/admin/playlists/${id}/unpublish`),
  addSummaryToPlaylist: (playlistId: number, summaryId: number, sortOrder: number) =>
    api.post(`/admin/playlists/${playlistId}/summaries`, { summaryId, sortOrder }),
  removeSummaryFromPlaylist: (playlistId: number, summaryId: number) =>
    api.delete(`/admin/playlists/${playlistId}/summaries/${summaryId}`),
  reorderPlaylistSummaries: (playlistId: number, summaryIds: number[]) =>
    api.put(`/admin/playlists/${playlistId}/summaries/reorder`, { summaryIds }),

  // Tags
  getTags: () => api.get<Tag[]>('/admin/tags'),
  createTag: (data: Partial<Tag>) => api.post<Tag>('/admin/tags', data),
  updateTag: (id: number, data: Partial<Tag>) => api.put<Tag>(`/admin/tags/${id}`, data),
  deleteTag: (id: number) => api.delete(`/admin/tags/${id}`),
};
