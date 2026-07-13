/** @type {import('tailwindcss').Config} */

// ─────────────────────────────────────────────────────────────────────────────
// tailwind.config.js — Torque Browser Design System
// Yahan hum apne official brand colors hardcode kar rahe hain:
//   Primary   → Bagni Purple  (#7B2FBE) — Tor Browser inspired
//   Secondary → Firefox Orange (#FF7139) — Mozilla vibes
// NativeWind v4 ke saath ye config React Native ke liye optimize hai
// ─────────────────────────────────────────────────────────────────────────────

module.exports = {
  // NativeWind v4: content array mein saare RN source files scan hote hain
  content: [
    './App.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
    './index.{js,jsx,ts,tsx}',
  ],

  // NativeWind v4 requires 'darkMode' as 'class' — dark mode ke liye
  darkMode: 'class',

  theme: {
    extend: {
      // ─── Brand Color Palette ───────────────────────────────────────────────
      colors: {
        // Primary: Torque Bagni Purple (Tor Browser se inspired)
        // Usage: className="bg-primary" ya "text-primary-500"
        primary: {
          50:  '#F3E8FF',   // Sabse halka purple — background highlights
          100: '#E9D5FF',   // Very light lavender
          200: '#D8B4FE',   // Soft purple
          300: '#C084FC',   // Light purple — hover states
          400: '#A855F7',   // Medium purple
          500: '#7B2FBE',   // 🎯 OFFICIAL PRIMARY — Torque brand color
          600: '#6D28D9',   // Darker — pressed/active states
          700: '#5B21B6',   // Deep purple — shadows
          800: '#4C1D95',   // Very dark purple
          900: '#3B0764',   // Almost black purple — text on light bg
          DEFAULT: '#7B2FBE', // Default = brand purple
        },

        // Secondary: Firefox Orange — energy aur speed ka symbol
        // Usage: className="bg-secondary" ya "text-secondary-400"
        secondary: {
          50:  '#FFF7ED',   // Almost white orange — subtle backgrounds
          100: '#FFEDD5',   // Very light orange
          200: '#FED7AA',   // Soft peach
          300: '#FDBA74',   // Light orange — decorative elements
          400: '#FB923C',   // Medium orange
          500: '#FF7139',   // 🎯 OFFICIAL SECONDARY — Firefox orange
          600: '#EA580C',   // Darker orange — hover effects
          700: '#C2410C',   // Deep orange
          800: '#9A3412',   // Very dark orange
          900: '#7C2D12',   // Almost brown orange
          DEFAULT: '#FF7139', // Default = Firefox orange
        },

        // ─── Semantic / UI Colors ────────────────────────────────────────────
        // Dark backgrounds ke liye — browser dark theme
        surface: {
          dark:    '#0F0A1E',  // Main app background — deep dark purple-black
          card:    '#1A1033',  // Card/sheet background
          overlay: '#261545',  // Overlay modals ka background
          border:  '#3D2A6B',  // Border color
        },

        // Text colors (dark theme optimized)
        text: {
          primary:   '#F0E6FF',  // Sabse bright — main headings
          secondary: '#C4A8F0',  // Slightly muted — subtitles
          muted:     '#8B7DB5',  // Least prominent — timestamps etc.
          inverse:   '#0F0A1E',  // Light bg pe dark text
        },

        // Status colors
        status: {
          success: '#22C55E',  // Tab loaded — green
          warning: '#F59E0B',  // Loading — amber
          error:   '#EF4444',  // Connection error — red
          info:    '#3B82F6',  // Info messages — blue
        },
      },

      // ─── Typography ────────────────────────────────────────────────────────
      // React Native font families (Android ke liye)
      fontFamily: {
        sans:  ['Roboto', 'sans-serif'],       // Default body text
        mono:  ['RobotoMono', 'monospace'],    // URL bar — monospace look
        title: ['RobotoCondensed', 'sans-serif'], // Headings — compressed look
      },

      // ─── Spacing Extensions ────────────────────────────────────────────────
      // Browser-specific spacing tokens
      spacing: {
        'tab-height':    '48px',   // Tab bar height
        'toolbar-height': '56px',  // Bottom toolbar height
        'url-bar-height': '44px',  // URL/Search bar height
        'safe-top':      '24px',   // Status bar clearance
      },

      // ─── Border Radius ─────────────────────────────────────────────────────
      borderRadius: {
        'tab':    '12px',  // Tab card border radius
        'sheet':  '20px',  // Bottom sheet corner radius
        'pill':   '9999px', // Pill-shaped buttons (URL bar)
      },

      // ─── Shadows (Android elevation ke liye) ──────────────────────────────
      boxShadow: {
        'glow-primary': '0 0 20px rgba(123, 47, 190, 0.4)',   // Purple glow
        'glow-secondary': '0 0 20px rgba(255, 113, 57, 0.4)', // Orange glow
        'tab-elevated': '0 4px 24px rgba(123, 47, 190, 0.25)', // Tab card shadow
      },

      // ─── Animations ────────────────────────────────────────────────────────
      animation: {
        'tab-slide-up':   'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        'tab-fade-in':    'fadeIn 0.2s ease-out',
        'pulse-glow':     'pulseGlow 2s infinite',
        'spin-logo':      'spin 3s linear infinite',
      },

      keyframes: {
        slideUp: {
          '0%':   { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)',    opacity: '1' },
        },
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(123, 47, 190, 0.3)' },
          '50%':      { boxShadow: '0 0 30px rgba(123, 47, 190, 0.7)' },
        },
      },
    },
  },

  plugins: [],
};
