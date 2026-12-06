# LAST ALIVE — Agent Instructions

## Mission
Maintain and improve the existing LAST ALIVE browser battle-royale game. This is an established project, not a greenfield rebuild.

## Non-negotiable rules
- Inspect the current implementation before editing. Trace the relevant UI, game-loop, networking, and backend paths first.
- Preserve working gameplay, the dark tactical visual direction, existing HUD/menu, FPP/TPP behavior, mobile controls, weapons, bots, loot, minimap, safe zone, and match lifecycle unless the task explicitly changes them.
- Never replace the project with a starter template or rewrite unrelated systems to solve a local issue.
- Make the smallest coherent change. Keep existing public DOM IDs, CSS hooks, event names, payload shapes, and module boundaries compatible unless migration is intentional and documented.
- Do not claim a feature works until its implementation and relevant tests/checks have been inspected.
- Do not add copyrighted game assets or copy another game's proprietary branding, maps, characters, sounds, or UI.
- Never commit secrets, tokens, private keys, or production credentials. Validate and constrain all client-supplied data at the server boundary.

## Project map (from the repository README)
- `index.html`: game shell, lobby, HUD, result screen, and mobile controls.
- `style.css`: responsive visual system.
- `js/config.js`: game constants and weapon definitions.
- `js/input.js`: keyboard, mouse, and touch input.
- `js/map.js`: world generation and collision volumes.
- `js/player.js`: player controller, movement, health, and armor.
- `js/weapons.js`: weapons, ammo, reload, hits, and tracers.
- `js/bots.js`: bot behavior.
- `js/loot.js`: pickups.
- `js/zone.js`: safe-zone phases.
- `js/minimap.js`: minimap.
- `js/audio.js`: audio.
- `js/ui.js`: HUD and result UI.
- `js/network.js`: multiplayer client.
- `js/match.js`: match lifecycle.
- `js/debug.js`: debug hooks.
- `js/main.js`: composition and game loop.
- `backend/`: Socket.IO multiplayer server foundation.

Treat this map as a navigation hint; verify actual paths and imports in the current branch before relying on it.

## Required workflow
1. **Understand:** inspect the target files, callers, imports, related styles, network events, and current Git diff.
2. **Plan:** state the user-visible outcome, affected systems, compatibility risks, and a short ordered implementation plan.
3. **Implement:** make focused changes; avoid unrelated formatting or dependency churn.
4. **Verify:** run available syntax/build/tests. If no test scripts exist, use the strongest checks available and clearly state what was not run.
5. **Review:** inspect the final diff for regressions, security issues, mobile behavior, and accidental scope expansion.
6. **Report:** summarize files changed, behavior changed, checks run, known limitations, and deployment implications.

## Multiplayer and security
- Treat every client event and payload as untrusted.
- The current backend foundation accepts client-reported position, HP, armor, and yaw/pitch; do not extend this trust model for competitive gameplay. Flag it for server-authoritative movement, combat, damage, cooldowns, inventory, and match state.
- Validate room membership, host permissions, player life state, numeric ranges, event rate, and payload shape on the server.
- Avoid broadcasting private or unnecessary player data.
- Handle disconnects, reconnects, stale state, room cleanup, and host migration deliberately.

## Gameplay quality gates
- Desktop: keyboard/mouse movement, aim, fire, reload, weapon switching, collisions, bot combat, pickups, safe-zone damage, match win/loss.
- Mobile: touch look, movement joystick, fire/action buttons, responsive HUD, no accidental page zoom/scroll.
- Multiplayer: room create/join, host start, player state replication, leave/disconnect, and server validation.
- UI: loading, lobby, HUD, kill feed, result screen, and return-to-lobby flow remain functional.

## Completion criteria
A task is complete only when the changed path has been reviewed, relevant checks have been run (or limitations stated), and no unrelated working system has been removed.
