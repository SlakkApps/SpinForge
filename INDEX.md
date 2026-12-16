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
| Edit **Physics, Bowl/Tornado/Elemental Forces, Collisions** | [js/engine.js](js/engine.js) `L1150–1630` |
| Edit **Elemental Reactions, Burn/Poison/Chill, Oil/Smoke Detonation** | [js/engine.js](js/engine.js) `L1631–1871` |
| Edit **Dash, Vent/Release, Active Hazard Loops & Orbital Hits** | [js/engine.js](js/engine.js) `L620–904`, `L1872–2321` |
| Edit **Two-Pass Renderer & Stadium Drawing** | [js/engine.js](js/engine.js) `L2478–2760` |
| Edit **Shard Economy, Save Schema (`spinforge_meta_v1`), Mastery APIs** | [js/engine.js](js/engine.js) `L95–133`, `L400–497` |
| Edit **Garage Workbench Stage, Mastery UI, HUD, Modals** | [index.html](index.html), [style.css](style.css), [js/ui.js](js/ui.js) |
| Add/edit **Web Audio Chiptune SFX** | [js/audio.js](js/audio.js) `L101–191` |

---

## File-by-File Code Map

### `index.html` (322 lines)
- **Canvas & HUD:** `#gameCanvas` (`L23`), `#hudTop` (`L27–50`), `#bossBanner` (`L51–56`), `#hudBottom` (`L58–79`), `#joystickCluster` (`L82–92`), `#joyActionCluster` (`L95–101`)
- **Screens & Modals:** `#launchOverlay` (`L104–122`), `#titleScreen` (`L124–218`) containing `#garageWorkbench` (`L151–192`), `#draftModal` (`L220–238`), `#pauseModal` (`L240–270`), `#summaryModal` (`L272–293`), `#controlModeModal` (`L295–320`)

### `style.css` (1,941 lines)
- **Theme & Base:** `:root` vars (`L1–94`), HUD (`L95–329`), Boss Banner (`L330–364`), Overlays (`L365–379`)
- **Garage & Cards:** Title Screen & Garage Cards (`L380–729`), Launch Overlay (`L730–808`), Modal Sheets (`L809–853`), Draft Cards (`L854–962`), Build & Summary (`L963–1060`), Arcade Buttons (`L1061–1128`)
- **Workbench, Mastery & Controls:** Dual-View Workbench Stage (`L1129–1545`), Part Mastery Bar & Card Badges (`L1546–1664`), Control Mode Toggle, Left Thumb Joystick & Right Action Cluster (`L1665–1941`)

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

### `js/engine.js` (2,886 lines)
- **Setup & Persistence:** `GameEngine` (`L4`), `loadMeta`/`saveMeta`/`setControlMode`/`setJoystickVector`/`clearInputs` (`L111–193`), `syncCanvasSize`/`resize`/`bindEvents` (`L194–399`)
- **Garage & Mastery:** `setChassis`/`setTip`/`setDisk` (`L400–426`), `isPartUnlocked`/`unlockPart` (`L427–464`), `getPartMastery`/`getMasteryCost`/`upgradePartMastery`/`getSelectedMastery` (`L465–497`)
- **Run & Wave Flow:** `startNewRun` (`L498`), `getPlayerStats` (`L513`), `selectStadiumForRound` (`L524`), `updateBumperPositions` (`L544`), `prepareRound` (`L552`), `spawnWaveForRound` (`L631`)
- **Controls & Abilities:** `triggerLaunch` (`L680`), `triggerPlayerDash` (`L720`), `getPlayerReleaseTags` (`L850`), `triggerPlayerRelease` (`L865`), `getNearestEnemy` (`L1008`)
- **Modals & Loop:** `togglePause`/`openWorkbenchFromDraft`/`abandonRun`/`pickUpgrade`/`getRerollCost`/`rerollDraft`/`continueEndless`/`enterDraftPhase` (`L1022–1089`), `loop` (`L1090`), `update` (`L1100`), `updatePlayerControls` (`L1159`), `updateEnemiesAI` (`L1197`)
- **Physics & Combat:** `updateTopPhysics` (`L1260`), `isAngleInPocket` (`L1530`), `resolveTopCollisions` (`L1538`), `applyClashImpulse` (`L1586`), `applyElementalClashHooks` (`L1741`), `applyBurn`/`applyPoison`/`applyChill` (`L1798–1836`), `detonateOil`/`detonateSmoke` (`L1837–1887`), `computeClashDamage` (`L1888`), `handleClashMilestones` (`L1930`), `radialBlast` (`L1945`), `spawnFrictionSparks` (`L1963`)
- **Hazards, KOs & Render:** `updateUpgradesAndHazards` (`L1982`), `onTopEliminated` (`L2432`), `finishRun` (`L2498`), `triggerScreenFlash`/`spawnParticles`/`spawnDirectionalSparks` (`L2520–2553`), `updateEffects` (`L2554`), `render` (`L2579`), `drawStadium` (`L2676`), export `window.GameEngine` (`L2885`)

### `js/ui.js` (858 lines)
- **DOM Refs & Helpers:** `el()` bindings (`L5–104`), `syncControlModeUi`/`updateJoystickVisibility`/`selectControlMode` (`L112–160`), `refreshMeta` (`L192`), `triggerSnap` (`L199`), `selectGarageTab` (`L207`)
- **Garage Workbench:** `renderLoadoutBar` (`L217`), `renderWorkbenchStage` (`L228`), `renderStatRow` (`L379`), `renderGarageGrid` (`L389`)
- **HUD & Modals:** `handleStateChange` (`L486`), `updateHud` (`L518`), `renderDraftCards` (`L576`), `renderUpgradeListInto` (`L608`), `renderWorkbench` (`L631`), `renderSummary` (`L653`), button & joystick listeners (`L673–850`)

---

## Conventions & Quick Reference
- **Pixel Renderer:** `GameEngine.render()` draws to offscreen `pixelCanvas` (`pixelScale = 2`, `imageSmoothingEnabled = false`), no `shadowBlur` or gradients; SVGs use `shape-rendering="crispEdges"`.
- **Two-Pass Hazard Layering:** Ground pools (`oil`, `icePatch`, `acid`, `lavaCrater`, `fire`, `mine`, `decoy`, `plasmaRing`, `razorRing`) draw before tops; airborne hazards (`smoke`, `icePillar`, `fireball`, `icicle`, `spark`, `zapArc`) draw after tops.
- **Part Mastery:** Unlocked parts upgrade `LV 1 → LV 5` (`15S / 30S / 50S / 80S`) via `meta.partMastery["<type>:<id>"]`.
- **Loadout & Stadiums:** 7 Chassis (`valkyrie`, `aegis`, `zephyr`, `nova`, `drago` CCW, `phantom`, `anvil`), 5 Tips (`axis`, `rubber_flat`, `ball_bearing`, `spiked_anchor`, `quake_hop`), 4 Disks (`alloy`, `outer_ring`, `flywheel_disk`, `mag_core`), 5 Stadiums (`classic`, `pinball`, `tornado`, `elemental`, `abyss`).
- **Editing Workflow:** `INDEX.md` serves as this repo's `PROJECT_INDEX.md`; use [.agents/skills/spinforge-editing/SKILL.md](.agents/skills/spinforge-editing/SKILL.md) for index-first surgical reads and keep line ranges synced here after edits.
