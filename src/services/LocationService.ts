/**
 * LocationService – wraps Geolocation, distance calculation, and Maps deep link.
 *
 * On Android the location permission is requested at runtime.
 * The Haversine formula gives accurate great-circle distances for the
 * distances relevant to a city-level event app.
 */
import {Linking, PermissionsAndroid, Platform} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import {UserLocation} from '../types';

const EARTH_RADIUS_KM = 6371;

function toRad(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

class LocationService {
  /**
   * Request Android fine-location permission.
   * Returns true if granted, false otherwise.
   */
  async requestPermission(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'EventExplorer Location Permission',
        message:
          'EventExplorer needs your location to show distances to nearby events.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Deny',
        buttonPositive: 'Allow',
      },
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }

  /**
   * Get the device's current position.
   * Times out after 10 s; resolves to null if unavailable.
   */
  getCurrentPosition(): Promise<UserLocation | null> {
    return new Promise(resolve => {
      Geolocation.getCurrentPosition(
        position =>
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          }),
        () => resolve(null),
        {enableHighAccuracy: false, timeout: 10_000, maximumAge: 60_000},
      );
    });
  }

  /**
   * Haversine formula – returns the distance in kilometres between two
   * geographic coordinates.
   */
  getDistanceKm(from: UserLocation, to: UserLocation): number {
    const dLat = toRad(to.latitude - from.latitude);
    const dLon = toRad(to.longitude - from.longitude);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(from.latitude)) *
        Math.cos(toRad(to.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return EARTH_RADIUS_KM * c;
  }

  formatDistance(km: number): string {
    if (km < 1) {
      return `${Math.round(km * 1000)} m`;
    }
    return `${km.toFixed(1)} km`;
  }

  /**
   * Deep-links to the native Maps app with the supplied coordinates.
   * On Android this opens Google Maps; on iOS it opens Apple Maps.
   */
  openInMaps(latitude: number, longitude: number, label: string): void {
    const encodedLabel = encodeURIComponent(label);
    const url =
      Platform.OS === 'android'
        ? `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodedLabel})`
        : `maps://?q=${encodedLabel}&ll=${latitude},${longitude}`;

    Linking.canOpenURL(url).then(supported => {
      if (supported) {
        Linking.openURL(url);
      } else {
        // Fallback: open Google Maps in browser.
        Linking.openURL(
          `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
        );
      }
    });
  }
}

export const locationService = new LocationService();
