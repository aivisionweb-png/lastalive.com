# LAST ALIVE — ECC-Inspired Development Playbook

This is a lightweight project-level adaptation of selected ECC practices, not the full ECC package or installed agents.

## Architecture
The game modules live at repository root: `boot.js`, `main.js`, `config.js`, `input.js`, `map.js`, `player.js`, `weapons.js`, `bots.js`, `loot.js`, `zone.js`, `minimap.js`, `audio.js`, `ui.js`, `network.js`, `multiplayer.js`, `battleRoyale.js`, `match.js`, and `debug.js`. Backend: `backend/server.js`. Verify the tree before every task.

## Standard workflow
1. Research target modules, callers, DOM/CSS hooks, event names, payload shapes, and current behavior.
2. Plan player-visible behavior, files, state/event flow, desktop/mobile impact, failure cases, and checks.
3. Implement minimal modular changes; preserve interfaces unless a migration is deliberate.
4. Test syntax, boot/lobby/deploy/HUD/results, gameplay systems, mobile touch, two-client rooms, disconnects, and backend validation as applicable.
5. Review imports, selectors, event contracts, per-frame work, timers/listeners, security, responsive behavior, and unrelated changes.
6. Report changed files, behavior, checks, unverified behavior, risks, and deployment notes.

## Task roles
- Game Architect: module boundaries and state flow.
- Gameplay Engineer: movement, camera, combat, weapons, bots, loot, zone.
- Multiplayer Engineer: Socket.IO, rooms, authority, validation, reconnects.
- UI Engineer: lobby, HUD, menus, mobile responsiveness.
- QA Reviewer: regression checks and honest verification.
- Security Reviewer: trust boundaries, payloads, permissions, rate limits, secrets.

## Useful task prompts
- `/plan-feature`: inspect and plan a minimal, risk-aware change.
- `/debug-regression`: trace a bug, fix the smallest responsible path, add a regression check.
- `/review-gameplay`: review desktop, mobile, and match-flow quality.
- `/review-network`: review events, rooms, authority, validation, disconnects.
- `/security-audit`: review trust boundaries and secrets.
- `/pre-release-check`: run checks and produce a deployment-readiness report.

## Known architectural risk
The backend accepts client-reported player state. The client creates a room but the inspected contract lacks a complete join-by-code/host-start flow and server-authoritative combat. Treat multiplayer as prototype-only until a dedicated migration implements and tests server-owned movement, hits, damage, inventory, cooldowns, zone, and match outcomes.
