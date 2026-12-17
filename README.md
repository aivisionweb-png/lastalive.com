# LAST ALIVE — The Last City (Open World Edition)

LAST ALIVE is now an open-world city driving prototype built on the repository's existing Three.js foundation.

## Current playable systems
- Procedural-feeling city grid with avenues, varied buildings, parks, street furniture and a central landmark.
- Third-person arcade vehicle handling with acceleration, reverse, steering, braking, handbrake drift input and boost.
- Walk mode with enter/exit vehicle interaction.
- Checkpoint circuit with cash rewards.
- Desktop keyboard/mouse controls and touch controls.
- Responsive speed, gear, cash, mission and heat HUD.

## Controls
- W / S: accelerate / reverse
- A / D: steer
- Shift: boost
- Space: handbrake
- E: enter / exit vehicle (exit only at low speed)
- C: change camera distance
- Hold right mouse button and move: orbit camera
- Mobile: on-screen steering, pedals, boost and enter/exit.

## Run locally
Serve this folder over HTTP (ES modules require HTTP); for example, use VS Code Live Server or `npx serve .`.

Three.js r159 is loaded from jsDelivr in `index.html`. No build step is required.

## Notes
This is the first playable open-world conversion milestone. Police AI, traffic simulation, mission variety, persistent garage/vehicle ownership, and production-grade physics remain future work. The legacy battle-royale modules are retained in the repository for history and rollback, but are no longer imported by the game entry point.
