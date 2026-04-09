/**
 * Unit Test 3 – EventService: cache-first fetch strategy and offline fallback.
 *
 * Verifies that:
 *   - getEvents() returns cached data when the cache is fresh (no API call).
 *   - getEvents() calls the API when the cache is empty.
 *   - getEvents() falls back to SQLite when the API throws and SQLite has data.
 *   - getEvents() re-throws when both API and SQLite are empty.
 */

// ── Mocks ────────────────────────────────────────────────────────────────────

jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn().mockResolvedValue(null),
  getItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(null),
}));

// Mock the database singleton so tests are fully in-memory.
const mockSaveEvents = jest.fn().mockResolvedValue(undefined);
const mockGetEvents = jest.fn().mockResolvedValue([]);
jest.mock('../src/database/Database', () => ({
  database: {
    saveEvents: (...args: unknown[]) => mockSaveEvents(...args),
    getEvents: () => mockGetEvents(),
  },
}));

// Mock the API singleton.
const mockFetchEvents = jest.fn();
jest.mock('../src/api/eventApi', () => ({
  eventApi: {fetchEvents: () => mockFetchEvents()},
}));

// ── Tests ─────────────────────────────────────────────────────────────────────

import {cacheService, CACHE_KEYS} from '../src/services/CacheService';
import {eventService} from '../src/services/EventService';
import {Event} from '../src/types';

const SAMPLE_EVENTS: Event[] = [
  {
    id: '1',
    title: 'Cached Event',
    description: 'desc',
    location: 'Toronto',
    latitude: 43.65,
    longitude: -79.38,
    time: '2026-04-10T19:00:00Z',
    imageUrl: 'https://example.com/img.jpg',
    category: 'Music',
  },
];

describe('EventService – fetch strategy', () => {
  beforeEach(() => {
    cacheService.clearMemory();
    mockFetchEvents.mockReset();
    mockGetEvents.mockReset().mockResolvedValue([]);
    mockSaveEvents.mockReset().mockResolvedValue(undefined);
  });

  it('returns cached data without calling the API when cache is fresh', async () => {
    // Seed in-memory cache with sample events.
    cacheService.setMemory(CACHE_KEYS.EVENTS, SAMPLE_EVENTS, 60_000);

    const events = await eventService.getEvents();

    expect(events).toEqual(SAMPLE_EVENTS);
    expect(mockFetchEvents).not.toHaveBeenCalled();
  });

  it('calls the API and caches results when cache is empty', async () => {
    mockFetchEvents.mockResolvedValue(SAMPLE_EVENTS);

    const events = await eventService.getEvents();

    expect(mockFetchEvents).toHaveBeenCalledTimes(1);
    expect(events).toEqual(SAMPLE_EVENTS);
    expect(mockSaveEvents).toHaveBeenCalledWith(SAMPLE_EVENTS);
  });

  it('falls back to SQLite when API throws and SQLite has data', async () => {
    mockFetchEvents.mockRejectedValue(new Error('Network error'));
    mockGetEvents.mockResolvedValue(SAMPLE_EVENTS);

    const events = await eventService.getEvents();

    expect(events).toEqual(SAMPLE_EVENTS);
  });

  it('re-throws when both API and SQLite are empty', async () => {
    mockFetchEvents.mockRejectedValue(new Error('Network error'));
    mockGetEvents.mockResolvedValue([]);

    await expect(eventService.getEvents()).rejects.toThrow('Network error');
  });
});
