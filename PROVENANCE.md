# 来源与授权登记 · 游玩轨迹（休闲小品）

登记日期：2026-12-26

## 一、来源声明

| 内容 | 来源 | 说明 |
|:--|:--|:--|
| 画面（capture/video/*.mp4） | 我方自建工程渲染 | `game/`（16646 交付工程快照 `ef98e88`）逐帧渲染输出，全部素材自建 SVG |
| 操作（capture/inputs/*.jsonl） | 确定性脚本化玩家 | `game/src/core/bot.mjs`（前瞻 3 s）逐帧输出，**非真人操作** |
| 结果（capture/states/*.jsonl） | 工程逻辑层实测 | `game/src/core/logic.mjs` 纯函数 `step()` 的逐帧快照 |
| 校验与采集脚本（tools/） | 原创 | 手写，无第三方代码片段 |
| 采样截图（evidence/samples/） | 本机生成 | 源帧 JPEG 转 PNG，仅作肉眼抽检 |
| 真人行为数据 / 个人信息 | **无** | 操作流为策略程序输出，不含任何真人数据 |
| 第三方素材 / 字体 / 音频 | **无** | 仓库内不存在第三方版权文件 |

## 二、授权（详见 LICENSE）

- 许可：ClawHunt Data & Code License v1.0（本仓库 LICENSE）。
- 明确允许：复制、修改、再分发、**用于 AI 模型训练与评测（含商业用途）**、**改写加工**。
- 义务：保留许可与版权声明、不得删除本登记文件。
- 无担保条款：按现状提供。

## 三、逐件 sha256 清单（共 58 件）

| 文件 | 字节 | sha256 |
|:--|--:|:--|
| `CHANGELOG.md` | 1687 | `3366442762d6ddbfd2039e0426e4a94fd5209193c307ad66d052be9d8c635b20` |
| `DELIVERY.md` | 3518 | `d4806cc3e42685714cf461708753727b8115d56dd351a4bcff36563d951e7fa9` |
| `LICENSE` | 1379 | `d60f545bcb1907a430b7dc32a29334ea2f08bbabbfc0961439ee730151c11d12` |
| `README.md` | 7672 | `bc4d17108b2362146905d6ea7959444a96b8f6b589c8f9f46dfacff353f2c844` |
| `capture/inputs/session_01.jsonl` | 149412 | `625922e7827f0f9d58071a89739395c1d0a916ec161a30f1f60e732dee6f03a8` |
| `capture/inputs/session_02.jsonl` | 102957 | `edc694ed6a006dbe63af2076dbc854570f88a70f9422bf29a1e487c35676d25c` |
| `capture/inputs/session_03.jsonl` | 139594 | `4f7c26d36802ec20c96d27b9151c331a51fe3942167566fc4ad55990670b8eea` |
| `capture/states/session_01.jsonl` | 1028808 | `6422155cb66e550fc31d288d43431a59a24fcac4d6936624fae2dc4ad9f80d1b` |
| `capture/states/session_02.jsonl` | 717573 | `20fb1c1d389a04f1dd1bb3845cda25734eed659469897dbb18c301cc6e5d224d` |
| `capture/states/session_03.jsonl` | 954971 | `9a5be69fb730770a570c1eedd3d7db02bb9da7d7361aed7959cea5b769a78d2f` |
| `capture/timeline.json` | 1972 | `3393816c43037f3121a7b600e0168d680455dbd93d121a4f5be5e6b7e291d844` |
| `capture/verification.json` | 2706 | `c9a607cc33b122ba185a381aaf338653177195067213e1fe2d7a9eb8ca0b009d` |
| `capture/video/session_01.mp4` | 1036118 | `cb910c8614785d257d6a7748ee5927565b3e7daf6096b98140f0aa0ab0313da4` |
| `capture/video/session_01.tsv` | 185869 | `8e2e469206141205c84d6d258297c599f3ff1061f4d5a7ca6acee5569783b73d` |
| `capture/video/session_02.mp4` | 727543 | `22f12a0e69aa9d16129fd655167a6c3ba1fbe80e6653c32d6b75bf594e7d8a23` |
| `capture/video/session_02.tsv` | 128353 | `ac8797a10c03953f4bfd0013b1d6ec6456f45c75588409967a56c95cabc089df` |
| `capture/video/session_03.mp4` | 946492 | `b05093905cf8dd6ccb2fa273c8c5c16c8490f8286ecc60ab4b56d950fdca9e75` |
| `capture/video/session_03.tsv` | 173731 | `9988296d48717f15de7be0f0bb559136cb1a4c1b7e520220d0c82a11fdad8b91` |
| `evidence/samples/session_01_f00000.png` | 19457 | `34de596156168430dff2bb5930c0ddd3bbb84fe3863bd1c1447c2ac30acb3c3e` |
| `evidence/samples/session_01_f01182.png` | 29415 | `60d2012cdf54947030bb367494ab01e812d19cafa82e84d0e6562dfd03820d74` |
| `evidence/samples/session_01_f02364.png` | 43897 | `fd70f2a0bdde537acdaadadb8c57f3eb46fd089c631d206de6602e6ab6442bfe` |
| `evidence/samples/session_02_f00000.png` | 19457 | `34de596156168430dff2bb5930c0ddd3bbb84fe3863bd1c1447c2ac30acb3c3e` |
| `evidence/samples/session_02_f00820.png` | 30195 | `5125abe2fcace28b11dbd49f09edf8423314946101a6d76ded009a71ae09b136` |
| `evidence/samples/session_02_f01639.png` | 47555 | `cf70d3d88ea1cc0e37a3338b641eb842f0026679d12e5b5b1728b57d4fbc9f07` |
| `evidence/samples/session_03_f00000.png` | 19457 | `34de596156168430dff2bb5930c0ddd3bbb84fe3863bd1c1447c2ac30acb3c3e` |
| `evidence/samples/session_03_f01106.png` | 29768 | `09d12eedc244605e08a29338d16382d1ef9c7c532480be10cd54c4b1df23dff2` |
| `evidence/samples/session_03_f02211.png` | 43204 | `e5fb0021c53fcc93d5e379167deea9d1d30be2b57418a1a2428740894eacc14f` |
| `game/CHANGELOG.md` | 2220 | `33007546c2b4d4bc7038f6524ed9276776f008ecbf05eed0f8af5802ee70d047` |
| `game/DELIVERY.md` | 3859 | `e9f4d42e721ab59ea4805acbd99deb975146ebd7f1df4fdb7e19b61de6325f09` |
| `game/DESIGN.md` | 4645 | `89e748e83897f01f929456ba2226f1ce9ea351d6ed148bcf37d35ccd5f702be8` |
| `game/LICENSE` | 1379 | `d60f545bcb1907a430b7dc32a29334ea2f08bbabbfc0961439ee730151c11d12` |
| `game/PROVENANCE.md` | 3856 | `4b572e7518079506e82049cd287f4c02619e88aeb4cc42eb1febe03c246e82d3` |
| `game/README.md` | 6146 | `d4b9dab9beda0faccabe7a4665249f2f45d15225fa012da73b7d005b0d44e6ce` |
| `game/assets/background.svg` | 10154 | `b9cbf3be90f18c2877ca2da7e5e211ae2a7a63803c9a3c636a5229e896e13007` |
| `game/assets/favicon.svg` | 243 | `eed5922f5b932239f58f6fb35d04e110f34af408440df28d2b6a9017ad624a42` |
| `game/evidence/browser_smoke.json` | 447 | `027ffa57f19aed3f7bb806bcc585be5f9808ef04d53abd53c94f7bd71fc98403` |
| `game/evidence/browser_smoke_11.png` | 15855 | `06390c8cb0e502f880e997d98de28df85d272737f1fbb3f437ab8ecd78607992` |
| `game/git.log` | 4412 | `e181b6d124d8b4d3a25a127b477a9ef5cb30b318b475caedeef604e3849242eb` |
| `game/package.json` | 352 | `d426b8f454e057b33ed6d2000c2b418556fe5797a7097c27b923a2817e2b751a` |
| `game/run.sh` | 780 | `b79e2aa51b2260993bed64586014af4f760df7874871f2f2561b318dd7a8a14f` |
| `game/src/core/bot.mjs` | 1703 | `6fd650283781b8a1e636997fc36a3b933be373aad87bc0bfd9f0865da6e126a3` |
| `game/src/core/config.mjs` | 942 | `06dda0d2ea1f391c26d9e0c055a7f481460fe99b49bb2dfc018c0ac8788b8476` |
| `game/src/core/logic.mjs` | 4937 | `ebe841829af620944d1e075864048abcdd8312d117299dccb77a1ee6eab789af` |
| `game/src/core/rng.mjs` | 473 | `bdc02c4b01bdacc4bc2686802c29c97d8495679c9626382d70687c2dabe8aa06` |
| `game/src/core/session.mjs` | 570 | `fb59db19fadafb9fdba4ffc75bfea4c7ae06f568eeca64ed626c6e940d595aba` |
| `game/src/game.html` | 1165 | `dbcc399f58966269e3c215c40224f0bb8a9e8ee4ad20e5a0770421582832c80c` |
| `game/src/main.mjs` | 2844 | `eed4ed77795d7202eb680738a5dc67435568dfe3347afb35236a5a69420e7006` |
| `game/src/render/renderer.mjs` | 3427 | `62dd769260918b2dd0b8496230f784f90b2f7e210385eef71210fa5ee365d36c` |
| `game/tests/logic.test.mjs` | 7147 | `a13022ded82b13d4d2c2b9404ef66ddfda6363b423db2c3a977d0241b3accae4` |
| `game/tools/browser_smoke.py` | 4887 | `5c8f1e8fdb65eb824ef119a69fd19ccc16d4856b225ccb721b51e7694a32c53f` |
| `game/tools/make_provenance.py` | 2827 | `06e539c30da6116e45fdc111d71ae3398995bc58d4d530bb1bb92d9d825114b7` |
| `game/tools/simulate.mjs` | 1022 | `46a70a470b77cd8a9ee29d32ac63740ffb6d218e71b5dd54ebbefc5d07e3cde9` |
| `game/tools/trace.mjs` | 741 | `719c2b33a739d5adc11cdc45871e745e53468fd6b0658b97d6dc3e9a9bdbba00` |
| `git.log` | 5146 | `82462c955a41fd16793ad6d7d6c40c9e8ae49b00246de6a495ec9ab88a3bc295` |
| `run.sh` | 1228 | `2470a1bb2995bd34560d301f45b85cbdda5227a808cb5017e9b67c9a8bdbe91b` |
| `tools/capture_traj.py` | 7833 | `ca40a6859373a2c97c93507df50f6c822639a098b5d841d9b1912847c04ff002` |
| `tools/make_provenance.py` | 2989 | `712ca545792c6204134e2c4d471a748bb1c4d8580f8d3064b24b480de78f3b0e` |
| `tools/verify_traj.py` | 8684 | `8c18fd9abf1a0f6e29680c9db122eefeec84c08edbd310fbaf328738716ef87f` |

重算本表：`python3 tools/make_provenance.py`。`capture/verification.json` 内含校验时间戳，重跑校验会变，其余文件逐字节稳定。
