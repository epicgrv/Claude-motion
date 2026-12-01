// "The Country That Never Existed" (Poyais, 1822), v3: 38 shots timed to the new ElevenLabs voiceover (tightened take, 75.9 s).
import { MAP, BALL, PARA, BOND, HARB, JUNG, COURT, VEN, TABLE_Y, V3, CATH_F, OPERA_F, BANK_F, edgeL, edgeR } from "./sets";
import { riverX, WATER_Y } from "./city";
import { VO_DUR } from "./vo";

export const FPS = 30;
export const TOTAL = Math.ceil((VO_DUR + 0.1) * FPS);
export type Light = "day" | "golden";
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { p0: V3; l0: V3; p1?: V3; l1?: V3; fov?: [number, number] | number; roll?: [number, number] | number; ease?: "io" | "o" | "i" | "lin" };
export type Shot = { id: number; name: string; s: number; e: number; light: Light; cam: Key; dof: number; sunAz?: number; sunEl?: number };

/** moments (new voiceover, 75.9 s) */
export const CRUMBLE_T = 2.3, GLASS_T = 11.5, TALK0 = 12.9, TALK1 = 14.95, CROWN_T = 16.0, PRINT_T = 27.7, SWAP_T = 30.0, CERT_T = 33.55, POP_T = 37.85, GAVEL_T = 61.05, FREE_T = 61.75;
/** MacGregor behind the map table */
export const MAC_TABLE: V3 = [MAP + 0.55, 0, -3.55];

const T = TABLE_Y, RX = (z: number) => PARA + riverX(z), MX = MAC_TABLE[0];
const IN = { light: "golden" as Light, dof: 0, sunAz: 150, sunEl: 62 };     // warm interiors (candle / lamp light)
const DAY = { light: "day" as Light, dof: 0, sunAz: 120, sunEl: 45 };
export const SHOTS: Shot[] = [
  // HOOK: the dream city stands on the map, then crumbles into jungle; investors pay; "you'd never fall for that"
  { id: 1, name: "a country that never existed", s: 0, e: 3.45, ...IN, cam: { p0: [MAP + 0.25, T + 1.45, -0.6], l0: [MAP + 0.25, T + 0.1, -2.25], p1: [MAP + 0.26, T + 1.2, -0.85], l1: [MAP + 0.26, T + 0.08, -2.25], fov: [50, 46], ease: "o" } },
  { id: 40, name: "investors paid him 200,000", s: 3.45, e: 7.0, ...IN, cam: { p0: [BALL, 1.75, 3.2], l0: [BALL, 1.45, -1.5], p1: [BALL, 1.7, 2.6], l1: [BALL, 1.45, -1.5], fov: [52, 50] } },
  { id: 46, name: "you'd never fall for that... right?", s: 7.0, e: 8.85, ...IN, cam: { p0: [MX, 1.62, -1.15], l0: [MX, 1.42, -3.55], p1: [MX, 1.6, -1.45], l1: [MX, 1.44, -3.55], fov: [46, 44], ease: "o" } },
  // the ballroom: location, action, dialogue
  { id: 2, name: "a London ballroom, 1822", s: 8.85, e: 10.9, ...IN, cam: { p0: [BALL, 2.4, 6.0], l0: [BALL, 2.0, -6], p1: [BALL, 2.2, 4.6], l1: [BALL, 1.9, -6], fov: [56, 54] } },
  { id: 3, name: "a war hero raises his glass", s: 10.9, e: 12.85, ...IN, cam: { p0: [BALL + 0.4, 1.7, 2.8], l0: [BALL, 1.45, -1.0], p1: [BALL + 0.3, 1.68, 2.3], l1: [BALL, 1.45, -1.0], fov: [50, 48] } },
  { id: 4, name: "Gentlemen, I am the Prince of Poyais", s: 12.85, e: 15.3, ...IN, cam: { p0: [BALL + 0.1, 1.68, 2.1], l0: [BALL, 1.5, -1.0], p1: [BALL + 0.1, 1.68, 1.8], l1: [BALL, 1.5, -1.0], fov: [48, 46], ease: "o" } },
  { id: 41, name: "he made up the title", s: 15.3, e: 16.6, ...IN, cam: { p0: [BALL + 0.1, 1.7, 2.25], l0: [BALL, 1.58, -1.0], p1: [BALL + 0.1, 1.7, 2.05], l1: [BALL, 1.6, -1.0], fov: [48, 46], ease: "o" } },
  // the promise
  { id: 6, name: "he unrolls a map (guidebook)", s: 16.6, e: 17.7, ...IN, cam: { p0: [MAP - 1.0, T + 1.2, -1.15], l0: [MAP - 1.0, T, -2.2], p1: [MAP - 1.0, T + 1.08, -1.3], l1: [MAP - 1.0, T, -2.2], fov: [52, 50] } },
  { id: 5, name: "a capital city", s: 17.7, e: 18.7, ...DAY, cam: { p0: [RX(70) + 6, 34, 70], l0: [RX(-110), 4, -110], p1: [RX(62) + 5, 31, 61], l1: [RX(-110), 4, -110], fov: [58, 56] } },
  { id: 30, name: "an opera house", s: 18.7, e: 19.7, ...DAY, cam: { p0: [edgeR(-38) + 2.5, 2.4, -38], l0: [OPERA_F[0] - 6, 11, OPERA_F[2]], p1: [edgeR(-40) + 2.5, 2.4, -40], l1: [OPERA_F[0] - 6, 11, OPERA_F[2]], fov: [56, 56] } },
  { id: 31, name: "a bank", s: 19.7, e: 20.7, ...DAY, cam: { p0: [edgeL(-6) - 2.5, 2.2, -6], l0: [BANK_F[0] + 4, 7, BANK_F[2]], p1: [edgeL(-8) - 2.5, 2.2, -8], l1: [BANK_F[0] + 4, 7, BANK_F[2]], fov: [56, 56] } },
  { id: 8, name: "rivers of gold", s: 20.7, e: 23.7, ...DAY, cam: { p0: [RX(30), WATER_Y + 1.1, 30], l0: [RX(4), WATER_Y + 0.2, 4], p1: [RX(26), WATER_Y + 0.95, 26], l1: [RX(2), WATER_Y + 0.1, 2], fov: [50, 48], ease: "o" } },
  // the money
  { id: 9, name: "investors rush in", s: 23.7, e: 25.0, ...IN, cam: { p0: [BOND, 1.9, 4.4], l0: [BOND, 1.4, -3], p1: [BOND, 1.85, 3.6], l1: [BOND, 1.4, -3], fov: [54, 52] } },
  { id: 10, name: "200,000 in bonds", s: 25.0, e: 27.0, ...IN, cam: { p0: [BOND - 1.2, 1.95, -2.5], l0: [BOND - 1.2, 1.12, -3.55], p1: [BOND - 1.2, 1.85, -2.65], l1: [BOND - 1.2, 1.12, -3.55], fov: [48, 46] } },
  { id: 11, name: "he prints Poyais money", s: 27.0, e: 29.2, ...IN, cam: { p0: [BOND + 3.75, 2.2, 1.3], l0: [BOND + 3.75, 1.35, -3.3], p1: [BOND + 3.75, 2.1, 0.7], l1: [BOND + 3.75, 1.35, -3.3], fov: [50, 48] } },
  { id: 42, name: "families swap their savings", s: 29.2, e: 31.5, ...IN, cam: { p0: [BOND - 1.0, 1.65, 1.6], l0: [BOND - 1.0, 1.35, -3.5], p1: [BOND - 1.0, 1.65, 1.1], l1: [BOND - 1.0, 1.35, -3.5], fov: [50, 48] } },
  { id: 12, name: "official shoemaker", s: 31.5, e: 35.8, ...IN, cam: { p0: [BOND - 0.25, 1.7, 2.4], l0: [BOND - 0.45, 1.45, -2.0], p1: [BOND - 0.25, 1.68, 1.9], l1: [BOND - 0.45, 1.45, -2.0], fov: [48, 46] } },
  { id: 13, name: "a palace that isn't there", s: 35.8, e: 38.5, ...IN, cam: { p0: [BOND - 3.3, 1.7, 2.4], l0: [BOND - 3.45, 1.6, -2.0], p1: [BOND - 3.3, 1.68, 2.0], l1: [BOND - 3.45, 1.6, -2.0], fov: [52, 50] } },
  // the voyage
  { id: 14, name: "the ship leaves (re-hook)", s: 38.5, e: 42.4, light: "golden", dof: 0, sunAz: 165, sunEl: 22, cam: { p0: [HARB - 7, 3.2, 8.6], l0: [HARB + 5, 6.0, -6], p1: [HARB - 6.4, 3.0, 7.6], l1: [HARB + 6, 6.0, -6], fov: [62, 60] } },
  { id: 15, name: "two months at sea", s: 42.4, e: 44.0, light: "day", dof: 0, sunAz: 200, sunEl: 40, cam: { p0: [HARB + 30, 3.2, 16], l0: [HARB + 41, 5, -14], p1: [HARB + 31, 3.0, 13], l1: [HARB + 42, 5, -14], fov: [56, 54] } },
  { id: 43, name: "they run onto the beach", s: 44.0, e: 45.9, ...DAY, cam: { p0: [JUNG + 1.2, 1.6, 12.5], l0: [JUNG - 0.4, 1.3, 3.0], p1: [JUNG + 1.0, 1.6, 11.0], l1: [JUNG - 0.4, 1.3, 3.0], fov: [52, 50] } },
  { id: 16, name: "where's the capital? trees", s: 45.9, e: 47.35, ...DAY, cam: { p0: [JUNG - 1.6, 1.7, 4.2], l0: [JUNG - 2.3, 1.9, -3.0], p1: [JUNG - 1.7, 1.75, 3.4], l1: [JUNG - 2.3, 1.95, -3.0], fov: [50, 48], ease: "o" } },
  { id: 17, name: "the opera house? more trees", s: 47.35, e: 49.1, ...DAY, cam: { p0: [JUNG + 1.4, 1.75, 3.6], l0: [JUNG + 1.9, 2.1, -4.0], p1: [JUNG + 1.35, 1.8, 2.9], l1: [JUNG + 1.9, 2.15, -4.0], fov: [48, 46], ease: "o" } },
  { id: 18, name: "the bank? you guessed it", s: 49.1, e: 50.6, ...DAY, cam: { p0: [JUNG + 0.2, 1.7, 4.0], l0: [JUNG + 0.2, 2.0, -6.0], p1: [JUNG + 0.2, 1.75, 3.2], l1: [JUNG + 0.2, 2.05, -6.0], fov: [50, 48], ease: "o" } },
  { id: 19, name: "swamps, fever", s: 50.6, e: 51.95, light: "golden", dof: 0, sunAz: 40, sunEl: 20, cam: { p0: [JUNG + 4.5, 1.45, 4.4], l0: [JUNG + 4.5, 1.05, -2.0], p1: [JUNG + 4.5, 1.42, 4.0], l1: [JUNG + 4.5, 1.05, -2.0], fov: [52, 50] } },
  { id: 44, name: "no ship home", s: 51.95, e: 52.85, light: "golden", dof: 0, sunAz: 20, sunEl: 10, cam: { p0: [JUNG - 1.0, 1.6, 13], l0: [JUNG + 8, 3.0, 70], p1: [JUNG - 1.0, 1.6, 13.5], l1: [JUNG + 8, 3.0, 70], fov: [50, 50], ease: "lin" } },
  { id: 20, name: "most never came back", s: 52.85, e: 56.15, light: "golden", dof: 0, sunAz: 20, sunEl: 10, cam: { p0: [JUNG - 0.5, 1.5, 12], l0: [JUNG - 1.0, 0.8, 5], p1: [JUNG - 0.5, 1.8, 13.5], l1: [JUNG - 1.0, 0.8, 5], fov: [52, 52], ease: "lin" } },
  // the twist
  { id: 45, name: "and MacGregor?", s: 56.15, e: 57.1, ...IN, cam: { p0: [MX, 1.6, -1.35], l0: [MX, 1.44, -3.55], p1: [MX, 1.6, -1.55], l1: [MX, 1.45, -3.55], fov: [46, 44], ease: "o" } },
  { id: 21, name: "sold Poyais again (France)", s: 57.1, e: 60.2, ...IN, cam: { p0: [COURT - 4.0, 1.7, 3.0], l0: [COURT - 4.2, 1.45, -2.0], p1: [COURT - 4.0, 1.68, 2.4], l1: [COURT - 4.2, 1.45, -2.0], fov: [50, 48] } },
  { id: 22, name: "arrested, trial, walked free", s: 60.2, e: 62.4, ...IN, cam: { p0: [COURT + 0.6, 1.9, 4.0], l0: [COURT, 1.7, -6], p1: [COURT + 0.5, 1.85, 3.0], l1: [COURT, 1.7, -6], fov: [54, 52] } },
  { id: 23, name: "hero's pension (Venezuela)", s: 62.4, e: 65.0, light: "day", dof: 0, sunAz: 130, sunEl: 40, cam: { p0: [VEN + 0.4, 1.85, 13.4], l0: [VEN, 3.3, -6], p1: [VEN + 0.3, 1.8, 12.6], l1: [VEN, 3.3, -6], fov: [58, 56] } },
  // the payoff (closes the hook's loop) and the question (loops back to the start)
  { id: 24, name: "200 years later", s: 65.0, e: 67.9, ...IN, cam: { p0: [MAP + 0.2, T + 1.2, -0.9], l0: [MAP + 0.25, T, -2.1], p1: [MAP + 0.22, T + 1.0, -1.1], l1: [MAP + 0.25, T, -2.1], fov: [46, 44] } },
  { id: 25, name: "a shiny app, a guaranteed return", s: 67.9, e: 70.6, ...IN, cam: { p0: [MAP + 0.27, T + 0.5, -1.62], l0: [MAP + 0.25, T, -2.1], p1: [MAP + 0.26, T + 0.44, -1.7], l1: [MAP + 0.25, T, -2.1], fov: [46, 46] } },
  { id: 26, name: "same story, new jungle", s: 70.6, e: 72.5, ...DAY, cam: { p0: [JUNG + 6.2, 1.3, -0.9], l0: [JUNG + 6.2, 0.95, -2.2], p1: [JUNG + 6.2, 2.6, 4.5], l1: [JUNG + 6.2, 1.6, -2.2], fov: [46, 54], ease: "o" } },
  { id: 27, name: "would you have believed him?", s: 72.5, e: TOTAL / FPS, ...IN, cam: { p0: [MAP + 0.3, 1.72, 0.55], l0: [MAP + 0.45, 1.28, -3.2], p1: [MAP + 0.3, 1.7, 0.2], l1: [MAP + 0.45, 1.3, -3.2], fov: [50, 48] } },
];
export const shotAt = (t: number) => { let i = 0; while (i + 1 < SHOTS.length && t >= SHOTS[i + 1].s) i++; return SHOTS[i]; };

const EASE = { io: (u: number) => u * u * (3 - 2 * u), o: (u: number) => 1 - (1 - u) ** 3, i: (u: number) => u * u * u, lin: (u: number) => u };
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const L3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
export const KICKS: [number, number, number][] = [[CRUMBLE_T, 0.012, 6], [CROWN_T, 0.01, 7], [PRINT_T, 0.006, 7], [GAVEL_T, 0.03, 7], [47.0, 0.01, 7], [48.6, 0.01, 7], [50.1, 0.01, 7]];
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
