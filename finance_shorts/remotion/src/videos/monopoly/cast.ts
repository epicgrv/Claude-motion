// Cast + effect cards for the prize-game short. Jerry = the security chief (navy uniform, cap, grey moustache), customers,
// escorts, buyers, the TV winner + host, an FBI agent. Hands stay inside the frame; props are drawn once and cached.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, Expr, FrontOpts, INK, ArmPose, Hold } from "../pepsi/toon";
import { Place, FxPlace } from "../bridge/cast";
import { FPS, Light, POCKET_T, STAMPS, SWAP_OUT, SWAP_IN, BUYERS, CUT_T, RING, REVEAL_T, GOLD_IN_T, PEEL1, PEEL2 } from "./story";
import { V3, CUP, CUP_R, STK, STK_W, PLANT, BACK, STUDIO, FBI, JAIL, SWAP, BOARD, TABLES } from "./sets";
import { peelAt, peelFold } from "./screens";

export type Stage = { places: Place[]; fx: FxPlace[] };
const JERRY: Outfit = { jacket: "#2f3d5c", pants: "#2f3d5c", boots: INK, hat: "cap", cap: "#1f2738", skin: "#f0c9a6", buttons: "#e8c45a", build: "stout", moustache: "#9aa0aa", collar: "#c9d3e6", tie: "#1f2738" };
const ESCORT: Outfit = { jacket: "#3a4458", pants: "#2b3448", boots: INK, hat: "cap", cap: "#2b3448", skin: "#c99067", buttons: "#c9ced8" };
const WINNER: Outfit = { jacket: "#e2453c", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#8a5a3c", skin: "#f5c9a0", collar: "#ffd23f" };
const HOST: Outfit = { jacket: "#7b2fb5", pants: "#241726", boots: INK, hat: "hair", hair: "#e8c45a", skin: "#ecd0b6", collar: "#ffffff", tie: "#ffd23f", buttons: "#ffd23f" };
const AGENT: Outfit = { jacket: "#1f2430", pants: "#1f2430", boots: INK, hat: "hair", hair: "#2a201a", skin: "#c99067", collar: "#ffffff", tie: "#14213f", glasses: INK };
const FOLK: Outfit[] = [
  { jacket: "#e8b33a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#2a201a", skin: "#c99067" },
  { jacket: "#3fae8a", pants: "#3b3f52", boots: "#f4f1ea", hat: "hair", hair: "#e8c45a", dress: "#3fae8a", skin: "#ffe2c2" },
  { jacket: "#7b5ac9", pants: "#2f3550", boots: "#3a2618", hat: "cap", cap: "#e2453c", skin: "#ecd0b6" },
  { jacket: "#e2453c", pants: "#56607a", boots: "#f4f1ea", hat: "hair", hair: "#8a5a3c", dress: "#e2453c", skin: "#f5c9a0" },
  { jacket: "#3f7fd0", pants: "#2b2b34", boots: INK, hat: "hair", hair: "#5a3b2a", skin: "#ffe2c2", glasses: INK },
  { jacket: "#f08a2c", pants: "#2b2b34", boots: "#f4f1ea", hat: "hair", hair: "#c9c9d1", skin: "#ecd0b6", moustache: "#c9c9d1", build: "stout" },
];

// ---------------- life ----------------
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const noise = (x: number, s: number) => { const i = Math.floor(x), f = x - i, w = f * f * (3 - 2 * f); return (hh(i, s) * (1 - w) + hh(i + 1, s) * w) * 2 - 1; };
const lidAt = (t: number, i: number, s0: number) => {
  const f = Math.round(t * FPS); if (f - Math.round(s0 * FPS) < 6) return 0;
  let s = Math.round(-90 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 3) return [0.5, 1, 0.5][k]; s += Math.round(75 + 90 * hh(i * 31 + n, 13)); }
  return 0;
};
type AP = ArmPose;
const REST: AP = { x: 0.16, y: 1.02 }, HIP: AP = { x: 0.5, y: 0.7 }, WIDE: AP = { x: 1.1, y: -0.3 }, CHEER: AP = { x: 1.05, y: -0.45 };
const SIDE: AP = { x: 0.95, y: 0.2 }, SHRUG: AP = { x: 0.85, y: 0.1 }, CHEST: AP = { x: 0.05, y: 0.45, front: true }, OUT: AP = { x: 0.75, y: 0.45 };
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const lerpA = (a: AP, b: AP, k: number): AP => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, front: k < 0.5 ? a.front : b.front });
const keys = (t: number, k: [number, AP][], dur = 0.25): AP => { if (t <= k[0][0]) return k[0][1]; for (let i = 0; i + 1 < k.length; i++) { const [t1, b] = k[i + 1]; if (t < t1) return lerpA(k[i][1], b, sm((t - (t1 - dur)) / dur)); } return k[k.length - 1][1]; };
const breathe = (a: AP, t: number, s: number): AP => ({ ...a, x: a.x + 0.012 * Math.sin(t * 1.7 + s), y: a.y + 0.02 * Math.sin(t * 1.9 + s) });
/** nervous glance: left, then right, then back to centre, with eased turns (no head snaps) */
const glance = (t: number, a: number, b: number, c: number) => -0.9 * sm((t - a) / 0.3) + 1.8 * sm((t - b) / 0.3) - 0.9 * sm((t - c) / 0.3);
const cheer = (t: number, s: number): AP => ({ x: CHEER.x + 0.05 * Math.sin(t * 8 + s), y: CHEER.y + 0.16 * Math.sin(t * 8 + s) });

// ---------------- props (drawn once, cached) ----------------
const cvCache = new Map<string, HTMLCanvasElement>();
const cvs = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { let c = cvCache.get(key); if (c) return c; c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 10; draw(g); cvCache.set(key, c); return c; };
const hold = (key: string, w: number, h: number, ww: number, rot: number, dx: number, dy: number, draw: (g: CanvasRenderingContext2D) => void, side: 1 | -1 = 1): Hold => ({ side, img: cvs(key, w, h, draw), w: ww, h: (ww * h) / w, rot, dx, dy, key, bare: true });
/** the gold winning game piece (glows) */
const goldPiece = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, "#fff2a0"); gr.addColorStop(0.5, "#ffd23f"); gr.addColorStop(1, "#e89a10");
  g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, w * 0.12); g.fill(); g.lineWidth = Math.max(4, w * 0.05); g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#8a5a10"; g.font = `900 ${Math.round(w * 0.3)}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$1M", x + w / 2, y + h * 0.42);
  g.font = `900 ${Math.round(w * 0.14)}px "Arial Black", Arial`; g.fillText("WINNER", x + w / 2, y + h * 0.72);
};
const greyPiece = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
  g.fillStyle = "#d62f3a"; g.beginPath(); g.roundRect(x, y, w, h, w * 0.12); g.fill(); g.lineWidth = Math.max(4, w * 0.05); g.strokeStyle = INK; g.stroke();
  g.fillStyle = "#ffffff"; g.font = `900 ${Math.round(w * 0.2)}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRY", x + w / 2, y + h * 0.4); g.fillText("AGAIN", x + w / 2, y + h * 0.64);
};
const cashEnv = (g: CanvasRenderingContext2D) => { g.fillStyle = "#e9dcbc"; g.beginPath(); g.roundRect(10, 40, 280, 160, 12); g.fill(); g.stroke(); g.fillStyle = "#9fd08f"; g.fillRect(40, 14, 200, 60); g.strokeRect(40, 14, 200, 60); g.fillStyle = "#1f5a2a"; g.font = '900 40px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("$$$", 150, 130); };
const HOLDS = {
  gold: () => hold("goldH", 200, 230, 0.5, -0.15, 0.04, -0.28, (g) => goldPiece(g, 14, 14, 172, 202)),
  briefcase: () => hold("brief", 420, 360, 1.15, 0, 0.0, 0.42, (g) => {
    g.lineWidth = 12; g.strokeStyle = INK;
    // chain from the handle up to the wrist cuff
    g.strokeStyle = "#c9ced8"; g.lineWidth = 9; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(210 + (i % 2) * 6, 30 + i * 24, 12, 16, 0, 0, 7); g.stroke(); }
    g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = "#c9ced8"; g.beginPath(); g.ellipse(210, 18, 30, 16, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#c9ced8"; g.beginPath(); g.roundRect(160, 110, 100, 40, 14); g.fill(); g.stroke();
    g.fillStyle = "#9aa3b0"; g.beginPath(); g.roundRect(20, 140, 380, 210, 22); g.fill(); g.stroke();
    g.fillStyle = "#7a8494"; g.fillRect(20, 200, 380, 14);
    g.fillStyle = "#e8c45a"; g.fillRect(120, 188, 40, 36); g.fillRect(260, 188, 40, 36);
    g.fillStyle = "#c0262f"; g.font = '900 40px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("SECURE", 210, 300);
  }),
  cash: () => hold("cashEnv", 300, 210, 0.75, -0.1, 0, -0.18, cashEnv),
  cheque: () => hold("bigCheque", 1000, 460, 3.4, 0.03, -0.55, 0.62, (g) => {
    g.fillStyle = "#e9f3e6"; g.beginPath(); g.roundRect(8, 8, 984, 444, 24); g.fill(); g.lineWidth = 14; g.stroke();
    g.fillStyle = "#d62f3a"; g.fillRect(16, 16, 968, 70); bunLogo2(g, 70, 51, 0.28);
    g.fillStyle = "#ffffff"; g.font = '900 44px "Arial Black", Arial'; g.textBaseline = "middle"; g.fillText("BIG BUN PRIZE GAME", 120, 53);
    g.fillStyle = INK; g.font = "700 34px Arial"; g.fillText("PAY TO: LUCKY WINNER", 40, 140);
    g.fillStyle = "#ffffff"; g.fillRect(250, 190, 520, 130); g.lineWidth = 8; g.strokeRect(250, 190, 520, 130);
    g.fillStyle = "#1f8f4e"; g.font = '900 96px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("$1,000,000", 510, 258);
    g.fillStyle = "#1c2f7a"; g.font = 'italic 700 54px "Comic Sans MS", cursive'; g.fillText("One Million Dollars", 500, 390);
  }),
  phone: () => hold("handsetH", 300, 120, 0.85, -1.1, -0.1, -0.35, (g) => { g.fillStyle = "#1c1f26"; g.beginPath(); g.roundRect(70, 30, 160, 44, 20); g.fill(); g.stroke(); for (const x of [40, 260]) { g.beginPath(); g.roundRect(x - 34, 20, 68, 84, 22); g.fill(); g.stroke(); } }),
};
const bunLogo2 = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number) => { g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = "#ffd23f"; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); g.fillStyle = "#f2a93b"; g.beginPath(); g.ellipse(0, -10, 62, 40, 0, Math.PI, 0); g.fill(); g.fillStyle = "#5a2d14"; g.fillRect(-64, -4, 128, 18); g.fillStyle = "#f2a93b"; g.beginPath(); g.roundRect(-60, 18, 120, 26, 12); g.fill(); g.restore(); };

// ---------------- effect cards ----------------
const card = (out: Stage, key: string, cw: number, ch: number, p: V3, w: number, rot: number, draw: (g: CanvasRenderingContext2D) => void, flat = false) =>
  out.fx.push({ key, cw, ch, x: p[0], y: p[1], z: p[2], w, h: (w * ch) / cw, rot, flat, draw: (pp: Pen) => draw(pp.g) });
const pop = (age: number, d = 0.22) => { const x = Math.min(1, Math.max(0, age / d)), c = 1.7; return age < 0 ? 0 : 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
const tryAgain = (out: Stage, t: number, t0: number, p: V3, w = 0.7) => {
  const k = pop(t - t0); if (k <= 0.01) return;
  card(out, "tryAgain", 400, 170, [p[0], p[1] + 0.12 * Math.min(1, (t - t0) * 2), p[2]], w * k, -0.06, (g) => { g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(8, 8, 384, 154, 30); g.fill(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#d62f3a"; g.font = '900 70px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TRY AGAIN", 200, 88, 360); });
};
const tag = (out: Stage, t: number, t0: number, p: V3, text: string, bg: string) => {
  const k = pop(t - t0); if (k <= 0.01) return;
  card(out, "tag" + text, 420, 140, p, 0.85 * k, 0, (g) => { g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, 404, 124, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = INK; g.stroke(); g.fillStyle = "#ffffff"; g.font = '900 64px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 210, 74, 380); });
};
const stamp = (out: Stage, t: number, t0: number, p: V3, text: string, w: number, rot: number) => {
  if (t < t0) return; const age = t - t0, k = age < 0.12 ? 1.8 - 0.8 * (age / 0.12) : 1;
  card(out, "stamp" + text, 760, 220, p, w * k, rot, (g) => { g.strokeStyle = "#d62f3a"; g.lineWidth = 18; g.beginPath(); g.roundRect(14, 14, 732, 192, 18); g.stroke(); g.fillStyle = "#d62f3a"; g.font = '900 120px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 380, 116, 690); });
};
const sparkle = (out: Stage, t: number, p: V3, s = 0.35, n = 5) => {
  for (let i = 0; i < n; i++) {
    const ph = (t * 1.6 + i / n) % 1, a = i * 2.4;
    const k = Math.sin(ph * Math.PI);
    card(out, "spark", 128, 128, [p[0] + Math.cos(a) * s * (0.4 + ph * 0.6), p[1] + Math.sin(a) * s * (0.4 + ph * 0.6), p[2] + 0.02], 0.12 * s * 2.6 * (0.3 + k), t * 2 + i, (g) => {
      g.fillStyle = "#fff6c4"; g.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 14 : 62, aa = (j * Math.PI) / 4; g.lineTo(64 + r * Math.cos(aa), 64 + r * Math.sin(aa)); } g.closePath(); g.fill();
    });
  }
};
const ring = (out: Stage, t: number, p: V3) => {
  const k = Math.round(((t * 3) % 1) * 8) / 8;
  card(out, "ring" + k, 300, 300, p, 0.5, 0, (g) => { g.strokeStyle = INK; g.lineWidth = 12; for (let i = 0; i < 3; i++) { const r = 40 + ((k + i / 3) % 1) * 100; g.globalAlpha = 1 - ((k + i / 3) % 1); g.beginPath(); g.arc(150, 150, r, -0.9, -0.1); g.stroke(); g.beginPath(); g.arc(150, 150, r, Math.PI + 0.1, Math.PI + 0.9); g.stroke(); } g.globalAlpha = 1; });
  card(out, "ringTxt", 360, 150, [p[0] + 0.05, p[1] + 0.32, p[2]], 0.42, 0.08 * Math.sin(t * 30), (g) => { g.fillStyle = "#ffd23f"; g.font = '900 96px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText("RING!", 180, 80); g.fillText("RING!", 180, 80); });
};
const confetti = (out: Stage, t: number, c: V3, spread: number, n = 40) => {
  const cols = ["#ffd23f", "#d62f3a", "#3fae8a", "#3f7fd0", "#ffffff", "#f08a2c"];
  for (let i = 0; i < n; i++) {
    const life = 2.2 + hh(i, 5), kk = (t + hh(i, 1) * life) % life, y = c[1] + 3.2 - 3.4 * (kk / life);
    if (y < c[1]) continue;
    const ci = i % cols.length;
    card(out, "conf" + ci, 40, 24, [c[0] + (hh(i, 3) - 0.5) * spread + 0.15 * Math.sin(kk * 3 + i), y, c[2] + (hh(i, 4) - 0.5) * 1.5], 0.09 * (0.3 + 0.7 * Math.abs(Math.cos(kk * 4 + i))), kk * 3 + i, (g) => { g.fillStyle = cols[ci]; g.fillRect(0, 0, 40, 24); });
  }
};
/** a cartoon hand pinching (tip of thumb + index at the card's left-middle); sleeve colour */
const pinchHand = (sleeve: string, cuff: string) => (g: CanvasRenderingContext2D) => {
  g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = INK;
  g.fillStyle = sleeve; g.beginPath(); g.roundRect(250, 40, 260, 140, 20); g.fill(); g.stroke();
  g.fillStyle = cuff; g.fillRect(240, 40, 26, 140); g.strokeRect(240, 40, 26, 140);
  g.fillStyle = "#f0c9a6"; g.beginPath(); g.roundRect(110, 50, 150, 120, 50); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(20, 66, 120, 36, 18); g.fill(); g.stroke();                       // index finger
  g.beginPath(); g.roundRect(40, 108, 100, 34, 17); g.fill(); g.stroke();                      // thumb
  for (const y of [95, 120, 145]) { g.beginPath(); g.moveTo(150, y); g.lineTo(185, y); g.stroke(); }
};
const PINCH = pinchHand("#2f3d5c", "#e8c45a"), PINCH_C = pinchHand("#3f7fd0", "#f4f1ea");

// ---------------- staging helpers ----------------
const q = (v: number, n = 160) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v && typeof v === "object" && "img" in v ? { ...v, img: undefined } : v));
const tier = (d: number): [number, number, number] => (d < 3.0 ? [1200, 2000, 2.0] : d < 6.5 ? [900, 1500, 1.5] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
const light2D = (cam: CamInfo) => Math.round(Math.atan2(-cam.sun.y, cam.sun.dot(cam.right)) / (Math.PI / 4)) * (Math.PI / 4);
const tmp = new THREE.Vector3();
type Act = { expr?: Expr; mode?: FrontOpts["mode"]; look?: number; facing?: -1 | 0 | 1; armL?: AP; armR?: AP; hold?: Hold; bounce?: number; headTilt?: number; phase?: number };
type Ctx = { out: Stage; cam: CamInfo; t: number; s0: number; light: Light };
const person = (c: Ctx, id: string, o: Outfit, seed: number, p: V3, a: Act = {}) => {
  const t = c.t, d = c.cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.3, p[2])), [w, h, k] = tier(d);
  const fo: FrontOpts = {
    expr: a.expr ?? "neutral", mode: a.mode ?? "stand", facing: a.facing ?? 0, prop: null, phase: a.phase ?? 0,
    look: (a.look ?? 0) + 0.15 * noise(t * 0.45, seed), tilt: 1.1 * Math.sin(t * 1.35 + seed), headTilt: (a.headTilt ?? 0) + 1.5 * noise(t * 0.6, seed + 5),
    rise: Math.sin(t * 1.9 + seed), mouth: 0, viseme: 0, brow: 0, blink: lidAt(t, seed, c.s0), light: light2D(c.cam), seed,
    armL: breathe(a.armL ?? REST, t, seed + 1.3), armR: breathe(a.armR ?? REST, t, seed), hold: a.hold,
  };
  c.out.places.push({ key: `F|${id}|${fkey(fo)}`, x: p[0], y: p[1] + 0.06 * (a.bounce ?? 0), z: p[2], draw: (pp: Pen) => bodyFront(pp, o, fo), size: [w, h, k] });
};
const walk = (t: number, t0: number, t1: number, a: V3, b: V3): V3 => { const u = sm((t - t0) / (t1 - t0)); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
const L3 = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

/** 3D point on the hero sticker for texture pixel (x, y), lifted by `out` metres */
const stkPoint = (x: number, y: number, out = 0): V3 => {
  const th = -0.7 + 1.4 * (x / 512), r = CUP_R * 0.905 + 0.003 + out, sh = STK_W * 1.1;
  return [CUP[0] + r * Math.sin(th), STK[1] + sh * (0.5 - y / 512), CUP[2] + r * Math.cos(th)];
};
/** the hand that peels the sticker: follows the flap tip, then flicks away */
const peelHand = (out: Stage, t: number, win: [number, number], draw: (g: CanvasRenderingContext2D) => void, key: string) => {
  const u = peelAt(t), [a, b] = win;
  if (t < a - 0.35 || t > b + 0.5) return;
  const { tip } = peelFold(Math.max(0.05, u));
  const lift = 0.012 + 0.03 * u;
  let p = stkPoint(Math.min(512, Math.max(0, tip[0])), Math.min(512, Math.max(0, tip[1])), lift);
  if (t < a) p = L3([p[0] + 0.03, p[1] - 0.26, p[2] + 0.03], p, sm((t - (a - 0.35)) / 0.35));
  if (t > b) p = L3(p, [p[0] + 0.02, p[1] - 0.28, p[2] + 0.04], sm((t - b) / 0.45));
  // anchor: the pinch point is at the card's left-middle -> shift the card centre right by half its width
  const w = 0.062;
  card(out, key, 520, 220, [p[0] + w * 0.46, p[1] - w * 0.03, p[2] + 0.01], w, 0.35, draw);
};

// ---------------- staging per shot ----------------
export const stage = (id: number, t: number, s0: number, light: Light, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, c: Ctx = { out, cam, t, s0, light };
  const P = (nm: string, o: Outfit, seed: number, p: V3, a?: Act) => person(c, nm, o, seed, p, a);
  switch (id) {
    case 1: peelHand(out, t, PEEL1, PINCH_C, "pinchC"); break;
    case 2: {
      // diners at the tables peel their stickers, one "TRY AGAIN" after another
      const tt = [6.55, 7.05, 7.75, 8.3, 8.8];
      const seats: [V3, number, number][] = TABLES.slice(0, 5).map(([x, z], i): [V3, number, number] => [[x, 0.42, z + 0.9], i, tt[i]]);
      seats.forEach(([p, i, tt]) => {
        const lost = t > tt;
        P("C" + i, FOLK[i], 20 + i, p, { mode: "sit", expr: lost ? (i % 2 ? "pained" : "nervous") : "smile", look: 0.2 * Math.sin(i * 2), armL: lost ? SHRUG : { x: 0.25, y: 0.5, front: true }, armR: lost ? SHRUG : { x: 0.2, y: 0.45, front: true }, headTilt: lost ? 6 : 0 });
        tryAgain(out, t, tt, [p[0] * 0.75, p[1] + 2.0, p[2]], 0.75);
      });
      break;
    }
    case 3: {
      // Jerry by the press: looks left, right... and slips the gold piece into his jacket
      const look = glance(t, 0.25, 0.8, 1.45);
      const armR = keys(t, [[0, OUT], [1.95, OUT], [2.3, CHEST]], 0.3);
      const p: V3 = [PLANT + 2.0, 0, -4.3];
      P("JERRY", JERRY, 3, p, { expr: t < 2.2 ? "nervous" : "grin", look, armR, armL: REST, hold: t < 2.35 ? HOLDS.gold() : undefined });
      if (t < 2.35) sparkle(out, t, [p[0] + 0.62, 1.35 - (t > 1.95 ? (t - 1.95) * 0.8 : 0), p[2] + 0.15], 0.22, 4);
      break;
    }
    case 4: P("JERRY", JERRY, 3, [PLANT + 7.5, 0, -4.5], { expr: t > 10.81 ? "grin" : "smile", look: 0, armL: HIP, armR: HIP, headTilt: -3 }); break;
    case 5: {
      const p = walk(t, 13.11, 16.01, [PLANT - 0.1, 0, -5.0], [PLANT - 2.0, 0, -4.6]);
      P("JERRY", JERRY, 3, p, { expr: "stern", mode: "stroll", phase: (t - 13.11) * 1.6, look: -0.4, armR: { x: 0.25, y: 0.95 }, hold: HOLDS.briefcase(), armL: REST });
      break;
    }
    case 6: {
      const p = walk(t, 16.11, 18.51, [PLANT - 4.4, 0, -0.1], [PLANT - 5.1, 0, -0.4]);
      P("ESC1", ESCORT, 5, [p[0] - 0.95, 0, p[2] - 0.35], { expr: "stern", mode: "stroll", phase: (t - 16.11) * 1.6 + 1, look: -0.3, armL: REST, armR: REST });
      P("JERRY", JERRY, 3, p, { expr: "stern", mode: "stroll", phase: (t - 16.11) * 1.6, look: -0.2, armR: { x: 0.25, y: 0.95 }, hold: HOLDS.briefcase(), armL: REST });
      P("ESC2", { ...ESCORT, skin: "#ecd0b6" }, 7, [p[0] + 0.95, 0, p[2] - 0.35], { expr: "stern", mode: "stroll", phase: (t - 16.11) * 1.6 + 2, look: -0.3, armL: REST, armR: REST });
      break;
    }
    case 7: {
      const look = glance(t, 18.56, 19.31, 20.01);
      P("JERRY", JERRY, 3, [SWAP[0] - 0.05, 0, SWAP[2] - 0.95], { expr: t < 20.11 ? "nervous" : "grin", look, armL: { x: 0.35, y: 0.55, front: true }, armR: { x: 0.35, y: 0.55, front: true } });
      if (t > 18.81 && t < 20.21) sweatDrop(out, t, [SWAP[0] + 0.4, 1.95, SWAP[2] - 0.8]);
      break;
    }
    case 8: {
      // overhead: the gold piece leaves the envelope upward (to Jerry's pocket), the plain piece comes back into its slot
      const slot: V3 = [BACK + 0.995, SWAP[1] + 0.012, SWAP[2] + 0.065], away: V3 = [slot[0] + 0.02, slot[1] + 0.03, slot[2] - 0.3];
      const outU = sm((t - SWAP_OUT[0]) / (SWAP_OUT[1] - SWAP_OUT[0])), inU = sm((t - SWAP_IN[0]) / (SWAP_IN[1] - SWAP_IN[0]));
      const PW = 0.085, HW = 0.16;
      const gp = L3(slot, away, outU);
      if (outU < 0.999) { card(out, "goldFlat", 200, 230, gp, PW, 0, (g) => goldPiece(g, 14, 14, 172, 202), true); sparkle(out, t, [gp[0], gp[1] + 0.03, gp[2]], 0.07, 4); }
      const reachO = sm((t - (SWAP_OUT[0] - 0.4)) / 0.4);
      if (outU < 0.999 && reachO > 0.01) { const tip = L3(away, gp, reachO); card(out, "pinchFlatO", 520, 220, [tip[0], tip[1] + 0.01, tip[2] - HW * 0.46 - PW * 0.45], HW, Math.PI / 2, PINCH, true); }
      const gin = L3(away, slot, inU);
      if (t > SWAP_IN[0] - 0.45) card(out, "greyFlat", 200, 230, gin, PW, 0, (g) => greyPiece(g, 14, 14, 172, 202), true);
      const reachI = t < SWAP_IN[1] ? sm((t - (SWAP_IN[0] - 0.45)) / 0.4) : 1 - sm((t - SWAP_IN[1] - 0.1) / 0.35);
      if (t > SWAP_IN[0] - 0.45 && reachI > 0.01) { const tip = t < SWAP_IN[1] ? gin : L3(away, slot, reachI); card(out, "pinchFlatI", 520, 220, [tip[0], tip[1] + 0.01, tip[2] - HW * 0.46 - PW * 0.45], HW, Math.PI / 2, PINCH, true); }
      break;
    }
    case 9: P("JERRY", JERRY, 3, [BACK - 1.55, 0, -6.9], { expr: t > 25.11 ? "pained" : "neutral", look: -0.6, armL: t > 24.71 ? SHRUG : REST, armR: t > 24.71 ? SHRUG : REST, headTilt: 6 }); break;
    case 10: {
      // Jerry sells the pieces: friends, family, strangers line up; cash changes hands
      const jp: V3 = [-2.35, 0, -1.1];
      P("JERRY", JERRY, 3, jp, { expr: "grin", look: -0.7, armL: { x: 0.9, y: 0.35 }, hold: HOLDS.gold(), armR: HIP });
      const who: [string, number, string][] = [["FRIEND", 0, "#3f7fd0"], ["FAMILY", 1, "#1f8f4e"], ["STRANGER", 2, "#d62f3a"]];
      who.forEach(([lab, i, colr]) => {
        const t0 = BUYERS[i] - 0.5, dst: V3 = [[-3.25, 0, -1.25], [-3.55, 0, -1.95], [-3.75, 0, -2.75]][i] as V3, p = walk(t, t0, t0 + 0.5, [dst[0] + 0.3, 0, dst[2] - 1.8], dst);
        if (t < t0) return;
        P("B" + i, FOLK[(i + 1) % FOLK.length], 30 + i, p, { expr: t > BUYERS[i] + 0.2 ? "laugh" : "grin", mode: t < t0 + 0.5 ? "stroll" : "stand", phase: (t - t0) * 2, look: 0.6, armR: { x: 0.9, y: 0.3 }, hold: HOLDS.cash(), armL: t > BUYERS[i] + 0.2 ? cheer(t, i) : REST });
        tag(out, t, BUYERS[i], [p[0] - 0.1 * i, [2.05, 2.5, 2.95][i], p[2]], lab, colr);
      });
      break;
    }
    case 11: {
      const S = STUDIO;
      P("HOST", HOST, 9, [S - 1.05, 0.4, -6.7], { expr: "laugh", look: 0.6, armL: HIP, armR: WIDE });
      P("WIN", WINNER, 4, [S + 0.05, 0.4, -6.0], { expr: "laugh", look: 0, armL: cheer(t, 1), armR: { x: 0.45, y: 0.75, front: true }, hold: HOLDS.cheque(), bounce: Math.max(0, Math.sin(t * 7)) * 0.8 });
      P("JERRY", JERRY, 3, [S + 0.8, 0, -3.7], { expr: t > CUT_T + 0.6 ? "grin" : "smile_closed", look: -0.8, armL: t > CUT_T + 0.4 ? { x: 0.75, y: 0.3 } : REST, hold: t > CUT_T + 0.6 ? { ...HOLDS.cash(), side: -1 } : undefined, armR: HIP });
      confetti(out, t, [S, 0.4, -5.6], 4.6, 46);
      // the cut: an envelope of cash slides from the winner to Jerry
      const u = sm((t - CUT_T) / 0.6);
      if (t > CUT_T && u < 0.999) card(out, "cutEnv", 300, 210, L3([S + 0.45, 1.25, -5.7], [S + 0.6, 1.3, -3.8], u), 0.4, -0.2 + u * 0.4, cashEnv);
      break;
    }
    case 12: P("JERRY", JERRY, 3, [BACK + 1.3, 0, -4.7], { expr: "laugh", look: 0.5, armL: { x: 0.55 + 0.04 * Math.sin(t * 8), y: -0.3 + 0.12 * Math.sin(t * 8) }, armR: SIDE, hold: HOLDS.cash(), bounce: Math.max(0, Math.sin(t * 6)) * 0.5 }); break;
    case 13: {
      const ringing = t >= RING[0] && t < RING[1];
      P("AGENT", AGENT, 11, [FBI - 0.75, 0, -4.75], { expr: t < RING[1] ? "neutral" : "shock", look: 0.4, armL: REST, armR: t >= RING[1] ? { x: 0.55, y: -0.12 } : REST, hold: t >= RING[1] ? HOLDS.phone() : undefined });
      if (ringing) ring(out, t, [FBI - 0.5, 1.08, -3.4]);
      break;
    }
    case 14: break;
    case 15: P("JERRY", JERRY, 3, [JAIL + 0.0, 0, -4.4], { expr: "dazed", look: 0, armL: REST, armR: REST, headTilt: -5 }); break;
    case 16: {
      peelHand(out, t, PEEL2, PINCH_C, "pinchC");
      // "who's holding the winning piece?" - the guard's hand slides in with the gold piece
      const u = sm((t - GOLD_IN_T) / 0.55);
      if (u > 0.001) {
        const p = L3([CUP[0] + 0.07, STK[1] - 0.3, CUP[2] + 0.075], [CUP[0] + 0.07, STK[1] - 0.045, CUP[2] + 0.075], u);
        card(out, "goldNear", 200, 230, p, 0.045, -0.1, (g) => goldPiece(g, 14, 14, 172, 202));
        card(out, "pinchJ", 520, 220, [p[0] + 0.003, p[1] - 0.026 - 0.032, p[2] - 0.002], 0.07, -Math.PI / 2, PINCH);
        sparkle(out, t, [p[0], p[1], p[2] + 0.005], 0.04, 5);
      }
      break;
    }
  }
  return out;
};
const sweatDrop = (out: Stage, t: number, p: V3) => { const k = Math.round(((t * 1.5) % 1) * 15) / 15; card(out, `sw${k}`, 200, 240, p, 0.22, 0, (g) => { g.fillStyle = "#bfe8ff"; g.strokeStyle = INK; g.lineWidth = 9; for (const [x, y] of [[60, 70 + k * 60], [140, 100 + ((k + 0.5) % 1) * 60]]) { g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 30, y + 10, x, y + 26); g.quadraticCurveTo(x - 30, y + 10, x, y - 40); g.fill(); g.stroke(); } }); };
void PEEL1; void PEEL2; void JAIL; void BOARD; void REVEAL_T; void STAMPS;
