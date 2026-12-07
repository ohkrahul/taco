"""Pull the deck's pictures into public/img (WebP) and the OOH morph GIF into public/video (H.264 MP4).
Usage: python scripts/extract-deck.py "<deck.pptx>"
Numbering of "TACO Campaign FINAL.pptx" (7 Dec 2026, 36 slides). Needs ffmpeg on PATH.
Left out on purpose: image33/image34 (slide 26) are other organisations' campaigns, shown in the deck only as
references for the mosaic idea; image22 is a small TSBI mark the layouts already carry.
"""
import io, os, subprocess, sys, tempfile, zipfile
from PIL import Image

IMG = {  # deck media → (site asset, max edge px, crop box as fractions or None)
    'image1.png': ('taco-logo', 740, None), 'image24.png': ('taco-logo-full', 740, None),
    'image2.png': ('tsbi-logo', 400, None), 'image3.png': ('tsbi-logo-white', 400, None),
    'image4.png': ('insight-dog', 1200, None), 'image5.jpeg': ('idea-feeder', 1400, None),
    **{f'image{n}.{"jpeg" if n in (10, 11) else "png"}': (f'film-{n - 5:02d}', 1400, None) for n in range(6, 16)},
    'image16.jpeg': ('jw-cat', 900, None), 'image17.jpeg': ('jw-donkey', 900, None),
    'image18.jpeg': ('jw-monkey', 900, None), 'image19.jpeg': ('jw-cow', 900, None),
    'image21.png': ('ooh-metro-donkey', 1600, None), 'image23.png': ('ooh-shelter-pig', 1600, None),
    'image25.png': ('ooh-hindi-snake', 1600, None), 'image26.png': ('ooh-gujarati-pig', 1600, None),
    'image27.png': ('prebuzz-john', 1400, None), 'image28.png': ('prebuzz-manav', 1400, None),
    'image29.png': ('prebuzz-devika', 1400, None),
    'image30.jpeg': ('drive-kids', 1400, None), 'image31.jpeg': ('drive-beach', 1100, None),
    'image32.jpeg': ('volunteer-vet', 900, None), 'image35.png': ('igt-hero', 1300, None),
    **{f'image{n}.png': (f'meme-{n - 35}', 1000, None) for n in range(36, 40)},
    # the outcome slide is one flat picture with its numbers baked in: keep only the logo and the dog, the site
    # sets the numbers itself (and counts them up)
    'image40.png': ('igt-outcome-dog', 1000, (0, 0, 0.455, 1)),
}
GIF = ('image20.gif', 'ooh-dog-morph')  # the night-wall billboard: a dog's head morphs into a woman's face


def main(deck):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    img_dir, vid_dir = os.path.join(root, 'public', 'img'), os.path.join(root, 'public', 'video')
    os.makedirs(img_dir, exist_ok=True)
    os.makedirs(vid_dir, exist_ok=True)
    z = zipfile.ZipFile(deck)
    for media, (name, edge, crop) in IMG.items():
        im = Image.open(io.BytesIO(z.read(f'ppt/media/{media}')))
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if crop:
            w, h = im.size
            im = im.crop((round(crop[0] * w), round(crop[1] * h), round(crop[2] * w), round(crop[3] * h)))
        im.thumbnail((edge, edge), Image.LANCZOS)
        im.save(os.path.join(img_dir, f'{name}.webp'), 'WEBP', quality=84, method=6)
        print(f'{name}.webp {im.size[0]}x{im.size[1]}')

    media, name = GIF
    gif = z.read(f'ppt/media/{media}')
    first = Image.open(io.BytesIO(gif)).convert('RGB')
    first.save(os.path.join(img_dir, f'{name}.webp'), 'WEBP', quality=84)  # the video's poster
    with tempfile.TemporaryDirectory() as tmp:
        src = os.path.join(tmp, 'in.gif')
        open(src, 'wb').write(gif)
        # each GIF frame holds 350 ms; a short crossfade between them makes the morph read as motion, not a flicker
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src,
                        '-vf', 'fps=25,tmix=frames=6,scale=1432:-2:flags=lanczos,format=yuv420p',
                        '-c:v', 'libx264', '-crf', '22', '-preset', 'slow', '-movflags', '+faststart', '-an',
                        os.path.join(vid_dir, f'{name}.mp4')], check=True)
    print(f'{name}.mp4')


if __name__ == '__main__':
    main(sys.argv[1])
