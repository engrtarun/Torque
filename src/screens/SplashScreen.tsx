// ═══════════════════════════════════════════════════════════════════════════
// src/screens/SplashScreen.tsx — Torque 3D Splash Screen
//
// App launch par sabse pehle ye screen dikhti hai:
//   1. Dark background + purple gradient
//   2. Glow orbs (CSS-style layered circles)
//   3. TorqueLogo3D — animated TorusKnot (Three.js)
//   4. "TORQUE" title + "SpiderMonkey Powered" subtitle (fade-in)
//   5. ~2.5s baad screen fade-out → HomeScreen navigate
//
// Animation Timeline:
//   0ms:    Screen appears, logo scale-in starts (spring)
//   300ms:  Tagline fades in (Animated.timing)
//   2500ms: Full screen fade-out starts (400ms)
//   2900ms: navigation.replace('Home') called
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  Dimensions,
  StatusBar,
} from 'react-native';

// Linear gradient background ke liye
import LinearGradient from 'react-native-linear-gradient';

// 3D Logo component
import TorqueLogo3D from '@components/TorqueLogo3D';

// Navigation type — App.tsx se export hua hai
import type { SplashScreenProps } from '../../App';

// ─── Screen Dimensions ───────────────────────────────────────────────────────
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Canvas size — logo kitna bada dikhega
// 75% screen width, equal height (square canvas = round logo)
const LOGO_CANVAS_SIZE = SCREEN_WIDTH * 0.75;

// ─── Splash Screen Component ──────────────────────────────────────────────────

const SplashScreen: React.FC<SplashScreenProps> = ({ navigation }: SplashScreenProps) => {

  // ─── Animated Values ────────────────────────────────────────────────────
  // Screen ki overall opacity — fade-out ke liye (0 hone par navigate karte hain)
  const screenOpacity = useRef(new Animated.Value(1)).current;

  // Logo ka scale — entrance mein spring animation
  const logoScale = useRef(new Animated.Value(0.7)).current;

  // Logo ka opacity — screen ke saath fade out hoga
  const logoOpacity = useRef(new Animated.Value(0)).current;

  // Text area opacity — thoda delay ke baad aata hai
  const textOpacity = useRef(new Animated.Value(0)).current;

  // Glow orbs pulsing opacity
  const glowOpacity = useRef(new Animated.Value(0.4)).current;

  // ─── Animation Setup ────────────────────────────────────────────────────
  useEffect(() => {
    // ── Entrance animations (parallel) ──────────────────────────────────

    // 1. Logo scale spring (elastic entrance)
    const logoScaleAnim = Animated.spring(logoScale, {
      toValue: 1,
      tension: 45,          // Spring tightness
      friction: 7,           // Damping (lower = more bounce)
      useNativeDriver: true,
    });

    // 2. Logo fade in
    const logoFadeAnim = Animated.timing(logoOpacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    });

    // 3. Text fade in — 300ms delay ke baad
    const textFadeAnim = Animated.sequence([
      Animated.delay(300),
      Animated.timing(textOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]);

    // 4. Glow pulse — infinite loop (cleanup mein stop hoga)
    const glowPulseAnim = Animated.loop(
      Animated.sequence([
        Animated.timing(glowOpacity, {
          toValue: 0.8,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0.3,
          duration: 1500,
          useNativeDriver: true,
        }),
      ]),
    );

    // Sab entrance animations parallel shuru karo
    Animated.parallel([logoScaleAnim, logoFadeAnim, textFadeAnim]).start();
    glowPulseAnim.start();

    // ── Auto-navigate after 2.5 seconds ─────────────────────────────────
    const navigationTimer = setTimeout(() => {
      // Screen fade-out animation
      Animated.timing(screenOpacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => {
        // Fade complete hone ke baad navigate karo
        // replace() use karo taaki back button splash par wapas na le jaye
        navigation.replace('Home');
      });
    }, 2500);

    // ── Cleanup ─────────────────────────────────────────────────────────
    return () => {
      clearTimeout(navigationTimer);
      // Loop animations stop karo — memory leak rokne ke liye
      glowPulseAnim.stop();
    };
  }, [navigation, logoScale, logoOpacity, textOpacity, glowOpacity, screenOpacity]);

  // ─── Render ──────────────────────────────────────────────────────────────
  return (
    // Outer Animated.View — ye fade-out hota hai navigate ke pehle
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>

      {/* Status bar dark theme — transparent over our dark background */}
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />

      {/* ── Layered Background ──────────────────────────────────────── */}
      {/* Base dark gradient — radial-like effect using LinearGradient */}
      <LinearGradient
        colors={['#1A1033', '#0F0A1E', '#050210']}
        locations={[0, 0.5, 1]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* ── Glow Orbs — CSS-style layered circles ──────────────────── */}
      {/* Top-center purple glow — logo ke peeche glowing effect */}
      <Animated.View
        style={[
          styles.glowOrbTop,
          { opacity: glowOpacity },
        ]}
      />

      {/* Bottom orange accent glow */}
      <Animated.View
        style={[
          styles.glowOrbBottom,
          // Orange glow thoda alag timing pe pulse kare
          { opacity: Animated.subtract(0.6, glowOpacity) },
        ]}
      />

      {/* ── Content Area ─────────────────────────────────────────────── */}
      <View style={styles.content}>

        {/* ── 3D Logo Canvas ────────────────────────────────────────── */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              // Spring scale entrance
              transform: [{ scale: logoScale }],
              // Fade in saath mein
              opacity: logoOpacity,
            },
          ]}
        >
          {/* Three.js TorusKnot canvas */}
          <TorqueLogo3D
            style={styles.logoCanvas}
            speed={1.0}
          />

          {/* Logo ke neeche subtle ring glow */}
          <View style={styles.logoRingGlow} />
        </Animated.View>

        {/* ── Text Section ──────────────────────────────────────────── */}
        <Animated.View style={[styles.textContainer, { opacity: textOpacity }]}>

          {/* App name */}
          <Text style={styles.title}>TORQUE</Text>

          {/* Decorative divider — orange accent line */}
          <View style={styles.divider} />

          {/* Tagline */}
          <Text style={styles.subtitle}>SpiderMonkey Powered</Text>

          {/* Bottom micro-text */}
          <Text style={styles.caption}>Open Source · Privacy First</Text>

        </Animated.View>

      </View>

    </Animated.View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Root container — fills entire screen
  container: {
    flex: 1,
    backgroundColor: '#0F0A1E', // surface.dark — dark purple-black
  },

  // ── Glow Orbs ──────────────────────────────────────────────────────────────
  // Top glow: large purple circle, blurred feel via opacity + size
  glowOrbTop: {
    position: 'absolute',
    width: SCREEN_WIDTH * 1.2,
    height: SCREEN_WIDTH * 1.2,
    borderRadius: SCREEN_WIDTH * 0.6,
    backgroundColor: '#7B2FBE', // primary purple
    // Android pe elevation + opacity = soft glow effect
    opacity: 0.12,
    top: -SCREEN_WIDTH * 0.3,
    alignSelf: 'center',
  },

  // Bottom orange accent glow
  glowOrbBottom: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.8,
    height: SCREEN_WIDTH * 0.8,
    borderRadius: SCREEN_WIDTH * 0.4,
    backgroundColor: '#FF7139', // Firefox orange
    opacity: 0.07,
    bottom: -SCREEN_WIDTH * 0.2,
    alignSelf: 'center',
  },

  // ── Content Layout ─────────────────────────────────────────────────────────
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    // Slightly above center — visually balanced
    paddingBottom: SCREEN_HEIGHT * 0.06,
  },

  // ── Logo Area ──────────────────────────────────────────────────────────────
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },

  // Three.js canvas — explicit size zaroori hai RN mein (flex nahi kaam karta canvas pe)
  logoCanvas: {
    width: LOGO_CANVAS_SIZE,
    height: LOGO_CANVAS_SIZE,
  },

  // Subtle ring below logo — shadow/glow effect
  logoRingGlow: {
    position: 'absolute',
    bottom: -10,
    width: LOGO_CANVAS_SIZE * 0.55,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#7B2FBE',
    opacity: 0.3,
    // Android elevation for shadow
    elevation: 20,
  },

  // ── Text Section ───────────────────────────────────────────────────────────
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 32,
  },

  title: {
    // "TORQUE" — bold, wide, premium feel
    fontSize: 42,
    fontWeight: '900',
    letterSpacing: 12,   // Wide tracking = premium brand feel
    color: '#F0E6FF',    // text.primary (almost white with purple tint)
    textAlign: 'center',
    // Android pe fontFamily
    fontFamily: 'sans-serif-condensed',
  },

  // Orange accent divider below title
  divider: {
    width: 60,
    height: 2,
    backgroundColor: '#FF7139',  // Firefox orange
    marginVertical: 12,
    borderRadius: 1,
  },

  subtitle: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 3,
    color: '#C4A8F0',    // text.secondary — muted purple-white
    textAlign: 'center',
    textTransform: 'uppercase',
    fontFamily: 'sans-serif',
  },

  caption: {
    fontSize: 11,
    color: '#8B7DB5',    // text.muted — least prominent
    marginTop: 8,
    letterSpacing: 1.5,
    textAlign: 'center',
    fontFamily: 'sans-serif',
  },
});

export default SplashScreen;
