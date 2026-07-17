$ErrorActionPreference = "Stop"

Write-Host "Restoring TorqueGecko Kotlin files from Git..."
git checkout android/app/src/main/java/com/torque/TorqueGeckoModule.kt
git checkout android/app/src/main/java/com/torque/TorqueGeckoPackage.kt

Write-Host "Updating android/app/build.gradle for GeckoView..."
$gradlePath = "C:\Users\pocot\Torque\android\app\build.gradle"
$content = Get-Content $gradlePath -Raw

# 1. Add NDK abiFilters and minSdk 26
$content = $content -replace "minSdkVersion rootProject.ext.minSdkVersion", "minSdkVersion 26`n        ndk { abiFilters 'arm64-v8a', 'x86_64' }"

# 2. Add Mozilla Maven Repo to the root android/build.gradle
$rootGradlePath = "C:\Users\pocot\Torque\android\build.gradle"
$rootContent = Get-Content $rootGradlePath -Raw
if ($rootContent -notmatch "maven.mozilla.org") {
    $rootContent = $rootContent -replace "mavenCentral\(\)", "mavenCentral()`n        maven { url 'https://maven.mozilla.org/maven2/' }"
    Set-Content -Path $rootGradlePath -Value $rootContent
}

# 3. Add GeckoView dependencies to app/build.gradle
$geckoDeps = "`n    // GeckoView Beta`n    implementation('org.mozilla.geckoview:geckoview-beta:126.0.20240521160414')`n"
if ($content -notmatch "geckoview-beta") {
    $content = $content -replace "dependencies \{", "dependencies {$geckoDeps"
}

Set-Content -Path $gradlePath -Value $content
Write-Host "Setup complete!"
