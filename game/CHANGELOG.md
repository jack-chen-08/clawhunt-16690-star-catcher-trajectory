# 改动记录 · 星轨接球（Star Catcher）

## v1.0 — 2026-12-26
- 交付版：三关数值定稿（1100/950/800 ms、65/85/110 px·s⁻¹、目标 8/10/12、每 7/6/5 出弹）。
- 逻辑层纯函数化：`step(state, input) -> state`，不读时钟、不用 `Math.random`、不碰 DOM。
- 脚本玩家 v2：3 s 前瞻 + 8 px 候选格打分 + 同分取最近（修掉 v1 的左右抖动）。
- 自检：`run.sh` 三步（15 条回归 → 6 局无头对局 → 轨迹哈希），末行固定 `RESULT: PASS|FAIL`。
- 浏览器冒烟：headless Chromium 逐帧驱动 900 帧，与 Node 侧快照 sha256 对拍一致。
- 素材：`assets/background.svg`（140 颗星，种子 20261225）、`assets/favicon.svg`，全部自建。
- 文档：`DESIGN.md`、`DELIVERY.md`、`PROVENANCE.md`、`LICENSE`、本文件、`git.log`。

## v0.9 — 2026-12-26
- 加脚本玩家前瞻打分（HORIZON 3 s）；修掉「距离惩罚量级压过得分」导致站在原地的 bug。
- 加 `tools/trace.mjs` 逐帧快照 sha256，作为跨运行时对拍的锚。

## v0.8 — 2026-12-26
- 加 `tests/logic.test.mjs` 15 条：初值、时间戳、位移夹取、掉落节奏、接星/接月/接弹、漏星、过关、全清、终局冻结、确定性、种子敏感、脚本玩家可通关、快照字段。
- 掉落节奏用例改为「首帧 66/67、其后严格每 66 帧」，规避浮点恰好等于 0 的边界歧义。

## v0.7 — 2026-12-26
- 渲染层：程序化星星/月牙/炸弹、HUD（关卡/分数/生命/连击/进度/`T xx.xx s`）、终局遮罩。
- 页面 `src/game.html` + `src/main.mjs`：60Hz 累加器、键盘/指针输入、`?capture=1` 采集钩子、`?autoplay=1` 演示。

## v0.6 — 2026-12-26
- 逻辑层：碰撞结算、生命、过关/全清、终局冻结、`snapshot()` 紧凑快照。

## v0.5 — 2026-12-26
- 工程骨架：`package.json`（ESM、零依赖）、`config.mjs`（画布/步长/玩家/关卡）、`rng.mjs`（mulberry32）、`session.mjs`（整局驱动）。

## 待办（v1.1 候选）
- 音效（首次输入后解锁 WebAudio，不进逻辑层）。
- localStorage 最高分（只影响展示，不影响确定性）。
- 移动端虚拟按键与竖屏布局。
