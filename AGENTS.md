# LAST ALIVE — Agent Instructions

## Mission
Maintain and improve this existing browser battle-royale game. This is not a greenfield rebuild.

## Non-negotiable rules
- Inspect the current implementation, callers, imports, styles, network events, and Git diff before editing.
- Preserve the dark tactical direction, menu/HUD, FPP/TPP, mobile controls, weapons, bots, loot, minimap, safe zone, and match lifecycle unless explicitly asked to change them.
- Never replace the project with a starter template or rewrite unrelated systems to solve a local issue.
- Make the smallest coherent change. Preserve DOM IDs, CSS hooks, event names, payload shapes, and module boundaries unless a migration is intentional and documented.
- Do not claim a feature works until relevant checks have been run.
- Do not add copyrighted game assets or copy another game's proprietary branding, maps, characters, sounds, or UI.
- Never commit secrets or credentials. Treat every client event and payload as untrusted.

## Actual project map
JavaScript modules currently live at repository root, not under `js/`:
- `index.html`: game shell, lobby, HUD, results, mobile controls; loads `boot.js`.
- `boot.js`: loads Three.js and Socket.IO, then imports `main.js`.
- `style.css`: responsive visual system.
- `config.js`: world, player, bot, zone, network, and weapon configuration.
- `input.js`: keyboard, mouse, and touch input.
- `map.js`: world generation and collision volumes.
- `player.js`: movement, health, armor, FPP/TPP.
- `weapons.js`: ammo, reload, bot hit detection, tracers.
- `bots.js`: bot spawning, AI, and combat.
- `loot.js`, `zone.js`, `minimap.js`, `audio.js`, `ui.js`, `match.js`, `debug.js`: supporting game systems.
- `network.js`: Socket.IO client; `multiplayer.js`: remote avatar rendering.
- `battleRoyale.js`: drop sequence and additional match mechanics.
- `main.js`: composition, lifecycle, and game loop.
- `backend/server.js`, `backend/package.json`: Socket.IO backend.

Verify actual paths/imports against the current tree; README descriptions may be stale.

## Required workflow
1. Understand: inspect target files, callers, imports, styles, event contracts, and current diff.
2. Plan: describe player-visible outcome, affected systems, risks, and ordered steps.
3. Implement: make focused changes without unrelated formatting/dependency churn.
4. Verify: run available syntax/build/tests; state what could not be run.
5. Review: inspect regressions, security, mobile behavior, and scope.
6. Report: files changed, behavior, checks, limitations, deployment implications.

## Multiplayer/security
- Current multiplayer is a prototype, not competitive/server-authoritative multiplayer.
- Backend accepts client-reported position, HP, armor, and orientation. Do not extend this trust model.
- Competitive multiplayer requires server-authoritative movement, hit validation, damage, cooldowns, inventory, zone, and match outcomes.
- Validate room membership, host permissions, player state, numeric ranges, event rates, and payload shapes.
- Handle room join codes, reconnects, disconnects, stale state, cleanup, and host migration deliberately.
- Exclude the local socket from remote survivor counts.

## Quality gates
- Desktop: movement, aim, fire, reload, weapon switching, collisions, bot combat, pickups, zone damage, win/loss.
- Mobile: touch look, joystick, fire/action buttons, pointer cancellation, focus loss, responsive HUD.
- Multiplayer: create/join, roster, host start, replication, remote combat, leave/disconnect, server validation.
- Combat: shots respect world obstruction; targets are hit-tested by the correct authority.
- UI: loading, lobby, HUD, kill feed, results, return-to-lobby.

A task is complete only after relevant checks and diff review, or an explicit statement of verification limits.
