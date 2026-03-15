import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Lora_400Regular_Italic, Lora_500Medium, Lora_700Bold } from '@expo-google-fonts/lora';
import { Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold } from '@expo-google-fonts/nunito';
import { Text } from 'react-native';

import DashboardScreen from './src/screens/DashboardScreen';
import QuestsScreen from './src/screens/QuestsScreen';
import NewQuestScreen from './src/screens/NewQuestScreen';
import DetailScreen from './src/screens/DetailScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { COLORS, FONTS } from './src/theme';
import { getUser } from './src/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 64,
          paddingBottom: 10,
        },
        tabBarLabelStyle: {
          fontFamily: FONTS.bodyMedium,
          fontSize: 11,
        },
        tabBarActiveTintColor: COLORS.sienna,
        tabBarInactiveTintColor: COLORS.inkFaint,
        tabBarIcon: ({ focused }) => {
          const icons = { Dashboard: '🏡', Quests: '📓' };
          return (
            <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.5 }}>
              {icons[route.name]}
            </Text>
          );
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Quests" component={QuestsScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Lora_400Regular_Italic,
    Lora_500Medium,
    Lora_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
  });

  const [userChecked, setUserChecked] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    getUser().then(async u => {
      // If no user profile exists, wipe any stale quest data from previous sessions
      if (!u) await AsyncStorage.removeItem('side_quest_logger_v1');
      setUser(u);
      setUserChecked(true);
    });
  }, []);

  if (!fontsLoaded || !userChecked) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={COLORS.sienna} />
      </View>
    );
  }

  // New user — show onboarding
  if (!user) {
    return (
      <>
        <StatusBar style="dark" backgroundColor="#F5ECD7" />
        <OnboardingScreen onComplete={(newUser) => setUser(newUser)} />
      </>
    );
  }

  // Returning user — go straight to app
  return (
    <NavigationContainer>
      <StatusBar style="dark" backgroundColor={COLORS.bg} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="NewQuest"
          component={NewQuestScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen name="Detail" component={DetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});