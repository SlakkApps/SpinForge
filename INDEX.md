# SPINFORGE — Codebase Index

Zero-build, zero-dependency 16-bit roguelite battle-top arena (`HTML5 Canvas` + Vanilla JS IIFE modules exporting onto `window`).

## Quick "Where to Edit" Map

| Task | File & Line Range |
| :--- | :--- |
| Add/edit **Chassis, Tips, Disks, Stadiums** | [js/upgrades.js](js/upgrades.js) `L657–957` |
| Add/edit **Upgrades, Part Mastery math, `computeStats`** | [js/upgrades.js](js/upgrades.js) `L958–1830` |
| Edit **Garage Top View / Side Cutaway SVGs** | [js/upgrades.js](js/upgrades.js) `L312–656` |
| Edit **8×8 Pixel Icons / Rarity Palettes** | [js/upgrades.js](js/upgrades.js) `L5–260` |
| Edit **Environmental Hazard & Projectile VFX** (`Hazard.draw`) | [js/entities.js](js/entities.js) `L218–921` |
| Edit **In-Battle Top, Disk Ring, Blades, Orbitals, Auras, Statuses** | [js/entities.js](js/entities.js) `L922–1725` |
| Add/edit **Enemy Archetypes & Bosses** (`createEnemyTop`) | [js/entities.js](js/entities.js) `L1726–1897` |
| Edit **Physics, Bowl/Tornado/Elemental Forces, Collisions** | [js/engine.js](js/engine.js) `L1081–1561` |
| Edit **Elemental Reactions, Burn/Poison/Chill, Oil/Smoke Detonation** | [js/engine.js](js/engine.js) `L1562–1802` |
| Edit **Dash, Vent/Release, Active Hazard Loops & Orbital Hits** | [js/engine.js](js/engine.js) `L551–835`, `L1803–2252` |
| Edit **Two-Pass Renderer & Stadium Drawing** | [js/engine.js](js/engine.js) `L2399–2684` |
| Edit **Shard Economy, Save Schema (`spinforge_meta_v1`), Mastery APIs** | [js/engine.js](js/engine.js) `L93–131`, `L232–329` |
| Edit **Garage Workbench Stage, Mastery UI, HUD, Modals** | [index.html](index.html), [style.css](style.css), [js/ui.js](js/ui.js) |
| Add/edit **Web Audio Chiptune SFX** | [js/audio.js](js/audio.js) `L101–191` |

---

## File-by-File Code Map

### `index.html` (314 lines)
- **Canvas & HUD:** `#gameCanvas` (`L23`), `#hudTop` (`L27–50`), `#bossBanner` (`L51–56`), `#hudBottom` (`L58–79`), `#joystickCluster` (`L82–93`)
- **Screens & Modals:** `#launchOverlay` (`L96–114`), `#titleScreen` (`L116–210`) containing `#garageWorkbench` (`L143–184`), `#draftModal` (`L212–230`), `#pauseModal` (`L232–262`), `#summaryModal` (`L264–285`), `#controlModeModal` (`L288–312`)

### `style.css` (1,900 lines)
- **Theme & Base:** `:root` vars (`L1–89`), HUD (`L90–324`), Boss Banner (`L325–359`), Overlays (`L360–374`)
- **Garage & Cards:** Title Screen & Garage Cards (`L375–724`), Launch Overlay (`L725–803`), Modal Sheets (`L804–848`), Draft Cards (`L849–957`), Build & Summary (`L958–1055`), Arcade Buttons (`L1056–1123`)
- **Workbench, Mastery & Controls:** Dual-View Workbench Stage (`L1124–1540`), Part Mastery Bar & Card Badges (`L1541–1659`), Control Mode Toggle & Thumb Joystick (`L1660–1900`)

### `js/audio.js` (193 lines)
- `SoundEngine` (`L4`): core synth helpers `ensureContext` (`L11`), `toggleMute` (`L24`), `playChipNote` (`L29`), `playTone` (`L50`), `playRetroNoise` (`L73`)
- SFX methods: `playClash` (`L101`), `playLaunch` (`L117`), `playDash` (`L125`), `playRingOut` (`L130`), `playSpinOut` (`L138`), `playZap` (`L145`), `playUpgrade` (`L150`), `playClick` (`L157`), `playPartSnap` (`L161`), `playBossWarning` (`L167`), `playIgnite` (`L174`), `playFreeze` (`L179`), `playVent` (`L186`)
- Global export: `window.SoundFX` (`L192`)

### `js/upgrades.js` (1,850 lines)
- **Sprites & SVGs:** `PIXEL_SPRITES` (`L5`), `RARITY_PALETTES` (`L238`), `renderPixelIcon` (`L245`), `renderChassisPreviewSvg` (`L261`), `renderAssembledTopSvg` (`L312`), `renderSideProfileSvg` (`L435`)
- **Catalogs:** `CHASSIS_LIST` (`L657`, 7), `TIP_LIST` (`L795`, 5), `DISK_LIST` (`L864`, 4), `STADIUM_TYPES` (`L919`, 5), `UPGRADES` (`L958`, 60 across 9 categories), `UPGRADE_MAP` (`L1518`)
- **Math & Mastery:** `getStacks` (`L1524`), `MAX_PART_MASTERY`/`MASTERY_COSTS` (`L1528–1529`), `getMasteryCost` (`L1531`), `getMasteryBonusSummary` (`L1536`), `computeStats(chassis, ownedUpgrades, coins, tip, disk, mastery)` (`L1542`), `rollChoices` (`L1797`)
- **Exports:** `window.CHASSIS_LIST`, `TIP_LIST`, `DISK_LIST`, `STADIUM_TYPES`, `UPGRADES`, `renderPixelIcon`, `renderChassisPreviewSvg`, `renderAssembledTopSvg`, `renderSideProfileSvg`, `window.UpgradeSystem` (`L1831–1848`)

### `js/entities.js` (1,905 lines)
- **FX Entities:** `Particle` (`L4`, `'square'|'streak'|'star'`), `Shockwave` (`L71`), `ImpactFlash` (`L120`), `FloatingText` (`L181`)
- **Hazards:** `Hazard` (`L218`; `update` `L243`, `draw` `L286`) — `fire`, `lavaCrater`, `oil`, `smoke` (normal/toxic/volatile), `acid`, `icePatch`, `fireball`, `icicle`, `spark`, `mine`, `decoy`, `icePillar`, `plasmaRing`, `razorRing`, `zapArc`
- **Tops:** `BattleTop` (`L922`; `getEffectiveAttack` `L1016`, `getEffectiveSpeed` `L1030`, `draw` `L1047` with 1:1 `diskId`/`bladeStyle`/`mastery` top rendering + orbitals + auras + status VFX, `drawOverlayLabel` `L1710`)
- **Enemies & Exports:** `createEnemyTop` (`L1726`), exports `window.Particle`, `Shockwave`, `ImpactFlash`, `FloatingText`, `Hazard`, `BattleTop`, `createEnemyTop` (`L1898–1904`)

### `js/engine.js` (2,806 lines)
- **Setup & Persistence:** `GameEngine` (`L4`), `loadMeta`/`saveMeta`/`setControlMode`/`setJoystickVector`/`clearInputs` (`L110–192`), `resize`/`bindEvents` (`L194–329`)
- **Garage & Mastery:** `setChassis`/`setTip`/`setDisk` (`L330–356`), `isPartUnlocked`/`unlockPart` (`L357–394`), `getPartMastery`/`getMasteryCost`/`upgradePartMastery`/`getSelectedMastery` (`L395–427`)
- **Run & Wave Flow:** `startNewRun` (`L428`), `getPlayerStats` (`L443`), `selectStadiumForRound` (`L454`), `updateBumperPositions` (`L474`), `prepareRound` (`L482`), `spawnWaveForRound` (`L561`)
- **Controls & Abilities:** `triggerLaunch` (`L610`), `triggerPlayerDash` (`L650`), `getPlayerReleaseTags` (`L779`), `triggerPlayerRelease` (`L794`), `getNearestEnemy` (`L937`)
- **Modals & Loop:** `togglePause`/`openWorkbenchFromDraft`/`abandonRun`/`pickUpgrade`/`getRerollCost`/`rerollDraft`/`continueEndless`/`enterDraftPhase` (`L951–1020`), `loop` (`L1021`), `update` (`L1031`), `updatePlayerControls` (`L1090`), `updateEnemiesAI` (`L1128`)
- **Physics & Combat:** `updateTopPhysics` (`L1191`), `isAngleInPocket` (`L1461`), `resolveTopCollisions` (`L1469`), `applyClashImpulse` (`L1517`), `applyElementalClashHooks` (`L1672`), `applyBurn`/`applyPoison`/`applyChill` (`L1729–1767`), `detonateOil`/`detonateSmoke` (`L1768–1818`), `computeClashDamage` (`L1819`), `handleClashMilestones` (`L1861`), `radialBlast` (`L1876`), `spawnFrictionSparks` (`L1894`)
- **Hazards, KOs & Render:** `updateUpgradesAndHazards` (`L1913`), `onTopEliminated` (`L2363`), `finishRun` (`L2429`), `triggerScreenFlash`/`spawnParticles`/`spawnDirectionalSparks` (`L2451–2484`), `updateEffects` (`L2485`), `render` (`L2510`), `drawStadium` (`L2600`), export `window.GameEngine` (`L2805`)

### `js/ui.js` (841 lines)
- **DOM Refs & Helpers:** `el()` bindings (`L5–100`), `syncControlModeUi`/`updateJoystickVisibility`/`selectControlMode` (`L108–152`), `refreshMeta` (`L190`), `triggerSnap` (`L197`), `selectGarageTab` (`L205`)
- **Garage Workbench:** `renderLoadoutBar` (`L215`), `renderWorkbenchStage` (`L226`), `renderStatRow` (`L377`), `renderGarageGrid` (`L387`)
- **HUD & Modals:** `handleStateChange` (`L484`), `updateHud` (`L516`), `renderDraftCards` (`L570`), `renderUpgradeListInto` (`L602`), `renderWorkbench` (`L625`), `renderSummary` (`L647`), button & joystick listeners (`L667–833`)

---

## Conventions & Quick Reference
- **Pixel Renderer:** `GameEngine.render()` draws to offscreen `pixelCanvas` (`pixelScale = 2`, `imageSmoothingEnabled = false`), no `shadowBlur` or gradients; SVGs use `shape-rendering="crispEdges"`.
- **Two-Pass Hazard Layering:** Ground pools (`oil`, `icePatch`, `acid`, `lavaCrater`, `fire`, `mine`, `decoy`, `plasmaRing`, `razorRing`) draw before tops; airborne hazards (`smoke`, `icePillar`, `fireball`, `icicle`, `spark`, `zapArc`) draw after tops.
- **Part Mastery:** Unlocked parts upgrade `LV 1 → LV 5` (`15S / 30S / 50S / 80S`) via `meta.partMastery["<type>:<id>"]`.
- **Loadout & Stadiums:** 7 Chassis (`valkyrie`, `aegis`, `zephyr`, `nova`, `drago` CCW, `phantom`, `anvil`), 5 Tips (`axis`, `rubber_flat`, `ball_bearing`, `spiked_anchor`, `quake_hop`), 4 Disks (`alloy`, `outer_ring`, `flywheel_disk`, `mag_core`), 5 Stadiums (`classic`, `pinball`, `tornado`, `elemental`, `abyss`).
- **Editing Workflow:** `INDEX.md` serves as this repo's `PROJECT_INDEX.md`; use [.agents/skills/spinforge-editing/SKILL.md](.agents/skills/spinforge-editing/SKILL.md) for index-first surgical reads and keep line ranges synced here after edits.
