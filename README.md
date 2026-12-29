<div align="center">

# 🫧 Bubbles

**A little sea buddy for your computer.**

It points at things, draws for you, and chats with you.

[![Version](https://img.shields.io/badge/version-1.3.0-0e7c9a)](https://github.com/oobi865/bubbles/releases/tag/v1.3.0)
[![Mac](https://img.shields.io/badge/macOS-supported-1d1a16)](https://github.com/oobi865/bubbles/releases/latest)
[![Windows](https://img.shields.io/badge/Windows-supported-1d1a16)](https://github.com/oobi865/bubbles/releases/latest)

### [⬇️ Download Bubbles 1.3.0](https://github.com/oobi865/bubbles/releases/latest)

## Quick install
- **Mac and Linux:** `curl -fsSL https://raw.githubusercontent.com/oobi865/bubbles/main/install.sh | sh`
- **Windows (PowerShell):** `irm https://raw.githubusercontent.com/oobi865/bubbles/main/install.ps1 | iex`
- **npm (Bubbles Code only):** `npm i -g github:oobi865/bubbles`

On Mac, the curl install avoids the "Bubbles can't be opened" warning.

## Mac says "Bubbles can't be opened"?
Bubbles isn't signed by Apple yet. Do one of these:
1. In Finder, right-click Bubbles in Applications, choose **Open**, then click **Open** again.
2. Or open System Settings > Privacy & Security, scroll down, and click **Open Anyway**.
3. Or run `xattr -cr /Applications/Bubbles.app` in Terminal.

## Bubbles Code
Bubbles Code is an AI coding helper for your terminal. Set `ANTHROPIC_API_KEY`, then run `bubbles-code`. Commands: /add, /files, /write, /run, /clear, /help, /exit.

</div>

---

## ✨ What Bubbles can do

| | |
|---|---|
| 👉 **Points the way** | Ask "where is music?" and Bubbles circles it. |
| ❤️ **Draws for you** | Say "draw a heart" and watch it appear. |
| 🗣️ **Talks back** | Use the 🎤 button to speak. Bubbles reads its answers out loud. |
| ⌨️ **One shortcut** | Press **Control + Option + B** (Mac) or **Ctrl + Alt + B** (Windows) to bring it up. |

---

## 📥 How to download and install

All installers are on the **[Releases page](https://github.com/oobi865/bubbles/releases/latest)**.

### 🍎 On a Mac

1. Go to the **[latest release](https://github.com/oobi865/bubbles/releases/latest)**.
2. Under **Assets**, download **`Bubbles-1.3.0-mac.dmg`** (or **`Bubbles-1.3.0-mac.zip`** for the standalone `Bubbles.app`).
3. Open your **Downloads** folder and double-click **`Bubbles-1.3.0-mac.dmg`**.
4. A window opens. **Drag the Bubbles icon onto the Applications folder.**
5. Close the window, then eject the "Bubbles" disk in Finder's sidebar.
6. Open your **Applications** folder.
7. **Right-click Bubbles and choose Open** (the first time only).
8. If you see *"Bubbles can't be opened because Apple cannot check it"*, click **Open** anyway.
   - Still blocked? Go to **System Settings → Privacy & Security**, scroll down, and click **Open Anyway** next to Bubbles.
9. Done! 🎉 From now on, open Bubbles like any other app.

> This version is built for Macs with Apple silicon (M1, M2, M3, M4 and newer).

If you downloaded the ZIP instead, double-click it to extract `Bubbles.app`, then move the app to your Applications folder.

### 🪟 On Windows

1. Go to the **[latest release](https://github.com/oobi865/bubbles/releases/latest)**.
2. Under **Assets**, click **`Bubbles-1.3.0-Setup.exe`** to download it.
3. If your browser warns about the file, choose **Keep**.
4. Open your **Downloads** folder and double-click **`Bubbles-1.3.0-Setup.exe`**.
5. If you see **"Windows protected your PC"**, click **More info**, then **Run anyway**.
6. Follow the installer: pick where to install, then click **Install**.
7. Click **Finish**. Bubbles opens.
8. Done! 🎉 Find Bubbles in your **Start menu** or on your desktop.

---

## 🐟 Bubbles' Bowl

A little fishbowl lives at the top of your screen, like a notch.

1. Hover over the black pill at the top of your screen and click it.
2. Pick a fish breed: Goldfish, Betta, Guppy, Clownfish, Angelfish, Neon tetra, Koi, Molly, Pufferfish, Discus, Oscar or Platy.
3. Type a name for your fish.
4. Click **+ Add fish** for more friends (up to 6). Click a fish to select it.
5. Click **🍤 Feed** and watch them swim to the food.

Your fish and their names are saved on your computer.

---

## 🐠 How to use Bubbles

1. Click the blue bubble icon in the corner, or press the shortcut.
2. Type or speak to Bubbles. Try these:

| Say this | What happens |
|---|---|
| `where is mail?` | Bubbles circles the Mail card |
| `draw a heart` | A heart appears on screen |
| `what time is it` | Bubbles tells you the time |
| `tell me a joke` | A sea joke 🐟 |
| `clear` | Cleans up the drawings |
| `timer 5 min` | Bubbles tells you when time's up |
| `what's on my screen?` | Bubbles looks and explains (needs `ANTHROPIC_API_KEY`) |

---

## 💌 Say hi

- [Join the waitlist](https://tally.so/r/6DRN4A)
- [Send feedback](https://tally.so/r/laLrgo)
- Student? [Bubbles is free for students](https://tally.so/r/vX4Ypg)

---

## 🗑️ How to uninstall

- **Mac:** Drag **Bubbles** from Applications to the Trash.
- **Windows:** Open **Settings → Apps**, find **Bubbles**, and click **Uninstall**.

---

## ❓ Help

**Why does my computer warn me?**
Bubbles isn't signed with a paid Apple or Microsoft certificate yet, so your computer can't verify it. The steps above show how to open it safely.

**The shortcut doesn't work.**
Another app may be using the same keys. Click the bubble icon instead.

**The 🎤 button doesn't work.**
Allow microphone access when asked, or just type.

---

## 🛠️ For developers

You need [Node.js](https://nodejs.org) 20 or newer.

1. Download the code: `git clone https://github.com/oobi865/bubbles.git`
2. Go into the folder: `cd bubbles`
3. Install: `npm install`
4. Run it: `npm start`
5. Build installers: `npm run dist` (files appear in `dist/`)

Every push to `main` builds the Mac DMG and standalone `.app` ZIP plus the Windows installer on GitHub and publishes them to Releases.

---

<div align="center">

Made with 🫧 by **oobi865** · Version 1.3.0

</div>
