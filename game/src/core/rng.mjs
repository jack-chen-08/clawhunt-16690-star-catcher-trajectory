// mulberry32：状态单整数、可复现、无外部依赖。
// 用法：[value01, newState] = nextRand(state32)
export function nextRand(mix) {
  const s = (mix + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  const v = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  return [v, s];
}

export function randRange(state32, lo, hi) {
  const [v, s] = nextRand(state32);
  return [lo + v * (hi - lo), s];
}
