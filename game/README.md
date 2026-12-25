# 星轨接球 · Star Catcher（可运行游戏工程 · 休闲小品）

纯前端休闲小品：canvas 2D 渲染、60Hz 固定步长逻辑、无第三方运行时依赖、无网络请求。
**要点：逻辑层是纯函数**（`step(state, input) -> state`），同一 `seed` + 同一输入序列 ⇒ 逐帧状态逐位相同。

```bash
bash run.sh          # 一键自检：15 条逻辑回归 + 6 局无头对局 + 轨迹哈希 ⇒ 末行 RESULT: PASS
```

运行游戏（本地静态服务，二选一）：

```bash
python3 -m http.server 8099          # 然后打开 http://127.0.0.1:8099/src/game.html
# 或脚本演示：http://127.0.0.1:8099/src/game.html?seed=11&autoplay=1
```

## 第一屏：验收标准 → 用例 → 实测输出 → 复现命令

| 验收标准（原句） | 交付物/用例 | 实测输出（2026-12-26） | 复现命令 |
|:--|:--|:--|:--|
| 1. 交付一套「休闲小品·可运行游戏工程」材料并附结构/格式说明。 | `src/`、`assets/`、`git.log`、`DESIGN.md`、本 README「目录结构」+ `DELIVERY.md` 格式说明 | `bash run.sh` exit 0，末行 `RESULT: PASS` | `bash run.sh` |
| 2. 工程能运行 / 轨迹三要素可对齐 / 评审可定位到版本场景（按类别取用）。 | `src/core/logic.mjs` 纯函数、`src/core/rng.mjs` 状态化 PRNG、`git.log`（`git log --stat` 全量导出）、`tests/logic.test.mjs` 第 12–13 条 | 同 seed 900 帧快照 sha256 一致；浏览器与 Node 同为 `3f00e428…bd07d`；页面无 JS 报错 | `node tools/trace.mjs 11 900` / `python3 tools/browser_smoke.py 11 900` |
| 3. 写明可供量。 | `DELIVERY.md` §四 可供量 | 现货 1 套完整工程（3 关 / 15 条用例 / 6 个种子对局）；同类 72h 可再交 3 套 | 见 `DELIVERY.md` |
| 4. 附来源与授权说明。 | `PROVENANCE.md`（逐件 sha256 25 件）、`LICENSE` | 代码/素材/文档全原创，无第三方素材与真实数据；许可明确允许 AI 训练评测与改写加工 | `python3 tools/make_provenance.py` |

## 目录结构

```
.
├── run.sh                 一键自检（末行 RESULT: PASS|FAIL）
├── package.json           ESM 工程元数据（无依赖）
├── src/
│   ├── core/config.mjs    画布/步长/玩家/三关参数
│   ├── core/rng.mjs       mulberry32 确定性随机（状态存于 state.rngState）
│   ├── core/logic.mjs     step() 纯逻辑 + snapshot()
│   ├── core/bot.mjs       前瞻脚本玩家（只读状态，无随机无时钟）
│   ├── core/session.mjs   整局驱动器（逻辑/tests/采集共用）
│   ├── render/renderer.mjs canvas 2D 绘制（程序化，无图片依赖）
│   ├── main.mjs           固定步长累加器 + 键盘/指针输入 + 采集钩子
│   └── game.html          页面（可 hover 看 HUD：关卡/分数/生命/连击/进度/时间）
├── assets/                自建素材（background.svg、favicon.svg）
├── tests/logic.test.mjs   15 条 node:test 回归
├── tools/
│   ├── simulate.mjs       6 个种子无头对局（判终局 + 至少 1 个 all_clear）
│   ├── trace.mjs          逐帧快照 sha256（跨运行时对拍）
│   └── browser_smoke.py   headless Chromium 冒烟（真实渲染 + 对拍）
├── evidence/              实测产物（browser_smoke.json / PNG）
├── DESIGN.md              设计草案
├── DELIVERY.md            交付说明 + 可供量
├── PROVENANCE.md          来源与授权 + 文件 sha256 清单
├── CHANGELOG.md           改动记录
├── LICENSE                授权（允许 AI 训练与评测、允许改写加工）
└── git.log                版本历史导出（git log --stat）
```

## 格式说明（状态快照 / 命名 / 运行方式）

**状态快照 `snapshot(state)` 字段**（`src/core/logic.mjs`；`includeStats=true` 时多一个 `stats`）：

| 字段 | 类型 | 取值/含义 |
|:--|:--|:--|
| `frame` | int | 帧号，从 0 起；`tMs = frame * 1000/60` |
| `tMs` | number | 虚拟时间（毫秒），保留 3 位小数，等于 `round(frame*1000/60, 3)` |
| `level` | int | 关卡 1–3 |
| `score` | int | 当前得分（星星 10、月亮 25） |
| `lives` | int | 剩余生命 0–3 |
| `caught` | int | 本关已接数（过关后归零） |
| `combo` | int | 连续接住计数（接炸弹/漏星清零） |
| `playerX` | number | 接星篮中心 x（保留 2 位小数，范围 38–602） |
| `items` | array | 在场物件 `{id, type, x, y}`，`type ∈ star/moon/bomb`，x/y 保留 2 位小数 |
| `status` | string | `playing` / `game_over` / `all_clear` |
| `event` | string\|null | 本帧事件：`catch`、`miss`、`bomb`、`level_up`、`all_clear`、`game_over` 或 `null` |
| `stats` | object | 累计 `{stars, moons, bombs, missed, frames}`（仅 `includeStats=true` 时带） |

**命名规则**：源码 `src/<层>/<模块>.mjs`（`core` 纯逻辑 / `render` 绘制）；测试 `tests/<模块>.test.mjs`；工具 `tools/<动词>.mjs|py`；素材 `assets/<用途>.svg`；实测 `evidence/<检查名>.json`（截图同名 `.png`）。

**运行方式**：`bash run.sh`（自检，无网络无依赖）；游戏本体 `python3 -m http.server 8099` 后开 `src/game.html`；URL 参数 `?seed=<整数>`、`?autoplay=1`（脚本玩家演示）、`?capture=1`（暴露 `window.__game` 供采集）。

## 玩法一句话

左右移动接星篮，接住星星 +10、月亮 +25，接住炸弹或漏掉星星各掉 1 命；三关（晨星 8 / 流萤 10 / 星河 12 颗过关），3 命用完 `GAME OVER`，三关全清 `ALL CLEAR`。

## 实测摘要（2026-12-26）

- `node --test tests/*.test.mjs`：15 条全过（确定性、边界夹取、掉落节奏、接星/接弹/漏星、过关、全清、终局冻结、快照字段）。
- `node tools/simulate.mjs`：seed 7/11/23/37/41/53 六局自然终局，`all_clear` 2 局（seed 11 得分 330，seed 37 得分 345）。
- `python3 tools/browser_smoke.py 11 900`：900 帧浏览器逻辑快照 sha256 与 Node 侧完全一致，画布采样 152 种颜色，无 JS 报错。
