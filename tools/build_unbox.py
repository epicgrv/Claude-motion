# TruSense Unboxing reel build. Same grade and finish as Reels 1-3; music-led, cut on the beat (112 BPM).
import os, subprocess, sys
SC = '/tmp/claude-0/s/720087374437/scratchpad/'
D = SC + 'drv/raw/'
O = SC + 'ub/'
LUT = SC + 'g/v2.cube'
LT = SC + 'r1/lt.png'
MUSIC = sys.argv[2] if len(sys.argv) > 2 else O + 'music.mp3'
OUT = sys.argv[1] if len(sys.argv) > 1 else O + 'Unbox.mp4'
B = 60 / 112  # one beat

# (clip, in, beats, zoom start, zoom end, vertical focus)
segs = [
    ('C0277', 2.05, 7, 1.00, 1.06, 0.30),   # Rahul puts the box down: "Let's unbox this beauty."
    ('C0281', 0.50, 5, 1.00, 1.06, 0.50),   # sleeve slides off
    ('C0283', 3.20, 5, 1.00, 1.06, 0.50),   # inner lid opens
    ('C0285', 8.00, 6, 1.00, 1.07, 0.50),   # packaging comes out
    ('C0288', 0.00, 4, 1.00, 1.06, 0.40),   # speaker lifted out
    ('C0290', 12.80, 6, 1.00, 1.07, 0.45),  # wrap comes off: the reveal
    ('C0296', 3.00, 4, 1.00, 1.06, 0.55),   # hands on the controls
    ('C0299', 0.50, 4, 1.00, 1.06, 0.50),   # knob turn
    ('C0304', 0.30, 4, 1.00, 1.06, 0.50),   # level meter lights up
    ('C0305', 1.00, 5, 1.00, 1.06, 0.50),   # Bluetooth pairing
    ('C0309', 0.00, 5, 1.00, 1.06, 0.35),   # fist pump
    ('C0310', 0.60, 5, 1.00, 1.05, 0.40),   # lifts it by the strap
    ('C0319', 0.00, 3.5, 1.00, 1.05, 0.35), # thumbs up
]

def zexpr(z0, z1, d):
    u = f"clip(t/{d},0,1)"
    return f"{z0}+({z1 - z0:.4f})*({u})*({u})*(3-2*({u}))"

files, total = [], 0
for k, (c, vi, beats, z0, z1, fy) in enumerate(segs):
    d = beats * B
    total += d
    Z = zexpr(z0, z1, d)
    vf = (f"scale=w='trunc(1080*({Z})/2)*2':h='trunc(1920*({Z})/2)*2':eval=frame:flags=lanczos:"
          f"in_range=tv:out_range=pc:in_color_matrix=bt709,format=rgb48le,"
          f"lut3d=file={LUT}:interp=tetrahedral,crop=1080:1920:x='(iw-1080)/2':y='(ih-1920)*{fy}',setsar=1,fps=50,"
          f"scale=out_color_matrix=bt709:out_range=tv,format=yuv422p10le")
    sf = O + f'u{k}.mov'
    files.append((sf, d))
    if os.environ.get('REUSE') and os.path.exists(sf) and str(k) not in os.environ.get('REDO', '').split(','):
        continue
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-threads', '4', '-ss', f'{vi:.3f}', '-i', D + c + '.MP4',
                    '-t', f'{d:.3f}', '-map', '0:v:0', '-map', '0:a:0', '-vf', vf,
                    '-af', f"pan=mono|c0=c0,afade=t=in:d=0.03,afade=t=out:st={d-0.04:.3f}:d=0.04",
                    '-c:v', 'prores_ks', '-profile:v', '3', '-c:a', 'pcm_s16le', sf], check=True)
    print('seg', k, 'done', flush=True)

def ts(x):
    return f"0:{int(x // 60):02d}:{x % 60:05.2f}"

# the one spoken line, plus a clean end title
L0, L1 = 3.44 - 2.05, 5.26 - 2.05 + 0.25
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 0", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Inter SemiBold,50,&H00F0F0F0,&H00F0F0F0,&H73505050,&H00000000,0,0,0,0,100,100,0,0,3,12,0,2,120,120,660,1",
       "Style: Key,Inter Display,66,&H00FFFFFF,&H00FFFFFF,&H60000000,&H50000000,-1,0,0,0,100,100,0,0,1,1.6,4,8,80,80,190,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text",
       f"Dialogue: 0,{ts(L0)},{ts(L1)},Cap,,0,0,0,,{{\\fad(60,60)}}Let's unbox this beauty."]
reveal = sum(d for _, d in files[:5])
ass.append(f"Dialogue: 1,{ts(reveal + 0.5)},{ts(reveal + files[5][1] - 0.1)},Key,,0,0,0,,"
           f"{{\\fad(180,180)\\fs84\\fscx92\\fscy92\\t(0,220,\\fscx100\\fscy100)}}Soundbox")
open(O + 'captions.ass', 'w').write("\n".join(ass) + "\n")

n = len(files)
cut = [sum(d for _, d in files[:k]) for k in range(n + 1)]
SFX = [(cut[5] - 0.18, 'whoosh.wav', 0.30),      # into the reveal
       (reveal + 0.5, 'pop.wav', 0.50),          # "Soundbox" title
       (cut[7] + 0.35, 'pop.wav', 0.30),         # knob turn
       (cut[9] + 0.6, 'pop.wav', 0.35),          # Bluetooth tap
       (cut[10] - 0.15, 'whoosh.wav', 0.25)]     # out to Rahul's celebration
LT_IN = 0.35
fc = ["".join(f"[{k}:v][{k}:a]" for k in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac0]",
      # keep only Rahul's line from the camera audio
      f"[ac0]volume=0:enable='not(between(t,{L0 - 0.15:.2f},{L1:.2f}))',loudnorm=I=-16:TP=-2:LRA=11,"
      "aresample=48000,aformat=channel_layouts=stereo[vox]",
      f"[{n+1}:a]aresample=48000,aformat=channel_layouts=stereo,atrim=0:{total:.3f},"
      f"volume='if(between(t,{L0 - 0.2:.2f},{L1 + 0.1:.2f}),0.35,1)':eval=frame,"
      f"afade=t=out:st={total - 1.6:.3f}:d=1.6[mus]",
      *[f"[{n+2+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume={v},adelay={int(t*1000)}|{int(t*1000)}[x{i}]"
        for i, (t, f, v) in enumerate(SFX)],
      "[vox][mus]" + "".join(f"[x{i}]" for i in range(len(SFX))) +
      f"amix=inputs={2 + len(SFX)}:duration=longest:normalize=0[mx]",
      "[mx]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ac]",
      f"[{n}:v]format=rgba,fade=t=in:st={LT_IN:.2f}:d=0.4:alpha=1,fade=t=out:st={LT_IN+3.0:.2f}:d=0.4:alpha=1[lt]",
      f"[vc][lt]overlay=x=0:y='if(lt(t,{LT_IN:.2f}),24,if(lt(t,{LT_IN+0.4:.2f}),24*(1-(t-{LT_IN:.2f})/0.4),0))':eval=frame:shortest=1:format=auto[vl]",
      f"[vl]format=yuv420p,ass={O}captions.ass:fontsdir=/usr/share/fonts/opentype/inter[vo]"]
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y']
for sf, _ in files:
    cmd += ['-i', sf]
cmd += ['-loop', '1', '-framerate', '50', '-i', LT, '-i', MUSIC]
for t, f, v in SFX:
    cmd += ['-i', SC + 'sfx/' + f]
cmd += ['-filter_complex', ";".join(fc), '-map', '[vo]', '-map', '[ac]', '-t', f'{total:.3f}',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT]
print('total', round(total, 2))
if os.path.exists(MUSIC):
    subprocess.run(cmd, check=True)
else:
    print('music missing; segments rendered only')
