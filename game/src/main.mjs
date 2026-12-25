// 入口：固定步长 60Hz 累加器驱动 step()，键盘/触摸输入；?seed= & ?autoplay=1 & ?capture=1。
import { WIDTH, HEIGHT, DT_MS } from './core/config.mjs';
import { createState, step, snapshot } from './core/logic.mjs';
import { botInput } from './core/bot.mjs';
import { draw } from './render/renderer.mjs';

const params = new URLSearchParams(location.search);
const seedParam = Number(params.get('seed') || 7);
const autoplay = params.get('autoplay') === '1';
const capture = params.get('capture') === '1';

const canvas = document.getElementById('game');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const ctx = canvas.getContext('2d');

let state = createState(seedParam);

const keys = { left: false, right: false };
function humanInput() {
  return { left: keys.left, right: keys.right };
}

addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = true;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = true;
  if (e.key === 'r' || e.key === 'R') state = createState(seedParam);
});
addEventListener('keyup', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
});
canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * WIDTH;
  keys.left = x < state.playerX;
  keys.right = x >= state.playerX;
});
canvas.addEventListener('pointerup', () => {
  keys.left = false;
  keys.right = false;
});

// 采集模式：不跑 rAF，由外部逐帧驱动（tools/capture_traj.py）。
if (capture) {
  window.__game = {
    WIDTH,
    HEIGHT,
    canvas,
    ctx,
    createState,
    step,
    snapshot,
    botInput,
    draw,
    get state() {
      return state;
    },
    set state(v) {
      state = v;
    },
  };
  draw(ctx, state);
} else if (autoplay) {
  // 脚本玩家演示：固定 60Hz 步进（不用真实时钟，便于本地复看）。
  let acc = 0;
  let last = performance.now();
  const loop = (now) => {
    acc += now - last;
    last = now;
    let guard = 0;
    while (acc >= DT_MS && guard < 5) {
      acc -= DT_MS;
      guard += 1;
      if (state.status === 'playing') state = step(state, botInput(state));
    }
    draw(ctx, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
} else {
  let acc = 0;
  let last = performance.now();
  const loop = (now) => {
    acc += now - last;
    last = now;
    let guard = 0;
    while (acc >= DT_MS && guard < 5) {
      acc -= DT_MS;
      guard += 1;
      if (state.status === 'playing') state = step(state, humanInput());
    }
    draw(ctx, state);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
