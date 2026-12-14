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

### `index.html` (258 lines)
- **Canvas & HUD:** `#gameCanvas` (`L23`), `#hudTop` (`L27–50`), `#bossBanner` (`L51–56`), `#hudBottom` (`L58–79`)
- **Screens & Modals:** `#launchOverlay` (`L81–100`), `#titleScreen` (`L102–188`) containing `#garageWorkbench` (`L129–170`), `#draftModal` (`L190–208`), `#pauseModal` (`L210–233`), `#summaryModal` (`L235–255`)

### `style.css` (1,658 lines)
- **Theme & Base:** `:root` vars (`L1–89`), HUD (`L90–324`), Boss Banner (`L325–359`), Overlays (`L360–374`)
- **Garage & Cards:** Title Screen & Garage Cards (`L375–724`), Launch Overlay (`L725–803`), Modal Sheets (`L804–848`), Draft Cards (`L849–957`), Build & Summary (`L958–1055`), Arcade Buttons (`L1056–1123`)
- **Workbench & Mastery:** Dual-View Workbench Stage (`L1124–1540`), Part Mastery Bar & Card Badges (`L1541–1658`)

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

### `js/engine.js` (2,686 lines)
- **Setup & Persistence:** `GameEngine` (`L4`), `loadMeta`/`saveMeta` (`L93–131`), `resize`/`bindEvents` (`L132–231`)
- **Garage & Mastery:** `setChassis`/`setTip`/`setDisk` (`L232–258`), `isPartUnlocked`/`unlockPart` (`L259–296`), `getPartMastery`/`getMasteryCost`/`upgradePartMastery`/`getSelectedMastery` (`L297–329`)
- **Run & Wave Flow:** `startNewRun` (`L330`), `getPlayerStats` (`L345`), `selectStadiumForRound` (`L356`), `updateBumperPositions` (`L376`), `prepareRound` (`L384`), `spawnWaveForRound` (`L462`)
- **Controls & Abilities:** `triggerLaunch` (`L511`), `triggerPlayerDash` (`L551`), `getPlayerReleaseTags` (`L678`), `triggerPlayerRelease` (`L693`), `getNearestEnemy` (`L836`)
- **Modals & Loop:** `togglePause`/`openWorkbenchFromDraft`/`abandonRun`/`pickUpgrade`/`getRerollCost`/`rerollDraft`/`continueEndless`/`enterDraftPhase` (`L850–913`), `loop` (`L914`), `update` (`L924`), `updatePlayerControls` (`L983`), `updateEnemiesAI` (`L1018`)
- **Physics & Combat:** `updateTopPhysics` (`L1081`), `isAngleInPocket` (`L1351`), `resolveTopCollisions` (`L1359`), `applyClashImpulse` (`L1407`), `applyElementalClashHooks` (`L1562`), `applyBurn`/`applyPoison`/`applyChill` (`L1619–1657`), `detonateOil`/`detonateSmoke` (`L1658–1708`), `computeClashDamage` (`L1709`), `handleClashMilestones` (`L1751`), `radialBlast` (`L1766`), `spawnFrictionSparks` (`L1784`)
- **Hazards, KOs & Render:** `updateUpgradesAndHazards` (`L1803`), `onTopEliminated` (`L2253`), `finishRun` (`L2319`), `triggerScreenFlash`/`spawnParticles`/`spawnDirectionalSparks` (`L2340–2373`), `updateEffects` (`L2374`), `render` (`L2399`), `drawStadium` (`L2476`), export `window.GameEngine` (`L2685`)

### `js/ui.js` (694 lines)
- **DOM Refs & Helpers:** `el()` bindings (`L5–90`), `refreshMeta` (`L113`), `triggerSnap` (`L120`), `selectGarageTab` (`L128`)
- **Garage Workbench:** `renderLoadoutBar` (`L138`), `renderWorkbenchStage` (`L149`), `renderStatRow` (`L300`), `renderGarageGrid` (`L310`)
- **HUD & Modals:** `handleStateChange` (`L407`), `updateHud` (`L438`), `renderDraftCards` (`L491`), `renderUpgradeListInto` (`L523`), `renderWorkbench` (`L546`), `renderSummary` (`L568`), button listeners (`L588–688`)

---

## Conventions & Quick Reference
- **Pixel Renderer:** `GameEngine.render()` draws to offscreen `pixelCanvas` (`pixelScale = 2`, `imageSmoothingEnabled = false`), no `shadowBlur` or gradients; SVGs use `shape-rendering="crispEdges"`.
- **Two-Pass Hazard Layering:** Ground pools (`oil`, `icePatch`, `acid`, `lavaCrater`, `fire`, `mine`, `decoy`, `plasmaRing`, `razorRing`) draw before tops; airborne hazards (`smoke`, `icePillar`, `fireball`, `icicle`, `spark`, `zapArc`) draw after tops.
- **Part Mastery:** Unlocked parts upgrade `LV 1 → LV 5` (`15S / 30S / 50S / 80S`) via `meta.partMastery["<type>:<id>"]`.
- **Loadout & Stadiums:** 7 Chassis (`valkyrie`, `aegis`, `zephyr`, `nova`, `drago` CCW, `phantom`, `anvil`), 5 Tips (`axis`, `rubber_flat`, `ball_bearing`, `spiked_anchor`, `quake_hop`), 4 Disks (`alloy`, `outer_ring`, `flywheel_disk`, `mag_core`), 5 Stadiums (`classic`, `pinball`, `tornado`, `elemental`, `abyss`).
