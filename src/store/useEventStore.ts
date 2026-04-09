/**
 * useEventStore – Zustand store acting as the ViewModel in MVVM.
 *
 * Responsibilities:
 *   - Hold and expose UI state (events, bookmarks, loading, error, location)
 *   - Delegate data operations to services (EventService, Database, LocationService)
 *   - Provide actions that views call directly
 *
 * Views never import services directly – all state flows through this store.
 */
import {create} from 'zustand';
import {Event, BookmarkedEvent, UserLocation, LoadingState, AppError} from '../types';
import {eventService} from '../services/EventService';
import {database} from '../database/Database';
import {locationService} from '../services/LocationService';

interface EventState {
  // ── State ─────────────────────────────────────────────────────────────────
  events: Event[];
  bookmarks: BookmarkedEvent[];
  bookmarkedIds: Set<string>;
  userLocation: UserLocation | null;
  loadingState: LoadingState;
  error: AppError | null;

  // ── Actions ───────────────────────────────────────────────────────────────
  loadEvents: (forceRefresh?: boolean) => Promise<void>;
  loadBookmarks: () => Promise<void>;
  toggleBookmark: (event: Event) => Promise<void>;
  fetchUserLocation: () => Promise<void>;
  clearError: () => void;
}

export const useEventStore = create<EventState>((set, get) => ({
  events: [],
  bookmarks: [],
  bookmarkedIds: new Set(),
  userLocation: null,
  loadingState: 'idle',
  error: null,

  loadEvents: async (forceRefresh = false) => {
    set({loadingState: 'loading', error: null});
    try {
      const events = await eventService.getEvents(forceRefresh);
      set({events, loadingState: 'success'});
    } catch (err) {
      set({
        loadingState: 'error',
        error: {message: (err as Error).message ?? 'Failed to load events.'},
      });
    }
  },

  loadBookmarks: async () => {
    const bookmarks = await database.getBookmarks();
    const bookmarkedIds = new Set(bookmarks.map(b => b.id));
    set({bookmarks, bookmarkedIds});
  },

  toggleBookmark: async (event: Event) => {
    const {bookmarkedIds} = get();
    if (bookmarkedIds.has(event.id)) {
      await database.removeBookmark(event.id);
    } else {
      await database.addBookmark(event);
    }
    // Reload to keep store in sync with DB.
    await get().loadBookmarks();
  },

  fetchUserLocation: async () => {
    const granted = await locationService.requestPermission();
    if (!granted) {
      return;
    }
    const location = await locationService.getCurrentPosition();
    set({userLocation: location});
  },

  clearError: () => set({error: null}),
}));
