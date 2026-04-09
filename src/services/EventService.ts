/**
 * EventService – orchestrates API calls, caching, and local DB persistence.
 * This is the single entry point the ViewModel/Store uses to get event data.
 *
 * Strategy:
 *   1. Return disk-cached data immediately (if fresh) → fast perceived load.
 *   2. If stale or missing → call API, persist to cache + SQLite.
 *   3. On network failure → return whatever SQLite has (last-fetched events).
 */
import {Event} from '../types';
import {eventApi} from '../api/eventApi';
import {cacheService, CACHE_KEYS} from './CacheService';
import {database} from '../database/Database';

class EventService {
  /**
   * Returns events using the cache-then-network strategy.
   * @param forceRefresh – bypass cache and always hit the API
   */
  async getEvents(forceRefresh = false): Promise<Event[]> {
    // 1. Try in-memory / disk cache first.
    if (!forceRefresh) {
      const cached = await cacheService.getDisk<Event[]>(CACHE_KEYS.EVENTS);
      if (cached) {
        return cached;
      }
    }

    try {
      // 2. Fetch fresh data from API.
      const events = await eventApi.fetchEvents();

      // 3. Persist to cache (5 min TTL) and SQLite.
      await cacheService.setDisk(CACHE_KEYS.EVENTS, events);
      await database.saveEvents(events);

      return events;
    } catch (error) {
      // 4. Network failure – fall back to SQLite (last-fetched events).
      const stored = await database.getEvents();
      if (stored.length > 0) {
        return stored;
      }
      throw error; // Nothing cached either – propagate so UI can show error state.
    }
  }

  /**
   * Force a background refresh without affecting loading state in UI.
   * Called by the background fetch task.
   */
  async backgroundRefresh(): Promise<void> {
    try {
      const events = await eventApi.fetchEvents();
      await cacheService.setDisk(CACHE_KEYS.EVENTS, events);
      await database.saveEvents(events);
    } catch {
      // Silently fail – background refresh is best-effort.
    }
  }
}

export const eventService = new EventService();
