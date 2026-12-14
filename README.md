# SPINFORGE

A mobile-first **roguelite battle-top arcade game** built on **HTML5 Canvas + Vanilla JavaScript** (zero dependencies, zero build step, PWA & Capacitor ready).

## Quick Start

Open `index.html` directly in any modern desktop or mobile browser—or serve the folder over a local static server.

## Controls

- **Mobile / Touch**:
  - **Drag** anywhere in the stadium to steer your battle top.
  - **Tap** quickly to fire a **Rip Dash** toward the tapped direction.
  - **VENT Button** (bottom HUD) to actively release Smoke, Oil, Fire, Ice, Acid, Mines, or Decoys on demand.
- **Desktop**:
  - **Click & Drag** or **WASD / Arrow Keys** to steer.
  - **Click** or **Spacebar** to fire a **Rip Dash**.
  - **E / Shift / Right-Click** to trigger **Vent / Release** (smoke, oil, fire, ice, etc.).
  - **Esc / P** to open the Pause & Workbench inspector.

## Features

- **Modular Garage & Forge Shards**: Customize your top with **7 Chassis** (including Left-Spin *Drago Vortex*, *Phantom Scythe*, and *Titan Anvil*), **5 Performance Tips**, and **4 Weight Disks** unlocked with Forge Shards earned from every run.
- **5 Rotating Stadium Archetypes**: Battle across *Classic Dish*, *Pinball Pit* (bumper pillars), *Tornado Ridge* (outward center plateau), *Frost & Magma*, and *Abyssal Rim* (6 Ring-Out pockets).
- **Skill-Based Launch**: Time the stadium drop needle for a **Perfect Launch** RPM boost.
- **60 Roguelite Upgrades**: Across 9 categories (including Pyro & Inferno, Venom & Miasma, and Cryo & Mirage) and 4 rarities (Common, Rare, Epic, Legendary), plus coin Rerolls.
- **Boss Waves & Endless Mode**: 10-round campaign with bosses on Rounds 3, 6, and 10, followed by infinite Endless scaling.
- **16-Bit Pixel Art & Chiptune SFX**: Low-res nearest-neighbor pixel renderer, 8×8 SVG sprites, and synthesized chiptune audio.

## Packaging for iOS & Android (Capacitor)

```bash
npm init -y
npm install @capacitor/core @capacitor/cli @capacitor/android @capacitor/ios
npx cap init SPINFORGE com.spinforge.game --web-dir .
npx cap add android
npx cap add ios
npx cap sync
```

See [UPGRADES.md](UPGRADES.md) for the full 60-upgrade catalog and build synergies.
