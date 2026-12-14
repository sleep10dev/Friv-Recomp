#!/usr/bin/env python3
"""Monta o .deb do Friv Classic Reborn sem dpkg-deb (funciona em Windows/Linux).

Uso: python tools/build-linux-deb.py
Lê dist/linux-portable/Friv Classic Reborn e grava dist/friv-classic-reborn_1.0.0_amd64.deb
"""
import io
import os
import tarfile
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "dist", "linux-portable", "Friv Classic Reborn")
OUT = os.path.join(ROOT, "dist", "friv-classic-reborn_1.0.0_amd64.deb")
ICON = os.path.join(ROOT, "assets", "icon.png")
VERSION = "1.0.0"

if not os.path.isdir(SRC):
    raise SystemExit("monte antes o portátil Linux (dist/linux-portable/...)")


def size_of(directory):
    total = 0
    for base, _dirs, files in os.walk(directory):
        for f in files:
            total += os.path.getsize(os.path.join(base, f))
    return total


def add_file(tar, name, data, mode=0o644):
    info = tarfile.TarInfo(name)
    info.size = len(data)
    info.mode = mode
    info.mtime = int(time.time())
    info.uid = info.gid = 0
    info.uname = info.gname = "root"
    tar.addfile(info, io.BytesIO(data))


def add_tree(tar, src, prefix, modes=None):
    modes = modes or {}
    for base, dirs, files in os.walk(src):
        dirs.sort()
        rel = os.path.relpath(base, src)
        target = prefix if rel == "." else f"{prefix}/{rel.replace(os.sep, '/')}"
        if rel != ".":
            info = tarfile.TarInfo(target)
            info.type = tarfile.DIRTYPE
            info.mode = 0o755
            info.mtime = int(time.time())
            info.uid = info.gid = 0
            info.uname = info.gname = "root"
            tar.addfile(info)
        for f in sorted(files):
            full = os.path.join(base, f)
            arc = f"{target}/{f}"
            mode = modes.get(f, 0o644)
            with open(full, "rb") as fh:
                data = fh.read()
            info = tarfile.TarInfo(arc)
            info.size = len(data)
            info.mode = mode
            info.mtime = int(time.time())
            info.uid = info.gid = 0
            info.uname = info.gname = "root"
            tar.addfile(info, io.BytesIO(data))


def gz(tar_bytes):
    import gzip
    return gzip.compress(tar_bytes, 9, mtime=0)


# ---------- control ----------
depends = "libgtk-3-0, libnotify4, libnss3, libxss1, libxtst6, xdg-utils, libatspi2.0-0, libuuid1, libsecret-1-0"
control = f"""Package: friv-classic-reborn
Version: {VERSION}
Section: games
Priority: optional
Architecture: amd64
Maintainer: sleep10dev <350853612+sleep10dev@users.noreply.github.com>
Installed-Size: {max(1, size_of(SRC) // 1024)}
Depends: {depends}
Recommends: libasound2t64 | libasound2
Homepage: https://github.com/sleep10dev/Friv-Recomp
Description: Friv Classic Reborn
 Os classicos do Friv de volta em um launcher offline: 341 jogos
 (Flash via Ruffle e HTML5), busca, favoritos e historico.
 Funciona sem plugin Flash e sem Node.js instalado.
""".encode("utf-8")

postinst = """#!/bin/sh
set -e
if [ -f /opt/friv-classic-reborn/chrome-sandbox ]; then
  chown root:root /opt/friv-classic-reborn/chrome-sandbox || true
  chmod 4755 /opt/friv-classic-reborn/chrome-sandbox || true
fi
if command -v update-desktop-database >/dev/null 2>&1; then
  update-desktop-database -q /usr/share/applications || true
fi
if command -v gtk-update-icon-cache >/dev/null 2>&1; then
  gtk-update-icon-cache -q /usr/share/icons/hicolor >/dev/null 2>&1 || true
fi
exit 0
""".encode("utf-8")

control_tar = io.BytesIO()
with tarfile.open(fileobj=control_tar, mode="w") as t:
    add_file(t, "./control", control)
    add_file(t, "./postinst", postinst, 0o755)

# ---------- data ----------
desktop = """[Desktop Entry]
Type=Application
Name=Friv Classic Reborn
GenericName=Jogos classicos
Comment=341 classicos do Friv com Flash via Ruffle
Exec=/opt/friv-classic-reborn/friv-classic-reborn --no-sandbox %U
Icon=friv-classic-reborn
Terminal=false
Categories=Game;ArcadeGame;
Keywords=friv;flash;jogos;games;
StartupWMClass=Friv Classic Reborn
""".encode("utf-8")

launcher = """#!/bin/sh
exec /opt/friv-classic-reborn/friv-classic-reborn --no-sandbox "$@"
""".encode("utf-8")

data_tar = io.BytesIO()
modes = {
    "friv-classic-reborn": 0o755,
    "chrome-sandbox": 0o4755,
    "chrome_crashpad_handler": 0o755,
    "libEGL.so": 0o755,
    "libGLESv2.so": 0o755,
    "libffmpeg.so": 0o755,
    "libvk_swiftshader.so": 0o755,
    "libvulkan.so.1": 0o755,
}
with tarfile.open(fileobj=data_tar, mode="w") as t:
    add_tree(t, SRC, "./opt/friv-classic-reborn", modes)
    add_file(t, "./usr/share/applications/friv-classic-reborn.desktop", desktop)
    add_file(t, "./usr/bin/friv-classic-reborn", launcher, 0o755)
    with open(ICON, "rb") as fh:
        add_file(t, "./usr/share/icons/hicolor/512x512/apps/friv-classic-reborn.png", fh.read())

control_gz = gz(control_tar.getvalue())
data_gz = gz(data_tar.getvalue())


def ar_member(name, data):
    header = "{:<16}{:<12}{:<6}{:<6}{:<8}{:<10}`\n".format(
        name, str(int(time.time())), "0", "0", "100644", str(len(data)))
    pad = b"\n" if len(data) % 2 else b""
    return header.encode("ascii") + data + pad


with open(OUT, "wb") as fh:
    fh.write(b"!<arch>\n")
    fh.write(ar_member("debian-binary", b"2.0\n"))
    fh.write(ar_member("control.tar.gz", control_gz))
    fh.write(ar_member("data.tar.gz", data_gz))

print("deb:", OUT)
print("tamanho:", round(os.path.getsize(OUT) / 1e6, 1), "MB")
print("installed-size KB:", max(1, size_of(SRC) // 1024))
