# SPINFORGE — Design & Upgrade Compendium

## 1. Platform Choice & Mobile Porting Path

- **Chosen Stack**: **HTML5 Canvas + Vanilla JavaScript (PWA-ready / Capacitor-ready)** with zero external dependencies or build steps.
- **Why this fits best**:
  - **Mobile-first touch input**: `touch-action: none` on the fullscreen canvas provides responsive thumb-drag steering and tap-to-dash with zero browser scroll lag.
  - **60fps 2D physics & neon VFX**: Custom concave-dish gravity, elastic mass-weighted collisions, hitstop frames, particle sparks, and procedural blade rendering run smoothly on mobile browsers and WebViews.
  - **Instant playability & easy store packaging**: Opens directly from `index.html` today, installs to mobile home screens via `manifest.json`, and wraps cleanly into native iOS/Android binaries using **Capacitor** (`npx cap add android` / `npx cap add ios`).

## 2. Core Arcade Loop & Physics

1. **The Garage (Modular Top Loadout)**: Assemble your top from **7 Chassis** (4 starters + 3 Shard unlockables including Left-Spin *Drago Vortex*), **5 Performance Tips** (*Balanced Axis*, *Rubber Flat*, *Ball Bearing*, *Spiked Anchor*, *Quake Hop*), and **4 Weight Disks** (*Standard Alloy*, *Outer Heavy Ring*, *Gyro Flywheel*, *Mag-Grip Core*). Earn **Forge Shards** after every run (even defeats) to unlock new parts.
2. **Stadium Drop (`3 · 2 · 1 · LET IT RIP!`)**: Time the oscillating launch needle inside the gold sweet spot for a **Perfect Launch** (+20% Max RPM, or +50% + Frenzy with *Overclock Launcher*).
3. **5 Rotating Stadium Archetypes**:
   - **Classic Dish**: Standard concave bowl with 3 Ring-Out Pockets.
   - **Pinball Pit**: 3 high-rebound bumper pillars inside the dish trigger wild ricochet chains.
   - **Tornado Ridge**: Raised center plateau flings tops outward toward the rim pockets.
   - **Frost & Magma**: Slick icy center floor surrounded by a scorching magma outer rim.
   - **Abyssal Rim**: 6 wide Ring-Out Pockets separated by narrow steel bumper posts.
4. **Roguelite Draft**: After clearing each round, choose **1 of 3** upgrades across 4 rarities (Common, Rare, Epic, Legendary) or spend Coins to **Reroll**.
5. **Boss Encounters & Endless Mode**: Face *Colossus Titan* (Round 3), *Inferno Hydra* (Round 6), and *Omega Chronos* (Round 10), then push infinitely into Endless Mode.

---

## 3. Complete Upgrade Catalog (60 Upgrades across 9 Categories)

### Blade & Impact (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Serrated Edge** | Common | 3 | +15% Attack and +5% Crit Chance per stack. |
| **Heavy Rim** | Common | 3 | +22% Mass and +10% Knockback force per stack. |
| **Uppercut Slant** | Rare | 2 | Clashes launch enemies outward +28% harder per stack. |
| **Sawtooth Overdrive** | Rare | 2 | Rip Dash impacts shred +65% bonus RPM and guarantee a Crit. |
| **Juggernaut Core** | Epic | 1 | +45% Mass, +20% Size, +25% Attack; -12% Move Speed. |
| **Meteor Ram** | Epic | 1 | High-velocity impacts deal up to +90% bonus RPM damage & shockwave. |
| **Guillotine Ring** | Legendary | 1 | +25% Crit Chance. Crits deal 2.3x RPM damage & hurl a razor ring. |

### Gyro & Stamina (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Ceramic Bearings** | Common | 3 | Reduces passive spin decay by 18% per stack. |
| **Deep Dish Driver** | Common | 3 | +220 Max RPM per stack. |
| **Kinetic Siphon** | Rare | 2 | Steal +14% of clash RPM damage dealt back as your own spin. |
| **Perpetual Flywheel** | Rare | 2 | Regenerate +18 RPM/sec while moving at high speed. |
| **Second Wind** | Epic | 1 | Once per round, survive a Spin-Out at 38% Max RPM with an explosive blast. |
| **Center Sanctuary** | Epic | 1 | Inside the inner dish ring, gain +35 RPM/sec and +20% Defense. |
| **Eternal Gyro** | Legendary | 1 | +450 Max RPM, -30% Spin Decay, and +15 passive RPM/sec. |

### Fortress & Recoil (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Tungsten Weight Disk** | Common | 3 | +18% Defense and +15% Mass per stack. |
| **Rubberized Bumper** | Common | 3 | -22% Knockback taken and +25% stadium wall bounce. |
| **Spiked Guard** | Rare | 2 | Reflects 40% of enemy clash force back as recoil RPM loss. |
| **Pocket Magnet** | Rare | 2 | Strong inward pull near Ring-Out pockets prevents accidental falls. |
| **Shock Absorber** | Epic | 1 | Reduce clash RPM damage taken by 28% and recharge Dash on hit. |
| **Counter-Spin** | Epic | 1 | Every 3rd clash triggers a counter-pulse that repels nearby foes. |
| **Aegis Shell** | Legendary | 1 | Recharging barrier (8s CD) blocks 1 clash completely & blasts foes. |

### Elemental & Aura (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Friction Sparks** | Common | 3 | Clashes launch homing ember sparks that chip enemy RPM. |
| **Blaze Trail** | Common | 3 | Leave burning fire pools while dashing or moving at top speed. |
| **Static Coil** | Rare | 2 | Periodically zap nearby foes for RPM damage and a micro-jolt. |
| **Frost Aura** | Rare | 2 | Chilling field slows nearby enemies and weakens their knockback. |
| **Plasma Nova** | Epic | 1 | Every Rip Dash unleashes an expanding plasma ring that burns RPM. |
| **Gravity Well** | Epic | 1 | Pulls rivals slightly toward your orbit and stabilizes your dish grip. |
| **Supernova Core** | Legendary | 1 | Every 4th clash erupts in a solar explosion that hurls all rivals. |

### Velocity & Mobility (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Turbo Tip** | Common | 3 | +18% Top Speed and +22% Acceleration per stack. |
| **Quick Rip** | Common | 3 | -20% Rip Dash Cooldown per stack. |
| **Rail Rider** | Rare | 2 | Skimming the outer rim charges speed & empowers your next clash. |
| **Twin Boost** | Rare | 1 | Gain +1 extra Rip Dash charge (2 total). |
| **Phantom Phase** | Epic | 1 | Rip Dash grants brief recoil immunity and leaves a shockwave. |
| **Ricochet Master** | Epic | 1 | Rim wall bounces grant +65% Speed and +40% Attack for 1.8s. |
| **Hyperdrive** | Legendary | 1 | +30% Speed, +1 Dash charge, -25% Cooldown, and warp-burst dashes. |

### Tech & Roguelite (7)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Scrap Magnet** | Common | 3 | +35% Coins earned from KOs and Ring-Outs per stack. |
| **Orbital Mini-Top** | Common | 3 | +1 orbiting mini-top drone that chips enemy RPM on contact. |
| **Overclock Launcher** | Rare | 1 | Perfect Launch grants +50% RPM and 6s of Frenzy (+30% Atk & Spd). |
| **Vortex Mines** | Rare | 2 | Periodically deploy magnetic mines that blast enemies on contact. |
| **Twin Satellites** | Epic | 1 | Deploy 2 laser satellites that zap and repel foes around you. |
| **Berserker Chip** | Epic | 1 | Gain up to +60% Attack and +35% Speed as your RPM gets lower. |
| **Golden Ratio** | Legendary | 1 | +2% Attack, +2% Defense, and +15 Max RPM per 10 Coins held. |

### Pyro & Inferno (6)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Cinder Slick** | Common | 3 | Leak oil puddles that ruin enemy traction. Fire ignites oil into blasts! |
| **Dragon's Breath** | Rare | 2 | Rip Dash unleashes a 5-fireball cone that scorches RPM and applies Burn. |
| **Magma Crust** | Rare | 2 | Clashes apply Molten Burn. Burning rivals erupt into lava sparks on KO. |
| **Firewhirl** | Epic | 1 | 4 orbiting flame wisps scorch foes and ignite nearby Oil or Smoke clouds. |
| **Brimstone Mortar** | Epic | 1 | Every 3.2s bombards a distant foe, leaving a burning lava crater. |
| **Phoenix Pinion** | Legendary | 1 | Burn ticks 2x faster & heals you 30%. Below 25% RPM triggers Phoenix Rebirth! |

### Venom & Miasma (6)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Toxic Spindle** | Common | 3 | Clashes inject stacking Poison that drains RPM/sec & shreds Defense. |
| **Smoke Bomb** | Common | 3 | Rip Dash drops a smoke cloud that Blinds foes & grants +35% Crit inside. |
| **Acidic Rim** | Rare | 2 | Clashes spill bubbling acid pools that melt traction and corrode RPM. |
| **Choking Miasma** | Rare | 2 | Leave drifting toxic smog clouds that Poison and Blind pursuing foes. |
| **Plague Sporeburst** | Epic | 1 | Every 4th Poison stack detonates a spore wave spreading Poison & knockback. |
| **Noxious Ignition** | Legendary | 1 | Smoke clouds turn volatile—Fire, Sparks, or Rip Dash triggers chain blasts! |

### Cryo & Mirage (6)
| Upgrade | Rarity | Max Stacks | Effect |
| :--- | :--- | :---: | :--- |
| **Rime Shards** | Common | 3 | Clashes spray piercing pixel icicles that chip RPM and Chill foes. |
| **Black Ice** | Rare | 2 | Lay slick frozen ice sheets that strip enemy friction toward pockets. |
| **Permafrost Shatter** | Rare | 2 | Crits or Dashes on Chilled/Frozen foes SHATTER for massive RPM burst. |
| **Mirage Mist** | Epic | 1 | Rip Dash leaves a spinning mist Decoy Top that taunts foes & explodes. |
| **Glacier Spike** | Epic | 1 | Periodically raise a solid pixel Ice Pillar bumper that chills & bounces foes. |
| **Absolute Zero** | Legendary | 1 | Chill builds Frostbite—at 100% enemies FREEZE SOLID (+80% knockback taken)! |

---

## 4. Signature Build Synergies

- **Pinball Assassin**: *Ricochet Master* + *Rubberized Bumper* + *Rail Rider* + *Meteor Ram* — slam walls at breakneck speed and ricochet into one-shot Ring-Outs.
- **Unmovable Fortress**: *Aegis Core* + *Center Sanctuary* + *Spiked Guard* + *Eternal Gyro* — camp the center dish and drain attackers through recoil and stamina superiority.
- **Dash Storm**: *Twin Boost* + *Hyperdrive* + *Sawtooth Overdrive* + *Plasma Nova* — chain guaranteed-crit Rip Dashes that erupt in plasma rings.
- **Drone Swarm**: *Orbital Mini-Top* (x3) + *Twin Satellites* + *Static Coil* + *Gravity Well* — pull enemies into a blender of orbiting hardware and lightning arcs.
- **Arsonist**: *Cinder Slick* + *Dragon's Breath* + *Firewhirl* + *Phoenix Pinion* — coat the dish in oil, ignite explosive chain reactions, and heal off burning rivals.
- **Plague Doctor**: *Toxic Spindle* + *Choking Miasma* + *Plague Sporeburst* + *Noxious Ignition* — blind and corrode enemies in toxic smog, then detonate every smoke cloud into gas blasts.
- **Glacier Slider**: *Black Ice* + *Rime Shards* + *Permafrost Shatter* + *Absolute Zero* — freeze rivals into solid ice cubes and smash them straight out of a Ring-Out pocket.
- **Smoke & Mirrors**: *Smoke Bomb* + *Mirage Mist* + *Phantom Phase* + *Guillotine Ring* — vanish behind decoy tops, bait enemy dashes, and land 2.3x smoke-boosted crits.
