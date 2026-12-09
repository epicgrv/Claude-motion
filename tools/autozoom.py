# Shared helpers: phrase-timed punch-in/punch-out zooms (eased, like the reference edit) and parallel segment renders.
import os, subprocess
from concurrent.futures import ThreadPoolExecutor


def auto_keys(dur, starts, levels, min_gap=1.6, ease=0.22, drift=0.02, phase=0):
    """Zoom keys for one talking segment: switch level at phrase starts (at most every min_gap s),
    with a short eased move into each new framing and a slow drift while holding."""
    keys, cur, last, i = [(0.0, levels[phase % len(levels)])], levels[phase % len(levels)], 0.0, phase
    for s in sorted(starts):
        if s - last < min_gap or s < 0.5 or dur - s < 0.8:
            continue
        i += 1
        nxt = levels[i % len(levels)]
        t0 = max(s - 0.08, keys[-1][0] + 0.05)
        keys.append((t0, cur + drift * min(1, (t0 - last) / 3)))
        keys.append((t0 + ease, nxt))
        cur, last = nxt, t0 + ease
    keys.append((dur, cur + drift))
    return keys, i + 1


def zexpr(keys):
    e = f"{keys[0][1]}"
    for (t0, z0), (t1, z1) in zip(keys, keys[1:]):
        if abs(z1 - z0) < 1e-6 or t1 <= t0:
            continue
        u = f"clip((t-{t0:.3f})/{t1 - t0:.3f},0,1)"
        e += f"+({z1 - z0:.4f})*({u})*({u})*(3-2*({u}))"
    return e


def render_all(jobs, workers=2):
    """jobs: list of (outfile, ffmpeg argv). Runs them in parallel."""
    def run(j):
        subprocess.run(j[1], check=True)
        print('rendered', os.path.basename(j[0]), flush=True)
    with ThreadPoolExecutor(workers) as ex:
        list(ex.map(run, jobs))


def make_vf(keys, fy, cx, lut):
    """Fixed-size pipeline (no per-frame frame-size changes downstream): optional 9:16 window from a 16:9
    source, then zoompan straight from the 4K frame to 1080x1920 (zoom 1.0 = whole 9:16 frame),
    then the S-Log3 LUT at output size."""
    z = zexpr(keys).replace('(t-', '(in/50-')
    pre = ''
    if cx is not None:
        pre = f"crop=1216:2160:x='min(max(iw*{cx}-608,0),iw-1216)':y=0,"
    return (pre + f"fps=50,zoompan=z='max({z},1)':x='(iw-iw/zoom)/2':y='(ih-ih/zoom)*{fy}':d=1:s=1080x1920:fps=50,"
            f"scale=in_range=tv:out_range=pc:in_color_matrix=bt709,format=rgb48le,"
            f"lut3d=file={lut}:interp=tetrahedral,setsar=1,"
            f"scale=out_color_matrix=bt709:out_range=tv,format=yuv422p10le")
