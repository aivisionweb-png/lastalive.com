# LAST ALIVE — ECC-Inspired Development Playbook

This is a lightweight project-level adaptation of selected Everything Claude Code (ECC) engineering practices. It is not the full ECC package or a claim that its agents are installed.

## Actual architecture
JavaScript modules are at repository root: `boot.js`, `main.js`, `config.js`, `input.js`, `map.js`, `player.js`, `weapons.js`, `bots.js`, `loot.js`, `zone.js`, `minimap.js`, `audio.js`, `ui.js`, `network.js`, `multiplayer.js`, `battleRoyale.js`, `match.js`, and `debug.js`. The Socket.IO backend is in `backend/server.js`. Verify this against the current tree before every task.

## Standard workflow
1. **Research:** inspect target modules, callers, DOM selectors, CSS hooks, event names, payload shapes, and existing behavior.
2. **Plan:** identify player-visible behavior, files, state/event flow, desktop/mobile impact, failure cases, compatibility risks, and checks.
3. **Build:** make minimal modular changes; keep gameplay rules out of UI handlers; preserve interfaces unless migration is deliberate.
4. **Test:** syntax checks; boot/lobby/deploy/HUD/result smoke test; movement/combat/bots/loot/zone checks; mobile touch checks; two-client room and disconnect checks; backend health and payload validation.
5. **Review:** check imports, selectors, event contracts, per-frame work, timers/listeners, security boundaries, responsive behavior, and unrelated changes.
6. **Report:** summarize changed files, gameplay impact, checks, unverified behavior, known risks, and deployment notes.

## Suggested task roles
- **Game Architect:** module boundaries, state flow, compatibility.
- **Gameplay Engineer:** movement, camera, combat, weapons, bots, loot, zone.
- **Multiplayer Engineer:** Socket.IO protocol, room lifecycle, server authority, validation, reconnects.
- **UI Engineer:** lobby, HUD, menus, mobile controls, responsive styling.
- **QA / Regression Reviewer:** targeted checks and honest verification report.
- **Security Reviewer:** untrusted payloads, permissions, rate limits, secrets.

These are task roles for the coding agent, not separate installed services.

## Useful task prompts
- `/plan-feature`: inspect the implementation and produce a minimal risk-aware plan.
- `/debug-regression`: trace a bug, fix the smallest responsible path, add a regression check.
- `/review-gameplay`: review desktop, mobile, and match-flow quality gates.
- `/review-network`: inspect Socket.IO events, room lifecycle, authority, validation, disconnects.
- `/security-audit`: inspect trust boundaries, payload validation, permissions, rate limits, secrets.
- `/pre-release-check`: run available checks and produce a deployment-readiness report.

## Current architectural risk
The backend accepts client-reported player state. The client currently creates a room on connection, but the inspected client/server contract does not yet provide a complete join-by-code and host-start flow or server-authoritative combat. Treat multiplayer as a prototype until these are implemented and tested. Move movement validation, hit decisions, damage, inventory, cooldowns, zone, and match outcomes to the server in a dedicated migration.

## Release report
- Summary:
- Files changed:
- Gameplay/UI impact:
- Multiplayer/security impact:
- Checks run:
- Checks not run:
- Known risks:
- Deployment notes:
