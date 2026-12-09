# S-Log3 / S-Gamut3.Cine -> Rec.709 3D LUT with a soft filmic curve.
# Input RGB is ffmpeg's limited->full expanded value; the stored 10-bit code is recovered from it.
# usage: slog3_lut.py out.cube [exposure] [saturation] [r_gain] [b_gain]
import sys, numpy as np
N = 65
out = sys.argv[1]
expo = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
sat = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
rg = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
bg = float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
M = np.array([[1.6269474097, -0.5401385389, -0.0868088708],
              [-0.1785155271, 1.4179409275, -0.2394254004],
              [0.0444361150, -0.1959199662, 1.2403560295]])

def slog3_to_lin(v):
    c = (64 + v * 876) / 1023.0
    return np.where(c >= 171.2102946929 / 1023,
                    (10 ** ((c * 1023 - 420) / 261.5)) * 0.19 - 0.01,
                    (c * 1023 - 95) * 0.01125 / (171.2102946929 - 95))

def filmic(x):
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    return np.clip(x * (a * x + b) / (x * (c * x + d) + e), 0, 1)

g = np.linspace(0, 1, N)
B, G, R = np.meshgrid(g, g, g, indexing='ij')
rgb = np.stack([R, G, B], -1).reshape(-1, 3)
lin = slog3_to_lin(rgb) @ M.T
lin = np.maximum(lin, 0) * expo * np.array([rg, 1.0, bg])
y = lin @ np.array([0.2126, 0.7152, 0.0722])
lin = np.maximum(y[:, None] + (lin - y[:, None]) * sat, 0)
o = filmic(lin * 0.62) ** (1 / 2.2)
with open(out, 'w') as f:
    f.write(f"LUT_3D_SIZE {N}\n")
    for r in o:
        f.write(f"{r[0]:.6f} {r[1]:.6f} {r[2]:.6f}\n")
