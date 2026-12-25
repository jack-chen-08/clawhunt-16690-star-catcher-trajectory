// 逻辑层回归测试：node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';

import { WIDTH, HEIGHT, DT_MS, PLAYER, LEVELS, LIVES_START } from '../src/core/config.mjs';
import { createState, step, snapshot, isTerminal } from '../src/core/logic.mjs';
import { botInput } from '../src/core/bot.mjs';
import { playSession } from '../src/core/session.mjs';

// 把状态切成「只有一个掉落物、紧贴篮口」的确定性场景。
function withItem(s, item) {
  const cfg = LEVELS[s.levelIndex];
  return { ...s, items: [{ id: 999, type: 'star', x: s.playerX, y: PLAYER.y - 4, vy: cfg.fallSpeed, r: 11, ...item }] };
}

test('初始状态：满血、第 1 关、0 分、时间 0', () => {
  const s = createState(7);
  assert.equal(s.status, 'playing');
  assert.equal(s.lives, LIVES_START);
  assert.equal(s.levelIndex, 0);
  assert.equal(s.score, 0);
  assert.equal(s.frame, 0);
  assert.equal(s.tMs, 0);
  assert.equal(s.playerX, WIDTH / 2);
});

test('时间戳：第 n 帧 tMs = n*1000/60（四舍五入到 0.001 ms）', () => {
  let s = createState(3);
  for (let i = 0; i < 60; i += 1) s = step(s, {});
  assert.equal(s.frame, 60);
  assert.equal(s.tMs, 1000);
  assert.equal(DT_MS.toFixed(4), '16.6667');
});

test('输入：右移 1 帧位移 = speed*DT/1000，边界夹住不越界', () => {
  let s = createState(3);
  const x0 = s.playerX;
  s = step(s, { right: true });
  assert.ok(Math.abs(s.playerX - (x0 + (PLAYER.speed * DT_MS) / 1000)) < 1e-9);

  let t = createState(3);
  for (let i = 0; i < 600; i += 1) t = step(t, { right: true });
  assert.equal(t.playerX, WIDTH - PLAYER.w / 2);

  let u = createState(3);
  for (let i = 0; i < 600; i += 1) u = step(u, { left: true });
  assert.equal(u.playerX, PLAYER.w / 2);
});

test('掉落节奏：第 1 关 spawnMs=1100 ⇒ 首个掉落落在第 66/67 帧，之后严格每 66 帧一个', () => {
  const frames = [];
  let s = createState(5);
  for (let i = 0; i < 300; i += 1) {
    const before = s.spawns;
    s = step(s, {});
    if (s.spawns > before) frames.push(s.frame);
  }
  assert.ok(frames[0] === 66 || frames[0] === 67, `first spawn frame ${frames[0]}`);
  assert.equal(frames.length, 4);
  for (let i = 1; i < frames.length; i += 1) assert.equal(frames[i] - frames[i - 1], 66);
});

test('接住星星：+10 分、caught+1、combo+1、掉落物移出场地', () => {
  const s0 = withItem(createState(1), { type: 'star' });
  const s1 = step(s0, {});
  assert.equal(s1.score, 10);
  assert.equal(s1.caught, 1);
  assert.equal(s1.combo, 1);
  assert.equal(s1.stats.stars, 1);
  assert.equal(s1.lastEvent.type, 'catch_star');
  assert.equal(s1.items.some((it) => it.id === 999), false);
});

test('接住月亮：+25 分，combo 递增', () => {
  const s0 = withItem(createState(1), { type: 'moon', r: 13 });
  const s1 = step(s0, {});
  assert.equal(s1.score, 25);
  assert.equal(s1.stats.moons, 1);
  assert.equal(s1.combo, 1);
});

test('接住炸弹：掉 1 条命、combo 归零、不加分', () => {
  const s0 = withItem(createState(1), { type: 'bomb', r: 12 });
  s0.combo = 4;
  const s1 = step(s0, {});
  assert.equal(s1.lives, LIVES_START - 1);
  assert.equal(s1.combo, 0);
  assert.equal(s1.score, 0);
  assert.equal(s1.stats.bombs, 1);
  assert.equal(s1.lastEvent.type, 'bomb');
});

test('漏掉星星：掉 1 条命；炸弹落地不扣命', () => {
  const s0 = withItem(createState(1), { type: 'star', x: 20, y: PLAYER.y - 4 });
  s0.playerX = WIDTH - 60;
  let s = s0;
  for (let i = 0; i < 200 && s.lastEvent === null; i += 1) s = step(s, {});
  assert.equal(s.lastEvent.type, 'miss');
  assert.equal(s.lives, LIVES_START - 1);
  assert.equal(s.stats.missed, 1);

  const b0 = withItem(createState(1), { type: 'bomb', x: 20, y: PLAYER.y - 4, r: 12 });
  b0.playerX = WIDTH - 60;
  let b = b0;
  for (let i = 0; i < 200; i += 1) b = step(b, {});
  assert.equal(b.stats.missed, 0);
  assert.equal(b.lives, LIVES_START);
});

test('过关：caught 达 goal ⇒ levelIndex+1、caught 归零、事件 level_up', () => {
  const s0 = createState(9);
  s0.levelIndex = 0;
  s0.caught = LEVELS[0].goal - 1;
  const s1 = step(withItem(s0, { type: 'star' }), {});
  assert.equal(s1.levelIndex, 1);
  assert.equal(s1.caught, 0);
  assert.equal(s1.lastEvent.type, 'level_up');
  assert.equal(s1.lastEvent.level, LEVELS[1].id);
});

test('全清：最后一关达 goal ⇒ status=all_clear', () => {
  const s0 = createState(9);
  s0.levelIndex = LEVELS.length - 1;
  s0.caught = LEVELS[LEVELS.length - 1].goal - 1;
  const s1 = step(withItem(s0, { type: 'star' }), {});
  assert.equal(s1.status, 'all_clear');
  assert.equal(s1.lastEvent.type, 'all_clear');
  assert.equal(isTerminal(s1), true);
});

test('命归零：status=game_over 且后续帧冻结（分数/关卡/场地不变，帧号仍前进）', () => {
  const s0 = createState(9);
  s0.lives = 1;
  const s1 = step(withItem(s0, { type: 'bomb', r: 12 }), {});
  assert.equal(s1.status, 'game_over');
  assert.equal(s1.lives, 0);
  const s2 = step(s1, { right: true });
  assert.equal(s2.status, 'game_over');
  assert.equal(s2.score, s1.score);
  assert.equal(s2.levelIndex, s1.levelIndex);
  assert.equal(s2.playerX, s1.playerX);
  assert.equal(s2.items.length, s1.items.length);
  assert.equal(s2.frame, s1.frame + 1);
});

test('确定性：同 seed + 同策略 ⇒ 逐帧状态完全相同（900 帧）', () => {
  const a = playSession(11, botInput, 900);
  const b = playSession(11, botInput, 900);
  assert.equal(a.frames.length, b.frames.length);
  const ja = a.frames.map((f) => JSON.stringify(snapshot(f.state))).join('\n');
  const jb = b.frames.map((f) => JSON.stringify(snapshot(f.state))).join('\n');
  assert.equal(ja, jb);
});

test('种子敏感：不同 seed ⇒ 掉落序列不同', () => {
  const a = playSession(11, botInput, 900).final;
  const b = playSession(12, botInput, 900).final;
  const xa = a.items.map((i) => i.x).join(',');
  const xb = b.items.map((i) => i.x).join(',');
  assert.notEqual(`${a.score}|${a.stats.spawns}|${xa}`, `${b.score}|${b.stats.spawns}|${xb}`);
});

test('脚本玩家可通关：默认种子里至少 1 个跑出 all_clear（≤3600 帧）', () => {
  const results = [7, 11, 23, 37, 41, 53].map((seed) => playSession(seed, botInput, 3600).final);
  const clears = results.filter((r) => r.status === 'all_clear');
  assert.ok(clears.length >= 1, `expected >=1 all_clear, got ${results.map((r) => r.status).join(',')}`);
  for (const r of results) assert.ok(isTerminal(r) || r.frame === 3600);
});

test('快照：字段固定、四舍五入到 0.01，可 JSON 往返', () => {
  const s = playSession(11, botInput, 300).final;
  const snap = snapshot(s, true);
  assert.deepEqual(Object.keys(snap), [
    'frame', 'tMs', 'level', 'score', 'lives', 'caught', 'combo', 'playerX', 'items', 'status', 'event', 'stats',
  ]);
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(snap))), JSON.stringify(snap));
  for (const it of snap.items) {
    assert.equal(it.x, Math.round(it.x * 100) / 100);
    assert.equal(it.y, Math.round(it.y * 100) / 100);
    assert.ok(it.y <= HEIGHT + 30);
  }
});
