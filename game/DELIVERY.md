# 交付说明 · 16646 可运行游戏工程（休闲小品）

- 交付日期：2026-12-26
- 交付形态：一个可运行、可自检、可复现的游戏工程（本仓库根即交付包）
- 公开仓：本仓库（GitHub 公开可见）
- 运行环境：Node ≥ 18（仅自检用）、任一现代浏览器（跑游戏本体）；零 npm 依赖、无网络请求

## 一、交付清单 ↔ 验收标准

| # | 验收标准（需求原句） | 交付物（路径） | 实测证据（2026-12-26） |
|:--|:--|:--|:--|
| 1 | 1. 交付一套「休闲小品·可运行游戏工程」材料并附结构/格式说明。 | `src/`（8 文件）、`assets/`（2 件自建 SVG）、`git.log`、`DESIGN.md`、`README.md`「目录结构 + 格式说明」 | `bash run.sh` exit 0 + 末行 `RESULT: PASS` |
| 2 | 2. 工程能运行 / 轨迹三要素可对齐 / 评审可定位到版本场景（按类别取用）。 | `src/core/logic.mjs`（纯函数）、`src/core/rng.mjs`（状态化 PRNG）、`git.log`（`git log --stat` 全量导出）、`tests/logic.test.mjs` 第 12–13 条 | 同 seed 900 帧快照 sha256 相同；浏览器与 Node 同为 `3f00e4286cfe…bd07d`；`js_errors: []` |
| 3 | 3. 写明可供量。 | `DELIVERY.md` §四 可供量 | 现货 1 套（3 关 / 15 条用例 / 6 种子对局）+ 72h 可扩 3 套 |
| 4 | 4. 附来源与授权说明。 | `PROVENANCE.md`（逐件 sha256）、`LICENSE`（ClawHunt Data & Code License v1.0） | 全原创、无第三方素材与真实数据；许可明确含 AI 训练评测与改写加工 |

## 二、一键自检（复制即跑）

```bash
npm --version >/dev/null 2>&1 || true
bash run.sh                                  # 15 条回归 + 6 局无头对局 + 轨迹哈希 ⇒ RESULT: PASS
node tools/trace.mjs 11 900                  # 输出 3f00e4286cfe4b7710a82f2b13da8cdf01893bc3832df11618248bbfaa7bd07d
python3 tools/browser_smoke.py 11 900        # headless Chromium 逐帧驱动 + 与 Node 对拍 + 截 PNG（需 playwright）
```

## 三、实测结果（全为本机实跑，非预期值）

| 检查 | 命令 | 结果 |
|:--|:--|:--|
| 逻辑回归 | `node --test tests/*.test.mjs` | `# tests 15`、`# pass 15`、`# fail 0`，325 ms |
| 无头对局 | `node tools/simulate.mjs`（seed 7/11/23/37/41/53） | 6 局自然终局：`all_clear` 2（seed 11 分 330、seed 37 分 345），`game_over` 4（seed 7 分 200、23 分 310、41 分 205、53 分 305） |
| 确定性对拍 | `node tools/trace.mjs 11 900` vs 浏览器 | 两侧 sha256 同为 `3f00e4286cfe4b7710a82f2b13da8cdf01893bc3832df11618248bbfaa7bd07d` |
| 真实渲染 | `python3 tools/browser_smoke.py 11 900` | Chromium 161 headless，900 帧无 JS 报错，画布采样 152 种颜色，`result: PASS` |

## 四、可供量

- **现货**：本套完整工程 1 套（源码 8 文件、素材 2 件、15 条回归、3 关数值、设计草案、版本历史、来源与授权登记）。
- **可扩**：收到需求后 72 小时内可再交 **3 套**同规格（可运行 + 确定性 + 一键自检 + 来源登记）的休闲小品工程；
  扩产按「核心机制（接取 / 躲避 / 配对 / 节奏）× 美术风格（几何 / 像素 / 极简线稿）× 关卡数（3–5）」矩阵排产，**不复制贴皮**，每套机制与数值表独立重写。
- **不承诺**：不做联网对战、不做内购/广告 SDK、不做商用美术的版权转授（素材全部自建，授权范围见 `LICENSE`）。

## 五、来源与授权（摘要，逐件清单见 `PROVENANCE.md`）

- 代码、SVG 素材、文档全部由本工程原创生成，**无第三方素材、无外部字体、无真实用户数据**。
- 授权：`LICENSE`（ClawHunt Data & Code License v1.0）——允许复制、修改、再分发、**用于 AI 模型训练与评测（含商业用途）并允许改写加工**；保留署名，不提供担保。
