/**
 * BackgroundRefreshService – schedules periodic event updates using
 * react-native-background-fetch.
 *
 * Configuration:
 *   - minimumFetchInterval: 15 min (minimum OS-allowed on Android/iOS)
 *   - stopOnTerminate: false  → continues after app is killed
 *   - startOnBoot: true       → re-registers on device reboot
 *
 * The fetch task itself calls EventService.backgroundRefresh() which
 * writes fresh data to SQLite + cache so the next foreground open is instant.
 *
 * Android-specific: requires RECEIVE_BOOT_COMPLETED permission (already
 * declared by the library's manifest merge).
 */
import BackgroundFetch from 'react-native-background-fetch';
import {eventService} from './EventService';

const TASK_ID = 'com.eventexplorer.background-fetch';

class BackgroundRefreshService {
  async configure(): Promise<void> {
    await BackgroundFetch.configure(
      {
        minimumFetchInterval: 15, // minutes
        stopOnTerminate: false,
        startOnBoot: true,
        enableHeadless: true,
        requiredNetworkType: BackgroundFetch.NETWORK_TYPE_ANY,
      },
      async (taskId: string) => {
        console.log('[BackgroundFetch] Task received:', taskId);
        await eventService.backgroundRefresh();
        BackgroundFetch.finish(taskId);
      },
      (taskId: string) => {
        // Timeout callback – OS killed our task; finish immediately.
        console.warn('[BackgroundFetch] Task timeout:', taskId);
        BackgroundFetch.finish(taskId);
      },
    );
  }

  /**
   * Registers a headless task for Android – needed when the app is not running.
   * Call this at the very top of index.js (before AppRegistry).
   */
  registerHeadlessTask(): void {
    BackgroundFetch.registerHeadlessTask(async ({taskId}) => {
      console.log('[BackgroundFetch][Headless] Task:', taskId);
      await eventService.backgroundRefresh();
      BackgroundFetch.finish(taskId);
    });
  }
}

export const backgroundRefreshService = new BackgroundRefreshService();
