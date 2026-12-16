# TruSense "Answering Your Questions" reel build.
# Same look as Reel 1: S-Log3 grade, eased zooms from 4K, captions, brief on-screen text kept off the face,
# founder lower third, one whoosh into the product B-roll.
import json, os, re, subprocess, sys
SC = '/tmp/claude-0/s/720087374437/scratchpad/'
D = SC + 'drv/raw/'
O = SC + 'qa/'
os.makedirs(O, exist_ok=True)
LUT = SC + 'g/v2.cube'
LT = SC + 'r1/lt.png'
OUT = sys.argv[1] if len(sys.argv) > 1 else O + 'QA.mp4'
WORDS = json.load(open(SC + 'drv/wav/r2w/words.json'))

# (video_src, v_in, audio_src, a_in, dur, zoom keys [(t, z)], vertical focus, horizontal centre for 16:9 sources)
segs = [
    # Q1 (asked in the C0264 take, answered best in C0267)
    ('C0264', 4.50, 'C0264', 4.50, 2.70, [(0, 1.0), (2.70, 1.04)], 0.30, 0.50),  # starts after the crew's "and action"
    ('C0267', 5.75, 'C0267', 5.75, 5.85, [(0, 1.06), (5.85, 1.10)], 0.30, 0.52),
    ('C0642', 2.00, 'C0267', 11.60, 4.00, [(0, 1.0), (4.00, 1.08)], 0.50, None),     # "80 watts ... 160 watts"
    ('C0267', 15.85, 'C0267', 15.85, 12.10, [(0, 1.0), (9.10, 1.03), (9.50, 1.12), (12.10, 1.14)], 0.30, 0.52),
    # Q2 Christmas gift
    ('C0264', 81.85, 'C0264', 81.85, 3.45, [(0, 1.0), (3.45, 1.03)], 0.30, 0.50),
    ('C0264', 86.05, 'C0264', 86.05, 14.75, [(0, 1.06), (13.00, 1.09), (13.40, 1.16), (14.75, 1.17)], 0.30, 0.50),
    # Q3 drop it on my foot
    ('C0267', 52.35, 'C0267', 52.35, 2.00, [(0, 1.0), (2.00, 1.02)], 0.30, 0.52),
    ('C0267', 55.05, 'C0267', 55.05, 3.55, [(0, 1.06), (3.55, 1.09)], 0.30, 0.52),
    ('C0310', 0.60, 'C0267', 58.60, 4.80, [(0, 1.0), (4.80, 1.06)], 0.40, None),     # "2.5 kilos ... 5 kilos"
    ('C0267', 63.40, 'C0267', 63.40, 7.10, [(0, 1.04), (4.70, 1.07), (5.10, 1.15), (7.10, 1.17)], 0.30, 0.52),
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
QS = [(0.0, 2.70, 'Do I need to buy two to get\\Nthe full experience?'),
      (tmap('C0264', 81.85), tmap('C0264', 85.30), 'Is this a good Christmas gift?'),
      (tmap('C0267', 52.35), tmap('C0267', 54.35), 'What happens if I drop it\\Non my foot?')]
FIX = {'.3,': '5.3,', '-connections': 'multi-connections', 'boot.': 'do.', 'TrueSense': 'TruSense'}
words = []
for src in ('C0264', 'C0267'):
    for w, a, b in WORDS[src]:
        o = tmap(src, a)
        if o is None:
            continue
        e = tmap(src, b)
        if e is None:  # word runs past the cut: keep it, end at the cut
            e = seg_end_out(o) - 0.04
        if any(q0 - 0.05 <= o < q1 for q0, q1, _ in QS):
            continue
        words.append([o, e, w.strip()])
words.sort()
# merge whisper's split tokens ("5" ".3," / "multi" "-connections")
merged = []
for w in words:
    if merged and (w[2].startswith('.') or w[2].startswith('-')) and w[0] - merged[-1][1] < 0.4:
        merged[-1][1] = w[1]; merged[-1][2] += w[2]
    else:
        merged.append(w)

for i in range(len(merged) - 1):  # "a L" -> "an L"
    if merged[i][2] == 'a' and merged[i + 1][2] == 'L':
        merged[i][2] = 'an'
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
    txt = ' '.join(x[2] for x in L).replace('2 .5', '2.5')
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
LEVELS = [1.0, 1.16, 1.06, 1.2]
jobs, phase, off = [], 0, 0.0
for k, (vs, vi, as_, ai, d, zk, fy, cx) in enumerate(FULL):
    if vs == as_:
        starts = [r[0] - off for r in rows if off - 0.01 <= r[0] < off + d]
        zk, phase = AZ.auto_keys(d, starts, LEVELS, phase=phase)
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
       "Style: Key,Inter Display Light,56,&H00FFFFFF,&H00FFFFFF,&H73505050,&H00000000,0,0,0,0,100,100,0,0,3,14,0,8,80,80,200,1", "",
       "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for s, e, t in rows:
    ass.append(f"Dialogue: 0,{ts(s)},{ts(e)},Cap,,0,0,0,,{{\\fad(60,60)}}{t}")
# brief's on-screen text column
keys = [(q0 + 0.05, q1 + 1.2, t) for q0, q1, t in QS]
# spec supers removed (client: show each product on screen instead)
for s0, e0, t in keys:
    ass.append(f"Dialogue: 1,{ts(s0)},{ts(e0)},Key,,0,0,0,,"
               f"{{\\fad(180,180)\\fscx92\\fscy92\\t(0,220,\\fscx100\\fscy100)}}{t}")
open(O + 'captions.ass', 'w').write("\n".join(ass) + "\n")

LT_IN = tmap('C0267', 6.0)      # lower third as he starts the first answer
SFX_WHOOSH = sum(x[4] for x in segs[:2]) - 0.15  # into the first product B-roll
fc = ["".join(f"[{k}:v][{k}:a]" for k in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac0]",
      "[ac0]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000,aformat=channel_layouts=stereo[vox]",
      f"[{n+1}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.25,adelay={int(SFX_WHOOSH*1000)}|{int(SFX_WHOOSH*1000)}[s1]",
      *[f"[{n+2+i}:a]aresample=48000,aformat=channel_layouts=stereo,volume=0.45,adelay={int((q0+0.05)*1000)}|{int((q0+0.05)*1000)}[p{i}]"
        for i, (q0, _, _) in enumerate(QS)],
      "[vox][s1]" + "".join(f"[p{i}]" for i in range(len(QS))) +
      f"amix=inputs={2 + len(QS)}:duration=first:normalize=0,alimiter=limit=0.89[ac]",
      f"[{n}:v]format=rgba,fade=t=in:st={LT_IN:.2f}:d=0.4:alpha=1,fade=t=out:st={LT_IN+4.2:.2f}:d=0.4:alpha=1[lt]",
      f"[vc][lt]overlay=x=0:y='-230+if(lt(t,{LT_IN:.2f}),24,if(lt(t,{LT_IN+0.4:.2f}),24*(1-(t-{LT_IN:.2f})/0.4),0))':eval=frame:shortest=1:format=auto[vl]",
      f"[vl]format=yuv420p,ass={O}captions.ass:fontsdir=/usr/share/fonts/opentype/inter[vo]"]
cmd = ['ffmpeg', '-nostdin', '-v', 'error', '-y']
for sf in segfiles:
    cmd += ['-i', sf]
cmd += ['-loop', '1', '-framerate', '50', '-i', LT, '-i', SC + 'sfx/whoosh.wav']
for _ in QS:
    cmd += ['-i', SC + 'sfx/pop.wav']
import broll as BR
BROLL = [(tmap('C0267', 11.60), tmap('C0267', 13.40), 'C0586', 6.0, 0.5, 1.0, 1.06),   # "Soundbox is 80 watts"
         (tmap('C0267', 13.40), tmap('C0267', 15.60), 'C0648', 0.5, 0.5, 1.0, 1.06),   # "Soundbox Pro is 160 watts"
         (tmap('C0267', 19.10), tmap('C0267', 21.40), 'C0567', 2.0, 0.5, 1.0, 1.05),   # "two together ... an L and an R"
         # gift section
         (tmap('C0264', 91.90), tmap('C0264', 94.20), 'C0325', 14.0, 0.45, 1.0, 1.05), # "love it, use it, enjoy it"
         (tmap('C0264', 94.20), tmap('C0264', 96.30), 'C0310', 1.0, 0.4, 1.0, 1.05),   # "for the rest of the few years"
         (tmap('C0264', 96.30), tmap('C0264', 97.60), 'C1216', 0.5, 0.45, 1.0, 1.05),  # "thank you every single day"
         (tmap('C0264', 97.60), tmap('C0264', 98.70), 'C0584', 4.0, 0.5, 1.02, 1.07),  # "they enjoy it?"
         # drop it on my foot
         (tmap('C0267', 58.60), tmap('C0267', 60.95), 'C0317', 2.0, 0.4, 1.0, 1.05),   # "the Soundbox is just 2.5 kilos"
         (tmap('C0267', 60.95), tmap('C0267', 63.40) + 0.04, 'C0674', 1.0, 0.5, 1.0, 1.06)]   # "the Soundbox Pro is about 5 kilos"
fc, cmd = BR.inject(fc, cmd, BROLL, LUT, O)
cmd += ['-filter_complex', ";".join(fc), '-map', '[vo]', '-map', '[ac]', '-t', f'{total:.3f}',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
        '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv',
        '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', OUT]
print("total", round(total, 2))
for r in rows:
    print(f"{r[0]:6.2f}-{r[1]:6.2f} {r[2]}")
subprocess.run(cmd, check=True)
