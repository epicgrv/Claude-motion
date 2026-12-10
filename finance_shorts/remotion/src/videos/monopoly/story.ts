// "Why Nobody Won the Burger Prize Game for 12 Years": 16 shots timed to the hook-first voiceover (48.76 s); shot 3 (the guard) opens the video.
import { V3, CUP, STK, PLANT, BACK, STUDIO, FBI, JAIL, SWAP, BOARD } from "./sets";
import { VO_DUR } from "./vo";

export const FPS = 30;
export const TOTAL = Math.ceil((VO_DUR + 0.25) * FPS);
export type Light = "day" | "golden";
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { p0: V3; l0: V3; p1?: V3; l1?: V3; fov?: [number, number] | number; roll?: [number, number] | number; ease?: "io" | "o" | "i" | "lin" };
export type Shot = { id: number; name: string; s: number; e: number; light: Light; cam: Key; dof: number; sunAz?: number; sunEl?: number };

/** moments (seconds, from the word timings) */
export const PEEL1: [number, number] = [3.5, 4.65];      // hook peel -> TRY AGAIN
export const PEEL2: [number, number] = [44.76, 45.71];    // loop peel
export const POCKET_T = 2.3;                              // "stealing them": gold piece into the jacket
export const STAMPS = [16.17, 16.89, 17.73];             // sealed / escorted / untouchable
export const SWAP_OUT: [number, number] = [20.96, 21.96]; // gold piece slides out ("in his pocket")
export const SWAP_IN: [number, number] = [22.46, 23.31];   // grey piece slides in ("in its place")
export const BUYERS = [27.43, 27.99, 28.71];               // friends / family / strangers
export const CUT_T = 30.96;                               // "paid him a cut": cash to Jerry
export const COUNT: [number, number] = [32.41, 34.11];      // $ counter 0 -> 24,000,000
export const RING: [number, number] = [36.21, 38.96];      // phone rings
export const STRINGS: [number, number] = [39.81, 41.81];    // red strings converge
export const REVEAL_T = 41.95;                            // "one man"
export const SLAM_T = 42.83;                              // cell door
export const GOLD_IN_T = 47.01;                            // "who's holding": the guard's hand with the gold piece

const [CX, CY, CZ] = CUP, SY = STK[1];
const D = { light: "day" as Light, dof: 0, sunAz: 150, sunEl: 68 };
const N = { light: "golden" as Light, dof: 0, sunAz: 160, sunEl: 70 };
const CUPCAM = (): Key => ({ p0: [CX + 0.03, SY + 0.27, CZ + 0.58], l0: [CX, SY - 0.025, CZ], p1: [CX + 0.02, SY + 0.245, CZ + 0.52], l1: [CX, SY - 0.025, CZ], fov: [40, 40], ease: "io" });
export const SHOTS: Shot[] = [
  { id: 3, name: "guard steals", s: 0, e: 3.3, ...N, cam: { p0: [PLANT + 2.1, 1.62, -0.6], l0: [PLANT + 2.0, 1.3, -5.0], p1: [PLANT + 2.05, 1.6, -1.5], l1: [PLANT + 2.0, 1.32, -5.0], fov: [42, 40] } },
  { id: 1, name: "peel: try again", s: 3.3, e: 6.35, ...D, cam: CUPCAM() },
  { id: 2, name: "nobody wins", s: 6.35, e: 9.8, ...D, cam: { p0: [0.15, 2.7, 7.4], l0: [0.15, 0.9, -2.6], p1: [0.15, 2.55, 6.6], l1: [0.15, 0.9, -2.6], fov: [48, 48] } },
  { id: 4, name: "ex-cop, security chief", s: 9.8, e: 12.91, ...N, cam: { p0: [PLANT + 7.5, 1.6, -0.9], l0: [PLANT + 7.5, 1.45, -6.0], p1: [PLANT + 7.45, 1.6, -1.25], l1: [PLANT + 7.5, 1.45, -6.0], fov: [44, 43], ease: "o" } },
  { id: 5, name: "from the printer", s: 12.91, e: 16.11, ...N, cam: { p0: [PLANT - 0.6, 1.9, 0.9], l0: [PLANT - 0.9, 1.2, -6.0], p1: [PLANT - 0.9, 1.8, 0.3], l1: [PLANT - 1.4, 1.2, -6.0], fov: [48, 48] } },
  { id: 6, name: "sealed escorted untouchable", s: 16.11, e: 18.51, ...N, cam: { p0: [PLANT - 4.6, 1.55, 7.2], l0: [PLANT - 4.6, 1.35, -1.0], p1: [PLANT - 5.0, 1.55, 6.4], l1: [PLANT - 5.0, 1.35, -1.0], fov: [46, 46] } },
  { id: 7, name: "nobody looking", s: 18.51, e: 20.86, ...N, cam: { p0: [BACK + 1.05, 1.65, 1.2], l0: [BACK + 1.15, 1.25, -3.2], p1: [BACK + 1.1, 1.6, 0.5], l1: [BACK + 1.15, 1.25, -3.2], fov: [44, 42] } },
  { id: 8, name: "the swap", s: 20.86, e: 24.21, ...N, cam: { p0: [SWAP[0] - 0.1, 2.02, SWAP[2] + 0.42], l0: [SWAP[0] - 0.1, 0.8, SWAP[2] - 0.07], p1: [SWAP[0] - 0.1, 1.96, SWAP[2] + 0.38], l1: [SWAP[0] - 0.1, 0.8, SWAP[2] - 0.07], fov: [40, 40] } },
  { id: 9, name: "staff cannot win", s: 24.21, e: 26.21, ...N, cam: { p0: [BACK - 2.15, 1.75, -1.3], l0: [BACK - 2.15, 1.55, -8.0], p1: [BACK - 2.15, 1.72, -1.8], l1: [BACK - 2.15, 1.55, -8.0], fov: [44, 44] } },
  { id: 10, name: "sold them", s: 26.21, e: 29.21, ...D, cam: { p0: [-3.4, 1.8, 5.0], l0: [-3.55, 1.25, -1.2], p1: [-3.45, 1.75, 4.3], l1: [-3.55, 1.25, -1.2], fov: [48, 46] } },
  { id: 11, name: "lucky winner on TV", s: 29.21, e: 32.26, ...N, sunEl: 64, cam: { p0: [STUDIO, 1.95, 2.7], l0: [STUDIO, 1.95, -6.0], p1: [STUDIO, 1.9, 1.9], l1: [STUDIO, 1.9, -6.0], fov: [48, 48] } },
  { id: 12, name: "$24 million", s: 32.26, e: 35.36, ...N, cam: { p0: [BACK + 1.75, 1.85, 1.8], l0: [BACK + 1.75, 1.8, -7.0], p1: [BACK + 1.75, 1.82, 1.0], l1: [BACK + 1.75, 1.8, -7.0], fov: [48, 47] } },
  { id: 13, name: "anonymous call", s: 35.36, e: 39.66, ...N, cam: { p0: [FBI - 0.7, 1.6, -0.1], l0: [FBI - 0.7, 1.3, -4.0], p1: [FBI - 0.7, 1.5, -0.8], l1: [FBI - 0.7, 1.25, -4.0], fov: [46, 44] } },
  { id: 14, name: "evidence board", s: 39.66, e: 42.71, ...N, cam: { p0: [BOARD[0] - 0.1, 1.6, -2.4], l0: [BOARD[0], 1.5, -8.9], p1: [BOARD[0] - 0.05, 1.6, -3.0], l1: [BOARD[0], 1.5, -8.9], fov: [44, 44] } },
  { id: 15, name: "prison", s: 42.71, e: 44.31, ...N, cam: { p0: [JAIL - 0.3, 1.6, 1.6], l0: [JAIL - 0.3, 1.4, -4.0], p1: [JAIL - 0.3, 1.6, 1.0], l1: [JAIL - 0.3, 1.4, -4.0], fov: [44, 42], ease: "o" } },
  { id: 16, name: "who's holding the winning piece", s: 44.31, e: TOTAL / FPS, ...D, cam: { p0: [CX + 0.03, SY + 0.27, CZ + 0.6], l0: [CX, SY - 0.03, CZ], p1: [CX + 0.02, SY + 0.25, CZ + 0.55], l1: [CX, SY - 0.03, CZ], fov: [40, 40] } },
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return SHOTS[i]; };

const EASE = { io: (u: number) => u * u * (3 - 2 * u), o: (u: number) => 1 - (1 - u) ** 3, i: (u: number) => u * u * u, lin: (u: number) => u };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const L3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
/** camera kicks (time, strength, decay) on the hard beats */
export const KICKS: [number, number, number][] = [[1.93, 0.035, 6], [POCKET_T, 0.012, 7], ...STAMPS.map((s): [number, number, number] => [s, 0.03, 7]), [COUNT[1], 0.02, 6], [REVEAL_T, 0.012, 7], [SLAM_T, 0.05, 6]];
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise1 = (x: number, s: number) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), w) * 2 - 1; };
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(t), u = Math.min(1, Math.max(0, (t - s.s) / (s.e - s.s)));
  const k = s.cam, e = EASE[k.ease ?? "io"](u);
  const fv = typeof k.fov === "number" ? [k.fov, k.fov] : k.fov ?? [40, 40], rl = typeof k.roll === "number" ? [k.roll, k.roll] : k.roll ?? [0, 0];
  const c: Cam = { pos: L3(k.p0, k.p1 ?? k.p0, e), look: L3(k.l0, k.l1 ?? k.l0, e), fov: lerp(fv[0], fv[1], e), roll: lerp(rl[0], rl[1], e) };
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  // hand-held drift (smaller on the close-ups so the sticker stays sharp)
  let sx = 0.003 * d * noise1(t * 0.9, 1), sy = 0.002 * d * noise1(t * 0.8, 2), rr = 0;
  for (const [tk, a, dec] of KICKS) { if (t < tk || t > tk + 1.2) continue; const env = a * Math.min(1, d) * Math.exp(-dec * (t - tk)); sx += env * Math.sin((t - tk) * 55); sy += env * Math.cos((t - tk) * 47) * 0.8; rr += env * 0.15 * Math.sin((t - tk) * 40); }
  c.look = [c.look[0] + sx, c.look[1] + sy, c.look[2]]; c.roll += rr;
  return c;
};
