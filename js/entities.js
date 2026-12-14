(function () {
  'use strict';

  class Particle {
    constructor(x, y, vx, vy, color, size = 4, life = 0.45, style = 'square') {
      this.x = x;
      this.y = y;
      this.vx = vx;
      this.vy = vy;
      this.color = color;
      this.size = size;
      this.life = life;
      this.maxLife = life;
      this.style = style;
    }

    update(dt) {
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= Math.pow(0.08, dt);
      this.vy *= Math.pow(0.08, dt);
      this.life -= dt;
    }

    draw(ctx) {
      const a = Math.max(0, this.life / this.maxLife);
      const s = Math.max(3, Math.round(this.size * (0.6 + 0.7 * a)));
      const ix = Math.round(this.x);
      const iy = Math.round(this.y);
      ctx.save();
      ctx.globalAlpha = a > 0.25 ? 1 : a * 4;

      if (this.style === 'streak') {
        const ang = Math.atan2(this.vy, this.vx);
        const len = Math.max(6, Math.round(s * 2.6));
        const th = Math.max(2, Math.round(s * 0.65));
        ctx.translate(ix, iy);
        ctx.rotate(ang);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(-Math.round(len / 2) - 1, -Math.round(th / 2) - 1, len + 2, th + 2);
        ctx.fillStyle = this.color;
        ctx.fillRect(-Math.round(len / 2), -Math.round(th / 2), len, th);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(len / 2) - 3, -Math.round(th / 2), 3, th);
      } else if (this.style === 'star') {
        const arm = Math.max(3, Math.round(s * 1.1));
        ctx.fillStyle = '#090a14';
        ctx.fillRect(ix - arm - 1, iy - 2, arm * 2 + 2, 4);
        ctx.fillRect(ix - 2, iy - arm - 1, 4, arm * 2 + 2);
        ctx.fillStyle = this.color;
        ctx.fillRect(ix - arm, iy - 1, arm * 2, 2);
        ctx.fillRect(ix - 1, iy - arm, 2, arm * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix - 1, iy - 1, 2, 2);
      } else {
        const px = Math.round(this.x - s / 2);
        const py = Math.round(this.y - s / 2);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(px - 1, py - 1, s + 2, s + 2);
        ctx.fillStyle = this.color;
        ctx.fillRect(px, py, s, s);
        if (a > 0.65 && s >= 4) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(px + 1, py + 1, Math.max(2, Math.floor(s / 2)), Math.max(2, Math.floor(s / 2)));
        }
      }
      ctx.restore();
    }
  }

  class Shockwave {
    constructor(x, y, maxRadius, color = '#38f0ff', life = 0.35, lineWidth = 4) {
      this.x = x;
      this.y = y;
      this.maxRadius = maxRadius;
      this.color = color;
      this.life = life;
      this.maxLife = life;
      this.lineWidth = lineWidth;
    }

    update(dt) {
      this.life -= dt;
    }

    draw(ctx) {
      const p = 1 - Math.max(0, this.life / this.maxLife);
      const r = 10 + (this.maxRadius - 10) * p;
      const steps = Math.max(16, Math.round((r * 2 * Math.PI) / 10));
      const block = Math.max(3, Math.round(this.lineWidth));
      ctx.save();
      ctx.globalAlpha = p < 0.7 ? 1 : (1 - p) * 3.3;

      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const bx = Math.round(this.x + Math.cos(a) * r - block / 2);
        const by = Math.round(this.y + Math.sin(a) * r - block / 2);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(bx - 1, by - 1, block + 2, block + 2);
        ctx.fillStyle = this.color;
        ctx.fillRect(bx, by, block, block);
      }

      if (p < 0.35) {
        const ir = Math.max(6, Math.round(r * 0.72));
        const iSteps = Math.max(12, Math.round((ir * 2 * Math.PI) / 12));
        ctx.globalAlpha = (1 - p / 0.35) * 0.9;
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < iSteps; i++) {
          const a = (i / iSteps) * Math.PI * 2;
          const bx = Math.round(this.x + Math.cos(a) * ir - 1);
          const by = Math.round(this.y + Math.sin(a) * ir - 1);
          ctx.fillRect(bx, by, 3, 3);
        }
      }
      ctx.restore();
    }
  }

  class ImpactFlash {
    constructor(x, y, angle = 0, radius = 22, color = '#ffffff', isCrit = false, life = 0.14) {
      this.x = x;
      this.y = y;
      this.angle = angle;
      this.radius = radius;
      this.color = color;
      this.isCrit = isCrit;
      this.life = life;
      this.maxLife = life;
    }

    update(dt) {
      this.life -= dt;
    }

    draw(ctx) {
      const a = Math.max(0, this.life / this.maxLife);
      const p = 1 - a;
      const r = Math.round(this.radius * (0.55 + 0.65 * p));
      const ix = Math.round(this.x);
      const iy = Math.round(this.y);

      ctx.save();
      ctx.translate(ix, iy);
      ctx.rotate(this.angle);
      ctx.globalAlpha = a > 0.3 ? 1 : a * 3.3;

      // Tangent slash streak across impact point
      const slashLen = Math.round(r * 1.9);
      const slashTh = this.isCrit ? 6 : 4;
      ctx.fillStyle = '#090a14';
      ctx.fillRect(-Math.round(slashLen / 2) - 1, -Math.round(slashTh / 2) - 1, slashLen + 2, slashTh + 2);
      ctx.fillStyle = this.color;
      ctx.fillRect(-Math.round(slashLen / 2), -Math.round(slashTh / 2), slashLen, slashTh);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-Math.round(slashLen * 0.38), -1, Math.round(slashLen * 0.76), 2);

      // 4-point (or 8-point on crit) starburst spikes
      const spikeCount = this.isCrit ? 8 : 4;
      for (let i = 0; i < spikeCount; i++) {
        const sa = (i / spikeCount) * Math.PI * 2;
        const sr = i % 2 === 0 ? r : Math.round(r * 0.68);
        ctx.save();
        ctx.rotate(sa);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(3, -3, sr, 6);
        ctx.fillStyle = this.color;
        ctx.fillRect(4, -2, Math.max(3, sr - 2), 4);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, -1, Math.max(2, Math.round(sr * 0.55)), 2);
        ctx.restore();
      }

      // Hot core diamond
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
  }

  class FloatingText {
    constructor(x, y, text, color = '#ffffff', size = 12) {
      this.x = x;
      this.y = y;
      this.vy = -44;
      this.text = text;
      this.color = color;
      this.size = Math.max(9, Math.round(size * 0.78));
      this.life = 0.85;
      this.maxLife = 0.85;
    }

    update(dt) {
      this.y += this.vy * dt;
      this.vy *= Math.pow(0.35, dt);
      this.life -= dt;
    }

    draw(ctx) {
      const a = Math.min(1, Math.max(0, (this.life / this.maxLife) * 1.6));
      const tx = Math.round(this.x);
      const ty = Math.round(this.y);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `700 ${this.size}px "Press Start 2P", "Courier New", monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090a14';
      ctx.fillText(this.text, tx + 2, ty + 2);
      ctx.fillText(this.text, tx - 1, ty);
      ctx.fillText(this.text, tx + 1, ty);
      ctx.fillText(this.text, tx, ty - 1);
      ctx.fillStyle = this.color;
      ctx.fillText(this.text, tx, ty);
      ctx.restore();
    }
  }

  class Hazard {
    constructor(opts) {
      this.type = opts.type;
      this.owner = opts.owner;
      this.x = opts.x;
      this.y = opts.y;
      this.vx = opts.vx || 0;
      this.vy = opts.vy || 0;
      this.x2 = opts.x2 || opts.x;
      this.y2 = opts.y2 || opts.y;
      this.radius = opts.radius || 12;
      this.maxRadius = opts.maxRadius || this.radius;
      this.damage = opts.damage || 25;
      this.knockback = opts.knockback || 0;
      this.life = opts.life || 2.0;
      this.maxLife = this.life;
      this.color = opts.color || '#ff7b00';
      this.tickTimer = 0;
      this.hitTargets = new Set();
      this.seed = Math.random() * 1000;
      this.age = 0;
      this.isToxic = Boolean(opts.isToxic || (opts.type === 'smoke' && (opts.damage || 0) > 0));
      this.volatile = Boolean(opts.volatile || (opts.type === 'smoke' && opts.owner && opts.owner.flags && opts.owner.flags.noxiousIgnition));
    }

    update(dt, enemies) {
      this.life -= dt;
      this.tickTimer -= dt;
      this.age += dt;

      if (this.type === 'spark') {
        let nearest = null;
        let bestD = Infinity;
        for (const e of enemies) {
          if (!e.alive || e === this.owner) continue;
          const d = Math.hypot(e.x - this.x, e.y - this.y);
          if (d < bestD) {
            bestD = d;
            nearest = e;
          }
        }
        if (nearest && bestD < 260) {
          const dx = (nearest.x - this.x) / (bestD || 1);
          const dy = (nearest.y - this.y) / (bestD || 1);
          this.vx += dx * 520 * dt;
          this.vy += dy * 520 * dt;
          const spd = Math.hypot(this.vx, this.vy);
          if (spd > 310) {
            this.vx = (this.vx / spd) * 310;
            this.vy = (this.vy / spd) * 310;
          }
        }
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      } else if (this.type === 'fireball' || this.type === 'icicle') {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      } else if (this.type === 'plasmaRing' || this.type === 'razorRing') {
        const p = 1 - Math.max(0, this.life / this.maxLife);
        this.radius = 22 + (this.maxRadius - 22) * p;
      } else if (this.type === 'mine' || this.type === 'smoke') {
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= Math.pow(0.18, dt);
        this.vy *= Math.pow(0.18, dt);
      }
    }

    draw(ctx) {
      const a = Math.max(0, this.life / this.maxLife);
      const ix = Math.round(this.x);
      const iy = Math.round(this.y);
      const t = performance.now() * 0.001;
      const s = this.seed;
      ctx.save();

      if (this.type === 'spark') {
        const tailAng = Math.atan2(this.vy, this.vx) + Math.PI;
        const size = Math.max(5, Math.round(this.radius * 1.7));
        const pulse = Math.floor(t * 14 + s) % 2;
        ctx.fillStyle = '#ea580c';
        for (let k = 1; k <= 3; k++) {
          const tx = Math.round(ix + Math.cos(tailAng) * k * 5);
          const ty = Math.round(iy + Math.sin(tailAng) * k * 5);
          const ts = Math.max(3, 6 - k);
          ctx.fillRect(tx - Math.round(ts / 2), ty - Math.round(ts / 2), ts, ts);
        }
        ctx.fillStyle = '#090a14';
        ctx.fillRect(ix - Math.round(size / 2) - 2, iy - Math.round(size / 2) - 2, size + 4, size + 4);
        ctx.fillStyle = pulse ? '#ff6b35' : '#fbbf24';
        ctx.fillRect(ix - Math.round(size / 2), iy - Math.round(size / 2), size, size);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(ix - 4, iy - 1, 8, 2);
        ctx.fillRect(ix - 1, iy - 4, 2, 8);
      } else if (this.type === 'fireball') {
        const ang = Math.atan2(this.vy, this.vx);
        const flicker = Math.floor(t * 15 + s) % 3;
        ctx.translate(ix, iy);
        ctx.rotate(ang);
        // Tapered flickering comet flame tail
        const tailColors = ['#b91c1c', '#dc2626', '#ff7b00', '#ffd43b'];
        for (let k = 3; k >= 0; k--) {
          const tx = -5 - k * 5;
          const ty = ((flicker + k) % 2 === 0 ? -1 : 1) * (k > 1 ? 1 : 0);
          const sz = Math.max(4, 12 - k * 2);
          ctx.fillStyle = tailColors[3 - k];
          ctx.fillRect(tx - Math.round(sz / 2), ty - Math.round(sz / 2), sz, sz);
        }
        // Dark-outlined fiery core
        ctx.fillStyle = '#090a14';
        ctx.fillRect(-8, -8, 17, 16);
        ctx.fillStyle = '#ff3864';
        ctx.fillRect(-6, -6, 13, 12);
        ctx.fillStyle = flicker === 0 ? '#ff7b00' : '#ffd43b';
        ctx.fillRect(-4, -4, 10, 8);
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(1, -2, 5, 4);
      } else if (this.type === 'icicle') {
        const ang = Math.atan2(this.vy, this.vx);
        ctx.translate(ix, iy);
        ctx.rotate(ang);
        // Trailing frost specks
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-13, -2, 3, 3);
        ctx.fillRect(-17, 1, 2, 2);
        // Sharp tapered ice spear
        ctx.fillStyle = '#090a14';
        ctx.fillRect(-9, -5, 16, 10);
        ctx.fillRect(7, -3, 5, 6);
        ctx.fillStyle = '#0284c7';
        ctx.fillRect(-7, -3, 12, 6);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-5, -2, 13, 4);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-1, -1, 10, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(6, -1, 4, 2);
      } else if (this.type === 'fire' || this.type === 'lavaCrater') {
        const r = Math.round(this.radius);
        const fade = a > 0.25 ? 0.92 : Math.max(0.15, a * 3.6);
        const isEnemyFire = Boolean(this.owner && !this.owner.isPlayer);
        ctx.globalAlpha = fade;

        if (this.type === 'lavaCrater') {
          // Jagged volcanic rock rim
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(ix, iy, r + 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#292524';
          for (let k = 0; k < 10; k++) {
            const ra = (k / 10) * Math.PI * 2 + (s % 1);
            const rx = Math.round(ix + Math.cos(ra) * (r - 1));
            const ry = Math.round(iy + Math.sin(ra) * (r - 1));
            ctx.fillRect(rx - 4, ry - 4, 8, 8);
          }
          // Molten magma pool
          ctx.fillStyle = '#991b1b';
          ctx.beginPath();
          ctx.arc(ix, iy, Math.max(8, r - 4), 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ea580c';
          ctx.beginPath();
          ctx.arc(ix, iy, Math.max(6, Math.round(r * 0.68)), 0, Math.PI * 2);
          ctx.fill();
          // Pulsing magma fissures
          const pulse = Math.sin(t * 6 + s) * 0.5 + 0.5;
          ctx.fillStyle = pulse > 0.45 ? '#ffd43b' : '#ff7b00';
          for (let f = 0; f < 4; f++) {
            const fa = (f / 4) * Math.PI * 2 + (s % 3);
            const fx1 = Math.round(ix + Math.cos(fa) * (r * 0.2));
            const fy1 = Math.round(iy + Math.sin(fa) * (r * 0.2));
            const fx2 = Math.round(ix + Math.cos(fa + 0.3) * (r * 0.62));
            const fy2 = Math.round(iy + Math.sin(fa + 0.3) * (r * 0.62));
            ctx.fillRect(fx1 - 2, fy1 - 2, 4, 4);
            ctx.fillRect(Math.round((fx1 + fx2) / 2) - 2, Math.round((fy1 + fy2) / 2) - 2, 4, 4);
          }
          // Popping magma bubbles
          for (let b = 0; b < 3; b++) {
            const prog = (t * 1.4 + s * 0.13 + b * 0.33) % 1;
            const ba = b * 2.1 + s;
            const bx = Math.round(ix + Math.cos(ba) * r * 0.38);
            const by = Math.round(iy + Math.sin(ba) * r * 0.38);
            const bsz = prog < 0.7 ? 4 + Math.round(prog * 4) : 3;
            ctx.fillStyle = prog < 0.7 ? '#ffd43b' : '#fffbeb';
            ctx.fillRect(bx - Math.round(bsz / 2), by - Math.round(bsz / 2), bsz, bsz);
          }
        } else {
          // Charred base + glowing ember bed
          ctx.fillStyle = 'rgba(28, 25, 23, 0.72)';
          ctx.beginPath();
          ctx.arc(ix, iy, r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.beginPath();
          ctx.arc(ix, iy, Math.max(6, Math.round(r * 0.78)), 0, Math.PI * 2);
          ctx.fill();
        }

        // Enemy fire warning rim
        if (isEnemyFire) {
          const warnPulse = Math.floor(t * 8) % 2;
          ctx.strokeStyle = warnPulse ? '#ff1744' : '#fb7185';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(ix, iy, r + 1, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 6 swaying multi-layered pixel flame tongues
        const tongueCount = this.type === 'lavaCrater' ? 4 : 6;
        for (let k = 0; k < tongueCount; k++) {
          const baseAng = (k / tongueCount) * Math.PI * 2 + (s % 2.5);
          const distFrac = k === 0 ? 0.08 : 0.44 + ((k * 17) % 10) * 0.02;
          const sway = Math.round(Math.sin(t * 9 + k * 1.9 + s) * 3);
          const lift = Math.round(Math.cos(t * 11 + k * 2.3 + s) * 2);
          const fx = Math.round(ix + Math.cos(baseAng) * r * distFrac + sway);
          const fy = Math.round(iy + Math.sin(baseAng) * r * distFrac);
          const fw = Math.max(6, Math.round(r * 0.36));
          const fh = Math.max(8, Math.round(r * 0.48)) + lift;

          ctx.fillStyle = '#dc2626';
          ctx.fillRect(fx - Math.round(fw / 2) - 1, fy - Math.round(fh * 0.7), fw + 2, fh);
          ctx.fillStyle = '#ff7b00';
          ctx.fillRect(fx - Math.round(fw / 2) + 1, fy - Math.round(fh * 0.85), Math.max(4, fw - 2), Math.max(5, fh - 2));
          ctx.fillStyle = '#ffd43b';
          ctx.fillRect(fx - 2 + Math.round(sway * 0.4), fy - Math.round(fh * 0.95), 4, Math.max(4, Math.round(fh * 0.55)));
          if (k % 2 === 0) {
            ctx.fillStyle = '#fffbeb';
            ctx.fillRect(fx - 1, fy - Math.round(fh * 0.45), 3, 3);
          }
        }

        // Rising pixel embers
        for (let e = 0; e < 3; e++) {
          const ep = (t * 1.6 + e * 0.33 + s * 0.07) % 1;
          const ex = Math.round(ix + Math.sin(s + e * 2.2 + ep * 4) * r * 0.5);
          const ey = Math.round(iy - ep * (r + 10));
          ctx.fillStyle = ep < 0.5 ? '#fffbeb' : '#ff7b00';
          ctx.fillRect(ex - 1, ey - 1, 3, 3);
        }
      } else if (this.type === 'oil') {
        const r = Math.round(this.radius);
        ctx.globalAlpha = a > 0.2 ? 0.9 : Math.max(0.15, a * 4);
        // Organic multi-lobe ink-black oil puddle + outer splatter drops
        const lobes = [
          { dx: 0, dy: 0, rx: r * 0.85, ry: r * 0.66 },
          { dx: Math.cos(s) * r * 0.38, dy: Math.sin(s) * r * 0.24, rx: r * 0.58, ry: r * 0.46 },
          { dx: Math.cos(s + 2.1) * r * 0.42, dy: Math.sin(s + 2.1) * r * 0.28, rx: r * 0.54, ry: r * 0.42 },
          { dx: Math.cos(s + 4.2) * r * 0.35, dy: Math.sin(s + 4.2) * r * 0.26, rx: r * 0.5, ry: r * 0.38 }
        ];
        ctx.fillStyle = '#05060d';
        for (const l of lobes) {
          ctx.beginPath();
          ctx.ellipse(Math.round(ix + l.dx), Math.round(iy + l.dy), Math.round(l.rx), Math.round(l.ry), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Small splatter droplets around puddle
        for (let d = 0; d < 4; d++) {
          const da = s + d * 1.57 + 0.4;
          const sx = Math.round(ix + Math.cos(da) * (r + 4));
          const sy = Math.round(iy + Math.sin(da) * (r * 0.78 + 3));
          ctx.fillRect(sx - 2, sy - 2, 5, 4);
        }
        // Glossy deep navy-purple body
        ctx.fillStyle = '#111322';
        for (const l of lobes) {
          ctx.beginPath();
          ctx.ellipse(Math.round(ix + l.dx), Math.round(iy + l.dy), Math.max(4, Math.round(l.rx - 3)), Math.max(3, Math.round(l.ry - 3)), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Animated iridescent rainbow oil-slick bands
        const sheenColors = ['#c026d3', '#7c3aed', '#06b6d4', '#10b981'];
        const phase = Math.floor(t * 4 + s) % sheenColors.length;
        for (let k = 0; k < 3; k++) {
          const sx = Math.round(ix + Math.sin(t * 1.6 + s + k * 2.1) * r * 0.32);
          const sy = Math.round(iy + Math.cos(t * 1.4 + s + k * 1.7) * r * 0.22);
          ctx.fillStyle = sheenColors[(phase + k) % sheenColors.length];
          ctx.fillRect(sx - 5, sy - 2, 10 - k * 2, 3);
        }
        // Crisp glossy specular highlights
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(ix - Math.round(r * 0.35), iy - Math.round(r * 0.22), 6, 3);
        ctx.fillRect(ix + Math.round(r * 0.16), iy + Math.round(r * 0.08), 4, 2);
      } else if (this.type === 'smoke') {
        const bloom = Math.min(1, this.age / 0.25);
        const r = Math.max(10, Math.round(this.radius * (0.55 + 0.45 * bloom)));
        const fade = a > 0.22 ? 1 : Math.max(0.15, a * 4.5);
        const isToxic = this.isToxic;
        const isVolatile = Boolean(this.volatile || (this.owner && this.owner.flags && this.owner.flags.noxiousIgnition));
        const isCritZone = Boolean(this.owner && this.owner.isPlayer && this.owner.flags && this.owner.flags.smokeBomb);

        const palShadow = isToxic ? '#1a2e05' : '#334155';
        const palMid = isToxic ? '#4d7c0f' : '#64748b';
        const palLight = isToxic ? '#84cc16' : '#cbd5e1';

        // Billowing multi-puff ring (keep center lighter so tops inside remain clearly visible)
        const puffs = [];
        const puffCount = 7;
        for (let k = 0; k < puffCount; k++) {
          const pa = (k / puffCount) * Math.PI * 2 + (s % 6.28) + t * 0.35;
          const dist = r * (0.46 + (k % 2) * 0.14);
          const pr = Math.max(8, Math.round(r * (0.42 + ((k * 3) % 3) * 0.05)));
          puffs.push({
            x: Math.round(ix + Math.cos(pa) * dist),
            y: Math.round(iy + Math.sin(pa) * dist),
            r: pr
          });
        }

        // Translucent outer puff shadows
        ctx.globalAlpha = 0.46 * fade;
        ctx.fillStyle = palShadow;
        for (const pf of puffs) {
          ctx.beginPath();
          ctx.arc(pf.x, pf.y + 2, pf.r, 0, Math.PI * 2);
          ctx.fill();
        }
        // Mid-tone billowing puffs
        ctx.globalAlpha = 0.42 * fade;
        ctx.fillStyle = palMid;
        for (const pf of puffs) {
          ctx.beginPath();
          ctx.arc(pf.x, pf.y, Math.max(5, pf.r - 2), 0, Math.PI * 2);
          ctx.fill();
        }
        // Subtle lighter center haze so tops stay easy to read
        ctx.globalAlpha = 0.24 * fade;
        ctx.fillStyle = palMid;
        ctx.beginPath();
        ctx.arc(ix, iy, Math.round(r * 0.55), 0, Math.PI * 2);
        ctx.fill();

        // Top highlight caps on each puff
        ctx.globalAlpha = 0.48 * fade;
        ctx.fillStyle = palLight;
        for (let k = 0; k < puffs.length; k++) {
          const pf = puffs[k];
          ctx.beginPath();
          ctx.arc(pf.x - 2, pf.y - 3, Math.max(4, Math.round(pf.r * 0.52)), 0, Math.PI * 2);
          ctx.fill();
        }

        // Smoke Bomb +35% Crit zone ring hint
        if (isCritZone) {
          ctx.globalAlpha = 0.55 * fade;
          ctx.fillStyle = Math.floor(t * 6) % 2 ? '#fde68a' : '#e2e8f0';
          for (let k = 0; k < 10; k++) {
            const ca = (k / 10) * Math.PI * 2 + t * 0.9;
            const cx = Math.round(ix + Math.cos(ca) * (r * 0.92));
            const cy = Math.round(iy + Math.sin(ca) * (r * 0.92));
            ctx.fillRect(cx - 2, cy - 2, 4, 4);
          }
        }

        // Toxic gas bubbles & rising miasma motes
        if (isToxic) {
          ctx.globalAlpha = 0.85 * fade;
          for (let b = 0; b < 5; b++) {
            const bp = (t * 1.1 + b * 0.2 + s * 0.11) % 1;
            const ba = b * 1.3 + s;
            const bx = Math.round(ix + Math.cos(ba) * r * 0.55);
            const by = Math.round(iy + Math.sin(ba) * r * 0.45 - bp * 12);
            ctx.fillStyle = b % 2 === 0 ? '#4ade80' : '#bef264';
            ctx.fillRect(bx - 2, by - 2, 5, 5);
          }
        }

        // Volatile Noxious Ignition sparks inside cloud
        if (isVolatile) {
          ctx.globalAlpha = 0.92 * fade;
          for (let v = 0; v < 4; v++) {
            const vp = Math.floor(t * 12 + v * 3 + s) % 4;
            const va = v * 1.6 + s + t * 1.5;
            const vx = Math.round(ix + Math.cos(va) * r * 0.48);
            const vy = Math.round(iy + Math.sin(va) * r * 0.48);
            ctx.fillStyle = vp % 2 === 0 ? '#ff7b00' : '#bef264';
            ctx.fillRect(vx - 3, vy - 1, 6, 2);
            ctx.fillRect(vx - 1, vy - 3, 2, 6);
          }
        }
      } else if (this.type === 'acid') {
        const r = Math.round(this.radius);
        ctx.globalAlpha = a > 0.2 ? 0.9 : Math.max(0.15, a * 3.5);
        // Organic corrosive pool lobes
        const lobes = [
          { dx: 0, dy: 0, rx: r * 0.88, ry: r * 0.72 },
          { dx: Math.cos(s + 0.8) * r * 0.36, dy: Math.sin(s + 0.8) * r * 0.28, rx: r * 0.56, ry: r * 0.48 },
          { dx: Math.cos(s + 3.1) * r * 0.38, dy: Math.sin(s + 3.1) * r * 0.3, rx: r * 0.52, ry: r * 0.44 }
        ];
        ctx.fillStyle = '#14532d';
        for (const l of lobes) {
          ctx.beginPath();
          ctx.ellipse(Math.round(ix + l.dx), Math.round(iy + l.dy), Math.round(l.rx), Math.round(l.ry), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#22c55e';
        for (const l of lobes) {
          ctx.beginPath();
          ctx.ellipse(Math.round(ix + l.dx), Math.round(iy + l.dy), Math.max(4, Math.round(l.rx - 4)), Math.max(4, Math.round(l.ry - 4)), 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Radioactive lime sizzling rim veins
        ctx.fillStyle = '#a3e635';
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * Math.PI * 2 + s + Math.sin(t * 3 + k) * 0.15;
          const kx = Math.round(ix + Math.cos(ka) * r * 0.65);
          const ky = Math.round(iy + Math.sin(ka) * r * 0.54);
          ctx.fillRect(kx - 3, ky - 2, 6, 4);
        }
        // Expanding & popping pixel acid bubbles + rising vapor
        for (let b = 0; b < 5; b++) {
          const bp = (t * 1.5 + b * 0.21 + s * 0.09) % 1;
          const ba = b * 1.25 + s;
          const bx = Math.round(ix + Math.cos(ba) * r * 0.44);
          const by = Math.round(iy + Math.sin(ba) * r * 0.36);
          if (bp < 0.75) {
            const bsz = 3 + Math.round(bp * 5);
            ctx.fillStyle = '#bef264';
            ctx.fillRect(bx - Math.round(bsz / 2), by - Math.round(bsz / 2), bsz, bsz);
            ctx.fillStyle = '#ecfccb';
            ctx.fillRect(bx - 1, by - Math.round(bsz / 2), 2, 2);
          } else {
            // Pop ring + rising vapor dot
            ctx.fillStyle = '#ecfccb';
            ctx.fillRect(bx - 4, by - 4, 2, 2);
            ctx.fillRect(bx + 2, by - 4, 2, 2);
            ctx.fillRect(bx - 1, by - Math.round((bp - 0.75) * 32) - 4, 3, 3);
          }
        }
      } else if (this.type === 'icePatch') {
        const r = Math.round(this.radius);
        ctx.globalAlpha = a > 0.2 ? 0.84 : Math.max(0.15, a * 3.4);
        // Faceted jagged crystal polygon sheet
        const pts = 7;
        ctx.fillStyle = '#0369a1';
        ctx.beginPath();
        for (let k = 0; k < pts; k++) {
          const ka = (k / pts) * Math.PI * 2 + (s % 1.2);
          const kr = r * (0.82 + ((k * 7 + Math.floor(s)) % 3) * 0.11);
          const px = Math.round(ix + Math.cos(ka) * kr);
          const py = Math.round(iy + Math.sin(ka) * kr * 0.88);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        for (let k = 0; k < pts; k++) {
          const ka = (k / pts) * Math.PI * 2 + (s % 1.2);
          const kr = Math.max(5, r * (0.72 + ((k * 7 + Math.floor(s)) % 3) * 0.09) - 3);
          const px = Math.round(ix + Math.cos(ka) * kr);
          const py = Math.round(iy + Math.sin(ka) * kr * 0.88);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Inner bright frost core & crack lines
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.ellipse(ix, iy, Math.max(5, Math.round(r * 0.48)), Math.max(4, Math.round(r * 0.38)), s % 3, 0, Math.PI * 2);
        ctx.fill();

        // Diagonal glossy ice sheen + crisp fracture lines
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ix - Math.round(r * 0.45), iy - Math.round(r * 0.15));
        ctx.lineTo(ix - Math.round(r * 0.08), iy - Math.round(r * 0.42));
        ctx.moveTo(ix - Math.round(r * 0.25), iy + Math.round(r * 0.25));
        ctx.lineTo(ix + Math.round(r * 0.35), iy - Math.round(r * 0.15));
        ctx.stroke();

        // Twinkling + frost sparkles
        for (let sp = 0; sp < 3; sp++) {
          const blink = Math.floor(t * 5 + sp * 2 + s) % 3;
          if (blink === 0) continue;
          const sa = sp * 2.1 + s;
          const sx = Math.round(ix + Math.cos(sa) * r * 0.45);
          const sy = Math.round(iy + Math.sin(sa) * r * 0.35);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - 3, sy - 1, 6, 2);
          ctx.fillRect(sx - 1, sy - 3, 2, 6);
        }
      } else if (this.type === 'decoy') {
        const r = Math.round(this.radius);
        const fastFlash = this.life < 0.65 && Math.floor(t * 16) % 2 === 0;
        const spinAng = t * 14 + s;

        // Dashed holo-taunt ring + orbiting mist wisps
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = fastFlash ? '#ff3864' : '#38f0ff';
        for (let k = 0; k < 8; k++) {
          const ha = (k / 8) * Math.PI * 2 - t * 2.5;
          const hx = Math.round(ix + Math.cos(ha) * (r + 11));
          const hy = Math.round(iy + Math.sin(ha) * (r + 11));
          ctx.fillRect(hx - 2, hy - 2, 4, 4);
        }

        // Holographic spinning mini-top silhouette
        ctx.globalAlpha = fastFlash ? 0.92 : 0.78;
        ctx.translate(ix, iy);
        ctx.rotate(spinAng);
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(0, 0, r + 2, 0, Math.PI * 2);
        ctx.fill();
        for (let b = 0; b < 4; b++) {
          ctx.save();
          ctx.rotate((b / 4) * Math.PI * 2);
          ctx.fillStyle = fastFlash ? '#ffd43b' : '#e0f2fe';
          ctx.fillRect(Math.round(r * 0.4), -3, Math.round(r * 0.65) + 4, 6);
          ctx.restore();
        }
        ctx.fillStyle = fastFlash ? '#ff3864' : '#38f0ff';
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(5, r - 2), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-4, -4, 8, 8);
      } else if (this.type === 'icePillar') {
        const r = Math.round(this.radius);
        // Subtle icy bumper perimeter
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ix, iy, r + 5, 0, Math.PI * 2);
        ctx.stroke();

        // 3D-style faceted pixel crystal spire
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.moveTo(ix, iy - r - 6);
        ctx.lineTo(ix + r + 2, iy - 2);
        ctx.lineTo(ix + r - 2, iy + r + 2);
        ctx.lineTo(ix - r + 2, iy + r + 2);
        ctx.lineTo(ix - r - 2, iy - 2);
        ctx.closePath();
        ctx.fill();

        // Dark left/bottom crystal face
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.moveTo(ix, iy - r - 3);
        ctx.lineTo(ix + r - 1, iy - 2);
        ctx.lineTo(ix + r - 4, iy + r - 1);
        ctx.lineTo(ix - r + 4, iy + r - 1);
        ctx.lineTo(ix - r + 1, iy - 2);
        ctx.closePath();
        ctx.fill();

        // Bright upper-left lit crystal facet
        ctx.fillStyle = '#7dd3fc';
        ctx.beginPath();
        ctx.moveTo(ix, iy - r - 3);
        ctx.lineTo(ix + 2, iy + 2);
        ctx.lineTo(ix - r + 4, iy + r - 3);
        ctx.lineTo(ix - r + 1, iy - 2);
        ctx.closePath();
        ctx.fill();

        // Crisp white apex highlight & ridge
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(ix - 2, iy - r, 4, 8);
        ctx.fillRect(ix - 5, iy - 4, 3, 6);
      } else if (this.type === 'mine') {
        const blink = Math.floor(t * 7 + s) % 2;
        const r = Math.round(this.radius);
        const pulseR = r + 7 + Math.round((Math.sin(t * 6 + s) * 0.5 + 0.5) * 5);

        // Pulsing proximity trigger ring
        ctx.globalAlpha = 0.45;
        ctx.strokeStyle = blink ? '#ff3864' : '#c084fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ix, iy, pulseR, 0, Math.PI * 2);
        ctx.stroke();

        // 8 dark-outlined metallic spikes
        ctx.globalAlpha = 1;
        for (let k = 0; k < 8; k++) {
          const ma = (k / 8) * Math.PI * 2;
          const sx = Math.round(ix + Math.cos(ma) * (r + 2));
          const sy = Math.round(iy + Math.sin(ma) * (r + 2));
          ctx.fillStyle = '#090a14';
          ctx.fillRect(sx - 3, sy - 3, 6, 6);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }

        // Armored purple octagonal body
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(ix, iy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#6b21a8';
        ctx.beginPath();
        ctx.arc(ix, iy, Math.max(4, r - 2), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(ix - Math.round(r * 0.45), iy - Math.round(r * 0.45), Math.round(r * 0.9), Math.round(r * 0.9));

        // High-contrast blinking detonator LED
        ctx.fillStyle = blink ? '#ff3864' : '#ffd43b';
        ctx.fillRect(ix - 3, iy - 3, 6, 6);
        if (blink) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(ix - 1, iy - 1, 2, 2);
        }
      } else if (this.type === 'plasmaRing') {
        const steps = Math.max(24, Math.round((this.radius * 2 * Math.PI) / 9));
        ctx.globalAlpha = a > 0.25 ? 1 : Math.max(0.15, a * 3.8);
        // Outer purple energy band
        ctx.fillStyle = '#a855f7';
        for (let i = 0; i < steps; i++) {
          const ang = (i / steps) * Math.PI * 2;
          const bx = Math.round(ix + Math.cos(ang) * (this.radius + 3) - 3);
          const by = Math.round(iy + Math.sin(ang) * (this.radius + 3) - 3);
          ctx.fillRect(bx, by, 6, 6);
        }
        // Bright inner plasma/cyan core + crackling arcs
        for (let i = 0; i < steps; i++) {
          const ang = (i / steps) * Math.PI * 2;
          const jitter = ((i + Math.floor(t * 30)) % 5 === 0) ? 3 : 0;
          const bx = Math.round(ix + Math.cos(ang) * (this.radius - 1 + jitter) - 2);
          const by = Math.round(iy + Math.sin(ang) * (this.radius - 1 + jitter) - 2);
          ctx.fillStyle = jitter ? '#ffffff' : (i % 2 === 0 ? '#e879f9' : '#38f0ff');
          ctx.fillRect(bx, by, 4, 4);
        }
      } else if (this.type === 'razorRing') {
        const bladeCount = 12;
        ctx.globalAlpha = a > 0.25 ? 1 : Math.max(0.15, a * 3.8);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(ix, iy, this.radius, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < bladeCount; i++) {
          const ang = (i / bladeCount) * Math.PI * 2 + t * 10;
          const bx = Math.round(ix + Math.cos(ang) * this.radius);
          const by = Math.round(iy + Math.sin(ang) * this.radius);
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(ang + 0.5);
          ctx.fillStyle = '#090a14';
          ctx.fillRect(-5, -4, 11, 8);
          ctx.fillStyle = this.color || '#fbbf24';
          ctx.fillRect(-4, -3, 9, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, -3, 5, 2);
          ctx.restore();
        }
      } else if (this.type === 'zapArc') {
        const x1 = Math.round(this.x);
        const y1 = Math.round(this.y);
        const x2 = Math.round(this.x2);
        const y2 = Math.round(this.y2);
        const mx1 = Math.round(x1 + (x2 - x1) * 0.33 + (Math.random() - 0.5) * 24);
        const my1 = Math.round(y1 + (y2 - y1) * 0.33 + (Math.random() - 0.5) * 24);
        const mx2 = Math.round(x1 + (x2 - x1) * 0.67 + (Math.random() - 0.5) * 24);
        const my2 = Math.round(y1 + (y2 - y1) * 0.67 + (Math.random() - 0.5) * 24);

        ctx.strokeStyle = this.color || '#38f0ff';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(mx1, my1);
        ctx.lineTo(mx2, my2);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Small forked branch
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(mx1, my1);
        ctx.lineTo(mx1 + Math.round((Math.random() - 0.5) * 22), my1 + Math.round((Math.random() - 0.5) * 22));
        ctx.stroke();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(mx1, my1);
        ctx.lineTo(mx2, my2);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        // Impact starburst at target
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x2 - 5, y2 - 1, 10, 2);
        ctx.fillRect(x2 - 1, y2 - 5, 2, 10);
      }

      ctx.restore();
    }
  }

  class BattleTop {
    constructor(cfg) {
      this.isPlayer = Boolean(cfg.isPlayer);
      this.name = cfg.name || 'Battle Top';
      this.archetype = cfg.archetype || 'striker';
      this.isBoss = Boolean(cfg.isBoss);
      this.x = cfg.x || 0;
      this.y = cfg.y || 0;
      this.vx = cfg.vx || 0;
      this.vy = cfg.vy || 0;
      this.radius = cfg.radius || 23;
      this.color = cfg.color || '#38f0ff';
      this.accent = cfg.accent || '#bdf6ff';
      this.bladeCount = cfg.bladeCount || 4;
      this.bladeStyle = cfg.bladeStyle || 'star';
      this.diskId = cfg.diskId || null;
      this.tipId = cfg.tipId || null;
      this.mastery = cfg.mastery || { chassis: 1, tip: 1, disk: 1 };

      this.maxRpm = cfg.maxRpm || 1200;
      this.rpm = cfg.rpm !== undefined ? cfg.rpm : this.maxRpm;
      this.mass = cfg.mass || 1.0;
      this.attack = cfg.attack || 1.0;
      this.speed = cfg.speed || 1.0;
      this.defense = cfg.defense || 1.0;
      this.critChance = cfg.critChance || 0.08;
      this.critMult = cfg.critMult || 1.65;
      this.knockbackMult = cfg.knockbackMult || 1.0;
      this.knockbackResist = cfg.knockbackResist || 0.0;
      this.wallBounceMult = cfg.wallBounceMult || 1.0;
      this.decayMult = cfg.decayMult || 1.0;
      this.passiveRegen = cfg.passiveRegen || 0;
      this.dashCooldown = cfg.dashCooldown || 2.6;
      this.maxDashCharges = cfg.maxDashCharges || 1;
      this.dashCharges = this.maxDashCharges;
      this.dashTimer = 0;
      this.dashActiveTimer = 0;
      this.releaseCooldown = 3.2;
      this.releaseTimer = 0;
      this.spinSteal = cfg.spinSteal || 0;
      this.coinMult = cfg.coinMult || 1.0;
      this.coinValue = cfg.coinValue || 10;

      this.flags = cfg.flags || {};

      this.angle = Math.random() * Math.PI * 2;
      this.spinDir = cfg.spinDir || 1;
      this.orbitalAngle = 0;
      this.quakeTimer = 1.5;
      this.shieldReady = Boolean(this.flags.aegisShell);
      this.shieldCooldown = 0;
      this.secondWindUsed = false;
      this.clashCount = 0;
      this.railCharge = 0;
      this.ricochetTimer = 0;
      this.frenzyTimer = 0;
      this.chillTimer = 0;
      this.phaseTimer = 0;
      this.hitFlashTimer = 0;
      this.staticTimer = 1.2;
      this.mineTimer = 2.4;
      this.blazeTimer = 0;
      this.oilCd = 0.25;
      this.mortarTimer = 3.2;
      this.icePatchCd = 0.4;
      this.glacierTimer = 3.5;
      this.miasmaCd = 0.7;

      // Elemental status effects
      this.burnTimer = 0;
      this.burnDps = 0;
      this.burnOwner = null;
      this.poisonStacks = 0;
      this.poisonTimer = 0;
      this.poisonOwner = null;
      this.acidTimer = 0;
      this.blindTimer = 0;
      this.oilTimer = 0;
      this.iceSlideTimer = 0;
      this.frostbite = 0;
      this.frozenTimer = 0;
      this.phoenixUsed = false;
      this.satZapCd = 0;
      this.inSmokeCrit = false;

      this.aiDashTimer = 1.8 + Math.random() * 1.5;
      this.aiPhaseAngle = Math.random() * Math.PI * 2;
      this.lastDamagedBy = null;
      this.trail = [];
      this.alive = true;
      this.ringingOut = false;
      this.ringOutTimer = 0;
    }

    getEffectiveAttack() {
      let mult = this.attack;
      if (this.frenzyTimer > 0) mult *= 1.30;
      if (this.ricochetTimer > 0) mult *= 1.40;
      if (this.flags.berserkerChip) {
        const missingRatio = 1 - Math.max(0, this.rpm / this.maxRpm);
        mult *= 1 + 0.60 * missingRatio;
      }
      if (this.railCharge > 0.25 && this.flags.railRider) {
        mult *= 1 + this.railCharge * 0.35 * this.flags.railRider;
      }
      return mult;
    }

    getEffectiveSpeed() {
      let mult = this.speed;
      if (this.frenzyTimer > 0) mult *= 1.30;
      if (this.ricochetTimer > 0) mult *= 1.65;
      if (this.flags.berserkerChip) {
        const missingRatio = 1 - Math.max(0, this.rpm / this.maxRpm);
        mult *= 1 + 0.35 * missingRatio;
      }
      if (this.railCharge > 0 && this.flags.railRider) {
        mult *= 1 + this.railCharge * 0.55 * this.flags.railRider;
      }
      if (this.chillTimer > 0) {
        mult *= 0.72;
      }
      return mult;
    }

    draw(ctx) {
      if (!this.alive && !this.ringingOut) return;

      // Pixel square motion trail
      for (let i = 0; i < this.trail.length; i++) {
        const t = this.trail[i];
        const frac = (i + 1) / this.trail.length;
        const size = Math.max(6, Math.round(this.radius * (0.45 + 0.55 * frac)));
        let trailColor = this.dashActiveTimer > 0 ? '#ffffff' : this.color;
        if (this.isPlayer && this.tipId && this.dashActiveTimer <= 0) {
          if (this.tipId === 'ball_bearing') trailColor = '#34d399';
          else if (this.tipId === 'quake_hop') trailColor = '#ffd43b';
          else if (this.tipId === 'rubber_flat') trailColor = '#ff3864';
        }
        ctx.save();
        ctx.globalAlpha = frac * 0.35;
        ctx.fillStyle = trailColor;
        ctx.fillRect(Math.round(t.x - size / 2), Math.round(t.y - size / 2), size, size);
        ctx.restore();
      }

      const ix = Math.round(this.x);
      const iy = Math.round(this.y);

      ctx.save();
      ctx.translate(ix, iy);

      if (this.ringingOut) {
        const scale = Math.max(0.18, 1 - this.ringOutTimer * 1.8);
        ctx.scale(scale, scale);
        ctx.globalAlpha = Math.max(0.2, scale);
      } else if (this.phaseTimer > 0) {
        ctx.globalAlpha = 0.55;
      }

      // Stepped Pixel Auras (no gradients, no shadowBlur)
      const nowSec = performance.now() * 0.001;
      if (this.flags.frostAura) {
        const auraR = 95 + this.flags.frostAura * 22;
        ctx.save();
        ctx.fillStyle = 'rgba(56, 240, 255, 0.08)';
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting pixel snowflake crystal glyphs
        const flakeCount = 8;
        for (let i = 0; i < flakeCount; i++) {
          const a = (i / flakeCount) * Math.PI * 2 + this.orbitalAngle * 0.45;
          const fx = Math.round(Math.cos(a) * auraR);
          const fy = Math.round(Math.sin(a) * auraR);
          ctx.fillStyle = i % 2 === 0 ? '#e0f2fe' : '#38f0ff';
          ctx.fillRect(fx - 4, fy - 1, 8, 2);
          ctx.fillRect(fx - 1, fy - 4, 2, 8);
        }
        // Drifting frost motes inside aura
        for (let i = 0; i < 6; i++) {
          const ma = i * 1.05 - this.orbitalAngle * 0.6;
          const mr = auraR * (0.45 + ((i * 3) % 4) * 0.11);
          ctx.fillStyle = '#bae6fd';
          ctx.fillRect(Math.round(Math.cos(ma) * mr) - 1, Math.round(Math.sin(ma) * mr) - 1, 3, 3);
        }
        ctx.restore();
      }

      if (this.flags.gravityWell) {
        ctx.save();
        ctx.fillStyle = 'rgba(192, 132, 252, 0.07)';
        ctx.beginPath();
        ctx.arc(0, 0, 155, 0, Math.PI * 2);
        ctx.fill();

        // Contracting purple pull ring
        const pullProg = (nowSec * 0.9) % 1;
        const pullR = Math.round(155 - pullProg * 115);
        ctx.globalAlpha = 0.55 * (1 - pullProg);
        ctx.strokeStyle = '#c084fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, pullR, 0, Math.PI * 2);
        ctx.stroke();

        // 3 inward-curving pixel spiral arms
        ctx.globalAlpha = 0.8;
        for (let arm = 0; arm < 3; arm++) {
          const baseA = (arm / 3) * Math.PI * 2 - this.orbitalAngle * 0.7;
          for (let step = 0; step < 6; step++) {
            const sr = 148 - step * 18;
            const sa = baseA + step * 0.24;
            ctx.fillStyle = step % 2 === 0 ? '#c084fc' : '#e9d5ff';
            ctx.fillRect(Math.round(Math.cos(sa) * sr) - 2, Math.round(Math.sin(sa) * sr) - 2, 4, 4);
          }
        }
        ctx.restore();
      }

      if (this.shieldReady) {
        const sr = this.radius + 10;
        ctx.save();
        ctx.fillStyle = 'rgba(56, 240, 255, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 0, sr, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#38f0ff';
        ctx.lineWidth = 3;
        for (let i = 0; i < 4; i++) {
          const sa = this.orbitalAngle + (i / 4) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(0, 0, sr, sa, sa + 1.05);
          ctx.stroke();
        }
        // Bright shield glints
        ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 4; i++) {
          const ga = this.orbitalAngle + (i / 4) * Math.PI * 2 + 0.52;
          ctx.fillRect(Math.round(Math.cos(ga) * sr) - 2, Math.round(Math.sin(ga) * sr) - 2, 4, 4);
        }
        ctx.restore();
      }

      if (this.inSmokeCrit) {
        const cr = this.radius + 13;
        const pulse = Math.floor(nowSec * 10) % 2;
        ctx.save();
        ctx.fillStyle = pulse ? '#fde68a' : '#ffffff';
        for (let i = 0; i < 4; i++) {
          const ca = nowSec * 3.5 + (i / 4) * Math.PI * 2;
          const cx = Math.round(Math.cos(ca) * cr);
          const cy = Math.round(Math.sin(ca) * cr);
          ctx.fillRect(cx - 3, cy - 1, 6, 2);
          ctx.fillRect(cx - 1, cy - 3, 2, 6);
        }
        ctx.restore();
      }

      if (this.chillTimer > 0) {
        const cr = this.radius + 5;
        ctx.save();
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, cr, 0, Math.PI * 2);
        ctx.stroke();
        // Jagged icy pixel crystals framing the top
        ctx.fillStyle = '#e0f2fe';
        for (let i = 0; i < 6; i++) {
          const ca = (i / 6) * Math.PI * 2 + 0.3;
          const cx = Math.round(Math.cos(ca) * (cr + 2));
          const cy = Math.round(Math.sin(ca) * (cr + 2));
          ctx.fillRect(cx - 2, cy - 2, 5, 5);
        }
        ctx.restore();
      }

      // Segmented 12-block Pixel RPM Arc
      const totalSegs = 12;
      const rpmFrac = Math.max(0, Math.min(1, this.rpm / this.maxRpm));
      const litSegs = Math.ceil(rpmFrac * totalSegs);
      const arcR = this.radius + (this.diskId ? 9 : 7);

      let rpmColor = '#34d399';
      if (rpmFrac < 0.28) rpmColor = '#ff3864';
      else if (rpmFrac < 0.55) rpmColor = '#ffd43b';
      else if (this.isPlayer) rpmColor = '#38f0ff';

      for (let i = 0; i < totalSegs; i++) {
        const a = -Math.PI / 2 + (i / totalSegs) * Math.PI * 2;
        const sx = Math.round(Math.cos(a) * arcR);
        const sy = Math.round(Math.sin(a) * arcR);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
        ctx.fillStyle = i < litSegs ? rpmColor : '#1e2645';
        ctx.fillRect(sx - 2, sy - 2, 4, 4);
      }

      // Rotating Pixel Top Chassis, Weight Disk Under-Ring & Blades
      ctx.save();
      ctx.rotate(this.angle);

      if (this.diskId) {
        // 1:1 mirror of Garage renderAssembledTopSvg (48x48 space centered at 0,0)
        const u = (this.radius * 1.15) / 21;
        const cLvl = (this.mastery && this.mastery.chassis) || 1;
        const dLvl = (this.mastery && this.mastery.disk) || 1;
        const tLvl = (this.mastery && this.mastery.tip) || 1;
        const totalM = cLvl + dLvl + tLvl;
        const hit = this.hitFlashTimer > 0;

        ctx.save();
        ctx.scale(u, u);

        // 1. Weight Disk under-ring
        if (this.diskId === 'outer_ring') {
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#7c2d12';
          ctx.beginPath();
          ctx.arc(0, 0, 20, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fb923c';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fed7aa';
          for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 2);
            ctx.fillRect(-3, -22, 6, 4);
            ctx.restore();
          }
        } else if (this.diskId === 'flywheel_disk') {
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#065f46';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#065f46';
          for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 3);
            ctx.fillRect(-2, -19, 4, 4);
            ctx.restore();
          }
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
        } else if (this.diskId === 'mag_core') {
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#581c87';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#9333ea';
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.fill();
          for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
            ctx.fillStyle = '#c084fc';
            ctx.fillRect(-3, -19, 6, 4);
            ctx.fillStyle = '#f3e8ff';
            ctx.fillRect(-1, -18, 2, 2);
            ctx.restore();
          }
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.arc(0, 0, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#94a3b8';
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#090a14';
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
        }

        // 2. Exact 4-Style Chassis Blades
        for (let i = 0; i < this.bladeCount; i++) {
          ctx.save();
          ctx.rotate((i / this.bladeCount) * Math.PI * 2);
          if (this.bladeStyle === 'scythe') {
            ctx.fillStyle = '#090a14';
            ctx.fillRect(6, -5, 13, 8);
            ctx.fillRect(12, -8, 7, 5);
            ctx.fillStyle = hit ? '#ffffff' : this.accent;
            ctx.fillRect(7, -4, 11, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(13, -7, 5, 4);
          } else if (this.bladeStyle === 'hex') {
            ctx.fillStyle = '#090a14';
            ctx.fillRect(8, -6, 9, 12);
            ctx.fillStyle = hit ? '#ffffff' : this.accent;
            ctx.fillRect(9, -5, 7, 10);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(12, -4, 3, 6);
          } else if (this.bladeStyle === 'turbine') {
            ctx.fillStyle = '#090a14';
            ctx.fillRect(7, -5, 11, 9);
            ctx.fillStyle = hit ? '#ffffff' : this.accent;
            ctx.fillRect(8, -4, 9, 6);
            ctx.fillStyle = hit ? '#ffffff' : this.color;
            ctx.fillRect(13, -7, 4, 4);
          } else {
            ctx.fillStyle = '#090a14';
            ctx.fillRect(7, -4, 12, 8);
            ctx.fillStyle = hit ? '#ffffff' : this.accent;
            ctx.fillRect(8, -3, 10, 6);
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(14, -2, 3, 3);
          }
          ctx.restore();
        }

        // 3. Compact Central Chassis Hub & Mastery Bolt
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = hit ? '#ffffff' : '#1b223d';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();

        if (cLvl >= 2 && !hit) {
          ctx.strokeStyle = cLvl >= 5 ? '#ffd43b' : (cLvl === 4 ? '#c084fc' : '#bae6fd');
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.fillStyle = hit ? '#ffffff' : this.color;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        const boltColor = cLvl >= 5 ? '#ffd43b' : (cLvl === 4 ? '#e9d5ff' : (cLvl >= 2 ? '#e0f2fe' : '#ffffff'));
        ctx.fillStyle = boltColor;
        ctx.fillRect(-3, -3, 6, 6);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(-3, -1, 6, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-3, -3, 3, 2);

        if (cLvl >= 5 || totalM >= 12) {
          ctx.fillStyle = '#ffd43b';
          ctx.fillRect(-1, -22, 2, 2);
          ctx.fillRect(-1, 20, 2, 2);
          ctx.fillRect(-22, -1, 2, 2);
          ctx.fillRect(20, -1, 2, 2);
        }

        ctx.restore();
      } else {
        // Enemy tops keep their distinct silhouettes
        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 3, 0, Math.PI * 2);
        ctx.fill();

        for (let i = 0; i < this.bladeCount; i++) {
          const a = (i / this.bladeCount) * Math.PI * 2;
          ctx.save();
          ctx.rotate(a);
          ctx.fillStyle = '#090a14';
          ctx.fillRect(Math.round(this.radius * 0.4), -6, Math.round(this.radius * 0.65) + 7, 12);
          ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.accent;
          if (this.bladeStyle === 'scythe') {
            ctx.fillRect(Math.round(this.radius * 0.45), -4, Math.round(this.radius * 0.6) + 5, 6);
            ctx.fillRect(Math.round(this.radius * 0.75), -6, 6, 4);
          } else if (this.bladeStyle === 'hex') {
            ctx.fillRect(Math.round(this.radius * 0.5), -4, Math.round(this.radius * 0.5) + 4, 8);
          } else {
            ctx.fillRect(Math.round(this.radius * 0.45), -3, Math.round(this.radius * 0.58) + 4, 6);
          }
          ctx.restore();
        }

        ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : '#1b223d';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = this.hitFlashTimer > 0 ? '#ffffff' : this.color;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.68, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#090a14';
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.42, 0, Math.PI * 2);
        ctx.fill();

        const bolt = Math.max(6, Math.round(this.radius * 0.34));
        ctx.fillStyle = this.accent;
        ctx.fillRect(-Math.round(bolt / 2), -Math.round(bolt / 2), bolt, bolt);
        ctx.fillStyle = '#090a14';
        ctx.fillRect(-Math.round(bolt / 2), -1, bolt, 2);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-Math.round(bolt / 2) + 1, -Math.round(bolt / 2) + 1, 3, 3);
      }

      ctx.restore();

      // Pixel Orbiting Mini-Tops, Twin Satellites & Firewhirl
      if (this.flags.orbitals > 0) {
        const orbitR = this.radius + 24;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 212, 59, 0.34)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, orbitR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < this.flags.orbitals; i++) {
          const oa = this.orbitalAngle + (i / this.flags.orbitals) * Math.PI * 2;
          // 4-segment tapered golden motion arc trail
          for (let k = 4; k >= 1; k--) {
            const ta = oa - k * 0.15;
            const tx = Math.round(Math.cos(ta) * orbitR);
            const ty = Math.round(Math.sin(ta) * orbitR);
            const sz = Math.max(3, 9 - k * 1.5);
            ctx.globalAlpha = 0.55 - k * 0.1;
            ctx.fillStyle = k <= 2 ? '#fef08a' : '#f59e0b';
            ctx.fillRect(tx - Math.round(sz / 2), ty - Math.round(sz / 2), Math.round(sz), Math.round(sz));
          }

          ctx.globalAlpha = 1;
          const ox = Math.round(Math.cos(oa) * orbitR);
          const oy = Math.round(Math.sin(oa) * orbitR);
          ctx.save();
          ctx.translate(ox, oy);
          ctx.rotate(this.orbitalAngle * 5);
          // 4 fast-spinning blades
          ctx.fillStyle = '#090a14';
          ctx.fillRect(-10, -3, 20, 6);
          ctx.fillRect(-3, -10, 6, 20);
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(-9, -2, 18, 4);
          ctx.fillRect(-2, -9, 4, 18);
          // Mini-top core disc & bolt
          ctx.fillStyle = '#090a14';
          ctx.fillRect(-6, -6, 12, 12);
          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-4, -4, 8, 8);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-2, -2, 4, 4);
          ctx.restore();
        }
        ctx.restore();
      }

      if (this.flags.twinSatellites) {
        const satR = this.radius + 36;
        ctx.save();
        ctx.strokeStyle = 'rgba(56, 240, 255, 0.32)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, satR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        for (let i = 0; i < 2; i++) {
          const sa = -this.orbitalAngle * 1.3 + i * Math.PI;
          // 4-segment cyan plasma trail (behind counter-rotating motion)
          for (let k = 4; k >= 1; k--) {
            const ta = sa + k * 0.14;
            const tx = Math.round(Math.cos(ta) * satR);
            const ty = Math.round(Math.sin(ta) * satR);
            const sz = Math.max(3, 8 - k);
            ctx.globalAlpha = 0.55 - k * 0.1;
            ctx.fillStyle = k <= 2 ? '#e0f2fe' : '#0284c7';
            ctx.fillRect(tx - Math.round(sz / 2), ty - Math.round(sz / 2), sz, sz);
          }

          ctx.globalAlpha = 1;
          const sx = Math.round(Math.cos(sa) * satR);
          const sy = Math.round(Math.sin(sa) * satR);
          ctx.save();
          ctx.translate(sx, sy);
          ctx.rotate(sa - Math.PI / 2);
          // Winged laser drone silhouette
          ctx.fillStyle = '#090a14';
          ctx.fillRect(-10, -5, 20, 10);
          ctx.fillRect(-5, -8, 10, 16);
          ctx.fillStyle = '#0284c7';
          ctx.fillRect(-9, -3, 18, 6);
          ctx.fillStyle = '#38f0ff';
          ctx.fillRect(-7, -2, 14, 4);
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(-4, -5, 8, 10);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-2, -2, 4, 4);
          ctx.restore();
        }
        ctx.restore();
      }

      // Firewhirl: 4 orbiting flame wisps
      if (this.flags.firewhirl) {
        const fwR = this.radius + 32;
        const flicker = Math.floor(nowSec * 12) % 2;
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 123, 0, 0.36)';
        ctx.lineWidth = 2;
        ctx.setLineDash([3, 7]);
        ctx.beginPath();
        ctx.arc(0, 0, fwR, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        const tailPalette = ['#ffd43b', '#ff7b00', '#ff3864', '#dc2626', '#991b1b'];
        for (let i = 0; i < 4; i++) {
          const fa = this.orbitalAngle * 1.45 + (i / 4) * Math.PI * 2;
          // 5-segment blazing flame comet tail
          for (let k = 5; k >= 1; k--) {
            const ta = fa - k * 0.14;
            const tx = Math.round(Math.cos(ta) * fwR);
            const ty = Math.round(Math.sin(ta) * fwR);
            const sz = Math.max(4, 12 - k * 1.5);
            ctx.globalAlpha = 0.72 - k * 0.11;
            ctx.fillStyle = tailPalette[k - 1];
            ctx.fillRect(tx - Math.round(sz / 2), ty - Math.round(sz / 2), Math.round(sz), Math.round(sz));
          }

          ctx.globalAlpha = 1;
          const fx = Math.round(Math.cos(fa) * fwR);
          const fy = Math.round(Math.sin(fa) * fwR);
          ctx.fillStyle = '#090a14';
          ctx.fillRect(fx - 9, fy - 9, 18, 18);
          ctx.fillStyle = '#ff3864';
          ctx.fillRect(fx - 7, fy - 7, 14, 14);
          ctx.fillStyle = flicker ? '#ff7b00' : '#ffd43b';
          ctx.fillRect(fx - 5, fy - 5 - flicker, 10, 10);
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(fx - 2, fy - 2, 5, 5);
        }
        ctx.restore();
      }

      // Status effect pixel indicators
      const tick = Math.floor(nowSec * 9);
      if (this.burnTimer > 0) {
        for (let i = 0; i < 5; i++) {
          const fa = (i / 5) * Math.PI * 2 + nowSec * 2.4;
          const bx = Math.round(Math.cos(fa) * (this.radius * 0.65));
          const by = Math.round(Math.sin(fa) * (this.radius * 0.5) - 6 - ((tick + i * 3) % 8));
          ctx.fillStyle = '#dc2626';
          ctx.fillRect(bx - 3, by - 3, 6, 7);
          ctx.fillStyle = i % 2 === 0 ? '#ff7b00' : '#ffd43b';
          ctx.fillRect(bx - 2, by - 2, 4, 5);
          ctx.fillStyle = '#fffbeb';
          ctx.fillRect(bx - 1, by, 2, 2);
        }
      }
      if (this.poisonStacks > 0) {
        const count = Math.min(6, 1 + this.poisonStacks);
        for (let i = 0; i < count; i++) {
          const pa = (i / count) * Math.PI * 2 - nowSec * 2.2;
          const pr = this.radius * 0.72;
          const px = Math.round(Math.cos(pa) * pr);
          const py = Math.round(Math.sin(pa) * pr - ((tick + i * 2) % 8));
          ctx.fillStyle = '#16a34a';
          ctx.fillRect(px - 3, py - 3, 6, 6);
          ctx.fillStyle = i % 2 === 0 ? '#4ade80' : '#bef264';
          ctx.fillRect(px - 2, py - 2, 4, 4);
        }
      }
      if (this.acidTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius + 1, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const drip = (nowSec * 2.5 + i * 0.25) % 1;
          const dx = Math.round(-this.radius * 0.65 + i * (this.radius * 0.44));
          const dy = Math.round(this.radius * 0.55 + drip * 10);
          ctx.fillStyle = i % 2 === 0 ? '#84cc16' : '#bef264';
          ctx.fillRect(dx - 2, dy - 2, 4, 5);
        }
        ctx.restore();
      }
      if (this.oilTimer > 0) {
        for (let i = 0; i < 4; i++) {
          const oa = (i / 4) * Math.PI * 2 + this.angle * 0.3;
          const ox = Math.round(Math.cos(oa) * (this.radius - 1));
          const oy = Math.round(Math.sin(oa) * (this.radius - 1));
          ctx.fillStyle = '#05060d';
          ctx.fillRect(ox - 3, oy - 3, 6, 6);
          ctx.fillStyle = i % 2 === 0 ? '#c026d3' : '#06b6d4';
          ctx.fillRect(ox - 1, oy - 1, 3, 2);
        }
      }
      if (this.iceSlideTimer > 0) {
        ctx.fillStyle = '#e0f2fe';
        for (let i = 0; i < 3; i++) {
          const sx = Math.round(Math.sin(nowSec * 9 + i * 2.1) * (this.radius * 0.7));
          const sy = Math.round(this.radius * 0.75 + (i % 2) * 3);
          ctx.fillRect(sx - 3, sy - 1, 6, 2);
        }
      }
      if (this.blindTimer > 0) {
        // Swirling gray smoke puffs + orbiting golden dizzy stars above top
        for (let i = 0; i < 3; i++) {
          const ba = nowSec * 5 + (i / 3) * Math.PI * 2;
          const bx = Math.round(Math.cos(ba) * 12);
          const by = Math.round(-this.radius - 11 + Math.sin(ba) * 4);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(bx - 3, by - 2, 6, 5);
          ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#ffffff';
          ctx.fillRect(bx - 1, by - 1, 3, 3);
        }
      }
      if (this.frozenTimer > 0) {
        const ir = this.radius + 5;
        ctx.save();
        ctx.globalAlpha = 0.52;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-ir, -ir, ir * 2, ir * 2);
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-ir + 3, -ir + 3, ir, ir);
        ctx.globalAlpha = 0.96;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.strokeRect(-ir, -ir, ir * 2, ir * 2);
        // Diagonal white ice block shine
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-ir + 4, -ir + 4, 8, 3);
        ctx.fillRect(-ir + 4, -ir + 7, 3, 6);
        ctx.fillRect(ir - 10, ir - 7, 6, 3);
        ctx.restore();
      }

      ctx.restore();
    }

    drawOverlayLabel(ctx) {
      if (!this.isBoss || !this.alive || this.ringingOut) return;
      const lx = Math.round(this.x);
      const ly = Math.round(this.y - this.radius - 16);
      const label = this.name.toUpperCase();
      ctx.save();
      ctx.font = '700 9px "Press Start 2P", "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090a14';
      ctx.fillText(label, lx + 2, ly + 2);
      ctx.fillStyle = '#ff6b8b';
      ctx.fillText(label, lx, ly);
      ctx.restore();
    }
  }

  function createEnemyTop(archetype, round, x, y) {
    const scale = 1 + Math.max(0, round - 1) * 0.11;

    if (archetype === 'boss_titan') {
      return new BattleTop({
        isPlayer: false,
        isBoss: true,
        name: 'Colossus Titan',
        archetype,
        x, y,
        radius: 34,
        color: '#ff7b00',
        accent: '#ffd8a8',
        bladeCount: 6,
        bladeStyle: 'hex',
        maxRpm: Math.round(1650 * (1 + (round - 3) * 0.08)),
        mass: 2.0,
        attack: 1.35 * scale * 0.85,
        speed: 0.92,
        defense: 1.35,
        knockbackMult: 1.25,
        coinValue: 45
      });
    }

    if (archetype === 'boss_inferno') {
      return new BattleTop({
        isPlayer: false,
        isBoss: true,
        name: 'Inferno Hydra',
        archetype,
        x, y,
        radius: 32,
        color: '#ff3864',
        accent: '#ffb3c6',
        bladeCount: 5,
        bladeStyle: 'scythe',
        maxRpm: Math.round(2100 * (1 + Math.max(0, round - 6) * 0.08)),
        mass: 1.55,
        attack: 1.48 * scale * 0.82,
        speed: 1.22,
        defense: 1.15,
        knockbackMult: 1.3,
        coinValue: 65,
        flags: { blaze: 2 }
      });
    }

    if (archetype === 'boss_omega') {
      return new BattleTop({
        isPlayer: false,
        isBoss: true,
        name: 'Omega Chronos',
        archetype,
        x, y,
        radius: 36,
        color: '#c084fc',
        accent: '#f3e8ff',
        bladeCount: 8,
        bladeStyle: 'turbine',
        maxRpm: Math.round(2800 * (1 + Math.max(0, round - 10) * 0.1)),
        mass: 1.9,
        attack: 1.6 * scale * 0.85,
        speed: 1.25,
        defense: 1.3,
        knockbackMult: 1.35,
        coinValue: 100,
        flags: { staticCoil: 1, blaze: 1 }
      });
    }

    if (archetype === 'bulwark') {
      return new BattleTop({
        isPlayer: false,
        name: 'Bulwark',
        archetype,
        x, y,
        radius: 26,
        color: '#4dabf7',
        accent: '#d0ebff',
        bladeCount: 6,
        bladeStyle: 'hex',
        maxRpm: Math.round(980 * scale),
        mass: 1.42,
        attack: 0.92 * scale,
        speed: 0.82,
        defense: 1.32,
        coinValue: 14
      });
    }

    if (archetype === 'whirlwind') {
      return new BattleTop({
        isPlayer: false,
        name: 'Whirlwind',
        archetype,
        x, y,
        radius: 21,
        color: '#2dd4bf',
        accent: '#ccfbf1',
        bladeCount: 5,
        bladeStyle: 'turbine',
        maxRpm: Math.round(1220 * scale),
        mass: 0.86,
        attack: 0.95 * scale,
        speed: 1.26,
        defense: 0.92,
        decayMult: 0.78,
        coinValue: 13
      });
    }

    if (archetype === 'viper') {
      return new BattleTop({
        isPlayer: false,
        name: 'Viper',
        archetype,
        x, y,
        radius: 20,
        color: '#e879f9',
        accent: '#fae8ff',
        bladeCount: 3,
        bladeStyle: 'scythe',
        maxRpm: Math.round(860 * scale),
        mass: 0.92,
        attack: 1.26 * scale,
        speed: 1.32,
        defense: 0.82,
        critChance: 0.16,
        coinValue: 15
      });
    }

    if (archetype === 'mini') {
      return new BattleTop({
        isPlayer: false,
        name: 'Drone',
        archetype,
        x, y,
        radius: 16,
        color: '#fb7185',
        accent: '#ffe4e6',
        bladeCount: 3,
        bladeStyle: 'star',
        maxRpm: Math.round(580 * scale),
        mass: 0.65,
        attack: 0.78 * scale,
        speed: 1.3,
        defense: 0.78,
        coinValue: 7
      });
    }

    return new BattleTop({
      isPlayer: false,
      name: 'Striker',
      archetype: 'striker',
      x, y,
      radius: 22,
      color: '#ff5964',
      accent: '#ffd6da',
      bladeCount: 4,
      bladeStyle: 'scythe',
      maxRpm: Math.round(920 * scale),
      mass: 1.0,
      attack: 1.08 * scale,
      speed: 1.08,
      defense: 0.95,
      coinValue: 12
    });
  }

  window.Particle = Particle;
  window.Shockwave = Shockwave;
  window.ImpactFlash = ImpactFlash;
  window.FloatingText = FloatingText;
  window.Hazard = Hazard;
  window.BattleTop = BattleTop;
  window.createEnemyTop = createEnemyTop;
})();
