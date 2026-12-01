"""Sound effects for the Poyais short (no music): shared SFX library (synth + real samples) from finance_shorts/audio/sound.py
plus waves, rain and jungle ambience. Cues follow the tightened voiceover (vo_tight.wav, 79.6 s).

    python3 -m finance_shorts.audio.poyais.sfx   ->  finance_shorts/audio/poyais/sfx.wav  (stereo, 48 kHz)
"""
from pathlib import Path

import numpy as np
import soundfile as sf

from finance_shorts.audio.sound import SR, sfx_lib, load_real, place, norm, noise, filt, t_

D = Path(__file__).resolve().parent
TOTAL = 76.1


def extra(L):
    d = 4.0  # sea waves: slow swells of filtered noise
    tt = t_(d)
    L["waves"] = norm(filt(noise(d, "pink"), "low", 900) * (0.35 + 0.65 * np.sin(np.pi * tt / 2.0) ** 2))
    d = 3.5  # rain: steady hiss with soft gusts
    L["rain"] = norm(filt(noise(d), "band", [1500, 9000]) * (0.8 + 0.2 * np.sin(2 * np.pi * t_(d) / 1.7)))
    d = 0.6  # paper/notes flutter
    L["notes"] = norm(filt(noise(d, "pink"), "band", [1500, 7000]) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 3)
    return L


# (time, effect, gain dB, pan) - v3 timeline (new voiceover, 75.9 s). Levels are relative; the mix sets the stem loudness.
CUES = [
    (0.0, "choir", -14, 0), (0.05, "whoosh", -10, 0), (0.6, "tink", -14, -0.3), (1.2, "tink", -14, 0.3), (1.8, "tink", -15, 0),
    (2.3, "crunch", -6, 0), (2.32, "thud", -6, 0), (2.45, "swish", -10, 0),
    (3.5, "kaching", -6, 0), (3.6, "notes", -10, -0.2), (4.3, "notes", -11, 0.2), (5.1, "notes", -11, 0), (3.5, "murmur", -14, 0),
    (7.0, "swish", -12, 0), (8.3, "tink", -10, 0),
    (8.85, "murmur", -16, 0), (11.5, "clink", -8, 0.2), (13.9, "murmur", -12, 0),
    (16.0, "ding", -8, 0), (16.02, "tink", -10, 0),
    (16.6, "flutter", -10, 0), (17.7, "choir", -14, 0), (18.7, "swish", -14, 0), (19.7, "swish", -14, 0),
    (20.7, "waves", -18, 0), (20.9, "tink", -12, -0.2), (21.6, "tink", -12, 0.2), (22.3, "tink", -12, 0), (23.0, "tink", -13, 0.3),
    (23.7, "murmur", -10, 0), (23.75, "stampede", -16, 0), (25.0, "flutter", -10, 0), (26.3, "kaching", -8, 0),
    (27.7, "clunk", -8, 0.2), (28.25, "clunk", -9, 0.2), (28.8, "clunk", -9, 0.2), (27.9, "notes", -10, 0.2), (28.6, "notes", -11, -0.2),
    (30.0, "kaching", -8, 0), (30.05, "clink", -10, 0),
    (31.5, "swish", -14, 0), (33.55, "ding", -8, 0), (33.6, "slots", -18, 0),
    (36.0, "pop", -14, 0), (37.85, "crunch", -9, 0), (37.9, "swish", -12, 0),
    (38.5, "whoosh", -12, 0), (38.6, "waves", -20, 0), (40.6, "waves", -21, 0),
    (42.4, "waves", -20, 0), (44.0, "swish", -14, 0),
    (45.9, "crickets", -22, 0), (47.0, "bonk", -10, -0.2), (48.6, "bonk", -10, 0.2), (50.1, "trombone", -10, 0),
    (50.6, "rain", -20, 0), (51.95, "waves", -22, 0), (52.85, "rain", -20, 0), (54.3, "rain", -22, 0),
    (56.15, "swish", -14, 0), (57.1, "swish", -14, 0), (58.3, "kaching", -12, 0), (59.7, "boing", -12, 0),
    (60.3, "thud", -10, 0), (61.05, "gavel", -6, 0), (61.75, "whoosh", -14, 0),
    (62.4, "kaching", -10, 0), (62.5, "choir", -18, 0),
    (65.0, "whoosh", -12, 0), (68.2, "beep", -14, 0), (69.4, "rocket", -14, 0),
    (70.6, "whoosh", -12, 0), (71.0, "crickets", -22, 0),
    (72.5, "pop", -10, 0), (72.6, "ding", -14, 0),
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
