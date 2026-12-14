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
        args.folder = filedialog.askdirectory(title="Select NBP Intro folder")
        root.destroy()
    if not args.folder:
        return
    folder = Path(args.folder).resolve()
    cues = [0, .8, 2, 3.5, 4.3, 5.5]
    levels = [.25, .35, .65, .30, .20, .30]
    sfx = folder / "sfx"
    audio = []
    for i in range(1, 7):
        matches = [f for f in sfx.iterdir() if f.stem == f"{i:02}" and f.suffix.lower() in (".mp4", ".mp3", ".wav", ".m4a", ".ogg")] if sfx.is_dir() else []
        if len(matches) != 1:
            raise SystemExit(f"Expected exactly one SFX file {i:02} in {sfx}")
        audio.append(matches[0])
    ffmpeg = shutil.which("ffmpeg")
    if not ffmpeg:
        try:
            import imageio_ffmpeg
            ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        except ImportError:
            raise SystemExit("Install imageio-ffmpeg: python -m pip install imageio-ffmpeg")
    from playwright.sync_api import sync_playwright
    html = Path(__file__).resolve().parent / "previews" / "nbp_intro.html"
    output = Path(args.output).resolve() if args.output else folder / "NBP_Intro_Final.mp4"
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        browser = pw.chromium.launch(channel="msedge", args=["--allow-file-access-from-files"])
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
                data = page.evaluate("""t => window.exportFrame(t)""", i / args.fps)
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
        filters = ";".join(f"[{i+1}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,asetpts=PTS-STARTPTS,volume={levels[i]},adelay={round(cues[i]*1000)}:all=1[a{i}]" for i in range(6))
        filters += ";" + "".join(f"[a{i}]" for i in range(6)) + "amix=inputs=6:duration=longest:normalize=0,alimiter=limit=0.95:level=0:latency=1,apad,atrim=duration=10[a]"
        cmd += ["-filter_complex", filters, "-map", "0:v:0", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", str(count/args.fps), "-movflags", "+faststart", str(output)]
        subprocess.run(cmd, check=True)
    print(f"Finished: {output}")

if __name__ == "__main__":
    main()
