#!/bin/bash
# Makes Eyedropper.dmg to share: drag the app onto Applications to install.
set -e
cd "$(dirname "$0")"
STAGE="$(mktemp -d)"
bash build.sh "$STAGE"
ln -s /Applications "$STAGE/Applications"
rm -f Eyedropper.dmg
hdiutil create -volname Eyedropper -srcfolder "$STAGE" -ov -format UDZO Eyedropper.dmg >/dev/null
rm -rf "$STAGE"
echo "Made $(pwd)/Eyedropper.dmg"
