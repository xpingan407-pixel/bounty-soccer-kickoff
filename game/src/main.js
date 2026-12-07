import { FIELD, PLAYER, MATCH_SECONDS } from './config.js';
import { createWorld, step } from './world.js';
import { driveAI } from './ai.js';
import { render } from './render.js';
import { createSound } from './sound.js';

const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.w;
canvas.height = FIELD.h;

const sound = createSound();
const keys = new Set();
const pointer = { x: FIELD.w / 2, y: FIELD.h / 2, down: false };

let world = createWorld();
const human = world.players[1];

function restart() {
  world = createWorld();
  humanTarget = world.players[1];
}

let humanTarget = human;

function pointerFromEvent(event) {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * FIELD.w;
  pointer.y = ((event.clientY - rect.top) / rect.height) * FIELD.h;
}

canvas.addEventListener('mousemove', pointerFromEvent);
canvas.addEventListener('mousedown', (event) => {
  pointerFromEvent(event);
  pointer.down = true;
});
window.addEventListener('mouseup', () => { pointer.down = false; });

window.addEventListener('keydown', (event) => {
  keys.add(event.key.toLowerCase());
  if (event.key === ' ') event.preventDefault();
  if (event.key.toLowerCase() === 'r' && world.state === 'full') restart();
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));

function controlHuman() {
  const p = humanTarget;
  if (!p) return;
  let mx = 0;
  let my = 0;
  if (keys.has('a') || keys.has('arrowleft')) mx -= 1;
  if (keys.has('d') || keys.has('arrowright')) mx += 1;
  if (keys.has('w') || keys.has('arrowup')) my -= 1;
  if (keys.has('s') || keys.has('arrowdown')) my += 1;
  p.intent.mx = mx;
  p.intent.my = my;
  p.intent.sprint = keys.has('shift');

  const wantsKick = pointer.down || keys.has(' ');
  if (wantsKick && p.cooldown <= 0) {
    p.intent.kick = { x: pointer.x, y: pointer.y };
  }
}

let last = performance.now();
let prevState = world.state;
let prevBallSpeed = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  controlHuman();
  driveAI(world, humanTarget);
  step(world, dt);
  const ballSpeed = Math.hypot(world.ball.vx, world.ball.vy);
  if (ballSpeed > prevBallSpeed + 120) sound.kick();
  prevBallSpeed = ballSpeed;
  if (world.state !== prevState) {
    if (world.state === 'goal') sound.goal();
    if (world.state === 'full') sound.whistle();
    if (world.state === 'play') sound.crowd(true);
    prevState = world.state;
  }
  render(ctx, world, pointer);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Expose a tiny handle so screenshots and quick play-testing can advance the match.
window.kickoff = (seconds = 0) => {
  world.state = 'play';
  world.stateTimer = 0;
  if (seconds > 0) world.clock = Math.max(1, MATCH_SECONDS - seconds);
};
window.matchHandle = () => ({
  score: world.score,
  clock: world.clock,
  state: world.state,
  ball: { x: world.ball.x, y: world.ball.y },
  players: world.players.map((p) => ({ team: p.team, role: p.role, x: p.x, y: p.y })),
});
window.simulate = (ms) => {
  const dt = 16;
  for (let t = 0; t < ms; t += dt) {
    controlHuman();
    driveAI(world, humanTarget);
    step(world, dt / 1000);
  };
};
window.moveMouse = (x, y) => { pointer.x = x; pointer.y = y; };
window.pressKey = (key, down) => {
  if (down) keys.add(key.toLowerCase()); else keys.delete(key.toLowerCase());
};
window.holdShoot = (v) => { pointer.down = !!v; };
window.shoot = () => { pointer.down = true; setTimeout(() => { pointer.down = false; }, 120); };
window.restartMatch = restart;
