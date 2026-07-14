// ═══════════════════════════════════════════════════════════════════════════
// src/screens/HomeScreen.tsx — Torque Browser Main Screen
//
// Ye app ki main screen hai jo splash ke baad dikhti hai.
// Yahan sab kuch orchestrate hota hai:
//   1. useGeckoView() hook — GeckoView session + navigation state
//   2. SearchBar — URL input, submit on Enter
//   3. BrowserView — progress bar, content, toolbar
//
// Layout:
//   ┌──────────────────────────────┐
//   │ [Safe Area Top]              │
//   │ ┌──────────────────────────┐ │
//   │ │ [Torque] ⚡ header bar   │ │
//   │ └──────────────────────────┘ │
//   │ ┌──────────────────────────┐ │
//   │ │ 🔒 SearchBar         [✕] │ │
//   │ └──────────────────────────┘ │
//   │                              │
//   │  [BrowserView: flex: 1]      │
//   │  (Start page OR web content) │
//   │                              │
//   │ ┌──────────────────────────┐ │
//   │ │ [← → ↻ ⊞ ☰] Toolbar   │ │
//   │ └──────────────────────────┘ │
//   │ [Safe Area Bottom]           │
//   └──────────────────────────────┘
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
} from 'react-native';

// Safe area — Android status bar + navigation bar clearance ke liye
import { SafeAreaView } from 'react-native-safe-area-context';

// GeckoView hook — engine se connect karta hai
import useGeckoView from '@hooks/useGeckoView';

// UI Components
import SearchBar from '@components/SearchBar';
import BrowserView from '@components/BrowserView';

// Navigation type — App.tsx se
import type { HomeScreenProps } from '../../App';

// ─── Component ────────────────────────────────────────────────────────────────

const HomeScreen: React.FC<HomeScreenProps> = (_props: HomeScreenProps) => {

  // ─── GeckoView hook ───────────────────────────────────────────────────
  // Sab navigation state aur actions yahan se milte hain
  const {
    navState,
    isLoading,
    isReady,
    error,
    loadURL,
    goBack,
    goForward,
    reload,
    stopLoading,
  } = useGeckoView();

  // ─── Local State ──────────────────────────────────────────────────────
  // Kya user ne pehli baar koi URL navigate kiya hai
  // False → Start page dikhao
  // True  → Browser state dikhao (loading/loaded/error)
  const [hasNavigated, setHasNavigated] = useState<boolean>(false);

  // ─── Handlers ────────────────────────────────────────────────────────

  /**
   * SearchBar submit hone par ya quick link tap hone par call hota hai.
   * URL already normalized hota hai (SearchBar/BrowserView ne kiya hua).
   */
  const handleNavigate = useCallback((url: string): void => {
    setHasNavigated(true);
    void loadURL(url);
  }, [loadURL]);

  /**
   * Back button — disabled agar history nahi hai
   */
  const handleGoBack = useCallback((): void => {
    void goBack();
  }, [goBack]);

  /**
   * Forward button
   */
  const handleGoForward = useCallback((): void => {
    void goForward();
  }, [goForward]);

  /**
   * Reload — hard refresh nahi, soft refresh (cache use hoga)
   */
  const handleReload = useCallback((): void => {
    void reload(false);
  }, [reload]);

  /**
   * Stop loading — user ne X dabaya
   */
  const handleStopLoading = useCallback((): void => {
    void stopLoading();
  }, [stopLoading]);

  // ─── Render ──────────────────────────────────────────────────────────

  return (
    // SafeAreaView — Android notch aur bottom nav bar se safe margin
    // edges: ['top', 'bottom'] — sirf vertical edges handle karo
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>

      {/* Dark status bar — screen ke saath consistent */}
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1A1033"
        translucent={false}
      />

      {/* ── Header Bar ────────────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* Torque logo text */}
        <Text style={styles.headerLogo}>⚡</Text>
        <Text style={styles.headerTitle}>TORQUE</Text>

        {/* Session status indicator — right side */}
        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusDot,
              // Green dot = ready, orange = initializing, red = error
              isReady
                ? (error !== null ? styles.statusDotError : styles.statusDotReady)
                : styles.statusDotInit,
            ]}
          />
          <Text style={styles.statusLabel}>
            {isReady ? (error !== null ? 'Error' : 'Ready') : 'Init…'}
          </Text>
        </View>
      </View>

      {/* ── Search Bar ────────────────────────────────────────────────── */}
      <View style={styles.searchBarWrapper}>
        <SearchBar
          onSubmit={handleNavigate}
          currentUrl={navState.currentUrl}
          isSecure={navState.securityInfo.isSecure}
          isLoading={isLoading}
        />
      </View>

      {/* ── Browser Content Area ─────────────────────────────────────── */}
      {/* flex: 1 se ye baaki saara space le lega */}
      <BrowserView
        navState={navState}
        isLoading={isLoading}
        isReady={isReady}
        error={error}
        showContent={hasNavigated}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
        onReload={handleReload}
        onStopLoading={handleStopLoading}
      />

    </SafeAreaView>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Root safe area — dark background throughout
  safeArea: {
    flex: 1,
    backgroundColor: '#0F0A1E',  // surface.dark
  },

  // ── Header ─────────────────────────────────────────────────────────────────
  header: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#1A1033',    // surface.card — slightly lighter
    borderBottomWidth: 1,
    borderBottomColor: '#3D2A6B',  // surface.border
  },

  headerLogo: {
    fontSize: 18,
    marginRight: 6,
  },

  headerTitle: {
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 4,
    color: '#F0E6FF',              // text.primary
    fontFamily: 'sans-serif-condensed',
    flex: 1,
  },

  // Right side — session status indicator
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  statusDotReady: {
    backgroundColor: '#22C55E',  // status.success — green
  },

  statusDotInit: {
    backgroundColor: '#F59E0B',  // status.warning — amber
  },

  statusDotError: {
    backgroundColor: '#EF4444',  // status.error — red
  },

  statusLabel: {
    fontSize: 11,
    color: '#8B7DB5',            // text.muted
    letterSpacing: 0.5,
  },

  // ── SearchBar wrapper ───────────────────────────────────────────────────────
  searchBarWrapper: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#0F0A1E',  // Same as main bg
  },
});

export default HomeScreen;
