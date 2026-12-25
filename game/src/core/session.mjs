// 一次对局的驱动器：纯逻辑，与浏览器/Node 无关（tests、tools、采集脚本共用）。
import { createState, step, isTerminal } from './logic.mjs';

export function playSession(seed, policy, maxFrames = 3600, onFrame = null) {
  let s = createState(seed);
  const frames = [{ input: { left: false, right: false }, state: s }];
  while (!isTerminal(s) && s.frame < maxFrames) {
    const input = policy(s);
    s = step(s, input);
    frames.push({ input, state: s });
    if (onFrame) onFrame(s, input);
  }
  return { seed, frames, final: s };
}
