// 确定性脚本玩家（bot v2）：前瞻 3.0 s，在横坐标候选格上打分——
// 能接到的好星/月亮按到达时间加权加分，会撞上的炸弹按同一权重扣分；
// 同分（差 ≤0.05）时取离当前位置最近的候选格（避免左右抖动）。
// 只读当前状态、无随机、无时钟 —— 同一状态永远给同一输入。轨迹件里如实标注「脚本化玩家」。
import { WIDTH, PLAYER } from './config.mjs';

const STEP = 8;
const HORIZON_S = 3.0;
const W_GOOD = 10;
const W_BOMB = 30;
const TIE = 0.05;

export function botInput(s) {
  if (s.status !== 'playing') return { left: false, right: false };

  const cands = [];
  let bestScore = -Infinity;
  for (let x = PLAYER.w / 2; x <= WIDTH - PLAYER.w / 2; x += STEP) {
    let sc = 0;
    for (const it of s.items) {
      if (it.y > PLAYER.y) continue;
      const t = (PLAYER.y - it.y) / it.vy;
      if (t > HORIZON_S) continue;
      const w = 1 / (0.4 + t);
      const hit = Math.abs(x - it.x) <= PLAYER.w / 2 + it.r * 0.6;
      if (it.type === 'bomb') {
        if (hit) sc -= W_BOMB * w;
      } else if (hit) {
        sc += W_GOOD * w;
      }
    }
    cands.push([x, sc]);
    if (sc > bestScore) bestScore = sc;
  }

  // 同分取最近：避免候选格之间来回跳。
  let best = cands[0][0];
  let bestD = Infinity;
  for (const [x, sc] of cands) {
    if (sc < bestScore - TIE) continue;
    const d = Math.abs(x - s.playerX);
    if (d < bestD) {
      bestD = d;
      best = x;
    }
  }

  const dx = best - s.playerX;
  if (Math.abs(dx) < 2) return { left: false, right: false };
  return dx < 0 ? { left: true, right: false } : { left: false, right: true };
}
