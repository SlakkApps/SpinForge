# Spinforge Workspace Rules

- **Read `INDEX.md` first** before opening any source file so you know the exact file and line range to inspect.
- **Minimize read tokens:** Always use `read_file` with targeted `StartLine` and `EndLine` ranges from `INDEX.md`. Never read entire `js/*.js` or `style.css` files unless making sweeping cross-file changes.
- **Use the `spinforge-dev` skill** (`.agents/skills/spinforge-dev/SKILL.md`) whenever adding or modifying gameplay, parts, upgrades, visuals, UI, or audio.
- **Keep `INDEX.md` accurate:** If edits add/remove significant lines or new symbols, update the affected line ranges in `INDEX.md`.
- **Visual invariants:** Keep `pixelScale = 2`, crisp nearest-neighbor pixel art (no `shadowBlur` or canvas gradients), `shape-rendering="crispEdges"` on SVGs, and 1:1 visual parity between Garage Top View (`renderAssembledTopSvg`) and battle rendering (`BattleTop.draw`).
