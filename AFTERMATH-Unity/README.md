# AFTERMATH — THE LAST CITY (Unity migration)

This folder is the Android-first Unity implementation track for the existing LAST ALIVE browser game. The original browser project remains at the repository root and is preserved; this is not a claim that the browser build has become a native Android game.

## Open the Unity project
1. Install Unity 6 (6000.0.58f1) with Android Build Support, Android SDK & NDK Tools, and OpenJDK.
2. In Unity Hub choose **Add > Add project from disk** and select `AFTERMATH-Unity`.
3. Create a new **Basic (Built-in)** scene, save it as `Assets/Scenes/Aftermath.unity`, and press Play. `AftermathBootstrap` auto-creates a greybox district, third-person operator, follow camera, touch joystick, look area, movement controls and the combat HUD (fire, aim, reload, ammo and reticle).
4. Add that scene to **File > Build Profiles > Scene List**, switch to Android, set Default Orientation to Landscape Left, and build an APK. A complete Android release configuration, signing setup and device QA are not yet done.

## Current milestone status

### Milestone 1 — playable movement foundation
- Runtime bootstrap scene and greybox urban test space: implemented in code.
- Third-person CharacterController movement, gravity, jump and sprint: implemented in code.
- Touch joystick, right-side drag camera look, jump and sprint controls: implemented in code.
- Keyboard and mouse fallback for Editor testing: implemented in code.
- Visuals are temporary greybox primitives, not final art.

### Milestone 2 — first combat slice
- Hitscan rifle firing with configurable damage, fire rate and range: implemented in code.
- Aim hold changes camera field of view; mobile FIRE / AIM / RELOAD controls and Editor mouse/keyboard fallbacks: implemented in code.
- Magazine and reserve ammunition with timed reload: implemented in code.
- Raycast hit detection and damageable targets with health depletion: implemented in code.
- Temporary target dummies and on-screen reticle/ammo readout: implemented in code.
- Weapon visuals, recoil animation, muzzle flash, sound, bullet impacts, weapon switching, inventory and healing: not implemented yet.

### Not implemented yet
- Aircraft insertion / parachute, loot, inventory and healing.
- Loot, destructible/interactive buildings, named districts and underground traversal.
- Safe-zone lifecycle, extraction objective and match win/loss.
- Bot AI, squad/solo modes, Zombie Outbreak and Nightfall.
- Authoritative online multiplayer, matchmaking, accounts and persistence.
- Character customization, production animations, sound, final environment art and optimization.

## Architecture rule
Keep the existing root-level browser game modules intact while the Unity client is developed in this folder. Do not label bots as humans. The current Socket.IO backend is a prototype: it trusts client-reported transform and health and is not suitable as an authoritative competitive server. A separate server-authoritative networking milestone is required before public multiplayer.

## Verification
The repository's current CI/build environment does not include the Unity Editor or Android toolchain. These C# scripts have not been compiled or device-tested in this environment. Treat this as an initial implementation milestone, not a release-ready game.
