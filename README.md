# Clock Extension

A lightweight Chrome extension (Manifest V3) that displays a floating clock and countdown timer on web pages, with position and visibility saved in `chrome.storage.local`.

## Features

- Floating clock and timer widget injected into web pages
- Drag-and-drop positioning with coordinates saved in storage
- Toggle visibility (`Numpad9`), reset position (`Numpad8`), and undo last move (`Ctrl + Z`)
- Optional alarm sound (`alarm.mp3`) and pausing `<video>` elements when the timer finishes

## Installation (Unpacked)

1. Open `chrome://extensions/` in Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select the project folder.
