from pathlib import Path
import argparse, subprocess, shutil, sys, math, tempfile, time
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser()
p.add_argument("--assets",type=Path)
p.add_argument("--audio",type=Path)
a=p.parse_args()
if not a.assets:
    import tkinter as tk
    from tkinter import filedialog
    root=tk.Tk(); root.withdraw()
    folder=filedialog.askdirectory(title="Select PRE R folder")
    if not folder: sys.exit("Cancelled")
    a.assets=Path(folder)
if not a.audio:
    import tkinter as tk
    from tkinter import filedialog
    root=tk.Tk(); root.withdraw()
    f=filedialog.askopenfilename(title="Select narration 01.mp3",filetypes=[("Audio","*.mp3 *.wav *.m4a")])
    if not f: sys.exit("Cancelled")
    a.audio=Path(f)
ff=shutil.which("ffmpeg")
if not ff: sys.exit("FFmpeg not found")
gpu=subprocess.run([ff,"-v","error","-f","lavfi","-i","color=size=1920x1080:rate=24","-frames:v","1","-c:v","h264_nvenc","-f","null","-"],capture_output=True).returncode==0
codec=["-c:v","h264_nvenc","-preset","p5","-tune","hq","-rc","vbr","-cq","18","-b:v","0"] if gpu else ["-c:v","libx264","-preset","fast","-crf","18"]
print("Encoder:", "NVIDIA NVENC" if gpu else "CPU libx264",flush=True)
out=a.assets/"Segment_08_Pre_Release_Final.mp4"
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    browser=pw.chromium.launch(channel="msedge",headless=True,args=["--allow-file-access-from-files"])
    page=browser.new_page(viewport={"width":1920,"height":1080},device_scale_factor=1)
    page.on("pageerror",lambda e:print("Browser error:",e))
    page.goto((Path(__file__).resolve().parent/"previews"/"segment_08_pre_release_mixed_v6.html").as_uri())
    page.evaluate("() => {run=false;document.querySelector('footer').style.display='none';}")
    page.locator("#files").set_input_files(str(a.assets.resolve()))
    page.wait_for_function("urls.filter(Boolean).length===9",timeout=60000)
    page.locator("#audioFile").set_input_files(str(a.audio.resolve()))
    page.wait_for_function("audioLoaded",timeout=60000)
    duration=page.evaluate("duration")
    page.evaluate("async () => {run=false;await document.fonts.ready}")
    count=math.ceil(duration*24)
    video=Path(tmp)/"video.mp4"
    enc=subprocess.Popen([ff,"-y","-v","error","-f","image2pipe","-vcodec","png","-framerate","24","-i","-","-an",*codec,"-pix_fmt","yuv420p",str(video)],stdin=subprocess.PIPE)
    started=time.monotonic()
    try:
        for n in range(count):
            page.evaluate("""async value => {
                t=value;run=false;draw();
                let asset=urls[current],v=q('#clip');
                if(asset?.video){
                    if(v.readyState<2) await new Promise((ok,no)=>{let timer=setTimeout(()=>no(Error('Video load timeout')),10000);v.addEventListener('loadeddata',()=>{clearTimeout(timer);ok()},{once:true})});
                    let target=Math.min(t-cuts[current],Math.max(0,v.duration-.05));
                    if(Math.abs(v.currentTime-target)>.001||v.seeking) await new Promise((ok,no)=>{let timer=setTimeout(()=>no(Error('Seek timeout')),10000);v.addEventListener('seeked',()=>{clearTimeout(timer);ok()},{once:true});v.currentTime=target});
                    v.pause();
                }else{let img=q('#img');let check=new Image();check.src=img.getAttribute('href');await check.decode();}
            }""",n/24)
            enc.stdin.write(page.locator("main").screenshot(type="png",animations="disabled",timeout=30000))
            if n%24==0 or n==count-1:
                rate=(n+1)/max(.001,time.monotonic()-started)
                print(f"Rendering {(n+1)/count:.1%} | {rate:.1f} FPS | ETA {(count-n-1)/rate:.0f}s",flush=True)
    finally:
        enc.stdin.close()
        status=enc.wait()
    if status: sys.exit("Encoding failed")
    browser.close()
    subprocess.run([ff,"-y","-v","error","-i",str(video),"-i",str(a.audio),"-map","0:v","-map","1:a","-c:v","copy","-c:a","aac","-b:a","320k","-af","apad","-t",str(count/24),"-movflags","+faststart",str(out)],check=True)
print("Export complete:",out)
