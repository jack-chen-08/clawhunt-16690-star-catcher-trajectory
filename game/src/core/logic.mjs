// 纯逻辑层：step(state, input) -> new state（不读时钟、不碰 DOM、不用 Math.random）。
// 同一 seed + 同一输入序列 => 逐帧完全相同的状态序列（60Hz 固定步长）。
import { WIDTH, HEIGHT, DT_MS, PLAYER, LEVELS, LIVES_START, SCORE, ITEM, MOON_PROB } from './config.mjs';
import { nextRand } from './rng.mjs';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

export function createState(seed = 1) {
  const s = (seed >>> 0) || 1;
  return {
    seed: s,
    rngState: s,
    frame: 0,
    tMs: 0,
    levelIndex: 0,
    score: 0,
    lives: LIVES_START,
    caught: 0,
    combo: 0,
    bestCombo: 0,
    playerX: WIDTH / 2,
    items: [],
    nextItemId: 1,
    spawnTimerMs: LEVELS[0].spawnMs,
    spawns: 0,
    status: 'playing',
    lastEvent: null,
    stats: { stars: 0, moons: 0, bombs: 0, missed: 0, frames: 0 },
  };
}

export function step(state, input = {}) {
  const cfg = LEVELS[state.levelIndex];
  const dt = DT_MS;
  const frame = state.frame + 1;
  const s = {
    ...state,
    items: state.items.map((it) => ({ ...it })),
    stats: { ...state.stats },
    frame,
    tMs: Math.round((frame * 1000) / 60 * 1000) / 1000,
    lastEvent: null,
  };
  s.stats.frames = frame;

  // 终局状态：画面定格，只推进帧号/时间。
  if (state.status !== 'playing') return s;

  // 1) 玩家横移（输入 left/right 各为布尔）。
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) {
    s.playerX = clamp(s.playerX + (dir * PLAYER.speed * dt) / 1000, PLAYER.w / 2, WIDTH - PLAYER.w / 2);
  }

  // 2) 掉落物下移。
  for (const it of s.items) {
    it.y += (it.vy * dt) / 1000;
  }

  // 3) 碰撞结算（接住 / 漏掉）。
  const kept = [];
  for (const it of s.items) {
    const inBand = it.y + it.r >= PLAYER.y && it.y - it.r <= PLAYER.y + PLAYER.h;
    const reach = Math.abs(it.x - s.playerX) <= PLAYER.w / 2 + it.r * 0.6;
    if (inBand && reach) {
      if (it.type === 'bomb') {
        s.lives -= 1;
        s.combo = 0;
        s.stats.bombs += 1;
        s.lastEvent = { type: 'bomb', id: it.id, frame };
      } else if (it.type === 'moon') {
        s.score += SCORE.moon;
        s.caught += 1;
        s.combo += 1;
        s.stats.moons += 1;
        s.lastEvent = { type: 'catch_moon', id: it.id, frame };
      } else {
        s.score += SCORE.star;
        s.caught += 1;
        s.combo += 1;
        s.stats.stars += 1;
        s.lastEvent = { type: 'catch_star', id: it.id, frame };
      }
      if (s.combo > s.bestCombo) s.bestCombo = s.combo;
      continue; // 已接住，移出场地
    }
    if (it.y - it.r > HEIGHT) {
      if (it.type !== 'bomb') {
        s.lives -= 1;
        s.combo = 0;
        s.stats.missed += 1;
        s.lastEvent = { type: 'miss', id: it.id, frame };
      }
      continue; // 漏掉/炸弹落地，移出场地
    }
    kept.push(it);
  }
  s.items = kept;

  // 4) 生命归零 -> 终局。
  if (s.lives <= 0) {
    s.lives = 0;
    s.status = 'game_over';
    s.lastEvent = { type: 'game_over', frame };
    return s;
  }

  // 5) 过关 / 全清。
  if (s.caught >= cfg.goal) {
    if (state.levelIndex >= LEVELS.length - 1) {
      s.status = 'all_clear';
      s.lastEvent = { type: 'all_clear', frame };
      return s;
    }
    s.levelIndex += 1;
    s.caught = 0;
    s.spawnTimerMs = LEVELS[s.levelIndex].spawnMs;
    s.lastEvent = { type: 'level_up', level: LEVELS[s.levelIndex].id, frame };
  }

  // 6) 掉落（在过关之后，用当前关卡参数）。
  const live = LEVELS[s.levelIndex];
  s.spawnTimerMs -= dt;
  if (s.spawnTimerMs <= 0) {
    s.spawnTimerMs += live.spawnMs;
    let [v1, r1] = nextRand(s.rngState);
    let [v2, r2] = nextRand(r1);
    s.rngState = r2;
    s.spawns += 1;
    const isBomb = s.spawns % live.bombEvery === 0;
    const type = isBomb ? 'bomb' : v1 < MOON_PROB ? 'moon' : 'star';
    const meta = ITEM[type];
    s.items.push({
      id: s.nextItemId,
      type,
      x: Math.round((30 + v2 * (WIDTH - 60)) * 100) / 100,
      y: -meta.r - 2,
      vy: live.fallSpeed * meta.vyScale,
      r: meta.r,
    });
    s.nextItemId += 1;
  }

  return s;
}

// 供 states/*.jsonl 落盘用的紧凑快照（与渲染/校验共用同一份字段）。
export function snapshot(s, includeStats = false) {
  const out = {
    frame: s.frame,
    tMs: s.tMs,
    level: s.levelIndex + 1,
    score: s.score,
    lives: s.lives,
    caught: s.caught,
    combo: s.combo,
    playerX: Math.round(s.playerX * 100) / 100,
    items: s.items.map((it) => ({ id: it.id, type: it.type, x: Math.round(it.x * 100) / 100, y: Math.round(it.y * 100) / 100 })),
    status: s.status,
    event: s.lastEvent ? s.lastEvent.type : null,
  };
  if (includeStats) out.stats = s.stats;
  return out;
}

// 一局结束判据（供工具/校验器复用）。
export function isTerminal(s) {
  return s.status !== 'playing';
}
