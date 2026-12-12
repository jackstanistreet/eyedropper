# Eyedropper

A tiny menu bar colour picker for macOS. Press a shortcut, click anywhere on screen, and the colour's hex code (e.g. `#3B82F6`) is copied to your clipboard, ready to paste into Figma, CSS or HTML.

- Lives in the menu bar, with no Dock icon
- Uses macOS's own colour magnifier, so it works across multiple displays
- Copies sRGB hex codes, the same format Figma and browsers use
- No dependencies and nothing to install: about 3 KB of JavaScript run by macOS's built-in `osascript`

## Use

| Action | How |
| --- | --- |
| Pick a colour | **Control + Option + C**, or click the menu bar icon |
| Copy it | Click anywhere on screen. The hex code is copied and appears beside the icon for 2 seconds |
| Cancel | Esc |
| Menu / Quit | Right-click the icon |

## Install

**Easiest:** download [Eyedropper.dmg](https://github.com/jackstanistreet/eyedropper/releases/latest/download/Eyedropper.dmg) and follow "Install from the DMG" below.

**From source:**

1. Download this repository (green **Code** button → **Download ZIP**) and unzip it.
2. Open Terminal in that folder and run:

   ```bash
   bash build.sh
   ```

   This builds `Eyedropper.app` into `~/Applications`.
3. Open it:

   ```bash
   open ~/Applications/Eyedropper.app
   ```

   You can also find it in Spotlight by searching for **Eyedropper**.

### Install from the DMG

1. Open `Eyedropper.dmg` and drag **Eyedropper** onto **Applications**.
2. Open Eyedropper from Applications. macOS will say it "can't be opened" or "can't verify" it, because the app isn't signed with a paid Apple Developer ID. Click **Done**.
3. Go to **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to Eyedropper. Confirm with your password or Touch ID.

You only need to do this once.

## Make the DMG

```bash
bash make-dmg.sh
```

This creates `Eyedropper.dmg` (about 1.5 MB) in this folder. To share it, attach it to a GitHub release (**Releases → Draft a new release**) or send the file directly.

## Start at login (optional)

Run these two commands once:

```bash
cat > ~/Library/LaunchAgents/local.eyedropper.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>Label</key><string>local.eyedropper</string>
<key>ProgramArguments</key><array><string>/usr/bin/open</string><string>$HOME/Applications/Eyedropper.app</string></array>
<key>RunAtLoad</key><true/>
</dict></plist>
EOF
```

```bash
launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/local.eyedropper.plist
```

To stop it starting at login, turn it off in **System Settings → General → Login Items & Extensions** (it may be listed as "open"), or remove it:

```bash
launchctl bootout gui/$(id -u)/local.eyedropper; rm ~/Library/LaunchAgents/local.eyedropper.plist
```

## Change the shortcut

Edit the `KEY` and `MODS` line near the top of `eyedropper.js`. The comments there list the key codes and modifier values. Then run `bash build.sh` again, and quit and reopen the app.

## How it works

`eyedropper.js` is JavaScript for Automation (JXA), which macOS can run without any developer tools. It uses:

- `NSStatusItem` for the menu bar icon (the SF Symbol `eyedropper`)
- `NSColorSampler` for the magnifier
- Carbon's `RegisterEventHotKey` for the global shortcut, so no Accessibility permission is needed

`make-icon.js` draws `icon.png`, which `build.sh` turns into the app icon.

The app's launcher starts the script as a separate background process. If the script runs as the app itself, macOS hides its menu bar icon.

## Requirements

macOS 11 or later. Tested on macOS 27 on Apple silicon.
