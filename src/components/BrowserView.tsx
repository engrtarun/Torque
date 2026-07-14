// ═══════════════════════════════════════════════════════════════════════════
// src/components/BrowserView.tsx — GeckoView State Display + Controls
//
// Ye component browser ki current state dikhata hai:
//   - Animated progress bar (purple → orange gradient)
//   - Start page (quick links) jab koi URL load nahi hua
//   - Loading state (spinner + domain text)
//   - Loaded state (dark area — native GeckoView yahan render hoga)
//   - Error state (card with retry button)
//
// Architecture note:
//   Actual web content Android native side pe GeckoView render karta hai.
//   Ye component sirf UI overlays aur state feedback ke liye hai.
//   Native integration mein GeckoView is container View ke andar attach hoga.
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React, { useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Animated,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
} from 'react-native';

import LinearGradient from 'react-native-linear-gradient';

// GeckoView navigation state type
import type { NavigationState } from '@native/TorqueGeckoModule';

// ─── Types ────────────────────────────────────────────────────────────────────

interface BrowserViewProps {
  /** GeckoView ka current navigation state */
  navState: NavigationState;
  /** Page load ho raha hai ya nahi */
  isLoading: boolean;
  /** GeckoView session initialized aur ready hai */
  isReady: boolean;
  /** Last error message, ya null agar sab theek hai */
  error: string | null;
  /** True hone ke baad browser content area show hota hai (first URL ke baad) */
  showContent: boolean;
  /** Browser history mein peeche jao */
  onGoBack: () => void;
  /** Browser history mein aage jao */
  onGoForward: () => void;
  /** Page reload karo */
  onReload: () => void;
  /** Page load stop karo */
  onStopLoading: () => void;
}

// ─── Quick Links Data (Start Page ke liye) ──────────────────────────────────

interface QuickLink {
  label: string;
  url: string;
  emoji: string;
}

const QUICK_LINKS: QuickLink[] = [
  { label: 'Google',      url: 'https://www.google.com',       emoji: '🔍' },
  { label: 'DuckDuckGo', url: 'https://duckduckgo.com',        emoji: '🦆' },
  { label: 'Wikipedia',  url: 'https://www.wikipedia.org',     emoji: '📖' },
  { label: 'GitHub',     url: 'https://github.com',            emoji: '🐙' },
];

// Screen width — progress bar ke liye
const { width: SCREEN_WIDTH } = Dimensions.get('window');

// ─── Progress Bar Component (internal) ───────────────────────────────────────

interface ProgressBarProps {
  progress: number;  // 0.0 to 1.0
  visible: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, visible }: ProgressBarProps) => {
  // Animated value — progress ke saath smoothly move karo
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 120,   // Short duration — responsive feel
      useNativeDriver: false,  // Width animate ho rahi hai, nativeDriver nahi
    }).start();
  }, [progress, progressAnim]);

  // Width interpolation: 0.0 → 0px, 1.0 → SCREEN_WIDTH
  const animatedWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, SCREEN_WIDTH],
    extrapolate: 'clamp',
  });

  if (!visible) return null;

  return (
    <View style={progressStyles.track}>
      <Animated.View style={[progressStyles.fill, { width: animatedWidth }]}>
        {/* Purple → Orange gradient fill */}
        <LinearGradient
          colors={['#7B2FBE', '#A855F7', '#FF7139']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={progressStyles.gradient}
        />
      </Animated.View>
    </View>
  );
};

const progressStyles = StyleSheet.create({
  track: {
    height: 3,
    width: '100%',
    backgroundColor: '#1A1033',  // surface.card
    overflow: 'hidden',
  },
  fill: {
    height: 3,
    overflow: 'hidden',
  },
  gradient: {
    flex: 1,
  },
});

// ─── Start Page Component (internal) ─────────────────────────────────────────

interface StartPageProps {
  onQuickLink: (url: string) => void;
}

const StartPage: React.FC<StartPageProps> = ({ onQuickLink }: StartPageProps) => (
  <View style={startStyles.container}>
    {/* Logo text */}
    <Text style={startStyles.logoText}>⚡</Text>
    <Text style={startStyles.tagline}>Where would you like to go?</Text>
    <Text style={startStyles.subTagline}>SpiderMonkey · GeckoView · Privacy First</Text>

    {/* Orange divider */}
    <View style={startStyles.divider} />

    {/* Quick links grid */}
    <View style={startStyles.grid}>
      {QUICK_LINKS.map((link: QuickLink) => (
        <TouchableOpacity
          key={link.url}
          style={startStyles.quickLinkCard}
          onPress={() => onQuickLink(link.url)}
          activeOpacity={0.7}
          accessibilityLabel={`Open ${link.label}`}
          accessibilityRole="link"
        >
          <Text style={startStyles.quickLinkEmoji}>{link.emoji}</Text>
          <Text style={startStyles.quickLinkLabel}>{link.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  </View>
);

const startStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  logoText: {
    fontSize: 56,
    marginBottom: 12,
  },
  tagline: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F0E6FF',    // text.primary
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subTagline: {
    fontSize: 11,
    color: '#8B7DB5',    // text.muted
    textAlign: 'center',
    marginTop: 6,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  divider: {
    width: 48,
    height: 2,
    backgroundColor: '#FF7139',
    borderRadius: 1,
    marginVertical: 24,
  },
  // 2x2 grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,   // RN 0.71+ supports gap
    width: '100%',
    maxWidth: 360,
  },
  quickLinkCard: {
    width: '44%',
    backgroundColor: '#1A1033',  // surface.card
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#3D2A6B',      // surface.border
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  quickLinkEmoji: {
    fontSize: 28,
    marginBottom: 8,
  },
  quickLinkLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C4A8F0',    // text.secondary
    letterSpacing: 0.5,
  },
});

// ─── Error View Component (internal) ─────────────────────────────────────────

interface ErrorViewProps {
  message: string;
  onRetry: () => void;
}

const ErrorView: React.FC<ErrorViewProps> = ({ message, onRetry }: ErrorViewProps) => (
  <View style={errorStyles.container}>
    <Text style={errorStyles.icon}>⚠️</Text>
    <Text style={errorStyles.title}>Page Load Failed</Text>
    <Text style={errorStyles.message} numberOfLines={3}>{message}</Text>
    <TouchableOpacity
      style={errorStyles.retryButton}
      onPress={onRetry}
      activeOpacity={0.75}
      accessibilityLabel="Retry loading page"
      accessibilityRole="button"
    >
      <Text style={errorStyles.retryText}>Try Again</Text>
    </TouchableOpacity>
  </View>
);

const errorStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F0E6FF',
    marginBottom: 8,
  },
  message: {
    fontSize: 13,
    color: '#8B7DB5',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 28,
  },
  retryButton: {
    backgroundColor: '#7B2FBE',
    borderRadius: 9999,
    paddingVertical: 12,
    paddingHorizontal: 32,
    elevation: 4,
  },
  retryText: {
    color: '#F0E6FF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

// ─── Main BrowserView Component ───────────────────────────────────────────────

const BrowserView: React.FC<BrowserViewProps> = ({
  navState,
  isLoading,
  isReady,
  error,
  showContent,
  onGoBack,
  onGoForward,
  onReload,
  onStopLoading,
}: BrowserViewProps) => {

  // Callback wrappers — void operator se async return discard karo
  const handleReload = useCallback((): void => { onReload(); }, [onReload]);

  // ─── Render helpers ─────────────────────────────────────────────────────

  // Content area mein kya dikhana hai
  const renderContent = (): React.ReactElement => {
    // Agar koi URL navigate nahi hua → start page
    if (!showContent) {
      // Quick link tap → parent ke goBack/forward ka use nahi, seedha URL navigation
      // BrowserView sirf display karta hai, actual navigate HomeScreen karega
      // Isliye empty handler — HomeScreen onSubmit se handle hoga via SearchBar
      return <StartPage onQuickLink={(_url: string): void => { /* HomeScreen handles this */ }} />;
    }

    // Error state
    if (error !== null) {
      return <ErrorView message={error} onRetry={handleReload} />;
    }

    // Loading state (pehle load)
    if (isLoading && navState.sessionState === 'loading') {
      const domain = navState.currentUrl
        ? navState.currentUrl.replace(/^https?:\/\//, '').split('/')[0]
        : 'Loading…';
      return (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#7B2FBE" />
          <Text style={styles.loadingDomain} numberOfLines={1}>{domain}</Text>
          <Text style={styles.loadingHint}>SpiderMonkey rendering…</Text>
        </View>
      );
    }

    // Loaded state — native GeckoView is rendering web content here
    // In actual Android integration, GeckoView attaches to this container
    return (
      <View style={styles.webContentArea}>
        {/* Status strip — top pe ek thin bar showing current page info */}
        <View style={styles.pageStatusStrip}>
          <Text style={styles.pageStatusIcon}>
            {navState.securityInfo.isSecure ? '🔒' : '⚠️'}
          </Text>
          <Text style={styles.pageStatusTitle} numberOfLines={1}>
            {navState.title || navState.securityInfo.host || navState.currentUrl}
          </Text>
        </View>
        {/* Web content placeholder — GeckoView natively renders here */}
        <View style={styles.nativePlaceholder} />
      </View>
    );
  };

  // ─── GeckoView not ready ─────────────────────────────────────────────────
  if (!isReady) {
    return (
      <View style={styles.initContainer}>
        <ActivityIndicator size="small" color="#7B2FBE" />
        <Text style={styles.initText}>Initializing GeckoView…</Text>
      </View>
    );
  }

  // ─── Main Render ────────────────────────────────────────────────────────

  return (
    <View style={styles.container}>
      {/* Animated progress bar — loading ke time dikhta hai */}
      <ProgressBar
        progress={navState.progress}
        visible={isLoading}
      />

      {/* Main content area */}
      <View style={styles.contentArea}>
        {renderContent()}
      </View>

      {/* Bottom navigation toolbar */}
      <View style={styles.toolbar}>
        {/* Back button */}
        <TouchableOpacity
          onPress={onGoBack}
          disabled={!navState.canGoBack}
          style={[styles.toolbarBtn, !navState.canGoBack && styles.toolbarBtnDisabled]}
          accessibilityLabel="Go back"
          accessibilityRole="button"
          accessibilityState={{ disabled: !navState.canGoBack }}
        >
          <Text style={[styles.toolbarIcon, !navState.canGoBack && styles.toolbarIconDisabled]}>
            ←
          </Text>
        </TouchableOpacity>

        {/* Forward button */}
        <TouchableOpacity
          onPress={onGoForward}
          disabled={!navState.canGoForward}
          style={[styles.toolbarBtn, !navState.canGoForward && styles.toolbarBtnDisabled]}
          accessibilityLabel="Go forward"
          accessibilityRole="button"
          accessibilityState={{ disabled: !navState.canGoForward }}
        >
          <Text style={[styles.toolbarIcon, !navState.canGoForward && styles.toolbarIconDisabled]}>
            →
          </Text>
        </TouchableOpacity>

        {/* Stop / Reload toggle — loading ke time stop button, warna reload */}
        <TouchableOpacity
          onPress={isLoading ? onStopLoading : onReload}
          style={styles.toolbarBtn}
          accessibilityLabel={isLoading ? 'Stop loading' : 'Reload page'}
          accessibilityRole="button"
        >
          <Text style={styles.toolbarIconCenter}>
            {isLoading ? '✕' : '↻'}
          </Text>
        </TouchableOpacity>

        {/* Tabs placeholder — Phase 4+ mein implement hoga */}
        <TouchableOpacity
          style={[styles.toolbarBtn, styles.toolbarBtnDisabled]}
          disabled={true}
          accessibilityLabel="Tabs (coming soon)"
          accessibilityRole="button"
        >
          <Text style={[styles.toolbarIcon, styles.toolbarIconDisabled]}>⊞</Text>
        </TouchableOpacity>

        {/* Menu placeholder */}
        <TouchableOpacity
          style={[styles.toolbarBtn, styles.toolbarBtnDisabled]}
          disabled={true}
          accessibilityLabel="Menu (coming soon)"
          accessibilityRole="button"
        >
          <Text style={[styles.toolbarIcon, styles.toolbarIconDisabled]}>☰</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Root container — flex: 1 se HomeScreen ka baaki space fill karo
  container: {
    flex: 1,
    backgroundColor: '#0F0A1E',  // surface.dark
  },

  // Scrollable content area — bada hissa
  contentArea: {
    flex: 1,
  },

  // ── Init state ─────────────────────────────────────────────────────────────
  initContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  initText: {
    color: '#8B7DB5',
    fontSize: 13,
    letterSpacing: 0.5,
  },

  // ── Loading state ──────────────────────────────────────────────────────────
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingHorizontal: 32,
  },
  loadingDomain: {
    color: '#C4A8F0',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'monospace',
    textAlign: 'center',
  },
  loadingHint: {
    color: '#8B7DB5',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },

  // ── Loaded state ──────────────────────────────────────────────────────────
  webContentArea: {
    flex: 1,
    backgroundColor: '#050210',  // Darkest — web content ke peeche
  },
  pageStatusStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 6,
    backgroundColor: '#0F0A1E',
    borderBottomWidth: 1,
    borderBottomColor: '#1A1033',
    gap: 8,
  },
  pageStatusIcon: {
    fontSize: 12,
  },
  pageStatusTitle: {
    flex: 1,
    color: '#8B7DB5',
    fontSize: 12,
    fontFamily: 'monospace',
    letterSpacing: 0.3,
  },
  // Actual native GeckoView attach hoga yahan
  nativePlaceholder: {
    flex: 1,
    backgroundColor: 'transparent',
  },

  // ── Toolbar ────────────────────────────────────────────────────────────────
  toolbar: {
    height: 56,                    // toolbar-height token se match karta hai
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#1A1033',   // surface.card
    borderTopWidth: 1,
    borderTopColor: '#3D2A6B',    // surface.border
    paddingHorizontal: 8,
    // Android elevation for toolbar shadow
    elevation: 8,
  },
  toolbarBtn: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  toolbarBtnDisabled: {
    opacity: 0.3,
  },
  toolbarIcon: {
    color: '#C4A8F0',             // text.secondary
    fontSize: 20,
    fontWeight: '400',
  },
  // Center reload/stop button — highlighted
  toolbarIconCenter: {
    color: '#F0E6FF',             // text.primary — more prominent
    fontSize: 22,
    fontWeight: '600',
  },
  toolbarIconDisabled: {
    color: '#8B7DB5',             // text.muted
  },
});

export default BrowserView;
