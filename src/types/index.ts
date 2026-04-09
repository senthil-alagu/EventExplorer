export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  latitude: number;
  longitude: number;
  time: string; // ISO 8601
  imageUrl: string;
  category: string;
}

export interface BookmarkedEvent extends Event {
  bookmarkedAt: string; // ISO 8601
}

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface CacheEntry<T> {
  data: T;
  fetchedAt: number; // Unix timestamp ms
  ttl: number; // ms
}

export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface AppError {
  message: string;
  code?: string;
}
