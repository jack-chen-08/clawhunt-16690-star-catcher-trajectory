#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""轨迹件自检：三流（画面/输入/状态）计数、时间戳、帧率、丢帧率、对齐误差。

默认（无源帧）检查：计数一致、帧号连续、t_ms 严格等于 frame*1000/60、mp4 帧数与 60fps CFR。
加 --frames-dir <dir>（capture_traj.py 产出的 JPEG 源帧目录）再做**实测对齐**：
把 mp4 解码成 64x36 灰度帧，抽样帧与源帧在 ±2 帧窗口内做 MSE 取最小值，得到偏移（ms）。

阈值（超阈 exit 1）：
  max|offset_ms| <= 16.667   （60fps 一帧）
  drop_rate     <= 0.01
  coverage      >= 0.99
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
CAP = ROOT / "capture"
FPS = 60
FRAME_MS = 1000 / FPS
MAX_OFFSET_MS = 16.667
MAX_DROP = 0.01
MIN_COVERAGE = 0.99
W, H = 64, 36


def ffmeta(path: Path) -> dict:
    """本机 ffmpeg 是 imageio 的静态单文件（无 ffprobe），改从 `ffmpeg -i` 的 stderr 取元数据。"""
    p = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path)], capture_output=True, text=True)
    txt = p.stderr
    dur = 0.0
    m = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", txt)
    if m:
        dur = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3))
    fps = 0.0
    m = re.search(r"(\d+(?:\.\d+)?) fps", txt)
    if m:
        fps = float(m.group(1))
    codec, w, h = None, 0, 0
    m = re.search(r"Video: (\w+).*?, (\d+)x(\d+)", txt)
    if m:
        codec, w, h = m.group(1), int(m.group(2)), int(m.group(3))
    return {"duration": dur, "fps": fps, "codec": codec, "width": w, "height": h}


def decode_gray(path: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path),
         "-vf", f"scale={W}:{H},format=gray", "-f", "rawvideo", "-"],
        capture_output=True, check=True,
    ).stdout
    n = len(raw) // (W * H)
    return np.frombuffer(raw[: n * W * H], dtype=np.uint8).reshape(n, H, W).astype(np.float32)


def load_src_gray(fdir: Path, n: int) -> np.ndarray:
    from PIL import Image

    arr = np.zeros((n, H, W), dtype=np.float32)
    for i in range(n):
        im = Image.open(fdir / f"{i:05d}.jpg").convert("L").resize((W, H), Image.BILINEAR)
        arr[i] = np.asarray(im, dtype=np.float32)
    return arr


def check_session(sess: dict, frames_dir: Path | None) -> dict:
    sid = sess["id"]
    video = CAP / sess["video"]
    tsv = CAP / sess["video_tsv"]
    inputs_p = CAP / sess["inputs"]
    states_p = CAP / sess["states"]

    res = {"id": sid, "seed": sess["seed"], "problems": []}
    meta = ffmeta(video)
    states = [json.loads(l) for l in states_p.read_text().splitlines() if l.strip()]
    inputs = [json.loads(l) for l in inputs_p.read_text().splitlines() if l.strip()]
    tsv_rows = [l.split("\t") for l in tsv.read_text().splitlines()[1:] if l.strip()]

    n_states, n_inputs, n_tsv = len(states), len(inputs), len(tsv_rows)
    dec = decode_gray(video)
    n_video = int(dec.shape[0])
    res.update(
        frames_states=n_states, frames_inputs=n_inputs, frames_tsv=n_tsv,
        frames_video=n_video, fps=meta["fps"], codec=meta["codec"],
        width=meta["width"], height=meta["height"],
    )

    # 1) 三流计数
    if not (n_states == n_inputs + 1 == n_tsv):
        res["problems"].append(f"count mismatch states={n_states} inputs={n_inputs} tsv={n_tsv}")
    if n_video != n_states:
        res["problems"].append(f"video frames {n_video} != states {n_states}")

    # 2) 帧号连续 + 时间戳严格等于 frame*1000/60
    bad_ts = [s["frame"] for s in states if abs(s["tMs"] - s["frame"] * FRAME_MS) > 0.0015]
    if bad_ts:
        res["problems"].append(f"tMs drift on {len(bad_ts)} frames, first={bad_ts[:3]}")
    if [s["frame"] for s in states] != list(range(n_states)):
        res["problems"].append("state frames not contiguous 0..N-1")
    if [r[0].strip() for r in tsv_rows] != [str(i) for i in range(n_tsv)]:
        res["problems"].append("tsv frame column not contiguous")
    if [i["frame"] for i in inputs] != list(range(1, n_inputs + 1)):
        res["problems"].append("input frames not 1..N (input applies to transition i-1->i)")

    # 3) 帧率 / 时长
    if abs(meta["fps"] - FPS) > 0.01:
        res["problems"].append(f"fps={meta['fps']}")
    dur = float(meta.get("duration") or 0)
    exp_dur = n_states / FPS
    res["duration_s"] = round(dur, 3)
    res["duration_expected_s"] = round(exp_dur, 3)
    if abs(dur - exp_dur) > 0.05:
        res["problems"].append(f"duration {dur:.3f} != expected {exp_dur:.3f}")

    # 4) 丢帧率 / 覆盖率
    drop = max(0.0, 1.0 - n_video / max(1, n_states))
    res["drop_rate"] = round(drop, 5)
    if drop > MAX_DROP:
        res["problems"].append(f"drop_rate {drop:.4f} > {MAX_DROP}")
    covered = min(n_states, n_tsv, n_video)
    coverage = covered / max(1, n_states)
    res["coverage"] = round(coverage, 5)
    if coverage < MIN_COVERAGE:
        res["problems"].append(f"coverage {coverage:.4f} < {MIN_COVERAGE}")

    # 5) 实测对齐（需源帧）
    if frames_dir is not None and (frames_dir / sid).exists():
        src = load_src_gray(frames_dir / sid, n_states)
        n = min(len(src), len(dec))
        step = max(1, n // 400)
        idx = [i for i in range(2, n - 2, step)]
        offsets, mses, ambiguous = [], [], 0
        for i in idx:
            cand = sorted(
                ((float(((dec[i + o] - src[i]) ** 2).mean()), o) for o in (-2, -1, 0, 1, 2))
            )
            best, best_o = cand[0]
            second = cand[1][0]
            # 唯一解判据：最佳明显优于次佳（画面几乎静止时相邻帧等价，无法判定，计为 ambiguous）
            if second <= 0 or best >= 0.9 * second:
                ambiguous += 1
                continue
            offsets.append(best_o)
            mses.append(round(best, 2))
        off_ms = [o * FRAME_MS for o in offsets]
        decided = len(offsets)
        res["alignment"] = {
            "sampled_frames": len(idx),
            "decided_frames": decided,
            "ambiguous_frames": ambiguous,
            "decided_ratio": round(decided / max(1, len(idx)), 4),
            "method": "mp4 解码 64x36 灰度 vs 源帧 JPEG，±2 帧窗口 MSE；最佳须优于次佳 10% 才计为可判定",
            "zero_offset_count": offsets.count(0) if decided else 0,
            "offset_histogram": {str(k): offsets.count(k) for k in sorted(set(offsets))},
            "max_abs_offset_ms": round(max(abs(x) for x in off_ms), 3) if decided else None,
            "mean_mse": round(sum(mses) / len(mses), 2) if decided else None,
        }
        if decided == 0 or decided / max(1, len(idx)) < 0.5:
            res["problems"].append(f"decided_ratio {decided}/{len(idx)} < 0.5")
        elif max(abs(x) for x in off_ms) > MAX_OFFSET_MS:
            res["problems"].append(f"max|offset| {max(abs(x) for x in off_ms):.1f}ms > {MAX_OFFSET_MS}")

    res["ok"] = not res["problems"]
    return res


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames-dir", default="")
    ap.add_argument("--out", default="", help="结果写这里；缺省时只有给了 --frames-dir 才写 capture/verification.json")
    args = ap.parse_args()
    fdir = Path(args.frames_dir) if args.frames_dir else None

    timeline = json.loads((CAP / "timeline.json").read_text())
    results = [check_session(s, fdir) for s in timeline["sessions"]]
    ok = all(r["ok"] for r in results)
    report = {
        "verified_at_utc": subprocess.run(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"], capture_output=True, text=True).stdout.strip(),
        "thresholds": {"max_offset_ms": MAX_OFFSET_MS, "max_drop_rate": MAX_DROP, "min_coverage": MIN_COVERAGE},
        "sessions": results,
        "result": "PASS" if ok else "FAIL",
    }
    out = Path(args.out) if args.out else (CAP / "verification.json" if fdir else None)
    if out is not None:
        out.write_text(json.dumps(report, ensure_ascii=False, indent=2))
    for r in results:
        a = r.get("alignment", {})
        print(f"{r['id']}: frames={r['frames_states']} video={r['frames_video']} fps={r['fps']} "
              f"drop={r['drop_rate']} coverage={r['coverage']} "
              f"align_max={a.get('max_abs_offset_ms', '-')}ms zero={a.get('zero_offset_count', '-')}/{a.get('decided_frames', '-')} amb={a.get('ambiguous_frames', '-')}")
        for p in r["problems"]:
            print("  ✗", p)
    print("RESULT:", report["result"])
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
