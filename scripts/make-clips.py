"""Remake the short preview clips in public/clips after changing or adding a film.
   Needs: pip install playwright pillow, playwright install chromium, and ffmpeg.
   Run from the project folder:  python3 scripts/make-clips.py [film-id ...]"""
import base64, http.server, os, subprocess, sys, tempfile, threading, functools
from playwright.sync_api import sync_playwright
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Quiet)
threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    g = b.new_page(); g.goto(f"http://127.0.0.1:{srv.server_port}/tests/lab.html"); g.wait_for_function("window.ok", timeout=60000)
    films = g.evaluate("FILMS.map(f=>[f.id,f.form?f.form[0]:3,f.form?f.form[1]:9])")
    for id, a, z in films:
        if sys.argv[1:] and id not in sys.argv[1:]: continue
        g.evaluate(f"set('{id}',.3)")
        with tempfile.TemporaryDirectory() as d:
            t0, t1, n = max(.3, a - 2.2), min(15, z + 4.6), 60
            for i in range(n):
                u = i / (n - 1); t = t0 + (t1 - t0) * u
                open(f"{d}/{i:03d}.jpg", "wb").write(base64.b64decode(g.evaluate(f"shot({t},1)").split(",")[1]))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", "15", "-i", f"{d}/%03d.jpg", "-vf", "scale=240:426:flags=lanczos,hqdn3d=3:3:4:4,format=yuv420p", "-c:v", "libx264", "-preset", "veryslow", "-crf", "33", "-movflags", "+faststart", "-an", f"public/clips/{id}.mp4"], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"public/clips/{id}.mp4", "-c:v", "libsvtav1", "-preset", "3", "-crf", "57", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", f"public/clips/{id}.av1.mp4"], check=True)
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{d}/{int(n*.80):03d}.jpg", "-vf", "scale=240:426:flags=lanczos", "-q:v", "9", f"public/clips/{id}.jpg"], check=True)
        print(id, os.path.getsize(f"public/clips/{id}.mp4") // 1024, "KB")
