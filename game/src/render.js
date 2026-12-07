import { FIELD, BALL, TEAMS, PALETTE, MATCH_SECONDS } from './config.js';

const PITCH = {
  x: FIELD.margin,
  y: FIELD.margin,
  w: FIELD.w - FIELD.margin * 2,
  h: FIELD.h - FIELD.margin * 2,
};

function clockText(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function drawPitch(ctx) {
  ctx.fillStyle = PALETTE.night;
  ctx.fillRect(0, 0, FIELD.w, FIELD.h);

  const stripes = 12;
  const sw = PITCH.w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? PALETTE.grassB : PALETTE.grassA;
    ctx.fillRect(PITCH.x + i * sw, PITCH.y, sw, PITCH.h);
  }

  ctx.save();
  ctx.strokeStyle = PALETTE.lines;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);

  ctx.beginPath();
  ctx.moveTo(FIELD.w / 2, PITCH.y);
  ctx.lineTo(FIELD.w / 2, PITCH.y + PITCH.h);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(FIELD.w / 2, FIELD.h / 2, FIELD.centerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(FIELD.w / 2, FIELD.h / 2, 6, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.lines;
  ctx.fill();

  const boxW = 190;
  const boxH = 330;
  for (const side of [0, 1]) {
    const x = side === 0 ? PITCH.x : PITCH.x + PITCH.w - boxW;
    ctx.strokeRect(x, FIELD.h / 2 - boxH / 2, boxW, boxH);
    const spotX = side === 0 ? PITCH.x + 130 : PITCH.x + PITCH.w - 130;
    ctx.beginPath();
    ctx.arc(spotX, FIELD.h / 2, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Goals with simple nets.
  const mouth = FIELD.goalH;
  for (const side of [0, 1]) {
    const outer = side === 0 ? PITCH.x - FIELD.goalDepth : PITCH.x + PITCH.w;
    ctx.fillStyle = 'rgba(240,248,255,0.16)';
    ctx.fillRect(outer, FIELD.h / 2 - mouth / 2, FIELD.goalDepth, mouth);
    ctx.strokeStyle = PALETTE.lines;
    ctx.lineWidth = 4;
    ctx.strokeRect(outer, FIELD.h / 2 - mouth / 2, FIELD.goalDepth, mouth);
    ctx.lineWidth = 1;
    for (let i = 1; i < 7; i++) {
      const y = FIELD.h / 2 - mouth / 2 + (mouth / 7) * i;
      ctx.beginPath();
      ctx.moveTo(outer, y);
      ctx.lineTo(outer + FIELD.goalDepth, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPlayer(ctx, p) {
  const team = TEAMS[p.team];
  const colour = p.role === 'gk' ? team.keeper : team.kit;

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

  ctx.fillStyle = '#10151a';
  ctx.font = '700 12px system-ui';
  ctx.textAlign = 'center';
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
  ctx.beginPath();
  ctx.arc(ball.x - ball.r * 0.22, ball.y - ball.r * 0.28, ball.r * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#eef4fa';
  ctx.fill();
  ctx.restore();
}

function drawScoreboard(ctx, world) {
  const home = TEAMS[0];
  const away = TEAMS[1];
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,18,0.86)';
  ctx.fillRect(FIELD.w / 2 - 250, 8, 500, 44);
  ctx.strokeStyle = 'rgba(242,251,244,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(FIELD.w / 2 - 250, 8, 500, 44);

  ctx.font = '600 17px system-ui';
  ctx.fillStyle = home.trim;
  ctx.textAlign = 'right';
  ctx.fillText(home.name, FIELD.w / 2 - 74, 37);

  ctx.font = '700 26px system-ui';
  ctx.fillStyle = '#f7fbff';
  ctx.textAlign = 'center';
  ctx.fillText(`${world.score[0]} : ${world.score[1]}`, FIELD.w / 2, 39);

  ctx.font = '600 17px system-ui';
  ctx.fillStyle = away.trim;
  ctx.textAlign = 'left';
  ctx.fillText(away.name, FIELD.w / 2 + 74, 37);

  ctx.font = '600 15px system-ui';
  ctx.fillStyle = world.clock < 10 ? '#ffb547' : '#c8d6e2';
  ctx.fillText(clockText(world.clock), FIELD.w / 2, FIELD.h - 18);
  ctx.fillStyle = 'rgba(200,214,226,0.7)';
  ctx.font = '500 12px system-ui';
  ctx.fillText('WASD move · Shift sprint · mouse aim · click or Space to kick', FIELD.w / 2, FIELD.h - 2);
  ctx.restore();
}

function drawBanner(ctx, world) {
  if (!world.banner) return;
  const text = world.state === 'goal' && world.lastScorer !== null
    ? `${TEAMS[world.lastScorer].name} score!`
    : world.banner;
  ctx.save();
  ctx.font = '800 46px system-ui';
  const w = ctx.measureText(text).width + 90;
  ctx.fillStyle = 'rgba(6,10,14,0.82)';
  ctx.fillRect(FIELD.w / 2 - w / 2, FIELD.h / 2 - 52, w, 78);
  ctx.fillStyle = '#ffe7a8';
  ctx.textAlign = 'center';
  ctx.fillText(text, FIELD.w / 2, FIELD.h / 2 + 4);
  if (world.state === 'full') {
    ctx.font = '600 18px system-ui';
    ctx.fillStyle = '#cfe0ee';
    ctx.fillText('Press R for a rematch', FIELD.w / 2, FIELD.h / 2 + 74);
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
