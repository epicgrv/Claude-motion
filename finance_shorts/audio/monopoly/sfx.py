"""Sound effects for the prize-game short: shared SFX library (synth + real samples) from finance_shorts/audio/sound.py
plus a phone ring and a sticker peel. Cues follow the tightened voiceover (vo_hook.wav, 48.76 s).

    python3 -m finance_shorts.audio.monopoly.sfx   ->  finance_shorts/audio/monopoly/sfx.wav  (stereo, 48 kHz)
"""
from pathlib import Path

import numpy as np
import soundfile as sf

from finance_shorts.audio.sound import SR, sfx_lib, load_real, place, norm, noise, filt, t_

D = Path(__file__).resolve().parent
TOTAL = 49.0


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


PRESS = [k / 1.8 for k in range(6)] + [12.91 + k / 1.8 for k in range(6)]
S = 0.21  # everything after the hook moved 0.21 s later
CUES = [
    # hook: the guard with the gold piece -> "was stealing them"
    (0.0, "thud", -7, 0), (0.0, "whoosh", -13, 0), (0.25, "swish", -19, -0.3), (0.8, "swish", -19, 0.3), (1.45, "swish", -20, 0),
    (1.93, "slam", -6, 0), (2.3, "tink", -10, 0.2), (2.33, "ding", -12, 0.2),
    # sticker peel -> TRY AGAIN
    (3.3, "whoosh", -14, 0), (3.5, "peel", -10, 0.1), (4.65, "bonk", -10, 0),
    # diner: TRY AGAIN pops everywhere
    (6.35, "murmur", -15, 0), (6.55, "pop", -13, -0.3), (7.05, "boop", -13, 0.2), (7.75, "pop", -12, 0.3), (8.3, "boop", -13, -0.2), (8.8, "pop", -12, 0),
    (9.8, "whoosh", -15, 0), (13.9 + S, "kaching", -14, 0),
    (15.96 + S, "slam", -6, -0.2), (16.68 + S, "slam", -6, 0.2), (17.52 + S, "slam", -5, 0),
    (18.4 + S, "crickets", -22, 0), (20.75 + S, "swish", -12, 0), (21.6 + S, "tink", -11, 0.3), (22.25 + S, "swish", -12, 0), (23.05 + S, "click", -9, 0),
    (24.6 + S, "trombone", -12, 0),
    (27.22 + S, "kaching", -10, -0.2), (27.78 + S, "kaching", -10, 0), (28.5 + S, "kaching", -9, 0.2),
    (29.0 + S, "murmur", -12, 0), (29.05 + S, "choir", -18, 0), (29.1 + S, "flutter", -14, 0), (30.75 + S, "swish", -10, 0.3), (31.35 + S, "clink", -10, 0.4),
    (32.2 + S, "slots", -14, 0), (33.9 + S, "kaching", -6, 0),
    (35.2 + S, "whoosh", -15, 0), (36.0 + S, "phone", -10, 0.1), (38.75 + S, "click", -8, 0.1),
    (41.74 + S, "thud", -6, 0), (41.76 + S, "ding", -14, 0),
    (42.62 + S, "slam", -3, 0),
    (44.1 + S, "whoosh", -15, 0), (44.55 + S, "peel", -10, 0.1), (45.5 + S, "bonk", -12, 0),
    (46.8 + S, "swish", -12, 0.3), (47.3 + S, "tink", -10, 0.2), (47.35 + S, "ding", -13, 0.2),
] + [(t, "clunk", -20, -0.3) for t in PRESS] + [(39.6 + S + k * 0.26, "tink", -17, -0.4 + 0.1 * k) for k in range(8)]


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
