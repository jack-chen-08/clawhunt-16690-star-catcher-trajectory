# 星轨接球 · 游玩轨迹（休闲小品 · 三场 60fps 三流对齐录制）

本仓库交付 **16690「休闲小品·游玩轨迹」**：3 场完整对局的 60fps 录制（画面 / 操作 / 结果三流逐帧对齐），
外加可运行工程快照（`game/`）与自检脚本——**把仓库拉到本地即可复算全部数字**。

```bash
bash run.sh    # 轨迹自检（计数/时间戳/帧率/丢帧率/对齐）+ 工程回归；末行 RESULT: PASS
```

## 第一屏：验收标准 → 交付物 → 实测输出 → 复现命令

| 验收标准（需求原句） | 交付物 | 实测输出（2026-12-26） | 复现命令 |
|:--|:--|:--|:--|
| 1. 交付一套「休闲小品·游玩轨迹」材料并附结构/格式说明。 | `capture/`（3×mp4 + 3×tsv + 3×inputs + 3×states + `timeline.json`）、本 README §格式说明、`game/` | 3 场共 **6217 帧**（2365 + 1640 + 2212），总时长 103.62 s | `bash run.sh` |
| 2. 工程能运行 / 轨迹三要素可对齐 / 评审可定位到版本场景（按类别取用）。 | `game/`（16646 工程快照 `ef98e88`）、`capture/verification.json`、`timeline.json` 中 `seed`/`final_*` | 三流计数一致（states = tsv = video，inputs = states−1）；`tMs = frame*1000/60` 零漂移；丢帧率 0.0、覆盖 1.0；对齐实测最大偏移 0.0 ms（可判定帧 433/373/402 全部 0 偏移） | `python3 tools/verify_traj.py` |
| 3. 写明可供量。 | `DELIVERY.md` §四 可供量 | 现货 3 场 6217 帧（含 2 场 all_clear、1 场 game_over）；72h 可再交 9 场（3 局/天 × 3 天） | 见 `DELIVERY.md` |
| 4. 附来源与授权说明。 | `PROVENANCE.md`（逐件 sha256）、`LICENSE` | 画面与操作由我方自建工程 + 脚本化玩家生成，无第三方素材、无真人隐私、无真实生产数据 | `python3 tools/make_provenance.py` |

## 一、目录结构

```
.
├── run.sh                     一键自检（结构检查 + 工程回归）；末行 RESULT: PASS|FAIL
├── capture/
│   ├── timeline.json          会话清单 + 帧↔时间映射 + 采集环境（真源索引）
│   ├── verification.json      自检实测结果（本次 2026-12-26，PASS）
│   ├── video/session_0N.mp4   640×360 / 60fps CFR / H.264 yuv420p（faststart）
│   ├── video/session_0N.tsv   frame \t pts_ms \t 源帧 jpg_sha256（画面流索引）
│   ├── inputs/session_0N.jsonl  操作流（每行一次输入，帧 1..N）
│   └── states/session_0N.jsonl  结果流（每行该帧状态快照，含 stats）
├── evidence/samples/          3 场 × 首帧/中帧/末帧 PNG（肉眼抽检用）
├── tools/
│   ├── capture_traj.py        采集器（Playwright headless + ffmpeg）
│   └── verify_traj.py         校验器（结构性检查 + 对齐实测）
├── game/                      可运行工程快照（= 16646 交付工程，提交 ef98e88）
├── DELIVERY.md                交付说明 + 实测表 + 可供量
├── PROVENANCE.md              来源与授权登记 + 逐件 sha256
├── CHANGELOG.md               改动记录
└── LICENSE                    ClawHunt Data & Code License v1.0（含 AI 训练评测授权）
```

## 二、格式说明（三要素怎么对齐）

**核心契约：帧号即主键。** 三流都用同一个 0 起的整数帧号索引，`t_ms = frame × 1000 / 60`（虚拟时钟，无墙钟抖动）
⇒ 第 i 帧画面 ↔ 第 i 帧状态 ↔ 产生它的第 i 次操作，一一对应，不需要插值或估计。

| 流 | 文件 | 每行/每帧字段 | 说明 |
|:--|:--|:--|:--|
| 画面 | `video/session_0N.mp4` | 第 i 个解码帧 = 状态帧 i | 60fps CFR，H.264 yuv420p，640×360，faststart（可网内秒开、可逐帧解码） |
| 画面索引 | `video/session_0N.tsv` | `frame`、`pts_ms`、`jpg_sha256` | `pts_ms = round(frame*1000/60, 3)`；sha256 是编码前该帧 JPEG 的哈希，可核对「mp4 第 i 帧确实是哪张源帧」 |
| 操作 | `inputs/session_0N.jsonl` | `{frame, t_ms, left, right}` | 一行一次输入；`frame=i` 表示这次输入产生了第 i 帧（由第 i−1 帧推进）⇒ 文件行数 = 帧数 − 1 |
| 结果 | `states/session_0N.jsonl` | `frame`、`tMs`、`level`、`score`、`lives`、`caught`、`combo`、`playerX`、`items[]`、`status`、`event`、`stats` | 每帧一行，字段定义与真源 `game/src/core/logic.mjs` `snapshot()` 一致 |
| 索引 | `capture/timeline.json` | `fps`、`frame_ms`、`sessions[]`（`id`/`seed`/`frames`/`duration_ms`/`final_status`/`final_score`/各流路径） | 唯一的会话注册表，校验器只读这里 |

**`stats` 字段**：`{stars, moons, bombs, missed, frames}` 累计计数；**`status`** 取值 `playing` / `all_clear` / `game_over`（末帧必为终局态）。

**为什么可复现**：逻辑层 `game/src/core/logic.mjs` 是纯函数（不读时钟、不用 `Math.random`、不碰 DOM），
随机数状态存在 `state.rngState` 里；`inputs/*.jsonl` 是确定性脚本玩家（`game/src/core/bot.mjs`，前瞻 3 s）逐帧输出的，
所以给定 `seed` + 输入序列，`node game/tools/trace.mjs <seed> <frames>` 能复算出与 `states/*.jsonl` 一致的逐帧状态。

## 三、三场会话（真源 `capture/timeline.json`）

| 会话 | seed | 帧数 | 时长 | 终局 | 得分 | 备注 |
|:--|--:|--:|--:|:--|--:|:--|
| `session_01` | 11 | 2365 | 39.42 s | `all_clear` | 330 | 三关全清 |
| `session_02` | 7 | 1640 | 27.33 s | `game_over` | 200 | 第 2 关命用完 |
| `session_03` | 37 | 2212 | 36.87 s | `all_clear` | 345 | 三关全清，满命 |

玩家标注：**脚本化玩家（bot）**，非真人操作——操作流是确定性策略输出，不含人类反应时噪声。
（要真人轨迹：同一采集器换输入源即可重录，格式不变。）

## 四、实测结果（2026-12-26，`capture/verification.json`）

| 检查项 | 阈值 | session_01 | session_02 | session_03 |
|:--|:--|--:|--:|--:|
| 帧数 states / tsv / video | 三者相等 | 2365 / 2365 / 2365 | 1640 / 1640 / 1640 | 2212 / 2212 / 2212 |
| inputs 行数 | = states − 1 | 2364 | 1639 | 2211 |
| mp4 帧率 / 编码 | 60fps / h264 | 60.0 / h264 | 60.0 / h264 | 60.0 / h264 |
| 丢帧率 | ≤ 0.01 | 0.0 | 0.0 | 0.0 |
| 三流覆盖率 | ≥ 0.99 | 1.0 | 1.0 | 1.0 |
| 对齐抽样（每 ~6 帧） | — | 473 帧 | 409 帧 | 442 帧 |
| 可判定帧 | ≥ 抽样的 50% | 433（91.5%） | 373（91.2%） | 402（90.9%） |
| 最大偏移 | ≤ 16.667 ms | 0.0 ms | 0.0 ms | 0.0 ms |
| 0 偏移帧 | — | 433/433 | 373/373 | 402/402 |

「可判定帧」说明：画面几乎静止时相邻帧互为等价，MSE 无法判定（计 ambiguous，不参与偏移统计）。
判定规则：mp4 解码成 64×36 灰度帧，与源帧在 ±2 帧窗口内比 MSE，**最佳须优于次佳 10%** 才算可判定。

## 五、复算命令

```bash
bash run.sh                                                        # 全套自检 ⇒ RESULT: PASS
python3 tools/verify_traj.py                                       # 只跑结构检查（不需要源帧）
python3 tools/capture_traj.py && python3 tools/verify_traj.py \
    --frames-dir /tmp/b3_16690_frames                              # 重录 + 对齐实测（约 40 秒）
cd game && bash run.sh                                             # 工程回归：15 条用例 + 6 局无头对局
```

采集环境：Playwright Chromium 161（headless，`--no-sandbox`）+ ffmpeg（libx264，`-crf 18`，`-g 60`，CFR 60fps）。
采集耗时：session_01 14 s / session_02 10 s / session_03 13 s（逐帧 `toDataURL` 出 JPEG，再由 ffmpeg 封装）。
