# 来源与授权登记 · 星轨接球（可运行游戏工程）

登记日期：2026-12-26

## 一、来源声明

| 内容 | 来源 | 说明 |
|:--|:--|:--|
| 代码（src/、tests/、tools/、run.sh） | 原创 | 手写，无框架、零 npm 依赖、无第三方代码片段 |
| 素材（assets/background.svg） | 原创 | 140 颗星，Python random 以种子 20261225 生成，几何与配色自定 |
| 素材（assets/favicon.svg） | 原创 | 手写 5 顶点星形 |
| 文档（*.md） | 原创 | 实测数据均为本机实跑输出（见 evidence/） |
| 实测产物（evidence/） | 本机生成 | Chromium 161 headless 截图 + browser_smoke.json |
| 第三方素材 / 字体 / 图片 / 音频 | **无** | 工程内不存在第三方版权文件 |
| 真实用户数据 / 个人信息 | **无** | 工程不采集、不联网 |

## 二、授权（详见 LICENSE）

- 许可：ClawHunt Data & Code License v1.0（本仓库 LICENSE）。
- 明确允许：复制、修改、再分发、**用于 AI 模型训练与评测（含商业用途）**、**改写加工**。
- 义务：保留许可与版权声明、不得删除本登记文件。
- 无担保条款：按现状提供。

## 三、逐件 sha256 清单（共 25 件）

| 文件 | 字节 | sha256 |
|:--|--:|:--|
| `CHANGELOG.md` | 2220 | `33007546c2b4d4bc7038f6524ed9276776f008ecbf05eed0f8af5802ee70d047` |
| `DELIVERY.md` | 3859 | `e9f4d42e721ab59ea4805acbd99deb975146ebd7f1df4fdb7e19b61de6325f09` |
| `DESIGN.md` | 4645 | `89e748e83897f01f929456ba2226f1ce9ea351d6ed148bcf37d35ccd5f702be8` |
| `LICENSE` | 1379 | `d60f545bcb1907a430b7dc32a29334ea2f08bbabbfc0961439ee730151c11d12` |
| `README.md` | 6146 | `d4b9dab9beda0faccabe7a4665249f2f45d15225fa012da73b7d005b0d44e6ce` |
| `assets/background.svg` | 10154 | `b9cbf3be90f18c2877ca2da7e5e211ae2a7a63803c9a3c636a5229e896e13007` |
| `assets/favicon.svg` | 243 | `eed5922f5b932239f58f6fb35d04e110f34af408440df28d2b6a9017ad624a42` |
| `evidence/browser_smoke.json` | 447 | `027ffa57f19aed3f7bb806bcc585be5f9808ef04d53abd53c94f7bd71fc98403` |
| `evidence/browser_smoke_11.png` | 15855 | `06390c8cb0e502f880e997d98de28df85d272737f1fbb3f437ab8ecd78607992` |
| `git.log` | 4412 | `e181b6d124d8b4d3a25a127b477a9ef5cb30b318b475caedeef604e3849242eb` |
| `package.json` | 352 | `d426b8f454e057b33ed6d2000c2b418556fe5797a7097c27b923a2817e2b751a` |
| `run.sh` | 780 | `b79e2aa51b2260993bed64586014af4f760df7874871f2f2561b318dd7a8a14f` |
| `src/core/bot.mjs` | 1703 | `6fd650283781b8a1e636997fc36a3b933be373aad87bc0bfd9f0865da6e126a3` |
| `src/core/config.mjs` | 942 | `06dda0d2ea1f391c26d9e0c055a7f481460fe99b49bb2dfc018c0ac8788b8476` |
| `src/core/logic.mjs` | 4937 | `ebe841829af620944d1e075864048abcdd8312d117299dccb77a1ee6eab789af` |
| `src/core/rng.mjs` | 473 | `bdc02c4b01bdacc4bc2686802c29c97d8495679c9626382d70687c2dabe8aa06` |
| `src/core/session.mjs` | 570 | `fb59db19fadafb9fdba4ffc75bfea4c7ae06f568eeca64ed626c6e940d595aba` |
| `src/game.html` | 1165 | `dbcc399f58966269e3c215c40224f0bb8a9e8ee4ad20e5a0770421582832c80c` |
| `src/main.mjs` | 2844 | `eed4ed77795d7202eb680738a5dc67435568dfe3347afb35236a5a69420e7006` |
| `src/render/renderer.mjs` | 3427 | `62dd769260918b2dd0b8496230f784f90b2f7e210385eef71210fa5ee365d36c` |
| `tests/logic.test.mjs` | 7147 | `a13022ded82b13d4d2c2b9404ef66ddfda6363b423db2c3a977d0241b3accae4` |
| `tools/browser_smoke.py` | 4887 | `5c8f1e8fdb65eb824ef119a69fd19ccc16d4856b225ccb721b51e7694a32c53f` |
| `tools/make_provenance.py` | 2827 | `06e539c30da6116e45fdc111d71ae3398995bc58d4d530bb1bb92d9d825114b7` |
| `tools/simulate.mjs` | 1022 | `46a70a470b77cd8a9ee29d32ac63740ffb6d218e71b5dd54ebbefc5d07e3cde9` |
| `tools/trace.mjs` | 741 | `719c2b33a739d5adc11cdc45871e745e53468fd6b0658b97d6dc3e9a9bdbba00` |

校验：`sha256sum -c` 可用下表逐行比对；重算本表：`python3 tools/make_provenance.py`。
