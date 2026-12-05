#!/usr/bin/env python3
"""
Measure objective properties of a video file for the video-virality-analyzer skill.

This script MEASURES. It does not score or judge. Judgment (is the hook good? is the
payoff delivered?) is done by Claude, using the extracted frames and these numbers,
following references/scoring-rubric.md.

What it measures
  - duration, resolution, aspect ratio, fps, audio presence
  - scene cuts (timestamps), cut rate, longest gap between cuts
  - silence (total, longest, silence in the opening)
  - overall loudness (mean/max volume)
  - low-motion runs (a flag to investigate, not a verdict: talking heads are calm)
  - key frames and a labelled contact sheet for visual inspection

What it cannot do
  - It cannot transcribe speech (no speech model is available in the sandbox).
    Ask the person for a transcript or captions to judge the spoken hook.

Usage
  python analyze_video.py VIDEO --out OUTDIR [--scene-threshold 0.3]
         [--silence-db -35] [--silence-min 0.7] [--max-frames 16]
"""
import argparse
import json
import math
import os
import re
import subprocess
import sys

try:
    import cv2
    import numpy as np
    from PIL import Image, ImageDraw
except ImportError as exc:  # pragma: no cover
    sys.exit(f"Missing dependency: {exc}. Install opencv-python, numpy, pillow.")


# --------------------------------------------------------------------------- utils
def run(cmd):
    """Run a command and return (returncode, stdout, stderr) as text."""
    p = subprocess.run(cmd, capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr


def probe(path):
    code, out, err = run([
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", path,
    ])
    if code != 0:
        sys.exit(f"ffprobe failed: {err.strip() or 'unreadable video file'}")
    data = json.loads(out)
    video = next((s for s in data.get("streams", []) if s.get("codec_type") == "video"), None)
    audio = next((s for s in data.get("streams", []) if s.get("codec_type") == "audio"), None)
    if video is None:
        sys.exit("No video stream found in this file.")

    width, height = int(video.get("width", 0)), int(video.get("height", 0))
    # Respect rotation metadata so a phone video stored sideways reports correctly.
    rotation = 0
    tags = video.get("tags", {}) or {}
    if "rotate" in tags:
        try:
            rotation = int(tags["rotate"])
        except ValueError:
            pass
    for sd in video.get("side_data_list", []) or []:
        if "rotation" in sd:
            try:
                rotation = int(sd["rotation"])
            except (ValueError, TypeError):
                pass
    if abs(rotation) % 180 == 90:
        width, height = height, width

    fps = 0.0
    rate = video.get("avg_frame_rate", "0/1")
    try:
        num, den = rate.split("/")
        fps = float(num) / float(den) if float(den) else 0.0
    except (ValueError, ZeroDivisionError):
        pass

    duration = float(data.get("format", {}).get("duration") or video.get("duration") or 0)
    return {
        "duration_s": round(duration, 2),
        "width": width,
        "height": height,
        "aspect_ratio": round(width / height, 3) if height else None,
        "orientation": "vertical" if height > width else ("horizontal" if width > height else "square"),
        "fps": round(fps, 2),
        "video_codec": video.get("codec_name"),
        "has_audio": audio is not None,
        "bit_rate_kbps": round(int(data.get("format", {}).get("bit_rate") or 0) / 1000),
    }


# --------------------------------------------------------------------------- cuts
def detect_cuts(path, threshold):
    """Scene cuts via ffmpeg's scene score. Returns a sorted list of timestamps (s)."""
    code, _, err = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", path,
        "-vf", f"select='gt(scene,{threshold})',showinfo",
        "-an", "-f", "null", "-",
    ])
    times = [float(m) for m in re.findall(r"pts_time:([0-9]+\.?[0-9]*)", err)]
    return sorted(set(round(t, 2) for t in times))


def cut_stats(cuts, duration):
    if duration <= 0:
        return {}
    boundaries = [0.0] + cuts + [duration]
    gaps = [boundaries[i + 1] - boundaries[i] for i in range(len(boundaries) - 1)]
    longest = max(gaps) if gaps else duration
    # Cuts per 10-second bucket, to show whether pacing changes across the video.
    buckets = []
    n_buckets = max(1, math.ceil(duration / 10))
    for b in range(n_buckets):
        lo, hi = b * 10, min((b + 1) * 10, duration)
        buckets.append({
            "window_s": [lo, round(hi, 1)],
            "cuts": sum(1 for c in cuts if lo <= c < hi),
        })
    return {
        "cut_count": len(cuts),
        "cuts_per_10s_overall": round(len(cuts) / duration * 10, 2),
        "first_cut_at_s": cuts[0] if cuts else None,
        "longest_gap_between_cuts_s": round(longest, 2),
        "per_10s_buckets": buckets,
    }


# --------------------------------------------------------------------------- audio
def detect_silence(path, noise_db, min_dur, duration):
    code, _, err = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", path,
        "-af", f"silencedetect=noise={noise_db}dB:d={min_dur}",
        "-vn", "-f", "null", "-",
    ])
    starts = [float(x) for x in re.findall(r"silence_start: (-?[0-9.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", err)]
    spans = []
    for i, s in enumerate(starts):
        e = ends[i] if i < len(ends) else duration  # silence running to the end
        s = max(0.0, s)
        if e > s:
            spans.append((round(s, 2), round(min(e, duration), 2)))
    total = sum(e - s for s, e in spans)
    longest = max((e - s for s, e in spans), default=0.0)
    opening = sum(max(0.0, min(e, 3.0) - s) for s, e in spans if s < 3.0)
    return {
        "threshold_db": noise_db,
        "min_silence_s": min_dur,
        "silent_spans": [{"start_s": s, "end_s": e} for s, e in spans],
        "total_silence_s": round(total, 2),
        "silence_ratio": round(total / duration, 3) if duration else None,
        "longest_silence_s": round(longest, 2),
        "silence_in_first_3s": round(opening, 2),
    }


def loudness(path):
    code, _, err = run([
        "ffmpeg", "-hide_banner", "-nostats", "-i", path,
        "-af", "volumedetect", "-vn", "-f", "null", "-",
    ])
    mean = re.search(r"mean_volume: (-?[0-9.]+) dB", err)
    peak = re.search(r"max_volume: (-?[0-9.]+) dB", err)
    return {
        "mean_volume_db": float(mean.group(1)) if mean else None,
        "max_volume_db": float(peak.group(1)) if peak else None,
    }


# --------------------------------------------------------------------------- motion
def motion_profile(path, duration, sample_fps=4.0, low_motion_thresh=1.5, min_run_s=3.0):
    """
    Mean absolute frame difference on small grayscale frames, sampled at sample_fps.
    A 'low-motion run' is a stretch where the picture barely changes. This is a flag
    to investigate (talking heads are naturally calm), not a penalty by itself.
    """
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        return {"error": "could not open video with OpenCV"}
    src_fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    step = max(1, int(round(src_fps / sample_fps)))
    diffs, times, prev, idx = [], [], None, 0
    while True:
        ok = cap.grab()
        if not ok:
            break
        if idx % step == 0:
            ok, frame = cap.retrieve()
            if not ok:
                break
            small = cv2.resize(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), (64, 112))
            if prev is not None:
                diffs.append(float(np.mean(cv2.absdiff(small, prev))))
                times.append(idx / src_fps)
            prev = small
        idx += 1
    cap.release()
    if not diffs:
        return {"error": "not enough frames to measure motion"}

    # Low-motion runs.
    runs, start = [], None
    for t, d in zip(times, diffs):
        if d < low_motion_thresh and start is None:
            start = t
        elif d >= low_motion_thresh and start is not None:
            if t - start >= min_run_s:
                runs.append((round(start, 1), round(t, 1)))
            start = None
    if start is not None and times[-1] - start >= min_run_s:
        runs.append((round(start, 1), round(times[-1], 1)))

    first3 = [d for t, d in zip(times, diffs) if t <= 3.0]
    return {
        "sample_fps": sample_fps,
        "low_motion_threshold": low_motion_thresh,
        "mean_motion": round(float(np.mean(diffs)), 2),
        "mean_motion_first_3s": round(float(np.mean(first3)), 2) if first3 else None,
        "low_motion_runs": [{"start_s": s, "end_s": e, "length_s": round(e - s, 1)} for s, e in runs],
        "longest_low_motion_run_s": round(max((e - s for s, e in runs), default=0.0), 1),
        "note": "Low motion is normal for talking-head video. Inspect frames before penalizing.",
    }


# --------------------------------------------------------------------------- frames
def pick_timestamps(duration, max_frames):
    # Dense at the start (where the hook lives), then even spacing, then the last frame.
    stamps = [0.0, 0.5, 1.0, 2.0, 3.0]
    remaining = max(0, max_frames - len(stamps) - 1)
    if remaining and duration > 4:
        span = duration - 3.0
        stamps += [3.0 + span * (i + 1) / (remaining + 1) for i in range(remaining)]
    stamps.append(max(0.0, duration - 0.3))
    stamps = sorted(set(round(t, 2) for t in stamps if t < duration))
    return stamps[:max_frames]


def extract_frames(path, out_dir, duration, max_frames):
    os.makedirs(out_dir, exist_ok=True)
    cap = cv2.VideoCapture(path)
    frames = []
    for t in pick_timestamps(duration, max_frames):
        cap.set(cv2.CAP_PROP_POS_MSEC, t * 1000)
        ok, frame = cap.read()
        if not ok:
            continue
        h, w = frame.shape[:2]
        scale = 540 / max(w, 1)
        if scale < 1:
            frame = cv2.resize(frame, (int(w * scale), int(h * scale)))
        name = f"frame_{t:07.2f}s.jpg"
        fp = os.path.join(out_dir, name)
        cv2.imwrite(fp, frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
        frames.append({"t_s": t, "file": fp})
    cap.release()
    return frames


def contact_sheet(frames, out_path, cols=4, thumb_w=240):
    if not frames:
        return None
    thumbs = []
    for f in frames:
        img = Image.open(f["file"]).convert("RGB")
        ratio = thumb_w / img.width
        img = img.resize((thumb_w, max(1, int(img.height * ratio))))
        draw = ImageDraw.Draw(img)
        label = f"{f['t_s']:.1f}s"
        draw.rectangle([0, 0, 52, 16], fill=(0, 0, 0))
        draw.text((4, 2), label, fill=(255, 255, 255))
        thumbs.append(img)
    rows = math.ceil(len(thumbs) / cols)
    cell_h = max(t.height for t in thumbs)
    sheet = Image.new("RGB", (cols * thumb_w, rows * cell_h), (20, 20, 20))
    for i, t in enumerate(thumbs):
        sheet.paste(t, ((i % cols) * thumb_w, (i // cols) * cell_h))
    sheet.save(out_path, quality=88)
    return out_path


# --------------------------------------------------------------------------- flags
def hygiene_flags(meta, audio, loud, motion):
    flags = []
    if meta["orientation"] != "vertical":
        flags.append("Not vertical: short-form feeds are 9:16. Fine for YouTube long-form.")
    if meta["height"] and min(meta["width"], meta["height"]) < 720:
        flags.append(f"Low resolution ({meta['width']}x{meta['height']}); may look soft on phones.")
    if not meta["has_audio"]:
        flags.append("No audio track. Intentional? Many viewers expect sound or captions.")
    if audio:
        if audio["silence_in_first_3s"] >= 1.5:
            flags.append(f"{audio['silence_in_first_3s']}s of silence in the first 3s: dead air in the hook window.")
        if audio["silence_ratio"] and audio["silence_ratio"] > 0.25:
            flags.append(f"{round(audio['silence_ratio'] * 100)}% of the video is silent.")
    if loud and loud.get("mean_volume_db") is not None and loud["mean_volume_db"] < -30:
        flags.append(f"Very quiet audio (mean {loud['mean_volume_db']} dB).")
    if loud and loud.get("max_volume_db") is not None and loud["max_volume_db"] >= -0.1:
        flags.append("Audio peaks at 0 dB: possible clipping.")
    if motion and motion.get("longest_low_motion_run_s", 0) >= 6:
        flags.append(f"Visually static for {motion['longest_low_motion_run_s']}s in one stretch; check for slack.")
    return flags


# --------------------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--out", default="analysis_out")
    ap.add_argument("--scene-threshold", type=float, default=0.3)
    ap.add_argument("--silence-db", type=float, default=-35)
    ap.add_argument("--silence-min", type=float, default=0.7)
    ap.add_argument("--max-frames", type=int, default=16)
    args = ap.parse_args()

    if not os.path.isfile(args.video):
        sys.exit(f"File not found: {args.video}")
    os.makedirs(args.out, exist_ok=True)

    meta = probe(args.video)
    dur = meta["duration_s"]
    if dur <= 0:
        sys.exit("Could not determine video duration.")

    cuts = detect_cuts(args.video, args.scene_threshold)
    cstats = cut_stats(cuts, dur)
    audio = detect_silence(args.video, args.silence_db, args.silence_min, dur) if meta["has_audio"] else None
    loud = loudness(args.video) if meta["has_audio"] else None
    motion = motion_profile(args.video, dur)
    frames = extract_frames(args.video, os.path.join(args.out, "frames"), dur, args.max_frames)
    sheet = contact_sheet(frames, os.path.join(args.out, "contact_sheet.jpg"))

    result = {
        "file": os.path.basename(args.video),
        "metadata": meta,
        "cuts": {"timestamps_s": cuts, "scene_threshold": args.scene_threshold, **cstats},
        "audio_silence": audio,
        "audio_loudness": loud,
        "motion": motion,
        "frames": frames,
        "contact_sheet": sheet,
        "hygiene_flags": hygiene_flags(meta, audio, loud, motion),
        "limitations": [
            "Speech is not transcribed. Ask for a transcript to judge the spoken hook and payoff.",
            "Scene-cut detection can miss soft transitions and over-count flashes or camera shake.",
            "Low motion is normal for talking-head video.",
            "These are measurements, not a virality prediction.",
        ],
    }
    out_json = os.path.join(args.out, "analysis.json")
    with open(out_json, "w") as fh:
        json.dump(result, fh, indent=2)

    # Compact human summary
    m = meta
    print(f"{result['file']}: {m['duration_s']}s, {m['width']}x{m['height']} ({m['orientation']}), {m['fps']} fps, audio={m['has_audio']}")
    first_cut = cstats.get("first_cut_at_s")
    first_txt = f"first at {first_cut}s" if first_cut is not None else "no cuts detected"
    print(f"Cuts: {cstats.get('cut_count')} ({first_txt}, longest gap between cuts {cstats.get('longest_gap_between_cuts_s')}s)")
    if audio:
        print(f"Silence: {audio['total_silence_s']}s total, longest {audio['longest_silence_s']}s, {audio['silence_in_first_3s']}s in first 3s")
    if motion and "mean_motion" in motion:
        print(f"Motion: mean {motion['mean_motion']}, longest low-motion run {motion['longest_low_motion_run_s']}s")
    for flag in result["hygiene_flags"]:
        print(f"FLAG: {flag}")
    print(f"Saved: {out_json}\nContact sheet: {sheet}")


if __name__ == "__main__":
    main()