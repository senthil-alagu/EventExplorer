import React from 'react';
import {View, Text, TouchableOpacity, StyleSheet} from 'react-native';
import FastImage from 'react-native-fast-image';
import {Event, UserLocation} from '../types';
import {locationService} from '../services/LocationService';

interface Props {
  event: Event;
  isBookmarked: boolean;
  userLocation: UserLocation | null;
  onPress: () => void;
  onBookmarkToggle: () => void;
}

export const EventCard: React.FC<Props> = ({
  event,
  isBookmarked,
  userLocation,
  onPress,
  onBookmarkToggle,
}) => {
  const distanceText = React.useMemo(() => {
    if (!userLocation) {
      return null;
    }
    const km = locationService.getDistanceKm(userLocation, {
      latitude: event.latitude,
      longitude: event.longitude,
    });
    return locationService.formatDistance(km);
  }, [userLocation, event.latitude, event.longitude]);

  const formattedDate = React.useMemo(() => {
    const date = new Date(event.time);
    return date.toLocaleDateString('en-CA', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [event.time]);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <FastImage
        style={styles.image}
        source={{
          uri: event.imageUrl,
          priority: FastImage.priority.normal,
          cache: FastImage.cacheControl.immutable,
        }}
        resizeMode={FastImage.resizeMode.cover}
      />
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{event.category}</Text>
      </View>
      <TouchableOpacity
        style={styles.bookmarkBtn}
        onPress={onBookmarkToggle}
        hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
        <Text style={styles.bookmarkIcon}>{isBookmarked ? '★' : '☆'}</Text>
      </TouchableOpacity>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {event.title}
        </Text>
        <Text style={styles.meta}>{formattedDate}</Text>
        <View style={styles.row}>
          <Text style={styles.location} numberOfLines={1}>
            📍 {event.location}
          </Text>
          {distanceText && (
            <Text style={styles.distance}>{distanceText} away</Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 16,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 160,
    backgroundColor: '#e0e0e0',
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#E8173A',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  bookmarkBtn: {
    position: 'absolute',
    top: 8,
    right: 12,
  },
  bookmarkIcon: {
    fontSize: 26,
    color: '#FFD700',
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: '#666',
    marginBottom: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  location: {
    fontSize: 13,
    color: '#444',
    flex: 1,
  },
  distance: {
    fontSize: 12,
    color: '#E8173A',
    fontWeight: '600',
    marginLeft: 8,
  },
});
