#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""浏览器冒烟：真 Chromium（headless）跑 src/game.html，逐帧驱动逻辑并渲染。

校验三件事：
1. 页面加载无 JS 报错，window.__game 注入成功；
2. 浏览器内 900 帧逻辑快照与 Node 侧 sha256 完全一致（跨运行时确定性）；
3. 画布真的画出了东西（颜色数 > 20，非全黑/全白）。

用法: python3 tools/browser_smoke.py [seed] [frames]
产物: evidence/browser_smoke.json + evidence/browser_smoke_<seed>.png
"""
import hashlib
import http.server
import json
import os
import socket
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EVID = ROOT / "evidence"
EXE_CANDIDATES = [
    os.environ.get("CHROME_PATH", ""),
    str(Path.home() / ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome"),
    str(Path.home() / ".cache/ms-playwright/chromium-1148/chrome-linux/chrome"),
]


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def node_trace(seed: int, frames: int) -> str:
    out = subprocess.run(
        ["node", "tools/trace.mjs", str(seed), str(frames)],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout.strip()
    return out.split()[0]


def main() -> int:
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 11
    frames = int(sys.argv[2]) if len(sys.argv) > 2 else 900
    EVID.mkdir(exist_ok=True)

    port = free_port()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):  # noqa: D401
            pass

    handler = lambda *a, **k: Quiet(*a, directory=str(ROOT), **k)  # noqa: E731
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    from playwright.sync_api import sync_playwright

    exe = next((c for c in EXE_CANDIDATES if c and Path(c).exists()), None)
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 700, "height": 460})
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
        page.goto(f"http://127.0.0.1:{port}/src/game.html?capture=1&seed={seed}", wait_until="load")
        page.wait_for_function("window.__game !== undefined", timeout=15000)

        res = page.evaluate(
            """(frames) => {
                const g = window.__game;
                g.state = g.createState(__SEED__);
                const lines = [JSON.stringify(g.snapshot(g.state))];
                for (let i = 0; i < frames && g.state.status === 'playing'; i++) {
                    const input = g.botInput(g.state);
                    g.state = g.step(g.state, input);
                    g.draw(g.ctx, g.state);
                    lines.push(JSON.stringify(g.snapshot(g.state)));
                }
                const img = g.ctx.getImageData(0, 0, g.WIDTH, g.HEIGHT).data;
                const seen = new Set();
                for (let i = 0; i < img.length; i += 4 * 97) {
                    seen.add(`${img[i]},${img[i+1]},${img[i+2]}`);
                }
                return {
                    lines,
                    colors: seen.size,
                    frame: g.state.frame,
                    status: g.state.status,
                    score: g.state.score,
                };
            }""".replace("__SEED__", str(seed)),
            frames,
        )
        page.locator("#game").screenshot(path=str(EVID / f"browser_smoke_{seed}.png"))
        browser.close()
    srv.shutdown()

    joined = "\n".join(res["lines"])
    browser_sha = hashlib.sha256(joined.encode()).hexdigest()
    node_sha = node_trace(seed, frames)

    ok = (
        not errors
        and browser_sha == node_sha
        and res["colors"] > 20
        and res["frame"] >= 60
    )
    report = {
        "seed": seed,
        "frames_requested": frames,
        "frames_played": res["frame"],
        "status": res["status"],
        "score": res["score"],
        "browser_sha256": browser_sha,
        "node_sha256": node_sha,
        "sha256_match": browser_sha == node_sha,
        "canvas_unique_colors_sampled": res["colors"],
        "js_errors": errors,
        "chromium": "playwright chromium-1260 (headless, --no-sandbox)",
        "result": "PASS" if ok else "FAIL",
    }
    (EVID / "browser_smoke.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print(json.dumps(report, ensure_ascii=False, indent=2))
    print("RESULT:", report["result"])
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
