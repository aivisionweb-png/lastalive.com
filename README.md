# LAST ALIVE — The Last City (Racing Upgrade)

Open-world arcade driving prototype built with Three.js.

## Current systems
- Expanded city with downtown grid, industrial container yard, airport terminal/runway and perimeter highway roads.
- Three selectable race routes: Downtown Sprint, Industrial Run and Airport Highway.
- Race countdown, checkpoints, lap counter, timer, rewards and local leaderboard.
- Three AI rival drivers plus moving traffic vehicles and walking pedestrian NPCs.
- Synthesized engine rev, tire skid, horn, countdown, checkpoint and crash sound effects using Web Audio.
- Improved car body detailing, lighting, shadows and mobile performance settings.
- Desktop keyboard/mouse controls and touch steering/pedals/horn/camera controls.

## Controls
- W / S: accelerate / reverse
- A / D: steer
- Shift: boost
- Space: handbrake
- E: enter / exit vehicle (exit only at low speed)
- C: camera distance
- H: horn
- Hold right mouse and move: orbit camera
- Mobile: on-screen steering, GO, REV, DRIFT, N2O, HORN and enter/exit.

## Run locally
Serve this folder over HTTP (ES modules require HTTP), e.g. VS Code Live Server or `npx serve .`.
Three.js r159 is loaded from jsDelivr. No build step is required.

## Scope / limitations
- Rival drivers and traffic are local AI, not real online multiplayer players.
- The three race routes use the expanded shared city world; separate standalone map scenes are a future milestone.
- Audio is synthesized in-browser; no external music or recorded engine asset pack is bundled.
- Police pursuit AI, persistent accounts/garage, vehicle selection and network multiplayer are not implemented yet.
- This is a prototype; browser/device QA is required before calling it production-ready.
