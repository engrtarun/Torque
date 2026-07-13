// ─────────────────────────────────────────────────────────────────────────────
// babel.config.js — Torque Browser
//
// Babel transpilation config:
//   - React Native preset (JSX + RN transforms)
//   - NativeWind v4 plugin (Tailwind CSS → RN StyleSheet)
//   - Module resolver (@/ path aliases tsconfig se match karte hain)
//   - Reanimated plugin (animations ke liye last mein hona mandatory!)
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  presets: [
    // React Native ka official Babel preset
    ['module:@react-native/babel-preset'],
  ],

  plugins: [
    // ─── Path Aliases ──────────────────────────────────────────────────────
    // @/components/SearchBar = src/components/SearchBar
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@':           './src',
          '@components': './src/components',
          '@hooks':      './src/hooks',
          '@services':   './src/services',
          '@native':     './src/native',
          '@theme':      './src/theme',
          '@utils':      './src/utils',
        },
      },
    ],

    // ─── NativeWind v4 ─────────────────────────────────────────────────────
    // Tailwind className strings ko React Native StyleSheet mein convert karta hai
    // Ye plugin React Native ke liye MANDATORY hai
    'nativewind/babel',

    // ─── Reanimated ────────────────────────────────────────────────────────
    // ⚠️ IMPORTANT: Reanimated HAMESHA last mein hona chahiye!
    // Ye worklet transform karta hai — order matter karta hai
    'react-native-reanimated/plugin',
  ],

  env: {
    // Test environment mein reanimated ki zarurat nahi
    test: {
      plugins: [
        [
          'module-resolver',
          {
            root: ['./src'],
            alias: {
              '@':           './src',
              '@components': './src/components',
              '@hooks':      './src/hooks',
              '@services':   './src/services',
              '@native':     './src/native',
              '@theme':      './src/theme',
            },
          },
        ],
      ],
    },
  },
};
