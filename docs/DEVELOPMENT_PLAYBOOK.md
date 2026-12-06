# LAST ALIVE — ECC-Inspired Development Playbook

This playbook brings selected Everything Claude Code (ECC) engineering practices into this repository. It is a lightweight project-level adaptation, not a claim that the full ECC package or its agents are installed here.

## Standard feature workflow
Use the repository's `AGENTS.md` as the source of truth.

### 1. Research
- Read the relevant modules and their direct dependencies before changing code.
- Search for DOM IDs, CSS classes, Socket.IO event names, and shared state touched by the feature.
- Identify whether behavior is client-only, server-backed, or shared.
- Record existing behavior that must not regress.

### 2. Plan
Write a short plan covering:
- Desired player-facing behavior.
- Files/modules expected to change.
- State and event-flow changes.
- Desktop and mobile impact.
- Failure cases and compatibility risks.
- Verification steps.

### 3. Build
- Prefer small, composable changes.
- Keep gameplay rules in their existing modules rather than duplicating them in UI handlers.
- Keep UI rendering separate from simulation and networking.
- Avoid adding dependencies when platform APIs or existing dependencies suffice.
- Preserve existing interfaces or document a deliberate migration.

### 4. Test
Choose checks that match the change:
- JavaScript syntax checks for changed scripts.
- Browser smoke test for boot, lobby, deploy, HUD, and result flow.
- Gameplay checks for movement, collision, weapons, bots, loot, and zone.
- Mobile viewport and touch checks for input/UI changes.
- Two-client test for multiplayer and disconnect/room behavior.
- Backend health check and server-side payload validation for networking changes.

### 5. Review
Review the diff for:
- Runtime errors and missing imports.
- Broken selectors, IDs, event names, or payload fields.
- Frame-loop allocations or expensive per-frame work.
- Unbounded timers, listeners, intervals, and room state.
- Client-trust/security problems.
- Accessibility, responsive layout, and touch target regressions.
- Unrelated changes.

## Suggested agent roles
- **Game Architect:** plans module boundaries, state flow, and compatibility.
- **Gameplay Engineer:** movement, camera, combat, weapons, bots, loot, and zone.
- **Multiplayer Engineer:** Socket.IO protocol, room lifecycle, authority, validation, and reconnects.
- **UI Engineer:** lobby, HUD, menus, mobile controls, responsive styling.
- **QA / Regression Reviewer:** runs targeted checks and reports unverified behavior.
- **Security Reviewer:** checks untrusted payloads, permissions, rate limits, and secret handling.

These are task roles for the coding agent, not separate installed services.

## Useful task prompts
- `/plan-feature`: inspect the existing implementation and produce a minimal, risk-aware plan before editing.
- `/debug-regression`: reproduce or trace a bug, isolate its cause, fix the smallest responsible path, and add a regression check.
- `/review-gameplay`: review a gameplay change against desktop, mobile, and match-flow quality gates.
- `/review-network`: inspect Socket.IO events, server authority, validation, room lifecycle, and disconnect handling.
- `/security-audit`: inspect trust boundaries, payload validation, permissions, rate limiting, and secrets.
- `/pre-release-check`: run available checks and produce a deployment-readiness report.

## Known architectural risk to address in a dedicated multiplayer task
The current backend server foundation stores position, HP, and armor from client-reported player state. This is acceptable only as a prototype trust model. Competitive multiplayer should move movement validation, combat hit decisions, damage, inventory, cooldowns, and match outcomes to the server. Do not silently mix this larger migration into unrelated feature work.

## Release report template
- Summary:
- Files changed:
- Gameplay/UI impact:
- Multiplayer/security impact:
- Checks run:
- Checks not run:
- Known risks:
- Deployment notes:
