// Gobble's Great Escape — the game itself: states, loop, HUD, collisions.
// One job: own the run. Title, playing, caught, escaped; score, distance,
// hearts and the farmer's gap; and the staged screenshots (?shot=).

import {
  CORN_SCORE,
  ESCAPE_M,
  FARMER_FALLBACK_M_PER_S,
  FARMER_GAIN_ON_HIT_M,
  FARMER_MAX_GAP_M,
  FARMER_START_GAP_M,
  FEATHER_SCORE,
  GROUND_Y,
  INVINCIBLE_S,
  MAX_HEARTS,
  MAX_SPEED,
  PALETTE,
  PX_PER_M,
  SPEED_RAMP,
  START_SPEED,
  TURKEY_X,
  VIEW_H,
  VIEW_W,
  stageFor,
} from './config.js';
import { makeRng } from './random.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { ObstacleField } from './obstacles.js';
import { drawWorld } from './world.js';

function bestDistance() {
  try {
    return Number(window.localStorage.getItem('gobble-best-m') || 0);
  } catch {
    return 0;
  }
}

function saveBestDistance(m) {
  try {
    if (m > bestDistance()) window.localStorage.setItem('gobble-best-m', String(Math.floor(m)));
  } catch {
    // Storage may be off; the run still counts.
  }
}

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.rng = makeRng((Date.now() % 2147483647) || 7);
    this.sound = createSound();
    this.input = createInput(canvas, () => this.sound.unlock());
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.field = new ObstacleField(this.rng);
    this.state = 'title';
    this.time = 0;
    this.speed = START_SPEED;
    this.scrollPx = 0;
    this.distanceM = 0;
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.hearts = MAX_HEARTS;
    this.cleanTimer = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.stage = stageFor(0);
    this.shake = 0;
    this.endStats = null;
    this.last = performance.now();
    this.frameCount = 0;
  }

  resetRun(seed) {
    this.rng = makeRng(seed ?? ((Date.now() % 2147483647) || 7));
    this.field = new ObstacleField(this.rng);
    this.turkey.reset();
    this.farmer.reset(FARMER_START_GAP_M);
    this.state = 'playing';
    this.speed = START_SPEED;
    this.scrollPx = 0;
    this.distanceM = 0;
    this.score = 0;
    this.corn = 0;
    this.feathers = 0;
    this.hearts = MAX_HEARTS;
    this.cleanTimer = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.stage = stageFor(0);
    this.shake = 0;
    this.endStats = null;
    this.showBanner(this.stage);
  }

  showBanner(stage) {
    this.banner = stage;
    this.bannerTimer = 2.2;
  }

  start() {
    const loop = (now) => {
      const dt = Math.min(0.05, (now - this.last) / 1000);
      this.last = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  update(dt) {
    this.time += dt;
    this.frameCount++;
    if (this.input.consumeMute()) {
      this.sound.setMuted(!this.sound.muted);
    }

    if (this.state === 'title') {
      if (this.input.consumeJump() || this.input.consumeConfirm()) {
        this.sound.click();
        this.resetRun();
      }
      return;
    }

    if (this.state === 'caught' || this.state === 'escaped') {
      if (this.input.consumeJump() || this.input.consumeConfirm()) {
        this.sound.click();
        this.resetRun();
      }
      return;
    }

    // --- playing ---
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.shake > 0) this.shake -= dt;

    this.speed = Math.min(MAX_SPEED, this.speed + SPEED_RAMP * dt);
    this.scrollPx += this.speed * dt;
    this.distanceM = this.scrollPx / PX_PER_M;
    this.score = Math.floor(this.distanceM) + this.corn * CORN_SCORE + this.featherScore();

    const stage = stageFor(this.distanceM);
    if (stage !== this.stage) {
      this.stage = stage;
      this.showBanner(stage);
      this.sound.gobble();
    }

    if (this.input.consumeJump()) {
      if (this.turkey.tryJump()) this.sound.jump();
    }
    this.turkey.update(dt, this.input.slideHeld, this.speed);
    this.field.update(dt, this.speed, this.stage, this.distanceM);

    // Pickups.
    for (const kind of this.field.collectTest(this.turkey.hitbox())) {
      if (kind === 'corn') {
        this.corn++;
        this.farmer.fallBack(2);
        this.sound.corn();
      } else {
        this.feathers = (this.feathers || 0) + 1;
        this.farmer.fallBack(6);
        this.sound.feather();
      }
    }

    // Hazards.
    const hit = this.turkey.invincibleTimer <= 0 ? this.field.hitTest(this.turkey.hitbox()) : null;
    if (hit) {
      this.hearts -= 1;
      this.turkey.invincibleTimer = INVINCIBLE_S;
      this.farmer.gainGround(FARMER_GAIN_ON_HIT_M);
      this.cleanTimer = 0;
      this.shake = 0.35;
      this.sound.hit();
      if (this.hearts <= 0) return this.endRun('caught');
    } else {
      this.cleanTimer += dt;
      if (this.cleanTimer > 5) this.farmer.update(dt, true);
      else this.farmer.update(dt, false);
    }
    this.farmer.gapM = Math.min(this.farmer.gapM, FARMER_MAX_GAP_M);

    if (this.farmer.gapM <= 0) return this.endRun('caught');
    if (this.distanceM >= ESCAPE_M) return this.endRun('escaped');
  }

  featherScore() {
    return (this.feathers || 0) * FEATHER_SCORE;
  }

  endRun(how) {
    this.state = how;
    this.endStats = {
      score: this.score,
      distanceM: Math.floor(this.distanceM),
      corn: this.corn,
      bestM: Math.max(bestDistance(), Math.floor(this.distanceM)),
    };
    saveBestDistance(this.distanceM);
    if (how === 'caught') this.sound.caught();
    else this.sound.escaped();
  }

  // --- staged scenes for screenshots: real renders of the game's own code ---
  applyShot(name, seed) {
    const s = seed || 7;
    if (name === 'title') {
      this.state = 'title';
      return;
    }
    if (name === 'play') {
      this.resetRun(s);
      this.distanceM = 380;
      this.scrollPx = this.distanceM * PX_PER_M;
      this.score = 380 + 4 * CORN_SCORE;
      this.corn = 4;
      this.stage = stageFor(this.distanceM);
      this.showBanner(this.stage);
      this.farmer.gapM = 42;
      // A lively mid-run moment: a fence ahead, a knife mid-fall, corn above.
      this.field.obstacles = [
        { kind: 'fence', x: 640, y: GROUND_Y - 80, w: 26, h: 80 },
        { kind: 'pumpkin', x: 880, y: GROUND_Y - 54, w: 58, h: 54, roll: 0.6 },
        { kind: 'knife', x: 1060, y: 300, vy: 0, state: 'falling', w: 22, h: 76 },
      ];
      this.field.pickups = [
        { kind: 'corn', x: 520, y: GROUND_Y - 190, bob: 0 },
        { kind: 'corn', x: 572, y: GROUND_Y - 210, bob: 1 },
        { kind: 'corn', x: 624, y: GROUND_Y - 190, bob: 2 },
      ];
      this.turkey.y = GROUND_Y - 120;
      this.turkey.grounded = false;
      this.turkey.vy = -220;
      return;
    }
    if (name === 'caught') {
      this.resetRun(s);
      this.state = 'caught';
      this.distanceM = 512;
      this.score = 512 + 7 * CORN_SCORE;
      this.corn = 7;
      this.hearts = 0;
      this.farmer.gapM = 2;
      this.stage = stageFor(this.distanceM);
      this.endStats = { score: this.score, distanceM: 512, corn: 7, bestM: 512 };
      return;
    }
    if (name === 'escaped') {
      this.resetRun(s);
      this.state = 'escaped';
      this.distanceM = ESCAPE_M;
      this.score = ESCAPE_M + 9 * CORN_SCORE;
      this.corn = 9;
      this.stage = stageFor(ESCAPE_M);
      this.endStats = { score: this.score, distanceM: ESCAPE_M, corn: 9, bestM: ESCAPE_M };
      return;
    }
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * 10 * this.shake, (Math.random() - 0.5) * 8 * this.shake);
    }
    drawWorld(ctx, this.stage, this.scrollPx, this.time);
    this.field.draw(ctx, this.time);
    this.farmer.draw(ctx);
    this.turkey.draw(ctx);
    ctx.restore();

    if (this.state === 'title') this.drawTitle(ctx);
    else if (this.state === 'playing') this.drawHud(ctx);
    else this.drawEnd(ctx);
  }

  drawHud(ctx) {
    ctx.save();
    // Score and corn, top left.
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    ctx.beginPath();
    ctx.roundRect(16, 14, 250, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText(`SCORE ${this.score}`, 30, 42);
    ctx.font = '18px Georgia, serif';
    ctx.fillText(`🌽 ${this.corn} corn`, 30, 66);

    // Hearts, top right.
    for (let i = 0; i < MAX_HEARTS; i++) {
      const hx = VIEW_W - 40 - i * 44;
      ctx.fillStyle = i < this.hearts ? '#c0392b' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx - 8, 34, 11, 0, Math.PI * 2);
      ctx.arc(hx + 8, 34, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 18, 38);
      ctx.lineTo(hx, 58);
      ctx.lineTo(hx + 18, 38);
      ctx.closePath();
      ctx.fill();
    }

    // Distance bar: turkey vs farmer, top centre.
    const barW = 420;
    const barX = (VIEW_W - barW) / 2;
    const barY = 22;
    ctx.fillStyle = 'rgba(43, 26, 14, 0.55)';
    ctx.beginPath();
    ctx.roundRect(barX - 10, barY - 8, barW + 20, 40, 12);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('TO FREEDOM', barX, barY + 30);
    const frac = Math.min(1, this.distanceM / ESCAPE_M);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(barX + 110, barY + 8, barW - 150, 8);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(barX + 110, barY + 8, (barW - 150) * frac, 8);
    // Farmer marker trails the turkey marker.
    const farmerFrac = Math.max(0, frac - this.farmer.gapM / ESCAPE_M);
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(barX + 110 + (barW - 150) * farmerFrac, barY + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(barX + 110 + (barW - 150) * frac, barY + 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(`${Math.floor(this.distanceM)}m / ${ESCAPE_M}m`, barX + barW - 130, barY + 30);

    // Stage banner on transitions.
    if (this.banner && this.bannerTimer > 0) {
      ctx.globalAlpha = Math.min(1, this.bannerTimer);
      ctx.fillStyle = 'rgba(43, 26, 14, 0.6)';
      ctx.fillRect(0, 250, VIEW_W, 92);
      ctx.fillStyle = PALETTE.gold;
      ctx.font = 'bold 44px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.banner.name, VIEW_W / 2, 296);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '20px Georgia, serif';
      ctx.fillText(this.banner.sub, VIEW_W / 2, 328);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  drawTitle(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(43, 26, 14, 0.32)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 72px Georgia, serif';
    ctx.fillText("GOBBLE'S", VIEW_W / 2, 190);
    ctx.fillText('GREAT ESCAPE', VIEW_W / 2, 268);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '26px Georgia, serif';
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', VIEW_W / 2, 318);
    ctx.fillText('Run 900 metres from the farmyard to the woods —', VIEW_W / 2, 352);
    ctx.fillText('jump the fences, dodge the carving knives, outrun the oven.', VIEW_W / 2, 384);

    const pulse = 0.75 + Math.sin(this.time * 3) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW_W / 2, 470);
    ctx.globalAlpha = 1;
    ctx.font = '19px Georgia, serif';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText('SPACE / ↑ / CLICK — jump      ↓ / S — slide      M — mute', VIEW_W / 2, 520);
    ctx.fillText('Corn pushes the farmer back. Three stumbles and he catches you.', VIEW_W / 2, 550);
    const best = bestDistance();
    if (best > 0) ctx.fillText(`Best escape so far: ${best}m`, VIEW_W / 2, 590);
    ctx.textAlign = 'left';
    ctx.restore();
  }

  drawEnd(ctx) {
    const caught = this.state === 'caught';
    ctx.save();
    ctx.fillStyle = caught ? 'rgba(60, 10, 5, 0.55)' : 'rgba(20, 50, 20, 0.55)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    ctx.textAlign = 'center';
    ctx.fillStyle = caught ? '#ff8a7a' : PALETTE.gold;
    ctx.font = 'bold 64px Georgia, serif';
    ctx.fillText(caught ? 'CAUGHT!' : 'ESCAPED!', VIEW_W / 2, 220);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = '26px Georgia, serif';
    ctx.fillText(
      caught
        ? 'The farmer has you. Thanksgiving dinner is served…'
        : 'You made it to the woods! Gobble lives to gobble another day.',
      VIEW_W / 2,
      272,
    );
    const s = this.endStats || { score: 0, distanceM: 0, corn: 0, bestM: 0 };
    ctx.font = '24px Georgia, serif';
    ctx.fillText(`Score ${s.score}   •   Distance ${s.distanceM}m   •   Corn ${s.corn}`, VIEW_W / 2, 330);
    ctx.fillText(`Best escape: ${s.bestM}m`, VIEW_W / 2, 366);
    const pulse = 0.75 + Math.sin(this.time * 3) * 0.25;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW_W / 2, 450);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
    ctx.restore();
  }
}
