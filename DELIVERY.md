# 交付说明 · 16690 休闲小品·游玩轨迹

- 交付日期：2026-12-26
- 交付形态：3 场完整对局的 60fps 三流对齐录制（画面/操作/结果）+ 可运行工程快照 + 校验器
- 公开仓：本仓库（GitHub 公开可见）
- 环境：Python 3（校验器只用 `numpy` + `Pillow`；重录与对齐实测还需要 `playwright` + `ffmpeg`）；工程本体需要 Node ≥ 18

## 一、交付清单 ↔ 验收标准（需求原句）

| # | 验收标准 | 交付物（路径） | 实测证据（2026-12-26） |
|:--|:--|:--|:--|
| 1 | 1. 交付一套「休闲小品·游玩轨迹」材料并附结构/格式说明。 | `capture/video/*.mp4`（3 个）、`capture/video/*.tsv`（3 个）、`capture/inputs/*.jsonl`（3 个）、`capture/states/*.jsonl`（3 个）、`capture/timeline.json`、`README.md` §格式说明 | 6217 帧 / 103.62 s；`bash run.sh` exit 0 |
| 2 | 2. 工程能运行 / 轨迹三要素可对齐 / 评审可定位到版本场景（按类别取用）。 | `game/`（16646 工程快照 `ef98e88`）、`capture/verification.json`、`tools/verify_traj.py` | 丢帧率 0.0、覆盖 1.0、最大对齐偏移 0.0 ms；`game/` 内 `bash run.sh` 15 条用例全过 |
| 3 | 3. 写明可供量。 | 本文件 §四 | 现货 3 场 6217 帧；72h 可再交 9 场 |
| 4 | 4. 附来源与授权说明。 | `PROVENANCE.md`、`LICENSE` | 全自建 + 脚本玩家，无第三方素材/无真人数据 |

## 二、一键自检（复制即跑）

```bash
bash run.sh                                  # 结构检查 + 工程回归 ⇒ 末行 RESULT: PASS
python3 tools/verify_traj.py                 # 只看轨迹结构（计数/时间戳/帧率/丢帧率/覆盖）
python3 tools/verify_traj.py --frames-dir /tmp/b3_16690_frames   # 加实测对齐（需先跑 capture_traj.py）
cd game && bash run.sh                       # 工程本体：15 条逻辑回归 + 6 局无头对局
```

## 三、成交数字（全部来自 `capture/verification.json`，可复算）

| 会话 | seed | 帧数 | 时长 | 终局 | 得分 | 丢帧率 | 覆盖 | 可判定帧 / 最大偏移 |
|:--|--:|--:|--:|:--|--:|--:|--:|:--|
| session_01 | 11 | 2365 | 39.42 s | all_clear | 330 | 0.0 | 1.0 | 433 / 0.0 ms |
| session_02 | 7 | 1640 | 27.33 s | game_over | 200 | 0.0 | 1.0 | 373 / 0.0 ms |
| session_03 | 37 | 2212 | 36.87 s | all_clear | 345 | 0.0 | 1.0 | 402 / 0.0 ms |

## 四、可供量

- **现货**：3 场 6217 帧（103.62 s）三流对齐录制，含 2 场 `all_clear`、1 场 `game_over`，覆盖三关全部关卡与终局态。
- **可扩**：采集器已脚本化（`tools/capture_traj.py`），**3 局/天、72 小时内可再交 9 场**（约 1.8 万帧 / 约 5 分钟成片）；
  如需真人轨迹，把输入源从 `bot.mjs` 换成真人按键流即可，格式与对齐契约不变（仍在 72h 内出 9 场量级）。
- **不承诺**：不含真人的**语音/摄像头/眼动**等其它模态；不做联网多人对局轨迹；不交付无授权素材。

## 五、来源与授权（摘要，逐件清单见 `PROVENANCE.md`）

- 画面：我方自建工程（`game/`，16646 交付工程快照 `ef98e88`）渲染输出，全部素材自建 SVG，无第三方图片/字体。
- 操作：**确定性脚本化玩家（bot）** 逐帧输出，非真人操作；不含任何真人行为数据或个人信息。
- 授权：`LICENSE`（ClawHunt Data & Code License v1.0）——允许 **AI 模型训练与评测（含商业）**、允许**改写加工**，保留署名与来源登记。
