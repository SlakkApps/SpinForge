(function () {
  'use strict';

  // 8x8 pixel art sprites using '.' (empty), '1' (primary color), '2' (highlight/light), '3' (dark/accent)
  const PIXEL_SPRITES = {
    blade: [
      '......22',
      '.....212',
      '....211.',
      '...211..',
      '.3.11...',
      '..31....',
      '.3.3....',
      '3.......'
    ],
    gear: [
      '..1..1..',
      '.121121.',
      '11233211',
      '.13..31.',
      '.13..31.',
      '11233211',
      '.121121.',
      '..1..1..'
    ],
    impact: [
      '....2...',
      '.2..1..2',
      '..12221.',
      '.2123212',
      '..12221.',
      '.2..1..2',
      '....2...',
      '........'
    ],
    gyro: [
      '..2222..',
      '.211112.',
      '21322312',
      '212..212',
      '21322312',
      '.211112.',
      '..1331..',
      '...33...'
    ],
    siphon: [
      '..2222..',
      '.2....2.',
      '2..11..2',
      '2.1221..',
      '..1221.2',
      '2..11..2',
      '.2....2.',
      '..2222..'
    ],
    shield: [
      '.112211.',
      '12222111',
      '12111131',
      '12122131',
      '11122131',
      '.111133.',
      '..1133..',
      '...33...'
    ],
    magnet: [
      '.11..11.',
      '.22..22.',
      '.11..11.',
      '.11..11.',
      '.11..11.',
      '.111111.',
      '..1111..',
      '........'
    ],
    flame: [
      '....2...',
      '...21...',
      '..2112..',
      '.112211.',
      '11222211',
      '11233211',
      '.113311.',
      '..1111..'
    ],
    bolt: [
      '....22..',
      '...22...',
      '..211...',
      '.211122.',
      '...211..',
      '..211...',
      '.22.....',
      '.2......'
    ],
    frost: [
      '...2.2..',
      '.2.1.1.2',
      '..21212.',
      '21123211',
      '..21212.',
      '.2.1.1.2',
      '...2.2..',
      '........'
    ],
    nova: [
      '...22...',
      '.1.22.1.',
      '..2112..',
      '22133122',
      '22133122',
      '..2112..',
      '.1.22.1.',
      '...22...'
    ],
    dash: [
      '...11...',
      '....11..',
      '2222111.',
      '.1112222',
      '2222111.',
      '....11..',
      '...11...',
      '........'
    ],
    drone: [
      '...22...',
      '..2112..',
      '2.1331.2',
      '11122111',
      '2.1331.2',
      '..2112..',
      '...22...',
      '........'
    ],
    mine: [
      '1..22..1',
      '.113311.',
      '.132231.',
      '23211232',
      '23211232',
      '.132231.',
      '.113311.',
      '1..22..1'
    ],
    crown: [
      '........',
      '2..22..2',
      '12.11.21',
      '11211211',
      '11122111',
      '13111131',
      '11111111',
      '........'
    ],
    coin: [
      '..2222..',
      '.211112.',
      '21122112',
      '21122112',
      '21122112',
      '21122112',
      '.211112.',
      '..1111..'
    ],
    poison: [
      '..2222..',
      '.211112.',
      '21322312',
      '21111112',
      '.213312.',
      '..2112..',
      '..1..1..',
      '........'
    ],
    smoke: [
      '..22....',
      '.2112.2.',
      '21112112',
      '11221111',
      '.111131.',
      '..3113..',
      '.3......',
      '........'
    ],
    ice: [
      '...22...',
      '..2112..',
      '.212212.',
      '21233212',
      '21233212',
      '.212212.',
      '..2112..',
      '...22...'
    ],
    acid: [
      '..2..2..',
      '.21..12.',
      '..1221..',
      '.121121.',
      '12133121',
      '11111111',
      '.311113.',
      '..3333..'
    ],
    magma: [
      '..3333..',
      '.311113.',
      '31221113',
      '31213213',
      '31112213',
      '.312113.',
      '..3333..',
      '........'
    ],
    oil: [
      '...2....',
      '..212...',
      '.11111..',
      '1121111.',
      '1111311.',
      '1311311.',
      '.13331..',
      '..111...'
    ],
    phoenix: [
      '2..22..2',
      '12.11.21',
      '21222212',
      '.213312.',
      '..2112..',
      '.1.22.1.',
      '3..11..3',
      '...33...'
    ]
  };

  const RARITY_PALETTES = {
    common: { '1': '#94a3b8', '2': '#e2e8f0', '3': '#475569' },
    rare: { '1': '#38bdf8', '2': '#e0f2fe', '3': '#0284c7' },
    epic: { '1': '#c084fc', '2': '#f3e8ff', '3': '#7e22ce' },
    legendary: { '1': '#fbbf24', '2': '#fef9c3', '3': '#d97706' }
  };

  function renderPixelIcon(iconKey, rarity = 'common', className = 'pixel-svg-icon') {
    const grid = PIXEL_SPRITES[iconKey] || PIXEL_SPRITES.gear;
    const pal = RARITY_PALETTES[rarity] || RARITY_PALETTES.common;
    let rects = '';
    for (let y = 0; y < 8; y++) {
      const row = grid[y];
      for (let x = 0; x < 8; x++) {
        const ch = row[x];
        if (ch !== '.' && pal[ch]) {
          rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${pal[ch]}"/>`;
        }
      }
    }
    return `<svg class="${className}" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
  }

  function renderChassisPreviewSvg(c, isSelected = false) {
    const cx = 16;
    const cy = 16;
    let blades = '';
    for (let i = 0; i < c.bladeCount; i++) {
      const deg = (i / c.bladeCount) * 360;
      let shape = '';
      if (c.bladeStyle === 'scythe') {
        shape = `
          <rect x="20" y="12" width="10" height="6" fill="#090a14"/>
          <rect x="25" y="10" width="5" height="4" fill="#090a14"/>
          <rect x="21" y="13" width="8" height="4" fill="${c.accent}"/>
          <rect x="26" y="11" width="3" height="3" fill="#ffffff"/>
        `;
      } else if (c.bladeStyle === 'hex') {
        shape = `
          <rect x="22" y="11" width="7" height="10" fill="#090a14"/>
          <rect x="23" y="12" width="5" height="8" fill="${c.accent}"/>
          <rect x="25" y="13" width="2" height="4" fill="#ffffff"/>
        `;
      } else if (c.bladeStyle === 'turbine') {
        shape = `
          <rect x="21" y="12" width="8" height="7" fill="#090a14"/>
          <rect x="22" y="13" width="6" height="4" fill="${c.accent}"/>
          <rect x="26" y="11" width="3" height="3" fill="${c.color}"/>
        `;
      } else {
        shape = `
          <rect x="21" y="13" width="9" height="6" fill="#090a14"/>
          <rect x="22" y="14" width="7" height="4" fill="${c.accent}"/>
          <rect x="27" y="15" width="2" height="2" fill="#ffffff"/>
        `;
      }
      blades += `<g transform="rotate(${deg} ${cx} ${cy})">${shape}</g>`;
    }

    const spinCls = isSelected ? (c.spinDir === -1 ? 'spin-ccw' : 'spin-cw') : 'spin-idle';
    return `<svg class="chassis-preview-svg ${spinCls}" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">
      <g>
        ${blades}
        <circle cx="${cx}" cy="${cy}" r="10" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="8" fill="#1b223d"/>
        <circle cx="${cx}" cy="${cy}" r="6" fill="${c.color}"/>
        <circle cx="${cx}" cy="${cy}" r="3" fill="#090a14"/>
        <rect x="14" y="14" width="4" height="4" fill="#ffffff"/>
        <rect x="14" y="15" width="4" height="2" fill="#090a14"/>
        <rect x="14" y="14" width="2" height="1" fill="#ffffff"/>
      </g>
    </svg>`;
  }

  function renderAssembledTopSvg(c, disk, isSpinning = true, mastery = null) {
    const cx = 24;
    const cy = 24;
    const dId = disk ? disk.id : 'alloy';
    const cLvl = Math.max(1, Math.min(5, (mastery && mastery.chassis) || 1));
    const dLvl = Math.max(1, Math.min(5, (mastery && mastery.disk) || 1));
    const tLvl = Math.max(1, Math.min(5, (mastery && mastery.tip) || 1));
    const totalM = cLvl + dLvl + tLvl;

    // Weight Disk under-ring rendered beneath chassis blades
    let diskUnder = '';
    if (dId === 'outer_ring') {
      let lugs = '';
      for (let i = 0; i < 4; i++) {
        lugs += `<rect x="21" y="2" width="6" height="4" fill="#fed7aa" transform="rotate(${i * 90} ${cx} ${cy})"/>`;
      }
      diskUnder = `
        <circle cx="${cx}" cy="${cy}" r="21" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="20" fill="#7c2d12"/>
        <circle cx="${cx}" cy="${cy}" r="18" fill="#fb923c"/>
        <circle cx="${cx}" cy="${cy}" r="14" fill="#090a14"/>
        ${lugs}
      `;
    } else if (dId === 'flywheel_disk') {
      let vents = '';
      for (let i = 0; i < 6; i++) {
        vents += `<rect x="22" y="5" width="4" height="4" fill="#065f46" transform="rotate(${i * 60} ${cx} ${cy})"/>`;
      }
      diskUnder = `
        <circle cx="${cx}" cy="${cy}" r="19" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="18" fill="#065f46"/>
        <circle cx="${cx}" cy="${cy}" r="16" fill="#34d399"/>
        ${vents}
        <circle cx="${cx}" cy="${cy}" r="13" fill="#090a14"/>
      `;
    } else if (dId === 'mag_core') {
      let poles = '';
      for (let i = 0; i < 4; i++) {
        poles += `
          <rect x="21" y="5" width="6" height="4" fill="#c084fc" transform="rotate(${i * 90 + 45} ${cx} ${cy})"/>
          <rect x="23" y="6" width="2" height="2" fill="#f3e8ff" transform="rotate(${i * 90 + 45} ${cx} ${cy})"/>
        `;
      }
      diskUnder = `
        <circle cx="${cx}" cy="${cy}" r="19" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="18" fill="#581c87"/>
        <circle cx="${cx}" cy="${cy}" r="16" fill="#9333ea"/>
        ${poles}
        <circle cx="${cx}" cy="${cy}" r="13" fill="#090a14"/>
      `;
    } else {
      diskUnder = `
        <circle cx="${cx}" cy="${cy}" r="18" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="17" fill="#475569"/>
        <circle cx="${cx}" cy="${cy}" r="15" fill="#94a3b8"/>
        <circle cx="${cx}" cy="${cy}" r="13" fill="#090a14"/>
      `;
    }

    let blades = '';
    for (let i = 0; i < c.bladeCount; i++) {
      const deg = (i / c.bladeCount) * 360;
      let shape = '';
      if (c.bladeStyle === 'scythe') {
        shape = `
          <rect x="30" y="19" width="13" height="8" fill="#090a14"/>
          <rect x="36" y="16" width="7" height="5" fill="#090a14"/>
          <rect x="31" y="20" width="11" height="6" fill="${c.accent}"/>
          <rect x="37" y="17" width="5" height="4" fill="#ffffff"/>
        `;
      } else if (c.bladeStyle === 'hex') {
        shape = `
          <rect x="32" y="18" width="9" height="12" fill="#090a14"/>
          <rect x="33" y="19" width="7" height="10" fill="${c.accent}"/>
          <rect x="36" y="20" width="3" height="6" fill="#ffffff"/>
        `;
      } else if (c.bladeStyle === 'turbine') {
        shape = `
          <rect x="31" y="19" width="11" height="9" fill="#090a14"/>
          <rect x="32" y="20" width="9" height="6" fill="${c.accent}"/>
          <rect x="37" y="17" width="4" height="4" fill="${c.color}"/>
        `;
      } else {
        shape = `
          <rect x="31" y="20" width="12" height="8" fill="#090a14"/>
          <rect x="32" y="21" width="10" height="6" fill="${c.accent}"/>
          <rect x="38" y="22" width="3" height="3" fill="#ffffff"/>
        `;
      }
      blades += `<g transform="rotate(${deg} ${cx} ${cy})">${shape}</g>`;
    }

    const boltFill = cLvl >= 5 ? '#ffd43b' : (cLvl === 4 ? '#e9d5ff' : (cLvl >= 2 ? '#e0f2fe' : '#ffffff'));
    const masterGlint = (cLvl >= 5 || totalM >= 12)
      ? `
        <rect x="23" y="2" width="2" height="2" fill="#ffd43b"/>
        <rect x="23" y="44" width="2" height="2" fill="#ffd43b"/>
        <rect x="2" y="23" width="2" height="2" fill="#ffd43b"/>
        <rect x="44" y="23" width="2" height="2" fill="#ffd43b"/>
      `
      : '';
    const rimRing = cLvl >= 2
      ? `<circle cx="${cx}" cy="${cy}" r="11.5" fill="none" stroke="${cLvl >= 5 ? '#ffd43b' : (cLvl === 4 ? '#c084fc' : '#bae6fd')}" stroke-width="1" opacity="0.75"/>`
      : '';

    const spinCls = isSpinning ? (c.spinDir === -1 ? 'spin-ccw' : 'spin-cw') : 'spin-idle';
    return `<svg class="wb-top-svg ${spinCls}" viewBox="0 0 48 48" shape-rendering="crispEdges" aria-hidden="true">
      <g>
        ${diskUnder}
        ${blades}
        <circle cx="${cx}" cy="${cy}" r="13" fill="#090a14"/>
        <circle cx="${cx}" cy="${cy}" r="11" fill="#1b223d"/>
        ${rimRing}
        <circle cx="${cx}" cy="${cy}" r="8" fill="${c.color}"/>
        <circle cx="${cx}" cy="${cy}" r="4" fill="#090a14"/>
        <rect x="21" y="21" width="6" height="6" fill="${boltFill}"/>
        <rect x="21" y="23" width="6" height="2" fill="#090a14"/>
        <rect x="21" y="21" width="3" height="2" fill="#ffffff"/>
        ${masterGlint}
      </g>
    </svg>`;
  }

  function renderSideProfileSvg(c, disk, tip, opts = {}) {
    const exploded = Boolean(opts.exploded);
    const activeLayer = opts.activeLayer || '';
    const snapLayer = opts.snapLayer || '';
    const mastery = opts.mastery || {};
    const cLvl = Math.max(1, Math.min(5, mastery.chassis || 1));
    const dLvl = Math.max(1, Math.min(5, mastery.disk || 1));
    const tLvl = Math.max(1, Math.min(5, mastery.tip || 1));
    const dId = disk ? disk.id : 'alloy';
    const tId = tip ? tip.id : 'axis';

    const layerCls = (name) => {
      let cls = `wb-layer wb-layer-${name}`;
      if (activeLayer === name) cls += ' is-active';
      if (snapLayer === name) cls += ' is-snap';
      return cls;
    };

    // Layer 1: Chassis Side Profile (centered x=40, y=13..28)
    let chassisBody = '';
    if (c.bladeStyle === 'scythe') {
      chassisBody = `
        <rect x="12" y="18" width="56" height="7" fill="#090a14"/>
        <rect x="10" y="15" width="9" height="6" fill="#090a14"/>
        <rect x="61" y="15" width="9" height="6" fill="#090a14"/>
        <rect x="20" y="19" width="40" height="7" fill="#1b223d"/>
        <rect x="14" y="19" width="52" height="4" fill="${c.color}"/>
        <rect x="11" y="16" width="7" height="4" fill="${c.accent}"/>
        <rect x="62" y="16" width="7" height="4" fill="${c.accent}"/>
        <rect x="11" y="16" width="2" height="2" fill="#ffffff"/>
        <rect x="67" y="16" width="2" height="2" fill="#ffffff"/>
      `;
    } else if (c.bladeStyle === 'hex') {
      const heavyExtra = (c.mass || 1) >= 1.4;
      const wx = heavyExtra ? 12 : 15;
      const ww = heavyExtra ? 56 : 50;
      chassisBody = `
        <rect x="${wx}" y="16" width="${ww}" height="12" fill="#090a14"/>
        <rect x="${wx + 2}" y="17" width="${ww - 4}" height="10" fill="#1b223d"/>
        <rect x="${wx + 2}" y="18" width="${ww - 4}" height="6" fill="${c.color}"/>
        <rect x="${wx + 4}" y="18" width="4" height="7" fill="${c.accent}"/>
        <rect x="${wx + ww - 8}" y="18" width="4" height="7" fill="${c.accent}"/>
        <rect x="33" y="17" width="14" height="4" fill="${c.accent}"/>
        <rect x="36" y="17" width="8" height="2" fill="#ffffff"/>
      `;
    } else if (c.bladeStyle === 'turbine') {
      chassisBody = `
        <rect x="14" y="18" width="52" height="9" fill="#090a14"/>
        <rect x="16" y="19" width="48" height="7" fill="#1b223d"/>
        <rect x="15" y="19" width="50" height="4" fill="${c.color}"/>
        <rect x="16" y="23" width="48" height="2" fill="${c.accent}"/>
        <rect x="21" y="20" width="4" height="3" fill="#090a14"/>
        <rect x="29" y="20" width="4" height="3" fill="#090a14"/>
        <rect x="47" y="20" width="4" height="3" fill="#090a14"/>
        <rect x="55" y="20" width="4" height="3" fill="#090a14"/>
      `;
    } else {
      chassisBody = `
        <rect x="14" y="18" width="52" height="9" fill="#090a14"/>
        <rect x="16" y="19" width="48" height="7" fill="#1b223d"/>
        <rect x="15" y="19" width="50" height="4" fill="${c.color}"/>
        <rect x="19" y="23" width="42" height="2" fill="${c.accent}"/>
        <rect x="16" y="19" width="4" height="2" fill="#ffffff"/>
        <rect x="60" y="19" width="4" height="2" fill="#ffffff"/>
      `;
    }

    const boltTopFill = cLvl >= 5 ? '#ffd43b' : (cLvl === 4 ? '#e9d5ff' : (cLvl >= 2 ? '#e0f2fe' : '#f8fafc'));
    const chassisTrim = cLvl >= 4
      ? `<rect x="20" y="18" width="40" height="1" fill="${cLvl >= 5 ? '#ffd43b' : '#c084fc'}"/>`
      : '';
    const chassisLayer = `
      <g class="${layerCls('chassis')}">
        <rect x="33" y="12" width="14" height="6" fill="#090a14"/>
        <rect x="34" y="13" width="12" height="5" fill="${boltTopFill}"/>
        <rect x="34" y="15" width="12" height="2" fill="#090a14"/>
        <rect x="35" y="13" width="4" height="2" fill="${c.color}"/>
        ${chassisBody}
        ${chassisTrim}
        <rect x="30" y="25" width="20" height="3" fill="#090a14"/>
        <rect x="32" y="25" width="16" height="2" fill="#475569"/>
        <line x1="69" y1="21" x2="77" y2="21" stroke="${c.color}" stroke-width="1" class="wb-callout-line"/>
      </g>
    `;

    // Layer 2: Weight Disk Side Profile (y=29..37)
    let diskBody = '';
    let diskAccent = '#94a3b8';
    if (dId === 'outer_ring') {
      diskAccent = '#fb923c';
      diskBody = `
        <rect x="16" y="29" width="48" height="8" fill="#090a14"/>
        <rect x="22" y="30" width="36" height="6" fill="#7c2d12"/>
        <rect x="17" y="30" width="10" height="6" fill="#fb923c"/>
        <rect x="53" y="30" width="10" height="6" fill="#fb923c"/>
        <rect x="18" y="30" width="8" height="2" fill="#fed7aa"/>
        <rect x="54" y="30" width="8" height="2" fill="#fed7aa"/>
        <rect x="27" y="31" width="26" height="4" fill="#9a3412"/>
      `;
    } else if (dId === 'flywheel_disk') {
      diskAccent = '#34d399';
      diskBody = `
        <rect x="20" y="29" width="40" height="8" fill="#090a14"/>
        <rect x="21" y="30" width="38" height="6" fill="#34d399"/>
        <rect x="21" y="30" width="38" height="2" fill="#a7f3d0"/>
        <rect x="25" y="31" width="3" height="4" fill="#065f46"/>
        <rect x="32" y="31" width="3" height="4" fill="#065f46"/>
        <rect x="45" y="31" width="3" height="4" fill="#065f46"/>
        <rect x="52" y="31" width="3" height="4" fill="#065f46"/>
      `;
    } else if (dId === 'mag_core') {
      diskAccent = '#c084fc';
      diskBody = `
        <rect x="21" y="29" width="38" height="8" fill="#090a14"/>
        <rect x="22" y="30" width="36" height="6" fill="#581c87"/>
        <rect x="23" y="31" width="8" height="4" fill="#c084fc"/>
        <rect x="49" y="31" width="8" height="4" fill="#c084fc"/>
        <rect x="25" y="32" width="3" height="2" fill="#f3e8ff"/>
        <rect x="52" y="32" width="3" height="2" fill="#f3e8ff"/>
        <rect x="33" y="31" width="14" height="4" fill="#7e22ce"/>
      `;
    } else {
      diskBody = `
        <rect x="22" y="29" width="36" height="8" fill="#090a14"/>
        <rect x="23" y="30" width="34" height="6" fill="#94a3b8"/>
        <rect x="23" y="30" width="34" height="2" fill="#e2e8f0"/>
        <rect x="23" y="34" width="34" height="2" fill="#475569"/>
      `;
    }
    const diskTrim = dLvl >= 4
      ? `<rect x="23" y="29" width="34" height="1" fill="${dLvl >= 5 ? '#ffd43b' : '#c084fc'}"/>`
      : '';
    const diskLayer = `
      <g class="${layerCls('disk')}">
        ${diskBody}
        ${diskTrim}
        <line x1="65" y1="33" x2="77" y2="33" stroke="${diskAccent}" stroke-width="1" class="wb-callout-line"/>
      </g>
    `;

    // Layer 3: Performance Tip Side Profile (y=38..55)
    let tipBody = '';
    let tipAccent = '#94a3b8';
    if (tId === 'rubber_flat') {
      tipAccent = '#ff3864';
      tipBody = `
        <rect x="32" y="38" width="16" height="10" fill="#090a14"/>
        <rect x="33" y="39" width="14" height="8" fill="#475569"/>
        <rect x="29" y="47" width="22" height="8" fill="#090a14"/>
        <rect x="30" y="48" width="20" height="6" fill="#ff3864"/>
        <rect x="31" y="48" width="18" height="2" fill="#fda4af"/>
        <rect x="34" y="52" width="3" height="2" fill="#090a14"/>
        <rect x="43" y="52" width="3" height="2" fill="#090a14"/>
      `;
    } else if (tId === 'ball_bearing') {
      tipAccent = '#34d399';
      tipBody = `
        <rect x="33" y="38" width="14" height="10" fill="#090a14"/>
        <rect x="34" y="39" width="12" height="8" fill="#64748b"/>
        <rect x="35" y="40" width="4" height="6" fill="#cbd5e1"/>
        <circle cx="40" cy="51" r="5" fill="#090a14"/>
        <circle cx="40" cy="51" r="4" fill="#34d399"/>
        <rect x="38" y="49" width="2" height="2" fill="#ffffff"/>
      `;
    } else if (tId === 'spiked_anchor') {
      tipAccent = '#38f0ff';
      tipBody = `
        <rect x="30" y="38" width="20" height="10" fill="#090a14"/>
        <rect x="31" y="39" width="18" height="8" fill="#0c4a6e"/>
        <rect x="32" y="40" width="16" height="3" fill="#38f0ff"/>
        <rect x="31" y="48" width="4" height="7" fill="#090a14"/>
        <rect x="38" y="48" width="4" height="7" fill="#090a14"/>
        <rect x="45" y="48" width="4" height="7" fill="#090a14"/>
        <rect x="32" y="48" width="2" height="6" fill="#38f0ff"/>
        <rect x="39" y="48" width="2" height="6" fill="#e0f2fe"/>
        <rect x="46" y="48" width="2" height="6" fill="#38f0ff"/>
      `;
    } else if (tId === 'quake_hop') {
      tipAccent = '#ffd43b';
      tipBody = `
        <rect x="33" y="38" width="14" height="11" fill="#090a14"/>
        <rect x="35" y="39" width="10" height="2" fill="#ffd43b"/>
        <rect x="37" y="41" width="6" height="2" fill="#854d0e"/>
        <rect x="35" y="43" width="10" height="2" fill="#ffd43b"/>
        <rect x="37" y="45" width="6" height="2" fill="#854d0e"/>
        <rect x="35" y="47" width="10" height="2" fill="#ffd43b"/>
        <rect x="31" y="49" width="18" height="6" fill="#090a14"/>
        <rect x="32" y="50" width="16" height="4" fill="#fbbf24"/>
        <rect x="33" y="50" width="14" height="2" fill="#fef08a"/>
      `;
    } else {
      tipBody = `
        <rect x="32" y="38" width="16" height="7" fill="#090a14"/>
        <rect x="33" y="39" width="14" height="5" fill="#94a3b8"/>
        <rect x="34" y="40" width="5" height="3" fill="#e2e8f0"/>
        <rect x="35" y="45" width="10" height="6" fill="#090a14"/>
        <rect x="36" y="45" width="8" height="5" fill="#64748b"/>
        <rect x="37" y="51" width="6" height="4" fill="#090a14"/>
        <rect x="38" y="51" width="4" height="3" fill="#cbd5e1"/>
      `;
    }
    const tipTrim = tLvl >= 4
      ? `<rect x="33" y="38" width="14" height="1" fill="${tLvl >= 5 ? '#ffd43b' : '#c084fc'}"/>`
      : '';
    const tipLayer = `
      <g class="${layerCls('tip')}">
        ${tipBody}
        ${tipTrim}
        <line x1="54" y1="47" x2="77" y2="47" stroke="${tipAccent}" stroke-width="1" class="wb-callout-line"/>
      </g>
    `;

    return `<svg class="wb-side-svg${exploded ? ' is-exploded' : ''}" viewBox="0 0 80 64" shape-rendering="crispEdges" aria-hidden="true">
      <ellipse cx="40" cy="57" rx="18" ry="2.5" fill="#05060d" opacity="0.85"/>
      <line x1="6" y1="57" x2="74" y2="57" stroke="#1e2645" stroke-width="1"/>
      <line x1="40" y1="7" x2="40" y2="55" stroke="#38f0ff" stroke-width="1" stroke-dasharray="2 2" class="wb-axle-line"/>
      ${tipLayer}
      ${diskLayer}
      ${chassisLayer}
    </svg>`;
  }

  const CHASSIS_LIST = [
    {
      id: 'valkyrie',
      name: 'Valkyrie',
      archetype: 'ATTACK',
      tag: '3-BLADE CRIT',
      cost: 0,
      color: '#ff3864',
      accent: '#ffb3c6',
      bladeCount: 3,
      bladeStyle: 'scythe',
      maxRpm: 1120,
      mass: 1.0,
      attack: 1.24,
      speed: 1.12,
      defense: 0.92,
      critChance: 0.12,
      spinDir: 1,
      desc: 'Tri-blade striker built for explosive knockback and critical clashes.'
    },
    {
      id: 'aegis',
      name: 'Aegis',
      archetype: 'DEFENSE',
      tag: '6-WALL TANK',
      cost: 0,
      color: '#38f0ff',
      accent: '#bdf6ff',
      bladeCount: 6,
      bladeStyle: 'hex',
      maxRpm: 1220,
      mass: 1.28,
      attack: 0.96,
      speed: 0.94,
      defense: 1.28,
      critChance: 0.06,
      spinDir: 1,
      desc: 'Heavy armored bastion that shrugs off hits and dominates the center.'
    },
    {
      id: 'zephyr',
      name: 'Zephyr',
      archetype: 'STAMINA',
      tag: '5-FIN GYRO',
      cost: 0,
      color: '#34d399',
      accent: '#a7f3d0',
      bladeCount: 5,
      bladeStyle: 'turbine',
      maxRpm: 1460,
      mass: 0.92,
      attack: 0.95,
      speed: 1.15,
      defense: 1.0,
      critChance: 0.08,
      spinDir: 1,
      desc: 'Precision bearing turbine with huge RPM reserves and razor-low drag.'
    },
    {
      id: 'nova',
      name: 'Nova',
      archetype: 'BALANCE',
      tag: '4-STAR ALL',
      cost: 0,
      color: '#ffd43b',
      accent: '#fff3bf',
      bladeCount: 4,
      bladeStyle: 'star',
      maxRpm: 1260,
      mass: 1.06,
      attack: 1.08,
      speed: 1.08,
      defense: 1.08,
      critChance: 0.10,
      spinDir: 1,
      desc: 'Versatile all-rounder with balanced knockback, speed, and spin economy.'
    },
    {
      id: 'drago',
      name: 'Drago',
      archetype: 'LEFT-SPIN',
      tag: '↺ SPIN STEAL',
      cost: 30,
      color: '#c084fc',
      accent: '#f3e8ff',
      bladeCount: 3,
      bladeStyle: 'scythe',
      maxRpm: 1180,
      mass: 1.04,
      attack: 1.10,
      speed: 1.10,
      defense: 1.0,
      critChance: 0.10,
      spinDir: -1,
      spinSteal: 0.14,
      desc: 'Counter-rotating dragon chassis. Built-in +14% Spin Steal on clashes.'
    },
    {
      id: 'phantom',
      name: 'Phantom',
      archetype: 'ASSASSIN',
      tag: '2-BLADE 24% CRIT',
      cost: 45,
      color: '#f472b6',
      accent: '#fbcfe8',
      bladeCount: 2,
      bladeStyle: 'scythe',
      maxRpm: 1060,
      mass: 0.85,
      attack: 1.22,
      speed: 1.28,
      defense: 0.85,
      critChance: 0.24,
      spinDir: 1,
      desc: 'Featherweight dual-scythe speedster with 24% base Crit Chance.'
    },
    {
      id: 'anvil',
      name: 'Titan Anvil',
      archetype: 'HEAVY',
      tag: '8-WALL TITAN',
      cost: 60,
      color: '#fb923c',
      accent: '#fed7aa',
      bladeCount: 8,
      bladeStyle: 'hex',
      maxRpm: 1320,
      mass: 1.52,
      attack: 1.12,
      speed: 0.84,
      defense: 1.32,
      critChance: 0.05,
      knockbackResist: 0.20,
      spinDir: 1,
      desc: 'Massive 8-wall colossus with +20% Knockback Resist and huge mass.'
    }
  ];

  const TIP_LIST = [
    {
      id: 'axis',
      name: 'Balanced Axis',
      archetype: 'STD',
      tag: 'ALL-ROUND',
      iconKey: 'gyro',
      rarity: 'common',
      color: '#94a3b8',
      cost: 0,
      desc: 'Reliable arcade tip with balanced steering, dash, and spin decay.'
    },
    {
      id: 'rubber_flat',
      name: 'Rubber Flat',
      archetype: 'AGGRO',
      tag: '+24% ACCEL +DASH',
      iconKey: 'dash',
      rarity: 'rare',
      color: '#ff3864',
      cost: 20,
      accelMult: 1.24,
      dashImpulseMult: 1.18,
      decayMult: 1.14,
      desc: '+24% Steering Accel and +18% Rip Dash impulse; +14% Spin Decay.'
    },
    {
      id: 'ball_bearing',
      name: 'Ball Bearing',
      archetype: 'STAMINA',
      tag: '-24% DECAY +RPM',
      iconKey: 'siphon',
      rarity: 'rare',
      color: '#34d399',
      cost: 25,
      decayMult: 0.76,
      maxRpmBonus: 140,
      slickTip: true,
      desc: '-24% Spin Decay, +140 Max RPM, and low-friction orbital drift.'
    },
    {
      id: 'spiked_anchor',
      name: 'Spiked Anchor',
      archetype: 'TANK',
      tag: '-24% KB TAKEN',
      iconKey: 'shield',
      rarity: 'epic',
      color: '#38f0ff',
      cost: 30,
      knockbackResistBonus: 0.24,
      bowlGripMult: 1.35,
      speedMult: 0.90,
      desc: '-24% Knockback taken and +35% Dish Center Grip; -10% Top Speed.'
    },
    {
      id: 'quake_hop',
      name: 'Quake Hop',
      archetype: 'CHAOS',
      tag: 'SHOCKWAVE +CRIT',
      iconKey: 'impact',
      rarity: 'legendary',
      color: '#ffd43b',
      cost: 35,
      quakeHop: true,
      critBonus: 0.14,
      desc: 'Emits a tremor hop shockwave every 1.5s and +14% Crit Chance.'
    }
  ];

  const DISK_LIST = [
    {
      id: 'alloy',
      name: 'Standard Alloy',
      archetype: 'STD',
      tag: 'BALANCED',
      iconKey: 'gear',
      rarity: 'common',
      color: '#94a3b8',
      cost: 0,
      desc: 'Evenly weighted core ring with no movement or spin penalties.'
    },
    {
      id: 'outer_ring',
      name: 'Outer Ring',
      archetype: 'POWER',
      tag: '+20% KB +MASS',
      iconKey: 'impact',
      rarity: 'rare',
      color: '#fb923c',
      cost: 20,
      massMult: 1.16,
      knockbackBonus: 0.20,
      speedMult: 0.94,
      desc: '+20% Knockback dealt and +16% Mass; -6% Move Speed.'
    },
    {
      id: 'flywheel_disk',
      name: 'Gyro Flywheel',
      archetype: 'SPIN',
      tag: '+180 RPM +REGEN',
      iconKey: 'gyro',
      rarity: 'rare',
      color: '#34d399',
      cost: 25,
      maxRpmBonus: 180,
      passiveRegenBonus: 10,
      massMult: 0.92,
      desc: '+180 Max RPM and +10 passive RPM/sec; -8% Mass.'
    },
    {
      id: 'mag_core',
      name: 'Mag-Grip Core',
      archetype: 'SAFE',
      tag: '+15% DEF +MAG',
      iconKey: 'magnet',
      rarity: 'epic',
      color: '#c084fc',
      cost: 30,
      defenseMult: 1.15,
      pocketSafetyBonus: 1,
      desc: '+15% Defense and built-in Pocket Magnet pull near Ring-Out gaps.'
    }
  ];

  const STADIUM_TYPES = [
    {
      id: 'classic',
      name: 'Classic Dish',
      shortName: 'CLASSIC',
      desc: 'Concave 3-pocket arena. Balanced bowl slope and ricochet walls.',
      pockets: 3
    },
    {
      id: 'pinball',
      name: 'Pinball Pit',
      shortName: 'PINBALL',
      desc: '3 high-rebound bumper pillars inside the dish trigger wild ricochets!',
      pockets: 3
    },
    {
      id: 'tornado',
      name: 'Tornado Ridge',
      shortName: 'TORNADO',
      desc: 'Raised center plateau flings tops outward toward Ring-Out pockets!',
      pockets: 3
    },
    {
      id: 'elemental',
      name: 'Frost & Magma',
      shortName: 'FROST/LAVA',
      desc: 'Slick frozen inner floor meets a scorching magma outer rim.',
      pockets: 3
    },
    {
      id: 'abyss',
      name: 'Abyssal Rim',
      shortName: 'ABYSS x6',
      desc: '6 wide Ring-Out pockets separated by narrow steel posts!',
      pockets: 6
    }
  ];

  // 42 upgrades across 6 categories (7 per category)
  const UPGRADES = [
    // --- 1. BLADE & IMPACT (7) ---
    {
      id: 'serrated_edge',
      name: 'Serrated Edge',
      category: 'Blade & Impact',
      rarity: 'common',
      iconKey: 'blade',
      maxStacks: 3,
      desc: '+15% Attack and +5% Crit Chance per stack.'
    },
    {
      id: 'heavy_rim',
      name: 'Heavy Rim',
      category: 'Blade & Impact',
      rarity: 'common',
      iconKey: 'gear',
      maxStacks: 3,
      desc: '+22% Mass and +10% Knockback force per stack.'
    },
    {
      id: 'uppercut_slant',
      name: 'Uppercut Slant',
      category: 'Blade & Impact',
      rarity: 'rare',
      iconKey: 'impact',
      maxStacks: 2,
      desc: 'Clashes launch enemies outward +28% harder per stack.'
    },
    {
      id: 'sawtooth_overdrive',
      name: 'Sawtooth Overdrive',
      category: 'Blade & Impact',
      rarity: 'rare',
      iconKey: 'gear',
      maxStacks: 2,
      desc: 'Rip Dash impacts shred +65% bonus RPM and guarantee a Crit.'
    },
    {
      id: 'juggernaut_core',
      name: 'Juggernaut Core',
      category: 'Blade & Impact',
      rarity: 'epic',
      iconKey: 'impact',
      maxStacks: 1,
      desc: '+45% Mass, +20% Size, +25% Attack; -12% Move Speed.'
    },
    {
      id: 'meteor_ram',
      name: 'Meteor Ram',
      category: 'Blade & Impact',
      rarity: 'epic',
      iconKey: 'flame',
      maxStacks: 1,
      desc: 'High-velocity impacts deal up to +90% bonus RPM damage & shockwave.'
    },
    {
      id: 'guillotine_ring',
      name: 'Guillotine Ring',
      category: 'Blade & Impact',
      rarity: 'legendary',
      iconKey: 'blade',
      maxStacks: 1,
      desc: '+25% Crit Chance. Crits deal 2.3x RPM damage & hurl a razor ring.'
    },

    // --- 2. GYRO & STAMINA (7) ---
    {
      id: 'ceramic_bearings',
      name: 'Ceramic Bearings',
      category: 'Gyro & Stamina',
      rarity: 'common',
      iconKey: 'gyro',
      maxStacks: 3,
      desc: 'Reduces passive spin decay by 18% per stack.'
    },
    {
      id: 'deep_dish_driver',
      name: 'Deep Dish Driver',
      category: 'Gyro & Stamina',
      rarity: 'common',
      iconKey: 'gyro',
      maxStacks: 3,
      desc: '+220 Max RPM per stack.'
    },
    {
      id: 'kinetic_siphon',
      name: 'Kinetic Siphon',
      category: 'Gyro & Stamina',
      rarity: 'rare',
      iconKey: 'siphon',
      maxStacks: 2,
      desc: 'Steal +14% of clash RPM damage dealt back as your own spin.'
    },
    {
      id: 'perpetual_flywheel',
      name: 'Perpetual Flywheel',
      category: 'Gyro & Stamina',
      rarity: 'rare',
      iconKey: 'siphon',
      maxStacks: 2,
      desc: 'Regenerate +18 RPM/sec while moving at high speed.'
    },
    {
      id: 'second_wind',
      name: 'Second Wind',
      category: 'Gyro & Stamina',
      rarity: 'epic',
      iconKey: 'nova',
      maxStacks: 1,
      desc: 'Once per round, survive a Spin-Out at 38% Max RPM with an explosive blast.'
    },
    {
      id: 'center_sanctuary',
      name: 'Center Sanctuary',
      category: 'Gyro & Stamina',
      rarity: 'epic',
      iconKey: 'gyro',
      maxStacks: 1,
      desc: 'Inside the inner dish ring, gain +35 RPM/sec and +20% Defense.'
    },
    {
      id: 'eternal_gyro',
      name: 'Eternal Gyro',
      category: 'Gyro & Stamina',
      rarity: 'legendary',
      iconKey: 'siphon',
      maxStacks: 1,
      desc: '+450 Max RPM, -30% Spin Decay, and +15 passive RPM/sec.'
    },

    // --- 3. FORTRESS & RECOIL (7) ---
    {
      id: 'tungsten_weight_disk',
      name: 'Tungsten Weight Disk',
      category: 'Fortress & Recoil',
      rarity: 'common',
      iconKey: 'shield',
      maxStacks: 3,
      desc: '+18% Defense and +15% Mass per stack.'
    },
    {
      id: 'rubberized_bumper',
      name: 'Rubberized Bumper',
      category: 'Fortress & Recoil',
      rarity: 'common',
      iconKey: 'gear',
      maxStacks: 3,
      desc: '-22% Knockback taken and +25% stadium wall bounce.'
    },
    {
      id: 'spiked_guard',
      name: 'Spiked Guard',
      category: 'Fortress & Recoil',
      rarity: 'rare',
      iconKey: 'shield',
      maxStacks: 2,
      desc: 'Reflects 40% of enemy clash force back as recoil RPM loss.'
    },
    {
      id: 'pocket_magnet',
      name: 'Pocket Magnet',
      category: 'Fortress & Recoil',
      rarity: 'rare',
      iconKey: 'magnet',
      maxStacks: 2,
      desc: 'Strong inward pull near Ring-Out pockets prevents accidental falls.'
    },
    {
      id: 'shock_absorber',
      name: 'Shock Absorber',
      category: 'Fortress & Recoil',
      rarity: 'epic',
      iconKey: 'bolt',
      maxStacks: 1,
      desc: 'Reduce clash RPM damage taken by 28% and recharge Dash on hit.'
    },
    {
      id: 'counter_spin',
      name: 'Counter-Spin',
      category: 'Fortress & Recoil',
      rarity: 'epic',
      iconKey: 'siphon',
      maxStacks: 1,
      desc: 'Every 3rd clash triggers a counter-pulse that repels nearby foes.'
    },
    {
      id: 'aegis_shell',
      name: 'Aegis Shell',
      category: 'Fortress & Recoil',
      rarity: 'legendary',
      iconKey: 'shield',
      maxStacks: 1,
      desc: 'Recharging barrier (8s CD) blocks 1 clash completely & blasts foes.'
    },

    // --- 4. ELEMENTAL & AURA (7) ---
    {
      id: 'friction_sparks',
      name: 'Friction Sparks',
      category: 'Elemental & Aura',
      rarity: 'common',
      iconKey: 'flame',
      maxStacks: 3,
      desc: 'Clashes launch homing ember sparks that chip enemy RPM.'
    },
    {
      id: 'blaze_trail',
      name: 'Blaze Trail',
      category: 'Elemental & Aura',
      rarity: 'common',
      iconKey: 'flame',
      maxStacks: 3,
      desc: 'Leave burning fire pools while dashing or moving at top speed.'
    },
    {
      id: 'static_coil',
      name: 'Static Coil',
      category: 'Elemental & Aura',
      rarity: 'rare',
      iconKey: 'bolt',
      maxStacks: 2,
      desc: 'Periodically zap nearby foes for RPM damage and a micro-jolt.'
    },
    {
      id: 'frost_aura',
      name: 'Frost Aura',
      category: 'Elemental & Aura',
      rarity: 'rare',
      iconKey: 'frost',
      maxStacks: 2,
      desc: 'Chilling field slows nearby enemies and weakens their knockback.'
    },
    {
      id: 'plasma_nova',
      name: 'Plasma Nova',
      category: 'Elemental & Aura',
      rarity: 'epic',
      iconKey: 'nova',
      maxStacks: 1,
      desc: 'Every Rip Dash unleashes an expanding plasma ring that burns RPM.'
    },
    {
      id: 'gravity_well',
      name: 'Gravity Well',
      category: 'Elemental & Aura',
      rarity: 'epic',
      iconKey: 'magnet',
      maxStacks: 1,
      desc: 'Pulls rivals slightly toward your orbit and stabilizes your dish grip.'
    },
    {
      id: 'supernova_core',
      name: 'Supernova Core',
      category: 'Elemental & Aura',
      rarity: 'legendary',
      iconKey: 'nova',
      maxStacks: 1,
      desc: 'Every 4th clash erupts in a solar explosion that hurls all rivals.'
    },

    // --- 5. VELOCITY & MOBILITY (7) ---
    {
      id: 'turbo_tip',
      name: 'Turbo Tip',
      category: 'Velocity & Mobility',
      rarity: 'common',
      iconKey: 'dash',
      maxStacks: 3,
      desc: '+18% Top Speed and +22% Acceleration per stack.'
    },
    {
      id: 'quick_rip',
      name: 'Quick Rip',
      category: 'Velocity & Mobility',
      rarity: 'common',
      iconKey: 'bolt',
      maxStacks: 3,
      desc: '-20% Rip Dash Cooldown per stack.'
    },
    {
      id: 'rail_rider',
      name: 'Rail Rider',
      category: 'Velocity & Mobility',
      rarity: 'rare',
      iconKey: 'dash',
      maxStacks: 2,
      desc: 'Skimming the outer rim charges speed & empowers your next clash.'
    },
    {
      id: 'twin_boost',
      name: 'Twin Boost',
      category: 'Velocity & Mobility',
      rarity: 'rare',
      iconKey: 'dash',
      maxStacks: 1,
      desc: 'Gain +1 extra Rip Dash charge (2 total).'
    },
    {
      id: 'phantom_phase',
      name: 'Phantom Phase',
      category: 'Velocity & Mobility',
      rarity: 'epic',
      iconKey: 'nova',
      maxStacks: 1,
      desc: 'Rip Dash grants brief recoil immunity and leaves a shockwave.'
    },
    {
      id: 'ricochet_master',
      name: 'Ricochet Master',
      category: 'Velocity & Mobility',
      rarity: 'epic',
      iconKey: 'impact',
      maxStacks: 1,
      desc: 'Rim wall bounces grant +65% Speed and +40% Attack for 1.8s.'
    },
    {
      id: 'hyperdrive',
      name: 'Hyperdrive',
      category: 'Velocity & Mobility',
      rarity: 'legendary',
      iconKey: 'dash',
      maxStacks: 1,
      desc: '+30% Speed, +1 Dash charge, -25% Cooldown, and warp-burst dashes.'
    },

    // --- 6. TECH & ROGUELITE (7) ---
    {
      id: 'scrap_magnet',
      name: 'Scrap Magnet',
      category: 'Tech & Roguelite',
      rarity: 'common',
      iconKey: 'coin',
      maxStacks: 3,
      desc: '+35% Coins earned from KOs and Ring-Outs per stack.'
    },
    {
      id: 'orbital_mini_top',
      name: 'Orbital Mini-Top',
      category: 'Tech & Roguelite',
      rarity: 'common',
      iconKey: 'drone',
      maxStacks: 3,
      desc: '+1 orbiting mini-top drone that chips enemy RPM on contact.'
    },
    {
      id: 'overclock_launcher',
      name: 'Overclock Launcher',
      category: 'Tech & Roguelite',
      rarity: 'rare',
      iconKey: 'bolt',
      maxStacks: 1,
      desc: 'Perfect Launch grants +50% RPM and 6s of Frenzy (+30% Atk & Spd).'
    },
    {
      id: 'vortex_mines',
      name: 'Vortex Mines',
      category: 'Tech & Roguelite',
      rarity: 'rare',
      iconKey: 'mine',
      maxStacks: 2,
      desc: 'Periodically deploy magnetic mines that blast enemies on contact.'
    },
    {
      id: 'twin_satellites',
      name: 'Twin Satellites',
      category: 'Tech & Roguelite',
      rarity: 'epic',
      iconKey: 'drone',
      maxStacks: 1,
      desc: 'Deploy 2 laser satellites that zap and repel foes around you.'
    },
    {
      id: 'berserker_chip',
      name: 'Berserker Chip',
      category: 'Tech & Roguelite',
      rarity: 'epic',
      iconKey: 'impact',
      maxStacks: 1,
      desc: 'Gain up to +60% Attack and +35% Speed as your RPM gets lower.'
    },
    {
      id: 'golden_ratio',
      name: 'Golden Ratio',
      category: 'Tech & Roguelite',
      rarity: 'legendary',
      iconKey: 'crown',
      maxStacks: 1,
      desc: '+2% Attack, +2% Defense, and +15 Max RPM per 10 Coins held.'
    },

    // --- 7. PYRO & INFERNO (6) ---
    {
      id: 'cinder_slick',
      name: 'Cinder Slick',
      category: 'Pyro & Inferno',
      rarity: 'common',
      iconKey: 'oil',
      maxStacks: 3,
      desc: 'Leak oil puddles that ruin enemy traction. Fire ignites oil into blasts!'
    },
    {
      id: 'dragons_breath',
      name: "Dragon's Breath",
      category: 'Pyro & Inferno',
      rarity: 'rare',
      iconKey: 'flame',
      maxStacks: 2,
      desc: 'Rip Dash unleashes a 5-fireball cone that scorches RPM and applies Burn.'
    },
    {
      id: 'magma_crust',
      name: 'Magma Crust',
      category: 'Pyro & Inferno',
      rarity: 'rare',
      iconKey: 'magma',
      maxStacks: 2,
      desc: 'Clashes apply Molten Burn. Burning rivals erupt into lava sparks on KO.'
    },
    {
      id: 'firewhirl',
      name: 'Firewhirl',
      category: 'Pyro & Inferno',
      rarity: 'epic',
      iconKey: 'flame',
      maxStacks: 1,
      desc: '4 orbiting flame wisps scorch foes and ignite nearby Oil or Smoke clouds.'
    },
    {
      id: 'brimstone_mortar',
      name: 'Brimstone Mortar',
      category: 'Pyro & Inferno',
      rarity: 'epic',
      iconKey: 'magma',
      maxStacks: 1,
      desc: 'Every 3.2s bombards a distant foe, leaving a burning lava crater.'
    },
    {
      id: 'phoenix_pinion',
      name: 'Phoenix Pinion',
      category: 'Pyro & Inferno',
      rarity: 'legendary',
      iconKey: 'phoenix',
      maxStacks: 1,
      desc: 'Burn ticks 2x faster & heals you 30%. Below 25% RPM triggers Phoenix Rebirth!'
    },

    // --- 8. VENOM & MIASMA (6) ---
    {
      id: 'toxic_spindle',
      name: 'Toxic Spindle',
      category: 'Venom & Miasma',
      rarity: 'common',
      iconKey: 'poison',
      maxStacks: 3,
      desc: 'Clashes inject stacking Poison that drains RPM/sec & shreds Defense.'
    },
    {
      id: 'smoke_bomb',
      name: 'Smoke Bomb',
      category: 'Venom & Miasma',
      rarity: 'common',
      iconKey: 'smoke',
      maxStacks: 3,
      desc: 'Rip Dash drops a smoke cloud that Blinds foes & grants +35% Crit inside.'
    },
    {
      id: 'acidic_rim',
      name: 'Acidic Rim',
      category: 'Venom & Miasma',
      rarity: 'rare',
      iconKey: 'acid',
      maxStacks: 2,
      desc: 'Clashes spill bubbling acid pools that melt traction and corrode RPM.'
    },
    {
      id: 'choking_miasma',
      name: 'Choking Miasma',
      category: 'Venom & Miasma',
      rarity: 'rare',
      iconKey: 'smoke',
      maxStacks: 2,
      desc: 'Leave drifting toxic smog clouds that Poison and Blind pursuing foes.'
    },
    {
      id: 'plague_sporeburst',
      name: 'Plague Sporeburst',
      category: 'Venom & Miasma',
      rarity: 'epic',
      iconKey: 'poison',
      maxStacks: 1,
      desc: 'Every 4th Poison stack detonates a spore wave spreading Poison & knockback.'
    },
    {
      id: 'noxious_ignition',
      name: 'Noxious Ignition',
      category: 'Venom & Miasma',
      rarity: 'legendary',
      iconKey: 'acid',
      maxStacks: 1,
      desc: 'Smoke clouds turn volatile—Fire, Sparks, or Rip Dash triggers chain blasts!'
    },

    // --- 9. CRYO & MIRAGE (6) ---
    {
      id: 'rime_shards',
      name: 'Rime Shards',
      category: 'Cryo & Mirage',
      rarity: 'common',
      iconKey: 'frost',
      maxStacks: 3,
      desc: 'Clashes spray piercing pixel icicles that chip RPM and Chill foes.'
    },
    {
      id: 'black_ice',
      name: 'Black Ice',
      category: 'Cryo & Mirage',
      rarity: 'rare',
      iconKey: 'ice',
      maxStacks: 2,
      desc: 'Lay slick frozen ice sheets that strip enemy friction toward pockets.'
    },
    {
      id: 'permafrost_shatter',
      name: 'Permafrost Shatter',
      category: 'Cryo & Mirage',
      rarity: 'rare',
      iconKey: 'ice',
      maxStacks: 2,
      desc: 'Crits or Dashes on Chilled/Frozen foes SHATTER for massive RPM burst.'
    },
    {
      id: 'mirage_mist',
      name: 'Mirage Mist',
      category: 'Cryo & Mirage',
      rarity: 'epic',
      iconKey: 'smoke',
      maxStacks: 1,
      desc: 'Rip Dash leaves a spinning mist Decoy Top that taunts foes & explodes.'
    },
    {
      id: 'glacier_spike',
      name: 'Glacier Spike',
      category: 'Cryo & Mirage',
      rarity: 'epic',
      iconKey: 'frost',
      maxStacks: 1,
      desc: 'Periodically raise a solid pixel Ice Pillar bumper that chills & bounces foes.'
    },
    {
      id: 'absolute_zero',
      name: 'Absolute Zero',
      category: 'Cryo & Mirage',
      rarity: 'legendary',
      iconKey: 'ice',
      maxStacks: 1,
      desc: 'Chill builds Frostbite—at 100% enemies FREEZE SOLID (+80% knockback taken)!'
    }
  ];

  const UPGRADE_MAP = Object.create(null);
  for (const u of UPGRADES) {
    u.icon = renderPixelIcon(u.iconKey, u.rarity);
    UPGRADE_MAP[u.id] = u;
  }

  function getStacks(ownedUpgrades, id) {
    return ownedUpgrades[id] || 0;
  }

  const MAX_PART_MASTERY = 5;
  const MASTERY_COSTS = [0, 15, 30, 50, 80];

  function getMasteryCost(level) {
    const lvl = Math.max(1, Math.min(MAX_PART_MASTERY, Math.floor(level || 1)));
    return lvl >= MAX_PART_MASTERY ? null : (MASTERY_COSTS[lvl] || null);
  }

  function getMasteryBonusSummary(type) {
    if (type === 'chassis') return '+45 RPM  +5% ATK  +4% DEF  +1.5% CRIT';
    if (type === 'tip') return '+3.5% SPD  -4% DECAY  +4% DASH';
    return '+4% MASS  +5% KB  +3% DEF  +25 RPM';
  }

  function computeStats(chassis, ownedUpgrades, coins = 0, tip = null, disk = null, mastery = null) {
    const s = (id) => getStacks(ownedUpgrades, id);
    const cLvl = Math.max(1, Math.min(MAX_PART_MASTERY, (mastery && mastery.chassis) || 1));
    const tLvl = Math.max(1, Math.min(MAX_PART_MASTERY, (mastery && mastery.tip) || 1));
    const dLvl = Math.max(1, Math.min(MAX_PART_MASTERY, (mastery && mastery.disk) || 1));
    const cBonus = cLvl - 1;
    const tBonus = tLvl - 1;
    const dBonus = dLvl - 1;

    let maxRpm = chassis.maxRpm;
    let mass = chassis.mass;
    let attack = chassis.attack;
    let speed = chassis.speed;
    let defense = chassis.defense;
    let critChance = chassis.critChance;
    let critMult = 1.65;
    let radius = 23;
    let knockbackMult = 1.0;
    let knockbackResist = chassis.knockbackResist || 0.0;
    let wallBounceMult = 1.0;
    let decayMult = 1.0;
    let passiveRegen = 0;
    let dashCooldown = 2.6;
    let maxDashCharges = 1;
    let spinSteal = chassis.spinSteal || 0;
    let coinMult = 1.0;

    let accelMult = 1.0;
    let dashImpulseMult = 1.0;
    let bowlGripMult = 1.0;
    let slickTip = false;
    let quakeHop = false;
    let pocketSafetyExtra = 0;

    if (tip) {
      if (tip.accelMult) accelMult *= tip.accelMult;
      if (tip.dashImpulseMult) dashImpulseMult *= tip.dashImpulseMult;
      if (tip.decayMult) decayMult *= tip.decayMult;
      if (tip.maxRpmBonus) maxRpm += tip.maxRpmBonus;
      if (tip.slickTip) slickTip = true;
      if (tip.knockbackResistBonus) knockbackResist += tip.knockbackResistBonus;
      if (tip.bowlGripMult) bowlGripMult *= tip.bowlGripMult;
      if (tip.speedMult) speed *= tip.speedMult;
      if (tip.quakeHop) quakeHop = true;
      if (tip.critBonus) critChance += tip.critBonus;
    }

    if (disk) {
      if (disk.massMult) mass *= disk.massMult;
      if (disk.knockbackBonus) knockbackMult += disk.knockbackBonus;
      if (disk.speedMult) speed *= disk.speedMult;
      if (disk.maxRpmBonus) maxRpm += disk.maxRpmBonus;
      if (disk.passiveRegenBonus) passiveRegen += disk.passiveRegenBonus;
      if (disk.defenseMult) defense *= disk.defenseMult;
      if (disk.pocketSafetyBonus) pocketSafetyExtra += disk.pocketSafetyBonus;
    }

    if (cBonus > 0) {
      maxRpm += cBonus * 45;
      attack *= 1 + cBonus * 0.05;
      defense *= 1 + cBonus * 0.04;
      critChance += cBonus * 0.015;
    }
    if (tBonus > 0) {
      speed *= 1 + tBonus * 0.035;
      decayMult *= Math.pow(0.96, tBonus);
      dashImpulseMult *= 1 + tBonus * 0.04;
    }
    if (dBonus > 0) {
      mass *= 1 + dBonus * 0.04;
      knockbackMult += dBonus * 0.05;
      defense *= 1 + dBonus * 0.03;
      maxRpm += dBonus * 25;
    }

    // Blade & Impact
    const serrated = s('serrated_edge');
    attack *= 1 + serrated * 0.15;
    critChance += serrated * 0.05;

    const heavyRim = s('heavy_rim');
    mass *= 1 + heavyRim * 0.22;
    knockbackMult += heavyRim * 0.10;

    const uppercut = s('uppercut_slant');
    knockbackMult += uppercut * 0.28;

    const sawtooth = s('sawtooth_overdrive');

    if (s('juggernaut_core')) {
      mass *= 1.45;
      radius *= 1.20;
      attack *= 1.25;
      speed *= 0.88;
    }

    if (s('guillotine_ring')) {
      critChance += 0.25;
      critMult = 2.3;
    }

    // Gyro & Stamina
    const bearings = s('ceramic_bearings');
    decayMult *= Math.pow(0.82, bearings);

    maxRpm += s('deep_dish_driver') * 220;
    spinSteal += s('kinetic_siphon') * 0.14;
    const flywheel = s('perpetual_flywheel');

    if (s('eternal_gyro')) {
      maxRpm += 450;
      decayMult *= 0.70;
      passiveRegen += 15;
    }

    // Fortress & Recoil
    const tungsten = s('tungsten_weight_disk');
    defense *= 1 + tungsten * 0.18;
    mass *= 1 + tungsten * 0.15;

    const bumper = s('rubberized_bumper');
    knockbackResist = Math.min(0.68, knockbackResist + bumper * 0.22);
    wallBounceMult += bumper * 0.25;

    const spiked = s('spiked_guard');
    const pocketMag = s('pocket_magnet') + pocketSafetyExtra;
    const shockAbsorber = s('shock_absorber');
    const counterSpin = s('counter_spin');
    const aegisShell = s('aegis_shell');

    // Elemental & Aura
    const sparks = s('friction_sparks');
    const blaze = s('blaze_trail');
    const staticCoil = s('static_coil');
    const frostAura = s('frost_aura');
    const plasmaNova = s('plasma_nova');
    const gravityWell = s('gravity_well');
    const supernovaCore = s('supernova_core');

    // Velocity & Mobility
    const turbo = s('turbo_tip');
    speed *= 1 + turbo * 0.18;

    const quickRip = s('quick_rip');
    dashCooldown *= Math.pow(0.80, quickRip);

    const railRider = s('rail_rider');
    if (s('twin_boost')) maxDashCharges += 1;
    const phantomPhase = s('phantom_phase');
    const ricochetMaster = s('ricochet_master');

    if (s('hyperdrive')) {
      speed *= 1.30;
      maxDashCharges += 1;
      dashCooldown *= 0.75;
    }

    // Tech & Roguelite
    coinMult += s('scrap_magnet') * 0.35;
    const orbitals = s('orbital_mini_top');
    const overclock = s('overclock_launcher');
    const vortexMines = s('vortex_mines');
    const twinSatellites = s('twin_satellites');
    const berserkerChip = s('berserker_chip');

    if (s('golden_ratio')) {
      const steps = Math.floor(coins / 10);
      attack *= 1 + steps * 0.02;
      defense *= 1 + steps * 0.02;
      maxRpm += steps * 15;
    }

    return {
      maxRpm: Math.round(maxRpm),
      mass,
      attack,
      speed,
      defense,
      critChance: Math.min(0.85, critChance),
      critMult,
      radius,
      knockbackMult,
      knockbackResist,
      wallBounceMult,
      decayMult,
      passiveRegen,
      dashCooldown: Math.max(0.65, dashCooldown),
      maxDashCharges,
      spinSteal,
      coinMult,
      sawtooth,
      meteorRam: s('meteor_ram'),
      guillotine: s('guillotine_ring'),
      flywheel,
      secondWind: s('second_wind'),
      centerSanctuary: s('center_sanctuary'),
      spiked,
      pocketMag,
      shockAbsorber,
      counterSpin,
      aegisShell,
      sparks,
      blaze,
      staticCoil,
      frostAura,
      plasmaNova,
      gravityWell,
      supernovaCore,
      railRider,
      phantomPhase,
      ricochetMaster,
      hyperdrive: s('hyperdrive'),
      orbitals,
      overclock,
      vortexMines,
      twinSatellites,
      berserkerChip,
      turboStacks: turbo,
      // Pyro & Inferno
      cinderSlick: s('cinder_slick'),
      dragonsBreath: s('dragons_breath'),
      magmaCrust: s('magma_crust'),
      firewhirl: s('firewhirl'),
      brimstoneMortar: s('brimstone_mortar'),
      phoenixPinion: s('phoenix_pinion'),
      // Venom & Miasma
      toxicSpindle: s('toxic_spindle'),
      smokeBomb: s('smoke_bomb'),
      acidicRim: s('acidic_rim'),
      chokingMiasma: s('choking_miasma'),
      plagueSporeburst: s('plague_sporeburst'),
      noxiousIgnition: s('noxious_ignition'),
      // Cryo & Mirage
      rimeShards: s('rime_shards'),
      blackIce: s('black_ice'),
      permafrostShatter: s('permafrost_shatter'),
      mirageMist: s('mirage_mist'),
      glacierSpike: s('glacier_spike'),
      absoluteZero: s('absolute_zero'),
      // Garage part attributes
      spinDir: chassis.spinDir || 1,
      accelMult,
      dashImpulseMult,
      bowlGripMult,
      slickTip,
      quakeHop,
      mastery: {
        chassis: cLvl,
        tip: tLvl,
        disk: dLvl,
        total: cLvl + tLvl + dLvl
      }
    };
  }

  function rollChoices(ownedUpgrades, round, count = 3) {
    const eligible = UPGRADES.filter((u) => getStacks(ownedUpgrades, u.id) < u.maxStacks);
    if (eligible.length <= count) return eligible.slice();

    const r = Math.max(1, round);
    const weights = {
      common: Math.max(25, 64 - r * 3.5),
      rare: 26 + Math.min(18, r * 1.6),
      epic: 8 + Math.min(20, r * 1.8),
      legendary: 2 + Math.min(12, Math.max(0, r - 1) * 1.2)
    };

    const pool = eligible.slice();
    const picked = [];

    while (picked.length < count && pool.length > 0) {
      let totalW = 0;
      for (const u of pool) {
        totalW += weights[u.rarity] || 10;
      }
      let roll = Math.random() * totalW;
      let chosenIdx = 0;
      for (let i = 0; i < pool.length; i++) {
        roll -= weights[pool[i].rarity] || 10;
        if (roll <= 0) {
          chosenIdx = i;
          break;
        }
      }
      picked.push(pool.splice(chosenIdx, 1)[0]);
    }
    return picked;
  }

  window.CHASSIS_LIST = CHASSIS_LIST;
  window.TIP_LIST = TIP_LIST;
  window.DISK_LIST = DISK_LIST;
  window.STADIUM_TYPES = STADIUM_TYPES;
  window.UPGRADES = UPGRADES;
  window.renderPixelIcon = renderPixelIcon;
  window.renderChassisPreviewSvg = renderChassisPreviewSvg;
  window.renderAssembledTopSvg = renderAssembledTopSvg;
  window.renderSideProfileSvg = renderSideProfileSvg;
  window.UpgradeSystem = {
    MAX_PART_MASTERY,
    getById: (id) => UPGRADE_MAP[id] || null,
    getIconSvg: (u, className) => (u ? renderPixelIcon(u.iconKey, u.rarity, className) : ''),
    getStacks,
    getMasteryCost,
    getMasteryBonusSummary,
    computeStats,
    rollChoices
  };
})();
