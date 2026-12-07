import { FIELD, PLAYER, TEAMS } from './config.js';

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function goalCentre(team) {
  // The goal a team attacks: team 0 attacks the right goal, team 1 the left one.
  const x = team === 0 ? FIELD.w - FIELD.margin : FIELD.margin;
  return { x, y: FIELD.h / 2 };
}

function setMove(p, x, y, sprint) {
  const dx = x - p.x;
  const dy = y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  p.intent.mx = dx / len;
  p.intent.my = dy / len;
  p.intent.sprint = !!sprint && len > 40;
}

function keeper(world, p) {
  const own = p.team === 0 ? FIELD.margin : FIELD.w - FIELD.margin;
  const depth = 46;
  const line = p.team === 0 ? own + depth : own - depth;
  const targetY = FIELD.h / 2 + (world.ball.y - FIELD.h / 2) * 0.45;
  const clampedY = Math.max(FIELD.h / 2 - FIELD.goalH / 2 + p.r, Math.min(FIELD.h / 2 + FIELD.goalH / 2 - p.r, targetY));
  const ballSpeed = Math.hypot(world.ball.vx, world.ball.vy);
  if (dist(p, world.ball) < PLAYER.kickRange + 14 && ballSpeed < 150) {
    const target = goalCentre(p.team);
    p.intent.kick = { x: target.x, y: target.y + (world.ball.y > FIELD.h / 2 ? -90 : 90) };
    p.intent.mx = 0;
    p.intent.my = 0;
    return;
  }
  const rush = Math.abs(world.ball.x - own) < 92 && Math.abs(world.ball.y - FIELD.h / 2) < FIELD.goalH;
  if (rush) {
    setMove(p, world.ball.x, world.ball.y, true);
  } else {
    setMove(p, line, clampedY, false);
  }
}

function attack(world, team) {
  const foes = world.players.filter((q) => q.team !== team && q.role !== 'gk');
  const ball = world.ball;
  const mine = world.players.filter((q) => q.team === team && q.role !== 'gk');
  let chaser = mine[0];
  for (const q of mine) if (dist(q, ball) < dist(chaser, ball)) chaser = q;

  const lead = mine.find((q) => q !== chaser);
  const target = goalCentre(team);
  const side = team === 0 ? 1 : -1;

  setMove(chaser, ball.x + ball.vx * 0.22, ball.y + ball.vy * 0.22, dist(chaser, ball) > 140);
  if (dist(chaser, ball) < PLAYER.kickRange - 6) {
    const pull = 26 * Math.sin((world.clock + chaser.num) * 1.7);
    chaser.intent.kick = { x: target.x, y: target.y + pull };
  }

  if (lead) {
    const supportX = ball.x - side * 210;
    const supportY = Math.max(FIELD.margin + 80, Math.min(FIELD.h - FIELD.margin - 80, ball.y + (lead.y < ball.y ? -120 : 120)));
    setMove(lead, supportX, supportY, dist(lead, ball) > 260);
    const nearestFoe = foes.reduce((best, q) => (dist(q, lead) < dist(best, lead) ? q : best), foes[0]);
    if (nearestFoe && dist(nearestFoe, lead) < 70 && dist(lead, ball) < 120) {
      lead.intent.kick = { x: ball.x + side * 60, y: ball.y };
    }
  }
}

export function driveAI(world, human) {
  for (const p of world.players) {
    if (p === human) continue;
    if (p.role === 'gk') keeper(world, p);
    else attack(world, p.team);
  }
}

export function teamLabel(team) {
  return TEAMS[team].short;
}
