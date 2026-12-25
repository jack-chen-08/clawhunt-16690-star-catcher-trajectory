# 改动记录 · 16690 游玩轨迹

## v1.0 — 2026-12-26
- 三场 60fps 采集：session_01（seed 11，2365 帧，all_clear）、session_02（seed 7，1640 帧，game_over）、session_03（seed 37，2212 帧，all_clear），共 6217 帧 / 103.62 s。
- 三流落盘：`video/*.mp4`（H.264 yuv420p CFR60 faststart）+ `*.tsv`（帧号/时间/源帧 sha256）、`inputs/*.jsonl`、`states/*.jsonl`、`timeline.json`。
- 校验器 `tools/verify_traj.py`：计数/帧号连续/时间戳零漂移/60fps/丢帧率/覆盖率 + 可选实测对齐（`--frames-dir`）。
- 对齐实测：可判定帧 433 / 373 / 402，全部 0 偏移，最大偏移 0.0 ms；标为 ambiguous 的静止帧 40 / 36 / 40 不参与统计（最佳须优于次佳 10%）。
- 工程快照 `game/` = 16646 交付工程提交 `ef98e88`。

## v0.9 — 2026-12-26
- 对齐判据从「MSE 取最小」改为「最佳须优于次佳 10% 才判定」：静止帧相邻帧等价会把 0 偏移读成 ±2 帧误报（修掉 3 个 session 的 33.3 ms 假报警）。
- 本机 ffmpeg 是 imageio 静态单文件、无 ffprobe ⇒ 元数据改从 `ffmpeg -i` 的 stderr 解析，帧数用解码计数。

## v0.8 — 2026-12-26
- 采集器 `tools/capture_traj.py`：Playwright headless 逐帧 `step/draw/toDataURL`，批量 120 帧回传，ffmpeg 封装。
- 虚拟时钟 `t_ms = frame * 1000 / 60`，与墙钟解耦。

## 已知取舍
- 操作流来自**脚本化玩家**（确定性策略），不含真人反应时噪声；要真人轨迹换输入源即可，格式不变。
- 静止段（开局 1 s 内、终局遮罩后）画面近似不变，对齐判定退化为 ambiguous，会如实计入并将比例报出。
