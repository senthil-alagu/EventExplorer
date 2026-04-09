import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Text} from 'react-native';
import {EventListScreen} from '../screens/EventListScreen';
import {BookmarksScreen} from '../screens/BookmarksScreen';
import {EventDetailScreen} from '../screens/EventDetailScreen';
import type {RootStackParamList, BottomTabParamList} from './types';

const Stack = createStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<BottomTabParamList>();

const ROGERS_RED = '#E8173A';

function TabIcon({name, focused}: {name: string; focused: boolean}) {
  const icons: Record<string, string> = {
    EventList: '🎟',
    Bookmarks: '★',
  };
  return (
    <Text style={{fontSize: 20, opacity: focused ? 1 : 0.5}}>
      {icons[name] ?? '●'}
    </Text>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused}) => (
          <TabIcon name={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: ROGERS_RED,
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#EEE',
          elevation: 8,
        },
        headerStyle: {backgroundColor: ROGERS_RED},
        headerTintColor: '#fff',
        headerTitleStyle: {fontWeight: '700'},
      })}>
      <Tab.Screen
        name="EventList"
        component={EventListScreen}
        options={{title: 'Discover Events', tabBarLabel: 'Events'}}
      />
      <Tab.Screen
        name="Bookmarks"
        component={BookmarksScreen}
        options={{title: 'My Bookmarks', tabBarLabel: 'Saved'}}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{headerShown: false}}
        />
        <Stack.Screen
          name="EventDetail"
          component={EventDetailScreen}
          options={{
            title: 'Event Details',
            headerStyle: {backgroundColor: ROGERS_RED},
            headerTintColor: '#fff',
            headerTitleStyle: {fontWeight: '700'},
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
