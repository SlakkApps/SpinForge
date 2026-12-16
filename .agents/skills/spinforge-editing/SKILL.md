---
name: spinforge-editing
description: >-
  Use this skill whenever reading, searching, debugging, or editing the SpinForge codebase.
  Enforces INDEX.md-first lookup and surgical line-range reads to minimize token usage.
---

# SpinForge Editing

## 1. Index-First Lookup
1. Read [INDEX.md](../../../INDEX.md) at the workspace root **first** (it serves as this repo's `PROJECT_INDEX.md`) before opening or searching any source file.
2. Use **Quick "Where to Edit" Map** and **File-by-File Code Map** in `INDEX.md` to pinpoint the target file, symbol, and exact `StartLine`–`EndLine` range.

## 2. Surgical Reads & Targeted Search
- Call `read_file` with tight `StartLine` and `EndLine` bounds (<= 150 lines per read).
- Never whole-file read large files (`style.css`, `js/upgrades.js`, `js/entities.js`, `js/engine.js`, `js/ui.js`) and never re-read unchanged lines already in context.
- If a symbol or anchor is not in `INDEX.md`, run a targeted search (`rg -n <pattern> <file>` or `Select-String`) scoped to the candidate file(s) from `INDEX.md` instead of scanning the entire repo.

## 3. Edit & Minimal Verification
- Apply focused changes with `edit_file`.
- Respect the repo conventions in `INDEX.md`:
  - Zero-build vanilla JS IIFE modules exporting onto `window`.
  - Pixel renderer: offscreen `pixelCanvas` (`pixelScale = 2`, `imageSmoothingEnabled = false`), no `shadowBlur` or gradients; SVGs use `shape-rendering="crispEdges"`.
  - Two-pass hazard layering (ground pools before tops; airborne hazards after tops).
  - Save/Mastery schema: `spinforge_meta_v1` and `meta.partMastery["<type>:<id>"]`.
- Run only the minimal check needed for edited files (e.g., `node --check <edited-js-file>` for JS syntax if Node is available); avoid broad repo scans.

## 4. Keep INDEX.md in Sync
- Immediately after edits that add, rename, or remove symbols or shift line ranges, update the affected entries and line numbers in `INDEX.md` so future lookups stay accurate.
