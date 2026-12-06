# LAST ALIVE — Static Technical Audit

**Audit date:** 2026-12-06  
**Scope:** Static source review of the current `main` branch. No runtime code was changed.  
**Verification limit:** No browser session, two-client test, live backend health check, or automated test suite was run.

## Executive summary
The repository has a substantial single-player foundation: Three.js boot loading, FPP/TPP, keyboard/touch input, bots, weapons, loot, safe zone, minimap, and a Socket.IO prototype. The highest-risk gap is incomplete, non-authoritative multiplayer. Combat correctness and lifecycle issues should be addressed before adding more features.

## Findings

### P0 — Multiplayer has no complete joinable-room flow
**Evidence:** `network.js` emits `create-room` after connecting and listens for `state` and `player-left`. `backend/server.js` implements `create-room`, `player-state`, `input`, `start`, and disconnect handlers, but no join-by-room-code handler. The client does not listen for the `room` event, expose a room code, or emit the host `start` event.
**Impact:** A second player cannot join an existing room through the inspected client/server contract. The advertised multiplayer match flow cannot complete.
**Recommendation:** Define a versioned protocol for create/join, room confirmation, roster, host start, match state, leave, and reconnect. Add two-client integration tests.

### P0 — Competitive state is client-authoritative
**Evidence:** `main.js` sends client-computed position, yaw, pitch, and HP. `backend/server.js` stores these values and derives `alive` from client HP. There is no server-side movement simulation, hit validation, damage, weapon cooldown, inventory, or match authority. `NetworkClient.sendShot` has no corresponding server shoot handler.
**Impact:** A modified client can teleport or spoof health/survival. Remote combat is not secure or fair.
**Recommendation:** Keep this isolated from ranked/public competitive play. Plan a dedicated server-authoritative migration.

### P1 — Weapon raycasts ignore world geometry
**Evidence:** `weapons.js` raycasts only against living bot objects via `intersectObjects(objects, true)`; map geometry is not included.
**Impact:** Shots can hit bots through buildings/walls.
**Recommendation:** Add a shootable-world collision layer and compare nearest world obstruction with nearest target hit. Test a bot behind a wall.

### P1 — Remote avatars are not combat targets
**Evidence:** `weapons.js` receives `bots.bots` and only raycasts those objects. `multiplayer.js` renders remote avatars, but no remote-player hit registration or server damage event exists.
**Impact:** Remote players may be visible but cannot participate in player-vs-player combat.
**Recommendation:** Implement server-side hit registration/damage; use client hit effects only for prediction and feedback.

### P1 — Match/room lifecycle is incomplete
**Evidence:** `main.js` connects on match start, but finish and return-to-lobby paths do not explicitly leave the room or disconnect. Backend room cleanup occurs only after the last socket disconnects.
**Impact:** Returning to lobby can leave a socket and room alive; restart/reconnect behavior can retain stale room state.
**Recommendation:** Add explicit leave-room/disconnect behavior on match end, lobby return, page hide, and reconnect; make cleanup and host migration deterministic.

### P1 — Survivor count can double-count the local player
**Evidence:** `network.js` stores every player from each state snapshot, including the local socket. `main.js` adds `remotePlayers.size` to the local/bot count. `multiplayer.js` excludes the local socket for avatar rendering only.
**Impact:** HUD alive count can include the local player twice after network state arrives.
**Recommendation:** Compute remote-only alive count excluding `socket.id` and dead players.

### P1 — Bot tracer ignores its target argument
**Evidence:** `bots.js` declares `enemyTracer(bot,target=this.player)` but calculates the endpoint from `this.player.object.position`, even when bot-vs-bot combat passes another target.
**Impact:** Bot-vs-bot tracer visuals point toward the human player instead of the actual target.
**Recommendation:** Use the supplied target's position and add a bot-vs-bot visual check.

### P2 — Bot relocation skips spawn validation
**Evidence:** Initial `spawnOne` uses `map.validSpawn`; `relocateAroundPlayer` directly assigns positions without obstacle or spacing checks.
**Impact:** Bots may start inside structures or too close to each other/player.
**Recommendation:** Reuse validated spawn selection and enforce minimum spacing.

### P2 — Touch-held actions lack robust cancellation
**Evidence:** The `input.js` hold helper clears on `pointerup` and `pointercancel`, but does not capture the pointer or handle `lostpointercapture`/window blur.
**Impact:** Interruptions or focus changes can leave fire/sprint/aim held on some devices.
**Recommendation:** Use pointer capture and reset held inputs on cancellation, lost capture, and window blur.

### P2 — Stale socket timeout does not reconcile players
**Evidence:** Backend checks `lastSeen` every 50 ms but, after 12 seconds, only sets `alive=true`; it does not mark stale/disconnected or remove/reconcile the player.
**Impact:** A stalled connection can remain counted as alive until Socket.IO disconnect completes.
**Recommendation:** Define heartbeat grace, reconnect/session handling, stale status, and eventual room removal.

### P2 — Per-frame bot traversal needs profiling
**Evidence:** `main.js` traverses every living bot and every child each frame to set render order and material depth-test flags. Bot AI also performs target selection and collision work each frame.
**Impact:** 49 detailed multi-mesh bots may affect frame time on lower-end mobile hardware.
**Recommendation:** Set static render properties once during construction; profile mobile frame time before increasing world/bot complexity.

## Positive foundations
- Focused root-level JavaScript modules rather than one monolithic file.
- `boot.js` has fallback CDNs and permits local/bot mode if Socket.IO is unavailable.
- Player movement clamps world bounds and calls map collision resolution.
- Weapon ammo/reload state is separate from UI.
- Initial bot spawn uses map validation.
- Dedicated touch controls and FPP/TPP toggle exist.

## Recommended order
1. Fix world-geometry weapon occlusion, bot tracer target, bot relocation validation, and alive counter.
2. Harden touch cancellation and room lifecycle.
3. Implement join-by-code, roster, host start, remote combat, and server-authoritative simulation.
4. Profile low-end mobile and run desktop/mobile/two-client release checks.

## Checks performed
- Inspected the repository tree and corrected the actual root-level module map.
- Reviewed `index.html`, `boot.js`, `main.js`, `config.js`, `input.js`, `player.js`, `weapons.js`, `bots.js`, `network.js`, `multiplayer.js`, `battleRoyale.js`, `backend/server.js`, and supporting UI/match/zone modules.
- Cross-checked Socket.IO client emits/listeners against backend handlers.
- No source-code changes, build, automated test, browser run, or live backend test were performed.
