$ErrorActionPreference = "Stop"

Write-Host "====================================="
Write-Host "1. Setting up Java Environment"
Write-Host "====================================="
$JavaHome = (Get-ChildItem -Path "C:\Program Files\Microsoft\jdk-17*" -Directory | Select-Object -First 1).FullName
if (-not $JavaHome) {
    Write-Host "Java 17 not found!"
    exit 1
}
$env:JAVA_HOME = $JavaHome
Write-Host "JAVA_HOME set to: $env:JAVA_HOME"

Write-Host "====================================="
Write-Host "2. Setting up Android SDK"
Write-Host "====================================="
$sdkPath = "$env:LOCALAPPDATA\Android\Sdk"
$env:ANDROID_HOME = $sdkPath
if (-not (Test-Path $sdkPath)) { New-Item -ItemType Directory -Force -Path $sdkPath | Out-Null }

$sdkManager = "$sdkPath\cmdline-tools\latest\bin\sdkmanager.bat"

if (-not (Test-Path $sdkManager)) {
    Write-Host "Downloading SDK Command Line Tools..."
    Invoke-WebRequest -Uri "https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip" -OutFile "$env:TEMP\cmdline-tools.zip"
    Write-Host "Extracting..."
    Expand-Archive -Path "$env:TEMP\cmdline-tools.zip" -DestinationPath "$sdkPath\cmdline-tools" -Force
    Rename-Item -Path "$sdkPath\cmdline-tools\cmdline-tools" -NewName "latest"
}

Write-Host "Accepting licenses..."
cmd.exe /c "echo y | `"$sdkManager`" --licenses > NUL"

Write-Host "Installing Android Platforms & Build Tools (This will take a few minutes)..."
& $sdkManager "platforms;android-34" "build-tools;34.0.0" "platform-tools"

Write-Host "====================================="
Write-Host "3. Building the APK"
Write-Host "====================================="
cd C:\Users\pocot\Torque\android
Write-Host "Running Gradle assembleDebug..."
.\gradlew.bat assembleDebug

Write-Host "====================================="
if ($LASTEXITCODE -eq 0) {
    Write-Host "Build Successful! APK is ready."
} else {
    Write-Host "Build Failed."
}
Write-Host "====================================="
