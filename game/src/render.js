import { FIELD, BALL, TEAMS, PALETTE } from './config.js';
import { drawPitch } from './pitchart.js';
import { drawScoreboard, drawBanner } from './hudart.js';

function drawPlayer(ctx, p) {
  const team = TEAMS[p.team], colour = p.role === 'gk' ? team.keeper : team.kit;
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(p.x + 3, p.y + 6, p.r * 1.05, p.r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = team.trim;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(p.x + Math.cos(p.face) * p.r * 0.55, p.y + Math.sin(p.face) * p.r * 0.55, p.r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = team.trim;
  ctx.fill();
  ctx.font = '700 12px system-ui';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#10151a';
  ctx.fillText(String(team.nums[p.num - 1] ?? p.num), p.x, p.y - p.r - 5);
  ctx.restore();
}

function drawBall(ctx, ball) {
  ctx.save();
  ctx.fillStyle = PALETTE.shadow;
  ctx.beginPath();
  ctx.ellipse(ball.x + 4, ball.y + 8, ball.r * 1.1, ball.r * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fillStyle = '#fdfdff';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#1a2430';
  ctx.stroke();
  ctx.fillStyle = '#243142';
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * (Math.PI * 2 / 5);
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(a) * ball.r * 0.42, ball.y + Math.sin(a) * ball.r * 0.42, ball.r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function render(ctx, world, aim) {
  ctx.clearRect(0, 0, FIELD.w, FIELD.h);
  drawPitch(ctx);
  for (const p of world.players) drawPlayer(ctx, p);
  drawBall(ctx, world.ball);
  if (aim) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,231,168,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(aim.x, aim.y, BALL.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  drawScoreboard(ctx, world);
  drawBanner(ctx, world);
}
