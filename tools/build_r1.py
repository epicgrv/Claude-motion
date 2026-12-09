# TruSense Reel 1 ("1 crore") build: S-Log3 grade, cuts, lower third, captions.
import subprocess, sys
SC = '/tmp/claude-0/s/720087374437/scratchpad/'
D = SC + 'drv/raw/'
O = SC + 'r1/'
LUT = SC + 'g/v2.cube'
LT = O + 'lt.png'
OUT = sys.argv[1] if len(sys.argv) > 1 else O + 'Reel1_v2.mp4'

# (video_src, v_in, audio_src, a_in, dur)
segs = [('C9999', 1.70, 'C9999', 1.70, 6.25),    # hook: "This speaker cost me 1 crore..."
        ('C0247', 24.50, 'C0247', 24.50, 5.35),  # "After trying hundreds..." (starts after the off-camera voice at 23.7)
        ('C0240', 6.00, 'C0247', 29.85, 2.07),   # B-roll over "...finally we nailed it."
        ('C0250', 2.30, 'C0250', 2.30, 12.05),   # specs + "And trust me..." in one take (no jump cut)
        ('C0253', 14.72, 'C0253', 14.72, 5.78)]  # "And don't worry... trusense.in"
import os
fc_parts = []
segfiles = []
for k, (vs, vi, as_, ai, d) in enumerate(segs):
    vf = (f"scale=1080:1920:flags=lanczos:in_range=tv:out_range=pc:in_color_matrix=bt709,format=rgb48le,"
          f"lut3d=file={LUT}:interp=tetrahedral,setsar=1,fps=50,"
          f"scale=out_color_matrix=bt709:out_range=tv,format=yuv422p10le")
    sf = O + f'seg{k}.mov'
    segfiles.append(sf)
    if os.environ.get('REUSE') and os.path.exists(sf) and str(k) not in os.environ.get('REDO', '').split(','):
        continue
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-threads', '4', '-ss', f'{vi:.3f}', '-i', D + vs + '.MP4',
                    '-ss', f'{ai:.3f}', '-i', D + as_ + '.MP4', '-t', f'{d:.3f}', '-map', '0:v:0', '-map', '1:a:0',
                    '-vf', vf, '-af', f"afade=t=in:d=0.03,afade=t=out:st={d-0.04:.3f}:d=0.04",
                    '-c:v', 'prores_ks', '-profile:v', '3', '-c:a', 'pcm_s16le', sf], check=True)
    print('seg', k, 'done', flush=True)
n = len(segs)
total = sum(s[4] for s in segs)
fc = []
for k in range(n):
    fc.append(f"[{k}:v][{k}:a]")
fc = ["".join(fc) + f"concat=n={n}:v=1:a=1[vc][ac0]",
      "[ac0]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[ac]",
      f"[{n}:v]format=rgba,fade=t=in:st=0.5:d=0.4:alpha=1,fade=t=out:st=5.0:d=0.4:alpha=1[lt]",
      "[vc][lt]overlay=x=0:y='if(lt(t,0.5),24,if(lt(t,0.9),24*(1-(t-0.5)/0.4),0))':eval=frame:shortest=1:format=auto[vl]",
      f"[vl]format=yuv420p,ass={O}captions.ass:fontsdir=/usr/share/fonts/opentype/inter[vo]"]

caps = [('C9999', 1.86, 3.40, 'This speaker cost me'),
        ('C9999', 3.40, 4.92, '1 crore to develop'),
        ('C9999', 4.92, 6.56, 'and 30 different factories'),
        ('C9999', 6.56, 7.80, 'later, here we are.'),
        ('C0247', 24.62, 25.86, 'After trying hundreds'),
        ('C0247', 25.86, 27.30, 'of different prototypes,'),
        ('C0247', 27.62, 29.50, 'different shapes, different sizes,'),
        ('C0247', 29.92, 31.85, 'finally we nailed it.'),
        ('C0250', 2.46, 4.38, 'This is Soundbox'),
        ('C0250', 4.38, 6.92, 'with a 4-inch bass driver and two tweeters.'),
        ('C0250', 7.20, 8.70, 'It delivers 80 watts'),
        ('C0250', 8.70, 10.50, 'with a 10-hour battery life.'),
        ('C0250', 10.94, 12.68, 'And trust me, when you put this on,'),
        ('C0250', 12.78, 14.30, "you'll feel every bit of it."),
        ('C0253', 14.88, 16.10, "And don't worry,"),
        ('C0253', 16.30, 18.10, "you don't need to spend 1 crore to get this."),
        ('C0253', 18.20, 20.40, 'Go get yours at trusense.in')]

def tmap(src, t):
    off = 0
    for (vs, vi, as_, ai, d) in segs:
        if as_ == src and ai - 0.001 <= t <= ai + d + 0.001:
            return off + (t - ai)
        off += d
    raise Exception((src, t))

def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"

ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 0", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Inter SemiBold,50,&H00F0F0F0,&H00F0F0F0,&H73505050,&H00000000,0,0,0,0,100,100,0,0,3,12,0,2,120,120,660,1",
       "Style: Key,Inter Display,88,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,0,6,8,80,80,270,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
rows = []
def seg_end(src, t):
    off = 0
    for (vs, vi, as_, ai, d) in segs:
        if as_ == src and ai - 0.001 <= t <= ai + d + 0.001:
            return off + d
        off += d
for src, a, b, t in caps:
    rows.append([tmap(src, a), min(tmap(src, b), seg_end(src, a) - 0.04, total), t, src])
for i in range(len(rows) - 1):
    same_shot = seg_end(rows[i][3], caps[i][1]) == seg_end(rows[i + 1][3], caps[i + 1][1])
    if same_shot and rows[i + 1][0] - rows[i][1] < 0.35:
        rows[i][1] = rows[i + 1][0]
for s, e, t, _ in rows:
    ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{{\\fad(60,60)}}{t}")
# on-screen text from the brief's "On-screen text" column, timed to the line it belongs to
keys = [('C9999', 3.64, 7.85, '\u20b91 crore'),
        ('C0250', 4.45, 10.60, '80W \u00b7 4\u2033 bass\\NTwin tweeters'),
        ('C0253', 17.70, 20.45, '\u20b917,999')]
for src, a, b, t in keys:
    s0, e0 = tmap(src, a), min(tmap(src, b), seg_end(src, a) - 0.04)
    ass.append(f"Dialogue: 1,{ts(s0)},{ts(e0)},Key,,0,0,0,,"
               f"{{\\fad(180,180)\\fscx92\\fscy92\\t(0,220,\\fscx100\\fscy100)}}{t}")
open(O + 'captions.ass', 'w').write("\n".join(ass) + "\n")

cmd = ['ffmpeg', '-v', 'error', '-y']
for sf in segfiles:
    cmd += ['-i', sf]
cmd += ['-loop', '1', '-framerate', '50', '-i', LT]
cmd += ['-filter_complex', ";".join(fc), '-map', '[vo]', '-map', '[ac]', '-t', f'{total:.3f}',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT]
print("total", round(total, 2))
subprocess.run(cmd, check=True)
