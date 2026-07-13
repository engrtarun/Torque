// ═══════════════════════════════════════════════════════════════════════════
// TorqueGeckoModule.kt
//
// Torque Browser — GeckoView Android Native Module
// Ye Kotlin class React Native aur Mozilla GeckoView ke beech ka bridge hai.
// SpiderMonkey JS engine (GeckoView ka hissa) yahan automatically active hota hai.
//
// Architecture:
//   [React Native JS] ──► [NativeModules.TorqueGeckoModule] ──► [Ye Class] ──► [GeckoView]
//
// License: Mozilla Public License 2.0 (MPL-2.0)
// GeckoView Docs: https://mozilla.github.io/geckoview/
// ═══════════════════════════════════════════════════════════════════════════

package com.torque

// ─── Android Imports ──────────────────────────────────────────────────────────
import android.util.Log
import android.view.View

// ─── React Native Bridge Imports ──────────────────────────────────────────────
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.WritableMap
import com.facebook.react.modules.core.DeviceEventManagerModule

// ─── GeckoView Imports (org.mozilla.geckoview:geckoview-beta) ─────────────────
// geckoview-beta use kar rahe hain — stable + latest features ka balance
import org.mozilla.geckoview.GeckoRuntime
import org.mozilla.geckoview.GeckoRuntimeSettings
import org.mozilla.geckoview.GeckoSession
import org.mozilla.geckoview.GeckoSession.ContentDelegate
import org.mozilla.geckoview.GeckoSession.NavigationDelegate
import org.mozilla.geckoview.GeckoSession.ProgressDelegate
import org.mozilla.geckoview.GeckoView
import org.mozilla.geckoview.WebExtensionController

// ─────────────────────────────────────────────────────────────────────────────
// TorqueGeckoModule — Main Native Module Class
//
// ReactContextBaseJavaModule extend karna mandatory hai React Native ke liye.
// Isse JS side pe `NativeModules.TorqueGeckoModule` ke through accessible banta hai.
// ─────────────────────────────────────────────────────────────────────────────
class TorqueGeckoModule(
  private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

  // Debug logging ke liye TAG
  private val TAG = "TorqueGeckoModule"

  // ─── GeckoView State ──────────────────────────────────────────────────────
  // GeckoRuntime ek hi hona chahiye per-app (singleton pattern)
  // Multiple sessions ek hi runtime share kar sakte hain — memory efficient
  private var geckoRuntime: GeckoRuntime? = null

  // Active sessions ka map — tab ID → GeckoSession
  // Ek tab = ek session (SpiderMonkey context bhi alag hoga)
  private val activeSessions: MutableMap<String, GeckoSession> = mutableMapOf()

  // ─── Module Name ──────────────────────────────────────────────────────────
  // Ye wahi name hai jo JS side pe `NativeModules.TorqueGeckoModule` mein match karta hai
  override fun getName(): String = "TorqueGeckoModule"

  // ─────────────────────────────────────────────────────────────────────────
  // LIFECYCLE: GeckoRuntime Initialization
  // App start hone pe ek baar call hoga — singleton pattern
  // ─────────────────────────────────────────────────────────────────────────

  /**
   * GeckoRuntime ko initialize karo
   * Ye globally ek baar hona chahiye — GeckoView ka SpiderMonkey process yahan start hota hai
   */
  private fun ensureRuntimeInitialized() {
    if (geckoRuntime != null) return // Pehle se initialized hai

    Log.i(TAG, "🚀 GeckoRuntime initialize ho raha hai...")

    val runtimeSettings = GeckoRuntimeSettings.Builder()
      // ─── Performance Settings ──────────────────────────────────────────
      // JavaScript (SpiderMonkey) enable karo
      .javaScriptEnabled(true)
      // Remote debugging (Chrome DevTools Protocol) — dev builds mein
      .remoteDebuggingEnabled(BuildConfig.DEBUG)
      // Web fonts load karne do
      .webFontsEnabled(true)
      // ─── Privacy Settings ──────────────────────────────────────────────
      // Tracking protection — Mozilla ka built-in tracker blocker
      .contentBlocking(
        org.mozilla.geckoview.ContentBlocking.Settings.Builder()
          // Strict mode — advertisers, analytics, social trackers sab block
          .enhancedTrackingProtectionLevel(
            org.mozilla.geckoview.ContentBlocking.EtpLevel.STRICT
          )
          .build()
      )
      .build()

    geckoRuntime = GeckoRuntime.create(reactContext, runtimeSettings)
    Log.i(TAG, "✅ GeckoRuntime ready! SpiderMonkey JS engine active.")
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: initSession
  // JS side: await TorqueGecko.initSession(sessionId)
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun initSession(sessionId: String, promise: Promise) {
    try {
      Log.d(TAG, "📂 Session create ho raha hai: $sessionId")
      ensureRuntimeInitialized()

      // Agar session already exist karta hai toh reuse karo
      if (activeSessions.containsKey(sessionId)) {
        Log.w(TAG, "⚠️ Session already exists: $sessionId")
        promise.resolve(null)
        return
      }

      // Naya GeckoSession banao
      val session = GeckoSession()

      // ─── Navigation Delegate ──────────────────────────────────────────
      // URL changes, back/forward, redirects handle karta hai
      session.navigationDelegate = object : NavigationDelegate {
        override fun onLocationChange(
          session: GeckoSession,
          url: String?,
          perms: MutableList<GeckoSession.PermissionDelegate.ContentPermission>
        ) {
          // URL change hua — JS side ko notify karo
          Log.d(TAG, "🌐 URL changed: $url")
          sendEventToJS(
            "onNavigationStateChange",
            Arguments.createMap().apply {
              putString("url", url ?: "")
              putString("type", "onNavigationStateChange")
            }
          )
        }

        override fun onCanGoBack(session: GeckoSession, canGoBack: Boolean) {
          sendEventToJS(
            "onNavigationStateChange",
            Arguments.createMap().apply {
              putBoolean("canGoBack", canGoBack)
              putString("type", "onNavigationStateChange")
            }
          )
        }

        override fun onCanGoForward(session: GeckoSession, canGoForward: Boolean) {
          sendEventToJS(
            "onNavigationStateChange",
            Arguments.createMap().apply {
              putBoolean("canGoForward", canGoForward)
              putString("type", "onNavigationStateChange")
            }
          )
        }
      }

      // ─── Progress Delegate ────────────────────────────────────────────
      // Page load progress (0-100), start, end handle karta hai
      session.progressDelegate = object : ProgressDelegate {
        override fun onPageStart(session: GeckoSession, url: String) {
          Log.d(TAG, "⏳ Page load shuru: $url")
          sendEventToJS(
            "onPageLoadStart",
            Arguments.createMap().apply {
              putString("url", url)
              putString("type", "onPageLoadStart")
            }
          )
        }

        override fun onPageStop(session: GeckoSession, success: Boolean) {
          val eventName = if (success) "onPageLoadEnd" else "onPageLoadError"
          Log.d(TAG, if (success) "✅ Page load complete!" else "❌ Page load fail!")
          sendEventToJS(
            eventName,
            Arguments.createMap().apply {
              putBoolean("success", success)
              putString("type", eventName)
            }
          )
        }

        override fun onProgressChange(session: GeckoSession, progress: Int) {
          // Progress 0-100 JS ko bhejo
          sendEventToJS(
            "onPageLoadProgress",
            Arguments.createMap().apply {
              putInt("progress", progress)
              putString("type", "onPageLoadProgress")
            }
          )
        }

        override fun onSecurityChange(
          session: GeckoSession,
          securityInfo: ProgressDelegate.SecurityInformation
        ) {
          sendEventToJS(
            "onSecurityChange",
            Arguments.createMap().apply {
              putBoolean("isSecure", securityInfo.isSecure)
              putString("host", securityInfo.host ?: "")
              putString("type", "onSecurityChange")
            }
          )
        }
      }

      // ─── Content Delegate ─────────────────────────────────────────────
      // Page title, fullscreen, crash handle karta hai
      session.contentDelegate = object : ContentDelegate {
        override fun onTitleChange(session: GeckoSession, title: String?) {
          sendEventToJS(
            "onTitleChange",
            Arguments.createMap().apply {
              putString("title", title ?: "")
              putString("type", "onTitleChange")
            }
          )
        }
      }

      // Session ko runtime se open karo — SpiderMonkey context start hoga
      session.open(geckoRuntime!!)

      // Map mein store karo
      activeSessions[sessionId] = session
      Log.i(TAG, "✅ Session ready: $sessionId")
      promise.resolve(null)

    } catch (e: Exception) {
      Log.e(TAG, "❌ Session init failed: ${e.message}")
      promise.reject("SESSION_INIT_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: loadURL
  // JS side: await TorqueGecko.loadURL({ url: "https://...", sessionId: "..." })
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun loadURL(options: ReadableMap, promise: Promise) {
    try {
      val url       = options.getString("url") ?: throw IllegalArgumentException("URL required hai!")
      val sessionId = options.getString("sessionId") ?: activeSessions.keys.firstOrNull()
                      ?: throw IllegalArgumentException("Koi active session nahi mili!")

      Log.d(TAG, "🌐 Loading URL: $url (session: $sessionId)")

      val session = getSession(sessionId, promise) ?: return

      // GeckoSession.loadUri se URL load karo
      // SpiderMonkey automatically page ke JavaScript ko execute karega
      session.loadUri(url)
      promise.resolve(null)

    } catch (e: Exception) {
      Log.e(TAG, "❌ loadURL failed: ${e.message}")
      promise.reject("LOAD_URL_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: goBack
  // Browser history mein peeche jao
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun goBack(sessionId: String, promise: Promise) {
    try {
      val session = getSession(sessionId, promise) ?: return
      session.goBack()  // GeckoSession ka built-in method
      Log.d(TAG, "⬅️ GoBack: $sessionId")
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("GO_BACK_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: goForward
  // Browser history mein aage jao
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun goForward(sessionId: String, promise: Promise) {
    try {
      val session = getSession(sessionId, promise) ?: return
      session.goForward()  // GeckoSession ka built-in method
      Log.d(TAG, "➡️ GoForward: $sessionId")
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("GO_FORWARD_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: reload
  // Page reload karo
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun reload(sessionId: String, bypassCache: Boolean, promise: Promise) {
    try {
      val session = getSession(sessionId, promise) ?: return
      val flags = if (bypassCache) {
        // Hard refresh — cache bilkul ignore karo
        GeckoSession.LOAD_FLAGS_BYPASS_CACHE
      } else {
        // Normal reload
        GeckoSession.LOAD_FLAGS_NONE
      }
      session.reload(flags)
      Log.d(TAG, "🔄 Reload (bypassCache=$bypassCache): $sessionId")
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("RELOAD_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: stopLoading
  // Page load band karo (X button press)
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun stopLoading(sessionId: String, promise: Promise) {
    try {
      val session = getSession(sessionId, promise) ?: return
      session.stop()
      Log.d(TAG, "⏹️ Load stopped: $sessionId")
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("STOP_LOADING_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: evaluateJavaScript
  // Page mein custom JS inject karo aur result wapas lao
  // SpiderMonkey execute karega — Torque ke AI features ke liye future mein
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun evaluateJavaScript(sessionId: String, script: String, promise: Promise) {
    try {
      val session = getSession(sessionId, promise) ?: return
      Log.d(TAG, "💉 JS inject ho raha hai (${script.length} chars)")

      // TODO: GeckoView v118+ mein evaluateJS API available hai
      // Abhi experimental — future release mein proper implement hoga
      // session.evaluateJS(script).then { result -> promise.resolve(result) }
      promise.resolve("TODO: evaluateJS — GeckoView beta mein implement hoga")

    } catch (e: Exception) {
      promise.reject("EVAL_JS_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: destroySession
  // Tab close hone pe session cleanup karo — memory leak se bachao
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun destroySession(sessionId: String, promise: Promise) {
    try {
      val session = activeSessions.remove(sessionId)
      if (session != null) {
        session.close()  // GeckoSession + SpiderMonkey context release karo
        Log.i(TAG, "🗑️ Session destroy hua: $sessionId")
      } else {
        Log.w(TAG, "⚠️ Session nahi mili destroy ke liye: $sessionId")
      }
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("DESTROY_SESSION_ERROR", e.message, e)
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // @ReactMethod: setTrackingProtection
  // Mozilla ka built-in tracker blocker toggle karo
  // ─────────────────────────────────────────────────────────────────────────

  @ReactMethod
  fun setTrackingProtection(enabled: Boolean, promise: Promise) {
    try {
      // TODO: Runtime settings update karega
      // GeckoRuntime runtime settings dynamically change ho sakte hain
      Log.i(TAG, "🛡️ Tracking protection: ${if (enabled) "ON ✅" else "OFF ❌"}")
      promise.resolve(null)
    } catch (e: Exception) {
      promise.reject("TRACKING_ERROR", e.message, e)
    }
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // UTILITY: Helper Methods
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Session fetch karo — null hone pe promise reject kar do
   * Ye pattern har @ReactMethod mein use hota hai — DRY principle
   */
  private fun getSession(sessionId: String, promise: Promise): GeckoSession? {
    return activeSessions[sessionId] ?: run {
      val err = "Session nahi mili: $sessionId. Pehle initSession() call karo."
      Log.e(TAG, "❌ $err")
      promise.reject("SESSION_NOT_FOUND", err)
      null
    }
  }

  /**
   * React Native JS side ko event emit karo
   * GeckoEventEmitter (index.ts) yahan sunta hai
   *
   * @param eventName — GeckoEventType string
   * @param params    — Event ka data
   */
  private fun sendEventToJS(eventName: String, params: WritableMap) {
    reactContext
      .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
      .emit(eventName, params)
  }

  // ─── React Native Module Lifecycle ────────────────────────────────────────

  override fun onCatalystInstanceDestroy() {
    super.onCatalystInstanceDestroy()
    // App kill hone pe saari sessions cleanup karo
    Log.i(TAG, "🧹 Module destroy — ${activeSessions.size} sessions cleanup...")
    activeSessions.forEach { (id, session) ->
      try {
        session.close()
        Log.d(TAG, "  ✅ Session closed: $id")
      } catch (e: Exception) {
        Log.w(TAG, "  ⚠️ Session close failed: $id")
      }
    }
    activeSessions.clear()
    geckoRuntime = null
    Log.i(TAG, "✅ TorqueGeckoModule cleanup complete.")
  }
}
