import argparse
import math
import shutil
import subprocess
import tempfile
from pathlib import Path
from tkinter import Tk, filedialog

def main():
    p = argparse.ArgumentParser()
    p.add_argument("folder", nargs="?")
    p.add_argument("--fps", type=int, default=24)
    p.add_argument("--output")
    args = p.parse_args()
    if args.fps <= 0:
        p.error("FPS must be positive")
    if not args.folder:
        root = Tk()
        root.withdraw()
        args.folder = filedialog.askdirectory(title="Select Segment 9 folder")
        root.destroy()
    if not args.folder:
        return
    folder = Path(args.folder).resolve()
    audio = [folder / "Audio" / f"{i:02}.mp3" for i in range(5)]
    for f in audio:
        if not f.is_file():
            raise SystemExit(f"Missing audio: {f}")
    if not (folder / "Photos").is_dir():
        raise SystemExit("Missing Photos folder")
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except ImportError:
            raise SystemExit("Install imageio-ffmpeg: python -m pip install imageio-ffmpeg")
    from playwright.sync_api import sync_playwright
    html = Path(__file__).resolve().parent / "previews" / "segment_09_full.html"
    output = Path(args.output).resolve() if args.output else folder / "Segment_09_Final.mp4"
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--allow-file-access-from-files"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.on("pageerror", lambda error: print("Browser error:", error, flush=True))
        page.goto(html.as_uri())
        page.locator("#folder").set_input_files(str(folder))
        page.wait_for_function("window.exportDuration && window.exportDuration() > 0", timeout=120000)
        page.evaluate("document.fonts.ready")
        duration = page.evaluate("window.exportDuration()")
        count = math.ceil(duration * args.fps)
        print(f"Rendering {count} frames, {duration:.2f}s, {args.fps} FPS", flush=True)
        silent = Path(tmp) / "video.mp4"
        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-vcodec", "png", "-framerate", str(args.fps), "-i", "-", "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "17", "-pix_fmt", "yuv420p", str(silent)]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        try:
            import base64
            for i in range(count):
                data = page.evaluate("""t => { window.exportFrame(t); return document.getElementById('stage').toDataURL('image/png').split(',')[1]; }""", i / args.fps)
                proc.stdin.write(base64.b64decode(data))
                if i % args.fps == 0 or i == count - 1:
                    print(f"Frame {i+1}/{count} ({100*(i+1)/count:.1f}%)", flush=True)
            proc.stdin.close()
            if proc.wait():
                raise RuntimeError("FFmpeg video encoding failed")
        finally:
            if proc.poll() is None:
                proc.kill()
                proc.wait()
            browser.close()
        cmd = [ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", str(silent)]
        for f in audio:
            cmd += ["-i", str(f)]
        filters = ";".join(f"[{i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a{i}]" for i in range(1,6))
        filters += ";" + "".join(f"[a{i}]" for i in range(1,6)) + "concat=n=5:v=0:a=1,apad[a]"
        cmd += ["-filter_complex", filters, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(count/args.fps), "-movflags", "+faststart", str(output)]
        subprocess.run(cmd, check=True)
    print(f"Finished: {output}")

if __name__ == "__main__":
    main()
