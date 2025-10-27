import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import CalendarScreen from '@/screens/CalendarScreen';
import EditEventScreen from '@/screens/EditEventScreen';
import HomeScreen from '@/screens/HomeScreen';
import PeopleScreen from '@/screens/PeopleScreen';
import MapScreen from '@/screens/MapScreen';
import SyncScreen from '@/screens/SyncScreen';

// Import types
import { RootStackParamList, CalendarStackParamList } from '@/types';

const Tab = createBottomTabNavigator<RootStackParamList>();
const Stack = createNativeStackNavigator<CalendarStackParamList>();

function CalendarStack() {
  const { t } = useTranslation();

  return (
    <Stack.Navigator>
      <Stack.Screen
        name="Calendar"
        component={CalendarScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="EditEvent"
        component={EditEventScreen}
        options={{
          title: t('calendar.editEvent'),
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const { t } = useTranslation();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'CalendarTab') {
              iconName = focused ? 'calendar' : 'calendar-outline';
            } else if (route.name === 'People') {
              iconName = focused ? 'people' : 'people-outline';
            } else if (route.name === 'Map') {
              iconName = focused ? 'map' : 'map-outline';
            } else if (route.name === 'Sync') {
              iconName = focused ? 'sync' : 'sync-outline';
            } else {
              iconName = 'help-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#6b4ca5',
          tabBarInactiveTintColor: 'gray',
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{
            tabBarLabel: t('tabs.home'),
            title: t('tabs.home')
          }}
        />
        <Tab.Screen
          name="CalendarTab"
          component={CalendarStack}
          options={{
            tabBarLabel: t('tabs.calendar'),
            title: t('tabs.calendar')
          }}
        />
        <Tab.Screen
          name="People"
          component={PeopleScreen}
          options={{
            tabBarLabel: t('tabs.people'),
            title: t('tabs.people')
          }}
        />
        <Tab.Screen
          name="Map"
          component={MapScreen}
          options={{
            tabBarLabel: t('tabs.map'),
            title: t('tabs.map')
          }}
        />
        <Tab.Screen
          name="Sync"
          component={SyncScreen}
          options={{
            tabBarLabel: t('tabs.sync'),
            title: t('tabs.sync')
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}