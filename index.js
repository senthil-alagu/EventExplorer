/**
 * @format
 */
import {AppRegistry} from 'react-native';
import App from './App';
import {name as appName} from './app.json';
import {backgroundRefreshService} from './src/services/BackgroundRefreshService';

// Register the headless background task for Android (runs when app is not active).
backgroundRefreshService.registerHeadlessTask();

AppRegistry.registerComponent(appName, () => App);
