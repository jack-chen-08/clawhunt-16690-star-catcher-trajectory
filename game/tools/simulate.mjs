// 无头逻辑跑：node tools/simulate.mjs [seed ...]
// 每局自然终局（all_clear | game_over，≤3600 帧），并要求默认种子里至少 1 个 all_clear。
import { playSession } from '../src/core/session.mjs';
import { botInput } from '../src/core/bot.mjs';

const seeds = process.argv.slice(2).map(Number).filter(Number.isFinite);
const useSeeds = seeds.length ? seeds : [7, 11, 23, 37, 41, 53];

let ok = true;
let clears = 0;
for (const seed of useSeeds) {
  const r = playSession(seed, botInput, 3600);
  const f = r.final;
  console.log(
    `seed=${seed} status=${f.status} level=${f.levelIndex + 1} score=${f.score} caught=${f.caught} ` +
      `frames=${f.frame} lives=${f.lives} stats=${JSON.stringify(f.stats)}`,
  );
  if (f.status === 'all_clear') clears += 1;
  if (f.status === 'playing') ok = false;
  if (f.frame < 60) ok = false;
}
if (clears < 1) ok = false;
console.log(`clears=${clears}/${useSeeds.length}`);
console.log(ok ? 'RESULT: PASS' : 'RESULT: FAIL');
process.exit(ok ? 0 : 1);
