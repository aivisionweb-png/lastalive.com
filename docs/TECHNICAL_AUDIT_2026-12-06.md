# LAST ALIVE — Static Technical Audit

**Audit date:** 2026-12-06  
**Scope:** Static review of the current repository source on the `main` branch. No runtime changes were made as part of this audit.  
**Verification limit:** Source-level review only. A browser session, two-client session, deployed backend health check, and automated test suite were not run.

## Executive summary

The repository has a substantial single-player browser game foundation: Three.js boot loading, FPP/TPP camera modes, keyboard/touch input, bots, weapons, loot, safe zone, minimap, and a Socket.IO prototype. The highest-risk gap is that multiplayer is not a complete playable room system and is not authoritative. There are also combat correctness and lifecycle issues worth addressing before feature expansion.

## Findings

### P0 — Multiplayer is not a complete joinable match
**Evidence:** `network.js` emits `create-room` after connecting and listens for `state` and `player-left`. `backend/server.js` implements `create-room`, `player-state`, `input`, `start`, and disconnect handlers, but no join-by-room-code handler. The client does not listen for the `room` event, expose the generated room code, or emit the host `start` event. The backend's `input` handler returns unless `room.running` is true, but the inspected client does not emit `start`.
**Impact:** A second player cannot join an existing room through the current client/server contract; the advertised multiplayer flow cannot be completed.
**Recommendation:** Design a versioned room protocol: create/join with code, room confirmation, lobby roster, host start, match state, leave/reconnect. Add integration tests with two clients before calling multiplayer playable.

### P0 — Client is trusted for competitive state
**Evidence:** `main.js` sends client-computed position, yaw, pitch, and HP through `network.sendState`. `backend/server.js` stores these values directly (with only basic numeric/range clamps), and derives `alive` from client HP. No server-side movement simulation, weapon cooldown, hit validation, damage, inventory, or match authority is present. The client's `sendShot` method has no corresponding server event handler in the inspected backend.
**Impact:** A modified client can teleport, manipulate health, or spoof survival state. Remote combat cannot be treated as secure or fair.
**Recommendation:** Keep the current prototype isolated from ranked/public competitive play. Plan a dedicated server-authoritative migration with validated input intents and server-owned simulation/combat state.

### P1 — Weapon raycasts ignore world geometry
**Evidence:** `weapons.js` builds the raycast target list from living bot objects only, then calls `intersectObjects(objects, true)`. Map geometry is not included in the hit test.
**Impact:** Shots can hit bots through walls/buildings, depending on map layout.
**Recommendation:** Add a deliberate collision/occlusion layer for shootable world geometry and compare the nearest world hit with the nearest target hit. Add a regression test for a bot behind a wall.

### P1 — Remote players are not part of the combat system
**Evidence:** `weapons.js` receives `bots.bots` and raycasts only those objects. `multiplayer.js` creates visual remote avatars, but those avatars are not registered as weapon targets and no server hit/damage event is implemented.
**Impact:** Remote players may be visible in the world but cannot participate in real player-vs-player combat.
**Recommendation:** Implement hit registration and damage on the authoritative server; use client hit effects only as prediction/feedback.

### P1 — Match/room lifecycle is incomplete
**Evidence:** `main.js` connects the network on match start, but the inspected finish and return-to-lobby paths do not disconnect or explicitly leave the room. `NetworkClient.connect` disconnects an existing socket only when a new connect is attempted. Backend room cleanup occurs only after the final socket disconnects.
**Impact:** Returning to lobby can leave the socket and room alive; reconnect/restart behavior can be confusing and leak room state until socket disconnect.
**Recommendation:** Add explicit leave-room and disconnect lifecycle handling on match end, lobby return, page hide, and reconnect. Make server room cleanup and host migration deterministic.

### P1 — Survivor HUD count can double-count the local player
**Evidence:** `network.js` stores every player from each `state` snapshot in `remotePlayers`, including the local socket. `main.js` computes alive count as local/bot totals plus `network.remotePlayers.size`. `multiplayer.js` excludes the local socket only when rendering avatars, not when counting.
**Impact:** Once network state arrives, the alive counter can include the local player twice.
**Recommendation:** Expose a remote-only alive count that excludes `socket.id` and filters `alive !== false`.

### P1 — Bot tracer always draws toward the human player
**Evidence:** `bots.js` defines `enemyTracer(bot, target=this.player)` but calculates its endpoint from `this.player.object.position`, ignoring the supplied `target`. Bot-vs-bot combat uses the same tracer helper.
**Impact:** When bots fight each other, the visual tracer points toward the human player rather than the actual target.
**Recommendation:** Use the passed target's position and add a bot-vs-bot visual test.

### P2 — Bot relocation does not validate spawn positions
**Evidence:** `bots.js` uses `map.validSpawn` during initial `spawnOne`, but `relocateAroundPlayer` assigns positions directly without checking map collisions or minimum separation.
**Impact:** At match start, bots can spawn inside structures or too close to each other/player.
**Recommendation:** Reuse validated spawn selection during relocation and enforce spacing/attempt limits.

### P2 — Touch hold controls lack a complete cancellation path
**Evidence:** `input.js` sets held actions on `pointerdown` and clears on `pointerup`/`pointercancel`, but the shared hold helper does not capture the pointer and does not handle `lostpointercapture` or window blur. The reload touch control also sets a flag on pointerdown without a corresponding clear (it is consumed as a one-shot, so this is less severe).
**Impact:** On some touch interruptions or focus changes, held fire/sprint/aim state may remain stuck.
**Recommendation:** Use pointer capture, handle `pointercancel`, `lostpointercapture`, and window blur, and reset held inputs when the document loses focus.

### P2 — Stale connection timeout does not remove or recover stale players
**Evidence:** `backend/server.js` checks `lastSeen` every 50 ms but only sets `p.alive=true` when a packet is older than 12 seconds; it neither marks the player disconnected nor removes/reconciles stale state. The comment explicitly keeps the avatar.
**Impact:** A dropped connection that has not yet completed Socket.IO disconnect handling can remain counted as alive indefinitely.
**Recommendation:** Define a heartbeat policy: grace period, reconnect token/session, stale-player state, and eventual removal from the room.

### P2 — World/map and game-loop behavior needs runtime profiling
**Evidence:** `main.js` traverses every living bot and every child each frame to set render order/material depth-test flags. Bot AI also evaluates targets and performs movement/collision work each frame.
**Impact:** With 49 bots and detailed multi-mesh characters, the per-frame traversal and AI workload may hurt lower-end mobile devices.
**Recommendation:** Set static render properties once at construction; profile frame time on target mobile devices before increasing bot count or map detail.

## Positive foundations
- The game is modularized into focused root-level JavaScript modules.
- `boot.js` has fallback CDNs and permits local/bot play if Socket.IO is unavailable.
- Player movement clamps world bounds and calls map collision resolution.
- Weapon ammo/reload state is separated from UI.
- Bot spawn logic has a validated initial spawn path.
- The UI has dedicated mobile controls and an FPP/TPP toggle.

## Recommended implementation order

1. **Stabilize local gameplay:** add world-geometry weapon occlusion; fix bot tracer target; validate bot relocation; correct alive count.
2. **Harden controls and lifecycle:** reset touch-held state on cancellation/blur; add explicit leave-room/disconnect behavior.
3. **Build real multiplayer protocol:** join-by-code, room roster, host start, match lifecycle, reconnect, and server-owned combat/movement.
4. **Performance and release validation:** profile low-end mobile, run desktop/mobile smoke tests, and complete a two-client backend test.

## Checks performed
- Inspected repository tree and actual root-level module layout.
- Read `index.html`, `boot.js`, `main.js`, `config.js`, `input.js`, `player.js`, `weapons.js`, `bots.js`, `network.js`, `multiplayer.js`, `battleRoyale.js`, `backend/server.js`, and supporting UI/match/zone modules.
- Cross-checked Socket.IO client emits/listeners against backend handlers.
- No source files were changed by this audit; no build, automated tests, browser run, or live backend test was performed.
