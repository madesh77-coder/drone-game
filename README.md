# G0268 — Delivery Drone

An interactive HTML5 Canvas flight-path and hazard-avoidance game set in Neo City. Pilot a delivery drone across 5 sectors (30 progressive phases), read obstacle telemetry, choose safe altitudes and routes, collect energy cells, and unlock achievements.

## Features

- **5 Sectors / 30 Phases:** Progressive campaign from *First Flight* to *Final Delivery* with scaling speed and hazard complexity.
- **Smooth Drone Physics & Camera:** Velocity-damped drone movement, banking animations, spinning rotors, navigation strobes, and dynamic camera tracking with impact shake.
- **Energy, Health & Collectibles:** Manage drone energy, collect floating data-cells for bonus points, and recover battery life on 3x safe streaks.
- **Audio & Background Music:** Synthesized Web Audio API sound effects and ambient background music with volume and mute controls.
- **Main Menu & Persistent Settings:** Play, Instructions, Settings (SFX/Music volume, Reduced Motion), and Credits modals.
- **Local Progress & Achievements:** Automatic `localStorage` saving for unlocked phases, best scores, collectibles, and achievement toasts.
- **Responsive & Accessible:** Adaptive layout for desktop and mobile, keyboard navigation, `:focus-visible` indicators, and reduced-motion support.

## Controls

| Action | Keyboard | Mouse / Touch |
| :--- | :--- | :--- |
| **Altitude: High** | `↑`, `W`, `2`, `H` | Click/tap upper half or swipe up |
| **Altitude: Low** | `↓`, `S`, `1`, `L` | Click/tap lower half or swipe down |
| **Route: Left** | `←`, `A` | Click/tap left half or swipe left |
| **Route: Right** | `→`, `D` | Click/tap right half or swipe right |
| **Fly Checkpoint** | `Enter` or `Space` | Double-click canvas or click **FLY CHECKPOINT** |
| **Pause / Resume** | `Escape` | Click Pause (`Ⅱ`) button |
| **Restart Phase** | `R` | Click **↻ RESTART** |
| **Mute / Unmute** | `M` | Click Sound (`♫`) button |

## Installation & How to Run

1. Clone the repository:
   ```bash
   git clone https://github.com/madesh77-coder/drone-game.git
   cd drone-game
   ```
2. Open `index.html` directly in any modern web browser, or serve the folder with any static HTTP server (e.g., `npx serve .` or `python -m http.server`).

## Gameplay Instructions

1. Select an unlocked Level (`L01`–`L05`) and Phase (`01`–`30`) from the Flight Manifest.
2. Inspect the checkpoint's obstacle hint and choose a safe **Altitude** (`LOW` or `HIGH`) and **Flight Route** (`LEFT` or `RIGHT`).
3. Press **FLY CHECKPOINT** to navigate through the hazard and collect the floating energy cell.
4. Clear all checkpoints in the phase before running out of Battery Lives to unlock the next phase.

## Project Structure

```text
├── index.html          # Main application shell, HUD, and modals
├── styles.css          # Responsive styling, themes, and animations
├── README.md           # Project documentation
└── js/
    ├── phases.js       # Level definitions, obstacle patterns, and phase generator
    ├── state.js        # Shared game state, DOM registry, and localStorage persistence
    ├── audio.js        # Web Audio API sound effects and ambient background music
    ├── settings.js     # Persistent user settings and reduced-motion support
    ├── missions.js     # Mission objectives and completion evaluation
    ├── progression.js  # Level unlock tracking and difficulty scaling
    ├── achievements.js # Achievement definitions and toast notifications
    ├── menu.js         # Main menu navigation and modal controller
    └── game.js         # Core game loop, canvas renderer, physics, and input handlers
```
