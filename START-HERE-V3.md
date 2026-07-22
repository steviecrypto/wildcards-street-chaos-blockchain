# Wildcards: Street Chaos — Complete Newest V3

This folder is a complete snapshot of the game. It includes the original
project, the seven-stage V2 expansion, all new bosses and movement updates, and
the expanded 24-frame Bully mini-boss from V3.

## Windows: easiest method

1. Install the current Node.js LTS release from <https://nodejs.org/> if it is
   not already installed.
2. Extract the entire ZIP. Do not run the launcher from inside the ZIP preview.
3. Open the extracted `WildcardsStreetChaos` folder.
4. Double-click `RUN-WILDCARDS-V3-WINDOWS.bat`.
5. On the first launch, allow it time to download the required packages.
6. The newest game should open automatically in your browser.

Keep the server window open while playing. Close that window to stop the game
server.

## Windows: terminal method

Open PowerShell inside the extracted `WildcardsStreetChaos` folder and run:

```powershell
npm install
npx vite --config vite-toronto-v3.config.js
```

Then open:

<http://localhost:5174/index-toronto-v3.html>

## macOS or Linux

Open a terminal inside the extracted folder and run:

```bash
chmod +x RUN-WILDCARDS-V3-MAC-LINUX.sh
./RUN-WILDCARDS-V3-MAC-LINUX.sh
```

Then open:

<http://localhost:5174/index-toronto-v3.html>

## Controls

### Keyboard

- WASD or arrow keys: move
- J: punch
- K: jump
- L: kick
- I: super move
- F2: combat boxes and state debugging

### Standard gamepad

- Left stick or D-pad: move
- A: punch
- B: jump
- X: kick
- Y: super move

## Jump directly to a stage

Add `?stage=1` through `?stage=7` to the address. For example, the school and
new Bully mini-boss can be tested at:

<http://localhost:5174/index-toronto-v3.html?stage=1>

## Which version should I launch?

Use `index-toronto-v3.html`. It is the newest version and contains the V2
campaign, movement, bosses, shadows, enemy separation, controller support, HUD,
combat feedback, and the expanded Bully V3.

The original entry point and V2 entry point remain in the folder for comparison
and have not been overwritten.

## Troubleshooting

- If Windows says `node` or `npm` is not recognized, install Node.js LTS and
  restart the computer or reopen the terminal.
- If the browser does not open automatically, manually visit
  <http://localhost:5174/index-toronto-v3.html>.
- If port 5174 is already in use, close the older Wildcards server window and
  launch the batch file again.
- Internet access is needed only for the first `npm install`. After the packages
  are installed, the local game can run without GitHub.
