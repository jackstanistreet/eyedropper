#!/bin/bash
# Builds Eyedropper.app. Usage: ./build.sh [output folder]   (default: ~/Applications)
set -e
cd "$(dirname "$0")"
OUT="${1:-$HOME/Applications}"
A="$OUT/Eyedropper.app"
rm -rf "$A"
mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources"
cp eyedropper.js "$A/Contents/Resources/"

# App icon from icon.png
if [ -f icon.png ]; then
  T="$(mktemp -d)/Eyedropper.iconset"; mkdir "$T"
  for s in 16 32 128 256 512; do
    sips -z $s $s icon.png --out "$T/icon_${s}x${s}.png" >/dev/null
    sips -z $((s*2)) $((s*2)) icon.png --out "$T/icon_${s}x${s}@2x.png" >/dev/null
  done
  iconutil -c icns "$T" -o "$A/Contents/Resources/Eyedropper.icns"
  rm -rf "$(dirname "$T")"
fi

cat > "$A/Contents/MacOS/Eyedropper" <<'S'
#!/bin/bash
# macOS hides the menu bar icon if osascript runs as this bundle, so start it detached.
JS="$(cd "$(dirname "$0")/../Resources" && pwd)/eyedropper.js"
pgrep -qf "osascript -l JavaScript $JS" && exit 0   # already running
env -u __CFBundleIdentifier -u XPC_SERVICE_NAME nohup /usr/bin/osascript -l JavaScript "$JS" >/dev/null 2>&1 &
disown
S
chmod +x "$A/Contents/MacOS/Eyedropper"
cat > "$A/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Eyedropper</string>
<key>CFBundleDisplayName</key><string>Eyedropper</string>
<key>CFBundleIdentifier</key><string>local.eyedropper</string>
<key>CFBundleExecutable</key><string>Eyedropper</string>
<key>CFBundleIconFile</key><string>Eyedropper</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string>
<key>LSMinimumSystemVersion</key><string>11.0</string>
<key>LSUIElement</key><true/>
</dict></plist>
P
codesign --force --sign - "$A" 2>/dev/null || true   # ad-hoc signature
echo "Built $A"
