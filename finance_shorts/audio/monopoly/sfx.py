"""Sound effects for the prize-game short: shared SFX library (synth + real samples) from finance_shorts/audio/sound.py
plus a phone ring and a sticker peel. Cues follow the tightened voiceover (vo_tight.wav, 48.55 s).

    python3 -m finance_shorts.audio.monopoly.sfx   ->  finance_shorts/audio/monopoly/sfx.wav  (stereo, 48 kHz)
"""
from pathlib import Path

import numpy as np
import soundfile as sf

from finance_shorts.audio.sound import SR, sfx_lib, load_real, place, norm, noise, filt, t_

D = Path(__file__).resolve().parent
TOTAL = 48.8


def extra(L):
    d = 2.6  # desk phone: two-tone ring (440 + 480 Hz) with a 20 Hz trill, ring 1.1 s / pause 0.5 s
    tt = t_(d)
    gate = ((tt % 1.6) < 1.1).astype(float) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 20 * tt)))
    L["phone"] = norm((np.sin(2 * np.pi * 440 * tt) + np.sin(2 * np.pi * 480 * tt)) * gate * 0.5)
    d = 0.9  # sticker peel: rising band of crackly noise
    tt = t_(d)
    crack = (np.random.default_rng(3).random(len(tt)) < 0.02).astype(float) * 2
    L["peel"] = norm(filt(noise(d) * 0.6 + crack, "band", [2500, 9000]) * np.sin(np.linspace(0, np.pi, len(tt))) ** 0.8)
    return L


PRESS = [5.9 + k / 1.8 for k in range(7)] + [12.7 + k / 1.8 for k in range(6)]
CUES = [
    (0.0, "whoosh", -14, 0), (0.15, "peel", -10, 0.1), (1.3, "bonk", -10, 0),
    (2.86, "murmur", -15, 0), (3.35, "pop", -13, -0.3), (3.9, "boop", -13, 0.2), (4.35, "pop", -13, 0.3), (4.75, "boop", -13, -0.2), (5.2, "pop", -12, 0),
    (5.9, "whoosh", -14, 0), (6.9, "swish", -18, -0.3), (7.7, "swish", -18, 0.3), (8.45, "tink", -10, 0.2), (8.5, "ding", -12, 0.2),
    (9.74, "whoosh", -15, 0), (13.9, "kaching", -14, 0),
    (15.96, "slam", -6, -0.2), (16.68, "slam", -6, 0.2), (17.52, "slam", -5, 0),
    (18.4, "crickets", -22, 0), (20.75, "swish", -12, 0), (21.6, "tink", -11, 0.3), (22.25, "swish", -12, 0), (23.05, "click", -9, 0),
    (24.6, "trombone", -12, 0),
    (27.22, "kaching", -10, -0.2), (27.78, "kaching", -10, 0), (28.5, "kaching", -9, 0.2),
    (29.0, "murmur", -12, 0), (29.05, "choir", -18, 0), (29.1, "flutter", -14, 0), (30.75, "swish", -10, 0.3), (31.35, "clink", -10, 0.4),
    (32.2, "slots", -14, 0), (33.9, "kaching", -6, 0),
    (35.2, "whoosh", -15, 0), (36.0, "phone", -10, 0.1), (38.75, "click", -8, 0.1),
    (41.74, "thud", -6, 0), (41.76, "ding", -14, 0),
    (42.62, "slam", -3, 0),
    (44.1, "whoosh", -15, 0), (44.55, "peel", -10, 0.1), (45.5, "bonk", -12, 0),
    (46.8, "swish", -12, 0.3), (47.3, "tink", -10, 0.2), (47.35, "ding", -13, 0.2),
] + [(t, "clunk", -20, -0.3) for t in PRESS] + [(39.6 + k * 0.26, "tink", -17, -0.4 + 0.1 * k) for k in range(8)]


def main():
    L = extra(load_real(sfx_lib()))
    buf = np.zeros((int(TOTAL * SR), 2))
    for at, name, db, pan in CUES:
        if name in L:
            place(buf, L[name], at, 10 ** (db / 20), pan)
        else:
            print("missing", name)
    buf = buf / max(1.0, np.abs(buf).max() / 0.9)
    sf.write(D / "sfx.wav", buf.astype(np.float32), SR)
    print("sfx.wav", round(len(buf) / SR, 2), "s,", len(CUES), "cues")


if __name__ == "__main__":
    main()
