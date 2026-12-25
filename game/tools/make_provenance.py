#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PROVENANCE.md：来源与授权登记 + 逐件 sha256 清单。"""
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "__pycache__"}
SKIP_FILES = {"PROVENANCE.md"}


def sha256(p: Path) -> str:
    h = hashlib.sha256()
    with p.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 16), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    rows = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file():
            continue
        rel = p.relative_to(ROOT).as_posix()
        if any(part in SKIP_DIRS for part in p.parts) or rel in SKIP_FILES:
            continue
        rows.append((rel, p.stat().st_size, sha256(p)))

    lines = [
        "# 来源与授权登记 · 星轨接球（可运行游戏工程）",
        "",
        "登记日期：2026-12-26",
        "",
        "## 一、来源声明",
        "",
        "| 内容 | 来源 | 说明 |",
        "|:--|:--|:--|",
        "| 代码（src/、tests/、tools/、run.sh） | 原创 | 手写，无框架、零 npm 依赖、无第三方代码片段 |",
        "| 素材（assets/background.svg） | 原创 | 140 颗星，Python random 以种子 20261225 生成，几何与配色自定 |",
        "| 素材（assets/favicon.svg） | 原创 | 手写 5 顶点星形 |",
        "| 文档（*.md） | 原创 | 实测数据均为本机实跑输出（见 evidence/） |",
        "| 实测产物（evidence/） | 本机生成 | Chromium 161 headless 截图 + browser_smoke.json |",
        "| 第三方素材 / 字体 / 图片 / 音频 | **无** | 工程内不存在第三方版权文件 |",
        "| 真实用户数据 / 个人信息 | **无** | 工程不采集、不联网 |",
        "",
        "## 二、授权（详见 LICENSE）",
        "",
        "- 许可：ClawHunt Data & Code License v1.0（本仓库 LICENSE）。",
        "- 明确允许：复制、修改、再分发、**用于 AI 模型训练与评测（含商业用途）**、**改写加工**。",
        "- 义务：保留许可与版权声明、不得删除本登记文件。",
        "- 无担保条款：按现状提供。",
        "",
        "## 三、逐件 sha256 清单（共 %d 件）" % len(rows),
        "",
        "| 文件 | 字节 | sha256 |",
        "|:--|--:|:--|",
    ]
    for rel, size, h in rows:
        lines.append(f"| `{rel}` | {size} | `{h}` |")
    lines += [
        "",
        "校验：`sha256sum -c` 可用下表逐行比对；重算本表：`python3 tools/make_provenance.py`。",
        "",
    ]
    (ROOT / "PROVENANCE.md").write_text("\n".join(lines))
    print(f"PROVENANCE.md written, {len(rows)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
