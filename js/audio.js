(function () {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
      this.lastClashTime = 0;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playChipNote(freq, duration, type = 'square', volume = 0.1, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(40, freq), now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.006);
      gain.gain.setValueAtTime(volume * 0.85, now + duration * 0.65);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    playTone(freqStart, freqEnd, duration, type, volume, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'square';
      osc.frequency.setValueAtTime(Math.max(40, freqStart), now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.015);
    }

    playRetroNoise(duration, volume, stepHold = 4) {
      const ctx = this.ensureContext();
      if (!ctx) return;

      const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let held = 0;
      for (let i = 0; i < bufferSize; i++) {
        if (i % stepHold === 0) {
          held = Math.random() * 2 - 1;
        }
        data[i] = held * (1 - i / bufferSize);
      }

      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const gain = ctx.createGain();
      const now = ctx.currentTime;
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      src.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playClash(intensity = 0.6, isCrit = false) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = performance.now();
      if (now - this.lastClashTime < 45) return;
      this.lastClashTime = now;

      const vol = Math.min(0.2, 0.07 + intensity * 0.11);
      this.playRetroNoise(0.07, vol, isCrit ? 3 : 6);
      this.playChipNote(isCrit ? 880 : 520, 0.055, 'square', vol * 0.75, 0);
      this.playChipNote(isCrit ? 440 : 220, 0.065, 'triangle', vol * 0.8, 0.03);
      if (isCrit) {
        this.playChipNote(1320, 0.08, 'square', vol * 0.6, 0.05);
      }
    }

    playLaunch(isPerfect = false) {
      this.playRetroNoise(0.12, 0.11, 5);
      const notes = isPerfect ? [330, 440, 660, 880, 1175] : [262, 330, 440];
      notes.forEach((n, idx) => {
        this.playChipNote(n, 0.07, 'square', 0.1, idx * 0.045);
      });
    }

    playDash() {
      this.playRetroNoise(0.06, 0.08, 3);
      this.playTone(260, 960, 0.1, 'square', 0.09);
    }

    playRingOut() {
      this.playRetroNoise(0.16, 0.14, 7);
      const notes = [659, 523, 392, 196];
      notes.forEach((n, idx) => {
        this.playChipNote(n, 0.085, 'square', 0.11, idx * 0.055);
      });
    }

    playSpinOut() {
      const notes = [392, 311, 247, 165];
      notes.forEach((n, idx) => {
        this.playChipNote(n, 0.09, 'triangle', 0.13, idx * 0.07);
      });
    }

    playZap() {
      this.playChipNote(1180, 0.04, 'square', 0.07, 0);
      this.playChipNote(740, 0.05, 'square', 0.06, 0.035);
    }

    playUpgrade() {
      const arp = [440, 554, 659, 880];
      arp.forEach((n, idx) => {
        this.playChipNote(n, 0.075, 'square', 0.09, idx * 0.055);
      });
    }

    playClick() {
      this.playChipNote(740, 0.035, 'square', 0.06, 0);
    }

    playPartSnap() {
      this.playRetroNoise(0.045, 0.08, 2);
      this.playChipNote(520, 0.035, 'square', 0.08, 0);
      this.playChipNote(980, 0.055, 'triangle', 0.09, 0.03);
    }

    playBossWarning() {
      this.playChipNote(165, 0.14, 'square', 0.12, 0);
      this.playChipNote(131, 0.16, 'square', 0.12, 0.16);
      this.playChipNote(165, 0.14, 'square', 0.12, 0.34);
      this.playChipNote(110, 0.24, 'square', 0.13, 0.50);
    }

    playIgnite() {
      this.playRetroNoise(0.18, 0.16, 6);
      this.playTone(220, 65, 0.22, 'square', 0.14);
    }

    playFreeze() {
      const notes = [880, 1175, 1568, 2093];
      notes.forEach((n, idx) => {
        this.playChipNote(n, 0.06, 'square', 0.08, idx * 0.04);
      });
    }

    playVent() {
      this.playRetroNoise(0.14, 0.13, 3);
      this.playTone(420, 180, 0.14, 'triangle', 0.11);
    }
  }

  window.SoundFX = new SoundEngine();
})();
