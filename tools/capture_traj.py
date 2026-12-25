#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""60fps 游玩轨迹采集：headless Chromium 逐帧驱动 game/，三流落盘（画面/输入/状态）。

每帧固定步长 16.6667 ms（虚拟时钟，不看真实时间）。
  video/<sid>.mp4   30~40s / 60fps CFR
  video/<sid>.tsv   frame \t pts_ms \t jpg_sha256
  inputs/<sid>.jsonl {frame, t_ms, left, right}
  states/<sid>.jsonl 该帧状态快照（fields 同 src/core/logic.mjs snapshot()）
  timeline.json     会话清单 + 帧↔时间映射 + 采集环境

用法: python3 tools/capture_traj.py [session_id ...]
"""
import hashlib
import http.server
import json
import os
import socket
import subprocess
import sys
import threading
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CAP = ROOT / "capture"
FRAMES_ROOT = Path("/tmp/b3_16690_frames")
EXES = [
    os.environ.get("CHROME_PATH", ""),
    str(Path.home() / ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome"),
    str(Path.home() / ".cache/ms-playwright/chromium-1148/chrome-linux/chrome"),
]
FPS = 60
BATCH = 120

SESSIONS = [
    {"id": "session_01", "seed": 11, "note": "三关全清（all_clear）"},
    {"id": "session_02", "seed": 7, "note": "命用完（game_over）"},
    {"id": "session_03", "seed": 37, "note": "三关全清（all_clear，满命）"},
]


def free_port() -> int:
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):  # noqa: D401
        pass


def main() -> int:
    want = sys.argv[1:]
    sessions = [s for s in SESSIONS if not want or s["id"] in want]

    port = free_port()
    srv = http.server.ThreadingHTTPServer(
        ("127.0.0.1", port),
        lambda *a, **k: Quiet(*a, directory=str(ROOT), **k),
    )
    threading.Thread(target=srv.serve_forever, daemon=True).start()

    from playwright.sync_api import sync_playwright

    exe = next((c for c in EXES if c and Path(c).exists()), None)
    timeline = {
        "fps": FPS,
        "frame_ms": round(1000 / FPS, 4),
        "time_model": "虚拟时钟：t_ms = frame * 1000 / 60（不含真实墙钟抖动）",
        "player": "脚本化玩家（game/src/core/bot.mjs，只读状态、确定性）",
        "capture_env": "playwright chromium-1260 headless + ffmpeg libx264 CFR 60fps",
        "sessions": [],
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe, args=["--no-sandbox"])
        for sess in sessions:
            sid, seed = sess["id"], sess["seed"]
            fdir = FRAMES_ROOT / sid
            if fdir.exists():
                for f in fdir.iterdir():
                    f.unlink()
            fdir.mkdir(parents=True, exist_ok=True)

            page = browser.new_page(viewport={"width": 640, "height": 360})
            errs = []
            page.on("pageerror", lambda e: errs.append(str(e)))
            page.goto(f"http://127.0.0.1:{port}/game/src/game.html?capture=1&seed={seed}", wait_until="load")
            page.wait_for_function("window.__game !== undefined", timeout=15000)

            # 第 0 帧（未施加输入）
            init = page.evaluate(
                """() => {
                    const g = window.__game;
                    g.state = g.createState(window.__SEED__);
                    g.draw(g.ctx, g.state);
                    return {image: g.canvas.toDataURL('image/jpeg', 0.92),
                            state: g.snapshot(g.state, true)};
                }""".replace("window.__SEED__", str(seed))
            )
            frames, inputs, states = [(init["image"], init["state"])], [], [init["state"]]
            t0 = time.time()
            done = init["state"]["status"] != "playing"
            while not done:
                out = page.evaluate(
                    """(batch) => {
                        const g = window.__game;
                        const o = {images: [], inputs: [], states: [], done: false};
                        for (let i = 0; i < batch; i++) {
                            if (g.state.status !== 'playing') { o.done = true; break; }
                            const input = g.botInput(g.state);
                            g.state = g.step(g.state, input);
                            g.draw(g.ctx, g.state);
                            o.images.push(g.canvas.toDataURL('image/jpeg', 0.92));
                            o.inputs.push({frame: g.state.frame, t_ms: g.state.tMs, left: input.left, right: input.right});
                            o.states.push(g.snapshot(g.state, true));
                            if (g.state.status !== 'playing') { o.done = true; break; }
                        }
                        return o;
                    }""",
                    BATCH,
                )
                for img, inp, st in zip(out["images"], out["inputs"], out["states"]):
                    frames.append((img, st))
                    inputs.append(inp)
                    states.append(st)
                done = out["done"]
            page.close()

            # 落盘 JPEG（文件名 = 帧号，5 位补零）
            import base64

            with (CAP / "video" / f"{sid}.tsv").open("w") as tsv:
                tsv.write("frame\tpts_ms\tjpg_sha256\n")
                for i, (dataurl, _st) in enumerate(frames):
                    raw = base64.b64decode(dataurl.split(",", 1)[1])
                    (fdir / f"{i:05d}.jpg").write_bytes(raw)
                    tsv.write(f"{i}\t{round(i * 1000 / FPS, 3)}\t{hashlib.sha256(raw).hexdigest()}\n")

            with (CAP / "inputs" / f"{sid}.jsonl").open("w") as f:
                for rec in inputs:
                    f.write(json.dumps(rec, ensure_ascii=False) + "\n")
            with (CAP / "states" / f"{sid}.jsonl").open("w") as f:
                for rec in states:
                    f.write(json.dumps(rec, ensure_ascii=False) + "\n")

            mp4 = CAP / "video" / f"{sid}.mp4"
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS),
                    "-i", str(fdir / "%05d.jpg"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                    "-pix_fmt", "yuv420p", "-g", str(FPS), "-r", str(FPS),
                    "-movflags", "+faststart", str(mp4),
                ],
                check=True,
            )
            last = states[-1]
            timeline["sessions"].append(
                {
                    "id": sid,
                    "seed": seed,
                    "note": sess["note"],
                    "frames": len(frames),
                    "duration_ms": round((len(frames) - 1) * 1000 / FPS, 3),
                    "duration_s": round((len(frames) - 1) / FPS, 3),
                    "final_status": last["status"],
                    "final_score": last["score"],
                    "final_frame": last["frame"],
                    "video": f"video/{sid}.mp4",
                    "video_tsv": f"video/{sid}.tsv",
                    "inputs": f"inputs/{sid}.jsonl",
                    "states": f"states/{sid}.jsonl",
                    "inputs_count": len(inputs),
                    "states_count": len(states),
                    "js_errors": errs,
                    "capture_wall_seconds": round(time.time() - t0, 1),
                }
            )
            print(f"{sid}: frames={len(frames)} status={last['status']} score={last['score']} wall={time.time() - t0:.0f}s")
        browser.close()
    srv.shutdown()

    (CAP / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2))
    print("timeline.json written")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
