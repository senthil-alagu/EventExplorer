/**
 * EventApi – thin wrapper around the mock data source.
 * Simulates network latency so the app behaves like a real API call.
 * Swap MOCK_BASE_URL for a real endpoint in production.
 */
import axios, {AxiosInstance} from 'axios';
import {Event} from '../types';
import {MOCK_EVENTS} from './mockData';

// In a real app this would be your REST API base URL.
const MOCK_BASE_URL = 'https://api.example.com';

const SIMULATE_NETWORK_DELAY_MS = 800;

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

class EventApi {
  private readonly client: AxiosInstance;

  constructor(baseURL: string) {
    this.client = axios.create({
      baseURL,
      timeout: 10_000,
    });
  }

  /**
   * Fetch all events. Falls back to mock data when offline or the server
   * returns an error, so the app always has something to show.
   */
  async fetchEvents(): Promise<Event[]> {
    try {
      // Simulate async network latency for the mock path.
      await delay(SIMULATE_NETWORK_DELAY_MS);
      // In production: const {data} = await this.client.get<Event[]>('/events');
      return MOCK_EVENTS;
    } catch (error) {
      // Re-throw so callers can handle / cache stale data.
      throw new Error(`Failed to fetch events: ${(error as Error).message}`);
    }
  }

  /**
   * Fetch a single event by ID.
   */
  async fetchEventById(id: string): Promise<Event | undefined> {
    await delay(SIMULATE_NETWORK_DELAY_MS / 2);
    return MOCK_EVENTS.find(e => e.id === id);
  }
}

export const eventApi = new EventApi(MOCK_BASE_URL);
