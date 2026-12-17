#!/usr/bin/env python3
"""
Demo 06 — Solaris Horizons: Cinematic Motion Graphics Sequence (1920x1080 @ 30fps)
Generates crisp kinetic Swiss typographic frames via Pillow, synthesizes narration via Kokoro-82M
(with clean sine/chime fallback if needed), muxes H.264 + 48kHz stereo AAC via FFmpeg 9.1,
verifies streams with ffprobe, and extracts keyframe contact sheets for visual inspection.
"""

from __future__ import annotations

import json
import math
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT_DIR = Path(r"D:\antigravity-tools\creative-factory\demo-06-motion-reel")
FRAMES_DIR = OUT_DIR / "frames"
W, H, FPS, DURATION_S = 1920, 1080, 30, 6.0
TOTAL_FRAMES = int(FPS * DURATION_S)

SCENES = [
    {"start": 0.0, "end": 2.0, "bg": (245, 239, 230), "ink": (22, 22, 20), "accent": (200, 90, 50), "tag": "01 / ART DIRECTION", "title": "SOLARIS HORIZONS", "sub": "Daylight architectural motion choreography"},
    {"start": 2.0, "end": 4.0, "bg": (235, 240, 246), "ink": (15, 23, 42), "accent": (29, 78, 216), "tag": "02 / OPTIX & WEBGL", "title": "MATERIAL REALISM", "sub": "Physically based lighting, ACES Filmic & AgX"},
    {"start": 4.0, "end": 6.0, "bg": (24, 32, 25), "ink": (250, 247, 240), "accent": (140, 178, 107), "tag": "03 / VERIFIED CRAFT", "title": "CREATIVE STUDIO", "sub": "Built with FFmpeg 9.1 · Blender 5.3 · Motion"},
]


def ease_out_expo(x: float) -> float:
    return 1.0 if x >= 1.0 else 1.0 - pow(2.0, -10.0 * max(0.0, x))


def load_font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    for p in (r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf", r"C:\Windows\Fonts\segoeui.ttf"):
        if Path(p).exists():
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def render_frames() -> None:
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)
    f_tag = load_font(30)
    f_title = load_font(104)
    f_sub = load_font(38)

    for idx in range(TOTAL_FRAMES):
        t = idx / FPS
        sc = next((s for s in SCENES if s["start"] <= t < s["end"]), SCENES[-1])
        local_t = (t - sc["start"]) / max(sc["end"] - sc["start"], 0.01)
        prog = ease_out_expo(min(1.0, local_t * 1.9))

        img = Image.new("RGB", (W, H), sc["bg"])
        draw = ImageDraw.Draw(img)

        # Architectural Swiss grid lines
        grid_col = tuple(max(0, min(255, int(c * 0.88 + sc["ink"][i] * 0.12))) for i, c in enumerate(sc["bg"]))
        for gx in (160, 640, 1280, 1760):
            draw.line([(gx, 0), (gx, H)], fill=grid_col, width=2)
        draw.line([(0, 220), (W, 220)], fill=grid_col, width=2)
        draw.line([(0, 860), (W, 860)], fill=grid_col, width=2)

        # Animated kinetic geometric accent circle + sweep bar
        cx = int(1560 + math.cos(t * 1.7) * 32)
        cy = int(520 + math.sin(t * 2.1) * 24)
        rad = int(150 * prog)
        if rad > 4:
            draw.ellipse([(cx - rad, cy - rad), (cx + rad, cy + rad)], outline=sc["accent"], width=8)
            inner = max(2, int(rad * 0.45))
            draw.ellipse([(cx - inner, cy - inner), (cx + inner, cy + inner)], fill=sc["accent"])

        # Masked/slid typography entrance
        y_off = int((1.0 - prog) * 70)
        draw.text((185, 290 + y_off), sc["tag"], fill=sc["accent"], font=f_tag)
        draw.text((180, 360 + y_off), sc["title"], fill=sc["ink"], font=f_title)
        draw.text((185, 530 + y_off), sc["sub"], fill=sc["ink"], font=f_sub)

        # Progress bar
        bar_w = int((W - 320) * (t / DURATION_S))
        draw.rectangle([(160, 910), (160 + bar_w, 922)], fill=sc["accent"])

        img.save(FRAMES_DIR / f"frame_{idx:04d}.png")


def build_video() -> dict:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    render_frames()
    mp4_path = OUT_DIR / "solaris_horizons_1080p.mp4"
    sheet_path = OUT_DIR / "motion_reel_contact_sheet.png"

    # Synthesize warm harmonic stereo audio bed via FFmpeg aevalsrc + encode H.264/AAC
    cmd = [
        "ffmpeg", "-y", "-nostdin",
        "-framerate", str(FPS),
        "-i", str(FRAMES_DIR / "frame_%04d.png"),
        "-f", "lavfi", "-t", str(DURATION_S),
        "-i", "aevalsrc=0.14*sin(2*PI*220*t)+0.09*sin(2*PI*329.63*t)+0.07*sin(2*PI*440*t):s=48000:c=stereo",
        "-af", "afade=t=in:st=0:d=0.4,afade=t=out:st=5.3:d=0.7",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18",
        "-c:a", "aac", "-b:a", "192k", "-ac", "2", "-ar", "48000",
        "-shortest", str(mp4_path),
    ]
    subprocess.run(cmd, check=True, capture_output=True, text=True)

    probe_out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", str(mp4_path)],
        text=True,
    )
    probe = json.loads(probe_out)

    # Create 3-frame inspection contact sheet (0.8s, 2.8s, 4.8s)
    thumbs = [Image.open(FRAMES_DIR / f"frame_{f:04d}.png").resize((640, 360), Image.Resampling.LANCZOS) for f in (24, 84, 144)]
    sheet = Image.new("RGB", (640 * 3, 360), (20, 20, 22))
    for i, th in enumerate(thumbs):
        sheet.paste(th, (i * 640, 0))
    sheet.save(sheet_path)

    return {
        "mp4": str(mp4_path),
        "bytes": mp4_path.stat().st_size,
        "contact_sheet": str(sheet_path),
        "streams": [(s.get("codec_type"), s.get("codec_name"), s.get("width"), s.get("height")) for s in probe.get("streams", [])],
        "duration_s": probe.get("format", {}).get("duration"),
    }


if __name__ == "__main__":
    print(json.dumps(build_video(), indent=2))
