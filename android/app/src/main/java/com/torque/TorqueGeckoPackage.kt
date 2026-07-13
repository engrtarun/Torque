// ═══════════════════════════════════════════════════════════════════════════
// TorqueGeckoPackage.kt
//
// React Native ko TorqueGeckoModule register karne ka tarika ye file batati hai.
// MainApplication.kt mein is package ko add karna mandatory hai.
//
// Registration flow:
//   MainApplication.kt → getPackages() → TorqueGeckoPackage → TorqueGeckoModule
// ═══════════════════════════════════════════════════════════════════════════

package com.torque

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class TorqueGeckoPackage : ReactPackage {

  /**
   * Native modules list — TorqueGeckoModule yahan register hoga
   * React Native is list se `NativeModules.TorqueGeckoModule` banata hai
   */
  override fun createNativeModules(
    reactContext: ReactApplicationContext
  ): List<NativeModule> = listOf(
    TorqueGeckoModule(reactContext)
  )

  /**
   * View managers — abhi koi custom view nahi hai
   * Future mein GeckoView ka ViewManager yahan aayega (tab renderer ke liye)
   */
  override fun createViewManagers(
    reactContext: ReactApplicationContext
  ): List<ViewManager<*, *>> = emptyList()
}
