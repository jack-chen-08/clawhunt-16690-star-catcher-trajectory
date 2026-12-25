#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PROVENANCE.md：来源与授权登记 + 逐件 sha256 清单。"""
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "__pycache__"}
SKIP_REL = {"PROVENANCE.md"}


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
        if any(part in SKIP_DIRS for part in p.parts) or rel in SKIP_REL:
            continue
        rows.append((rel, p.stat().st_size, sha256(p)))

    lines = [
        "# 来源与授权登记 · 游玩轨迹（休闲小品）",
        "",
        "登记日期：2026-12-26",
        "",
        "## 一、来源声明",
        "",
        "| 内容 | 来源 | 说明 |",
        "|:--|:--|:--|",
        "| 画面（capture/video/*.mp4） | 我方自建工程渲染 | `game/`（16646 交付工程快照 `ef98e88`）逐帧渲染输出，全部素材自建 SVG |",
        "| 操作（capture/inputs/*.jsonl） | 确定性脚本化玩家 | `game/src/core/bot.mjs`（前瞻 3 s）逐帧输出，**非真人操作** |",
        "| 结果（capture/states/*.jsonl） | 工程逻辑层实测 | `game/src/core/logic.mjs` 纯函数 `step()` 的逐帧快照 |",
        "| 校验与采集脚本（tools/） | 原创 | 手写，无第三方代码片段 |",
        "| 采样截图（evidence/samples/） | 本机生成 | 源帧 JPEG 转 PNG，仅作肉眼抽检 |",
        "| 真人行为数据 / 个人信息 | **无** | 操作流为策略程序输出，不含任何真人数据 |",
        "| 第三方素材 / 字体 / 音频 | **无** | 仓库内不存在第三方版权文件 |",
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
        "重算本表：`python3 tools/make_provenance.py`。`capture/verification.json` 内含校验时间戳，重跑校验会变，其余文件逐字节稳定。",
        "",
    ]
    (ROOT / "PROVENANCE.md").write_text("\n".join(lines))
    print(f"PROVENANCE.md written, {len(rows)} files")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
