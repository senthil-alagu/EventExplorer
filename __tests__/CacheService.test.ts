/**
 * Unit Test 2 – CacheService: in-memory TTL cache.
 *
 * Verifies that:
 *   - Cached values are returned within TTL.
 *   - Entries expire correctly after TTL elapses.
 *   - clearMemory() evicts all entries.
 */
import {cacheService} from '../src/services/CacheService';

// Mock AsyncStorage so disk tests don't need a real device.
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn().mockResolvedValue(null),
  getItem: jest.fn().mockResolvedValue(null),
  removeItem: jest.fn().mockResolvedValue(null),
}));

describe('CacheService – in-memory cache', () => {
  beforeEach(() => {
    cacheService.clearMemory();
  });

  it('returns cached value within TTL', () => {
    const key = 'test:events';
    const payload = [{id: '1', title: 'Test Event'}];
    cacheService.setMemory(key, payload, 60_000);

    const result = cacheService.getMemory<typeof payload>(key);
    expect(result).toEqual(payload);
  });

  it('returns null for a missing key', () => {
    const result = cacheService.getMemory('nonexistent');
    expect(result).toBeNull();
  });

  it('returns null after TTL expires', () => {
    jest.useFakeTimers();
    const key = 'test:ttl';
    cacheService.setMemory(key, {data: 'value'}, 1_000); // 1 second TTL

    // Advance time past TTL.
    jest.advanceTimersByTime(1_001);

    const result = cacheService.getMemory(key);
    expect(result).toBeNull();
    jest.useRealTimers();
  });

  it('clearMemory evicts all entries', () => {
    cacheService.setMemory('a', 'value-a', 60_000);
    cacheService.setMemory('b', 'value-b', 60_000);
    cacheService.clearMemory();

    expect(cacheService.getMemory('a')).toBeNull();
    expect(cacheService.getMemory('b')).toBeNull();
  });
});
