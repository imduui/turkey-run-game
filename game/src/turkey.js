// Gobble's Great Escape — Gobble the turkey, the player.
// One job: the turkey's physics (run, jump, slide) and its hand-drawn art.

import { GRAVITY, GROUND_Y, JUMP_VELOCITY, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.grounded = true;
    this.sliding = false;
    this.slideTimer = 0;
    this.invincibleTimer = 0;
    this.runPhase = 0;
    this.wingFlap = 0;
  }

  get width() {
    return 64;
  }

  get height() {
    return this.sliding ? 44 : 72;
  }

  // The hitbox is a little smaller than the drawing, so near-misses feel fair.
  hitbox() {
    return {
      x: this.x - 22,
      y: this.y - this.height + 6,
      w: 46,
      h: this.height - 10,
    };
  }

  tryJump() {
    if (!this.grounded) return false;
    this.vy = JUMP_VELOCITY;
    this.grounded = false;
    this.sliding = false;
    this.wingFlap = 0.35;
    return true;
  }

  update(dt, slideHeld, speed) {
    this.runPhase += dt * (speed / 28);
    if (this.wingFlap > 0) this.wingFlap -= dt;
    if (this.invincibleTimer > 0) this.invincibleTimer -= dt;

    if (this.grounded) {
      if (slideHeld && this.slideTimer <= 0) {
        this.sliding = true;
        this.slideTimer = 0.55;
      }
    }
    if (this.slideTimer > 0) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) this.sliding = false;
    }

    if (!this.grounded) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.grounded = true;
      }
    }
  }

  draw(ctx) {
    if (this.invincibleTimer > 0 && Math.floor(this.invincibleTimer * 14) % 2 === 0) return;
    const x = this.x;
    const y = this.y;
    const bob = this.grounded ? Math.sin(this.runPhase) * 3 : 0;
    const slide = this.sliding;

    ctx.save();
    ctx.translate(x, y + bob);

    // Tail fan: five brown feathers fanning behind.
    ctx.fillStyle = '#6b4423';
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.rotate((-0.5 + i * 0.25) * (slide ? 0.4 : 1));
      ctx.beginPath();
      ctx.ellipse(-30, -34, 7, 24, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#8a5a2b';
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.rotate(i * 0.3);
      ctx.beginPath();
      ctx.ellipse(-28, -36, 5, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Legs: two scrambling sticks.
    ctx.strokeStyle = '#e8a33d';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = this.grounded ? Math.sin(this.runPhase) * 10 : 6;
    ctx.beginPath();
    ctx.moveTo(-6, -14);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -14);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Body: a plump brown oval, lower when sliding.
    ctx.fillStyle = '#7a4a21';
    ctx.beginPath();
    ctx.ellipse(0, slide ? -22 : -36, 34, slide ? 20 : 28, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    const flap = this.wingFlap > 0 ? -14 : Math.sin(this.runPhase * 2) * 4;
    ctx.fillStyle = '#5d3717';
    ctx.beginPath();
    ctx.ellipse(-4, -34 + flap, 18, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Neck and head.
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.ellipse(24, -58, 9, 18, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.arc(30, -74, 12, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(40, -76);
    ctx.lineTo(52, -72);
    ctx.lineTo(40, -68);
    ctx.closePath();
    ctx.fill();
    // Wattle: the red dangle that says "turkey".
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(38, -64, 4, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye, always looking ahead, slightly panicked.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(33, -78, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(34.5, -78, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
