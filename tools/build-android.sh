#!/usr/bin/env bash
set -euo pipefail

SDK="${ANDROID_HOME:-$LOCALAPPDATA/Android/Sdk}"
BT="$SDK/build-tools/35.0.0"
AJ="$SDK/platforms/android-34/android.jar"
HERE="$(cd "$(dirname "$0")/../android" && pwd)"
OUT="$HERE/../dist"
APK_NAME="FrivClassicReborn.apk"

[ -x "$BT/aapt2.exe" ] || BT="$SDK/build-tools/34.0.0"
[ -f "$AJ" ] || AJ="$SDK/platforms/android-35/android.jar"

cd "$HERE"
rm -rf build
mkdir -p build/gen build/classes build/dex build/res

echo "> sincronizando assets"
node "$HERE/../tools/sync-assets.mjs"

echo "> aapt2 compile"
"$BT/aapt2.exe" compile --dir app/src/main/res -o build/res.zip

echo "> aapt2 link"
"$BT/aapt2.exe" link -o build/base.apk \
  -I "$AJ" \
  --manifest app/src/main/AndroidManifest.xml \
  -A app/src/main/assets \
  --java build/gen \
  --auto-add-overlay \
  build/res.zip

echo "> javac"
find app/src/main/java build/gen -name '*.java' > build/sources.txt
javac -nowarn -source 11 -target 11 -classpath "$AJ" -d build/classes @build/sources.txt
[ -f build/classes/ai/reborn/frivclassic/MainActivity.class ]

echo "> d8"
"$BT/d8.bat" --lib "$AJ" --min-api 24 --output build/dex $(find build/classes -name '*.class')

echo "> package"
cp build/base.apk build/unsigned.apk
python - <<'PY'
import zipfile, shutil
shutil.copyfile('build/unsigned.apk', 'build/unsigned2.apk')
with zipfile.ZipFile('build/unsigned2.apk', 'a', zipfile.ZIP_DEFLATED) as z:
    z.write('build/dex/classes.dex', 'classes.dex')
shutil.move('build/unsigned2.apk', 'build/unsigned.apk')
PY

echo "> zipalign"
"$BT/zipalign.exe" -f 4 build/unsigned.apk build/aligned.apk

mkdir -p android-keys
if [ ! -f android-keys/debug.keystore ]; then
  keytool -genkeypair -v -keystore android-keys/debug.keystore -storepass android -alias androiddebugkey \
    -keypass android -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=Friv Classic Reborn, OU=Preservation, O=FCR, L=BR, S=BR, C=BR" >/dev/null 2>&1
fi

echo "> sign"
mkdir -p "$OUT"
KS="$(cygpath -w "$HERE/android-keys/debug.keystore")"
IN="$(cygpath -w "$HERE/build/aligned.apk")"
OUTF="$(cygpath -w "$OUT/$APK_NAME")"
"$BT/apksigner.bat" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android --out "$OUTF" "$IN"

"$BT/apksigner.bat" verify --print-certs "$OUTF" | head -3
ls -lh "$OUT/$APK_NAME"
