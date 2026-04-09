/**
 * CacheService – two-tier cache:
 *   1. In-memory (fast, lost on app restart)
 *   2. AsyncStorage (disk, survives restarts)
 *
 * Each entry has a TTL (time-to-live). Stale entries are silently dropped.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import {CacheEntry} from '../types';

const DEFAULT_TTL_MS = 5 * 60 * 1_000; // 5 minutes

class CacheService {
  private memoryCache = new Map<string, CacheEntry<unknown>>();

  private isExpired<T>(entry: CacheEntry<T>): boolean {
    return Date.now() - entry.fetchedAt > entry.ttl;
  }

  // ── In-memory ────────────────────────────────────────────────────────────

  setMemory<T>(key: string, data: T, ttl = DEFAULT_TTL_MS): void {
    this.memoryCache.set(key, {data, fetchedAt: Date.now(), ttl});
  }

  getMemory<T>(key: string): T | null {
    const entry = this.memoryCache.get(key) as CacheEntry<T> | undefined;
    if (!entry || this.isExpired(entry)) {
      this.memoryCache.delete(key);
      return null;
    }
    return entry.data;
  }

  // ── Disk (AsyncStorage) ──────────────────────────────────────────────────

  async setDisk<T>(key: string, data: T, ttl = DEFAULT_TTL_MS): Promise<void> {
    const entry: CacheEntry<T> = {data, fetchedAt: Date.now(), ttl};
    await AsyncStorage.setItem(key, JSON.stringify(entry));
    // Also seed memory cache so the next read is instant.
    this.memoryCache.set(key, entry as CacheEntry<unknown>);
  }

  async getDisk<T>(key: string): Promise<T | null> {
    // Check memory first to avoid disk I/O.
    const mem = this.getMemory<T>(key);
    if (mem !== null) {
      return mem;
    }
    try {
      const raw = await AsyncStorage.getItem(key);
      if (!raw) {
        return null;
      }
      const entry: CacheEntry<T> = JSON.parse(raw);
      if (this.isExpired(entry)) {
        await AsyncStorage.removeItem(key);
        return null;
      }
      // Promote to memory cache for fast subsequent reads.
      this.memoryCache.set(key, entry as CacheEntry<unknown>);
      return entry.data;
    } catch {
      return null;
    }
  }

  async clearDisk(key: string): Promise<void> {
    this.memoryCache.delete(key);
    await AsyncStorage.removeItem(key);
  }

  clearMemory(): void {
    this.memoryCache.clear();
  }
}

export const cacheService = new CacheService();

// Cache key constants – keep in one place to avoid typos.
export const CACHE_KEYS = {
  EVENTS: 'cache:events',
};
