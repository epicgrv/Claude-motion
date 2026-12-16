#!/usr/bin/env python3
"""Flag any shot shorter than 0.3s (a flash frame between cuts). usage: flashcheck.py <video>..."""
import re, subprocess, sys

for f in sys.argv[1:]:
    log = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vf',
                          "scale=270:-2,select='gt(scene,0.25)',metadata=print:key=lavfi.scene_score",
                          '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    cuts = [float(t) for t in re.findall(r'pts_time:([0-9.]+)', log)]
    bad = [f"{a:.2f}-{b:.2f}" for a, b in zip(cuts, cuts[1:]) if b - a < 0.3]
    print(f.split('/')[-1], 'cuts', len(cuts), 'FLASH ' + ' '.join(bad) if bad else 'clean')
