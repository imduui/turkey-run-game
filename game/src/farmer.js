// Gobble's Great Escape — the farmer, chasing from behind.
// One job: the pursuer's gap, its pressure on the player, and its art.
// The farmer never teleports: he gains on every stumble and falls behind
// on every clean stretch, so the player always knows where they stand.

import { GROUND_Y, TURKEY_X } from './config.js';

export class Farmer {
  constructor() {
    this.reset(110);
  }

  reset(gapM) {
    this.gapM = gapM;
    this.runPhase = 0;
    this.grumbling = 0;
  }

  // gapM: metres behind the turkey. Clean running pushes him back.
  update(dt, clean) {
    this.runPhase += dt * 11;
    if (clean) this.gapM += 1.4 * dt;
    if (this.grumbling > 0) this.grumbling -= dt;
  }

  gainGround(metres) {
    this.gapM = Math.max(0, this.gapM - metres);
    this.grumbling = 0.6;
  }

  fallBack(metres) {
    this.gapM += metres;
  }

  // Screen x of the farmer's feet. The gap is in metres, but the screen
  // compresses it: 2.2 px a metre, so he slides into view as he closes in
  // and is off the left edge while the turkey runs clean.
  screenX() {
    return TURKEY_X - 46 - this.gapM * 2.2;
  }

  draw(ctx) {
    const x = this.screenX();
    if (x < -140) return; // Far behind: out of sight, out of mind.
    const y = GROUND_Y;
    const bob = Math.sin(this.runPhase) * 3;
    const legSwing = Math.sin(this.runPhase) * 12;

    ctx.save();
    ctx.translate(x, y + bob);

    // Legs in muddy boots, mid-chase.
    ctx.strokeStyle = '#3a2a18';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8, -26);
    ctx.lineTo(-8 + legSwing, 0);
    ctx.moveTo(8, -26);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Overalls and shirt.
    ctx.fillStyle = '#2f5d8a';
    ctx.fillRect(-16, -66, 32, 42);
    ctx.fillStyle = '#c0392b';
    ctx.fillRect(-16, -92, 32, 28);
    ctx.fillStyle = '#2f5d8a';
    ctx.fillRect(-14, -92, 6, 30);
    ctx.fillRect(8, -92, 6, 30);

    // Arms pumping, one reaching for the turkey.
    ctx.strokeStyle = '#c0392b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-14, -86);
    ctx.lineTo(-30, -62 + Math.sin(this.runPhase) * 6);
    ctx.moveTo(14, -86);
    ctx.lineTo(34, -70 - Math.sin(this.runPhase) * 6);
    ctx.stroke();

    // Head with a straw hat and a very determined moustache.
    ctx.fillStyle = '#e8b98a';
    ctx.beginPath();
    ctx.arc(0, -104, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8c33d';
    ctx.beginPath();
    ctx.ellipse(0, -112, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-13, -126, 26, 14);
    ctx.fillStyle = '#5d3717';
    ctx.fillRect(-10, -98, 20, 5);
    // Eyes fixed on the turkey.
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(5, -106, 2, 0, Math.PI * 2);
    ctx.arc(11, -106, 2, 0, Math.PI * 2);
    ctx.fill();
    // Speech: a grumble when he gains, a shout when he is close.
    if (this.grumbling > 0 || this.gapM < 45) {
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#2b1a0e';
      ctx.lineWidth = 2;
      const text = this.gapM < 45 ? 'COME BACK HERE!' : 'Grr…';
      ctx.font = 'bold 15px Georgia, serif';
      const w = ctx.measureText(text).width + 16;
      ctx.beginPath();
      ctx.roundRect(x + 18, -168, w, 26, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#2b1a0e';
      ctx.fillText(text, x + 26, -150);
    }

    ctx.restore();
  }
}
