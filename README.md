# EventExplorer

> **Built with:** Claude (AI coding assistant) + Warp (terminal) + React Native
>
> I used modern development tools to build this architecture and code.
---

## Overview

EventExplorer is a React Native application (Android-first) that lets users discover nearby events, bookmark favourites, and navigate to venues — all with robust offline support.

---

## 🎥 Demo Video

See the app in action: [`demo/Rogers-2.webm`](demo/Rogers-2.webm)

The video demonstrates:
- Event list browsing with distance calculations
- Bookmarking events
- Location-based features
- Offline-first architecture


## Tech Stack

| Concern | Library / Tool |
|---|---|
| Framework | React Native 0.76.7 (New Architecture) |
| Language | TypeScript |
| State / ViewModel | Zustand 5 |
| Navigation | React Navigation 6 (Stack + Bottom Tabs) |
| Local DB | react-native-sqlite-storage (SQLite) |
| API Cache | AsyncStorage (disk) + in-memory Map (TTL) |
| Image Cache | react-native-fast-image |
| Geolocation | @react-native-community/geolocation |
| HTTP Client | Axios |
| Background Fetch | react-native-background-fetch |
| Testing | Jest |
| Linting | ESLint + Prettier (RN community config) |

---

## Prerequisites

| Tool | Version |
|---|---|
| Node.js | ≥ 18 (tested on 25.5.0) |
| Java JDK | 17 (`/opt/homebrew/opt/openjdk@17`) |
| Android SDK | Platform 34 or 35, Build-Tools 35.0.0 |
| Android Emulator | API 34+ recommended |

### Set JAVA_HOME (required before every build session)

```bash
export JAVA_HOME="/opt/homebrew/Cellar/openjdk@17/17.0.17/libexec/openjdk.jdk/Contents/Home"
export PATH="$JAVA_HOME/bin:$PATH"
```

Add to `~/.zshrc` to make permanent.

---

## Run Steps

```bash
# 1. Install dependencies
cd EventExplorer
npm install

# 2. Start Metro bundler (keep this terminal open)
export JAVA_HOME="/opt/homebrew/Cellar/openjdk@17/17.0.17/libexec/openjdk.jdk/Contents/Home"
npx react-native start

# 3. Run on Android (new terminal)
export JAVA_HOME="/opt/homebrew/Cellar/openjdk@17/17.0.17/libexec/openjdk.jdk/Contents/Home"
export ANDROID_HOME="$HOME/Library/Android/sdk"
export PATH="$ANDROID_HOME/platform-tools:$PATH"
npx react-native run-android

# 4. Run unit tests
npm test
```

---

## Architecture

The app follows **MVVM with Clean Architecture layering**:

```
┌─────────────────────────────────────────────────────────┐
│                       VIEW LAYER                        │
│  EventListScreen  │  EventDetailScreen  │ BookmarksScreen│
│             (React Native components)                   │
└──────────────────────────┬──────────────────────────────┘
                           │ reads/calls
┌──────────────────────────▼──────────────────────────────┐
│                    VIEWMODEL LAYER                      │
│              useEventStore (Zustand)                    │
│   events │ bookmarks │ location │ loadingState │ error  │
└──────┬───────────┬──────────────────┬───────────────────┘
       │           │                  │
┌──────▼──┐  ┌─────▼──────┐  ┌───────▼────────┐
│ EVENT   │  │  DATABASE  │  │   LOCATION     │
│ SERVICE │  │  (SQLite)  │  │   SERVICE      │
└──────┬──┘  └────────────┘  └────────────────┘
       │
┌──────▼────────────────────────────────────────┐
│               DATA LAYER                      │
│  EventApi (Axios/Mock)  │  CacheService       │
│                         │  (Memory + Disk TTL)│
└───────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | Files | Responsibility |
|---|---|---|
| View | `src/screens/`, `src/components/` | Render UI, dispatch actions |
| ViewModel | `src/store/useEventStore.ts` | Hold UI state, coordinate services |
| Service | `src/services/` | Business logic, caching, location |
| Data | `src/api/`, `src/database/` | Network, persistence |
| Types | `src/types/index.ts` | Shared interfaces |

---

## Sequence Diagram – Event List Load

```
User opens app
      │
      ▼
App.tsx: database.open() → backgroundRefreshService.configure()
      │
      ▼
EventListScreen: useEffect → store.loadEvents()
      │
      ▼
EventService.getEvents()
      │
      ├── CacheService.getDisk(EVENTS)
      │       ├── [HIT, fresh]  ──────────────────────────► return cached events
      │       └── [MISS / stale]
      │                │
      │                ▼
      │          EventApi.fetchEvents()
      │                ├── [SUCCESS] → CacheService.setDisk()
      │                │             → Database.saveEvents()
      │                │             → return fresh events
      │                └── [NETWORK ERROR]
      │                          │
      │                          ▼
      │                  Database.getEvents()
      │                          ├── [has data] → return stale events
      │                          └── [empty]    → throw (UI shows error)
      │
      ▼
Store updates: events[] + loadingState = 'success'
      │
      ▼
FlatList renders EventCards with distance badges
```

---

## Caching Strategy

| Layer | Mechanism | TTL | Purpose |
|---|---|---|---|
| In-memory | `Map<string, CacheEntry>` | 5 min | Zero-latency re-reads within session |
| Disk | AsyncStorage (JSON) | 5 min | Survives app restarts |
| SQLite | Last-fetched events table | Permanent | Offline fallback |
| Images | FastImage (HTTP cache headers) | Browser default | Avoid re-downloading images |

**Cache invalidation:** TTL is checked on every read; stale entries are silently evicted. Pull-to-refresh passes `forceRefresh=true` to bypass all cache layers.

---

## Engineering Standards

### Code Organisation
- **Separation of concerns**: Views never import API or DB modules directly. All data flows through the Zustand store (ViewModel).
- **Dependency injection**: Services are singleton instances exported from their modules and injected as needed. Easy to swap for mocks in tests.
- **TypeScript**: Strict typing throughout; no `any`.

### Error Handling
- Network failures degrade gracefully: cached data → SQLite → error banner.
- Error banner has a Retry CTA that clears error state and re-fetches.
- All async operations are wrapped in try/catch.

### Performance
- `FlatList` with `keyExtractor` for efficient list rendering.
- `React.useMemo` for distance calculations (avoids recompute on unrelated renders).
- `FastImage` uses `cache: immutable` – images are cached permanently since URLs don't change for demo data.
- Background refresh runs at minimum OS interval (15 min) with `requiredNetworkType: ANY`.

### Testing
- **Unit tests** cover pure logic: distance calculation, cache TTL, fetch strategy.
- **Mocking**: SQLite and AsyncStorage are mocked in tests so no device is needed.

---

## What I Would Add With More Time

- **Search** – full-text SQLite search with FTS5 extension.
- **Notifications** – local push notification for bookmarked events starting soon.
- **Offline-first indicator** – banner when device is offline.
- **CI pipeline** – GitHub Actions with ESLint + Jest + build check.
- **Deep link scheme** – `eventexplorer://event/:id` for share links.
- **Pagination** – cursor-based API pagination with FlatList `onEndReached`.
- **Accessibility** – full screen-reader labels on all interactive elements.

---

## Project Structure

```
EventExplorer/
├── src/
│   ├── api/
│   │   ├── eventApi.ts          # Axios wrapper (mock data)
│   │   └── mockData.ts          # 8 sample Toronto events
│   ├── components/
│   │   ├── EventCard.tsx        # Reusable card with image, distance, bookmark
│   │   └── ErrorBanner.tsx      # Network error UI with retry
│   ├── database/
│   │   └── Database.ts          # SQLite: events + bookmarks tables
│   ├── navigation/
│   │   ├── AppNavigator.tsx     # Stack + Bottom Tab navigator
│   │   └── types.ts             # Navigation param types
│   ├── screens/
│   │   ├── EventListScreen.tsx  # Main list with category filters
│   │   ├── EventDetailScreen.tsx# Full detail + directions CTA
│   │   └── BookmarksScreen.tsx  # Saved events from SQLite
│   ├── services/
│   │   ├── BackgroundRefreshService.ts  # react-native-background-fetch
│   │   ├── CacheService.ts             # Two-tier TTL cache
│   │   ├── EventService.ts             # Cache-first fetch orchestrator
│   │   └── LocationService.ts          # Permission, Haversine, Maps deep link
│   ├── store/
│   │   └── useEventStore.ts     # Zustand ViewModel
│   └── types/
│       └── index.ts             # Shared TypeScript interfaces
├── __tests__/
│   ├── CacheService.test.ts     # TTL cache unit tests
│   ├── EventService.test.ts     # Fetch strategy + offline fallback tests
│   └── LocationService.test.ts  # Haversine + formatDistance tests
├── android/
│   ├── app/src/main/AndroidManifest.xml  # Location + background permissions
│   └── local.properties                  # Android SDK path
├── App.tsx                      # Root: DB init + background fetch setup
└── index.js                     # Entry point + headless task registration
```
