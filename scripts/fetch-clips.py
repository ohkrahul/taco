"""The "Dogesh Bhai" clips (slide #dogesh): news uploads of viral indie-dog videos, cut to short silent loops.

Run: python scripts/fetch-clips.py [download-dir]   (needs yt-dlp and ffmpeg on PATH)
Downloads go to download-dir (default: %TEMP%/taco-clips), outside the repo. Out: public/video/dogesh-*.mp4 and a
poster public/img/dogesh-*.webp each. Every clip keeps its credit on screen (index.html).
"""
import os, subprocess, sys, tempfile

# name, YouTube id, credit, [(start, end) s], crop w:h:x:y that cuts away the channel's graphics (None = whole frame)
CLIPS = [
    ('sultan', 'KU2xIikt7C4', 'BBC News Hindi', [(9.2, 10.5), (128, 133)], None),
    ('lambo', 'ATcbvE42mW4', 'NDTV', [(17, 23)], '1200:390:40:114'),
    ('bsf', 'EHmrx6lfb-I', 'The Tribune', [(50, 57)], '1031:580:110:140'),
    ('show', '_e-HnrOpcxk', 'ABN Telugu', [(28.5, 33)], '1160:465:60:125'),
]

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
raw = sys.argv[1] if len(sys.argv) > 1 else os.path.join(tempfile.gettempdir(), 'taco-clips')
os.makedirs(raw, exist_ok=True)
run = lambda *a: subprocess.run(a, check=True)

for name, vid, credit, cuts, crop in CLIPS:
    src = os.path.join(raw, f'{vid}.mp4')
    if not os.path.exists(src):  # video only, up to 720p
        run('yt-dlp', '-q', '-f', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', '-o', src, '--', vid)
    look = (f'crop={crop},' if crop else '') + "scale='min(960,iw)':-2,setsar=1"
    parts = ''.join(f'[0:v]trim={a}:{b},setpts=PTS-STARTPTS,{look}[v{i}];' for i, (a, b) in enumerate(cuts))
    graph = parts + ''.join(f'[v{i}]' for i in range(len(cuts))) + f'concat=n={len(cuts)}:v=1:a=0[out]'
    mp4 = os.path.join(ROOT, 'public', 'video', f'dogesh-{name}.mp4')
    run('ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', graph, '-map', '[out]', '-an', '-c:v', 'libx264',
        '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4)
    run('ffmpeg', '-v', 'error', '-y', '-i', mp4, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '72',
        os.path.join(ROOT, 'public', 'img', f'dogesh-{name}.webp'))
    print(f'dogesh-{name}: {os.path.getsize(mp4) // 1024} KB  ({credit})')
