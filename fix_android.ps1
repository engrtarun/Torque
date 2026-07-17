$ErrorActionPreference = "Stop"

Write-Host "1. Installing Expo package to fix missing plugins..."
npm install expo

Write-Host "2. Restoring missing Android core files (Manifest, MainApplication)..."
$srcMain = "C:\Users\pocot\Torque\android\app\src\main"
$templateMain = "C:\Users\pocot\Torque\node_modules\react-native\template\android\app\src\main"

# Copy missing res folder
if (-not (Test-Path "$srcMain\res")) {
    Copy-Item -Path "$templateMain\res" -Destination "$srcMain\res" -Recurse
}

# Copy AndroidManifest.xml
if (-not (Test-Path "$srcMain\AndroidManifest.xml")) {
    Copy-Item -Path "$templateMain\AndroidManifest.xml" -Destination "$srcMain\AndroidManifest.xml"
    (Get-Content "$srcMain\AndroidManifest.xml") -replace 'com\.helloworld', 'com.torque' | Set-Content "$srcMain\AndroidManifest.xml"
}

# Copy Java/Kotlin files
$javaTarget = "$srcMain\java\com\torque"
$javaSource = "$templateMain\java\com\helloworld"
if (-not (Test-Path "$javaTarget\MainApplication.kt") -and -not (Test-Path "$javaTarget\MainApplication.java")) {
    Copy-Item -Path "$javaSource\*" -Destination $javaTarget -Recurse -Force
    
    # Replace package names in copied files
    Get-ChildItem -Path $javaTarget -Recurse -Include *.kt, *.java | ForEach-Object {
        (Get-Content $_.FullName) -replace 'com\.helloworld', 'com.torque' | Set-Content $_.FullName
    }
}

Write-Host "3. Configuring Expo Modules..."
npx install-expo-modules@latest --non-interactive | Out-Null

Write-Host "Android folder fixed! You can now run .\build_apk.ps1 again."
