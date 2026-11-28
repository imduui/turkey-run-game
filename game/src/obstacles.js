// Gobble's Great Escape — obstacles and pickups on the road.
// One job: spawn, move, draw and collide everything the turkey must dodge
// or collect. Every hazard is drawn, never an image file.

import { GROUND_Y } from './config.js';

// Hazard shapes: width/height in px, and the clearance the jump must beat.
const HAZARDS = {
  fence: { w: 26, h: 80, label: 'fence' },
  pumpkin: { w: 58, h: 54, label: 'pumpkin' },
  bale: { w: 96, h: 88, label: 'hay bale' },
  oven: { w: 84, h: 112, label: 'oven' },
  knife: { w: 22, h: 76, label: 'carving knife' },
};

export class ObstacleField {
  constructor(rng) {
    this.rng = rng;
    this.obstacles = [];
    this.pickups = [];
    this.spawnIn = 500;
    this.steam = [];
  }

  reset() {
    this.obstacles = [];
    this.pickups = [];
    this.spawnIn = 500;
    this.steam = [];
  }

  update(dt, speed, stage, distanceM) {
    // Spawn a hazard (or a corn arc) off the right edge.
    this.spawnIn -= speed * dt;
    if (this.spawnIn <= 0) {
      const [minGap, maxGap] = stage.spawnGap;
      this.spawnIn = this.rng.range(minGap, maxGap);
      if (this.rng.chance(stage.cornChance)) this.spawnCornArc();
      else this.spawnHazard(stage, distanceM);
    }

    for (const o of this.obstacles) {
      o.x -= speed * dt;
      if (o.kind === 'pumpkin') o.roll += dt * 9;
      if (o.kind === 'knife') {
        if (o.state === 'falling') {
          o.vy += 2600 * dt;
          o.y += o.vy * dt;
          if (o.y >= GROUND_Y - HAZARDS.knife.h) {
            o.y = GROUND_Y - HAZARDS.knife.h;
            o.state = 'stuck';
            o.stuckTimer = 1.3;
          }
        } else if (o.state === 'stuck') {
          o.stuckTimer -= dt;
          if (o.stuckTimer <= 0) o.gone = true;
        }
      }
      if (o.kind === 'oven') {
        o.steamTimer -= dt;
        if (o.steamTimer <= 0) {
          o.steamTimer = this.rng.range(0.5, 1.1);
          this.steam.push({ x: o.x + this.rng.range(6, o.w - 6), y: GROUND_Y - o.h, life: 0.7 });
        }
      }
    }
    this.obstacles = this.obstacles.filter((o) => o.x > -160 && !o.gone);

    for (const p of this.pickups) p.x -= speed * dt;
    this.pickups = this.pickups.filter((p) => p.x > -60 && !p.taken);

    for (const s of this.steam) {
      s.y -= 90 * dt;
      s.life -= dt;
    }
    this.steam = this.steam.filter((s) => s.life > 0);
  }

  spawnHazard(stage, distanceM) {
    const kind = this.rng.pick(stage.hazards);
    const def = HAZARDS[kind];
    const x = 1280 + 60;
    if (kind === 'knife') {
      // A knife drops from the sky onto a marked spot: the shadow warns first.
      const targetX = x + this.rng.range(0, 120);
      this.obstacles.push({ kind, x: targetX, y: -90, vy: 0, state: 'falling', w: def.w, h: def.h });
      return;
    }
    this.obstacles.push({ kind, x, y: GROUND_Y - def.h, w: def.w, h: def.h, roll: 0, steamTimer: 0.4 });
  }

  spawnCornArc() {
    const baseX = 1280 + 60;
    const high = this.rng.chance(0.5);
    const y = high ? GROUND_Y - 190 : GROUND_Y - 110;
    for (let i = 0; i < 3; i++) {
      const golden = this.rng.chance(0.08);
      this.pickups.push({
        kind: golden ? 'feather' : 'corn',
        x: baseX + i * 52,
        y: y - Math.sin((i / 2) * Math.PI) * 26,
        bob: this.rng.range(0, Math.PI * 2),
      });
    }
  }

  // AABB test against the turkey's hitbox; returns the obstacle hit, if any.
  hitTest(box) {
    for (const o of this.obstacles) {
      const ob = this.obstacleBox(o);
      if (!ob) continue;
      if (box.x < ob.x + ob.w && box.x + box.w > ob.x && box.y < ob.y + ob.h && box.y + box.h > ob.y) {
        return o;
      }
    }
    return null;
  }

  obstacleBox(o) {
    if (o.kind === 'knife' && o.state === 'falling') {
      // While falling, only the shadow zone counts once it is near the ground.
      if (o.y < GROUND_Y - 260) return null;
    }
    const shrink = o.kind === 'pumpkin' ? 8 : 5;
    return { x: o.x + shrink, y: o.y + 4, w: o.w - shrink * 2, h: o.h - 4 };
  }

  collectTest(box) {
    const got = [];
    for (const p of this.pickups) {
      if (p.taken) continue;
      const dx = p.x - (box.x + box.w / 2);
      const dy = p.y - (box.y + box.h / 2);
      if (dx * dx + dy * dy < 42 * 42) {
        p.taken = true;
        got.push(p.kind);
      }
    }
    return got;
  }

  draw(ctx, time) {
    for (const p of this.pickups) this.drawPickup(ctx, p, time);
    for (const o of this.obstacles) this.drawHazard(ctx, o);
    for (const s of this.steam) {
      ctx.globalAlpha = Math.max(0, s.life);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, 14 * (1.4 - s.life), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  drawPickup(ctx, p, time) {
    const bob = Math.sin(time * 3 + p.bob) * 4;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(0.5);
      ctx.fillStyle = '#ffc93c';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d99400';
      ctx.lineWidth = 1.5;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 5, -14);
        ctx.lineTo(i * 5, 14);
        ctx.stroke();
      }
      ctx.fillStyle = '#7d9b3a';
      ctx.beginPath();
      ctx.ellipse(0, 18, 10, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // A golden feather: rare, worth 50.
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(Math.sin(time * 2 + p.bob) * 0.3);
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 18, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b8860b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.restore();
    }
  }

  drawHazard(ctx, o) {
    const { kind, x, y, w, h } = o;
    if (kind === 'fence') {
      ctx.fillStyle = '#7a4a21';
      ctx.fillRect(x, y + 8, 5, h - 8);
      ctx.fillRect(x + w - 5, y + 8, 5, h - 8);
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(x - 4, y + 14, w + 8, 9);
      ctx.fillRect(x - 4, y + 44, w + 8, 9);
    } else if (kind === 'pumpkin') {
      ctx.save();
      ctx.translate(x + w / 2, y + h / 2);
      ctx.rotate(o.roll || 0);
      ctx.fillStyle = '#e07820';
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c10';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(0, 0, w / 4, h / 2 - 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#5d8a2a';
      ctx.fillRect(-3, -h / 2 - 8, 6, 10);
      ctx.restore();
    } else if (kind === 'bale') {
      ctx.fillStyle = '#d9a441';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b07f2a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 10, h / 2 - 10, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h / 2, w / 4, h / 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 'oven') {
      ctx.fillStyle = '#3a3a3a';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#9c4a2f';
      ctx.fillRect(x + 8, y + 10, w - 16, h - 20);
      ctx.fillStyle = '#ff9a3c';
      ctx.fillRect(x + 16, y + 26, w - 32, 34);
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + 30);
      ctx.lineTo(x + w / 2 - 10, y + 56);
      ctx.lineTo(x + w / 2 + 10, y + 56);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ddd';
      ctx.fillRect(x + 12, y + 72, w - 24, 6);
    } else if (kind === 'knife') {
      if (o.state === 'falling') {
        // The shadow on the ground is the warning.
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(x + w / 2, GROUND_Y + 4, 26, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#d7dde3';
        ctx.beginPath();
        ctx.moveTo(x, y + 20);
        ctx.lineTo(x + w, y + 20);
        ctx.lineTo(x + w / 2 + 3, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5d3717';
        ctx.fillRect(x + 2, y, w - 4, 20);
      } else {
        ctx.fillStyle = '#d7dde3';
        ctx.beginPath();
        ctx.moveTo(x, y + 22);
        ctx.lineTo(x + w, y + 22);
        ctx.lineTo(x + w / 2 + 3, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5d3717';
        ctx.fillRect(x + 2, y, w - 4, 22);
      }
    }
  }
}
