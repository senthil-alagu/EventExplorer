/**
 * EventListScreen – home screen showing all events.
 *
 * - Loads events on mount (cache-first strategy via EventService)
 * - Pull-to-refresh forces a cache bypass
 * - Shows user distance to each event (requires location permission)
 * - Filters by category via horizontal chip bar
 */
import React, {useEffect, useState, useCallback} from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Text,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {StackNavigationProp} from '@react-navigation/stack';
import {useEventStore} from '../store/useEventStore';
import {EventCard} from '../components/EventCard';
import {ErrorBanner} from '../components/ErrorBanner';
import {Event} from '../types';
import type {RootStackParamList} from '../navigation/types';

type Nav = StackNavigationProp<RootStackParamList, 'EventList'>;

const CATEGORIES = ['All', 'Music', 'Food', 'Arts', 'Sports', 'Outdoors', 'Tech', 'Entertainment'];

export const EventListScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const {
    events,
    bookmarkedIds,
    userLocation,
    loadingState,
    error,
    loadEvents,
    loadBookmarks,
    toggleBookmark,
    fetchUserLocation,
    clearError,
  } = useEventStore();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEvents();
    loadBookmarks();
    fetchUserLocation();
  }, [loadEvents, loadBookmarks, fetchUserLocation]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadEvents(true);
    setRefreshing(false);
  }, [loadEvents]);

  const filteredEvents =
    selectedCategory === 'All'
      ? events
      : events.filter(e => e.category === selectedCategory);

  const handleEventPress = (event: Event) => {
    navigation.navigate('EventDetail', {eventId: event.id});
  };

  const renderItem = ({item}: {item: Event}) => (
    <EventCard
      event={item}
      isBookmarked={bookmarkedIds.has(item.id)}
      userLocation={userLocation}
      onPress={() => handleEventPress(item)}
      onBookmarkToggle={() => toggleBookmark(item)}
    />
  );

  return (
    <View style={styles.container}>
      {/* Category filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipBar}
        contentContainerStyle={styles.chipContent}>
        {CATEGORIES.map(cat => (
          <TouchableOpacity
            key={cat}
            style={[styles.chip, selectedCategory === cat && styles.chipActive]}
            onPress={() => setSelectedCategory(cat)}>
            <Text
              style={[
                styles.chipText,
                selectedCategory === cat && styles.chipTextActive,
              ]}>
              {cat}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loadingState === 'loading' && !refreshing && (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#E8173A" />
          <Text style={styles.loadingText}>Finding events near you…</Text>
        </View>
      )}

      {loadingState === 'error' && error && (
        <ErrorBanner
          message={`${error.message}\n\nShowing cached events if available.`}
          onRetry={() => {
            clearError();
            loadEvents(true);
          }}
        />
      )}

      {(loadingState === 'success' || loadingState === 'error') && (
        <FlatList
          data={filteredEvents}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#E8173A']}
              tintColor="#E8173A"
            />
          }
          ListEmptyComponent={
            <View style={styles.centered}>
              <Text style={styles.emptyText}>No events found.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F5F7'},
  chipBar: {maxHeight: 48, backgroundColor: '#fff'},
  chipContent: {paddingHorizontal: 12, paddingVertical: 8, gap: 8},
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#DDD',
  },
  chipActive: {backgroundColor: '#E8173A', borderColor: '#E8173A'},
  chipText: {fontSize: 13, color: '#444', fontWeight: '500'},
  chipTextActive: {color: '#fff'},
  list: {paddingTop: 16, paddingBottom: 32},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32},
  loadingText: {marginTop: 12, color: '#666', fontSize: 14},
  emptyText: {color: '#999', fontSize: 16},
});
