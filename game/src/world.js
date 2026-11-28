// Gobble's Great Escape — the world behind the run.
// One job: paint the sky, the sun, the parallax hills, fences and barns for
// each stage, and the kitchen interior when the run reaches it.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

function skyGradient(ctx, colors) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, colors[0]);
  g.addColorStop(0.55, colors[1]);
  g.addColorStop(1, colors[2]);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
}

function drawSun(ctx, x, y) {
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x, y, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 214, 0.35)';
  ctx.beginPath();
  ctx.arc(x, y, 62, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale) {
  ctx.fillStyle = 'rgba(255, 243, 214, 0.85)';
  ctx.beginPath();
  ctx.ellipse(x, y, 46 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 30 * scale, y + 4, 34 * scale, 14 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 32 * scale, y + 5, 30 * scale, 12 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, scroll, color, baseY, amp) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= VIEW_W; x += 16) {
    const wx = x + scroll;
    const y = baseY - Math.abs(Math.sin(wx * 0.0035)) * amp - Math.sin(wx * 0.0013) * amp * 0.4;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = '#a33327';
  ctx.fillRect(x, y, 150, 100);
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 75, y - 52);
  ctx.lineTo(x + 162, y);
  ctx.closePath();
  ctx.fillStyle = '#7e241b';
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x + 75, y + 26, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 75, y + 10);
  ctx.lineTo(x + 75, y + 42);
  ctx.moveTo(x + 59, y + 26);
  ctx.lineTo(x + 91, y + 26);
  ctx.stroke();
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(x + 58, y + 52, 34, 48);
}

function drawTree(ctx, x, y, scale) {
  ctx.fillStyle = '#5d3717';
  ctx.fillRect(x - 5 * scale, y - 44 * scale, 10 * scale, 44 * scale);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.arc(x, y - 58 * scale, 30 * scale, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e07820';
  ctx.beginPath();
  ctx.arc(x - 18 * scale, y - 44 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.arc(x + 18 * scale, y - 46 * scale, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawCornRow(ctx, x, y) {
  ctx.strokeStyle = '#5d8a2a';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    const px = x + i * 14;
    ctx.beginPath();
    ctx.moveTo(px, y);
    ctx.quadraticCurveTo(px + 6, y - 40, px - 4, y - 66);
    ctx.stroke();
  }
  ctx.fillStyle = '#ffc93c';
  ctx.beginPath();
  ctx.ellipse(x + 8, y - 52, 6, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitchenWall(ctx) {
  ctx.fillStyle = '#9c4a2f';
  ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
  ctx.fillStyle = '#7e3a24';
  for (let row = 0; row < 8; row++) {
    for (let col = -1; col < 14; col++) {
      ctx.fillRect(col * 100 + (row % 2) * 50, row * 62, 96, 4);
    }
  }
  // A window with the woods outside: the way out.
  ctx.fillStyle = '#2b1a0e';
  ctx.fillRect(950, 90, 220, 180);
  ctx.fillStyle = '#7d9b3a';
  ctx.fillRect(962, 102, 196, 156);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.arc(1000, 210, 34, 0, Math.PI * 2);
  ctx.arc(1120, 220, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('THE WOODS →', 966, 140);
  // A hanging string of garlic and a pie on the sill.
  ctx.fillStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(180, 120, 12, 0, Math.PI * 2);
  ctx.arc(180, 150, 12, 0, Math.PI * 2);
  ctx.arc(180, 180, 12, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWorld(ctx, stage, scrollPx, time) {
  const stageIndex = stage.fromM === 0 ? 0 : stage.fromM === 300 ? 1 : 2;
  skyGradient(ctx, stage.sky);
  drawSun(ctx, 1060, 96);
  drawCloud(ctx, ((200 - scrollPx * 0.08) % 1500 + 1500) % 1500 - 100, 90, 1);
  drawCloud(ctx, ((700 - scrollPx * 0.12) % 1600 + 1600) % 1600 - 120, 150, 0.7);
  drawCloud(ctx, ((1100 - scrollPx * 0.05) % 1400 + 1400) % 1400 - 80, 60, 1.2);

  if (stageIndex === 2) {
    drawKitchenWall(ctx);
  } else {
    drawHills(ctx, scrollPx * 0.25, 'rgba(125, 155, 58, 0.55)', 470, 46);
    drawHills(ctx, scrollPx * 0.5, 'rgba(90, 120, 40, 0.6)', 510, 40);
    // Barn, trees and corn stalks drift past at world speed.
    const barnX = 900 - ((scrollPx * 0.6) % 1600);
    if (barnX > -200 && barnX < VIEW_W + 100 && stageIndex === 0) drawBarn(ctx, barnX, 420);
    for (let i = 0; i < 4; i++) {
      const tx = ((i * 430 + 180 - scrollPx * 0.7) % 1500 + 1500) % 1500 - 100;
      drawTree(ctx, tx, 540, 1 + (i % 2) * 0.25);
    }
    if (stageIndex === 1) {
      for (let i = 0; i < 6; i++) {
        const cx = ((i * 260 + 60 - scrollPx) % 1400 + 1400) % 1400 - 60;
        drawCornRow(ctx, cx, 560);
      }
    }
  }

  // Ground: a dirt road with grass tufts.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
  ctx.fillStyle = '#a9713a';
  ctx.fillRect(0, GROUND_Y, VIEW_W, 10);
  ctx.fillStyle = '#7d9b3a';
  for (let i = 0; i < 26; i++) {
    const gx = ((i * 173 - scrollPx * 1.0) % 1400 + 1400) % 1400 - 60;
    ctx.beginPath();
    ctx.moveTo(gx, GROUND_Y + 2);
    ctx.lineTo(gx + 5, GROUND_Y - 10);
    ctx.lineTo(gx + 10, GROUND_Y + 2);
    ctx.fill();
  }
  // Scattered autumn leaves.
  ctx.fillStyle = '#c96a1e';
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 211 + 40 - scrollPx * 1.15) % 1350 + 1350) % 1350 - 40;
    const ly = GROUND_Y + 22 + (i % 4) * 22;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(time + i) * 0.4);
    ctx.fillRect(-5, -2, 10, 4);
    ctx.restore();
  }
}
