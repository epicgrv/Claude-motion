// Poyais cast on the v5 rig: MacGregor (red "prince" uniform, gold sash, sword), London investors (top hats), ladies
// (bonnets), a clerk, the shoemaker, settlers, a judge. Hands stay beside the body (never over a face).
// Effects: the DOESN'T EXIST stamp, a crown, Poyais notes, a thought bubble that pops, rain, sweat, gold sparkles.
import * as THREE from "three";
import { Pen, bodyFront, Outfit, Expr, FrontOpts, INK, ArmPose, Hold, Prop } from "../pepsi/toon";
import { Place, FxPlace } from "../bridge/cast";
import { FPS, Light, MAC_TABLE, CROWN_T, GLASS_T, TALK0, TALK1, SWAP_T, CERT_T, POP_T, GAVEL_T, FREE_T } from "./story";
import { V3, BALL, PARA, BOND, HARB, JUNG, COURT, VEN, noteDraw, BANK_F } from "./sets";
import { MOUTH, VISEME } from "./vo";
import { goldPos, WATER_Y } from "./city";

export type Stage = { places: Place[]; fx: FxPlace[] };
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
const MAC: Outfit = { jacket: "#b3242f", pants: "#f1efe6", boots: INK, hat: "hair", hair: "#3a2418", sash: "#e8c45a", sword: true, buttons: "#e8c45a", moustache: "#3a2418", collar: "#f4f1ea", skin: "#f5c9a0" };
const MAC_OLD: Outfit = { ...MAC, hair: "#d9d9de", moustache: "#d9d9de", skin: "#ecc4a0" };
const GENT: Outfit[] = [
  { jacket: "#2f3a5a", pants: "#d8cfb8", boots: INK, hat: "tophat", collar: "#ffffff", tie: "#f4f1ea", buttons: "#c9d3e6", skin: "#f5c9a0", moustache: "#5a3b2a" },
  { jacket: "#3f5a3a", pants: "#c9b99a", boots: INK, hat: "tophat", collar: "#ffffff", tie: "#f4f1ea", buttons: "#e8c45a", skin: "#ecd0b6", build: "stout" },
  { jacket: "#5a3a2a", pants: "#2b2b34", boots: INK, hat: "tophat", collar: "#ffffff", tie: "#c0262f", buttons: "#d9d2c2", skin: "#ffe2c2", glasses: INK },
];
const LADY: Outfit[] = [
  { jacket: "#c96a8a", pants: "#c96a8a", boots: "#5a3b2a", hat: "bonnet", dress: "#e8a0b8", skin: "#ffe2c2", collar: "#ffffff" },
  { jacket: "#4f7fbf", pants: "#4f7fbf", boots: "#5a3b2a", hat: "bonnet", dress: "#8fb4e0", skin: "#f5c9a0", collar: "#ffffff" },
];
const CLERK: Outfit = { jacket: "#2b2b34", pants: "#2b2b34", boots: INK, hat: "hair", hair: "#8a6a44", glasses: INK, collar: "#ffffff", tie: "#2b2b34", skin: "#ecd0b6", buttons: "#d9d2c2" };
const SHOE: Outfit = { jacket: "#7a5a3a", pants: "#4a3a2a", boots: "#2a1a10", hat: "cap", cap: "#5a4a3a", moustache: "#6a4a30", build: "stout", collar: "#f4f1ea", skin: "#f5c9a0", buttons: "#c9a24a" };
const SETTLER: Outfit[] = [
  { ...GENT[0], jacket: "#4a4a5a" }, { ...LADY[1], dress: "#b8a07a", jacket: "#8a7a5a" }, { ...SHOE }, { ...GENT[1], jacket: "#5a6a4a" },
];
const SICK: Outfit = { ...SHOE, skin: "#cfdcb0" };
const JUDGE: Outfit = { jacket: "#1a1a22", pants: "#1a1a22", boots: INK, hat: "hair", hair: "#f1efe6", collar: "#ffffff", skin: "#ecd0b6", build: "stout" };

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
const SIDE: AP = { x: 0.95, y: 0.2 }, SHRUG: AP = { x: 0.85, y: 0.1 }, POINT: AP = { x: 1.15, y: 0.25 }, PRESENT: AP = { x: 1.05, y: 0.45 };
const sm = (x: number) => { const u = Math.min(1, Math.max(0, x)); return u * u * (3 - 2 * u); };
const lerpA = (a: AP, b: AP, k: number): AP => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, front: k < 0.5 ? a.front : b.front });
const keys = (t: number, k: [number, AP][], dur = 0.25): AP => { if (t <= k[0][0]) return k[0][1]; for (let i = 0; i + 1 < k.length; i++) { const [t1, b] = k[i + 1]; if (t < t1) return lerpA(k[i][1], b, sm((t - (t1 - dur)) / dur)); } return k[k.length - 1][1]; };
const breathe = (a: AP, t: number, s: number): AP => ({ ...a, x: a.x + 0.012 * Math.sin(t * 1.7 + s), y: a.y + 0.02 * Math.sin(t * 1.9 + s) });
const cheer = (t: number, s: number): AP => ({ x: CHEER.x + 0.05 * Math.sin(t * 8 + s), y: CHEER.y + 0.16 * Math.sin(t * 8 + s) });

// ---------------- held props (drawn once, cached) ----------------
const cvCache = new Map<string, HTMLCanvasElement>();
const cvs = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => { let c = cvCache.get(key); if (c) return c; c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d")!; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 10; draw(g); cvCache.set(key, c); return c; };
const hold = (key: string, w: number, h: number, ww: number, rot: number, dx: number, dy: number, draw: (g: CanvasRenderingContext2D) => void): Hold => ({ side: 1, img: cvs(key, w, h, draw), w: ww, h: (ww * h) / w, rot, dx, dy, key, bare: true });
const paper = (g: CanvasRenderingContext2D, w: number, h: number) => { g.fillStyle = "#f3e3bd"; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 10); g.fill(); g.stroke(); };
const HOLDS = {
  /** the "Official Shoemaker" certificate: big, readable */
  cert: () => hold("cert", 600, 440, 1.45, -0.06, 0.2, -0.5, (g) => {
    paper(g, 600, 440); g.strokeStyle = "#7a1f1a"; g.lineWidth = 8; g.strokeRect(34, 34, 532, 372);
    g.fillStyle = "#7a1f1a"; g.textAlign = "center"; g.font = `900 46px ${SERIF}`; g.fillText("OFFICIAL", 300, 110); g.fillText("SHOEMAKER", 300, 165);
    g.fillStyle = "#3a2414"; g.font = `italic 700 32px ${SERIF}`; g.fillText("to the Princess", 300, 230); g.fillText("of Poyais", 300, 272);
    g.fillStyle = "#c0262f"; g.beginPath(); g.arc(470, 350, 42, 0, 7); g.fill(); g.fillStyle = "#f3e3bd"; g.font = `900 40px ${SERIF}`; g.fillText("P", 470, 364);
  }),
  bond: () => hold("bondH", 300, 220, 0.42, 0.1, 0.06, -0.26, (g) => { paper(g, 300, 220); g.fillStyle = "#1f4a3a"; g.textAlign = "center"; g.font = `900 30px ${SERIF}`; g.fillText("POYAIS", 150, 80); g.fillText("BOND", 150, 118); g.fillStyle = "#7a1f1a"; g.font = `900 44px ${SERIF}`; g.fillText("£100", 150, 175); }),
  notes: () => hold("notesH", 320, 200, 0.46, -0.1, 0.05, -0.2, (g) => { for (let k = 0; k < 3; k++) { g.save(); g.translate(160, 100); g.rotate(-0.25 + k * 0.2); noteDraw(g, -140, -50, 280, 100, k); g.restore(); } }),
  coins: () => hold("coinsH", 240, 240, 0.34, 0, 0.04, -0.12, (g) => { g.fillStyle = "#8a6a44"; g.beginPath(); g.moveTo(60, 80); g.quadraticCurveTo(20, 230, 120, 230); g.quadraticCurveTo(220, 230, 180, 80); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#5a3f28"; g.fillRect(70, 60, 100, 26); g.strokeRect(70, 60, 100, 26); g.fillStyle = "#e8c45a"; g.font = '900 54px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("£", 120, 180); }),
  map: () => hold("mapH", 360, 260, 0.52, 0.05, 0.1, -0.3, (g) => { paper(g, 360, 260); g.fillStyle = "#cfdcb2"; g.beginPath(); g.moveTo(30, 250); g.bezierCurveTo(80, 90, 200, 140, 330, 70); g.lineTo(330, 250); g.closePath(); g.fill(); g.fillStyle = "#5a2a16"; g.font = `900 52px ${SERIF}`; g.textAlign = "center"; g.fillText("POYAIS", 180, 215); g.fillStyle = "#c0262f"; g.beginPath(); g.arc(230, 130, 12, 0, 7); g.fill(); }),
  wine: () => hold("wine", 160, 300, 0.26, 0.05, 0.02, -0.28, (g) => { g.fillStyle = "rgba(220,240,255,.85)"; g.beginPath(); g.moveTo(30, 20); g.lineTo(130, 20); g.quadraticCurveTo(130, 140, 80, 150); g.quadraticCurveTo(30, 140, 30, 20); g.fill(); g.stroke(); g.fillStyle = "#a01f3a"; g.beginPath(); g.moveTo(36, 60); g.lineTo(124, 60); g.quadraticCurveTo(122, 136, 80, 144); g.quadraticCurveTo(38, 136, 36, 60); g.fill(); g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(80, 150); g.lineTo(80, 260); g.moveTo(40, 270); g.lineTo(120, 270); g.stroke(); }),
  bag: () => hold("moneyBag", 240, 260, 0.42, 0, 0.06, -0.12, (g) => { g.fillStyle = "#c9a24a"; g.beginPath(); g.moveTo(70, 80); g.quadraticCurveTo(10, 250, 120, 250); g.quadraticCurveTo(230, 250, 170, 80); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#8a6a2a"; g.fillRect(80, 56, 80, 30); g.strokeRect(80, 56, 80, 30); g.fillStyle = "#3a2414"; g.font = '900 80px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("£", 120, 200); }),
  pension: () => hold("pensionH", 260, 280, 0.4, 0, 0.05, -0.15, (g) => { g.fillStyle = "#c9a24a"; g.beginPath(); g.moveTo(70, 90); g.quadraticCurveTo(20, 260, 130, 260); g.quadraticCurveTo(240, 260, 190, 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#8a6a2a"; g.fillRect(80, 66, 100, 30); g.strokeRect(80, 66, 100, 30); g.fillStyle = "#3a2414"; g.font = '900 34px "Arial Black", Arial'; g.textAlign = "center"; g.fillText("PENSION", 130, 200); }),
};

// ---------------- effects ----------------
const stamp = (out: Stage, t: number, t0: number, p: V3) => {
  if (t < t0) return; const k = Math.min(1, (t - t0) / 0.12), sc = 1 + 0.6 * (1 - k);
  out.fx.push({ key: "stamp", cw: 900, ch: 300, x: p[0], y: p[1], z: p[2], w: 0.78 * sc, h: 0.26 * sc, flat: true, rot: 0.18, draw: (pp) => {
    const g = pp.g; g.strokeStyle = "#d62f3a"; g.lineWidth = 22; g.beginPath(); g.roundRect(24, 24, 852, 252, 30); g.stroke();
    g.fillStyle = "#d62f3a"; g.font = '900 104px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; const mw = g.measureText("DOESN'T EXIST").width; g.save(); g.translate(450, 156); g.scale(Math.min(1, 780 / mw), 1); g.fillText("DOESN'T EXIST", 0, 0); g.restore();
    g.globalCompositeOperation = "destination-out"; for (let i = 0; i < 140; i++) { g.beginPath(); g.arc(hh(i, 1) * 900, hh(i, 2) * 300, 2 + hh(i, 3) * 7, 0, 7); g.fill(); } g.globalCompositeOperation = "source-over";
  } });
};
const crown = (out: Stage, t: number, t0: number, p: V3) => {
  if (t < t0 - 0.85) return; const k = sm((t - (t0 - 0.85)) / 0.85), y = p[1] + 0.9 * (1 - k);
  out.fx.push({ key: "crown", cw: 300, ch: 220, x: p[0], y, z: p[2] + 0.05, w: 0.34, h: 0.25, rot: 0.08 * (1 - k), draw: (pp) => {
    const g = pp.g; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = 12; g.fillStyle = "#f2c94c";
    g.beginPath(); g.moveTo(30, 190); g.lineTo(20, 60); g.lineTo(90, 120); g.lineTo(150, 30); g.lineTo(210, 120); g.lineTo(280, 60); g.lineTo(270, 190); g.closePath(); g.fill(); g.stroke();
    for (const [x, c] of [[150, "#d62f3a"], [80, "#3f7fd0"], [220, "#3fae8a"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.arc(x, 155, 18, 0, 7); g.fill(); g.stroke(); }
  } });
  if (t >= t0 && t < t0 + 0.5) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28, r = 0.15 + (t - t0) * 0.8; sparkle(out, [p[0] + Math.cos(a) * r, p[1] + 0.05 + Math.sin(a) * r * 0.7, p[2] + 0.06], 0.09 * (1 - (t - t0) / 0.5), i); }
};
const sparkle = (out: Stage, p: V3, s: number, i: number) => out.fx.push({ key: "spark", cw: 128, ch: 128, x: p[0], y: p[1], z: p[2], w: s, h: s, rot: i * 0.4, draw: (pp) => {
  const g = pp.g; g.fillStyle = "#fff6c0"; g.beginPath(); for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, r = k % 2 ? 14 : 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.closePath(); g.fill();
} });
const noteCard = (v: number) => (pp: Pen) => noteDraw(pp.g, 8, 8, 404, 164, v);
/** Poyais notes flying out of the press, falling like paper */
const notes = (out: Stage, t: number, t0: number, c: V3, spread: number, n = 22) => {
  if (t < t0) return; const k = t - t0;
  for (let i = 0; i < n; i++) {
    const ph = hh(i, 2) * 6.28, life = 2.2 + hh(i, 5), ts = hh(i, 1) * 0.9; if (k < ts) continue; const kk = (k - ts) % life;
    const y = c[1] + 2.2 - 2.4 * (kk / life); if (y < 0.05) continue;
    const sway = Math.sin(kk * 2.6 + ph);
    out.fx.push({ key: `note${i % 2}`, cw: 420, ch: 180, draw: noteCard(i), x: c[0] + (hh(i, 3) - 0.5) * spread + 0.25 * sway, y, z: c[2] + (hh(i, 4) - 0.5) * 1.2,
      w: 0.36 * (0.35 + 0.65 * Math.abs(Math.cos(kk * 1.3 + ph))), h: 0.15, rot: 0.45 * Math.cos(kk * 2.6 + ph) });
  }
};
/** thought bubble with a palace; pops at tp */
const bubble = (out: Stage, t: number, t0: number, tp: number, p: V3) => {
  if (t < t0 || t > tp + 1.0) return;
  const k = sm((t - t0) / 0.3), bob = 0.02 * Math.sin(t * 3), fade = t > tp + 0.6 ? 1 - (t - tp - 0.6) / 0.4 : 1;
  const c = Math.min(1, Math.max(0, (t - tp) / 0.45)), phase = t < tp ? 0 : c < 1 ? Math.min(5, 1 + Math.floor(c * 5)) : 6;
  for (const [dx, dy, r] of [[-0.32, -0.42, 0.05], [-0.22, -0.3, 0.07]] as [number, number, number][]) out.fx.push({ key: "dot", cw: 64, ch: 64, x: p[0] + dx, y: p[1] + dy + bob, z: p[2], w: r * 2 * k * fade, h: r * 2 * k * fade, draw: (pp) => { const g = pp.g; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.stroke(); } });
  out.fx.push({ key: "palaceBubble" + phase, cw: 520, ch: 400, x: p[0], y: p[1] + bob, z: p[2], w: 0.78 * k * fade, h: 0.6 * k * fade, draw: (pp) => {
    const g = pp.g; g.lineJoin = "round"; g.fillStyle = "#ffffff"; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, x = 260 + Math.cos(a) * 215, y = 200 + Math.sin(a) * 160; g.arc(x, y, 62, a - 1.2, a + 1.2); } g.closePath(); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(260, 200, 205, 150, 0, 0, 7); g.clip();
    const sink = phase === 0 ? 0 : Math.min(1, phase / 5), tilt = phase === 0 ? 0 : 0.12 * sink;
    if (phase < 6) { // the palace (sinks, tilts and cracks)
      g.save(); g.translate(260, 280 + 140 * sink); g.rotate(tilt); g.translate(-260, -280);
      g.fillStyle = "#f4e2c0"; g.fillRect(150, 150, 220, 130); g.strokeRect(150, 150, 220, 130);
      for (const x of [150, 370]) { g.fillStyle = "#f4e2c0"; g.fillRect(x - 30, 110, 60, 170); g.strokeRect(x - 30, 110, 60, 170); g.fillStyle = "#3fa28a"; g.beginPath(); g.moveTo(x - 38, 112); g.lineTo(x, 60); g.lineTo(x + 38, 112); g.closePath(); g.fill(); g.stroke(); }
      g.fillStyle = "#3fa28a"; g.beginPath(); g.arc(260, 152, 60, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = "#e8c45a"; g.fillRect(250, 70, 20, 30); g.fillStyle = "#5a3a2a"; g.fillRect(240, 220, 40, 60);
      if (phase > 0) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(200, 150); g.lineTo(230, 200); g.lineTo(210, 240); g.moveTo(320, 160); g.lineTo(300, 210); g.lineTo(330, 260); g.stroke(); }
      g.restore();
    }
    if (phase > 0) { // jungle trees grow up in its place
      const gr = Math.min(1, phase / 5);
      for (let i = 0; i < 6; i++) { const x = 110 + i * 60, h = (90 + (i % 3) * 30) * gr; g.fillStyle = "#6a4a2e"; g.fillRect(x - 6, 340 - h, 12, h); g.fillStyle = i % 2 ? "#2f7a3a" : "#3f9a4a"; g.beginPath(); g.arc(x, 340 - h, 34 * gr + 4, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); }
    }
    g.restore();
  } });
};
const rainFx = (out: Stage, t: number, c: V3, n = 70, spread = 8) => {
  for (let i = 0; i < n; i++) { const life = 0.5 + hh(i, 2) * 0.3, kk = ((t + hh(i, 1) * life) % life) / life;
    out.fx.push({ key: "rain", cw: 16, ch: 128, x: c[0] + (hh(i, 3) - 0.5) * spread, y: c[1] + 4 - 4.5 * kk, z: c[2] + (hh(i, 4) - 0.5) * 4, w: 0.015, h: 0.32, rot: 0.15, draw: (pp) => { const g = pp.g; g.fillStyle = "rgba(220,235,255,.75)"; g.fillRect(4, 0, 8, 128); } }); }
};
const sweat = (out: Stage, t: number, p: V3) => { const k = Math.round(((t * 1.5) % 1) * 15) / 15; out.fx.push({ key: `sw${k}`, cw: 200, ch: 240, x: p[0], y: p[1], z: p[2], w: 0.22, h: 0.26, draw: (pp) => { const g = pp.g; g.fillStyle = "#bfe8ff"; g.strokeStyle = INK; g.lineWidth = 9; for (const [x, y] of [[60, 70 + k * 60], [140, 100 + ((k + 0.5) % 1) * 60]]) { g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 30, y + 10, x, y + 26); g.quadraticCurveTo(x - 30, y + 10, x, y - 40); g.fill(); g.stroke(); } } }); };
const glints = (out: Stage, t: number, n: number, c: V3, w: number, d: number) => { for (let i = 0; i < n; i++) { const ph = (t * 1.6 + hh(i, 3)) % 1, s = Math.sin(ph * Math.PI); if (s < 0.05) continue; sparkle(out, [c[0] + (hh(i, 1) - 0.5) * w, c[1] + 0.08, c[2] - hh(i, 2) * d], 0.16 * s, i); } };

// ---------------- staging helpers ----------------
const q = (v: number, n = 160) => Math.round(v * n) / n;
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v && typeof v === "object" && "img" in v ? { ...v, img: undefined } : v));
const tier = (d: number): [number, number, number] => (d < 3.0 ? [1200, 2000, 2.0] : d < 6.5 ? [900, 1500, 1.5] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4]);
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 };
const light2D = (cam: CamInfo) => Math.round(Math.atan2(-cam.sun.y, cam.sun.dot(cam.right)) / (Math.PI / 4)) * (Math.PI / 4);
const tmp = new THREE.Vector3();
type Act = { expr?: Expr; mode?: FrontOpts["mode"]; look?: number; facing?: -1 | 0 | 1; armL?: AP; armR?: AP; hold?: Hold; prop?: Prop; bounce?: number; headTilt?: number; phase?: number; talk?: boolean; shiver?: number };
type Ctx = { out: Stage; cam: CamInfo; t: number; s0: number; light: Light };
const person = (c: Ctx, id: string, o: Outfit, seed: number, p: V3, a: Act = {}) => {
  const t = c.t, d = c.cam.pos.distanceTo(tmp.set(p[0], p[1] + 1.3, p[2])), [w, h, k] = tier(d);
  const fo: FrontOpts = {
    expr: a.expr ?? "neutral", mode: a.mode ?? "stand", facing: a.facing ?? 0, prop: a.prop ?? null, phase: a.phase ?? 0,
    look: (a.look ?? 0) + 0.15 * noise(t * 0.45, seed), tilt: 1.1 * Math.sin(t * 1.35 + seed), headTilt: (a.headTilt ?? 0) + 1.5 * noise(t * 0.6, seed + 5),
    rise: Math.sin(t * 1.9 + seed), mouth: a.talk ? mouthAt(t) : 0, viseme: a.talk && mouthAt(t) > 0.08 ? visAt(t) : 0, brow: 0, blink: lidAt(t, seed, c.s0), light: light2D(c.cam), seed,
    armL: breathe(a.armL ?? REST, t, seed + 1.3), armR: breathe(a.armR ?? REST, t, seed), hold: a.hold,
  };
  const sh = a.shiver ? a.shiver * Math.sin(t * 47 + seed) * 0.02 : 0;
  c.out.places.push({ key: `F|${id}|${fkey(fo)}`, x: p[0] + sh, y: p[1] + 0.06 * (a.bounce ?? 0), z: p[2], draw: (pp: Pen) => bodyFront(pp, o, fo), size: [w, h, k] });
};
const mouthAt = (t: number) => { const f = Math.round(t * FPS); return f >= 0 && f < MOUTH.length ? Number(MOUTH[f]) / 4 : 0; };
const visAt = (t: number) => { const f = Math.round(t * FPS); return f >= 0 && f < VISEME.length ? Number(VISEME[f]) : 0; };
const walk = (t: number, t0: number, t1: number, a: V3, b: V3): V3 => { const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]; };
/** head-top height of a standing adult card (m), used for the crown / bubbles */
export const HEAD_Y = 1.68;

// ---------------- staging per shot ----------------
export const stage = (id: number, t: number, s0: number, light: Light, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] }, c: Ctx = { out, cam, t, s0, light };
  const P = (nm: string, o: Outfit, seed: number, p: V3, a?: Act) => person(c, nm, o, seed, p, a);
  const L = (h: Hold): Hold => ({ ...h, side: -1 });                       // the same prop in the LEFT hand
  const guests = (near: boolean, react: Expr) => (near ? [[-1.35, -2.4], [1.4, -2.6], [-2.3, -3.6], [2.3, -3.4]] : [[-2.2, -3.0], [-1.0, -4.4], [1.4, -4.0], [2.4, -2.6], [-0.2, -5.6], [0.9, -6.4]])
    .forEach(([x, z], i) => P("G" + i, i % 2 ? LADY[i % 2] : GENT[i % 3], 10 + i, [BALL + x, 0, z], { expr: react, look: x > 0 ? -0.5 : 0.5, armL: HIP, armR: i % 3 ? REST : HIP }));
  switch (id) {
    case 40: { // investors hand him bags of money; banknotes rain down
      P("MAC", MAC, 3, [BALL, 0, -1.4], { expr: "laugh", look: 0, armL: HIP, armR: HIP, bounce: Math.max(0, Math.sin(t * 6)) * 0.4 });
      P("G0", GENT[0], 10, [BALL - 0.95, 0, -0.7], { expr: "grin", look: 0.5, armR: SIDE, hold: HOLDS.bag(), armL: REST });
      P("G1", GENT[2], 12, [BALL + 0.95, 0, -0.8], { expr: "grin", look: -0.5, armL: SIDE, hold: L(HOLDS.bag()), armR: REST });
      P("G2", LADY[0], 11, [BALL - 1.6, 0, -2.4], { expr: "smile", look: 0.5, armL: HIP, armR: REST });
      P("G3", GENT[1], 13, [BALL + 1.6, 0, -2.5], { expr: "smile", look: -0.5, armL: REST, armR: HIP });
      notes(out, t, 3.5, [BALL, 0, -0.2], 3.4, 16);
      break;
    }
    case 46: P("MAC", MAC, 3, MAC_TABLE, { expr: "grin", look: 0, armL: REST, armR: REST, headTilt: 6 }); break;
    case 45: P("MAC", MAC, 3, MAC_TABLE, { expr: "smile_closed", look: 0.2, armL: REST, armR: REST, headTilt: -5 }); break;
    case 27: P("MAC", MAC, 3, MAC_TABLE, { expr: "grin", look: 0, armL: HIP, armR: HIP }); break;
    case 2: guests(false, "smile"); P("MAC", MAC, 3, [BALL + 0.2, 0, -2.2], { expr: "grin", look: 0, armL: HIP, armR: REST }); break;
    case 3: case 4: case 41: {
      const p: V3 = [BALL, 0, -1.0], up = id === 3 ? sm((t - GLASS_T) / 0.35) : 1;
      P("MAC", MAC, 3, p, { expr: id === 41 && t > CROWN_T ? "grin" : "smile", look: 0, armL: id === 3 ? HIP : REST, armR: lerpA(REST, { x: 0.72, y: -0.32 }, up), hold: HOLDS.wine(), talk: id === 4 && t > TALK0 && t < TALK1 });
      guests(true, id === 4 && t > 13.9 ? "shock" : "smile");
      if (id === 41) crown(out, t, CROWN_T, [p[0], HEAD_Y + 0.1, p[2]]);
      break;
    }
    case 8: for (let i = 0; i < 110; i++) { const [x, , z] = goldPos(i, t), ph = (t * 1.7 + i * 0.37) % 1, k = Math.sin(ph * Math.PI); if (i % 2 || k < 0.2 || z > 27 || z < -5) continue; sparkle(out, [PARA + x, WATER_Y + 0.04, z], 0.22 * k, i); } break;
    case 31: [[-5, 2.5], [-3.4, -1.8], [-6.5, -3.5]].forEach(([dx, dz], i) => { const p = walk(t, 19.7, 20.7, [BANK_F[0] - 1.5 + dx, 0, BANK_F[2] + dz + 1.0], [BANK_F[0] + dx + 1.2, 0, BANK_F[2] + dz]); P("C" + i, i === 1 ? LADY[0] : GENT[i], 40 + i, p, { expr: "grin", mode: "stroll", phase: t * 1.8 + i, look: 0.4, armR: SIDE, hold: HOLDS.bag(), armL: REST }); }); break;
    case 9:
      [[-2.6, -1.6], [-1.3, -1.0], [0.1, -1.4], [1.3, -0.9], [2.5, -1.5], [-0.6, -2.4], [0.9, -2.3]].forEach(([x, z], i) =>
        P("G" + i, i % 3 === 1 ? LADY[i % 2] : GENT[i % 3], 10 + i, [BOND + x, 0, z], { expr: i % 2 ? "laugh" : "grin", look: 0.3 * Math.sin(i * 2), armL: cheer(t, i), armR: i % 2 ? SIDE : REST, hold: i % 2 ? HOLDS.bond() : undefined, bounce: Math.max(0, Math.sin(t * 8 + i)) * 0.7 }));
      P("CLERK", CLERK, 20, [BOND - 1.0, 0, -5.0], { expr: "grin", look: 0, armL: HIP, armR: SIDE });
      break;
    case 11: notes(out, t, 27.75, [BOND + 3.75, 0, -2.4], 1.8, 18); P("PRINTER", CLERK, 20, [BOND + 2.55, 0, -2.6], { expr: "grin", look: 0.5, armL: HIP, armR: SIDE }); break;
    case 42: { // a family swaps a bag of gold coins for paper Poyais notes at the counter
      const after = t > SWAP_T;
      P("CLERK", CLERK, 20, [BOND - 1.0, 0, -5.0], { expr: "grin", look: 0, armL: after ? HIP : SIDE, hold: after ? L(HOLDS.bag()) : L(HOLDS.notes()), armR: HIP });
      P("DAD", GENT[1], 14, [BOND - 1.75, 0, -2.7], { expr: after ? "laugh" : "smile", look: 0.4, armR: SIDE, hold: after ? HOLDS.notes() : HOLDS.bag(), armL: HIP });
      P("MUM", LADY[1], 15, [BOND - 0.3, 0, -2.5], { expr: after ? "laugh" : "smile", look: -0.4, armL: HIP, armR: REST });
      if (after && t < SWAP_T + 0.6) for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.28, r = 0.1 + (t - SWAP_T) * 0.7; sparkle(out, [BOND - 1.3 + Math.cos(a) * r, 1.3 + Math.sin(a) * r * 0.6, -3.0], 0.1 * (1 - (t - SWAP_T) / 0.6), i); }
      break;
    }
    case 12: {
      P("CLERK", CLERK, 20, [BOND - 1.7, 0, -5.0], { expr: "smile", look: 0.4, armL: HIP, armR: t < CERT_T ? PRESENT : HIP });
      const sp: V3 = [BOND - 0.75, 0, -2.6];
      P("SHOE", SHOE, 21, sp, { expr: t > CERT_T ? "laugh" : "smile", look: -0.2, armL: HIP, armR: t > CERT_T ? PRESENT : REST, bounce: t > CERT_T ? Math.max(0, Math.sin(t * 7)) * 0.5 : 0 });
      if (t > CERT_T) { const k = sm((t - CERT_T) / 0.25); out.fx.push({ key: "certFx", cw: 600, ch: 440, x: sp[0] + 0.62, y: 1.18 + 0.03 * Math.max(0, Math.sin(t * 7)), z: sp[2] + 0.25, w: 0.72 * (0.6 + 0.4 * k), h: 0.53 * (0.6 + 0.4 * k), rot: -0.06, draw: (pp) => { const g = pp.g; g.drawImage(HOLDS.cert().img, 0, 0); } }); }
      break;
    }
    case 13: {
      const p: V3 = [BOND - 3.1, 0, -2.0];
      P("SHOE", SHOE, 21, p, { expr: t > POP_T + 0.3 ? "shock" : "grin", look: -0.3, armL: HIP, armR: SIDE, prop: ["hammer", 0.2] });
      bubble(out, t, 36.0, POP_T, [p[0] - 0.55, HEAD_Y + 0.45, p[2] + 0.1]);
      break;
    }
    case 14: [[-4.6, 3.3], [-3.5, 3.9], [-2.4, 3.2], [-1.3, 3.8]].forEach(([x, z], i) => P("S" + i, SETTLER[i], 30 + i, [HARB + x, 0.6, z], { expr: "smile", look: 0.5, armL: i % 2 ? HIP : cheer(t, i), armR: i === 1 ? SIDE : REST, hold: i === 1 ? HOLDS.map() : undefined })); break;
    case 43: [[-1.6, 0.4], [-0.5, 0.0], [0.6, 0.5], [1.6, 0.1]].forEach(([x, dz], i) => { const p = walk(t, 44.0, 45.9, [JUNG + x * 0.8, 0, 9.6 + dz], [JUNG + x - 0.6, 0, 4.6 + dz]); P("S" + i, SETTLER[i], 30 + i, p, { expr: "laugh", mode: "stroll", phase: (t - 44) * 3.2 + i, look: 0, armL: i === 1 ? REST : cheer(t, i), armR: i === 1 ? SIDE : REST, hold: i === 1 ? HOLDS.map() : undefined }); }); break;
    case 16: case 17: case 18: {
      const xs = id === 16 ? [[-1.4, -0.6], [-0.4, -0.2]] : id === 17 ? [[1.0, -0.8], [2.6, -0.9], [0.0, -0.1]] : [[-0.9, -0.6], [0.9, -0.5], [0.0, 0.2]];
      xs.forEach(([x, z], i) => P("S" + i, SETTLER[i], 30 + i, [JUNG + x, 0, z], { expr: id === 18 ? "dazed" : "shock", look: id === 16 ? -0.4 : id === 17 ? 0.4 : 0, armL: i === 0 ? SIDE : HIP, armR: i === 0 ? REST : SHRUG, hold: i === 0 ? HOLDS.map() : undefined }));
      break;
    }
    case 19: { // fever: pale-green, shivering, sweating; his friend looks at him, worried
      const p: V3 = [JUNG + 4.05, 0, -0.4];
      P("S2", SICK, 32, p, { expr: "pained", look: 0.2, armL: REST, armR: REST, headTilt: 7, shiver: 1 });
      P("S0", SETTLER[0], 30, [JUNG + 5.0, 0, -0.9], { expr: "nervous", look: -0.6, armL: REST, armR: REST });
      sweat(out, t, [p[0] + 0.42, 1.62, p[2] + 0.2]); rainFx(out, t, [JUNG + 4.5, 0, -0.4]);
      break;
    }
    case 44: rainFx(out, t, [JUNG - 0.5, 0, 9.0], 60, 8); break;
    case 20: rainFx(out, t, [JUNG - 0.8, 0, 6.0], 90, 10); break;
    case 21: {
      P("MAC", MAC, 3, [COURT - 4.9, 0, -3.4], { expr: "grin", look: 0.4, armL: PRESENT, armR: HIP });
      P("FR0", GENT[1], 11, [COURT - 3.2, 0, -3.5], { expr: "smile", look: -0.4, armL: HIP, armR: REST });
      P("FR1", LADY[1], 13, [COURT - 2.4, 0, -1.6], { expr: "smile", look: -0.5, armL: REST, armR: REST });
      break;
    }
    case 22: {
      const k = Math.min(1, Math.max(0, (t - (GAVEL_T - 0.35)) / 0.35));
      P("JUDGE", JUDGE, 22, [COURT, 0.95, -7.2], { expr: "stern", look: 0, armL: HIP, prop: ["hammer", t < GAVEL_T ? k : 1] });
      const p = walk(t, FREE_T, 62.4, [COURT - 0.6, 0, -3.0], [COURT + 1.6, 0, -1.6]);
      P("MAC", MAC, 3, p, { expr: t > FREE_T - 0.2 ? "grin" : "nervous", mode: t > FREE_T ? "stroll" : "stand", phase: (t - FREE_T) * 1.8, look: 0.4, armL: REST, armR: t > FREE_T ? SIDE : REST });
      break;
    }
    case 23: P("MAC", MAC_OLD, 3, [VEN + 0.3, 0, 9.2], { expr: "smile", look: 0, armL: HIP, armR: SIDE, hold: HOLDS.pension() }); break;
  }
  return out;
};
