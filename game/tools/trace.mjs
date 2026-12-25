// 逻辑轨迹哈希：node tools/trace.mjs <seed> <frames>
// 输出一行 sha256（snapshot 逐帧 JSON 以 \n 连接），供浏览器冒烟对拍。
import { createHash } from 'node:crypto';
import { playSession } from '../src/core/session.mjs';
import { botInput } from '../src/core/bot.mjs';
import { snapshot } from '../src/core/logic.mjs';

const seed = Number(process.argv[2] || 11);
const frames = Number(process.argv[3] || 900);
const r = playSession(seed, botInput, frames);
const lines = r.frames.map((f) => JSON.stringify(snapshot(f.state)));
const h = createHash('sha256').update(lines.join('\n')).digest('hex');
console.log(`${h} seed=${seed} frames=${r.frames.length - 1} status=${r.final.status} score=${r.final.score}`);
