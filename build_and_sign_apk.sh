#!/usr/bin/env bash
set -euo pipefail

# 1. Build Release APK (from project root with Android SDK + NDK installed)
./gradlew assembleRelease

UNSIGNED_APK="app/build/outputs/apk/release/app-release-unsigned.apk"
SIGNED_APK="Termux-Ultimate-Signed.apk"
KEYSTORE="termux-release.jks"
ALIAS="termuxfire"

# 2. Generate signing keystore (one-time)
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkey -v \
    -keystore "$KEYSTORE" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -alias "$ALIAS"
fi

# 3. Align with zipalign (Android build-tools) & sign with apksigner
zipalign -p -f -v 4 "$UNSIGNED_APK" aligned-release.apk

apksigner sign \
  --ks "$KEYSTORE" \
  --ks-key-alias "$ALIAS" \
  --v1-signing-enabled true \
  --v2-signing-enabled true \
  --v3-signing-enabled true \
  --out "$SIGNED_APK" \
  aligned-release.apk

# 4. Verify & install directly to phone via USB ADB (or copy to /sdcard/Download/)
apksigner verify --verbose "$SIGNED_APK"
      echo "[+] Signed APK ready: $SIGNED_APK"
# adb install -r "$SIGNED_APK"
