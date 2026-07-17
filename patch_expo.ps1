$ErrorActionPreference = "Stop"

Write-Host "Fixing Expo Plugin Missing Error in settings.gradle..."
$settingsPath = "C:\Users\pocot\Torque\android\settings.gradle"
$settingsContent = Get-Content $settingsPath -Raw

if ($settingsContent -notmatch "require.resolve\('expo/package.json'\).*npm") {
    $insertString = "`n  includeBuild(new File([`"node`", `"--print`", `"require.resolve('expo/package.json')`"].execute(null, rootDir).text.trim(), `"../npm`"))`n"
    $settingsContent = $settingsContent -replace 'includeBuild\("react-settings-plugin"\)`n  }', "includeBuild(`"react-settings-plugin`")`n  }$insertString"
    Set-Content -Path $settingsPath -Value $settingsContent
    Write-Host "settings.gradle patched!"
}

Write-Host "Fixing expo-modules-core release component error..."
$expoCorePluginPath = "C:\Users\pocot\Torque\node_modules\expo-modules-core\android\ExpoModulesCorePlugin.gradle"
$pluginContent = Get-Content $expoCorePluginPath -Raw

if ($pluginContent -match "from components.release") {
    $patchedComponent = "def releaseComponent = components.findByName('release')`n          if (releaseComponent != null) {`n            from releaseComponent`n          }"
    $pluginContent = $pluginContent -replace "from components.release", $patchedComponent
    Set-Content -Path $expoCorePluginPath -Value $pluginContent
    Write-Host "ExpoModulesCorePlugin.gradle patched!"
}

Write-Host "Fixes applied successfully!"
