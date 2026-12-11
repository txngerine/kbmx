# KBMX

**Keyboard and mouse support for Xbox Cloud Gaming.**

KBMX is a desktop Electron app that opens Xbox Cloud Gaming and exposes keyboard and mouse input
to the game as a virtual Xbox controller through the standard browser Gamepad API.

## Features

- Virtual Xbox 360-style controller in supported games
- WASD movement and mouse-controlled right stick
- Rebindable keyboard, mouse button, and scroll-wheel bindings
- Adjustable mouse sensitivity, deadzone compensation, and invert-Y
- Quick keyboard-and-mouse on/off toggle
- Mouse pointer lock with **Esc** to release
- Physical controllers remain usable alongside the virtual controller

## Requirements

- Node.js and npm
- An Xbox Cloud Gaming-supported account and an active internet connection
- Windows, macOS, or Linux

## Getting started

```bash
npm install
npm start
```

1. Sign in with your Microsoft account.
2. Start a game on [Xbox Cloud Gaming](https://www.xbox.com/play).
3. Click the game video to capture the mouse.
4. Press **Esc** to release the mouse.

## Default controls

| Input | Controller action |
| --- | --- |
| `W` `A` `S` `D` | Left stick |
| Mouse movement | Right stick |
| Left / right click | `RT` / `LT` |
| Middle click / `Shift` | `R3` / `L3` |
| `Space` / `C` / `R` / `F` | `A` / `B` / `X` / `Y` |
| `Q` / `E` | `LB` / `RB` |
| Arrow keys | D-pad |
| `Tab` / `Enter` / `G` | View / Menu / Xbox |
| `F8` | Toggle keyboard and mouse |

Open **KBMX > Controls & Settings...** or press **Cmd/Ctrl+,** to change bindings and mouse settings.
Settings are saved on the current system profile.

## Building

Create platform installers with Electron Builder:

```bash
npm run dist
```

Current package targets:

| Platform | Output |
| --- | --- |
| macOS | Electron Builder macOS package |
| Windows | NSIS installer |
| Linux | AppImage and `.deb` |

## Linux notes

- Linux support detects X11 or Wayland automatically.
- For an Electron SUID sandbox configuration error on Linux:

  ```bash
  npm run start:nosandbox
  ```

  If needed, the one-time sandbox permission fix is:

  ```bash
  sudo chown root node_modules/electron/dist/chrome-sandbox
  sudo chmod 4755 node_modules/electron/dist/chrome-sandbox
  ```

- AppImage users can launch with `--no-sandbox`:

  ```bash
  ./KBMX-*.AppImage --no-sandbox
  ```

- Build Linux packages on a Linux machine for the best results:

  ```bash
  npm run dist
  ```

## How it works

The app loads `https://www.xbox.com/play` in an Electron `BrowserWindow`. A preload script injects
the keyboard-and-mouse controller into the page, where it overrides `Navigator.prototype.getGamepads`
and supplies a virtual gamepad snapshot. Mouse movement is accumulated while pointer lock is active
and mapped to the right stick.

## Project structure

```text
src/
├── main.js           Electron window, menus, and settings storage
├── preload.js        Loads KBMX into the Xbox Cloud Gaming page
├── inject.js         Virtual Gamepad API and input handling
├── defaults.js       Default key bindings and sensitivity values
├── settings.html     Controls and settings window
└── settings.js       Settings UI and binding configuration
```

## Compatibility

KBMX works best with games that do not already expose native mouse and keyboard controls through
Xbox Cloud Gaming. Games that expect an analog stick receive a virtual stick, so mouse aiming will
not feel identical to native mouse aim. Rumble and haptic feedback are not available for the virtual
controller.

## License

No license has been added yet.
