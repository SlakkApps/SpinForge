---
name: spinforge-dev
description: >-
  Token-efficient development runbook for Spinforge. Use whenever modifying
  Spinforge gameplay, parts (chassis/tips/disks), upgrades, mastery, hazards,
  pixel-art visuals, HUD/workbench UI, or chiptune audio.
---

# Spinforge Development Runbook

## 1. Token-Saving Workflow
1. Read `INDEX.md` first (`~74` lines) to locate the exact file and line range.
2. Call `read_file` with `StartLine` and `EndLine` covering only the needed function/section.
3. Make edits directly with `edit_file`.
4. Run verification via [verify.ps1](./scripts/verify.ps1).
5. If edits shifted line numbers significantly or added new symbols, update `INDEX.md` (run `verify.ps1 -Index` to print current landmarks in one call).

## 2. Feature Checklists

### Adding or Editing a Chassis, Tip, or Disk
1. Define/update data in `CHASSIS_LIST`, `TIP_LIST`, or `DISK_LIST` in `js/upgrades.js` (`L657–918`).
2. Wire stat modifiers in `computeStats()` (`js/upgrades.js`).
3. Update both Garage views in `js/upgrades.js`:
   - `renderAssembledTopSvg()` (`L312+`) — top-down ring/blades/bolt.
   - `renderSideProfileSvg()` (`L435+`) — 3-layer side cutaway silhouette.
4. Mirror any top-down Disk/Blade/Mastery visuals 1:1 inside `BattleTop.draw()` (`js/entities.js`, `if (this.diskId)` branch).

### Adding or Editing an Upgrade or Hazard
1. Add the upgrade definition to `UPGRADES` and map its flags in `computeStats()` (`js/upgrades.js`).
2. Implement trigger/collision/reaction hooks in `js/engine.js` (`triggerPlayerDash`, `triggerPlayerRelease`, `applyElementalClashHooks`, or `updateUpgradesAndHazards`).
3. Add/update rendering in `Hazard.draw()` or `BattleTop.draw()` (`js/entities.js`).
4. If adding a new `Hazard` type that should render above battle tops, add its type to `overlayTypes` in `GameEngine.render()` (`js/engine.js`).

### 16-Bit Visual & Layering Rules
- Keep `this.pixelScale = 2` in `GameEngine.resize()` (`js/engine.js`).
- Use solid stepped pixel shapes (`fillRect`, `arc`, `ellipse`) with integer-snapped coordinates and dark `#090a14` outlines; never use `shadowBlur` or canvas gradients.
- Keep `ctx.save()` and `ctx.restore()` strictly balanced in every `draw()` branch.
- Keep `smoke` hazards translucent so tops underneath remain readable.

## 3. Verification
Run the PowerShell verification script (do not rely on `node` or headless `msedge` on this Windows environment):

```powershell
powershell -ExecutionPolicy Bypass -File .agents/skills/spinforge-dev/scripts/verify.ps1
```

Pass `-Index` when you need updated line numbers for `INDEX.md`:

```powershell
powershell -ExecutionPolicy Bypass -File .agents/skills/spinforge-dev/scripts/verify.ps1 -Index
```
