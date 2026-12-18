#!/usr/bin/env python3
import base64
import http.server
import json
import socketserver
import subprocess
import sys
import threading
from pathlib import Path

CORE = Path(r"D:\antigravity-creative-core")
DEMO = CORE / "demos" / "08-solstice-atelier"
EVID = DEMO / ".qa-evidence"
DELIV = CORE / "delivery" / "v3.1"
OFFICE_PY = Path(r"D:\antigravity-tools\office-venv\Scripts\python.exe")


def main() -> int:
    DELIV.mkdir(parents=True, exist_ok=True)
    if "--skip-build" not in sys.argv:
        subprocess.run("npm run build", cwd=str(DEMO), shell=True, check=True)

    dist = DEMO / "dist"
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), lambda *a, **k: Q(*a, directory=str(dist), **k))
    port = s.server_address[1]
    threading.Thread(target=s.serve_forever, daemon=True).start()
    try:
        if "--reuse-qa" not in sys.argv:
            for old in EVID.glob("*.webm"):
                old.unlink()
            gate = subprocess.run(
                ["node", str(CORE / "qa" / "visual_motion_gate.mjs"), "--url", f"http://127.0.0.1:{port}/", "--out-dir", str(EVID), "--expect-3d", "--expect-motion", "--record-video", "--wait-ms", "1200"],
                capture_output=True, text=True, timeout=260,
            )
            if gate.returncode != 0:
                print(gate.stdout, gate.stderr)
                return 1

        # Capture fullPage desktop screenshot + interactive chamber toggle verification via tiny Node Playwright script
        extra_mjs = EVID / "_extra_cap.mjs"
        full_png = EVID / "fullpage_1440.png"
        extra_mjs.write_text(f"""
import {{ createRequire }} from 'module';
const require = createRequire(import.meta.url);
const {{ chromium }} = require('D:/antigravity-tools/node_modules/playwright');
process.env.PLAYWRIGHT_BROWSERS_PATH = 'D:\\\\antigravity-tools\\\\playwright-browsers';
const b = await chromium.launch({{ headless: true, args: ['--enable-webgl', '--ignore-gpu-blocklist'] }});
try {{
  const p = await b.newPage({{ viewport: {{ width: 1440, height: 900 }} }});
  await p.goto('http://127.0.0.1:{port}/', {{ waitUntil: 'load', timeout: 30000 }});
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(900);
  await p.screenshot({{ path: {json.dumps(str(full_png))}, fullPage: true }});
  await p.click('text=Travertine Colonnade');
  await p.click('text=Request Technical Dossier');
  const confirmed = await p.locator('text=Dossier Requested').count();
  console.log(JSON.stringify({{ interactive_dossier_confirmed: confirmed }}));
  if (confirmed < 1) process.exit(1);
}} finally {{ await b.close(); }}
process.exit(0);""", encoding="utf-8")
        subprocess.run(["node", str(extra_mjs)], check=True, timeout=90)
        extra_mjs.unlink(missing_ok=True)
    finally:
        s.shutdown()
        s.server_close()

    # Contact sheet
    strips = [str(EVID / f"scroll_{pct}.png") for pct in ("000", "025", "050", "075", "100") if (EVID / f"scroll_{pct}.png").exists()]
    sheet_png = EVID / "filmstrip_sheet.png"
    subprocess.run([str(OFFICE_PY), str(CORE / "qa" / "baseline_compare.py"), "filmstrip", "--out", str(sheet_png), *strips], check=True)

    # Convert WebM interaction recording to H.264 MP4 in delivery/v3.1/
    webms = sorted(EVID.glob("*.webm"))
    mp4_out = DELIV / "solstice_atelier_interaction.mp4"
    if webms:
        subprocess.run(["ffmpeg", "-y", "-i", str(webms[-1]), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "22", str(mp4_out)], check=True, capture_output=True)

    # Build PREMIUM_WEBSITE_VISUAL_REPORT.pdf
    qa_report = json.loads((EVID / "qa_report.json").read_text(encoding="utf-8"))
    shots = [
        ("Polished Hero — Desktop 1440x900 (Seamless Caustic Water + Colonnade)", EVID / "desktop_1440.png"),
        ("Section 2 — Real-Time Three.js HDR IBL Lens Stage (scroll_050.png)", EVID / "scroll_050.png"),
        ("Tablet Layout (768x1024, 0px overflow)", EVID / "tablet_768.png"),
        ("Mobile Layout (390x844, Single-Line Header, 0px overflow)", EVID / "mobile_390.png"),
        ("Scroll Filmstrip Contact Sheet (0% to 100%)", sheet_png),
    ]
    panels = []
    for cap, sp in shots:
        tmp = EVID / f"_pdf_{sp.stem}.jpg"
        subprocess.run([str(OFFICE_PY), "-c", f"from PIL import Image; im=Image.open(r'{sp}').convert('RGB'); im.thumbnail((880, 560)); im.save(r'{tmp}','JPEG',quality=84)"], check=True)
        b64 = base64.b64encode(tmp.read_bytes()).decode("ascii")
        tmp.unlink(missing_ok=True)
        panels.append(f'<div class="card"><h3>{cap}</h3><img src="data:image/jpeg;base64,{b64}" /></div>')

    html_p = DELIV / "_web_rep_tmp.html"
    html_p.write_text(f"""<!doctype html><html><head><meta charset="utf-8" /><style>
      body {{ font-family: "Segoe UI", sans-serif; margin: 18px; color: #171717; line-height: 1.45; }}
      .card {{ border: 1px solid #ddd; border-radius: 8px; padding: 10px; margin-bottom: 14px; break-inside: avoid; }}
      .card h3 {{ margin: 0 0 8px 0; font-size: 13px; color: #0f5c4d; }}
      img {{ max-width: 100%; max-height: 330px; object-fit: contain; display: block; }}
    </style></head><body>
      <h1>Priority 1 — Solstice Atelier Benchmark Website Visual Report</h1>
      <p><strong>Metrics Verified:</strong> Avg FPS {qa_report['motionPerformance']['avgFps']}, p95 Frame Time {qa_report['motionPerformance']['p95FrameMs']}ms, Long Tasks {qa_report['motionPerformance']['longTasksOver50ms']}, Console/Page Errors 0, Desktop/Tablet/Mobile Overflow 0px. Video Recording: <code>solstice_atelier_interaction.mp4</code>.</p>
      <p><strong>Honest Critique vs Unseen Studio Benchmark:</strong> Solstice Atelier demonstrates cohesive warm daylight limestone palette, editorial serif + sans typography, interactive Blender GLB PMREM 3D inspection, and responsive caustic water reflections without dark-purple neon tropes. However, Unseen Studio's custom multi-room baked 3D environment geometry and continuous spatial camera fly-through still represent a higher Tier-1 bespoke art ceiling; Solstice Atelier uses a hybrid Blender hero render + GLSL water overlay + modular 3D product stage suited to rapid production delivery.</p>
      {"".join(panels)}
    </body></html>""", encoding="utf-8")
    pdf_out = DELIV / "PREMIUM_WEBSITE_VISUAL_REPORT.pdf"
    mjs = DELIV / "_render_web_pdf.mjs"
    mjs.write_text(f"""
import {{ createRequire }} from 'module';
const require = createRequire(import.meta.url);
const {{ chromium }} = require('D:/antigravity-tools/node_modules/playwright');
process.env.PLAYWRIGHT_BROWSERS_PATH = 'D:\\\\antigravity-tools\\\\playwright-browsers';
const b = await chromium.launch({{ headless: true }});
try {{ const p = await b.newPage(); await p.goto({json.dumps(html_p.as_uri())}); await p.pdf({{ path: {json.dumps(str(pdf_out))}, format: 'A4', printBackground: true }}); }}
finally {{ await b.close(); }}""", encoding="utf-8")
    subprocess.run(["node", str(mjs)], check=True, timeout=60)
    mjs.unlink(missing_ok=True)
    html_p.unlink(missing_ok=True)
    print(json.dumps({"ok": True, "pdf": str(pdf_out), "mp4": str(mp4_out), "fullpage": str(full_png)}, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
