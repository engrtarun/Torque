// ═══════════════════════════════════════════════════════════════════════════
// src/native/TorqueGeckoModule/index.ts
//
// Torque Browser — GeckoView JavaScript Bridge Interface
// Ye file React Native JS side ko Kotlin native module se connect karti hai.
// SpiderMonkey (GeckoView ka built-in JS engine) yahan expose hota hai.
//
// Architecture:
//   [React Native UI] ──► [This Bridge] ──► [TorqueGeckoModule.kt] ──► [GeckoView]
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// ═══════════════════════════════════════════════════════════════════════════

import { NativeModules, NativeEventEmitter, Platform } from 'react-native';

// ─── Safety Check ─────────────────────────────────────────────────────────────
// Agar Android pe nahi chal raha, ya module link nahi hua, toh warn karo
if (Platform.OS !== 'android') {
  console.warn(
    '[TorqueGecko] ⚠️ GeckoView sirf Android pe kaam karta hai. iOS support roadmap mein hai.'
  );
}

// ─── Native Module Extract ────────────────────────────────────────────────────
// React Native bridge se Kotlin module ko grab karo
// Ye wahi TorqueGeckoModule class hai jo Kotlin mein define hai
let _NativeModule = NativeModules.TorqueGeckoModule;

const IS_WEB = Platform.OS === 'web';

if (IS_WEB) {
  // Mock module for Web Preview to avoid crash
  _NativeModule = {
    initSession: async () => {},
    loadURL: async () => {},
    goBack: async () => {},
    goForward: async () => {},
    reload: async () => {},
    stopLoading: async () => {},
    getNavigationState: async () => ({
      canGoBack: false,
      canGoForward: false,
      currentUrl: 'https://torque.web.mock',
      title: 'Torque Web Preview',
      progress: 1.0,
      sessionState: 'loaded',
      securityInfo: { isSecure: true, host: 'torque.web.mock' }
    }),
    findInPage: async () => 0,
    evaluateJavaScript: async () => null,
    captureScreenshot: async () => '',
    destroySession: async () => {},
    setTrackingProtection: async () => {},
    toggleReaderMode: async () => {},
  };
} else if (!_NativeModule) {
  throw new Error(
    '[TorqueGecko] ❌ Native module link nahi hua!\n' +
    'Fix: `npx react-native run-android` se rebuild karo.\n' +
    'Ya check karo: android/app/src/main/java/com/torque/TorqueGeckoPackage.kt'
  );
}


// ═══════════════════════════════════════════════════════════════════════════
// TYPE DEFINITIONS — Advanced TypeScript (CGPA file ke anusar)
// ═══════════════════════════════════════════════════════════════════════════

/** GeckoView session ki current state */
export type GeckoSessionState =
  | 'idle'        // Koi page load nahi ho raha
  | 'loading'     // Page load ho raha hai
  | 'loaded'      // Page fully load ho gaya
  | 'error';      // Network ya render error

/** Page security info */
export interface SecurityInfo {
  isSecure: boolean;      // HTTPS hai ya nahi
  host: string;           // Domain name
  certificate?: string;   // SSL cert details (optional)
}

/** Navigation state — browser ke back/forward state */
export interface NavigationState {
  canGoBack: boolean;
  canGoForward: boolean;
  currentUrl: string;
  title: string;
  progress: number;       // 0.0 to 1.0 — page load progress
  sessionState: GeckoSessionState;
  securityInfo: SecurityInfo;
}

/** loadURL method ke options */
export interface LoadURLOptions {
  url: string;
  headers?: Record<string, string>; // Custom HTTP headers (e.g., User-Agent)
  userAgent?: string;               // Custom user agent string
  blockTrackers?: boolean;          // Tracking protection toggle
}

/** Find-in-page options */
export interface FindOptions {
  query: string;
  caseSensitive?: boolean;
  highlightAll?: boolean;
}

/** GeckoView events jo native side emit karta hai */
export type GeckoEventType =
  | 'onPageLoadStart'     // URL load shuru
  | 'onPageLoadProgress'  // Progress update (0-100)
  | 'onPageLoadEnd'       // Load complete
  | 'onPageLoadError'     // Load fail
  | 'onTitleChange'       // Page title change
  | 'onSecurityChange'    // HTTP ↔ HTTPS switch
  | 'onNavigationStateChange'; // Back/forward stack change

/** Event payload jo native emit karta hai */
export interface GeckoEvent {
  type: GeckoEventType;
  url?: string;
  title?: string;
  progress?: number;       // 0-100
  errorCode?: number;
  errorMessage?: string;
  canGoBack?: boolean;
  canGoForward?: boolean;
  isSecure?: boolean;
}

// ═══════════════════════════════════════════════════════════════════════════
// NATIVE MODULE INTERFACE
// Yahan hum Kotlin methods ka TypeScript contract define karte hain
// ═══════════════════════════════════════════════════════════════════════════

export interface ITorqueGeckoModule {
  /**
   * GeckoView engine ko initialize karo
   * Yeh sabse pehla call hona chahiye — session create karta hai
   * @param sessionId - Unique tab/session ID (UUID recommended)
   */
  initSession(sessionId: string): Promise<void>;

  /**
   * Koi bhi URL load karo GeckoView mein
   * SpiderMonkey JS engine automatically execute karega page ke scripts
   * @param options - URL aur optional headers/settings
   */
  loadURL(options: LoadURLOptions): Promise<void>;

  /**
   * Browser history mein ek step peeche jao
   * Bilkul Android back button ki tarah kaam karta hai
   */
  goBack(): Promise<void>;

  /**
   * Browser history mein ek step aage jao
   */
  goForward(): Promise<void>;

  /**
   * Current page ko reload karo
   * @param bypassCache - true = hard refresh (cache ignore), false = soft refresh
   */
  reload(bypassCache?: boolean): Promise<void>;

  /**
   * Page load forcefully stop karo
   * User ne X button press kiya toh
   */
  stopLoading(): Promise<void>;

  /**
   * Current navigation state fetch karo
   * URL, title, back/forward availability, progress, security
   */
  getNavigationState(): Promise<NavigationState>;

  /**
   * Page mein text search karo (Ctrl+F equivalent)
   * @param options - Search query aur settings
   */
  findInPage(options: FindOptions): Promise<number>; // Returns match count

  /**
   * Page mein JavaScript inject karo aur result wapas lao
   * ⚠️ Security sensitive — sirf trusted scripts inject karo
   * @param script - JavaScript code string
   */
  evaluateJavaScript(script: string): Promise<unknown>;

  /**
   * Current tab ka screenshot lo
   * Returns base64 encoded PNG string
   */
  captureScreenshot(): Promise<string>;

  /**
   * GeckoView session cleanup karo (tab close hone pe)
   * Memory leak se bachne ke liye zaruri!
   * @param sessionId - Jo session close karna hai
   */
  destroySession(sessionId: string): Promise<void>;

  /**
   * Tracking protection toggle karo
   * Mozilla ke built-in tracker blocker ko enable/disable karo
   * @param enabled - true = block trackers, false = allow all
   */
  setTrackingProtection(enabled: boolean): Promise<void>;

  /**
   * Reader mode toggle (distraction-free reading)
   */
  toggleReaderMode(): Promise<void>;
}

// ═══════════════════════════════════════════════════════════════════════════
// EVENT EMITTER SETUP
// Native side se JS side ko events bhejne ke liye
// ═══════════════════════════════════════════════════════════════════════════

/** GeckoView events sunne ke liye EventEmitter instance */
export const GeckoEventEmitter = IS_WEB 
  ? { addListener: () => ({ remove: () => {} }) } as unknown as NativeEventEmitter
  : new NativeEventEmitter(_NativeModule);

/**
 * GeckoView event listener lagao
 * Automatic cleanup ke saath — memory leak nahi hogi
 *
 * Usage:
 * ```ts
 * const unsub = onGeckoEvent('onPageLoadEnd', (event) => {
 *   console.log('Page loaded:', event.url);
 * });
 * // Component unmount pe:
 * unsub(); // cleanup
 * ```
 */
export function onGeckoEvent(
  eventType: GeckoEventType,
  callback: (event: GeckoEvent) => void
): () => void {
  const subscription = GeckoEventEmitter.addListener(eventType, callback);
  // Cleanup function return karo — React useEffect mein use karo
  return () => subscription.remove();
}

// ═══════════════════════════════════════════════════════════════════════════
// MAIN EXPORT — Typed wrapper around raw NativeModule
// ═══════════════════════════════════════════════════════════════════════════

/**
 * TorqueGeckoModule — Main export
 *
 * Ye Kotlin ke TorqueGeckoModule.kt ka JS-side interface hai.
 * Directly import karo aur use karo:
 *
 * ```ts
 * import TorqueGecko from '@/native/TorqueGeckoModule';
 *
 * await TorqueGecko.initSession('tab-uuid-123');
 * await TorqueGecko.loadURL({ url: 'https://mozilla.org' });
 * ```
 */
const TorqueGecko = _NativeModule as ITorqueGeckoModule;

export default TorqueGecko;
