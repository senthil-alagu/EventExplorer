/**
 * EventDetailScreen – shows full event info.
 *
 * Features:
 *   - Hero image (FastImage cached)
 *   - Distance from user location
 *   - Bookmark toggle
 *   - "Get Directions" deep-links to Google Maps / Apple Maps
 */
import React, {useMemo} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import {useRoute} from '@react-navigation/native';
import type {RouteProp} from '@react-navigation/native';
import {useEventStore} from '../store/useEventStore';
import {locationService} from '../services/LocationService';
import type {RootStackParamList} from '../navigation/types';

type Route = RouteProp<RootStackParamList, 'EventDetail'>;

export const EventDetailScreen: React.FC = () => {
  const route = useRoute<Route>();
  const {eventId} = route.params;

  const {events, bookmarkedIds, userLocation, toggleBookmark} = useEventStore();
  const event = events.find(e => e.id === eventId);

  const isBookmarked = bookmarkedIds.has(eventId);

  const distanceText = useMemo(() => {
    if (!userLocation || !event) {
      return null;
    }
    const km = locationService.getDistanceKm(userLocation, {
      latitude: event.latitude,
      longitude: event.longitude,
    });
    return locationService.formatDistance(km);
  }, [userLocation, event]);

  if (!event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFound}>Event not found.</Text>
      </View>
    );
  }

  const formattedDate = new Date(event.time).toLocaleDateString('en-CA', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <ScrollView>
        {/* Hero image */}
        <FastImage
          style={styles.hero}
          source={{
            uri: event.imageUrl,
            priority: FastImage.priority.high,
            cache: FastImage.cacheControl.immutable,
          }}
          resizeMode={FastImage.resizeMode.cover}
        />

        {/* Category badge */}
        <View style={styles.badgeRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{event.category}</Text>
          </View>
          <TouchableOpacity
            style={styles.bookmarkBtn}
            onPress={() => toggleBookmark(event)}>
            <Text style={styles.bookmarkText}>
              {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body}>
          <Text style={styles.title}>{event.title}</Text>

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🗓</Text>
            <Text style={styles.infoText}>{formattedDate}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📍</Text>
            <Text style={styles.infoText}>{event.location}</Text>
          </View>

          {distanceText && (
            <View style={styles.infoRow}>
              <Text style={styles.infoIcon}>🧭</Text>
              <Text style={[styles.infoText, styles.distanceText]}>
                {distanceText} from you
              </Text>
            </View>
          )}

          <Text style={styles.sectionHeader}>About</Text>
          <Text style={styles.description}>{event.description}</Text>
        </View>
      </ScrollView>

      {/* Get Directions CTA */}
      <View style={styles.ctaBar}>
        <TouchableOpacity
          style={styles.ctaBtn}
          onPress={() =>
            locationService.openInMaps(
              event.latitude,
              event.longitude,
              event.location,
            )
          }>
          <Text style={styles.ctaBtnText}>🗺  Get Directions</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {flex: 1, backgroundColor: '#fff'},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center'},
  notFound: {fontSize: 16, color: '#999'},
  hero: {width: '100%', height: 240, backgroundColor: '#e0e0e0'},
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  badge: {
    backgroundColor: '#E8173A',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {color: '#fff', fontWeight: '700', fontSize: 12},
  bookmarkBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 6,
  },
  bookmarkText: {fontSize: 15, color: '#E8173A', fontWeight: '600'},
  body: {padding: 16},
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1a1a1a',
    marginBottom: 16,
    lineHeight: 28,
  },
  infoRow: {flexDirection: 'row', alignItems: 'flex-start', marginBottom: 8},
  infoIcon: {fontSize: 16, marginRight: 8, marginTop: 1},
  infoText: {fontSize: 14, color: '#444', flex: 1, lineHeight: 20},
  distanceText: {color: '#E8173A', fontWeight: '600'},
  sectionHeader: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginTop: 20,
    marginBottom: 8,
  },
  description: {fontSize: 15, color: '#555', lineHeight: 23},
  ctaBar: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  ctaBtn: {
    backgroundColor: '#E8173A',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  ctaBtnText: {color: '#fff', fontWeight: '700', fontSize: 16},
});
