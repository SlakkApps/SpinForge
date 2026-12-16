(function () {
  'use strict';

  class GameEngine {
    constructor(canvas, callbacks) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.cb = callbacks || {};

      this.state = 'title'; // title | launch | battle | draft | paused | gameover | victory
      this.previousState = 'battle';

      this.width = 0;
      this.height = 0;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.pixelScale = 2;
      this.pixelCanvas = document.createElement('canvas');
      this.pixelCtx = this.pixelCanvas.getContext('2d');
      this.cx = 0;
      this.cy = 0;
      this.stadiumRadius = 200;
      this._needsResize = true;
      this._resizeObserver = null;

      // Rotating Stadium & Pockets
      this.currentStadium = window.STADIUM_TYPES[0];
      this.pockets = [
        -Math.PI / 2,
        -Math.PI / 2 + (Math.PI * 2) / 3,
        -Math.PI / 2 + (Math.PI * 4) / 3
      ];
      this.pocketHalfArc = 0.28;
      this.bumpers = [];

      // Run state & Garage Loadout
      this.meta = this.loadMeta();
      this.selectedChassis = window.CHASSIS_LIST.find((c) => c.id === this.meta.selectedChassis) || window.CHASSIS_LIST[0];
      this.selectedTip = window.TIP_LIST.find((t) => t.id === this.meta.selectedTip) || window.TIP_LIST[0];
      this.selectedDisk = window.DISK_LIST.find((d) => d.id === this.meta.selectedDisk) || window.DISK_LIST[0];
      this.ownedUpgrades = {};
      this.round = 1;
      this.endlessMode = false;
      this.coins = 0;
      this.rerollCount = 0;
      this.lastRunShards = 0;
      this.stats = {
        ringOuts: 0,
        spinOuts: 0,
        totalKOs: 0,
        perfectLaunches: 0,
        bossesDefeated: 0
      };

      // Active entities
      this.player = null;
      this.enemies = [];
      this.particles = [];
      this.shockwaves = [];
      this.flashes = [];
      this.texts = [];
      this.hazards = [];

      // Launch timing
      this.launchTime = 0;
      this.launchPos = 0.5;

      // Feel & Camera
      this.hitstopTimer = 0;
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.screenFlashTimer = 0;
      this.screenFlashMax = 0.08;
      this.screenFlashColor = '#ffffff';
      this.hudSyncTimer = 0;

      // Input state
      this.keys = Object.create(null);
      this.controlMode = this.meta.controlMode || 'traditional';
      this.pointer = {
        active: false,
        id: null,
        x: 0,
        y: 0,
        startX: 0,
        startY: 0,
        startTime: 0,
        movedDist: 0
      };
      this.joystick = {
        active: false,
        id: null,
        x: 0,
        y: 0,
        mag: 0
      };
      this.canvasTap = {
        active: false,
        id: null,
        startX: 0,
        startY: 0,
        startTime: 0,
        movedDist: 0
      };

      this.resize();
      this.bindEvents();
      this.lastFrame = performance.now();
      requestAnimationFrame((t) => this.loop(t));
    }

    loadMeta() {
      const defaults = {
        bestRound: 0,
        totalRingOuts: 0,
        totalKOs: 0,
        runsPlayed: 0,
        shards: 20,
        unlockedChassis: ['valkyrie', 'aegis', 'zephyr', 'nova'],
        unlockedTips: ['axis'],
        unlockedDisks: ['alloy'],
        selectedChassis: 'valkyrie',
        selectedTip: 'axis',
        selectedDisk: 'alloy',
        partMastery: {},
        controlMode: null
      };
      try {
        const raw = localStorage.getItem('spinforge_meta_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          return {
            ...defaults,
            ...parsed,
            shards: typeof parsed.shards === 'number' ? parsed.shards : defaults.shards,
            unlockedChassis: Array.isArray(parsed.unlockedChassis) ? parsed.unlockedChassis : defaults.unlockedChassis,
            unlockedTips: Array.isArray(parsed.unlockedTips) ? parsed.unlockedTips : defaults.unlockedTips,
            unlockedDisks: Array.isArray(parsed.unlockedDisks) ? parsed.unlockedDisks : defaults.unlockedDisks,
            partMastery: parsed.partMastery && typeof parsed.partMastery === 'object' ? parsed.partMastery : {},
            controlMode: (parsed.controlMode === 'traditional' || parsed.controlMode === 'joystick')
              ? parsed.controlMode
              : null
          };
        }
      } catch (_) {}
      return defaults;
    }

    saveMeta() {
      try {
        localStorage.setItem('spinforge_meta_v1', JSON.stringify(this.meta));
      } catch (_) {}
    }

    hasChosenControlMode() {
      return this.meta.controlMode === 'traditional' || this.meta.controlMode === 'joystick';
    }

    setControlMode(mode) {
      if (mode !== 'traditional' && mode !== 'joystick') return;
      this.controlMode = mode;
      this.meta.controlMode = mode;
      this.saveMeta();
      this.clearInputs();
    }

    setJoystickVector(x, y, active, pointerId = null) {
      if (!active) {
        this.resetJoystick();
        return;
      }
      this.joystick.active = true;
      this.joystick.id = pointerId;
      this.joystick.x = x;
      this.joystick.y = y;
      this.joystick.mag = Math.min(1, Math.hypot(x, y));
    }

    resetJoystick() {
      this.joystick.active = false;
      this.joystick.id = null;
      this.joystick.x = 0;
      this.joystick.y = 0;
      this.joystick.mag = 0;
    }

    clearInputs() {
      this.pointer.active = false;
      this.pointer.id = null;
      this.canvasTap.active = false;
      this.canvasTap.id = null;
      this.resetJoystick();
    }

    syncCanvasSize() {
      const rect = this.canvas.getBoundingClientRect();
      const cssW = rect.width || this.canvas.clientWidth || window.innerWidth;
      const cssH = rect.height || this.canvas.clientHeight || window.innerHeight;
      if (cssW <= 0 || cssH <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (
        this._needsResize ||
        Math.abs(cssW - this.width) >= 0.5 ||
        Math.abs(cssH - this.height) >= 0.5 ||
        dpr !== this.dpr
      ) {
        this.resize(rect);
      }
    }

    resize(existingRect) {
      const rect = existingRect || this.canvas.getBoundingClientRect();
      const cssW = rect.width || this.canvas.clientWidth || window.innerWidth;
      const cssH = rect.height || this.canvas.clientHeight || window.innerHeight;
      if (cssW <= 0 || cssH <= 0) return;

      const prevCx = this.cx;
      const prevCy = this.cy;
      const prevR = this.stadiumRadius;
      const hadLayout = this.width > 0 && this.height > 0 && prevR > 0;

      this._needsResize = false;
      this.width = cssW;
      this.height = cssH;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.pixelScale = 2;

      const targetW = Math.max(1, Math.round(this.width * this.dpr));
      const targetH = Math.max(1, Math.round(this.height * this.dpr));
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.ctx.setTransform(targetW / this.width, 0, 0, targetH / this.height, 0, 0);
      this.ctx.imageSmoothingEnabled = false;

      this.pixelCanvas.width = Math.max(1, Math.ceil(this.width / this.pixelScale));
      this.pixelCanvas.height = Math.max(1, Math.ceil(this.height / this.pixelScale));
      this.pixelCtx.imageSmoothingEnabled = false;

      const topSafe = this.height < 480 ? 48 : 56;
      const botSafe = this.height < 480 ? 52 : 56;
      const usableH = Math.max(120, this.height - topSafe - botSafe);
      this.cx = this.width / 2;
      this.cy = topSafe + usableH / 2;
      this.stadiumRadius = Math.max(72, Math.min(this.width * 0.47, usableH * 0.48, 355));

      if (
        hadLayout &&
        (Math.abs(this.cx - prevCx) > 0.5 ||
          Math.abs(this.cy - prevCy) > 0.5 ||
          Math.abs(this.stadiumRadius - prevR) > 0.5)
      ) {
        const rScale = this.stadiumRadius / prevR;
        const remap = (ent) => {
          if (!ent) return;
          ent.x = this.cx + (ent.x - prevCx) * rScale;
          ent.y = this.cy + (ent.y - prevCy) * rScale;
        };
        remap(this.player);
        for (const e of this.enemies) remap(e);
        for (const h of this.hazards) {
          remap(h);
          if (typeof h.x2 === 'number') h.x2 = this.cx + (h.x2 - prevCx) * rScale;
          if (typeof h.y2 === 'number') h.y2 = this.cy + (h.y2 - prevCy) * rScale;
        }
        for (const sw of this.shockwaves) remap(sw);
        for (const fl of this.flashes) remap(fl);
        for (const p of this.particles) remap(p);
        for (const t of this.texts) remap(t);
      }

      this.updateBumperPositions();
    }

    bindEvents() {
      const handleViewportResize = () => {
        this._needsResize = true;
        this.resize();
      };
      window.addEventListener('resize', handleViewportResize);
      window.addEventListener('orientationchange', () => {
        handleViewportResize();
        requestAnimationFrame(() => this.resize());
        setTimeout(() => this.resize(), 120);
        setTimeout(() => this.resize(), 350);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleViewportResize);
      }
      if (typeof ResizeObserver !== 'undefined') {
        this._resizeObserver = new ResizeObserver(handleViewportResize);
        this._resizeObserver.observe(this.canvas);
      }

      window.addEventListener('keydown', (e) => {
        const k = e.key.toLowerCase();
        this.keys[k] = true;
        if (k === ' ' || k === 'spacebar') {
          if (this.state === 'launch') {
            e.preventDefault();
            this.triggerLaunch();
          } else if (this.state === 'battle') {
            e.preventDefault();
            this.triggerPlayerDash();
          }
        } else if (k === 'e' || k === 'shift') {
          if (this.state === 'battle') {
            e.preventDefault();
            this.triggerPlayerRelease();
          }
        } else if (k === 'escape' || k === 'p') {
          if (this.state === 'battle' || this.state === 'paused') {
            this.togglePause();
          }
        }
      });

      window.addEventListener('keyup', (e) => {
        this.keys[e.key.toLowerCase()] = false;
      });

      window.addEventListener('blur', () => {
        this.keys = Object.create(null);
        this.clearInputs();
      });

      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      this.canvas.addEventListener('pointerdown', (e) => {
        if (this.state !== 'battle') return;
        if (e.button === 2) {
          this.triggerPlayerRelease();
          return;
        }
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;

        if (this.controlMode === 'joystick') {
          this.canvasTap.active = true;
          this.canvasTap.id = e.pointerId;
          this.canvasTap.startX = px;
          this.canvasTap.startY = py;
          this.canvasTap.startTime = performance.now();
          this.canvasTap.movedDist = 0;
          return;
        }

        this.pointer.active = true;
        this.pointer.id = e.pointerId;
        this.pointer.x = px;
        this.pointer.y = py;
        this.pointer.startX = px;
        this.pointer.startY = py;
        this.pointer.startTime = performance.now();
        this.pointer.movedDist = 0;
        try { this.canvas.setPointerCapture(e.pointerId); } catch (_) {}
      });

      this.canvas.addEventListener('pointermove', (e) => {
        if (this.controlMode === 'joystick') {
          if (!this.canvasTap.active || e.pointerId !== this.canvasTap.id) return;
          const rect = this.canvas.getBoundingClientRect();
          const px = e.clientX - rect.left;
          const py = e.clientY - rect.top;
          this.canvasTap.movedDist = Math.hypot(px - this.canvasTap.startX, py - this.canvasTap.startY);
          return;
        }
        if (!this.pointer.active || e.pointerId !== this.pointer.id) return;
        const rect = this.canvas.getBoundingClientRect();
        const px = e.clientX - rect.left;
        const py = e.clientY - rect.top;
        this.pointer.movedDist += Math.hypot(px - this.pointer.x, py - this.pointer.y);
        this.pointer.x = px;
        this.pointer.y = py;
      });

      const endPointer = (e) => {
        if (this.controlMode === 'joystick') {
          if (!this.canvasTap.active || e.pointerId !== this.canvasTap.id) return;
          const elapsed = performance.now() - this.canvasTap.startTime;
          if (this.state === 'battle' && elapsed < 260 && this.canvasTap.movedDist < 24) {
            this.triggerPlayerDash();
          }
          this.canvasTap.active = false;
          this.canvasTap.id = null;
          return;
        }
        if (!this.pointer.active || e.pointerId !== this.pointer.id) return;
        const elapsed = performance.now() - this.pointer.startTime;
        if (this.state === 'battle' && elapsed < 240 && this.pointer.movedDist < 22) {
          this.triggerPlayerDash(this.pointer.x, this.pointer.y);
        }
        this.pointer.active = false;
        this.pointer.id = null;
      };

      this.canvas.addEventListener('pointerup', endPointer);
      this.canvas.addEventListener('pointercancel', endPointer);
    }

    setChassis(chassisId) {
      const found = window.CHASSIS_LIST.find((c) => c.id === chassisId);
      if (found && this.isPartUnlocked('chassis', found.id)) {
        this.selectedChassis = found;
        this.meta.selectedChassis = found.id;
        this.saveMeta();
      }
    }

    setTip(tipId) {
      const found = window.TIP_LIST.find((t) => t.id === tipId);
      if (found && this.isPartUnlocked('tip', found.id)) {
        this.selectedTip = found;
        this.meta.selectedTip = found.id;
        this.saveMeta();
      }
    }

    setDisk(diskId) {
      const found = window.DISK_LIST.find((d) => d.id === diskId);
      if (found && this.isPartUnlocked('disk', found.id)) {
        this.selectedDisk = found;
        this.meta.selectedDisk = found.id;
        this.saveMeta();
      }
    }

    isPartUnlocked(type, id) {
      if (type === 'chassis') return this.meta.unlockedChassis.includes(id);
      if (type === 'tip') return this.meta.unlockedTips.includes(id);
      if (type === 'disk') return this.meta.unlockedDisks.includes(id);
      return false;
    }

    unlockPart(type, id) {
      let list = window.CHASSIS_LIST;
      let unlockedArr = this.meta.unlockedChassis;
      if (type === 'tip') {
        list = window.TIP_LIST;
        unlockedArr = this.meta.unlockedTips;
      } else if (type === 'disk') {
        list = window.DISK_LIST;
        unlockedArr = this.meta.unlockedDisks;
      }

      const item = list.find((x) => x.id === id);
      if (!item) return false;
      if (unlockedArr.includes(id)) {
        if (type === 'chassis') this.setChassis(id);
        else if (type === 'tip') this.setTip(id);
        else this.setDisk(id);
        return true;
      }
      if (this.meta.shards < item.cost) return false;

      this.meta.shards -= item.cost;
      unlockedArr.push(id);
      if (type === 'chassis') this.setChassis(id);
      else if (type === 'tip') this.setTip(id);
      else this.setDisk(id);
      this.saveMeta();
      window.SoundFX.playUpgrade();
      return true;
    }

    getPartMastery(type, id) {
      const key = `${type}:${id}`;
      const raw = (this.meta.partMastery && this.meta.partMastery[key]) || 1;
      return Math.max(1, Math.min(5, Math.floor(raw)));
    }

    getMasteryCost(type, id) {
      return window.UpgradeSystem.getMasteryCost(this.getPartMastery(type, id));
    }

    upgradePartMastery(type, id) {
      if (!this.isPartUnlocked(type, id)) return false;
      const cur = this.getPartMastery(type, id);
      const cost = window.UpgradeSystem.getMasteryCost(cur);
      if (cost === null || this.meta.shards < cost) return false;
      this.meta.shards -= cost;
      if (!this.meta.partMastery || typeof this.meta.partMastery !== 'object') {
        this.meta.partMastery = {};
      }
      this.meta.partMastery[`${type}:${id}`] = cur + 1;
      this.saveMeta();
      window.SoundFX.playUpgrade();
      return true;
    }

    getSelectedMastery() {
      return {
        chassis: this.getPartMastery('chassis', this.selectedChassis.id),
        tip: this.getPartMastery('tip', this.selectedTip.id),
        disk: this.getPartMastery('disk', this.selectedDisk.id)
      };
    }

    startNewRun() {
      this.ownedUpgrades = {};
      this.round = 1;
      this.endlessMode = false;
      this.coins = 0;
      this.rerollCount = 0;
      this.lastRunShards = 0;
      this.stats = { ringOuts: 0, spinOuts: 0, totalKOs: 0, perfectLaunches: 0, bossesDefeated: 0 };

      this.meta.runsPlayed += 1;
      this.saveMeta();

      this.prepareRound();
    }

    getPlayerStats() {
      return window.UpgradeSystem.computeStats(
        this.selectedChassis,
        this.ownedUpgrades,
        this.coins,
        this.selectedTip,
        this.selectedDisk,
        this.getSelectedMastery()
      );
    }

    selectStadiumForRound(r) {
      const types = window.STADIUM_TYPES;
      const byId = (id) => types.find((s) => s.id === id) || types[0];
      const schedule = {
        1: 'classic',
        2: 'pinball',
        3: 'tornado',
        4: 'elemental',
        5: 'abyss',
        6: 'pinball',
        7: 'tornado',
        8: 'elemental',
        9: 'abyss',
        10: 'abyss'
      };
      if (schedule[r]) return byId(schedule[r]);
      const others = types.filter((s) => !this.currentStadium || s.id !== this.currentStadium.id);
      return others[Math.floor(Math.random() * others.length)] || types[0];
    }

    updateBumperPositions() {
      if (!this.bumpers || this.bumpers.length === 0) return;
      for (const b of this.bumpers) {
        b.x = this.cx + Math.cos(b.angle) * (this.stadiumRadius * 0.44);
        b.y = this.cy + Math.sin(b.angle) * (this.stadiumRadius * 0.44);
      }
    }

    prepareRound() {
      this.clearInputs();
      this.particles = [];
      this.shockwaves = [];
      this.flashes = [];
      this.texts = [];
      this.hazards = [];
      this.enemies = [];

      // Configure rotating stadium archetype
      this.currentStadium = this.selectStadiumForRound(this.round);
      const pocketCount = this.currentStadium.pockets || 3;
      this.pockets = [];
      for (let i = 0; i < pocketCount; i++) {
        this.pockets.push(-Math.PI / 2 + (i * Math.PI * 2) / pocketCount);
      }
      this.pocketHalfArc = pocketCount === 6
        ? Math.min(0.26, 0.21 + (this.round - 1) * 0.005)
        : Math.min(0.37, 0.27 + (this.round - 1) * 0.009);

      if (this.currentStadium.id === 'pinball') {
        this.bumpers = [0, 1, 2].map((i) => ({
          angle: -Math.PI / 2 + Math.PI / 3 + (i * Math.PI * 2) / 3,
          x: 0,
          y: 0,
          radius: 17,
          flash: 0
        }));
        this.updateBumperPositions();
      } else {
        this.bumpers = [];
      }

      const st = this.getPlayerStats();
      this.player = new window.BattleTop({
        isPlayer: true,
        name: this.selectedChassis.name,
        archetype: this.selectedChassis.archetype,
        x: this.cx,
        y: this.cy + this.stadiumRadius * 0.42,
        vx: 0,
        vy: 0,
        radius: st.radius,
        color: this.selectedChassis.color,
        accent: this.selectedChassis.accent,
        bladeCount: this.selectedChassis.bladeCount,
        bladeStyle: this.selectedChassis.bladeStyle,
        diskId: this.selectedDisk.id,
        tipId: this.selectedTip.id,
        mastery: this.getSelectedMastery(),
        spinDir: st.spinDir,
        maxRpm: st.maxRpm,
        rpm: st.maxRpm,
        mass: st.mass,
        attack: st.attack,
        speed: st.speed,
        defense: st.defense,
        critChance: st.critChance,
        critMult: st.critMult,
        knockbackMult: st.knockbackMult,
        knockbackResist: st.knockbackResist,
        wallBounceMult: st.wallBounceMult,
        decayMult: st.decayMult,
        passiveRegen: st.passiveRegen,
        dashCooldown: st.dashCooldown,
        maxDashCharges: st.maxDashCharges,
        spinSteal: st.spinSteal,
        coinMult: st.coinMult,
        flags: st
      });

      this.spawnWaveForRound(this.round);

      this.launchTime = 0;
      this.launchPos = 0.5;
      this.state = 'launch';
      if (this.cb.onStateChange) this.cb.onStateChange(this.state);
    }

    spawnWaveForRound(r) {
      const wavePlans = {
        1: ['striker'],
        2: ['striker', 'whirlwind'],
        3: ['boss_titan'],
        4: ['bulwark', 'viper', 'striker'],
        5: ['whirlwind', 'whirlwind', 'viper'],
        6: ['boss_inferno', 'mini'],
        7: ['bulwark', 'bulwark', 'viper'],
        8: ['striker', 'whirlwind', 'viper', 'mini'],
        9: ['bulwark', 'viper', 'viper', 'whirlwind'],
        10: ['boss_omega', 'mini', 'mini']
      };

      let list = wavePlans[r];
      if (!list) {
        // Endless scaling beyond round 10
        const pool = ['striker', 'bulwark', 'whirlwind', 'viper'];
        const count = Math.min(6, 3 + Math.floor((r - 10) / 2));
        list = [];
        if (r % 3 === 0) {
          const bosses = ['boss_titan', 'boss_inferno', 'boss_omega'];
          list.push(bosses[(Math.floor(r / 3)) % bosses.length]);
        }
        while (list.length < count) {
          list.push(pool[Math.floor(Math.random() * pool.length)]);
        }
      }

      const n = list.length;
      let bossName = null;
      for (let i = 0; i < n; i++) {
        const angle = -Math.PI / 2 + ((i - (n - 1) / 2) * 0.72);
        const dist = this.stadiumRadius * 0.44;
        const ex = this.cx + Math.cos(angle) * dist;
        const ey = this.cy + Math.sin(angle) * dist;
        const enemy = window.createEnemyTop(list[i], r, ex, ey);
        enemy.vx = (Math.random() - 0.5) * 60;
        enemy.vy = 30;
        this.enemies.push(enemy);
        if (enemy.isBoss) bossName = enemy.name;
      }

      if (bossName && this.cb.onBossEncounter) {
        this.cb.onBossEncounter(bossName);
        window.SoundFX.playBossWarning();
      }
    }

    triggerLaunch() {
      if (this.state !== 'launch') return;
      // Needle 0..1; perfect zone 0.44..0.56, good zone 0.34..0.66
      const dist = Math.abs(this.launchPos - 0.5);
      const isPerfect = dist <= 0.065;
      const isGood = dist <= 0.16;

      if (isPerfect) {
        this.stats.perfectLaunches += 1;
        const bonusFrac = this.player.flags.overclock ? 0.50 : 0.20;
        this.player.maxRpm = Math.round(this.player.maxRpm * (1 + bonusFrac));
        this.player.rpm = this.player.maxRpm;
        if (this.player.flags.overclock) {
          this.player.frenzyTimer = 6.0;
        }
        this.texts.push(new window.FloatingText(
          this.player.x,
          this.player.y - 34,
          this.player.flags.overclock ? 'OVERCLOCK LAUNCH!' : 'PERFECT LAUNCH!',
          '#fbbf24',
          17
        ));
        this.shockwaves.push(new window.Shockwave(this.player.x, this.player.y, 110, '#fbbf24', 0.45));
      } else if (isGood) {
        this.player.rpm = Math.round(this.player.maxRpm * 1.08);
        this.texts.push(new window.FloatingText(this.player.x, this.player.y - 32, 'CLEAN RIP!', '#34d399', 15));
      } else {
        this.texts.push(new window.FloatingText(this.player.x, this.player.y - 32, 'RIP!', '#38bdf8', 14));
      }

      // Initial velocity kick
      this.player.vx = (Math.random() - 0.5) * 90;
      this.player.vy = -170;
      window.SoundFX.playLaunch(isPerfect);

      this.state = 'battle';
      if (this.cb.onStateChange) this.cb.onStateChange(this.state);
      if (this.cb.onHudUpdate) this.cb.onHudUpdate();
    }

    triggerPlayerDash(targetX, targetY) {
      if (!this.player || !this.player.alive || this.player.ringingOut) return;
      if (this.player.dashCharges <= 0) return;

      this.player.dashCharges -= 1;
      this.player.dashActiveTimer = 0.24;

      // Determine dash direction
      let dx = 0;
      let dy = 0;
      if (targetX !== undefined && targetY !== undefined) {
        dx = targetX - this.player.x;
        dy = targetY - this.player.y;
      } else if (this.controlMode === 'joystick' && this.joystick.active && this.joystick.mag > 0.1) {
        dx = this.joystick.x;
        dy = this.joystick.y;
      } else if (this.controlMode === 'traditional' && this.pointer.active) {
        dx = this.pointer.x - this.player.x;
        dy = this.pointer.y - this.player.y;
      } else {
        // Keyboard or nearest enemy
        if (this.keys['w'] || this.keys['arrowup']) dy -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) dy += 1;
        if (this.keys['a'] || this.keys['arrowleft']) dx -= 1;
        if (this.keys['d'] || this.keys['arrowright']) dx += 1;
        if (dx === 0 && dy === 0) {
          const nearest = this.getNearestEnemy(this.player);
          if (nearest) {
            dx = nearest.x - this.player.x;
            dy = nearest.y - this.player.y;
          } else {
            dy = -1;
          }
        }
      }

      const len = Math.hypot(dx, dy) || 1;
      dx /= len;
      dy /= len;

      const impulse = (this.player.flags.hyperdrive ? 560 : 440)
        * (this.player.flags.dashImpulseMult || 1.0)
        * this.player.getEffectiveSpeed();
      this.player.vx = dx * impulse;
      this.player.vy = dy * impulse;

      if (this.player.flags.phantomPhase) {
        this.player.phaseTimer = 0.35;
        this.shockwaves.push(new window.Shockwave(this.player.x, this.player.y, 85, '#c084fc', 0.3));
      }

      if (this.player.flags.plasmaNova) {
        this.hazards.push(new window.Hazard({
          type: 'plasmaRing',
          owner: this.player,
          x: this.player.x,
          y: this.player.y,
          maxRadius: 120,
          damage: 34 * this.player.getEffectiveAttack(),
          knockback: 180,
          life: 0.42,
          color: '#c084fc'
        }));
      }

      if (this.player.flags.hyperdrive) {
        this.shockwaves.push(new window.Shockwave(this.player.x, this.player.y, 95, '#38bdf8', 0.28));
      }

      if (this.player.flags.dragonsBreath) {
        const baseAng = Math.atan2(dy, dx);
        const count = 5;
        const spread = 0.55;
        for (let i = 0; i < count; i++) {
          const ang = baseAng + (i - (count - 1) / 2) * (spread / (count - 1));
          this.hazards.push(new window.Hazard({
            type: 'fireball',
            owner: this.player,
            x: this.player.x + Math.cos(ang) * 18,
            y: this.player.y + Math.sin(ang) * 18,
            vx: Math.cos(ang) * 340,
            vy: Math.sin(ang) * 340,
            radius: 9,
            damage: (20 + this.player.flags.dragonsBreath * 12) * this.player.getEffectiveAttack(),
            knockback: 90,
            life: 0.95
          }));
        }
      }

      if (this.player.flags.smokeBomb) {
        this.hazards.push(new window.Hazard({
          type: 'smoke',
          owner: this.player,
          x: this.player.x,
          y: this.player.y,
          radius: 52 + this.player.flags.smokeBomb * 10,
          damage: 0,
          life: 4.2,
          color: '#475569'
        }));
      }

      if (this.player.flags.mirageMist) {
        this.hazards.push(new window.Hazard({
          type: 'decoy',
          owner: this.player,
          x: this.player.x,
          y: this.player.y,
          radius: 18,
          damage: 48 * this.player.getEffectiveAttack(),
          knockback: 260,
          life: 3.4
        }));
      }

      if (this.player.flags.noxiousIgnition) {
        for (const h of this.hazards) {
          if (h.life > 0 && h.type === 'smoke' && Math.hypot(h.x - this.player.x, h.y - this.player.y) < h.radius + this.player.radius + 12) {
            this.detonateSmoke(h);
          }
        }
      }

      this.shockwaves.push(new window.Shockwave(this.player.x, this.player.y, 64, '#38f0ff', 0.22, 4));
      this.spawnParticles(this.player.x, this.player.y, '#38bdf8', 8, 220, 'streak');
      this.spawnParticles(this.player.x, this.player.y, '#ffffff', 4, 150, 'star');
      window.SoundFX.playDash();
    }

    getPlayerReleaseTags() {
      const p = this.player;
      if (!p || !p.flags) return ['SMOKE'];
      const f = p.flags;
      const tags = [];
      if (f.cinderSlick) tags.push('OIL');
      if (f.smokeBomb || f.chokingMiasma) tags.push('SMOKE');
      if (f.blaze || f.dragonsBreath || f.firewhirl || f.brimstoneMortar) tags.push('FIRE');
      if (f.blackIce || f.frostAura || f.rimeShards || f.glacierSpike || f.absoluteZero) tags.push('ICE');
      if (f.acidicRim || f.toxicSpindle || f.plagueSporeburst) tags.push('ACID');
      if (f.vortexMines) tags.push('MINE');
      if (f.mirageMist) tags.push('DECOY');
      return tags.length > 0 ? tags : ['SMOKE'];
    }

    triggerPlayerRelease() {
      const p = this.player;
      if (this.state !== 'battle' || !p || !p.alive || p.ringingOut) return;
      if (p.releaseTimer > 0) return;

      const cd = Math.max(1.6, 3.2 * (p.dashCooldown / 2.6));
      p.releaseCooldown = cd;
      p.releaseTimer = cd;

      const tags = this.getPlayerReleaseTags();
      const f = p.flags || {};
      const atk = p.getEffectiveAttack();
      const has = (t) => tags.includes(t);

      if (has('OIL')) {
        this.hazards.push(new window.Hazard({
          type: 'oil',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 36 + (f.cinderSlick || 1) * 6,
          life: 6.5
        }));
      }

      if (has('SMOKE')) {
        const toxic = Boolean(f.chokingMiasma);
        this.hazards.push(new window.Hazard({
          type: 'smoke',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 56 + (f.smokeBomb || f.chokingMiasma || 0) * 10,
          damage: toxic ? 16 * (f.chokingMiasma || 1) * atk : 0,
          life: 4.6,
          color: toxic ? '#3f6212' : '#475569'
        }));
      }

      if (has('FIRE')) {
        this.hazards.push(new window.Hazard({
          type: 'fire',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 38 + (f.blaze || 1) * 4,
          damage: (24 + (f.blaze || 1) * 8) * atk,
          life: 3.0
        }));
        for (const h of this.hazards) {
          if (h.life <= 0) continue;
          if (Math.hypot(h.x - p.x, h.y - p.y) < h.radius + 45) {
            if (h.type === 'oil') this.detonateOil(h);
            else if (h.type === 'smoke' && f.noxiousIgnition) this.detonateSmoke(h);
          }
        }
      }

      if (has('ICE')) {
        this.hazards.push(new window.Hazard({
          type: 'icePatch',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 38 + (f.blackIce || 1) * 5,
          life: 5.5
        }));
        for (let i = 0; i < 4; i++) {
          const ang = (i / 4) * Math.PI * 2 + p.angle;
          this.hazards.push(new window.Hazard({
            type: 'icicle',
            owner: p,
            x: p.x,
            y: p.y,
            vx: Math.cos(ang) * 280,
            vy: Math.sin(ang) * 280,
            radius: 7,
            damage: 18 * atk,
            life: 0.85
          }));
        }
      }

      if (has('ACID')) {
        this.hazards.push(new window.Hazard({
          type: 'acid',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 34 + (f.acidicRim || 1) * 5,
          damage: (20 + (f.acidicRim || 1) * 8) * atk,
          life: 4.0
        }));
      }

      if (has('MINE')) {
        this.hazards.push(new window.Hazard({
          type: 'mine',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 14,
          damage: 46 * (f.vortexMines || 1) * atk,
          knockback: 260,
          life: 6.5
        }));
      }

      if (has('DECOY')) {
        this.hazards.push(new window.Hazard({
          type: 'decoy',
          owner: p,
          x: p.x,
          y: p.y,
          radius: 18,
          damage: 48 * atk,
          knockback: 260,
          life: 3.4
        }));
      }

      if (f.noxiousIgnition && !has('FIRE')) {
        for (const h of this.hazards) {
          if (h.life > 0 && h.type === 'smoke' && Math.hypot(h.x - p.x, h.y - p.y) < h.radius + p.radius + 12) {
            this.detonateSmoke(h);
          }
        }
      }

      const label = `WEAPON: ${tags.slice(0, 2).join('+')}${tags.length > 2 ? '+' : ''}`;
      const ventColor = has('FIRE') ? '#ff7b00'
        : has('ACID') ? '#4ade80'
        : has('ICE') ? '#38f0ff'
        : has('OIL') ? '#a855f7'
        : has('MINE') ? '#c084fc'
        : '#cbd5e1';
      this.shockwaves.push(new window.Shockwave(p.x, p.y, 92, ventColor, 0.3, 4));
      this.spawnParticles(p.x, p.y, ventColor, 12, 160);
      this.texts.push(new window.FloatingText(p.x, p.y - 28, label, ventColor, 12));
      window.SoundFX.playVent();
      if (this.cb.onHudUpdate) this.cb.onHudUpdate();
    }

    getNearestEnemy(fromTop) {
      let best = null;
      let bestD = Infinity;
      for (const e of this.enemies) {
        if (!e.alive || e.ringingOut) continue;
        const d = Math.hypot(e.x - fromTop.x, e.y - fromTop.y);
        if (d < bestD) {
          bestD = d;
          best = e;
        }
      }
      return best;
    }

    togglePause() {
      if (this.state === 'battle') {
        this.clearInputs();
        this.previousState = 'battle';
        this.state = 'paused';
        if (this.cb.onStateChange) this.cb.onStateChange(this.state);
      } else if (this.state === 'paused') {
        this.clearInputs();
        this.state = this.previousState || 'battle';
        if (this.cb.onStateChange) this.cb.onStateChange(this.state);
      }
    }

    openWorkbenchFromDraft() {
      if (this.state === 'draft') {
        this.previousState = 'draft';
        this.state = 'paused';
        if (this.cb.onStateChange) this.cb.onStateChange(this.state);
      }
    }

    abandonRun() {
      this.clearInputs();
      this.state = 'title';
      if (this.cb.onStateChange) this.cb.onStateChange(this.state);
    }

    pickUpgrade(upgradeId) {
      const upg = window.UpgradeSystem.getById(upgradeId);
      if (!upg) return;
      const cur = this.ownedUpgrades[upgradeId] || 0;
      if (cur < upg.maxStacks) {
        this.ownedUpgrades[upgradeId] = cur + 1;
      }
      window.SoundFX.playUpgrade();

      this.round += 1;
      this.rerollCount = 0;
      this.prepareRound();
    }

    getRerollCost() {
      return 15 + this.rerollCount * 10;
    }

    rerollDraft() {
      const cost = this.getRerollCost();
      if (this.coins < cost) return null;
      this.coins -= cost;
      this.rerollCount += 1;
      window.SoundFX.playClick();
      if (this.cb.onHudUpdate) this.cb.onHudUpdate();
      return window.UpgradeSystem.rollChoices(this.ownedUpgrades, this.round, 3);
    }

    continueEndless() {
      this.endlessMode = true;
      this.enterDraftPhase();
    }

    enterDraftPhase() {
      this.clearInputs();
      this.state = 'draft';
      const choices = window.UpgradeSystem.rollChoices(this.ownedUpgrades, this.round, 3);
      if (this.cb.onEnterDraft) this.cb.onEnterDraft(choices);
      if (this.cb.onStateChange) this.cb.onStateChange(this.state);
    }

    loop(now) {
      const dt = Math.min(0.033, Math.max(0.001, (now - this.lastFrame) / 1000));
      this.lastFrame = now;

      this.update(dt);
      this.render();

      requestAnimationFrame((t) => this.loop(t));
    }

    update(dt) {
      if (this.state === 'launch') {
        this.launchTime += dt;
        this.launchPos = 0.5 + 0.46 * Math.sin(this.launchTime * 3.8);
        if (this.cb.onLaunchTick) this.cb.onLaunchTick(this.launchPos);
        return;
      }

      if (this.state !== 'battle') return;

      if (this.shakeTimer > 0) this.shakeTimer -= dt;
      if (this.hitstopTimer > 0) {
        this.hitstopTimer -= dt;
        this.updateEffects(dt * 0.25);
        return;
      }

      this.updatePlayerControls(dt);
      this.updateEnemiesAI(dt);

      const allTops = [this.player, ...this.enemies];
      for (const top of allTops) {
        this.updateTopPhysics(top, dt);
      }

      this.resolveTopCollisions(allTops);
      this.updateUpgradesAndHazards(dt);
      this.updateEffects(dt);

      // Check win / loss conditions
      if (!this.player.alive && !this.player.ringingOut) {
        this.finishRun(false);
        return;
      }

      const activeEnemies = this.enemies.filter((e) => e.alive || e.ringingOut);
      if (activeEnemies.length === 0 && this.player.alive) {
        // Clear round!
        const roundBonus = 12 + this.round * 3;
        this.coins += Math.round(roundBonus * this.player.coinMult);
        if (this.round > this.meta.bestRound) {
          this.meta.bestRound = this.round;
          this.saveMeta();
        }
        if (this.round === 10 && !this.endlessMode) {
          this.finishRun(true);
        } else {
          this.enterDraftPhase();
        }
        return;
      }

      this.hudSyncTimer -= dt;
      if (this.hudSyncTimer <= 0) {
        this.hudSyncTimer = 0.08;
        if (this.cb.onHudUpdate) this.cb.onHudUpdate();
      }
    }

    updatePlayerControls(dt) {
      const p = this.player;
      if (!p || !p.alive || p.ringingOut) return;

      let ax = 0;
      let ay = 0;

      if (this.keys['w'] || this.keys['arrowup']) ay -= 1;
      if (this.keys['s'] || this.keys['arrowdown']) ay += 1;
      if (this.keys['a'] || this.keys['arrowleft']) ax -= 1;
      if (this.keys['d'] || this.keys['arrowright']) ax += 1;

      if (ax !== 0 || ay !== 0) {
        const len = Math.hypot(ax, ay);
        ax /= len;
        ay /= len;
      } else if (this.controlMode === 'joystick' && this.joystick.active && this.joystick.mag > 0) {
        ax = this.joystick.x;
        ay = this.joystick.y;
      } else if (this.controlMode === 'traditional' && this.pointer.active) {
        const dx = this.pointer.x - p.x;
        const dy = this.pointer.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 10) {
          const strength = Math.min(1, dist / 75);
          ax = (dx / dist) * strength;
          ay = (dy / dist) * strength;
        }
      }

      const accel = 580
        * (1 + (p.flags.turboStacks || 0) * 0.22)
        * (p.flags.accelMult || 1.0)
        * p.getEffectiveSpeed();
      p.vx += ax * accel * dt;
      p.vy += ay * accel * dt;
    }

    updateEnemiesAI(dt) {
      const p = this.player;
      const activeDecoy = this.hazards.find((h) => h.type === 'decoy' && h.life > 0);
      for (const e of this.enemies) {
        if (!e.alive || e.ringingOut) continue;
        if (e.frozenTimer > 0) continue;

        const targetX = activeDecoy ? activeDecoy.x : p.x;
        const targetY = activeDecoy ? activeDecoy.y : p.y;
        const dx = targetX - e.x;
        const dy = targetY - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = dx / dist;
        const ny = dy / dist;

        const distCenter = Math.hypot(e.x - this.cx, e.y - this.cy);
        const rimPullX = (this.cx - e.x) / (distCenter || 1);
        const rimPullY = (this.cy - e.y) / (distCenter || 1);

        let dirX = nx;
        let dirY = ny;

        if (e.blindTimer > 0) {
          e.aiPhaseAngle += dt * 7.5;
          dirX = Math.cos(e.aiPhaseAngle);
          dirY = Math.sin(e.aiPhaseAngle);
        } else if (e.archetype === 'bulwark' || e.archetype === 'boss_titan') {
          // Hold center while angling toward target
          dirX = nx * 0.45 + rimPullX * (distCenter > 55 ? 0.85 : 0.15);
          dirY = ny * 0.45 + rimPullY * (distCenter > 55 ? 0.85 : 0.15);
        } else if (e.archetype === 'whirlwind' || e.archetype === 'boss_omega') {
          // Orbit and weave
          e.aiPhaseAngle += dt * 2.1;
          const tangentX = -ny;
          const tangentY = nx;
          dirX = nx * 0.55 + tangentX * Math.sin(e.aiPhaseAngle) * 0.85;
          dirY = ny * 0.55 + tangentY * Math.sin(e.aiPhaseAngle) * 0.85;
        }

        // Danger avoidance near outer rim
        if (distCenter > this.stadiumRadius * 0.78 && e.blindTimer <= 0) {
          dirX += rimPullX * 1.1;
          dirY += rimPullY * 1.1;
        }

        const len = Math.hypot(dirX, dirY) || 1;
        const accel = 400 * e.getEffectiveSpeed();
        e.vx += (dirX / len) * accel * dt;
        e.vy += (dirY / len) * accel * dt;

        // Aggressive enemy dash
        e.aiDashTimer -= dt;
        if (e.blindTimer <= 0 && e.aiDashTimer <= 0 && dist < 240 && distCenter < this.stadiumRadius * 0.72) {
          e.aiDashTimer = e.isBoss ? 2.1 : 2.9 + Math.random() * 1.5;
          const burst = (e.archetype === 'viper' ? 370 : 300) * e.getEffectiveSpeed();
          e.vx += nx * burst;
          e.vy += ny * burst;
          e.dashActiveTimer = 0.2;
          this.spawnParticles(e.x, e.y, e.color, 6, 120);
        }
      }
    }

    updateTopPhysics(top, dt) {
      if (!top.alive && !top.ringingOut) return;

      if (top.ringingOut) {
        top.ringOutTimer += dt;
        top.x += top.vx * dt;
        top.y += top.vy * dt;
        top.angle += 24 * dt;
        if (top.ringOutTimer >= 0.45) {
          top.ringingOut = false;
          top.alive = false;
          this.onTopEliminated(top, 'ringout');
        }
        return;
      }

      // Timers
      if (top.dashActiveTimer > 0) top.dashActiveTimer -= dt;
      if (top.releaseTimer > 0) top.releaseTimer = Math.max(0, top.releaseTimer - dt);
      if (top.ricochetTimer > 0) top.ricochetTimer -= dt;
      if (top.frenzyTimer > 0) top.frenzyTimer -= dt;
      if (top.chillTimer > 0) top.chillTimer -= dt;
      if (top.phaseTimer > 0) top.phaseTimer -= dt;
      if (top.hitFlashTimer > 0) top.hitFlashTimer -= dt;
      if (top.acidTimer > 0) top.acidTimer -= dt;
      if (top.blindTimer > 0) top.blindTimer -= dt;
      if (top.oilTimer > 0) top.oilTimer -= dt;
      if (top.iceSlideTimer > 0) top.iceSlideTimer -= dt;
      if (top.frozenTimer > 0) top.frozenTimer -= dt;

      // Burn & Poison DoT
      if (top.burnTimer > 0) {
        top.burnTimer -= dt;
        const phoenixBoost = top.burnOwner && top.burnOwner.flags.phoenixPinion ? 2.0 : 1.0;
        const bDmg = top.burnDps * phoenixBoost * dt;
        top.rpm = Math.max(0, top.rpm - bDmg);
        top.lastDamagedBy = top.burnOwner || top.lastDamagedBy;
        if (top.burnOwner && top.burnOwner.alive && top.burnOwner.flags.phoenixPinion) {
          top.burnOwner.rpm = Math.min(top.burnOwner.maxRpm, top.burnOwner.rpm + bDmg * 0.30);
        }
      }

      if (top.poisonStacks > 0) {
        top.poisonTimer -= dt;
        const pDmg = top.poisonStacks * 8 * dt;
        top.rpm = Math.max(0, top.rpm - pDmg);
        top.lastDamagedBy = top.poisonOwner || top.lastDamagedBy;
        if (top.poisonTimer <= 0) {
          top.poisonStacks = Math.max(0, top.poisonStacks - 1);
          top.poisonTimer = top.poisonStacks > 0 ? 1.5 : 0;
        }
      }

      if (top.dashCharges < top.maxDashCharges) {
        top.dashTimer += dt;
        if (top.dashTimer >= top.dashCooldown) {
          top.dashTimer -= top.dashCooldown;
          top.dashCharges += 1;
        }
      } else {
        top.dashTimer = 0;
      }

      if (top.flags.aegisShell && !top.shieldReady) {
        top.shieldCooldown -= dt;
        if (top.shieldCooldown <= 0) {
          top.shieldReady = true;
          this.texts.push(new window.FloatingText(top.x, top.y - 28, 'AEGIS READY', '#38bdf8', 12));
        }
      }

      // Concave Bowl Gravity (or Tornado Ridge outward plateau)
      const dxC = this.cx - top.x;
      const dyC = this.cy - top.y;
      const distC = Math.hypot(dxC, dyC);
      if (distC > 1) {
        const bowlStrength = (top.flags.gravityWell ? 1.55 : 1.18) * (top.flags.bowlGripMult || 1.0);
        let pull = (distC / this.stadiumRadius) * 210 * bowlStrength;
        if (this.currentStadium.id === 'tornado' && distC < this.stadiumRadius * 0.36) {
          pull = -260;
        }
        top.vx += (dxC / distC) * pull * dt;
        top.vy += (dyC / distC) * pull * dt;
      }

      // Elemental Floor Stadium Effects
      if (this.currentStadium.id === 'elemental') {
        if (distC < this.stadiumRadius * 0.44) {
          top.iceSlideTimer = Math.max(top.iceSlideTimer, 0.16);
        } else if (distC > this.stadiumRadius * 0.78) {
          top.rpm = Math.max(0, top.rpm - 12 * dt);
          if (Math.random() < dt * 2.5) {
            this.spawnParticles(top.x, top.y, '#ff7b00', 1, 60);
          }
        }
      }

      // Pinball Pit Bumper Collisions
      if (this.bumpers.length > 0) {
        for (const b of this.bumpers) {
          const bdx = top.x - b.x;
          const bdy = top.y - b.y;
          const bd = Math.hypot(bdx, bdy);
          const minBd = top.radius + b.radius;
          if (bd < minBd) {
            const nx = bd > 0.01 ? bdx / bd : 1;
            const ny = bd > 0.01 ? bdy / bd : 0;
            top.x = b.x + nx * minBd;
            top.y = b.y + ny * minBd;
            const vn = top.vx * nx + top.vy * ny;
            if (vn < 0) {
              top.vx -= 2.45 * vn * nx;
              top.vy -= 2.45 * vn * ny;
            } else {
              top.vx += nx * 180;
              top.vy += ny * 180;
            }
            b.flash = 0.18;
            if (top.flags.ricochetMaster) top.ricochetTimer = 1.8;
            this.spawnParticles(b.x + nx * b.radius, b.y + ny * b.radius, '#ffd43b', 5, 140);
            window.SoundFX.playClash(0.65, false);
          }
        }
      }

      // Linear Drag & Speed Cap (reduced traction on Oil, Ice, or Ball Bearing tip)
      const isSliding = top.oilTimer > 0 || top.iceSlideTimer > 0 || top.frozenTimer > 0;
      const dragBase = isSliding ? 0.88 : (top.flags.slickTip ? 0.62 : 0.45);
      top.vx *= Math.pow(dragBase, dt);
      top.vy *= Math.pow(dragBase, dt);

      const maxSpd = 350 * top.getEffectiveSpeed() * (isSliding ? 1.28 : 1.0);
      const spd = Math.hypot(top.vx, top.vy);
      if (spd > maxSpd && top.dashActiveTimer <= 0 && !isSliding) {
        top.vx = (top.vx / spd) * maxSpd;
        top.vy = (top.vy / spd) * maxSpd;
      }

      top.x += top.vx * dt;
      top.y += top.vy * dt;

      // Spin Visual & Trail
      const rpmRatio = Math.max(0.15, top.rpm / top.maxRpm);
      top.angle += (top.frozenTimer > 0 ? 1.5 : 12 + 22 * rpmRatio) * top.spinDir * dt;
      top.orbitalAngle += 3.6 * dt;

      if (spd > 95 || top.dashActiveTimer > 0) {
        top.trail.push({ x: top.x, y: top.y });
        if (top.trail.length > 8) top.trail.shift();
      } else if (top.trail.length > 0) {
        top.trail.shift();
      }

      // Rail Rider check
      const newDist = Math.hypot(top.x - this.cx, top.y - this.cy);
      if (top.flags.railRider && newDist > this.stadiumRadius * 0.72) {
        top.railCharge = Math.min(1, top.railCharge + dt * 1.4);
      } else {
        top.railCharge = Math.max(0, top.railCharge - dt * 0.65);
      }

      // Passive RPM decay & regen
      let decayRate = (13 + (spd / 320) * 6) * top.decayMult;
      let regenRate = top.passiveRegen;

      if (top.flags.flywheel && spd > 200) {
        regenRate += 18 * top.flags.flywheel;
      }
      if (top.flags.centerSanctuary && newDist < this.stadiumRadius * 0.34) {
        regenRate += 35;
      }

      top.rpm += (regenRate - decayRate) * dt;
      top.rpm = Math.min(top.maxRpm, top.rpm);

      // Phoenix Pinion trigger below 25% RPM once per round
      if (top.flags.phoenixPinion && !top.phoenixUsed && top.rpm > 0 && top.rpm < top.maxRpm * 0.25) {
        top.phoenixUsed = true;
        top.rpm = Math.min(top.maxRpm, top.rpm + Math.round(top.maxRpm * 0.18));
        top.frenzyTimer = 5.0;
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 175, '#ff7b00', 0.48, 7));
        this.texts.push(new window.FloatingText(top.x, top.y - 34, 'PHOENIX REBIRTH!', '#ffd43b', 15));
        this.radialBlast(top, 180, 390, 58 * top.getEffectiveAttack());
        for (const e of this.enemies) {
          if (e.alive && Math.hypot(e.x - top.x, e.y - top.y) < 185) {
            this.applyBurn(e, top, 4.5, 28 * top.getEffectiveAttack());
          }
        }
        window.SoundFX.playIgnite();
      }

      if (top.rpm > 0 && top.rpm < top.maxRpm * 0.25 && Math.random() < dt * 7) {
        this.spawnParticles(top.x, top.y, Math.random() < 0.5 ? '#ff3864' : '#ffd43b', 1, 130, 'streak');
      }

      if (top.rpm <= 0) {
        if (top.flags.secondWind && !top.secondWindUsed) {
          top.secondWindUsed = true;
          top.rpm = Math.round(top.maxRpm * 0.38);
          this.shockwaves.push(new window.Shockwave(top.x, top.y, 140, '#34d399', 0.45));
          this.texts.push(new window.FloatingText(top.x, top.y - 30, 'SECOND WIND!', '#34d399', 16));
          this.radialBlast(top, 145, 290, 45);
          window.SoundFX.playUpgrade();
        } else {
          top.rpm = 0;
          top.alive = false;
          this.onTopEliminated(top, 'spinout');
          return;
        }
      }

      // Stadium Rim & Pocket Collision
      const outX = top.x - this.cx;
      const outY = top.y - this.cy;
      const rDist = Math.hypot(outX, outY);
      const limit = this.stadiumRadius - top.radius;

      if (rDist > limit) {
        const angle = Math.atan2(outY, outX);
        const inPocket = this.isAngleInPocket(angle);

        if (inPocket) {
          // Pocket Magnet rescue pull for player
          if (top.flags.pocketMag && rDist < this.stadiumRadius + 4) {
            const nx = outX / (rDist || 1);
            const ny = outY / (rDist || 1);
            const saveForce = 420 * top.flags.pocketMag;
            top.vx -= nx * saveForce * dt;
            top.vy -= ny * saveForce * dt;
          }
          if (rDist > this.stadiumRadius + top.radius * 0.32) {
            top.ringingOut = true;
            top.ringOutTimer = 0;
            const nx = outX / (rDist || 1);
            const ny = outY / (rDist || 1);
            top.vx = nx * 360;
            top.vy = ny * 360;
            window.SoundFX.playRingOut();
          }
        } else {
          // Solid Stadium Wall Bounce
          const nx = outX / (rDist || 1);
          const ny = outY / (rDist || 1);
          top.x = this.cx + nx * limit;
          top.y = this.cy + ny * limit;

          const vn = top.vx * nx + top.vy * ny;
          if (vn > 0) {
            const restitution = Math.min(1.25, 0.84 * top.wallBounceMult);
            top.vx -= (1 + restitution) * vn * nx;
            top.vy -= (1 + restitution) * vn * ny;
            top.rpm = Math.max(10, top.rpm - 6);

            if (vn > 85) {
              const wallX = top.x + nx * top.radius;
              const wallY = top.y + ny * top.radius;
              this.spawnDirectionalSparks(wallX, wallY, nx, ny, '#38f0ff', 5, 220);
              this.flashes.push(new window.ImpactFlash(wallX, wallY, Math.atan2(nx, -ny), 14, '#38f0ff', false, 0.1));
            }

            if (top.flags.ricochetMaster) {
              top.ricochetTimer = 1.8;
              this.spawnParticles(top.x, top.y, '#38bdf8', 6, 170, 'streak');
              this.shockwaves.push(new window.Shockwave(top.x, top.y, 52, '#38bdf8', 0.2, 4));
            }
          }
        }
      }
    }

    isAngleInPocket(angle) {
      for (const pAngle of this.pockets) {
        let diff = Math.atan2(Math.sin(angle - pAngle), Math.cos(angle - pAngle));
        if (Math.abs(diff) <= this.pocketHalfArc) return true;
      }
      return false;
    }

    resolveTopCollisions(allTops) {
      for (let i = 0; i < allTops.length; i++) {
        const a = allTops[i];
        if (!a.alive || a.ringingOut) continue;

        for (let j = i + 1; j < allTops.length; j++) {
          const b = allTops[j];
          if (!b.alive || b.ringingOut) continue;

          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius;

          if (dist < minDist) {
            const nx = dist > 0.001 ? dx / dist : 1;
            const ny = dist > 0.001 ? dy / dist : 0;
            const overlap = minDist - dist;

            // Positional separation weighted by inverse mass
            const totalMass = a.mass + b.mass;
            a.x -= nx * overlap * (b.mass / totalMass);
            a.y -= ny * overlap * (b.mass / totalMass);
            b.x += nx * overlap * (a.mass / totalMass);
            b.y += ny * overlap * (a.mass / totalMass);

            // Relative velocity along normal
            const rvx = b.vx - a.vx;
            const rvy = b.vy - a.vy;
            const velAlongNormal = rvx * nx + rvy * ny;
            const relSpeed = Math.hypot(rvx, rvy);

            // Impulse
            const restitution = 1.12;
            const jImpulse = velAlongNormal < 0
              ? (-(1 + restitution) * velAlongNormal) / (1 / a.mass + 1 / b.mass)
              : 140;

            const impulseX = jImpulse * nx;
            const impulseY = jImpulse * ny;

            // Apply knockback with attack/resist modifiers
            this.applyClashImpulse(a, b, impulseX, impulseY, relSpeed, nx, ny);
          }
        }
      }
    }

    applyClashImpulse(a, b, impX, impY, relSpeed, nx, ny) {
      const aResist = 1 - a.knockbackResist;
      const bResist = 1 - b.knockbackResist;

      // Aegis Shell check
      if (a.shieldReady) {
        a.shieldReady = false;
        a.shieldCooldown = 8.0;
        b.vx += nx * 420;
        b.vy += ny * 420;
        this.shockwaves.push(new window.Shockwave(a.x, a.y, 105, '#38bdf8', 0.35));
        this.texts.push(new window.FloatingText(a.x, a.y - 26, 'AEGIS BLOCK!', '#38bdf8', 14));
        window.SoundFX.playClash(0.9, true);
        return;
      }
      if (b.shieldReady) {
        b.shieldReady = false;
        b.shieldCooldown = 8.0;
        a.vx -= nx * 420;
        a.vy -= ny * 420;
        this.shockwaves.push(new window.Shockwave(b.x, b.y, 105, '#38bdf8', 0.35));
        this.texts.push(new window.FloatingText(b.x, b.y - 26, 'AEGIS BLOCK!', '#38bdf8', 14));
        window.SoundFX.playClash(0.9, true);
        return;
      }

      const aKbOut = a.knockbackMult
        * (a.dashActiveTimer > 0 ? 1.35 : 1.0)
        * (b.chillTimer > 0 ? 1.15 : 1.0)
        * (b.frozenTimer > 0 ? 1.80 : 1.0)
        * (b.acidTimer > 0 ? 1.25 : 1.0);
      const bKbOut = b.knockbackMult
        * (b.dashActiveTimer > 0 ? 1.35 : 1.0)
        * (a.chillTimer > 0 ? 1.15 : 1.0)
        * (a.frozenTimer > 0 ? 1.80 : 1.0)
        * (a.acidTimer > 0 ? 1.25 : 1.0);

      if (a.phaseTimer <= 0) {
        a.vx -= (impX / a.mass) * bKbOut * aResist;
        a.vy -= (impY / a.mass) * bKbOut * aResist;
      }
      if (b.phaseTimer <= 0) {
        b.vx += (impX / b.mass) * aKbOut * bResist;
        b.vy += (impY / b.mass) * aKbOut * bResist;
      }

      // Compute RPM damage both ways
      const speedFactor = 0.65 + Math.min(1.6, relSpeed / 290);
      const dmgAtoB = this.computeClashDamage(a, b, speedFactor);
      const dmgBtoA = this.computeClashDamage(b, a, speedFactor);

      // Apply damage to B
      b.rpm = Math.max(0, b.rpm - dmgAtoB.dmg);
      b.lastDamagedBy = a;
      b.hitFlashTimer = 0.08;

      // Apply damage to A (unless phantom phase)
      if (a.phaseTimer <= 0) {
        let taken = dmgBtoA.dmg;
        if (a.flags.shockAbsorber) {
          taken *= 0.72;
          a.dashTimer += taken * 0.012;
        }
        a.rpm = Math.max(0, a.rpm - taken);
        a.lastDamagedBy = b;
        a.hitFlashTimer = 0.08;
      }

      // Kinetic Siphon
      if (a.spinSteal > 0) {
        a.rpm = Math.min(a.maxRpm, a.rpm + dmgAtoB.dmg * a.spinSteal);
      }
      if (b.spinSteal > 0) {
        b.rpm = Math.min(b.maxRpm, b.rpm + dmgBtoA.dmg * b.spinSteal);
      }

      // Spiked Guard
      if (a.flags.spiked) {
        b.rpm = Math.max(0, b.rpm - dmgBtoA.dmg * 0.40 * a.flags.spiked);
      }
      if (b.flags.spiked) {
        a.rpm = Math.max(0, a.rpm - dmgAtoB.dmg * 0.40 * b.flags.spiked);
      }

      // Counter-Spin & Supernova Core
      a.clashCount += 1;
      b.clashCount += 1;
      this.handleClashMilestones(a);
      this.handleClashMilestones(b);

      // Friction Sparks & Elemental Clash Hooks
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      this.spawnFrictionSparks(a, midX, midY);
      this.spawnFrictionSparks(b, midX, midY);

      this.applyElementalClashHooks(a, b, dmgAtoB, midX, midY);
      this.applyElementalClashHooks(b, a, dmgBtoA, midX, midY);

      // Guillotine Ring shockwave on crit
      if (dmgAtoB.isCrit && a.flags.guillotine) {
        this.hazards.push(new window.Hazard({
          type: 'razorRing',
          owner: a,
          x: midX,
          y: midY,
          maxRadius: 115,
          damage: 38 * a.getEffectiveAttack(),
          knockback: 210,
          life: 0.32,
          color: '#fbbf24'
        }));
      }

      // Consume rail charge on heavy clash
      if (a.railCharge > 0.25) a.railCharge = 0;
      if (b.railCharge > 0.25) b.railCharge = 0;

      // VFX & Audio
      const anyCrit = dmgAtoB.isCrit || dmgBtoA.isCrit;
      const slashAng = Math.atan2(nx, -ny);
      const clashColor = anyCrit ? '#ffd43b' : '#38f0ff';
      this.flashes.push(new window.ImpactFlash(
        midX,
        midY,
        slashAng,
        anyCrit ? 34 : (relSpeed > 220 ? 26 : 18),
        clashColor,
        anyCrit,
        anyCrit ? 0.18 : 0.12
      ));
      this.spawnDirectionalSparks(midX, midY, nx, ny, clashColor, anyCrit ? 12 : 7, anyCrit ? 310 : 230);
      if (anyCrit) {
        this.spawnParticles(midX, midY, '#fbbf24', 8, 260, 'star');
      } else {
        this.spawnParticles(midX, midY, '#f8fafc', 5, 180, 'square');
      }

      if (dmgAtoB.isCrit && a.isPlayer) {
        this.texts.push(new window.FloatingText(b.x, b.y - 24, `CRIT -${Math.round(dmgAtoB.dmg)}`, '#fbbf24', 14));
      }

      if (relSpeed > 220 || anyCrit) {
        this.shockwaves.push(new window.Shockwave(midX, midY, anyCrit ? 78 : 48, anyCrit ? '#ffd43b' : '#e0f2fe', anyCrit ? 0.24 : 0.18, anyCrit ? 5 : 4));
        this.hitstopTimer = anyCrit ? 0.04 : 0.02;
        this.shakeTimer = 0.12;
        this.shakeIntensity = anyCrit ? 8 : 4;
        if (anyCrit) {
          this.triggerScreenFlash('#ffd43b', 0.08);
        }
      }

      window.SoundFX.playClash(Math.min(1, relSpeed / 360), anyCrit);
    }

    applyElementalClashHooks(attacker, defender, dmgInfo, midX, midY) {
      if (!attacker || !defender || !defender.alive) return;

      if (attacker.flags.magmaCrust) {
        this.applyBurn(defender, attacker, 3.5, (14 + attacker.flags.magmaCrust * 10) * attacker.getEffectiveAttack());
      }

      if (attacker.flags.toxicSpindle) {
        this.applyPoison(defender, attacker, attacker.flags.toxicSpindle);
      }

      if (attacker.flags.acidicRim) {
        this.hazards.push(new window.Hazard({
          type: 'acid',
          owner: attacker,
          x: midX,
          y: midY,
          radius: 26 + attacker.flags.acidicRim * 6,
          damage: (16 + attacker.flags.acidicRim * 9) * attacker.getEffectiveAttack(),
          life: 3.2
        }));
      }

      if (attacker.flags.rimeShards) {
        const count = 3;
        for (let i = 0; i < count; i++) {
          const ang = Math.random() * Math.PI * 2;
          this.hazards.push(new window.Hazard({
            type: 'icicle',
            owner: attacker,
            x: midX,
            y: midY,
            vx: Math.cos(ang) * 290,
            vy: Math.sin(ang) * 290,
            radius: 7,
            damage: (12 + attacker.flags.rimeShards * 6) * attacker.getEffectiveAttack(),
            life: 0.9
          }));
        }
      }

      if (attacker.flags.absoluteZero) {
        this.applyChill(defender, attacker, 1.8, 36);
      }

      if (attacker.flags.permafrostShatter && (defender.chillTimer > 0 || defender.frozenTimer > 0) && (dmgInfo.isCrit || attacker.dashActiveTimer > 0)) {
        const shatterDmg = 95 * attacker.flags.permafrostShatter * attacker.getEffectiveAttack();
        defender.rpm = Math.max(0, defender.rpm - shatterDmg);
        defender.frozenTimer = 0;
        defender.chillTimer = 0;
        this.spawnParticles(defender.x, defender.y, '#7dd3fc', 16, 250);
        this.shockwaves.push(new window.Shockwave(defender.x, defender.y, 95, '#ffffff', 0.3));
        this.texts.push(new window.FloatingText(defender.x, defender.y - 30, `SHATTER -${Math.round(shatterDmg)}`, '#7dd3fc', 15));
        window.SoundFX.playFreeze();
      }
    }

    applyBurn(target, owner, duration, dps) {
      target.burnTimer = Math.max(target.burnTimer, duration);
      target.burnDps = Math.max(target.burnDps, dps);
      target.burnOwner = owner;
    }

    applyPoison(target, owner, stacks = 1) {
      const prev = target.poisonStacks;
      target.poisonStacks = Math.min(12, target.poisonStacks + stacks);
      target.poisonTimer = 4.5;
      target.poisonOwner = owner;
      if (owner && owner.flags.plagueSporeburst && target.poisonStacks >= 4 && Math.floor(target.poisonStacks / 4) > Math.floor(prev / 4)) {
        this.shockwaves.push(new window.Shockwave(target.x, target.y, 125, '#4ade80', 0.38));
        this.texts.push(new window.FloatingText(target.x, target.y - 28, 'SPOREBURST!', '#4ade80', 14));
        this.radialBlast(owner, 130, 220, 26 * owner.getEffectiveAttack());
        for (const e of this.enemies) {
          if (e.alive && e !== target && Math.hypot(e.x - target.x, e.y - target.y) < 130) {
            e.poisonStacks = Math.min(12, e.poisonStacks + 2);
            e.poisonTimer = 4.5;
            e.poisonOwner = owner;
          }
        }
      }
    }

    applyChill(target, owner, duration, frostbiteAdd = 0) {
      target.chillTimer = Math.max(target.chillTimer, duration);
      if (owner && owner.flags.absoluteZero && target.frozenTimer <= 0 && frostbiteAdd > 0) {
        target.frostbite += frostbiteAdd;
        if (target.frostbite >= 100) {
          target.frostbite = 0;
          target.frozenTimer = 1.85;
          this.spawnParticles(target.x, target.y, '#7dd3fc', 14, 180);
          this.texts.push(new window.FloatingText(target.x, target.y - 30, 'FROZEN!', '#7dd3fc', 15));
          window.SoundFX.playFreeze();
        }
      }
    }

    detonateOil(oilHazard) {
      if (oilHazard.life <= 0) return;
      oilHazard.life = 0;
      const owner = oilHazard.owner || this.player;
      const dmg = (48 + (owner.flags.cinderSlick || 1) * 18) * owner.getEffectiveAttack();
      this.shockwaves.push(new window.Shockwave(oilHazard.x, oilHazard.y, 115, '#ff7b00', 0.36, 6));
      this.shockwaves.push(new window.Shockwave(oilHazard.x, oilHazard.y, 70, '#ffd43b', 0.22, 4));
      this.spawnParticles(oilHazard.x, oilHazard.y, '#ff7b00', 10, 260, 'streak');
      this.spawnParticles(oilHazard.x, oilHazard.y, '#ffd43b', 6, 200, 'star');
      this.triggerScreenFlash('#ff7b00', 0.09);
      this.texts.push(new window.FloatingText(oilHazard.x, oilHazard.y - 22, 'IGNITE!', '#ffd43b', 15));
      this.radialBlast(owner, 115, 290, dmg);
      this.hazards.push(new window.Hazard({
        type: 'fire',
        owner,
        x: oilHazard.x,
        y: oilHazard.y,
        radius: 34,
        damage: 24 * owner.getEffectiveAttack(),
        life: 2.0
      }));
      window.SoundFX.playIgnite();
    }

    detonateSmoke(smokeHazard) {
      if (smokeHazard.life <= 0) return;
      smokeHazard.life = 0;
      const owner = smokeHazard.owner || this.player;
      const blastR = smokeHazard.radius + 55;
      const dmg = 68 * owner.getEffectiveAttack();
      this.shockwaves.push(new window.Shockwave(smokeHazard.x, smokeHazard.y, blastR, '#bef264', 0.42, 7));
      this.shockwaves.push(new window.Shockwave(smokeHazard.x, smokeHazard.y, Math.round(blastR * 0.62), '#ffffff', 0.24, 5));
      this.spawnParticles(smokeHazard.x, smokeHazard.y, '#bef264', 12, 300, 'streak');
      this.spawnParticles(smokeHazard.x, smokeHazard.y, '#ffd43b', 8, 240, 'star');
      this.triggerScreenFlash('#bef264', 0.1);
      this.texts.push(new window.FloatingText(smokeHazard.x, smokeHazard.y - 24, 'GAS BLAST!', '#bef264', 16));
      this.radialBlast(owner, blastR, 360, dmg);
      this.shakeTimer = 0.16;
      this.shakeIntensity = 7;
      window.SoundFX.playIgnite();

      // Chain-detonate nearby smoke or oil clouds safely
      for (const other of this.hazards) {
        if (other.life <= 0) continue;
        if (Math.hypot(other.x - smokeHazard.x, other.y - smokeHazard.y) < blastR + other.radius) {
          if (other.type === 'smoke') this.detonateSmoke(other);
          else if (other.type === 'oil') this.detonateOil(other);
        }
      }
    }

    computeClashDamage(attacker, defender, speedFactor) {
      let dmg = 34 * attacker.getEffectiveAttack() * speedFactor;

      if (attacker.flags.meteorRam && speedFactor > 1.2) {
        dmg *= 1 + Math.min(0.90, (speedFactor - 1.0) * 0.9);
      }

      let defMult = defender.defense;
      if (defender.flags.centerSanctuary && Math.hypot(defender.x - this.cx, defender.y - this.cy) < this.stadiumRadius * 0.34) {
        defMult *= 1.20;
      }
      if (defender.poisonStacks > 0) {
        defMult *= Math.max(0.60, 1 - defender.poisonStacks * 0.04);
      }
      if (attacker.chillTimer > 0) {
        dmg *= 0.80;
      }

      dmg /= defMult;

      let critBonus = 0;
      if (attacker.flags.smokeBomb) {
        for (const h of this.hazards) {
          if (h.life > 0 && h.type === 'smoke' && Math.hypot(attacker.x - h.x, attacker.y - h.y) <= h.radius + attacker.radius) {
            critBonus = 0.35;
            break;
          }
        }
      }

      let isCrit = Math.random() < Math.min(0.95, attacker.critChance + critBonus);
      if (attacker.dashActiveTimer > 0 && attacker.flags.sawtooth) {
        isCrit = true;
        dmg *= 1 + 0.65 * attacker.flags.sawtooth;
      }
      if (isCrit) {
        dmg *= attacker.critMult;
      }

      return { dmg: Math.max(8, dmg), isCrit };
    }

    handleClashMilestones(top) {
      if (top.flags.counterSpin && top.clashCount % 3 === 0) {
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 120, '#38bdf8', 0.35));
        this.radialBlast(top, 125, 290, 32 * top.getEffectiveAttack());
        this.texts.push(new window.FloatingText(top.x, top.y - 28, 'COUNTER-SPIN!', '#38bdf8', 13));
      }
      if (top.flags.supernovaCore && top.clashCount % 4 === 0) {
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 170, '#fbbf24', 0.45, 7));
        this.radialBlast(top, 175, 420, 72 * top.getEffectiveAttack());
        this.texts.push(new window.FloatingText(top.x, top.y - 34, 'SUPERNOVA!', '#fbbf24', 16));
        this.shakeTimer = 0.22;
        this.shakeIntensity = 9;
      }
    }

    radialBlast(source, radius, force, dmg) {
      const targets = source.isPlayer ? this.enemies : [this.player];
      for (const t of targets) {
        if (!t || !t.alive || t.ringingOut) continue;
        const dx = t.x - source.x;
        const dy = t.y - source.y;
        const d = Math.hypot(dx, dy);
        if (d < radius) {
          const nx = d > 0.1 ? dx / d : 1;
          const ny = d > 0.1 ? dy / d : 0;
          t.vx += nx * force;
          t.vy += ny * force;
          t.rpm = Math.max(0, t.rpm - dmg);
          t.lastDamagedBy = source;
        }
      }
    }

    spawnFrictionSparks(top, x, y) {
      if (!top.flags.sparks) return;
      const count = top.flags.sparks * 2;
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        this.hazards.push(new window.Hazard({
          type: 'spark',
          owner: top,
          x,
          y,
          vx: Math.cos(a) * 210,
          vy: Math.sin(a) * 210,
          radius: 4.5,
          damage: 14 * top.getEffectiveAttack(),
          life: 1.35
        }));
      }
    }

    updateUpgradesAndHazards(dt) {
      const allTops = [this.player, ...this.enemies];

      if (this.player) {
        let inCritSmoke = false;
        if (this.player.flags && this.player.flags.smokeBomb && this.player.alive && !this.player.ringingOut) {
          for (const h of this.hazards) {
            if (h.life > 0 && h.type === 'smoke' && Math.hypot(this.player.x - h.x, this.player.y - h.y) <= h.radius + this.player.radius) {
              inCritSmoke = true;
              break;
            }
          }
        }
        this.player.inSmokeCrit = inCritSmoke;
      }

      for (const top of allTops) {
        if (!top || !top.alive || top.ringingOut) continue;
        if (top.satZapCd > 0) top.satZapCd = Math.max(0, top.satZapCd - dt);

        // Blaze Trail
        if (top.flags.blaze) {
          const spd = Math.hypot(top.vx, top.vy);
          top.blazeTimer -= dt;
          if ((top.dashActiveTimer > 0 || spd > 210) && top.blazeTimer <= 0) {
            top.blazeTimer = 0.16;
            this.hazards.push(new window.Hazard({
              type: 'fire',
              owner: top,
              x: top.x,
              y: top.y,
              radius: 22 + top.flags.blaze * 4,
              damage: (16 + top.flags.blaze * 10) * top.getEffectiveAttack(),
              life: 1.5
            }));
          }
        }

        // Static Coil
        if (top.flags.staticCoil) {
          top.staticTimer -= dt;
          if (top.staticTimer <= 0) {
            top.staticTimer = Math.max(0.8, 1.8 - top.flags.staticCoil * 0.35);
            const target = top.isPlayer ? this.getNearestEnemy(top) : this.player;
            if (target && target.alive && Math.hypot(target.x - top.x, target.y - top.y) < 175) {
              const dmg = (24 + top.flags.staticCoil * 14) * top.getEffectiveAttack();
              target.rpm = Math.max(0, target.rpm - dmg);
              target.lastDamagedBy = top;
              target.hitFlashTimer = 0.06;
              this.hazards.push(new window.Hazard({
                type: 'zapArc',
                owner: top,
                x: top.x,
                y: top.y,
                x2: target.x,
                y2: target.y,
                life: 0.14
              }));
              window.SoundFX.playZap();
            }
          }
        }

        // Vortex Mines
        if (top.flags.vortexMines) {
          top.mineTimer -= dt;
          if (top.mineTimer <= 0) {
            top.mineTimer = Math.max(1.4, 3.0 - top.flags.vortexMines * 0.6);
            this.hazards.push(new window.Hazard({
              type: 'mine',
              owner: top,
              x: top.x,
              y: top.y,
              radius: 13,
              damage: 42 * top.flags.vortexMines * top.getEffectiveAttack(),
              knockback: 260,
              life: 6.0
            }));
          }
        }

        // Frost Aura & Gravity Well (player)
        if (top.isPlayer && top.flags.frostAura) {
          const auraR = 95 + top.flags.frostAura * 22;
          for (const e of this.enemies) {
            if (!e.alive || e.ringingOut) continue;
            if (Math.hypot(e.x - top.x, e.y - top.y) < auraR) {
              this.applyChill(e, top, 0.25, 22 * dt);
            }
          }
        }

        // Cinder Slick (oil puddles)
        if (top.flags.cinderSlick) {
          top.oilCd -= dt;
          if (top.oilCd <= 0 && Math.hypot(top.vx, top.vy) > 100) {
            top.oilCd = Math.max(0.28, 0.65 - top.flags.cinderSlick * 0.12);
            this.hazards.push(new window.Hazard({
              type: 'oil',
              owner: top,
              x: top.x,
              y: top.y,
              radius: 22 + top.flags.cinderSlick * 4,
              life: 5.5
            }));
          }
        }

        // Choking Miasma (poisonous smoke clouds)
        if (top.flags.chokingMiasma) {
          top.miasmaCd -= dt;
          if (top.miasmaCd <= 0 && Math.hypot(top.vx, top.vy) > 95) {
            top.miasmaCd = Math.max(0.55, 1.1 - top.flags.chokingMiasma * 0.2);
            this.hazards.push(new window.Hazard({
              type: 'smoke',
              owner: top,
              x: top.x,
              y: top.y,
              radius: 34 + top.flags.chokingMiasma * 6,
              damage: 14 * top.flags.chokingMiasma * top.getEffectiveAttack(),
              life: 3.4,
              color: '#3f6212'
            }));
          }
        }

        // Black Ice (slick ice sheets)
        if (top.flags.blackIce) {
          top.icePatchCd -= dt;
          if (top.icePatchCd <= 0 && Math.hypot(top.vx, top.vy) > 105) {
            top.icePatchCd = Math.max(0.4, 0.85 - top.flags.blackIce * 0.16);
            this.hazards.push(new window.Hazard({
              type: 'icePatch',
              owner: top,
              x: top.x,
              y: top.y,
              radius: 26 + top.flags.blackIce * 5,
              life: 4.8
            }));
          }
        }

        // Brimstone Mortar
        if (top.flags.brimstoneMortar) {
          top.mortarTimer -= dt;
          if (top.mortarTimer <= 0) {
            top.mortarTimer = 3.2;
            const target = this.getNearestEnemy(top);
            if (target) {
              const mx = target.x + (Math.random() - 0.5) * 20;
              const my = target.y + (Math.random() - 0.5) * 20;
              this.shockwaves.push(new window.Shockwave(mx, my, 85, '#ff7b00', 0.35, 6));
              this.spawnParticles(mx, my, '#ff7b00', 12, 210);
              this.hazards.push(new window.Hazard({
                type: 'lavaCrater',
                owner: top,
                x: mx,
                y: my,
                radius: 36,
                damage: 32 * top.getEffectiveAttack(),
                life: 4.0
              }));
              if (Math.hypot(target.x - mx, target.y - my) < 60) {
                target.rpm = Math.max(0, target.rpm - 46 * top.getEffectiveAttack());
                this.applyBurn(target, top, 3.2, 20 * top.getEffectiveAttack());
              }
              window.SoundFX.playIgnite();
            }
          }
        }

        // Glacier Spike (Ice Pillar bumper)
        if (top.flags.glacierSpike) {
          top.glacierTimer -= dt;
          if (top.glacierTimer <= 0) {
            top.glacierTimer = 3.5;
            const target = this.getNearestEnemy(top);
            const gx = target ? (top.x + target.x) * 0.5 : this.cx + (Math.random() - 0.5) * 120;
            const gy = target ? (top.y + target.y) * 0.5 : this.cy + (Math.random() - 0.5) * 120;
            this.hazards.push(new window.Hazard({
              type: 'icePillar',
              owner: top,
              x: gx,
              y: gy,
              radius: 17,
              life: 5.5
            }));
            this.shockwaves.push(new window.Shockwave(gx, gy, 55, '#7dd3fc', 0.25));
            window.SoundFX.playFreeze();
          }
        }

        // Quake Hop Tip tremor pulse
        if (top.flags.quakeHop) {
          top.quakeTimer -= dt;
          if (top.quakeTimer <= 0) {
            top.quakeTimer = 1.5;
            this.shockwaves.push(new window.Shockwave(top.x, top.y, 82, '#ffd43b', 0.28, 4));
            this.radialBlast(top, 85, 220, 14 * top.getEffectiveAttack());
          }
        }

        // Firewhirl: 4 orbiting flame wisps
        if (top.flags.firewhirl) {
          const fwR = top.radius + 32;
          for (let i = 0; i < 4; i++) {
            const fa = top.orbitalAngle * 1.45 + (i / 4) * Math.PI * 2;
            const fx = top.x + Math.cos(fa) * fwR;
            const fy = top.y + Math.sin(fa) * fwR;
            const targets = top.isPlayer ? this.enemies : [this.player];
            for (const t of targets) {
              if (!t || !t.alive || t.ringingOut) continue;
              if (Math.hypot(t.x - fx, t.y - fy) < t.radius + 8) {
                t.rpm = Math.max(0, t.rpm - 32 * dt * top.getEffectiveAttack());
                this.applyBurn(t, top, 2.5, 16 * top.getEffectiveAttack());
                t.lastDamagedBy = top;
                t.hitFlashTimer = Math.max(t.hitFlashTimer, 0.05);
                if (Math.random() < dt * 14) {
                  this.spawnParticles(fx, fy, '#ff7b00', 2, 95);
                }
              }
            }
            for (const h of this.hazards) {
              if (h.life <= 0) continue;
              if (Math.hypot(h.x - fx, h.y - fy) < h.radius + 10) {
                if (h.type === 'oil') this.detonateOil(h);
                else if (h.type === 'smoke' && top.flags.noxiousIgnition) this.detonateSmoke(h);
              }
            }
          }
        }

        if (top.isPlayer && top.flags.gravityWell) {
          for (const e of this.enemies) {
            if (!e.alive || e.ringingOut) continue;
            const dx = top.x - e.x;
            const dy = top.y - e.y;
            const d = Math.hypot(dx, dy);
            if (d > 30 && d < 165) {
              e.vx += (dx / d) * 140 * dt;
              e.vy += (dy / d) * 140 * dt;
            }
          }
        }

        // Orbitals & Twin Satellites collisions
        if (top.flags.orbitals > 0) {
          const orbitR = top.radius + 24;
          for (let i = 0; i < top.flags.orbitals; i++) {
            const oa = top.orbitalAngle + (i / top.flags.orbitals) * Math.PI * 2;
            const ox = top.x + Math.cos(oa) * orbitR;
            const oy = top.y + Math.sin(oa) * orbitR;
            const targets = top.isPlayer ? this.enemies : [this.player];
            for (const t of targets) {
              if (!t || !t.alive || t.ringingOut) continue;
              const dx = t.x - ox;
              const dy = t.y - oy;
              const d = Math.hypot(dx, dy);
              if (d < t.radius + 7) {
                t.rpm = Math.max(0, t.rpm - 28 * dt * top.getEffectiveAttack());
                t.vx += (dx / (d || 1)) * 180 * dt;
                t.vy += (dy / (d || 1)) * 180 * dt;
                t.lastDamagedBy = top;
                t.hitFlashTimer = Math.max(t.hitFlashTimer, 0.05);
                if (Math.random() < dt * 14) {
                  this.spawnParticles(ox, oy, '#ffd43b', 2, 100);
                }
              }
            }
          }
        }

        if (top.flags.twinSatellites) {
          const satR = top.radius + 36;
          for (let i = 0; i < 2; i++) {
            const sa = -top.orbitalAngle * 1.3 + i * Math.PI;
            const sx = top.x + Math.cos(sa) * satR;
            const sy = top.y + Math.sin(sa) * satR;
            const targets = top.isPlayer ? this.enemies : [this.player];
            for (const t of targets) {
              if (!t || !t.alive || t.ringingOut) continue;
              const dx = t.x - sx;
              const dy = t.y - sy;
              const d = Math.hypot(dx, dy);
              if (d < t.radius + 7) {
                t.rpm = Math.max(0, t.rpm - 45 * dt * top.getEffectiveAttack());
                t.vx += (dx / (d || 1)) * 320 * dt;
                t.vy += (dy / (d || 1)) * 320 * dt;
                t.lastDamagedBy = top;
                t.hitFlashTimer = Math.max(t.hitFlashTimer, 0.06);
                if (top.satZapCd <= 0) {
                  top.satZapCd = 0.13;
                  this.hazards.push(new window.Hazard({
                    type: 'zapArc',
                    owner: top,
                    x: sx,
                    y: sy,
                    x2: t.x,
                    y2: t.y,
                    life: 0.10,
                    color: '#38f0ff'
                  }));
                  this.spawnParticles(t.x, t.y, '#38f0ff', 3, 120);
                }
              }
            }
          }
        }
      }

      // Update active hazards
      for (let i = this.hazards.length - 1; i >= 0; i--) {
        const h = this.hazards[i];
        h.update(dt, this.enemies);
        if (h.life <= 0) {
          this.hazards.splice(i, 1);
          continue;
        }
        if (h.type === 'smoke' && h.owner && h.owner.flags && h.owner.flags.noxiousIgnition) {
          h.volatile = true;
        }
        if (h.type === 'zapArc') continue;

        // Fire / Spark interaction with Oil & Smoke clouds
        if (h.type === 'fire' || h.type === 'fireball' || h.type === 'lavaCrater' || h.type === 'spark') {
          for (const other of this.hazards) {
            if (other === h || other.life <= 0) continue;
            if (Math.hypot(other.x - h.x, other.y - h.y) < h.radius + other.radius) {
              if (other.type === 'oil') this.detonateOil(other);
              else if (other.type === 'smoke' && h.owner && h.owner.flags.noxiousIgnition) this.detonateSmoke(other);
            }
          }
        }

        // Solid Ice Pillar physical bounce for all tops
        if (h.type === 'icePillar') {
          for (const top of allTops) {
            if (!top || !top.alive || top.ringingOut) continue;
            const dx = top.x - h.x;
            const dy = top.y - h.y;
            const d = Math.hypot(dx, dy);
            const minD = top.radius + h.radius;
            if (d < minD) {
              const nx = d > 0.01 ? dx / d : 1;
              const ny = d > 0.01 ? dy / d : 0;
              top.x = h.x + nx * minD;
              top.y = h.y + ny * minD;
              const vn = top.vx * nx + top.vy * ny;
              if (vn < 0) {
                top.vx -= 1.85 * vn * nx;
                top.vy -= 1.85 * vn * ny;
              }
              if (!top.isPlayer) {
                this.applyChill(top, h.owner, 1.4, 30);
                top.rpm = Math.max(0, top.rpm - 18);
              }
            }
          }
          continue;
        }

        const targets = h.owner && h.owner.isPlayer ? this.enemies : [this.player];
        for (const t of targets) {
          if (!t || !t.alive || t.ringingOut) continue;
          const d = Math.hypot(t.x - h.x, t.y - h.y);

          if (h.type === 'spark' && d < t.radius + h.radius) {
            t.rpm = Math.max(0, t.rpm - h.damage);
            t.lastDamagedBy = h.owner;
            this.spawnParticles(h.x, h.y, '#fbbf24', 4, 90);
            h.life = 0;
            break;
          } else if (h.type === 'fireball' && d < t.radius + h.radius) {
            const nx = (t.x - h.x) / (d || 1);
            const ny = (t.y - h.y) / (d || 1);
            t.vx += nx * h.knockback;
            t.vy += ny * h.knockback;
            t.rpm = Math.max(0, t.rpm - h.damage);
            t.lastDamagedBy = h.owner;
            this.applyBurn(t, h.owner, 3.0, 18 * (h.owner ? h.owner.getEffectiveAttack() : 1));
            this.spawnParticles(h.x, h.y, '#ff7b00', 7, 150);
            h.life = 0;
            break;
          } else if (h.type === 'icicle' && d < t.radius + h.radius) {
            t.rpm = Math.max(0, t.rpm - h.damage);
            t.lastDamagedBy = h.owner;
            this.applyChill(t, h.owner, 1.6, 28);
            this.spawnParticles(h.x, h.y, '#7dd3fc', 6, 130);
            h.life = 0;
            break;
          } else if ((h.type === 'fire' || h.type === 'lavaCrater') && d < t.radius + h.radius) {
            t.rpm = Math.max(0, t.rpm - h.damage * dt);
            t.lastDamagedBy = h.owner;
            this.applyBurn(t, h.owner, 2.2, 16 * (h.owner ? h.owner.getEffectiveAttack() : 1));
            if (Math.random() < dt * 6) this.spawnParticles(t.x, t.y, '#ff7b00', 1, 80);
          } else if (h.type === 'oil' && d < t.radius + h.radius) {
            t.oilTimer = 0.35;
            if (Math.random() < dt * 4) this.spawnParticles(t.x, t.y, '#7c3aed', 1, 55);
          } else if (h.type === 'icePatch' && d < t.radius + h.radius) {
            t.iceSlideTimer = 0.35;
            this.applyChill(t, h.owner, 0.5, 18 * dt);
            if (Math.random() < dt * 5) this.spawnParticles(t.x, t.y, '#bae6fd', 1, 65);
          } else if (h.type === 'acid' && d < t.radius + h.radius) {
            t.rpm = Math.max(0, t.rpm - h.damage * dt);
            t.acidTimer = 1.6;
            t.lastDamagedBy = h.owner;
            if (Math.random() < dt * 6) this.spawnParticles(t.x, t.y, '#bef264', 1, 75);
          } else if (h.type === 'smoke' && d < t.radius + h.radius) {
            t.blindTimer = Math.max(t.blindTimer, 0.45);
            if (h.damage > 0 && h.tickTimer <= 0) {
              h.tickTimer = 0.7;
              this.applyPoison(t, h.owner, 1);
            }
          } else if (h.type === 'decoy' && (h.life <= 0.12 || d < t.radius + h.radius)) {
            this.shockwaves.push(new window.Shockwave(h.x, h.y, 110, '#38f0ff', 0.35));
            this.radialBlast(h.owner, 115, h.knockback, h.damage);
            for (const e of this.enemies) {
              if (e.alive && Math.hypot(e.x - h.x, e.y - h.y) < 120) {
                this.applyChill(e, h.owner, 2.0, 40);
                e.blindTimer = 1.2;
              }
            }
            h.life = 0;
            break;
          } else if (h.type === 'mine' && d < t.radius + h.radius) {
            const nx = (t.x - h.x) / (d || 1);
            const ny = (t.y - h.y) / (d || 1);
            t.vx += nx * h.knockback;
            t.vy += ny * h.knockback;
            t.rpm = Math.max(0, t.rpm - h.damage);
            t.lastDamagedBy = h.owner;
            this.shockwaves.push(new window.Shockwave(h.x, h.y, 70, '#c084fc', 0.3));
            this.spawnParticles(h.x, h.y, '#c084fc', 10, 180);
            h.life = 0;
            break;
          } else if ((h.type === 'plasmaRing' || h.type === 'razorRing') && !h.hitTargets.has(t)) {
            if (Math.abs(d - h.radius) < t.radius + 10) {
              h.hitTargets.add(t);
              const nx = (t.x - h.x) / (d || 1);
              const ny = (t.y - h.y) / (d || 1);
              t.vx += nx * h.knockback;
              t.vy += ny * h.knockback;
              t.rpm = Math.max(0, t.rpm - h.damage);
              t.lastDamagedBy = h.owner;
            }
          }
        }
      }
    }

    onTopEliminated(top, reason) {
      if (top.isPlayer) {
        this.spawnParticles(top.x, top.y, top.color, 26, 260);
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 140, '#f43f5e', 0.5));
        window.SoundFX.playSpinOut();
        return;
      }

      this.stats.totalKOs += 1;
      this.meta.totalKOs += 1;
      if (top.isBoss) {
        this.stats.bossesDefeated += 1;
      }
      let reward = top.coinValue;

      if (reason === 'ringout') {
        this.stats.ringOuts += 1;
        this.meta.totalRingOuts += 1;
        reward = Math.round(reward * 1.5);
        this.texts.push(new window.FloatingText(top.x, top.y - 20, 'RING-OUT!', '#fbbf24', 18));
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 140, '#fbbf24', 0.46, 6));
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 82, '#ffffff', 0.25, 4));
      } else {
        this.stats.spinOuts += 1;
        this.texts.push(new window.FloatingText(top.x, top.y - 20, 'SPIN-OUT!', '#34d399', 16));
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 115, '#34d399', 0.42, 6));
        this.shockwaves.push(new window.Shockwave(top.x, top.y, 68, '#ffffff', 0.24, 4));
        window.SoundFX.playSpinOut();
      }

      const finalCoins = Math.round(reward * (this.player ? this.player.coinMult : 1));
      this.coins += finalCoins;
      this.saveMeta();

      this.spawnParticles(top.x, top.y, top.color, 14, 250, 'streak');
      this.spawnParticles(top.x, top.y, reason === 'ringout' ? '#fbbf24' : '#34d399', 10, 210, 'star');
      this.hitstopTimer = 0.045;
      this.shakeTimer = 0.16;
      this.shakeIntensity = 8;
      this.triggerScreenFlash(reason === 'ringout' ? '#fbbf24' : '#34d399', 0.1);
      this.texts.push(new window.FloatingText(top.x, top.y + 8, `+${finalCoins} G`, '#fde68a', 13));

      // Magma Crust: burning enemies erupt into lava sparks on KO
      if (top.burnTimer > 0 && this.player && this.player.flags.magmaCrust) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          this.hazards.push(new window.Hazard({
            type: 'fireball',
            owner: this.player,
            x: top.x,
            y: top.y,
            vx: Math.cos(a) * 240,
            vy: Math.sin(a) * 240,
            radius: 8,
            damage: 28 * this.player.getEffectiveAttack(),
            knockback: 140,
            life: 0.9
          }));
        }
      }

      // Remove dead enemy
      const idx = this.enemies.indexOf(top);
      if (idx !== -1) this.enemies.splice(idx, 1);
    }

    finishRun(victory) {
      this.clearInputs();
      if (this.round > this.meta.bestRound) {
        this.meta.bestRound = this.round;
      }
      const cleared = Math.max(0, this.round - (victory ? 0 : 1));
      const earned = Math.max(
        5,
        cleared * 5
          + this.stats.totalKOs * 2
          + this.stats.ringOuts * 3
          + this.stats.bossesDefeated * 10
          + (victory ? 25 : 0)
      );
      this.lastRunShards = earned;
      this.meta.shards += earned;
      this.saveMeta();
      this.state = victory ? 'victory' : 'gameover';
      if (this.cb.onRunEnd) this.cb.onRunEnd(victory);
      if (this.cb.onStateChange) this.cb.onStateChange(this.state);
    }

    triggerScreenFlash(color = '#ffffff', duration = 0.08) {
      this.screenFlashColor = color;
      this.screenFlashMax = Math.max(0.01, duration);
      this.screenFlashTimer = duration;
    }

    spawnParticles(x, y, color, count = 8, maxSpeed = 160, style = 'square') {
      if (this.particles.length > 280) {
        this.particles.splice(0, Math.min(count, this.particles.length - 230));
      }
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * maxSpeed;
        this.particles.push(new window.Particle(
          x, y, Math.cos(a) * spd, Math.sin(a) * spd, color, 2 + Math.random() * 2.5, 0.25 + Math.random() * 0.25, style
        ));
      }
    }

    spawnDirectionalSparks(x, y, nx, ny, color, count = 8, speed = 260) {
      if (this.particles.length > 280) {
        this.particles.splice(0, Math.min(count, this.particles.length - 230));
      }
      const baseAng = Math.atan2(nx, -ny);
      for (let i = 0; i < count; i++) {
        const flip = i % 2 === 0 ? 0 : Math.PI;
        const ang = baseAng + flip + (Math.random() - 0.5) * 0.75;
        const spd = speed * (0.6 + Math.random() * 0.65);
        this.particles.push(new window.Particle(
          x, y, Math.cos(ang) * spd, Math.sin(ang) * spd, color, 2.5 + Math.random() * 1.8, 0.2 + Math.random() * 0.18, 'streak'
        ));
      }
    }

    updateEffects(dt) {
      if (this.screenFlashTimer > 0) {
        this.screenFlashTimer = Math.max(0, this.screenFlashTimer - dt);
      }
      for (const b of this.bumpers) {
        if (b.flash > 0) b.flash = Math.max(0, b.flash - dt);
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        this.particles[i].update(dt);
        if (this.particles[i].life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.shockwaves.length - 1; i >= 0; i--) {
        this.shockwaves[i].update(dt);
        if (this.shockwaves[i].life <= 0) this.shockwaves.splice(i, 1);
      }
      for (let i = this.flashes.length - 1; i >= 0; i--) {
        this.flashes[i].update(dt);
        if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
      }
      for (let i = this.texts.length - 1; i >= 0; i--) {
        this.texts[i].update(dt);
        if (this.texts[i].life <= 0) this.texts.splice(i, 1);
      }
    }

    render() {
      this.syncCanvasSize();
      if (this.width <= 0 || this.height <= 0 || this.pixelCanvas.width <= 0 || this.pixelCanvas.height <= 0) {
        return;
      }

      const pCtx = this.pixelCtx;
      const pw = this.pixelCanvas.width;
      const ph = this.pixelCanvas.height;
      const scale = this.pixelScale;

      let sx = 0;
      let sy = 0;
      if (this.shakeTimer > 0) {
        sx = Math.round((Math.random() - 0.5) * this.shakeIntensity * 2);
        sy = Math.round((Math.random() - 0.5) * this.shakeIntensity * 2);
      }

      pCtx.setTransform(1, 0, 0, 1, 0, 0);
      pCtx.clearRect(0, 0, pw, ph);
      pCtx.imageSmoothingEnabled = false;
      pCtx.setTransform(1 / scale, 0, 0, 1 / scale, sx / scale, sy / scale);

      this.drawStadium(pCtx);

      // Two-pass hazard rendering: ground puddles/traps first, airborne clouds/projectiles over tops
      const overlayTypes = new Set(['smoke', 'icePillar', 'fireball', 'icicle', 'spark', 'zapArc']);
      for (const h of this.hazards) {
        if (!overlayTypes.has(h.type)) h.draw(pCtx);
      }
      for (const sw of this.shockwaves) sw.draw(pCtx);

      if (this.state !== 'title') {
        for (const e of this.enemies) e.draw(pCtx);
        if (this.player) this.player.draw(pCtx);
      }

      for (const h of this.hazards) {
        if (overlayTypes.has(h.type)) h.draw(pCtx);
      }

      for (const fl of this.flashes) fl.draw(pCtx);
      for (const p of this.particles) p.draw(pCtx);

      if (this.screenFlashTimer > 0) {
        pCtx.save();
        pCtx.globalAlpha = 0.13 * (this.screenFlashTimer / (this.screenFlashMax || 0.08));
        pCtx.fillStyle = this.screenFlashColor || '#ffffff';
        pCtx.fillRect(-32, -32, this.width + 64, this.height + 64);
        pCtx.restore();
      }

      // Pixel pointer / joystick steer guide
      if (this.state === 'battle' && this.player && this.player.alive) {
        if (this.controlMode === 'traditional' && this.pointer.active) {
          const steps = 10;
          pCtx.fillStyle = '#38f0ff';
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const gx = Math.round(this.player.x + (this.pointer.x - this.player.x) * t);
            const gy = Math.round(this.player.y + (this.pointer.y - this.player.y) * t);
            pCtx.fillRect(gx - 2, gy - 2, 4, 4);
          }
        } else if (this.controlMode === 'joystick' && this.joystick.active && this.joystick.mag > 0.1) {
          const steps = 6;
          const reach = 56 * this.joystick.mag;
          const nx = this.joystick.x / this.joystick.mag;
          const ny = this.joystick.y / this.joystick.mag;
          pCtx.fillStyle = '#38f0ff';
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const gx = Math.round(this.player.x + nx * reach * t);
            const gy = Math.round(this.player.y + ny * reach * t);
            pCtx.fillRect(gx - 2, gy - 2, 4, 4);
          }
        }
      }

      // Blit low-res pixel buffer onto main canvas with crisp nearest-neighbor scaling
      const ctx = this.ctx;
      ctx.setTransform(this.canvas.width / this.width, 0, 0, this.canvas.height / this.height, 0, 0);
      ctx.clearRect(0, 0, this.width, this.height);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.pixelCanvas, 0, 0, pw, ph, 0, 0, pw * scale, ph * scale);

      // Sharp overlay layer for retro bitmap floating text & boss nameplates
      ctx.save();
      if (sx !== 0 || sy !== 0) {
        ctx.translate(sx, sy);
      }
      if (this.state !== 'title') {
        for (const e of this.enemies) e.drawOverlayLabel(ctx);
      }
      for (const t of this.texts) t.draw(ctx);
      ctx.restore();
    }

    drawStadium(ctx) {
      const cx = Math.round(this.cx);
      const cy = Math.round(this.cy);
      const R = Math.round(this.stadiumRadius);
      const stId = this.currentStadium ? this.currentStadium.id : 'classic';

      // Deep 16-bit void background
      ctx.fillStyle = '#090a14';
      ctx.fillRect(-32, -32, this.width + 64, this.height + 64);

      // Subtle background pixel tile dots
      ctx.fillStyle = '#121528';
      for (let gx = 0; gx < this.width; gx += 24) {
        for (let gy = 0; gy < this.height; gy += 24) {
          ctx.fillRect(gx, gy, 3, 3);
        }
      }

      // Stepped concentric dish bands per Stadium Archetype
      let bands = [
        { frac: 1.04, color: '#090a14' },
        { frac: 1.0, color: '#14182e' },
        { frac: 0.84, color: '#1b203d' },
        { frac: 0.68, color: '#22284d' },
        { frac: 0.50, color: '#2a325e' },
        { frac: 0.34, color: '#333e73' },
        { frac: 0.16, color: '#3e4b8a' }
      ];
      if (stId === 'pinball') {
        bands = [
          { frac: 1.04, color: '#090a14' },
          { frac: 1.0, color: '#1b1330' },
          { frac: 0.84, color: '#241942' },
          { frac: 0.68, color: '#2d1f54' },
          { frac: 0.50, color: '#362666' },
          { frac: 0.34, color: '#422e7a' },
          { frac: 0.16, color: '#4f3794' }
        ];
      } else if (stId === 'tornado') {
        bands = [
          { frac: 1.04, color: '#090a14' },
          { frac: 1.0, color: '#161b2e' },
          { frac: 0.84, color: '#1e253d' },
          { frac: 0.68, color: '#26304d' },
          { frac: 0.50, color: '#303b5e' },
          { frac: 0.36, color: '#6b4423' },
          { frac: 0.18, color: '#9c6326' }
        ];
      } else if (stId === 'elemental') {
        bands = [
          { frac: 1.04, color: '#090a14' },
          { frac: 1.0, color: '#4c111d' },
          { frac: 0.78, color: '#1e253d' },
          { frac: 0.60, color: '#1d3252' },
          { frac: 0.44, color: '#164e63' },
          { frac: 0.28, color: '#0e7490' },
          { frac: 0.14, color: '#38bdf8' }
        ];
      } else if (stId === 'abyss') {
        bands = [
          { frac: 1.04, color: '#090a14' },
          { frac: 1.0, color: '#1f101b' },
          { frac: 0.82, color: '#291525' },
          { frac: 0.64, color: '#2d1c36' },
          { frac: 0.44, color: '#33244a' },
          { frac: 0.24, color: '#3f2e61' }
        ];
      }

      for (const b of bands) {
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.round(R * b.frac), 0, Math.PI * 2);
        ctx.fill();
      }

      // Stepped pixel ring borders
      ctx.strokeStyle = '#121528';
      ctx.lineWidth = 3;
      for (const frac of [0.34, 0.68]) {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.round(R * frac), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Special Tornado Ridge directional pixel chevrons
      if (stId === 'tornado') {
        ctx.fillStyle = '#ffd43b';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          const tx = Math.round(cx + Math.cos(a) * (R * 0.30));
          const ty = Math.round(cy + Math.sin(a) * (R * 0.30));
          ctx.fillRect(tx - 3, ty - 3, 6, 6);
        }
      } else if (stId === 'elemental') {
        const nowSec = performance.now() * 0.001;
        // Glowing animated magma fissures & coals along outer lava rim
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + 0.15;
          const pulse = Math.sin(nowSec * 3.5 + i * 1.4) * 0.5 + 0.5;
          const lr = R * (0.84 + (i % 2) * 0.06);
          const lx = Math.round(cx + Math.cos(a) * lr);
          const ly = Math.round(cy + Math.sin(a) * lr);
          ctx.fillStyle = '#ea580c';
          ctx.fillRect(lx - 4, ly - 4, 8, 8);
          ctx.fillStyle = pulse > 0.5 ? '#ffd43b' : '#ff7b00';
          ctx.fillRect(lx - 2, ly - 2, 4, 4);
        }
        // Crisp ice crack segments & twinkling frost sparkles on frozen center
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 + 0.4;
          ctx.beginPath();
          ctx.moveTo(Math.round(cx + Math.cos(a) * (R * 0.10)), Math.round(cy + Math.sin(a) * (R * 0.10)));
          ctx.lineTo(Math.round(cx + Math.cos(a + 0.18) * (R * 0.34)), Math.round(cy + Math.sin(a + 0.18) * (R * 0.34)));
          ctx.stroke();
        }
        for (let i = 0; i < 6; i++) {
          if (Math.floor(nowSec * 4 + i * 2) % 3 === 0) continue;
          const a = (i / 6) * Math.PI * 2 + 0.25;
          const sx = Math.round(cx + Math.cos(a) * (R * 0.26));
          const sy = Math.round(cy + Math.sin(a) * (R * 0.26));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - 2, sy - 1, 5, 2);
          ctx.fillRect(sx - 1, sy - 2, 2, 5);
        }
      }

      // Pixel crosshairs
      ctx.fillStyle = 'rgba(56, 240, 255, 0.16)';
      for (let d = -Math.round(R * 0.85); d <= Math.round(R * 0.85); d += 12) {
        ctx.fillRect(cx + d - 2, cy - 1, 4, 3);
        ctx.fillRect(cx - 1, cy + d - 2, 3, 4);
      }

      // Pinball Pit Bumper Pillars
      for (const b of this.bumpers) {
        const bx = Math.round(b.x);
        const by = Math.round(b.y);
        const br = b.radius;
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(bx, by, br + 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.flash > 0 ? '#ffffff' : '#ff3864';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = b.flash > 0 ? '#ffd43b' : '#ffd43b';
        ctx.fillRect(bx - 6, by - 6, 12, 12);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx - 3, by - 3, 5, 5);
      }

      // Draw Solid Wall Segments & Ring-Out Pockets
      const wallColor = stId === 'elemental' ? '#ff7b00' : (stId === 'pinball' ? '#c084fc' : (stId === 'abyss' ? '#ff3864' : '#38f0ff'));
      const sortedPockets = this.pockets.slice().sort((a, b) => a - b);
      for (let i = 0; i < sortedPockets.length; i++) {
        const pAngle = sortedPockets[i];
        const nextAngle = i + 1 < sortedPockets.length
          ? sortedPockets[i + 1]
          : sortedPockets[0] + Math.PI * 2;

        // Alternating red/yellow pixel hazard blocks across pocket opening
        const hazardSteps = stId === 'abyss' ? 5 : 7;
        for (let h = 0; h <= hazardSteps; h++) {
          const ha = (pAngle - this.pocketHalfArc) + (h / hazardSteps) * (this.pocketHalfArc * 2);
          const hx = Math.round(cx + Math.cos(ha) * (R + 2));
          const hy = Math.round(cy + Math.sin(ha) * (R + 2));
          ctx.fillStyle = '#090a14';
          ctx.fillRect(hx - 5, hy - 5, 10, 10);
          ctx.fillStyle = h % 2 === 0 ? '#ff3864' : '#ffd43b';
          ctx.fillRect(hx - 3, hy - 3, 6, 6);
        }

        // Solid Wall Arc with dark pixel outline and bright highlight
        const startA = pAngle + this.pocketHalfArc + 0.04;
        const endA = nextAngle - this.pocketHalfArc - 0.04;
        if (endA <= startA) continue;

        ctx.strokeStyle = '#090a14';
        ctx.lineWidth = 12;
        ctx.lineCap = 'butt';
        ctx.beginPath();
        ctx.arc(cx, cy, R, startA, endA);
        ctx.stroke();

        ctx.strokeStyle = wallColor;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, R, startA, endA);
        ctx.stroke();

        // Decorative pixel rivets along wall segment
        const rivetCount = stId === 'abyss' ? 1 : 3;
        for (let rIdx = 1; rIdx <= rivetCount; rIdx++) {
          const ra = startA + ((endA - startA) * rIdx) / (rivetCount + 1);
          const rx = Math.round(cx + Math.cos(ra) * R);
          const ry = Math.round(cy + Math.sin(ra) * R);
          ctx.fillStyle = '#090a14';
          ctx.fillRect(rx - 4, ry - 4, 8, 8);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(rx - 2, ry - 2, 4, 4);
        }
      }
    }
  }

  window.GameEngine = GameEngine;
})();
