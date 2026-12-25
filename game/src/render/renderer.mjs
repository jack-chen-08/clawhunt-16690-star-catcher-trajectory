// 渲染层：只读状态、纯 canvas 2D 绘制（无图片依赖、无时间随机）。
import { WIDTH, HEIGHT, PLAYER, LEVELS } from '../core/config.mjs';

function star(ctx, x, y, r, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function moon(ctx, x, y, r) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe9a8';
  ctx.fill();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(x + r * 0.42, y - r * 0.28, r * 0.86, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function bomb(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2f45';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#ff6b6b';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + r * 0.5, y - r * 0.8);
  ctx.lineTo(x + r * 0.9, y - r * 1.5);
  ctx.strokeStyle = '#ffb347';
  ctx.stroke();
}

export function draw(ctx, s) {
  const cfg = LEVELS[s.levelIndex];

  // 背景
  const g = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(1, '#1b2350');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // 底部地线
  ctx.fillStyle = 'rgba(120,160,255,0.25)';
  ctx.fillRect(0, PLAYER.y + PLAYER.h + 6, WIDTH, 2);

  // 掉落物
  for (const it of s.items) {
    if (it.type === 'star') star(ctx, it.x, it.y, it.r, '#ffd75e');
    else if (it.type === 'moon') moon(ctx, it.x, it.y, it.r);
    else bomb(ctx, it.x, it.y, it.r);
  }

  // 接星篮
  const bx = s.playerX - PLAYER.w / 2;
  ctx.fillStyle = '#7be3c1';
  ctx.beginPath();
  ctx.roundRect(bx, PLAYER.y, PLAYER.w, PLAYER.h, 6);
  ctx.fill();
  ctx.fillStyle = '#3fbf9c';
  ctx.fillRect(bx, PLAYER.y, PLAYER.w, 3);

  // HUD
  ctx.font = '14px "DejaVu Sans Mono", monospace';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#dbe6ff';
  ctx.fillText(`LEVEL ${cfg.id} ${cfg.name}`, 12, 10);
  ctx.fillText(`SCORE ${s.score}`, 12, 28);
  ctx.fillText(`LIVES ${'●'.repeat(s.lives)}${'○'.repeat(Math.max(0, 3 - s.lives))}`, 12, 46);
  ctx.fillText(`COMBO x${s.combo}`, 12, 64);
  ctx.textAlign = 'right';
  ctx.fillText(`T ${(s.tMs / 1000).toFixed(2)}s`, WIDTH - 12, 10);
  ctx.fillText(`${s.caught}/${cfg.goal}`, WIDTH - 12, 28);
  ctx.textAlign = 'left';

  // 过关进度条
  const bw = 180;
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  ctx.fillRect(WIDTH - 12 - bw, 50, bw, 8);
  ctx.fillStyle = '#7be3c1';
  ctx.fillRect(WIDTH - 12 - bw, 50, bw * Math.min(1, s.caught / cfg.goal), 8);

  // 终局遮罩
  if (s.status !== 'playing') {
    ctx.fillStyle = 'rgba(4,8,22,0.66)';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.textAlign = 'center';
    ctx.fillStyle = s.status === 'all_clear' ? '#7be3c1' : '#ff8a8a';
    ctx.font = '28px "DejaVu Sans", sans-serif';
    ctx.fillText(s.status === 'all_clear' ? 'ALL CLEAR' : 'GAME OVER', WIDTH / 2, HEIGHT / 2 - 40);
    ctx.font = '14px "DejaVu Sans Mono", monospace';
    ctx.fillStyle = '#dbe6ff';
    ctx.fillText(`SCORE ${s.score}  LEVEL ${s.levelIndex + 1}  FRAMES ${s.frame}`, WIDTH / 2, HEIGHT / 2 + 4);
    ctx.textAlign = 'left';
  }
}
