"""Build the People page photo banner: slow zoom on each photo, crossfades, seamless loop.
Usage: PHOTO_DIR=path/to/photos/ python3 tools/make-photo-banner.py  -> banner.mp4
Edit the `shots` list to change photos, crop and zoom focus."""
import subprocess, os
from PIL import Image, ImageOps
U=os.environ.get('PHOTO_DIR','source-photos/')  # folder holding the original photos named below
# (file, crop width as fraction of max 16:9 box, centre x frac, centre y frac, zoom in?, focus x, focus y)
shots=[
 ('ce68bbc1-LAG_photo.jpeg',0.8,0.5,0.58,True,0.5,0.5),      # whole group outdoors
 ('26f7b942-Dora.jpg',1.0,0.5,0.40,False,0.7,0.45),          # Dora at the blackboard
 ('adb714d0-Christmas.jpg',1.0,0.42,0.5,True,0.45,0.15),      # Christmas dinner
 ('131601b1-Miranda.jpg',0.85,0.5,0.6,False,0.5,0.5),        # Miranda at the bench
 ('1212361a-Yutong_Viva.jpg',0.85,0.4,0.55,True,0.4,0.45),   # Yutong's viva celebration
 ('167e79c8-Katharina.jpg',0.8,0.42,0.45,False,0.4,0.4),     # Clemens and Katharina
 ('98f95573-Delong_labmeeting.jpg',1.0,0.5,0.5,False,0.6,0.2),# Delong at lab meeting
 ('7bf7f5c7-miranda2.jpg',0.8,0.55,0.3,False,0.6,0.2),       # Miranda in the store room
 ('305d9c36-Gabi_Talk.jpg',0.9,0.5,0.5,True,0.55,0.4),       # Gabi giving a talk
 ('5a9f3c52-Yutong_viva2.jpg',1.0,0.5,0.39,False,0.45,0.45),  # Yutong with her viva hat
]
W,H=1600,900; fps=30; dur=5.0; N=int(dur*fps)
for i,(f,s,cx,cy,zin,fx,fy) in enumerate(shots):
    im=ImageOps.exif_transpose(Image.open(U+f)).convert('RGB'); iw,ih=im.size
    if iw/ih>16/9: ch=ih; cw=ih*16/9
    else: cw=iw; ch=iw*9/16
    cw*=s; ch*=s
    x0=min(max(cx*iw-cw/2,0),iw-cw); y0=min(max(cy*ih-ch/2,0),ih-ch)
    im=im.crop((int(x0),int(y0),int(x0+cw),int(y0+ch))).resize((6400,3600),Image.LANCZOS)
    im.save(f'p{i}.png')
    z = f"1+0.06*on/{N}" if zin else f"1.06-0.06*on/{N}"
    vf=f"zoompan=z='{z}':x='{fx}*(iw-iw/zoom)':y='{fy}*(ih-ih/zoom)':d={N}:s=3200x1800:fps={fps},scale={W}:{H}:flags=lanczos,unsharp=5:5:0.7:5:5:0,format=yuv420p"
    subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'p{i}.png','-vf',vf,'-frames:v',str(N),'-c:v','libx264','-crf','16','-preset','fast',f's{i}.mp4'],check=True)
    print('done',i)
# crossfade chain, then fade back to first for seamless loop
n=len(shots); xf=1.0
inputs=[]; 
for i in range(n): inputs+=['-i',f's{i}.mp4']
inputs+=['-i','s0.mp4']
fc=[]; prev='[0:v]'; t=dur-xf
for i in range(1,n+1):
    out=f'[v{i}]'
    fc.append(f"{prev}[{i}:v]xfade=transition=fade:duration={xf}:offset={t:.2f}{out}")
    prev=out; t+=dur-xf
total=t+xf  # end of appended s0
# trim so loop ends where s0 starts its crossfade-in: keep until start of last s0 + xf
end=(dur-xf)*n + xf
fc.append(f"{prev}trim=start={xf}:end={end},setpts=PTS-STARTPTS,format=yuv420p[out]")
subprocess.run(['ffmpeg','-loglevel','error','-y',*inputs,'-filter_complex',';'.join(fc),'-map','[out]','-an','-c:v','libx264','-crf','30','-preset','slow','-movflags','+faststart','people-banner.mp4'],check=True)
print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','csv=p=0','people-banner.mp4'],capture_output=True,text=True).stdout)
