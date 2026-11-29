"""Sound effects for the Poyais short (no music): shared SFX library (synth + real samples) from finance_shorts/audio/sound.py
plus waves, rain and jungle ambience. Cues follow the tightened voiceover (vo_tight.wav, 79.6 s).

    python3 -m finance_shorts.audio.poyais.sfx   ->  finance_shorts/audio/poyais/sfx.wav  (stereo, 48 kHz)
"""
from pathlib import Path

import numpy as np
import soundfile as sf

from finance_shorts.audio.sound import SR, sfx_lib, load_real, place, norm, noise, filt, t_

D = Path(__file__).resolve().parent
TOTAL = 79.7


def extra(L):
    d = 4.0  # sea waves: slow swells of filtered noise
    tt = t_(d)
    L["waves"] = norm(filt(noise(d, "pink"), "low", 900) * (0.35 + 0.65 * np.sin(np.pi * tt / 2.0) ** 2))
    d = 3.5  # rain: steady hiss with soft gusts
    L["rain"] = norm(filt(noise(d), "band", [1500, 9000]) * (0.8 + 0.2 * np.sin(2 * np.pi * t_(d) / 1.7)))
    d = 0.6  # paper/notes flutter
    L["notes"] = norm(filt(noise(d, "pink"), "band", [1500, 7000]) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 3)
    return L


# (time, effect, gain dB, pan)
CUES = [
    (0.25, "whoosh", -12, 0), (0.35, "choir", -16, 0), (0.9, "tink", -16, -0.3), (1.2, "tink", -16, 0.3),
    (3.88, "thud", -6, 0), (3.9, "slap", -8, 0), (4.05, "crunch", -12, 0),
    (4.6, "rain", -24, 0), (5.0, "murmur", -16, 0), (8.0, "murmur", -18, 0),
    (13.35, "ding", -10, 0), (13.4, "tink", -12, 0),
    (14.0, "choir", -15, 0), (18.2, "whoosh", -16, 0), (21.9, "tink", -14, -0.2), (22.6, "tink", -14, 0.2), (23.3, "tink", -14, 0), (24.0, "tink", -15, 0.3),
    (25.0, "murmur", -10, 0), (25.1, "stampede", -18, 0), (26.7, "flutter", -12, 0), (28.6, "kaching", -10, 0),
    (31.8, "clunk", -10, 0.3), (32.3, "clunk", -11, 0.3), (32.8, "clunk", -11, 0.3), (31.9, "notes", -13, 0.2), (32.9, "notes", -14, -0.2), (34.0, "kaching", -13, 0),
    (35.4, "swish", -14, 0), (37.8, "ding", -11, 0), (38.4, "slots", -18, 0),
    (40.7, "pop", -16, 0), (42.55, "pop", -5, 0), (42.6, "boing", -12, 0),
    (43.3, "waves", -16, 0), (43.4, "whoosh", -14, 0), (45.0, "waves", -17, 0),
    (47.3, "waves", -16, 0), (48.9, "thud", -14, 0),
    (49.6, "crickets", -18, 0), (50.76, "bonk", -10, -0.2), (52.36, "bonk", -10, 0.2), (53.84, "trombone", -10, 0),
    (54.5, "rain", -14, 0), (56.7, "rain", -15, 0), (58.0, "rain", -16, 0),
    (60.3, "swish", -14, 0), (62.2, "kaching", -14, 0), (63.6, "boing", -14, 0),
    (64.9, "gavel", -6, 0), (65.5, "whoosh", -16, 0),
    (66.4, "kaching", -10, 0), (66.5, "choir", -18, 0),
    (68.8, "whoosh", -14, 0), (71.4, "beep", -14, 0), (72.2, "beep", -14, 0), (73.0, "rocket", -14, 0),
    (74.5, "whoosh", -12, 0), (75.0, "crickets", -18, 0),
    (76.4, "pop", -10, 0), (76.5, "ding", -14, 0),
]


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
