// ═══════════════════════════════════════════════════════════════════════════
// src/components/SearchBar.tsx — Torque URL / Search Input Bar
//
// Features:
//   - Pill-shaped input with animated purple focus glow
//   - Security icon: 🔒 (HTTPS) or 🔍 (search/HTTP)
//   - Loading state: ActivityIndicator replaces icon
//   - Clear (✕) button when editing
//   - Auto-normalize: "google.com" → "https://google.com"
//   - Google search fallback for plain text
//   - selectTextOnFocus for quick re-edit
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import React, { useState, useRef, useCallback } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Animated,
  StyleSheet,
  Text,
  ActivityIndicator,
} from 'react-native';

// URL normalizer — @hooks/useGeckoView se re-export hua hai
import { normalizeURL } from '@hooks/useGeckoView';

// ─── Props ────────────────────────────────────────────────────────────────────

interface SearchBarProps {
  /** User search/URL submit hone par call hota hai (already normalized) */
  onSubmit: (url: string) => void;
  /** navState se current loaded URL */
  currentUrl: string;
  /** Kya current connection HTTPS hai (lock icon ke liye) */
  isSecure: boolean;
  /** GeckoView abhi page load kar raha hai ya nahi */
  isLoading: boolean;
}

// ─── Component ────────────────────────────────────────────────────────────────

const SearchBar: React.FC<SearchBarProps> = ({
  onSubmit,
  currentUrl,
  isSecure,
  isLoading,
}: SearchBarProps) => {

  // Jab focused ho, user jo type kar raha hai
  const [inputText, setInputText] = useState<string>('');
  const [isFocused, setIsFocused] = useState<boolean>(false);

  // TextInput ref — programmatic focus/blur ke liye
  const inputRef = useRef<TextInput>(null);

  // Glow animation value: 0 = blur state, 1 = focus state
  // useNativeDriver: false kyunki color/borderWidth animate kar rahe hain
  const glowAnim = useRef(new Animated.Value(0)).current;

  // ─── Focus / Blur handlers ──────────────────────────────────────────────

  const handleFocus = useCallback((): void => {
    setIsFocused(true);
    // Current URL ko editing field mein pre-fill karo
    setInputText(currentUrl);
    // Border glow animate in
    Animated.timing(glowAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [currentUrl, glowAnim]);

  const handleBlur = useCallback((): void => {
    setIsFocused(false);
    // Glow animate out
    Animated.timing(glowAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  }, [glowAnim]);

  // ─── Submit handler ─────────────────────────────────────────────────────

  const handleSubmit = useCallback((): void => {
    const query = inputText.trim();
    // Khaali submit ignore karo
    if (!query) {
      inputRef.current?.blur();
      return;
    }
    // URL normalize karo (scheme add, search fallback)
    const normalized = normalizeURL(query);
    onSubmit(normalized);
    inputRef.current?.blur();
  }, [inputText, onSubmit]);

  // ─── Clear handler ──────────────────────────────────────────────────────

  const handleClear = useCallback((): void => {
    setInputText('');
    // Focus wapas rakho taaki user turant type kar sake
    inputRef.current?.focus();
  }, []);

  // ─── Animated border styles ─────────────────────────────────────────────

  // Border color: surface.border → primary purple on focus
  const animatedBorderColor = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#3D2A6B', '#7B2FBE'],
  });

  // Border slightly thicker on focus
  const animatedBorderWidth = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  // Background light up slightly on focus
  const animatedBackground = glowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#1A1033', '#201240'],
  });

  // ─── Display value ──────────────────────────────────────────────────────
  // Focused: user ka inputText dikhao (editing ke liye)
  // Not focused: currentUrl dikhao (loaded URL)
  const displayValue = isFocused ? inputText : currentUrl;

  // ─── Security / Loading icon ────────────────────────────────────────────
  const renderLeftIcon = (): React.ReactElement => {
    if (isLoading) {
      // Loading spinner — Firefox Orange color
      return <ActivityIndicator size="small" color="#FF7139" />;
    }
    if (isSecure && currentUrl.length > 0) {
      // HTTPS — green lock
      return <Text style={styles.iconLock}>🔒</Text>;
    }
    // Search or HTTP
    return <Text style={styles.iconSearch}>🔍</Text>;
  };

  // ─── Render ────────────────────────────────────────────────────────────

  return (
    <Animated.View
      style={[
        styles.container,
        {
          borderColor: animatedBorderColor,
          borderWidth: animatedBorderWidth,
          backgroundColor: animatedBackground,
        },
      ]}
    >
      {/* Left: Security / Loading icon */}
      <View style={styles.leftIconWrapper}>
        {renderLeftIcon()}
      </View>

      {/* URL / Search text input */}
      <TextInput
        ref={inputRef}
        style={styles.input}
        value={displayValue}
        onChangeText={setInputText}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onSubmitEditing={handleSubmit}
        placeholder="Search or enter URL…"
        placeholderTextColor="#8B7DB5"   // text.muted
        keyboardType="url"
        autoCorrect={false}
        autoCapitalize="none"
        spellCheck={false}
        returnKeyType="go"
        returnKeyLabel="Go"
        selectTextOnFocus={true}         // User focus kare toh sab select ho
        underlineColorAndroid="transparent"
      />

      {/* Right: Clear button — sirf focused hone par aur text ho toh dikhao */}
      {(isFocused && inputText.length > 0) && (
        <TouchableOpacity
          onPress={handleClear}
          style={styles.clearButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          activeOpacity={0.6}
          accessibilityLabel="Clear search"
          accessibilityRole="button"
        >
          <Text style={styles.clearText}>✕</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  // Pill-shaped container — NativeWind ka 'pill' borderRadius = 9999
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    borderRadius: 9999,          // Pill shape
    backgroundColor: '#1A1033',  // surface.card
    borderWidth: 1,
    borderColor: '#3D2A6B',      // surface.border
    paddingHorizontal: 4,
    // Android elevation for subtle depth
    elevation: 4,
  },

  // Left icon wrapper — fixed width, centered
  leftIconWrapper: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconSearch: {
    fontSize: 16,
    // Tint via opacity (emoji color change nahi kar sakte)
    opacity: 0.8,
  },

  iconLock: {
    fontSize: 14,
  },

  // Main text input — flex: 1 se baaki space le lega
  input: {
    flex: 1,
    height: 48,
    color: '#F0E6FF',             // text.primary
    fontSize: 14,
    fontFamily: 'monospace',      // URL bar mein monospace look
    paddingVertical: 0,           // Android pe extra padding remove karo
    paddingHorizontal: 0,
    includeFontPadding: false,    // Android-specific: font extra spacing remove
  },

  // Clear button — right side
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
    backgroundColor: '#3D2A6B',  // surface.border color — subtle button
  },

  clearText: {
    color: '#C4A8F0',             // text.secondary
    fontSize: 12,
    fontWeight: '600',
  },
});

export default SearchBar;
