import { FIELD, TEAMS, MATCH_SECONDS } from './config.js';

export function drawScoreboard(ctx, world) {
  const x = (FIELD.w - 500) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 20, 0.78)';
  ctx.fillRect(x, 8, 500, 44);
  ctx.strokeStyle = 'rgba(235, 242, 248, 0.7)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, 8.5, 499, 43);

  ctx.textBaseline = 'middle';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = TEAMS[0].trim;
  ctx.fillText(TEAMS[0].name, FIELD.w / 2 - 74, 24);
  ctx.textAlign = 'left';
  ctx.fillStyle = TEAMS[1].trim;
  ctx.fillText(TEAMS[1].name, FIELD.w / 2 + 74, 24);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`${world.score[0]} : ${world.score[1]}`, FIELD.w / 2, 25);

  const elapsed = Math.max(0, MATCH_SECONDS - world.clock);
  const clock = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(Math.floor(elapsed % 60)).padStart(2, '0')}`;
  const low = world.clock < 10;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = low ? '#ffbf45' : '#f5faff';
  ctx.fillText(clock, FIELD.w / 2, FIELD.h - 26);
  ctx.font = '10px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText('elapsed', FIELD.w / 2, FIELD.h - 44);

  ctx.font = '11px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.fillText('WASD move · Shift sprint · mouse aim · click or Space to kick', FIELD.w / 2, FIELD.h - 8);
  ctx.restore();
}

export function drawBanner(ctx, world) {
  if (!world.banner) return;
  const w = Math.min(FIELD.w - 40, 620);
  const h = world.banner === 'full' ? 142 : 92;
  const x = (FIELD.w - w) / 2;
  const y = (FIELD.h - h) / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(8, 14, 20, 0.86)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffbf45';
  ctx.font = 'bold 46px sans-serif';
  const scorer = world.lastScorer;
  const team = typeof scorer === 'number' ? TEAMS[scorer] : scorer;
  const title = world.banner === 'goal' ? `${team?.name ?? ''} score!` : world.banner;
  ctx.fillText(title, FIELD.w / 2, world.banner === 'full' ? y + 48 : FIELD.h / 2);
  if (world.banner === 'full') {
    ctx.font = '20px sans-serif';
    ctx.fillText('Press R for a rematch', FIELD.w / 2, y + 100);
  }
  ctx.restore();
}
