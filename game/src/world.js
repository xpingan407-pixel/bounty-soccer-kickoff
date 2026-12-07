import { FIELD, BALL, PLAYER, MATCH_SECONDS, KICKOFF_DELAY, GOAL_DELAY } from './config.js';

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const length = (x, y) => Math.hypot(x, y);

function kickoffPositions(world) {
  const cy = FIELD.h / 2;
  const positions = [
    { x: FIELD.margin + PLAYER.r, y: cy },
    { x: FIELD.w * 0.25, y: cy - FIELD.h * 0.16 },
    { x: FIELD.w * 0.25, y: cy + FIELD.h * 0.16 },
    { x: FIELD.w * 0.75, y: cy - FIELD.h * 0.16 },
    { x: FIELD.w * 0.75, y: cy + FIELD.h * 0.16 },
    { x: FIELD.w - FIELD.margin - PLAYER.r, y: cy },
  ];
  world.players.forEach((p, i) => {
    p.x = positions[i].x;
    p.y = positions[i].y;
    p.vx = p.vy = 0;
    p.face = p.team === 0 ? 0 : Math.PI;
    p.intent = { mx: 0, my: 0, kick: null };
    p.cooldown = 0;
  });
  world.ball.x = FIELD.w / 2;
  world.ball.y = cy;
  world.ball.vx = world.ball.vy = 0;
}

export function createWorld() {
  const world = {
    ball: { x: FIELD.w / 2, y: FIELD.h / 2, vx: 0, vy: 0, r: BALL.r },
    players: [], score: [0, 0], clock: MATCH_SECONDS,
    state: 'kickoff', stateTimer: KICKOFF_DELAY, lastScorer: null, banner: '',
  };
  for (let team = 0; team < 2; team++) {
    for (let i = 0; i < 3; i++) {
      world.players.push({
        team, role: i === 0 ? 'gk' : 'field', num: i + 1,
        x: 0, y: 0, vx: 0, vy: 0, r: PLAYER.r,
        face: team === 0 ? 0 : Math.PI,
        intent: { mx: 0, my: 0, kick: null }, cooldown: 0,
      });
    }
  }
  kickoffPositions(world);
  return world;
}

function scoreGoal(world, team) {
  world.score[team]++;
  world.state = 'goal';
  world.stateTimer = GOAL_DELAY;
  world.lastScorer = team;
  world.banner = `${team === 0 ? 'HOME' : 'AWAY'} GOAL!`;
  world.ball.x = FIELD.w / 2;
  world.ball.y = FIELD.h / 2;
  world.ball.vx = world.ball.vy = 0;
}

export function step(world, dt) {
  dt = clamp(dt, 0, 0.05);
  if (world.state === 'full') return world;
  if (world.state === 'kickoff' || world.state === 'goal') {
    world.stateTimer -= dt;
    if (world.stateTimer <= 0) {
      if (world.state === 'goal') {
        kickoffPositions(world);
        world.state = 'kickoff';
        world.stateTimer = KICKOFF_DELAY;
      } else {
        world.state = 'play';
        world.banner = '';
      }
    }
    return world;
  }

  world.clock -= dt;
  if (world.clock <= 0) {
    world.clock = 0;
    world.state = 'full';
    world.banner = 'FULL TIME';
    return world;
  }

  for (const p of world.players) {
    const intent = p.intent || {};
    let mx = Number(intent.mx) || 0;
    let my = Number(intent.my) || 0;
    const mag = length(mx, my);
    if (mag > 1) { mx /= mag; my /= mag; }
    const speed = intent.sprint ? PLAYER.sprint : PLAYER.speed;
    const accel = PLAYER.accel ?? PLAYER.speed * 8;
    const blend = Math.min(1, accel * dt);
    p.vx += (mx * speed - p.vx) * blend;
    p.vy += (my * speed - p.vy) * blend;
    p.cooldown = Math.max(0, p.cooldown - dt);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.x = clamp(p.x, FIELD.margin + p.r, FIELD.w - FIELD.margin - p.r);
    p.y = clamp(p.y, FIELD.margin + p.r, FIELD.h - FIELD.margin - p.r);
    if (length(p.vx, p.vy) > 0.01) p.face = Math.atan2(p.vy, p.vx);

    if (intent.kick && p.cooldown <= 0 && length(world.ball.x - p.x, world.ball.y - p.y) < PLAYER.kickRange) {
      const tx = intent.kick.x - world.ball.x;
      const ty = intent.kick.y - world.ball.y;
      const targetDistance = length(tx, ty);
      if (targetDistance > 0) {
        const power = PLAYER.kickPower + PLAYER.chip * (targetDistance > 300 ? 1 : 0);
        world.ball.vx = tx / targetDistance * power;
        world.ball.vy = ty / targetDistance * power;
        p.cooldown = 0.35;
        intent.kick = null;
      }
    }
  }

  for (let i = 0; i < world.players.length; i++) {
    for (let j = i + 1; j < world.players.length; j++) {
      const a = world.players[i], b = world.players[j];
      const dx = b.x - a.x, dy = b.y - a.y;
      const d = length(dx, dy) || 0.001;
      const min = a.r + b.r;
      if (d < min) {
        const push = (min - d) / 2;
        a.x -= (dx / d) * push;
        a.y -= (dy / d) * push;
        b.x += (dx / d) * push;
        b.y += (dy / d) * push;
      }
    }
  }

  const ball = world.ball;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const damp = Math.pow(BALL.friction, dt);
  ball.vx *= damp;
  ball.vy *= damp;
  const speed = length(ball.vx, ball.vy);
  if (speed > BALL.maxSpeed) {
    ball.vx = (ball.vx / speed) * BALL.maxSpeed;
    ball.vy = (ball.vy / speed) * BALL.maxSpeed;
  }
  if (speed < 0.02) { ball.vx = 0; ball.vy = 0; }

  const top = FIELD.margin + ball.r;
  const bottom = FIELD.h - FIELD.margin - ball.r;
  if (ball.y < top) { ball.y = top; ball.vy = Math.abs(ball.vy) * BALL.bounce; }
  if (ball.y > bottom) { ball.y = bottom; ball.vy = -Math.abs(ball.vy) * BALL.bounce; }

  for (const p of world.players) {
    if (p.cooldown > 0.05) continue;
    const dx = ball.x - p.x, dy = ball.y - p.y;
    const d = length(dx, dy) || 0.001;
    const min = p.r + ball.r;
    if (d < min) {
      const nx = dx / d, ny = dy / d;
      ball.x = p.x + nx * min;
      ball.y = p.y + ny * min;
      const vn = ball.vx * nx + ball.vy * ny;
      if (vn < 0) {
        ball.vx -= 1.6 * vn * nx;
        ball.vy -= 1.6 * vn * ny;
        ball.vx *= BALL.bounce * 0.7;
        ball.vy *= BALL.bounce * 0.7;
      }
      ball.vx += p.vx * 0.3;
      ball.vy += p.vy * 0.3;
    }
  }

  const left = FIELD.margin + ball.r;
  const right = FIELD.w - FIELD.margin - ball.r;
  const mouth = FIELD.goalH / 2;
  const cy = FIELD.h / 2;
  const inMouth = Math.abs(ball.y - cy) < mouth;

  if (ball.x < left) {
    if (inMouth) { scoreGoal(world, 1); return world; }
    ball.x = left; ball.vx = Math.abs(ball.vx) * BALL.bounce;
  }
  if (ball.x > right) {
    if (inMouth) { scoreGoal(world, 0); return world; }
    ball.x = right; ball.vx = -Math.abs(ball.vx) * BALL.bounce;
  }
  return world;
}
