/**
 * EventExplorer – Root component.
 *
 * Responsibilities:
 *  1. Opens the SQLite database before rendering anything.
 *  2. Configures the background-fetch task.
 *  3. Renders the AppNavigator inside GestureHandlerRootView + SafeAreaProvider.
 */
import React, {useEffect, useState} from 'react';
import {StatusBar, View, Text, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {AppNavigator} from './src/navigation/AppNavigator';
import {database} from './src/database/Database';
import {backgroundRefreshService} from './src/services/BackgroundRefreshService';

export default function App(): React.JSX.Element {
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      try {
        await database.open();
        await backgroundRefreshService.configure();
        setDbReady(true);
      } catch (err) {
        setDbError((err as Error).message);
      }
    }
    init();
  }, []);

  if (dbError) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>Failed to initialize: {dbError}</Text>
      </View>
    );
  }

  if (!dbReady) {
    return <View style={styles.splash} />;
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar backgroundColor="#E8173A" barStyle="light-content" />
        <AppNavigator />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {flex: 1},
  splash: {flex: 1, backgroundColor: '#E8173A'},
  centered: {flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24},
  error: {color: 'red', fontSize: 14, textAlign: 'center'},
});
