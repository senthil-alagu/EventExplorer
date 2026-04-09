/**
 * Database – SQLite abstraction using react-native-sqlite-storage.
 *
 * Tables:
 *   events      – last-fetched events (cache fallback for offline use)
 *   bookmarks   – user-saved events with bookmarkedAt timestamp
 */
import SQLite, {SQLiteDatabase} from 'react-native-sqlite-storage';
import {Event, BookmarkedEvent} from '../types';

SQLite.enablePromise(true);

class Database {
  private db: SQLiteDatabase | null = null;

  async open(): Promise<void> {
    if (this.db) {
      return;
    }
    this.db = await SQLite.openDatabase({
      name: 'EventExplorer.db',
      location: 'default',
    });
    await this.createTables();
  }

  private async createTables(): Promise<void> {
    await this.db!.executeSql(`
      CREATE TABLE IF NOT EXISTS events (
        id          TEXT PRIMARY KEY NOT NULL,
        title       TEXT NOT NULL,
        description TEXT NOT NULL,
        location    TEXT NOT NULL,
        latitude    REAL NOT NULL,
        longitude   REAL NOT NULL,
        time        TEXT NOT NULL,
        imageUrl    TEXT NOT NULL,
        category    TEXT NOT NULL
      );
    `);

    await this.db!.executeSql(`
      CREATE TABLE IF NOT EXISTS bookmarks (
        id            TEXT PRIMARY KEY NOT NULL,
        title         TEXT NOT NULL,
        description   TEXT NOT NULL,
        location      TEXT NOT NULL,
        latitude      REAL NOT NULL,
        longitude     REAL NOT NULL,
        time          TEXT NOT NULL,
        imageUrl      TEXT NOT NULL,
        category      TEXT NOT NULL,
        bookmarkedAt  TEXT NOT NULL
      );
    `);
  }

  // ── Events ────────────────────────────────────────────────────────────────

  async saveEvents(events: Event[]): Promise<void> {
    await this.db!.executeSql('DELETE FROM events;');
    for (const e of events) {
      await this.db!.executeSql(
        `INSERT OR REPLACE INTO events
          (id, title, description, location, latitude, longitude, time, imageUrl, category)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          e.id,
          e.title,
          e.description,
          e.location,
          e.latitude,
          e.longitude,
          e.time,
          e.imageUrl,
          e.category,
        ],
      );
    }
  }

  async getEvents(): Promise<Event[]> {
    const [results] = await this.db!.executeSql('SELECT * FROM events;');
    const events: Event[] = [];
    for (let i = 0; i < results.rows.length; i++) {
      events.push(results.rows.item(i) as Event);
    }
    return events;
  }

  // ── Bookmarks ─────────────────────────────────────────────────────────────

  async addBookmark(event: Event): Promise<void> {
    const bookmarkedAt = new Date().toISOString();
    await this.db!.executeSql(
      `INSERT OR REPLACE INTO bookmarks
        (id, title, description, location, latitude, longitude, time, imageUrl, category, bookmarkedAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        event.id,
        event.title,
        event.description,
        event.location,
        event.latitude,
        event.longitude,
        event.time,
        event.imageUrl,
        event.category,
        bookmarkedAt,
      ],
    );
  }

  async removeBookmark(eventId: string): Promise<void> {
    await this.db!.executeSql('DELETE FROM bookmarks WHERE id = ?;', [eventId]);
  }

  async getBookmarks(): Promise<BookmarkedEvent[]> {
    const [results] = await this.db!.executeSql(
      'SELECT * FROM bookmarks ORDER BY bookmarkedAt DESC;',
    );
    const bookmarks: BookmarkedEvent[] = [];
    for (let i = 0; i < results.rows.length; i++) {
      bookmarks.push(results.rows.item(i) as BookmarkedEvent);
    }
    return bookmarks;
  }

  async isBookmarked(eventId: string): Promise<boolean> {
    const [results] = await this.db!.executeSql(
      'SELECT id FROM bookmarks WHERE id = ?;',
      [eventId],
    );
    return results.rows.length > 0;
  }
}

export const database = new Database();
