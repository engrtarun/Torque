// ═══════════════════════════════════════════════════════════════════════════
// App.tsx — Torque Browser ka Root Application Component
//
// Yahan hum 3 cheezein set karte hain:
//   1. NativeWind CSS vars provider (brand colors available hoti hain)
//   2. React Navigation Stack (Splash → Home flow)
//   3. Safe area + dark StatusBar setup
//
// Navigation Flow:
//   SplashScreen (3D animation, ~2.5s)
//       └──► HomeScreen (Browser + SearchBar)
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React from 'react';
import { StatusBar } from 'react-native';

// React Navigation — container aur stack navigator
import { NavigationContainer } from '@react-navigation/native';
import {
  createStackNavigator,
  type StackNavigationProp,
  type StackScreenProps,
  type StackCardStyleInterpolator,
} from '@react-navigation/stack';

// Safe area (Android status bar clearance ke liye)
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Screens import karo (Phase 2 & 3 mein create honge)
import SplashScreen from '@/screens/SplashScreen';
import HomeScreen from '@/screens/HomeScreen';

// ─── Navigation Types ─────────────────────────────────────────────────────────
// Ye type definitions poore app mein navigation-safe code likhne deti hain.
// Har screen ke params yahan define hote hain.
export type RootStackParamList = {
  Splash: undefined;    // Splash ko koi params nahi bhejte
  Home: undefined;      // Home ko bhi abhi koi params nahi
};

// Navigation prop types export karo taaki screens use kar sakein
export type SplashNavigationProp = StackNavigationProp<RootStackParamList, 'Splash'>;
export type HomeNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

// Screen props types (navigation + route dono saath)
export type SplashScreenProps = StackScreenProps<RootStackParamList, 'Splash'>;
export type HomeScreenProps = StackScreenProps<RootStackParamList, 'Home'>;

// Stack navigator instance banao — typed with our param list
const Stack = createStackNavigator<RootStackParamList>();

// ─── Root App Component ───────────────────────────────────────────────────────
const App: React.FC = () => {
  return (
    // SafeAreaProvider — Android aur iOS ke notch/status bar se safe raho
    <SafeAreaProvider>
      {/*
        StatusBar ko dark theme pe set karo:
        - barStyle="light-content" = light icons on dark background
        - backgroundColor = brand dark purple-black (#0F0A1E)
        - translucent = Android pe app status bar ke upar full-screen ho sake
      */}
      <StatusBar
        barStyle="light-content"
        backgroundColor="#0F0A1E"
        translucent={false}
      />

      {/*
        NavigationContainer — poori app ka navigation state yahan manage hota hai.
        Theme bhi yahan set hoti hai taaki Navigator ke backgrounds dark rahein.
      */}
      <NavigationContainer
        theme={{
          dark: true,
          colors: {
            primary: '#7B2FBE',       // Torque brand purple
            background: '#0F0A1E',    // Main app dark background
            card: '#1A1033',          // Header/tab bar background
            text: '#F0E6FF',          // Primary text color
            border: '#3D2A6B',        // Border color
            notification: '#FF7139',  // Notification badge (Firefox orange)
          },
        }}
      >
        {/*
          Stack Navigator — header hide karo (hamara khud ka header hoga)
          animation: 'fade' taaki splash → home transition smooth lage
        */}
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{
            headerShown: false,        // Koi default header nahi chahiye
            cardStyle: { backgroundColor: '#0F0A1E' }, // Background flicker rokne ke liye
            animationEnabled: true,
            // Explicitly typed interpolator — fade transition premium lagti hai
            cardStyleInterpolator: (({ current: { progress } }: {
              current: { progress: { interpolate: (config: object) => unknown } | number };
              // Baaki fields optional — hum sirf 'current.progress' use kar rahe hain
              [key: string]: unknown;
            }) => ({
              cardStyle: { opacity: progress as number },
            })) as StackCardStyleInterpolator,
          }}
        >
          {/* Splash Screen — app launch pe sabse pehle dikhta hai */}
          <Stack.Screen
            name="Splash"
            component={SplashScreen}
            options={{ animationEnabled: false }} // Splash pe entry animation nahi
          />

          {/* Home Screen — browser with SearchBar */}
          <Stack.Screen
            name="Home"
            component={HomeScreen}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
};

export default App;
