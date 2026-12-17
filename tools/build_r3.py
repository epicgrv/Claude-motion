# TruSense Reel 3 ("3 Non-Negotiables") build.
# Same look as Reel 1: S-Log3 grade, eased zooms from 4K, captions, brief on-screen text kept off the face,
# founder lower third, one whoosh into the product B-roll.
import json, os, re, subprocess, sys
SC = '/tmp/claude-0/s/720087374437/scratchpad/'
D = SC + 'drv/raw/'
O = SC + 'r3/'
os.makedirs(O, exist_ok=True)
LUT = SC + 'g/v2.cube'
LT = SC + 'r1/lt.png'
OUT = sys.argv[1] if len(sys.argv) > 1 else O + 'Reel3.mp4'
WORDS = json.load(open(SC + 'drv/wav/r3w/words.json'))

# (video_src, v_in, audio_src, a_in, dur, zoom keys [(t, z)], vertical focus, horizontal centre for 16:9 sources)
segs = [
    # HOOK (tightened): "I have seen tons of brands come into the market and just try to be a cheap product."
    ('C0256', 11.60, 'C0256', 11.60, 6.44, [(0, 1.0), (6.44, 1.04)], 0.25, None),
    # "That is not something that TruSense stands for."  (jump cut hidden by the punch-in)
    ('C0256', 23.00, 'C0256', 23.00, 2.64, [(0, 1.13), (2.64, 1.15)], 0.25, None),
    # "the three things that were non-negotiables for me were the quality of the components,"
    ('C0256', 2.62, 'C0256', 2.62, 4.68, [(0, 1.0), (4.68, 1.05)], 0.25, None),
    # back on Rahul after the 1.3s battery shot
    ('C0256', 7.30, 'C0256', 7.30, 3.72, [(0, 1.0), (3.72, 1.04)], 0.25, None),
    # "We believe in making world-class products ... with Soundbox as well."
    ('C0257', 27.80, 'C0257', 27.80, 12.60, [(0, 1.0), (12.60, 1.07)], 0.25, None),
    # "Good sound is meant to transport you, is meant to create an emotional journey for you"
    ('C0257', 41.00, 'C0257', 41.00, 5.40, [(0, 1.12), (5.40, 1.15)], 0.25, None),
    # B-roll: "that can transport you to a time and a place that not even a time machine can do"
    ('C0645', 2.00, 'C0257', 46.40, 2.60, [(0, 1.0), (2.60, 1.04)], 0.50, None),   # covered by the C0648 cutaway
    ('C0674', 0.60, 'C0257', 49.00, 3.26, [(0, 1.0), (3.26, 1.06)], 0.50, None),   # stable Soundbox Pro on wood table
    # "and that is what we hope to achieve with Soundbox."
    ('C0258', 16.50, 'C0258', 16.50, 3.75, [(0, 1.10), (3.75, 1.145)], 0.25, None),   # +0.45s so "Soundbox" finishes before the end slide
]

def zexpr(keys):
    e = f"{keys[0][1]}"
    for (t0, z0), (t1, z1) in zip(keys, keys[1:]):
        if z1 == z0:
            continue
        u = f"clip((t-{t0})/{t1 - t0},0,1)"
        e += f"+({z1 - z0:.4f})*({u})*({u})*(3-2*({u}))"
    return e

FULL = list(segs)
segfiles = [O + f'z{k}.mov' for k in range(len(segs))]
segs = [x[:5] for x in segs]
n = len(segs)
total = sum(s[4] for s in segs)

def tmap(src, t):
    off = 0
    for (vs, vi, as_, ai, d) in segs:
        if as_ == src and ai - 0.001 <= t <= ai + d + 0.001:
            return off + (t - ai)
        off += d
    return None

def seg_end_out(t_out):
    off = 0
    for s in segs:
        off += s[4]
        if t_out < off - 1e-6:
            return off
    return total

def ts(x):
    h = int(x // 3600); m = int(x % 3600 // 60); s = x % 60
    return f"{h}:{m:02d}:{s:05.2f}"

# --- captions, built from word timings, split into short lines ---
FIX = {'.3,': '5.3,', '-connections': 'multi-connections', 'boot.': 'do.', 'TrueSense': 'TruSense'}
words = []
for src in ('C0256', 'C0257', 'C0258'):
    for w, a, b in WORDS[src]:
        o = tmap(src, a)
        if o is None:
            continue
        e = tmap(src, b)
        if e is None:  # word runs past the cut: keep it, end at the cut
            e = seg_end_out(o) - 0.04
        words.append([o, e, w.strip()])
words.sort()
# merge whisper's split tokens ("5" ".3," / "multi" "-connections")
merged = []
for w in words:
    if merged and (w[2].startswith('.') or w[2].startswith('-')) and w[0] - merged[-1][1] < 0.4:
        merged[-1][1] = w[1]; merged[-1][2] += w[2]
    else:
        merged.append(w)
m2 = []
for w in merged:  # "True" "Sense" -> "TruSense"
    if m2 and m2[-1][2] == 'True' and w[2].startswith('Sense'):
        m2[-1][1] = w[1]; m2[-1][2] = 'TruSense' + w[2][5:]
    else:
        m2.append(w)
merged = m2
for w in merged:
    w[2] = w[2].replace('TrueSense', 'TruSense').replace('favourite', 'favourite')
    if w[2].lower().startswith('world') and w[2].endswith('-class'):
        w[2] = 'world-class'
# group words into caption lines: break after punctuation or at ~30 chars, never across a cut,
# and fold one/two-word leftovers into the previous line
lines, cur = [], []
def width(L): return len(' '.join(x[2] for x in L))
for w in merged:
    if cur and (width(cur + [w]) > 32 or w[0] - cur[-1][1] > 0.6
                or seg_end_out(cur[0][0]) != seg_end_out(w[0])):
        lines.append(cur); cur = []
    cur.append(w)
    if w[2][-1] in '.?,' and width(cur) > 12:
        lines.append(cur); cur = []
if cur:
    lines.append(cur)
fixed = []
for L in lines:
    if fixed and width(L) <= 10 and seg_end_out(fixed[-1][0][0]) == seg_end_out(L[0][0]) \
            and width(fixed[-1] + L) <= 40 and L[0][0] - fixed[-1][-1][1] < 0.6:
        fixed[-1] = fixed[-1] + L
    else:
        fixed.append(L)
rows = []
prev = '.'
for L in fixed:
    s, e = L[0][0], min(L[-1][1] + 0.15, seg_end_out(L[0][0]) - 0.04)
    txt = ' '.join(x[2] for x in L)
    if prev[-1] in '.?':
        txt = txt[0].upper() + txt[1:]
    prev = txt
    rows.append([s, e, txt])
for i in range(len(rows) - 1):
    if rows[i + 1][0] - rows[i][1] < 0.35 and seg_end_out(rows[i][0]) == seg_end_out(rows[i + 1][0]):
        rows[i][1] = rows[i + 1][0]


# --- render: phrase-timed punch zooms on talking shots (reference style), B-roll keeps its slow push ---
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import autozoom as AZ
LEVELS = [1.0, 1.32, 1.12, 1.36]
jobs, phase, off = [], 0, 0.0
for k, (vs, vi, as_, ai, d, zk, fy, cx) in enumerate(FULL):
    if vs == as_:
        starts = [r[0] - off for r in rows if off - 0.01 <= r[0] < off + d]
        zk, phase = AZ.auto_keys(d, starts, LEVELS, phase=phase)
        if k == 0:  # open on a tight close-up and ease out to the full frame
            zk = [(0.0, 1.9), (1.2, 1.0)] + [kz for kz in zk[1:] if kz[0] > 1.25]
    off += d
    vf = AZ.make_vf(zk, fy, cx, LUT)
    sf = segfiles[k]
    if os.environ.get('REUSE') and os.path.exists(sf) and str(k) not in os.environ.get('REDO', '').split(','):
        continue
    jobs.append((sf, ['ffmpeg', '-nostdin', '-v', 'error', '-y', '-threads', '2', '-ss', f'{vi:.3f}', '-i', D + vs + '.MP4',
                 '-ss', f'{ai:.3f}', '-i', D + as_ + '.MP4', '-t', f'{d:.3f}', '-map', '0:v:0', '-map', '1:a:0',
                 '-vf', vf, '-af', f"pan=mono|c0=c0,afade=t=in:d=0.03,afade=t=out:st={d-0.04:.3f}:d=0.04",
                 '-c:v', 'prores_ks', '-profile:v', '3', '-c:a', 'pcm_s16le', sf]))
AZ.render_all(jobs, workers=2)

ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "WrapStyle: 0", "",
       "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: Cap,Inter SemiBold,50,&H00F0F0F0,&H00F0F0F0,&H73505050,&H00000000,0,0,0,0,100,100,0,0,3,12,0,2,120,120,330,1",
       "Style: Key,Inter Display,66,&H00FFFFFF,&H00FFFFFF,&H60000000,&H50000000,-1,0,0,0,100,100,0,0,1,1.6,4,8,80,80,190,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for s, e, t in rows:
    ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{{\\fad(60,60)}}{t}")
# brief's on-screen text column
T0 = tmap('C0256', 2.86)
ITEMS = [(tmap('C0256', 5.98), '1. Quality components'), (tmap('C0256', 7.58), '2. Battery life'),
         (tmap('C0256', 10.12), '3. Sound')]
LIST_END = tmap('C0256', 10.98) + 0.2
keys = []  # client: no top captions
for s0, e0, t in keys:
    ass.append(f"Dialogue: 1,{ts(s0)},{ts(e0)},Key,,0,0,0,,"
               f"{{\\fad(180,180)\\fscx92\\fscy92\\t(0,220,\\fscx100\\fscy100)}}{t}")
open(O + 'captions.ass', 'w').write("\n".join(ass) + "\n")

LT_IN = 0.35                    # lower third on his first shot
SFX_WHOOSH = sum(x[4] for x in segs[:6]) - 0.15  # into the "time machine" B-roll
fc = ["".join(f"[{k}:v][{k}:a]" for k in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac0]",
      "[ac0]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[vox]",
      f"[{n+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0,adelay={int(SFX_WHOOSH*1000)}|{int(SFX_WHOOSH*1000)}[s1]",
      *[f"[{n+2+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0,adelay={int(t*1000)}|{int(t*1000)}[p{i}]"
        for i, (t, _) in enumerate(ITEMS)],
      "[vox][s1]" + "".join(f"[p{i}]" for i in range(len(ITEMS))) +
      f"amix=inputs={2 + len(ITEMS)}:duration=first:normalize=0,alimiter=limit=0.89[ac]",
      f"[{n}:v]format=rgba,fade=t=in:st={LT_IN:.2f}:d=0.4:alpha=1,fade=t=out:st={LT_IN+4.2:.2f}:d=0.4:alpha=1[lt]",
      f"[vc][lt]overlay=x=0:y='-230+if(lt(t,{LT_IN:.2f}),24,if(lt(t,{LT_IN+0.4:.2f}),24*(1-(t-{LT_IN:.2f})/0.4),0))':eval=frame:shortest=1:format=auto[vl]",
      f"[vl]format=yuv420p,ass={O}captions.ass:fontsdir=/usr/share/fonts/opentype/inter[vo]"]
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y']
for sf in segfiles:
    cmd += ['-i', sf]
cmd += ['-loop', '1', '-framerate', '50', '-i', LT, '-i', SC + 'sfx/whoosh.wav']
for _ in ITEMS:
    cmd += ['-i', SC + 'sfx/pop.wav']
import broll as BR
I1, I2, I3 = (t for t, _ in ITEMS)
BROLL = [(I1, I2, 'C0301', 0.5, 0.5, 1.0, 1.06),                                   # 1. quality of the components
         (I2, I2 + 0.95, 'C0302', 0.3, 0.5, 1.0, 1.04),                            # 2. battery life (LED meter, 0.95s)
         (I3, tmap('C0256', 11.02), 'C0325', 14.0, 0.45, 1.0, 1.05),               # 3. quality of the sound
         (tmap('C0257', 37.40), tmap('C0257', 40.40), 'C0589', 3.0, 0.5, 1.0, 1.06),   # "...with Soundbox as well"
         (tmap('C0257', 43.60), tmap('C0257', 46.40), 'C0582', 6.0, 0.5, 1.0, 1.05),  # "emotional journey for you" (hard cut)
         (tmap('C0257', 46.40), tmap('C0257', 49.00), 'C0648', 0.2, 0.5, 1.0, 1.05)]  # hard cut  # "transport you to a time and a place"
fc, cmd = BR.inject(fc, cmd, BROLL, LUT, O)
cmd += ['-filter_complex', ";".join(fc), '-map', '[vo]', '-map', '[ac]', '-t', f'{total:.3f}',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT]
print("total", round(total, 2))
for r in rows:
    print(f"{r[0]:6.2f}-{r[1]:6.2f} {r[2]}")
subprocess.run(cmd, check=True)
