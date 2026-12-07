import { FIELD, MATCH_SECONDS } from './config.js';
import { createWorld, step } from './world.js';
import { driveAI } from './ai.js';
import { render } from './render.js';
import { createSound } from './sound.js';
import { createControls } from './controls.js';

const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.w;
canvas.height = FIELD.h;

const sound = createSound();
const controls = createControls(canvas, FIELD);
let world = createWorld();
let human = world.players[1];

function restart() {
  world = createWorld();
  human = world.players[1];
}

let last = performance.now();
let prevState = world.state;
let prevSpeed = 0;

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (controls.wantsRestart()) restart();
  controls.apply(human);
  driveAI(world, human);
  step(world, dt);
  const speed = Math.hypot(world.ball.vx, world.ball.vy);
  if (speed > prevSpeed + 120) sound.kick();
  prevSpeed = speed;
  if (world.state !== prevState) {
    if (world.state === 'goal') sound.goal();
    if (world.state === 'full') sound.whistle();
    prevState = world.state;
  }
  render(ctx, world, controls.pointer);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Small handle for screenshots and quick play-testing without a keyboard.
window.kickoff = (elapsed = 0) => {
  world.state = 'play';
  world.stateTimer = 0;
  if (elapsed > 0) world.clock = Math.max(1, MATCH_SECONDS - elapsed);
};
window.simulate = (ms) => {
  for (let t = 0; t < ms; t += 16) {
    controls.apply(human);
    driveAI(world, human);
    step(world, 0.016);
  }
};
window.matchHandle = () => ({ score: world.score, clock: world.clock, state: world.state });
window.restartMatch = restart;
window.aimAt = (x, y, down) => {
  controls.pointer.x = x;
  controls.pointer.y = y;
  controls.pointer.down = !!down;
};
