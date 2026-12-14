#!/usr/bin/env bash
# Monta um AppImage do Friv Classic Reborn sem appimagetool.
# Roda no Linux nativamente ou no Windows via MSYS2 (mksquashfs).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORTABLE="$ROOT/dist/linux-portable/Friv Classic Reborn"
APPDIR="$ROOT/dist/appimage/FrivClassicReborn.AppDir"
RUNTIME="${FCR_RUNTIME:-$HOME/.capy/work/friv/appimage-runtime}"
OUT="$ROOT/dist/FrivClassicReborn-1.0.0-x86_64.AppImage"
MKSQUASHFS="${MKSQUASHFS:-mksquashfs}"

[ -d "$PORTABLE" ] || { echo "rode antes: node tools/build-linux-portable.mjs (ou o script equivalente)"; exit 1; }
[ -f "$RUNTIME" ] || { echo "runtime do AppImage ausente em $RUNTIME"; exit 1; }

echo "> preparando AppDir"
rm -rf "$ROOT/dist/appimage"
mkdir -p "$APPDIR"
cp -a "$PORTABLE/." "$APPDIR/"

chmod 755 "$APPDIR/friv-classic-reborn" "$APPDIR/chrome_crashpad_handler" 2>/dev/null || true
chmod 4755 "$APPDIR/chrome-sandbox" 2>/dev/null || true
for lib in "$APPDIR"/*.so "$APPDIR"/*.so.1; do [ -e "$lib" ] && chmod 755 "$lib"; done

cp "$ROOT/assets/icon.png" "$APPDIR/friv-classic-reborn.png"
cp "$ROOT/assets/icon.png" "$APPDIR/.DirIcon"

cat > "$APPDIR/friv-classic-reborn.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Application
Name=Friv Classic Reborn
GenericName=Jogos clássicos
Comment=341 clássicos do Friv com Flash via Ruffle
Exec=friv-classic-reborn --no-sandbox %U
Icon=friv-classic-reborn
Terminal=false
Categories=Game;ArcadeGame;
Keywords=friv;flash;jogos;games;
StartupWMClass=Friv Classic Reborn
DESKTOP

cat > "$APPDIR/AppRun" <<'APPRUN'
#!/bin/sh
HERE="$(dirname "$(readlink -f "$0")")"
export APPDIR="$HERE"
exec "$HERE/friv-classic-reborn" --no-sandbox "$@"
APPRUN
chmod 755 "$APPDIR/AppRun"
chmod 644 "$APPDIR/friv-classic-reborn.png" "$APPDIR/.DirIcon" 2>/dev/null || true

echo "> permissões (pseudo-file)"
PF="$ROOT/dist/appimage/pseudo.txt"
{
  echo "friv-classic-reborn m 755 0 0"
  echo "chrome-sandbox m 4755 0 0"
  echo "chrome_crashpad_handler m 755 0 0"
  echo "AppRun m 755 0 0"
  for lib in "$APPDIR"/*.so "$APPDIR"/*.so.1; do
    [ -e "$lib" ] && echo "$(basename "$lib") m 755 0 0"
  done
} > "$PF"

echo "> gerando squashfs"
rm -f "$ROOT/dist/appimage/payload.squashfs"
"$MKSQUASHFS" "$APPDIR" "$ROOT/dist/appimage/payload.squashfs"   -root-owned -noappend -comp zstd -no-progress -all-root -pf "$PF" >/dev/null

echo "> concatenando runtime + payload"
cat "$RUNTIME" "$ROOT/dist/appimage/payload.squashfs" > "$OUT"
chmod 755 "$OUT"

echo "> pronto: $OUT ($(du -h "$OUT" | cut -f1))"
