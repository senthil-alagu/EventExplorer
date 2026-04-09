/**
 * BookmarksScreen – shows events the user has saved.
 *
 * Data comes from SQLite via the store – fully available offline.
 */
import React, {useEffect} from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import type {StackNavigationProp} from '@react-navigation/stack';
import {useEventStore} from '../store/useEventStore';
import {EventCard} from '../components/EventCard';
import {BookmarkedEvent} from '../types';
import type {RootStackParamList} from '../navigation/types';

type Nav = StackNavigationProp<RootStackParamList, 'Bookmarks'>;

export const BookmarksScreen: React.FC = () => {
  const navigation = useNavigation<Nav>();
  const {bookmarks, bookmarkedIds, userLocation, loadBookmarks, toggleBookmark} =
    useEventStore();

  useEffect(() => {
    loadBookmarks();
  }, [loadBookmarks]);

  const renderItem = ({item}: {item: BookmarkedEvent}) => (
    <EventCard
      event={item}
      isBookmarked={bookmarkedIds.has(item.id)}
      userLocation={userLocation}
      onPress={() => navigation.navigate('EventDetail', {eventId: item.id})}
      onBookmarkToggle={() => toggleBookmark(item)}
    />
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={bookmarks}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>☆</Text>
            <Text style={styles.emptyTitle}>No bookmarks yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the star on any event to save it here for quick access — even
              offline.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#F5F5F7'},
  list: {paddingTop: 16, paddingBottom: 32},
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: {fontSize: 64, color: '#CCC', marginBottom: 16},
  emptyTitle: {fontSize: 18, fontWeight: '700', color: '#555', marginBottom: 8},
  emptySubtitle: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});
