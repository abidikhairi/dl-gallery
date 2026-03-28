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
  topic?: string;
  tags: string[];
  tldr?: string;
  sections: Section[];
  createdAt: string;
  updatedAt: string;
}

export interface Playlist {
  id: number;
  slug: string;
  title: string;
  description?: string;
  status: 'DRAFT' | 'PUBLISHED';
  tags: Tag[];
  summaries: PlaylistSummaryItem[];
  coverImageUrl?: string;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlaylistSummaryItem {
  sortOrder: number;
  summary: Summary;
}

export interface Tag {
  id: number;
  name: string;
  color?: string;
}

export interface AdminUser {
  id: number;
  username: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AdminUser;
}

export interface ApiError {
  status: number;
  error: string;
  message: string;
  timestamp: string;
  path: string;
}

export interface Page<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
