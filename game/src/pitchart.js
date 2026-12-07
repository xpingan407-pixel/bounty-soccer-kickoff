import { FIELD, PALETTE } from './config.js';

export function drawPitch(ctx) {
  const W = 1200;
  const H = 760;
  const m = FIELD.margin;
  const left = m;
  const right = W - m;
  const top = m;
  const bottom = H - m;
  const pitchW = right - left;
  const pitchH = bottom - top;

  ctx.fillStyle = PALETTE.background;
  ctx.fillRect(0, 0, W, H);

  // Alternating, evenly cut grass bands.
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? PALETTE.grassB : PALETTE.grassA;
    ctx.fillRect(left + pitchW * i / 12, top, pitchW / 12 + 1, pitchH);
  }

  // Subtle crowd texture in the margin beyond the end lines.
  ctx.fillStyle = 'rgba(230, 238, 224, 0.32)';
  for (let row = 0; row < 2; row++) {
    for (let x = left + 8; x < right - 4; x += 17) {
      const jitter = ((Math.floor(x) * 13 + row * 7) % 5) - 2;
      ctx.beginPath();
      ctx.arc(x + (row ? 7 : 0), top * (row + 0.28) + jitter, 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + (row ? 7 : 0), H - top * (row + 0.28) + jitter, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, pitchW, pitchH);
  ctx.beginPath();
  ctx.moveTo(W / 2, top);
  ctx.lineTo(W / 2, bottom);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.line;
  ctx.beginPath();
  ctx.arc(W / 2, H / 2, 4, 0, Math.PI * 2);
  ctx.fill();

  const boxW = 190;
  const boxH = 330;
  const boxY = H / 2 - boxH / 2;
  const spotOffset = 118;
  ctx.strokeRect(left, boxY, boxW, boxH);
  ctx.strokeRect(right - boxW, boxY, boxW, boxH);
  for (const x of [left + spotOffset, right - spotOffset]) {
    ctx.beginPath();
    ctx.arc(x, H / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Goals project outward from the two end lines, centred on the pitch.
  const goalY = H / 2 - FIELD.goalH / 2;
  for (const x of [left - FIELD.goalDepth, right]) {
    ctx.fillStyle = 'rgba(235, 245, 238, 0.10)';
    ctx.fillRect(x, goalY, FIELD.goalDepth, FIELD.goalH);
    ctx.strokeStyle = 'rgba(245, 249, 245, 0.62)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, goalY, FIELD.goalDepth, FIELD.goalH);
    ctx.beginPath();
    const cols = Math.max(2, Math.floor(FIELD.goalDepth / 10));
    const rows = Math.max(2, Math.floor(FIELD.goalH / 10));
    for (let i = 1; i < cols; i++) {
      const gx = x + FIELD.goalDepth * i / cols;
      ctx.moveTo(gx, goalY);
      ctx.lineTo(gx, goalY + FIELD.goalH);
    }
    for (let i = 1; i < rows; i++) {
      const gy = goalY + FIELD.goalH * i / rows;
      ctx.moveTo(x, gy);
      ctx.lineTo(x + FIELD.goalDepth, gy);
    }
    ctx.stroke();
  }
}