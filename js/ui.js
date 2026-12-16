(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const el = (id) => document.getElementById(id);

    const canvas = el('gameCanvas');
    const titleScreen = el('titleScreen');
    const garageTabs = el('garageTabs');
    const chassisGrid = el('chassisGrid');
    const loadoutBar = el('loadoutBar');
    const startRunBtn = el('startRunBtn');
    const metaShards = el('metaShards');
    const metaBestRound = el('metaBestRound');
    const metaRingOuts = el('metaRingOuts');
    const metaRuns = el('metaRuns');

    const hudTop = el('hudTop');
    const hudBottom = el('hudBottom');
    const hudRound = el('hudRound');
    const hudEnemies = el('hudEnemies');
    const hudCoins = el('hudCoins');
    const hudStadium = el('hudStadium');
    const hudRpmBar = el('hudRpmBar');
    const hudRpmText = el('hudRpmText');
    const hudDashPips = el('hudDashPips');
    const releaseBtn = el('releaseBtn');
    const releaseFill = el('releaseFill');
    const releaseLabel = el('releaseLabel');
    const hudUpgradeIcons = el('hudUpgradeIcons');
    const muteBtn = el('muteBtn');
    const pauseBtn = el('pauseBtn');

    const bossBanner = el('bossBanner');
    const bossBannerText = el('bossBannerText');

    const launchOverlay = el('launchOverlay');
    const launchStadiumName = el('launchStadiumName');
    const launchStadiumDesc = el('launchStadiumDesc');
    const launchNeedle = el('launchNeedle');
    const launchActionBtn = el('launchActionBtn');
    const launchBonusTag = el('launchBonusTag');

    const draftModal = el('draftModal');
    const draftSubtitle = el('draftSubtitle');
    const draftCards = el('draftCards');
    const rerollBtn = el('rerollBtn');
    const rerollCost = el('rerollCost');
    const draftBuildBtn = el('draftBuildBtn');

    const pauseModal = el('pauseModal');
    const pauseResumeBtn = el('pauseResumeBtn');
    const pauseQuitBtn = el('pauseQuitBtn');
    const workbenchLoadout = el('workbenchLoadout');
    const buildStatsList = el('buildStatsList');
    const buildUpgradesList = el('buildUpgradesList');

    const summaryModal = el('summaryModal');
    const summaryKicker = el('summaryKicker');
    const summaryTitle = el('summaryTitle');
    const summarySubtitle = el('summarySubtitle');
    const summaryStats = el('summaryStats');
    const summaryBuild = el('summaryBuild');
    const endlessBtn = el('endlessBtn');
    const playAgainBtn = el('playAgainBtn');
    const backTitleBtn = el('backTitleBtn');

    const wbTopName = el('wbTopName');
    const wbSpinBadge = el('wbSpinBadge');
    const wbPreviewTag = el('wbPreviewTag');
    const workbenchExplodeBtn = el('workbenchExplodeBtn');
    const wbTopView = el('wbTopView');
    const wbSideView = el('wbSideView');
    const wbLayerLegend = el('wbLayerLegend');
    const wbStatsList = el('wbStatsList');
    const wbPerksList = el('wbPerksList');
    const wbMasteryBar = el('wbMasteryBar');
    const wbMasteryLabel = el('wbMasteryLabel');
    const wbMasteryPips = el('wbMasteryPips');
    const wbMasteryBonus = el('wbMasteryBonus');
    const wbMasteryBtn = el('wbMasteryBtn');

    const joystickCluster = el('joystickCluster');
    const joystickZone = el('joystickZone');
    const joystickKnob = el('joystickKnob');
    const joyActionCluster = el('joyActionCluster');
    const joyDashBtn = el('joyDashBtn');
    const joyWeaponBtn = el('joyWeaponBtn');
    const joyWeaponFill = el('joyWeaponFill');
    const joyWeaponLabel = el('joyWeaponLabel');
    const controlsTip = el('controlsTip');
    const controlModeModal = el('controlModeModal');
    const chooseTraditionalBtn = el('chooseTraditionalBtn');
    const chooseJoystickBtn = el('chooseJoystickBtn');
    const controlModeButtons = document.querySelectorAll('.control-mode-toggle .ctrl-opt-btn');

    let activeGarageTab = 'chassis';
    let workbenchExploded = false;
    let hoverPreview = null;
    let masteryHoverPreview = false;
    let lastSnapLayer = '';
    let snapTimeout = null;
    let bossBannerTimeout = null;
    let joyPointerId = null;
    const JOY_MAX_R = 42;
    const JOY_DEADZONE = 0.12;

    function resetJoystickVisual() {
      joyPointerId = null;
      joystickZone.classList.remove('active');
      joystickKnob.style.transform = 'translate3d(0, 0, 0)';
      engine.resetJoystick();
    }

    function updateJoystickVisibility() {
      const show = engine.state === 'battle' && engine.controlMode === 'joystick';
      joystickCluster.classList.toggle('hidden', !show);
      joyActionCluster.classList.toggle('hidden', !show);
      if (!show) {
        resetJoystickVisual();
      }
    }

    function syncControlModeUi() {
      const isJoy = engine.controlMode === 'joystick';
      document.body.classList.toggle('mode-joystick', isJoy);
      controlModeButtons.forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.mode === engine.controlMode);
      });
      if (controlsTip) {
        controlsTip.innerHTML = isJoy
          ? '<span>LEFT PAD: STEER</span><span>DASH / TAP: DASH</span><span>WEAPON / E: WEAPON</span>'
          : '<span>DRAG: STEER</span><span>TAP / SPACE: DASH</span><span>E / RMB: WEAPON</span>';
      }
      updateJoystickVisibility();
    }

    function selectControlMode(mode, closeModal = false) {
      window.SoundFX.playClick();
      engine.setControlMode(mode);
      syncControlModeUi();
      if (closeModal) {
        controlModeModal.classList.add('hidden');
      }
    }

    function updateJoyFromEvent(e) {
      const rect = joystickZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(JOY_MAX_R, dist);
      const nx = dist > 0 ? dx / dist : 0;
      const ny = dist > 0 ? dy / dist : 0;
      const knobX = nx * clampedDist;
      const knobY = ny * clampedDist;
      joystickKnob.style.transform = `translate3d(${knobX.toFixed(1)}px, ${knobY.toFixed(1)}px, 0)`;

      const rawMag = clampedDist / JOY_MAX_R;
      if (rawMag <= JOY_DEADZONE) {
        engine.setJoystickVector(0, 0, true, joyPointerId);
      } else {
        const mag = (rawMag - JOY_DEADZONE) / (1 - JOY_DEADZONE);
        engine.setJoystickVector(nx * mag, ny * mag, true, joyPointerId);
      }
    }

    const engine = new window.GameEngine(canvas, {
      onStateChange: handleStateChange,
      onHudUpdate: updateHud,
      onLaunchTick: (pos) => {
        launchNeedle.style.left = `${(pos * 100).toFixed(2)}%`;
      },
      onEnterDraft: (choices) => {
        renderDraftCards(choices);
      },
      onRunEnd: (victory) => {
        renderSummary(victory);
      },
      onBossEncounter: (bossName) => {
        bossBannerText.textContent = bossName.toUpperCase();
        bossBanner.classList.remove('hidden');
        if (bossBannerTimeout) clearTimeout(bossBannerTimeout);
        bossBannerTimeout = setTimeout(() => {
          bossBanner.classList.add('hidden');
        }, 3200);
      }
    });

    function refreshMeta() {
      metaShards.textContent = engine.meta.shards;
      metaBestRound.textContent = engine.meta.bestRound;
      metaRingOuts.textContent = engine.meta.totalRingOuts;
      metaRuns.textContent = engine.meta.runsPlayed;
    }

    function triggerSnap(layer) {
      lastSnapLayer = layer;
      if (snapTimeout) clearTimeout(snapTimeout);
      snapTimeout = setTimeout(() => {
        lastSnapLayer = '';
      }, 260);
    }

    function selectGarageTab(tabName) {
      activeGarageTab = tabName;
      hoverPreview = null;
      masteryHoverPreview = false;
      for (const tabBtn of garageTabs.querySelectorAll('.garage-tab')) {
        tabBtn.classList.toggle('active', tabBtn.dataset.tab === tabName);
      }
      renderGarageGrid();
    }

    function renderLoadoutBar() {
      const pills = [
        { tab: 'chassis', label: 'TOP', name: engine.selectedChassis.name },
        { tab: 'disk', label: 'DISK', name: engine.selectedDisk.name },
        { tab: 'tip', label: 'TIP', name: engine.selectedTip.name }
      ];
      loadoutBar.innerHTML = pills.map((p) => (
        `<button class="loadout-pill${activeGarageTab === p.tab ? ' active' : ''}" type="button" data-tab="${p.tab}">${p.label}: <strong>${p.name}</strong></button>`
      )).join('');
    }

    function renderWorkbenchStage() {
      const baseChassis = engine.selectedChassis;
      const baseTip = engine.selectedTip;
      const baseDisk = engine.selectedDisk;

      const chassis = hoverPreview && hoverPreview.tab === 'chassis' ? hoverPreview.item : baseChassis;
      const tip = hoverPreview && hoverPreview.tab === 'tip' ? hoverPreview.item : baseTip;
      const disk = hoverPreview && hoverPreview.tab === 'disk' ? hoverPreview.item : baseDisk;

      const isPreviewing = Boolean(
        hoverPreview && (
          (hoverPreview.tab === 'chassis' && hoverPreview.item.id !== baseChassis.id) ||
          (hoverPreview.tab === 'tip' && hoverPreview.item.id !== baseTip.id) ||
          (hoverPreview.tab === 'disk' && hoverPreview.item.id !== baseDisk.id)
        )
      );

      const baseMastery = engine.getSelectedMastery();
      const viewMastery = {
        chassis: engine.getPartMastery('chassis', chassis.id),
        tip: engine.getPartMastery('tip', tip.id),
        disk: engine.getPartMastery('disk', disk.id)
      };

      const equippedPart = activeGarageTab === 'chassis'
        ? baseChassis
        : (activeGarageTab === 'tip' ? baseTip : baseDisk);
      const equippedLvl = engine.getPartMastery(activeGarageTab, equippedPart.id);
      const nextMasteryCost = engine.getMasteryCost(activeGarageTab, equippedPart.id);
      const isTemperPreview = Boolean(masteryHoverPreview && !isPreviewing && nextMasteryCost !== null);
      if (isTemperPreview) {
        viewMastery[activeGarageTab] = Math.min(5, equippedLvl + 1);
      }

      wbTopName.textContent = chassis.name.toUpperCase();
      wbTopName.style.color = chassis.color || '#ffffff';
      const isCcw = chassis.spinDir === -1;
      wbSpinBadge.textContent = isCcw ? '↺ LEFT-SPIN' : '↻ RIGHT-SPIN';
      wbSpinBadge.classList.toggle('ccw', isCcw);

      if (isPreviewing) {
        const unlocked = engine.isPartUnlocked(hoverPreview.tab, hoverPreview.item.id);
        wbPreviewTag.textContent = unlocked ? 'PREVIEW' : `LOCKED ${hoverPreview.item.cost}S`;
        wbPreviewTag.classList.remove('hidden');
      } else if (isTemperPreview) {
        wbPreviewTag.textContent = `LV ${equippedLvl + 1} PREVIEW`;
        wbPreviewTag.classList.remove('hidden');
      } else {
        wbPreviewTag.classList.add('hidden');
      }

      workbenchExplodeBtn.classList.toggle('active', workbenchExploded);
      workbenchExplodeBtn.textContent = workbenchExploded ? 'ASSEMBLE' : 'EXPLODE';

      wbTopView.innerHTML = window.renderAssembledTopSvg(chassis, disk, true, viewMastery);
      wbSideView.innerHTML = window.renderSideProfileSvg(chassis, disk, tip, {
        exploded: workbenchExploded,
        activeLayer: activeGarageTab,
        snapLayer: lastSnapLayer,
        mastery: viewMastery
      });

      for (const sp of wbLayerLegend.querySelectorAll('span')) {
        sp.classList.toggle('active', sp.dataset.layer === activeGarageTab);
      }

      const baseStats = window.UpgradeSystem.computeStats(baseChassis, {}, 0, baseTip, baseDisk, baseMastery);
      const viewStats = window.UpgradeSystem.computeStats(chassis, {}, 0, tip, disk, viewMastery);
      const showDiff = isPreviewing || isTemperPreview;

      const statDefs = [
        { key: 'maxRpm', label: 'RPM', min: 900, max: 1750, fmt: (v) => String(Math.round(v)), fmtDiff: (d) => `${d > 0 ? '+' : ''}${Math.round(d)}` },
        { key: 'attack', label: 'ATK', min: 0.75, max: 1.40, fmt: (v) => `${Math.round(v * 100)}%`, fmtDiff: (d) => `${d > 0 ? '+' : ''}${Math.round(d * 100)}%` },
        { key: 'defense', label: 'DEF', min: 0.75, max: 1.55, fmt: (v) => `${Math.round(v * 100)}%`, fmtDiff: (d) => `${d > 0 ? '+' : ''}${Math.round(d * 100)}%` },
        { key: 'speed', label: 'SPD', min: 0.75, max: 1.35, fmt: (v) => `${Math.round(v * 100)}%`, fmtDiff: (d) => `${d > 0 ? '+' : ''}${Math.round(d * 100)}%` },
        { key: 'mass', label: 'MASS', min: 0.75, max: 1.80, fmt: (v) => v.toFixed(2), fmtDiff: (d) => `${d > 0 ? '+' : ''}${d.toFixed(2)}` },
        { key: 'critChance', label: 'CRIT', min: 0, max: 0.42, fmt: (v) => `${Math.round(v * 100)}%`, fmtDiff: (d) => `${d > 0 ? '+' : ''}${Math.round(d * 100)}%` }
      ];

      wbStatsList.innerHTML = statDefs.map((s) => {
        const bv = baseStats[s.key] || 0;
        const vv = viewStats[s.key] || 0;
        const diff = vv - bv;
        const basePct = Math.max(4, Math.min(100, ((bv - s.min) / (s.max - s.min)) * 100));
        const viewPct = Math.max(4, Math.min(100, ((vv - s.min) / (s.max - s.min)) * 100));
        const hasDiff = showDiff && Math.abs(diff) > 0.004;

        let previewBar = '';
        let deltaHtml = '';
        if (hasDiff) {
          const isUp = diff > 0;
          const left = isUp ? basePct : viewPct;
          const width = Math.abs(viewPct - basePct);
          previewBar = `<div class="wb-stat-preview ${isUp ? 'up' : 'down'}" style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%"></div>`;
          deltaHtml = `<span class="wb-delta ${isUp ? 'up' : 'down'}">${s.fmtDiff(diff)}</span>`;
        }

        const fillPct = hasDiff && diff > 0 ? basePct : viewPct;
        return `
          <div class="wb-stat-row">
            <span class="wb-stat-lbl">${s.label}</span>
            <div class="wb-stat-track">
              <div class="wb-stat-fill" style="width:${fillPct.toFixed(1)}%;background:${chassis.color}"></div>
              ${previewBar}
            </div>
            <div class="wb-stat-val-group">
              <span class="wb-stat-val">${s.fmt(vv)}</span>
              ${deltaHtml}
            </div>
          </div>
        `;
      }).join('');

      const perks = [];
      if (viewStats.spinSteal > 0) perks.push({ text: `↺ STEAL ${Math.round(viewStats.spinSteal * 100)}%`, hi: true });
      if (viewStats.knockbackResist > 0) perks.push({ text: `KB RES ${Math.round(viewStats.knockbackResist * 100)}%`, hi: true });
      if (viewStats.knockbackMult > 1.01) perks.push({ text: `KB +${Math.round((viewStats.knockbackMult - 1) * 100)}%`, hi: true });
      if (viewStats.dashImpulseMult > 1.01) perks.push({ text: `DASH +${Math.round((viewStats.dashImpulseMult - 1) * 100)}%`, hi: true });
      if (viewStats.decayMult < 0.99) perks.push({ text: `DECAY -${Math.round((1 - viewStats.decayMult) * 100)}%`, hi: true });
      if (viewStats.decayMult > 1.01) perks.push({ text: `DECAY +${Math.round((viewStats.decayMult - 1) * 100)}%`, hi: false });
      if (viewStats.passiveRegen > 0) perks.push({ text: `+${viewStats.passiveRegen} RPM/s`, hi: true });
      if (viewStats.pocketMag > 0) perks.push({ text: 'POCKET MAG', hi: true });
      if (viewStats.quakeHop) perks.push({ text: 'QUAKE HOP', hi: true });
      if (viewStats.slickTip) perks.push({ text: 'ORBIT DRIFT', hi: false });
      if (viewStats.bowlGripMult > 1.01) perks.push({ text: `GRIP +${Math.round((viewStats.bowlGripMult - 1) * 100)}%`, hi: true });

      wbPerksList.innerHTML = perks.length > 0
        ? perks.slice(0, 5).map((pk) => `<span class="wb-perk-chip${pk.hi ? ' highlight' : ''}">${pk.text}</span>`).join('')
        : '<span class="wb-perk-chip">BALANCED STANDARD RIG</span>';

      // Part Mastery bar for currently selected part in activeGarageTab
      wbMasteryLabel.textContent = `${equippedPart.name.toUpperCase()}  LV ${equippedLvl}/5`;
      let pipsHtml = '';
      for (let i = 1; i <= 5; i++) {
        const tierCls = i <= equippedLvl ? ` lit${equippedLvl >= 5 ? ' tier-5' : (equippedLvl === 4 ? ' tier-4' : '')}` : '';
        pipsHtml += `<span class="wb-m-pip${tierCls}"></span>`;
      }
      wbMasteryPips.innerHTML = pipsHtml;
      if (nextMasteryCost === null) {
        wbMasteryBonus.textContent = 'MASTERCRAFTED — MAX PERMANENT BONUS';
        wbMasteryBtn.textContent = '★ MAXED';
        wbMasteryBtn.disabled = true;
        wbMasteryBtn.classList.add('is-max');
      } else {
        wbMasteryBonus.textContent = `NEXT: ${window.UpgradeSystem.getMasteryBonusSummary(activeGarageTab)}`;
        wbMasteryBtn.textContent = `TEMPER ${nextMasteryCost}S`;
        wbMasteryBtn.disabled = engine.meta.shards < nextMasteryCost;
        wbMasteryBtn.classList.remove('is-max');
      }
    }

    function renderStatRow(label, value, min, max) {
      const norm = Math.max(0, Math.min(1, (value - min) / (max - min)));
      const lit = Math.max(1, Math.min(5, Math.round(1 + norm * 4)));
      let pips = '';
      for (let i = 0; i < 5; i++) {
        pips += `<span class="stat-pip${i < lit ? ' lit' : ''}"></span>`;
      }
      return `<div class="stat-row"><span class="stat-lbl">${label}</span><div class="stat-pips">${pips}</div></div>`;
    }

    function renderGarageGrid() {
      chassisGrid.innerHTML = '';
      const list = activeGarageTab === 'chassis'
        ? window.CHASSIS_LIST
        : (activeGarageTab === 'tip' ? window.TIP_LIST : window.DISK_LIST);
      const selectedId = activeGarageTab === 'chassis'
        ? engine.selectedChassis.id
        : (activeGarageTab === 'tip' ? engine.selectedTip.id : engine.selectedDisk.id);

      for (const item of list) {
        const unlocked = engine.isPartUnlocked(activeGarageTab, item.id);
        const isSelected = unlocked && item.id === selectedId;
        const canAfford = engine.meta.shards >= item.cost;
        const partColor = item.color || 'var(--accent)';

        const card = document.createElement('button');
        card.type = 'button';
        card.className = `chassis-card${isSelected ? ' selected' : ''}${!unlocked ? ' locked' : ''}`;
        card.style.setProperty('--part-color', partColor);

        const mLvl = unlocked ? engine.getPartMastery(activeGarageTab, item.id) : 1;
        const mTag = unlocked && mLvl > 1
          ? `<span class="mastery-tag${mLvl >= 5 ? ' tier-5' : (mLvl === 4 ? ' tier-4' : '')}">LV${mLvl}</span>`
          : '';
        const badgeHtml = unlocked
          ? `${mTag}<span class="chassis-archetype">${isSelected ? 'ON' : item.archetype}</span>`
          : `<span class="unlock-badge">${canAfford ? 'BUY' : 'LOCK'} ${item.cost}S</span>`;

        if (activeGarageTab === 'chassis') {
          const previewHtml = window.renderChassisPreviewSvg(item, isSelected);
          const statBars = [
            renderStatRow('RPM', item.maxRpm, 950, 1500),
            renderStatRow('ATK', item.attack, 0.80, 1.30),
            renderStatRow('DEF', item.defense, 0.75, 1.35),
            renderStatRow('SPD', item.speed, 0.75, 1.30)
          ].join('');

          card.innerHTML = `
            <div class="part-preview-box">${previewHtml}</div>
            <div class="part-info">
              <div class="chassis-top">
                <span class="chassis-name" style="color:${partColor}">${item.name}</span>
                ${badgeHtml}
              </div>
              <div class="part-tag">${item.tag}</div>
              <div class="stat-pip-grid">${statBars}</div>
            </div>
          `;
        } else {
          const iconHtml = window.renderPixelIcon(item.iconKey, item.rarity || 'common', 'pixel-svg-icon lg');
          card.innerHTML = `
            <div class="part-preview-box sm">${iconHtml}</div>
            <div class="part-info">
              <div class="chassis-top">
                <span class="chassis-name" style="color:${partColor}">${item.name}</span>
                ${badgeHtml}
              </div>
              <div class="part-tag">${item.tag}</div>
            </div>
          `;
        }

        card.addEventListener('mouseenter', () => {
          hoverPreview = { tab: activeGarageTab, item };
          renderWorkbenchStage();
        });
        card.addEventListener('focus', () => {
          hoverPreview = { tab: activeGarageTab, item };
          renderWorkbenchStage();
        });

        card.addEventListener('click', () => {
          if (unlocked) {
            window.SoundFX.playPartSnap();
            if (activeGarageTab === 'chassis') engine.setChassis(item.id);
            else if (activeGarageTab === 'tip') engine.setTip(item.id);
            else engine.setDisk(item.id);
            triggerSnap(activeGarageTab);
          } else if (engine.unlockPart(activeGarageTab, item.id)) {
            refreshMeta();
            triggerSnap(activeGarageTab);
          } else {
            window.SoundFX.playClick();
            return;
          }
          hoverPreview = null;
          renderGarageGrid();
          renderLoadoutBar();
          renderWorkbenchStage();
        });

        chassisGrid.appendChild(card);
      }
      renderLoadoutBar();
      renderWorkbenchStage();
    }

    function handleStateChange(state) {
      titleScreen.classList.toggle('hidden', state !== 'title');
      launchOverlay.classList.toggle('hidden', state !== 'launch');
      draftModal.classList.toggle('hidden', state !== 'draft');
      pauseModal.classList.toggle('hidden', state !== 'paused');
      summaryModal.classList.toggle('hidden', state !== 'gameover' && state !== 'victory');

      const showHud = state === 'launch' || state === 'battle' || state === 'draft' || state === 'paused';
      hudTop.classList.toggle('hidden', !showHud);
      hudBottom.classList.toggle('hidden', state !== 'battle' && state !== 'launch');

      if (state === 'title') {
        bossBanner.classList.add('hidden');
        refreshMeta();
        renderGarageGrid();
      } else if (state === 'launch') {
        const st = engine.currentStadium;
        launchStadiumName.textContent = st.name.toUpperCase();
        launchStadiumDesc.textContent = st.desc;
        const hasOverclock = Boolean(engine.ownedUpgrades.overclock_launcher);
        launchBonusTag.textContent = hasOverclock
          ? 'Overclock Active: Sweet Spot = +50% RPM & Frenzy!'
          : 'Sweet Spot = +20% Launch RPM';
        updateHud();
      } else if (state === 'paused') {
        renderWorkbench();
      } else if (state === 'battle') {
        updateHud();
      }
      updateJoystickVisibility();
    }

    function updateHud() {
      const p = engine.player;
      hudRound.textContent = engine.endlessMode ? `${engine.round}∞` : String(engine.round);
      hudEnemies.textContent = String(engine.enemies.filter((e) => e.alive || e.ringingOut).length);
      hudCoins.textContent = String(engine.coins);
      hudStadium.textContent = engine.currentStadium ? engine.currentStadium.shortName : 'CLASSIC';

      if (!p) return;
      const pct = Math.max(0, Math.min(100, (p.rpm / p.maxRpm) * 100));
      hudRpmBar.style.width = `${pct.toFixed(1)}%`;
      if (pct < 28) {
        hudRpmBar.style.background = '#ff3864';
      } else if (pct < 55) {
        hudRpmBar.style.background = '#ffd43b';
      } else {
        hudRpmBar.style.background = '#34d399';
      }
      hudRpmText.textContent = `${Math.round(p.rpm)} / ${p.maxRpm}`;

      hudDashPips.innerHTML = '';
      for (let i = 0; i < p.maxDashCharges; i++) {
        const pip = document.createElement('span');
        pip.className = `dash-pip${i < p.dashCharges ? ' ready' : ''}`;
        hudDashPips.appendChild(pip);
      }
      joyDashBtn.classList.toggle('empty', p.dashCharges <= 0);

      const relTags = engine.getPlayerReleaseTags();
      const relReady = p.releaseTimer <= 0;
      const relFrac = relReady ? 1 : Math.max(0, 1 - p.releaseTimer / (p.releaseCooldown || 3.2));
      releaseBtn.classList.toggle('ready', relReady);
      releaseFill.style.width = `${(relFrac * 100).toFixed(0)}%`;
      const tagStr = `${relTags.slice(0, 2).join('+')}${relTags.length > 2 ? '+' : ''}`;
      releaseLabel.textContent = relReady ? `WEAPON: ${tagStr} [E]` : `WEAPON ${p.releaseTimer.toFixed(1)}s`;

      joyWeaponBtn.classList.toggle('ready', relReady);
      joyWeaponFill.style.width = `${(relFrac * 100).toFixed(0)}%`;
      joyWeaponLabel.textContent = relReady ? `WEAPON: ${tagStr}` : `WEAPON ${p.releaseTimer.toFixed(1)}s`;

      hudUpgradeIcons.innerHTML = '';
      const ids = Object.keys(engine.ownedUpgrades);
      for (let i = 0; i < Math.min(ids.length, 8); i++) {
        const u = window.UpgradeSystem.getById(ids[i]);
        if (!u) continue;
        const badge = document.createElement('span');
        badge.className = 'mini-upg-badge';
        badge.title = `${u.name} (x${engine.ownedUpgrades[ids[i]]})`;
        badge.innerHTML = window.UpgradeSystem.getIconSvg(u, 'pixel-svg-icon sm');
        hudUpgradeIcons.appendChild(badge);
      }
      if (ids.length > 8) {
        const more = document.createElement('span');
        more.className = 'mini-upg-badge';
        more.textContent = `+${ids.length - 8}`;
        hudUpgradeIcons.appendChild(more);
      }
    }

    function renderDraftCards(choices) {
      draftSubtitle.textContent = `Round ${engine.round} cleared — pick 1 of ${choices.length} upgrades`;
      draftCards.innerHTML = '';

      for (const u of choices) {
        const curStacks = engine.ownedUpgrades[u.id] || 0;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `upgrade-card rarity-${u.rarity}`;
        card.innerHTML = `
          <div class="upg-head">
            <div class="upg-icon">${u.icon}</div>
            <div class="upg-badges">
              <span class="upg-rarity">${u.rarity}</span>
              <span class="upg-cat">${u.category}</span>
            </div>
          </div>
          <div class="upg-name">${u.name}</div>
          <div class="upg-desc">${u.desc}</div>
          <div class="upg-stack">Stack ${curStacks + 1} / ${u.maxStacks}</div>
        `;
        card.addEventListener('click', () => {
          engine.pickUpgrade(u.id);
        });
        draftCards.appendChild(card);
      }

      const cost = engine.getRerollCost();
      rerollCost.textContent = String(cost);
      rerollBtn.disabled = engine.coins < cost;
    }

    function renderUpgradeListInto(container) {
      container.innerHTML = '';
      const ids = Object.keys(engine.ownedUpgrades);
      if (ids.length === 0) {
        container.innerHTML = '<div class="upgrade-row"><span class="upgrade-row-desc">No upgrades bolted on yet.</span></div>';
        return;
      }
      for (const id of ids) {
        const u = window.UpgradeSystem.getById(id);
        if (!u) continue;
        const row = document.createElement('div');
        row.className = 'upgrade-row';
        row.innerHTML = `
          <span class="upgrade-row-icon">${window.UpgradeSystem.getIconSvg(u)}</span>
          <div class="upgrade-row-info">
            <div class="upgrade-row-name">${u.name} <span style="color:var(--accent)">x${engine.ownedUpgrades[id]}</span></div>
            <div class="upgrade-row-desc">${u.desc}</div>
          </div>
        `;
        container.appendChild(row);
      }
    }

    function renderWorkbench() {
      const st = engine.getPlayerStats();
      const mastery = engine.getSelectedMastery();
      const miniTop = window.renderAssembledTopSvg(engine.selectedChassis, engine.selectedDisk, true, mastery);
      const miniSide = window.renderSideProfileSvg(engine.selectedChassis, engine.selectedDisk, engine.selectedTip, { mastery });
      workbenchLoadout.innerHTML = `
        <div class="workbench-mini-preview">
          <div class="workbench-mini-svgs">${miniTop}${miniSide}</div>
          <div><span>${engine.selectedChassis.name}</span> + <span>${engine.selectedTip.name}</span> + <span>${engine.selectedDisk.name}</span></div>
        </div>
      `;
      buildStatsList.innerHTML = `
        <div class="stat-box"><span class="stat-box-label">Max RPM</span><span class="stat-box-val">${st.maxRpm}</span></div>
        <div class="stat-box"><span class="stat-box-label">Attack</span><span class="stat-box-val">${Math.round(st.attack * 100)}%</span></div>
        <div class="stat-box"><span class="stat-box-label">Defense</span><span class="stat-box-val">${Math.round(st.defense * 100)}%</span></div>
        <div class="stat-box"><span class="stat-box-label">Speed</span><span class="stat-box-val">${Math.round(st.speed * 100)}%</span></div>
        <div class="stat-box"><span class="stat-box-label">Mass</span><span class="stat-box-val">${st.mass.toFixed(2)}</span></div>
        <div class="stat-box"><span class="stat-box-label">Crit</span><span class="stat-box-val">${Math.round(st.critChance * 100)}%</span></div>
      `;
      renderUpgradeListInto(buildUpgradesList);
    }

    function renderSummary(victory) {
      summaryKicker.textContent = victory ? 'TOURNAMENT CHAMPION' : 'RUN ENDED';
      summaryTitle.textContent = victory ? 'DISH CONQUERED!' : 'DEFEATED';
      summarySubtitle.textContent = victory
        ? 'You defeated Omega Chronos! Push into Endless Mode or start a fresh build.'
        : `Eliminated on Round ${engine.round}. Forge a stronger synergy next run.`;

      summaryStats.innerHTML = `
        <div class="stat-box"><span class="stat-box-label">Round</span><span class="stat-box-val">${engine.round}</span></div>
        <div class="stat-box"><span class="stat-box-label">Total KOs</span><span class="stat-box-val">${engine.stats.totalKOs}</span></div>
        <div class="stat-box"><span class="stat-box-label">Ring-Outs</span><span class="stat-box-val">${engine.stats.ringOuts}</span></div>
        <div class="stat-box"><span class="stat-box-label">Spin-Outs</span><span class="stat-box-val">${engine.stats.spinOuts}</span></div>
        <div class="stat-box"><span class="stat-box-label">Shards</span><span class="stat-box-val" style="color:var(--gold)">+${engine.lastRunShards}</span></div>
        <div class="stat-box"><span class="stat-box-label">Coins</span><span class="stat-box-val">${engine.coins}</span></div>
      `;

      endlessBtn.classList.toggle('hidden', !victory);
      renderUpgradeListInto(summaryBuild);
    }

    // Button listeners
    garageTabs.addEventListener('click', (e) => {
      const btn = e.target.closest('.garage-tab');
      if (!btn) return;
      window.SoundFX.playClick();
      selectGarageTab(btn.dataset.tab);
    });

    loadoutBar.addEventListener('click', (e) => {
      const pill = e.target.closest('.loadout-pill');
      if (!pill) return;
      window.SoundFX.playClick();
      selectGarageTab(pill.dataset.tab);
    });

    chassisGrid.addEventListener('mouseleave', () => {
      if (hoverPreview) {
        hoverPreview = null;
        renderWorkbenchStage();
      }
    });

    workbenchExplodeBtn.addEventListener('click', () => {
      workbenchExploded = !workbenchExploded;
      window.SoundFX.playClick();
      renderWorkbenchStage();
    });

    wbMasteryBtn.addEventListener('mouseenter', () => {
      masteryHoverPreview = true;
      renderWorkbenchStage();
    });
    wbMasteryBtn.addEventListener('mouseleave', () => {
      if (masteryHoverPreview) {
        masteryHoverPreview = false;
        renderWorkbenchStage();
      }
    });
    wbMasteryBtn.addEventListener('focus', () => {
      masteryHoverPreview = true;
      renderWorkbenchStage();
    });
    wbMasteryBtn.addEventListener('blur', () => {
      if (masteryHoverPreview) {
        masteryHoverPreview = false;
        renderWorkbenchStage();
      }
    });
    wbMasteryBtn.addEventListener('click', () => {
      const part = activeGarageTab === 'chassis'
        ? engine.selectedChassis
        : (activeGarageTab === 'tip' ? engine.selectedTip : engine.selectedDisk);
      if (engine.upgradePartMastery(activeGarageTab, part.id)) {
        masteryHoverPreview = false;
        refreshMeta();
        triggerSnap(activeGarageTab);
        renderGarageGrid();
        renderWorkbenchStage();
      }
    });

    startRunBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      if (!engine.hasChosenControlMode()) {
        controlModeModal.classList.remove('hidden');
        return;
      }
      engine.startNewRun();
    });

    chooseTraditionalBtn.addEventListener('click', () => selectControlMode('traditional', true));
    chooseJoystickBtn.addEventListener('click', () => selectControlMode('joystick', true));

    controlModeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        selectControlMode(btn.dataset.mode, false);
      });
    });

    joystickZone.addEventListener('pointerdown', (e) => {
      if (engine.state !== 'battle' || engine.controlMode !== 'joystick') return;
      e.preventDefault();
      e.stopPropagation();
      if (joyPointerId !== null) return;
      joyPointerId = e.pointerId;
      joystickZone.classList.add('active');
      try { joystickZone.setPointerCapture(e.pointerId); } catch (_) {}
      updateJoyFromEvent(e);
    });

    joystickZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      updateJoyFromEvent(e);
    });

    const endJoystickPointer = (e) => {
      if (e.pointerId !== joyPointerId) return;
      e.preventDefault();
      resetJoystickVisual();
    };
    joystickZone.addEventListener('pointerup', endJoystickPointer);
    joystickZone.addEventListener('pointercancel', endJoystickPointer);

    joyDashBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (engine.state === 'battle') {
        engine.triggerPlayerDash();
      }
    });

    joyWeaponBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (engine.state === 'battle') {
        engine.triggerPlayerRelease();
      }
    });

    launchActionBtn.addEventListener('click', () => {
      engine.triggerLaunch();
    });

    releaseBtn.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
    });
    releaseBtn.addEventListener('click', () => {
      engine.triggerPlayerRelease();
    });

    muteBtn.addEventListener('click', () => {
      const muted = window.SoundFX.toggleMute();
      muteBtn.textContent = muted ? 'MUTE' : 'SFX';
    });

    pauseBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.togglePause();
    });

    draftBuildBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.openWorkbenchFromDraft();
    });

    rerollBtn.addEventListener('click', () => {
      const next = engine.rerollDraft();
      if (next) renderDraftCards(next);
    });

    pauseResumeBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.togglePause();
    });

    pauseQuitBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.abandonRun();
    });

    endlessBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.continueEndless();
    });

    playAgainBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.startNewRun();
    });

    backTitleBtn.addEventListener('click', () => {
      window.SoundFX.playClick();
      engine.abandonRun();
    });

    // Init
    refreshMeta();
    renderGarageGrid();
    syncControlModeUi();
    handleStateChange('title');
    if (!engine.hasChosenControlMode()) {
      controlModeModal.classList.remove('hidden');
    }
  });
})();
