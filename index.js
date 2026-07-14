// ═══════════════════════════════════════════════════════════════════════════
// index.js — Torque Browser ka React Native Entry Point
//
// Ye sabse pehle load hone wali file hai.
// Yahan hum React Navigation ke liye gesture handler import karte hain
// aur AppRegistry mein apna root component register karte hain.
//
// ⚠️ IMPORTANT: 'react-native-gesture-handler' import HAMESHA
//    sabse upar hona chahiye — kisi bhi RN code se pehle.
//    Agar ye miss hua toh React Navigation crash karega.
// ═══════════════════════════════════════════════════════════════════════════

// Gesture handler ko sabse pehle import karo — ye mandatory hai
import 'react-native-gesture-handler';

import { AppRegistry } from 'react-native';

// Root component import karo
import App from './App';

// package.json se app name uthao (hardcode se bachne ke liye)
import { name as appName } from './package.json';

// Android/iOS ke native shell ko batao ki hamara JS root component kaunsa hai
AppRegistry.registerComponent(appName, () => App);
