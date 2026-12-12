"""Build the shared Contact banner (Join us, Work with us, Visit us): slow zoom on each photo, crossfades, seamless loop.
Usage: PHOTO_DIR=path/to/photos/ python3 tools/make-contact-banner.py  -> contact-banner.mp4 + .jpg poster.
Other banners: OUT=news-banner SHOTS='[["a.jpg",0.5,0.5,true,0.5,0.5], ...]' (same fields as below)."""
import subprocess, os
from PIL import Image, ImageOps
U=os.environ.get('PHOTO_DIR','source-photos/')
# (file, centre x frac, centre y frac, zoom in?, focus x, focus y)
import json
OUT=os.environ.get('OUT','contact-banner')
shots_default=[
 ('building.jpg',0.5,0.5,True,0.5,0.5),
 ('laserlab.jpg',0.5,0.55,False,0.5,0.5),
 ('group.jpg',0.5,0.5,True,0.5,0.4),
 ('microscope.jpg',0.45,0.5,True,0.4,0.5),
 ('instrument.jpg',0.5,0.5,False,0.5,0.5),
]
shots=[tuple(s) for s in json.loads(os.environ['SHOTS'])] if 'SHOTS' in os.environ else shots_default
W,H=1600,640; R=W/H; fps=30; dur=6.0; N=int(dur*fps); xf=1.5
for i,(f,cx,cy,zin,fx,fy) in enumerate(shots):
    im=ImageOps.exif_transpose(Image.open(U+f)).convert('RGB'); iw,ih=im.size
    if iw/ih>R: ch=ih; cw=ih*R
    else: cw=iw; ch=iw/R
    x0=min(max(cx*iw-cw/2,0),iw-cw); y0=min(max(cy*ih-ch/2,0),ih-ch)
    im=im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch))).resize((W*3,H*3),Image.LANCZOS)
    im.save(f'p{i}.png')
    if i==0: im.resize((W,H),Image.LANCZOS).save(OUT+'.jpg',quality=80,optimize=True,progressive=True)
    z = f"1+0.06*on/{N}" if zin else f"1.06-0.06*on/{N}"
    vf=f"zoompan=z='{z}':x='{fx}*(iw-iw/zoom)':y='{fy}*(ih-ih/zoom)':d={N}:s={W*2}x{H*2}:fps={fps},scale={W}:{H}:flags=lanczos,format=yuv420p"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'p{i}.png','-vf',vf,'-frames:v',str(N),'-c:v','libx264','-crf','16','-preset','fast',f's{i}.mp4'],check=True)
n=len(shots); inputs=[]
for i in range(n): inputs+=['-i',f's{i}.mp4']
inputs+=['-i','s0.mp4']
fc=[]; prev='[0:v]'; t=dur-xf
for i in range(1,n+1):
    out=f'[v{i}]'; fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={xf}:offset={t:.2f}{out}"); prev=out; t+=dur-xf
end=(dur-xf)*n + xf
fc.append(f"{prev}trim=start={xf}:end={end},setpts=PTS-STARTPTS,format=yuv420p[out]")
subprocess.run(['ffmpeg','-loglevel','error','-y',*inputs,'-filter_complex',';'.join(fc),'-map','[out]','-an','-c:v','libx264','-crf','30','-preset','slow','-movflags','+faststart',OUT+'.mp4'],check=True)
print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0',OUT+'.mp4'],capture_output=True,text=True).stdout)
