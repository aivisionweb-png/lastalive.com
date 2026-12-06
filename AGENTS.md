# LAST ALIVE — Agent Instructions

## Mission
Maintain and improve the existing LAST ALIVE browser battle-royale game. This is an established project, not a greenfield rebuild.

## Non-negotiable rules
- Inspect the current implementation before editing. Trace relevant UI, game-loop, networking, and backend paths first.
- Preserve the dark tactical visual direction, existing HUD/menu, FPP/TPP, mobile controls, weapons, bots, loot, minimap, safe zone, and match lifecycle unless explicitly asked to change them.
- Never replace the project with a starter template or rewrite unrelated systems to solve a local issue.
- Make the smallest coherent change. Preserve DOM IDs, CSS hooks, event names, payload shapes, and module boundaries unless a migration is intentional and documented.
- Do not claim a feature works until its implementation and relevant checks have been inspected.
- Do not add copyrighted game assets or copy another game's proprietary branding, maps, characters, sounds, or UI.
- Never commit secrets, tokens, private keys, or production credentials. Treat every client event and payload as untrusted.

## Actual project map
The JavaScript modules currently live at the repository root (not under a `js/` directory):
- `index.html`: game shell, lobby, HUD, result screen, mobile controls; loads `boot.js`.
- `style.css`: responsive visual system.
- `boot.js`: loads Three.js, Socket.IO, then imports `main.js`.
- `config.js`: game constants, network URL, weapon definitions.
- `input.js`: keyboard, mouse, and touch input.
- `map.js`: world generation and collision volumes.
- `player.js`: player controller, movement, health, armor, FPP/TPP.
- `weapons.js`: weapon state, ammo, reload, bot hit detection, tracers.
- `bots.js`: bot spawning, AI, combat, and kill handling.
- `loot.js`: pickups.
- `zone.js`: safe-zone phases and damage.
- `minimap.js`: minimap renderer.
- `audio.js`: audio.
- `ui.js`: HUD, toast, kill feed, result UI.
- `network.js`: Socket.IO client.
- `multiplayer.js`: remote player avatars.
- `battleRoyale.js`: drop sequence and additional match mechanics.
- `match.js`: match state/results.
- `debug.js`: debug hooks.
- `main.js`: composition, lifecycle, and game loop.
- `backend/server.js`: Socket.IO server foundation.
- `backend/package.json`: backend runtime dependencies.

Always verify paths and imports against the current branch before editing; README descriptions may lag behind the actual tree.

## Required workflow
1. **Understand:** inspect target files, callers, imports, related styles, network events, and current Git diff.
2. **Plan:** state player-visible outcome, affected systems, compatibility risks, and a short ordered plan.
3. **Implement:** make focused changes; avoid unrelated formatting and dependency churn.
4. **Verify:** run available syntax/build/tests. If no root test/build scripts exist, use the strongest checks available and state what was not run.
5. **Review:** inspect the final diff for regressions, security, mobile behavior, and scope creep.
6. **Report:** summarize files changed, behavior changed, checks run, limitations, and deployment implications.

## Multiplayer and security
- Current multiplayer is a prototype, not competitive/server-authoritative multiplayer.
- The backend accepts client-reported position, HP, armor, and orientation. Do not extend this trust model.
- Competitive multiplayer requires server-authoritative movement, combat/hit validation, damage, cooldowns, inventory, zone, and match outcomes.
- Validate room membership, host permissions, player life state, numeric ranges, event rates, and payload shapes on the server.
- Handle room join codes, reconnects, disconnects, stale state, room cleanup, and host migration deliberately.
- Do not count the local socket as a remote survivor in HUD totals.

## Gameplay quality gates
- Desktop: keyboard/mouse movement, aim, fire, reload, weapon switching, collisions, bot combat, pickups, safe-zone damage, match win/loss.
- Mobile: touch look, joystick, fire/action buttons, responsive HUD, pointer cancellation, no accidental page zoom/scroll.
- Multiplayer: room create/join, host start, player replication, remote combat, leave/disconnect, server validation.
- Combat: shots must respect world obstruction; remote players and bots must be hit-tested by the correct authority.
- UI: loading, lobby, HUD, kill feed, result screen, and return-to-lobby flow remain functional.

## Completion criteria
A task is complete only when the changed path has been reviewed, relevant checks have been run (or limitations stated), and no unrelated working system has been removed.
