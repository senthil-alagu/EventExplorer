/**
 * Unit Test 1 – LocationService: Haversine distance calculation.
 *
 * Tests that getDistanceKm returns accurate distances and that
 * formatDistance correctly switches between metres and kilometres.
 */

// Mock native modules that aren't available in the Jest environment.
jest.mock('@react-native-community/geolocation', () => ({
  getCurrentPosition: jest.fn(),
  requestAuthorization: jest.fn(),
  addListener: jest.fn(),
  removeListeners: jest.fn(),
}));

import {locationService} from '../src/services/LocationService';

describe('LocationService – distance calculation', () => {
  // Toronto City Hall → Scotiabank Arena (known ~1.1 km)
  const cityHall = {latitude: 43.6532, longitude: -79.3832};
  const scotiabank = {latitude: 43.6435, longitude: -79.3791};

  it('returns approximate distance between two Toronto landmarks', () => {
    const km = locationService.getDistanceKm(cityHall, scotiabank);
    // The great-circle distance is ~1.1 km; allow ±0.2 km tolerance.
    expect(km).toBeGreaterThan(0.9);
    expect(km).toBeLessThan(1.3);
  });

  it('returns 0 for identical coordinates', () => {
    const km = locationService.getDistanceKm(cityHall, cityHall);
    expect(km).toBeCloseTo(0, 5);
  });

  it('formatDistance shows metres when distance < 1 km', () => {
    const result = locationService.formatDistance(0.35);
    expect(result).toBe('350 m');
  });

  it('formatDistance shows kilometres with one decimal when distance >= 1 km', () => {
    const result = locationService.formatDistance(2.567);
    expect(result).toBe('2.6 km');
  });
});
