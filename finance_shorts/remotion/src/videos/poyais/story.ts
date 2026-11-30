// "The Country That Didn't Exist" (Poyais, 1822): 27 shots timed to the ElevenLabs voiceover (tightened take, 79.6 s).
import { MAP, BALL, PARA, BOND, HARB, JUNG, COURT, VEN, TABLE_Y, V3, CATH_F, OPERA_F, BANK_F, edgeL, edgeR } from "./sets";
import { riverX, WATER_Y } from "./city";
import { VO_DUR } from "./vo";

export const FPS = 30;
export const TOTAL = Math.ceil((VO_DUR + 0.1) * FPS);
export type Light = "day" | "golden";
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { p0: V3; l0: V3; p1?: V3; l1?: V3; fov?: [number, number] | number; roll?: [number, number] | number; ease?: "io" | "o" | "i" | "lin" };
export type Shot = { id: number; name: string; s: number; e: number; light: Light; cam: Key; dof: number; sunAz?: number; sunEl?: number };

/** moments */
export const RISE_T = 0.3, STAMP_T = 3.9, CROWN_T = 13.4, BOND_T = 26.7, PRINT_T = 31.8, CERT_T = 37.8, POP_T = 42.55, GAVEL_T = 64.9;
/** MacGregor behind the map table */
export const MAC_TABLE: V3 = [MAP + 0.55, 0, -3.55];

const T = TABLE_Y, RX = (z: number) => PARA + riverX(z);
const IN = { light: "golden" as Light, dof: 0, sunAz: 150, sunEl: 62 };     // warm interiors (candle / lamp light)
const DAY = { light: "day" as Light, dof: 0, sunAz: 120, sunEl: 45 };
export const SHOTS: Shot[] = [
  { id: 1, name: "a country rises from the map", s: 0, e: 4.6, ...IN, cam: { p0: [MAP + 0.22, T + 1.75, -0.25], l0: [MAP + 0.22, T, -2.25], p1: [MAP + 0.24, T + 1.45, -0.55], l1: [MAP + 0.24, T, -2.25], fov: [50, 46], ease: "o" } },
  { id: 2, name: "London 1822", s: 4.6, e: 6.5, ...IN, cam: { p0: [BALL, 2.4, 6.0], l0: [BALL, 2.0, -6], p1: [BALL, 2.2, 4.6], l1: [BALL, 1.9, -6], fov: [56, 54] } },
  { id: 3, name: "the war hero arrives", s: 6.5, e: 10.8, ...IN, cam: { p0: [BALL + 0.4, 1.7, 3.2], l0: [BALL, 1.45, -2.5], p1: [BALL + 0.3, 1.65, 2.4], l1: [BALL, 1.45, -2.5], fov: [48, 46] } },
  { id: 4, name: "prince of Poyais", s: 10.8, e: 14.0, ...IN, cam: { p0: [BALL + 0.1, 1.72, 1.6], l0: [BALL, 1.6, -1.0], p1: [BALL + 0.1, 1.72, 1.25], l1: [BALL, 1.62, -1.0], fov: [44, 42], ease: "o" } },
  { id: 5, name: "a paradise (what he promised)", s: 14.0, e: 16.2, ...DAY, cam: { p0: [RX(70) + 6, 34, 70], l0: [RX(-110), 4, -110], p1: [RX(58) + 5, 29, 56], l1: [RX(-110), 4, -110], fov: [58, 56] } },
  { id: 6, name: "maps and a guidebook", s: 16.2, e: 18.2, ...IN, cam: { p0: [MAP - 0.95, T + 0.8, -1.3], l0: [MAP - 1.05, T, -2.2], p1: [MAP - 0.95, T + 0.72, -1.45], l1: [MAP - 1.05, T, -2.2], fov: [46, 44] } },
  { id: 7, name: "the cathedral", s: 18.2, e: 19.75, ...DAY, cam: { p0: [edgeL(-72) - 4, 3.0, -72], l0: [CATH_F[0] + 4, 17, CATH_F[2]], p1: [edgeL(-74) - 4, 2.8, -74], l1: [CATH_F[0] + 4, 17.5, CATH_F[2]], fov: [60, 60] } },
  { id: 30, name: "the opera house", s: 19.75, e: 20.85, ...DAY, cam: { p0: [edgeR(-38) + 2.5, 2.4, -38], l0: [OPERA_F[0] - 6, 11, OPERA_F[2]], p1: [edgeR(-40) + 2.5, 2.4, -40], l1: [OPERA_F[0] - 6, 11, OPERA_F[2]], fov: [56, 56] } },
  { id: 31, name: "the bank", s: 20.85, e: 21.9, ...DAY, cam: { p0: [edgeL(-6) - 2.5, 2.2, -6], l0: [BANK_F[0] + 4, 7, BANK_F[2]], p1: [edgeL(-8) - 2.5, 2.2, -8], l1: [BANK_F[0] + 4, 7, BANK_F[2]], fov: [56, 56] } },
  { id: 8, name: "rivers of gold", s: 21.9, e: 25.0, ...DAY, cam: { p0: [RX(30), WATER_Y + 1.1, 30], l0: [RX(4), WATER_Y + 0.2, 4], p1: [RX(26), WATER_Y + 0.95, 26], l1: [RX(2), WATER_Y + 0.1, 2], fov: [50, 48], ease: "o" } },
  { id: 9, name: "investors go crazy", s: 25.0, e: 26.5, ...IN, cam: { p0: [BOND, 1.9, 4.4], l0: [BOND, 1.4, -3], p1: [BOND, 1.85, 3.6], l1: [BOND, 1.4, -3], fov: [54, 52] } },
  { id: 10, name: "Poyais bonds", s: 26.5, e: 31.4, ...IN, cam: { p0: [BOND - 1.2, 1.95, -2.55], l0: [BOND - 1.2, 1.12, -3.55], p1: [BOND - 1.2, 1.85, -2.7], l1: [BOND - 1.2, 1.12, -3.55], fov: [46, 44] } },
  { id: 11, name: "printed money", s: 31.4, e: 35.3, ...IN, cam: { p0: [BOND + 2.6, 1.8, 2.4], l0: [BOND + 3.6, 1.4, -3.2], p1: [BOND + 2.8, 1.75, 1.7], l1: [BOND + 3.6, 1.4, -3.2], fov: [50, 48] } },
  { id: 12, name: "official shoemaker", s: 35.3, e: 40.4, ...IN, cam: { p0: [BOND - 0.25, 1.7, 2.4], l0: [BOND - 0.45, 1.45, -2.0], p1: [BOND - 0.25, 1.68, 1.9], l1: [BOND - 0.45, 1.45, -2.0], fov: [48, 46] } },
  { id: 13, name: "a palace that wasn't there", s: 40.4, e: 43.3, ...IN, cam: { p0: [BOND - 3.3, 1.65, 2.2], l0: [BOND - 3.4, 1.55, -2.0], p1: [BOND - 3.3, 1.63, 1.8], l1: [BOND - 3.4, 1.55, -2.0], fov: [50, 48] } },
  { id: 14, name: "the ship leaves", s: 43.3, e: 47.3, light: "golden", dof: 0, sunAz: 140, sunEl: 14, cam: { p0: [HARB - 1, 2.6, 17], l0: [HARB + 4, 5.5, -6], p1: [HARB - 0.5, 2.4, 14.5], l1: [HARB + 4.5, 5.5, -6], fov: [58, 56] } },
  { id: 15, name: "two months at sea", s: 47.3, e: 49.6, light: "day", dof: 0, sunAz: 120, sunEl: 40, cam: { p0: [HARB + 34, 3.2, 14], l0: [HARB + 41, 5, -14], p1: [HARB + 35, 3.0, 11], l1: [HARB + 42, 5, -14], fov: [56, 54] } },
  { id: 16, name: "the capital city? trees", s: 49.6, e: 51.2, ...DAY, cam: { p0: [JUNG - 1.6, 1.7, 4.2], l0: [JUNG - 2.3, 1.9, -3.0], p1: [JUNG - 1.7, 1.75, 3.4], l1: [JUNG - 2.3, 1.95, -3.0], fov: [50, 48], ease: "o" } },
  { id: 17, name: "the opera house? more trees", s: 51.2, e: 52.8, ...DAY, cam: { p0: [JUNG + 1.4, 1.75, 3.6], l0: [JUNG + 1.9, 2.1, -4.0], p1: [JUNG + 1.35, 1.8, 2.9], l1: [JUNG + 1.9, 2.15, -4.0], fov: [48, 46], ease: "o" } },
  { id: 18, name: "the bank? you guessed it", s: 52.8, e: 54.5, ...DAY, cam: { p0: [JUNG + 0.2, 1.7, 4.0], l0: [JUNG + 0.2, 2.0, -6.0], p1: [JUNG + 0.2, 1.75, 3.2], l1: [JUNG + 0.2, 2.05, -6.0], fov: [50, 48], ease: "o" } },
  { id: 19, name: "swamps, fever", s: 54.5, e: 56.7, light: "golden", dof: 0, sunAz: 40, sunEl: 20, cam: { p0: [JUNG + 4.5, 1.5, 3.2], l0: [JUNG + 4.0, 1.0, -2.0], p1: [JUNG + 4.4, 1.45, 2.6], l1: [JUNG + 4.0, 1.0, -2.0], fov: [50, 48] } },
  { id: 20, name: "most never came back", s: 56.7, e: 60.2, light: "golden", dof: 0, sunAz: 20, sunEl: 10, cam: { p0: [JUNG - 0.5, 1.5, 12], l0: [JUNG - 1.0, 0.8, 5], p1: [JUNG - 0.5, 1.8, 13.5], l1: [JUNG - 1.0, 0.8, 5], fov: [52, 52], ease: "lin" } },
  { id: 21, name: "sold Poyais again (France)", s: 60.2, e: 63.4, ...IN, cam: { p0: [COURT - 4.0, 1.7, 3.0], l0: [COURT - 4.2, 1.45, -2.0], p1: [COURT - 4.0, 1.68, 2.4], l1: [COURT - 4.2, 1.45, -2.0], fov: [50, 48] } },
  { id: 22, name: "trial, walked free", s: 63.4, e: 66.3, ...IN, cam: { p0: [COURT + 0.6, 1.9, 4.0], l0: [COURT, 1.7, -6], p1: [COURT + 0.5, 1.85, 3.0], l1: [COURT, 1.7, -6], fov: [54, 52] } },
  { id: 23, name: "hero's pension (Venezuela)", s: 66.3, e: 68.8, light: "day", dof: 0, sunAz: 130, sunEl: 40, cam: { p0: [VEN + 0.4, 1.7, 9.6], l0: [VEN, 4.2, -6], p1: [VEN + 0.3, 1.7, 8.6], l1: [VEN, 4.2, -6], fov: [56, 54] } },
  { id: 24, name: "200 years later", s: 68.8, e: 71.3, ...IN, cam: { p0: [MAP + 0.2, T + 1.2, -0.9], l0: [MAP + 0.25, T, -2.1], p1: [MAP + 0.22, T + 1.0, -1.1], l1: [MAP + 0.25, T, -2.1], fov: [46, 44] } },
  { id: 25, name: "fake apps, fake coins", s: 71.3, e: 74.5, ...IN, cam: { p0: [MAP + 0.27, T + 0.5, -1.62], l0: [MAP + 0.25, T, -2.1], p1: [MAP + 0.26, T + 0.44, -1.7], l1: [MAP + 0.25, T, -2.1], fov: [46, 46] } },
  { id: 26, name: "same story, new jungle", s: 74.5, e: 76.3, ...DAY, cam: { p0: [JUNG + 6.2, 1.25, -0.6], l0: [JUNG + 6.2, 0.95, -2.2], p1: [JUNG + 6.2, 2.6, 4.5], l1: [JUNG + 6.2, 1.6, -2.2], fov: [46, 54], ease: "o" } },
  { id: 27, name: "would you have believed him?", s: 76.3, e: TOTAL / FPS, ...IN, cam: { p0: [MAP + 0.3, 1.72, 0.55], l0: [MAP + 0.45, 1.28, -3.2], p1: [MAP + 0.3, 1.7, 0.2], l1: [MAP + 0.45, 1.3, -3.2], fov: [50, 48] } },
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return SHOTS[i]; };

const EASE = { io: (u: number) => u * u * (3 - 2 * u), o: (u: number) => 1 - (1 - u) ** 3, i: (u: number) => u * u * u, lin: (u: number) => u };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const L3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const KICKS: [number, number, number][] = [[STAMP_T, 0.012, 7], [CROWN_T + 0.2, 0.01, 7], [PRINT_T, 0.008, 7], [POP_T, 0.01, 8], [GAVEL_T, 0.03, 7], [50.76, 0.01, 7], [52.36, 0.01, 7], [53.84, 0.01, 7]];
const hash = (n: number) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
const noise1 = (x: number, s: number) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), w) * 2 - 1; };
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(t), u = Math.min(1, Math.max(0, (t - s.s) / (s.e - s.s)));
  const k = s.cam, e = EASE[k.ease ?? "io"](u);
  const fv = typeof k.fov === "number" ? [k.fov, k.fov] : k.fov ?? [40, 40], rl = typeof k.roll === "number" ? [k.roll, k.roll] : k.roll ?? [0, 0];
  const c: Cam = { pos: L3(k.p0, k.p1 ?? k.p0, e), look: L3(k.l0, k.l1 ?? k.l0, e), fov: lerp(fv[0], fv[1], e), roll: lerp(rl[0], rl[1], e) };
  const d = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
  let sx = 0.003 * d * noise1(t * 0.9, 1), sy = 0.002 * d * noise1(t * 0.8, 2), rr = 0;
  for (const [tk, a, dec] of KICKS) { if (t < tk || t > tk + 1.2) continue; const env = a * Math.exp(-dec * (t - tk)); sx += env * Math.sin((t - tk) * 55); sy += env * Math.cos((t - tk) * 47) * 0.8; rr += env * 0.15 * Math.sin((t - tk) * 40); }
  c.look = [c.look[0] + sx, c.look[1] + sy, c.look[2]]; c.roll += rr;
  return c;
};
