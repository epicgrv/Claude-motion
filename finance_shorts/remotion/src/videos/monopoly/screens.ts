// Animated textures: the peel-off game sticker on the hero cup (a real page-curl drawn in 2D), the FBI evidence board
// (photos + red strings that converge on one man), and the $ counter in the back room.
import { DynTex } from "../silver/places";
import { PEEL1, PEEL2, STRINGS, REVEAL_T, COUNT } from "./story";
import { bunLogo } from "./sets";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (u: number) => { const x = clamp01(u); return x * x * (3 - 2 * x); };
const INK = "#241726";

/** peel progress 0..1 of the hero sticker at time t */
export const peelAt = (t: number) => (t < 20 ? ease((t - PEEL1[0]) / (PEEL1[1] - PEEL1[0])) : t > 44 ? ease((t - PEEL2[0]) / (PEEL2[1] - PEEL2[0])) : 0);
/** fold geometry in texture pixels (512 x 512): peel runs from the top-right corner toward the bottom-left */
export const peelFold = (u: number) => { const d = u * 760; const n = [-Math.SQRT1_2, Math.SQRT1_2]; return { d, n, tip: [512 + 2 * d * n[0], 0 + 2 * d * n[1]] as [number, number] }; };

const coverArt = (g: CanvasRenderingContext2D) => {
  const gr = g.createLinearGradient(0, 0, 512, 512); gr.addColorStop(0, "#ffe27a"); gr.addColorStop(0.5, "#ffc93c"); gr.addColorStop(1, "#f0a020");
  g.fillStyle = gr; g.beginPath(); g.roundRect(14, 14, 484, 484, 46); g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke();
  g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 6; g.beginPath(); g.roundRect(40, 40, 432, 432, 30); g.stroke();
  bunLogo(g, 256, 170, 0.95);
  g.fillStyle = "#d62f3a"; g.font = '900 78px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 10; g.strokeStyle = "#ffffff";
  g.strokeText("PEEL", 256, 330); g.fillText("PEEL", 256, 330); g.strokeText("& WIN!", 256, 412); g.fillText("& WIN!", 256, 412);
  // dotted "lift here" corner
  g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(498, 14); g.lineTo(498, 120); g.lineTo(392, 14); g.closePath(); g.globalAlpha = 0.35; g.fill(); g.globalAlpha = 1;
};
const underArt = (g: CanvasRenderingContext2D) => {
  g.fillStyle = "#fbf7ee"; g.beginPath(); g.roundRect(14, 14, 484, 484, 46); g.fill(); g.lineWidth = 10; g.strokeStyle = "#c8c1b0"; g.stroke();
  g.fillStyle = "#d62f3a"; g.font = '900 112px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("TRY", 256, 200); g.fillText("AGAIN", 256, 320);
  g.fillStyle = "#8a8578"; g.font = "700 36px Arial"; g.fillText("thanks for playing", 256, 420);
};
export const drawSticker = (d: DynTex, t: number) => {
  const u = Math.round(peelAt(t) * 60) / 60;
  d.set("stk" + u, (g) => {
    g.clearRect(0, 0, 512, 512);
    underArt(g);
    if (u >= 0.999) return;
    const { d: dd, n } = peelFold(u), c = [512, 0];
    const half = (sign: number) => { // clip to the half-plane n.(p - c) > d (sign 1) in canvas coordinates
      const ox = c[0] + n[0] * dd, oy = c[1] + n[1] * dd, tx = -n[1] * 2000, ty = n[0] * 2000;
      g.beginPath(); g.moveTo(ox + tx, oy + ty); g.lineTo(ox - tx, oy - ty); g.lineTo(ox - tx + sign * n[0] * 3000, oy - ty + sign * n[1] * 3000); g.lineTo(ox + tx + sign * n[0] * 3000, oy + ty + sign * n[1] * 3000); g.closePath();
    };
    // the part not yet peeled
    g.save(); half(1); g.clip(); coverArt(g); g.restore();
    // shadow of the lifted flap on the sticker
    if (u > 0) {
      g.save(); half(1); g.clip();
      const k = n[0] * c[0] + n[1] * c[1] + dd, M = [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1]];
      g.transform(M[0], M[1], M[2], M[3], 2 * k * n[0] + 10, 2 * k * n[1] + 14);
      g.fillStyle = "rgba(20,10,20,.28)"; g.beginPath(); g.roundRect(14, 14, 484, 484, 46); g.fill();
      g.restore();
      // the flap (back of the sticker), reflected across the fold line
      g.save(); half(1); g.clip();
      g.transform(M[0], M[1], M[2], M[3], 2 * k * n[0], 2 * k * n[1]);
      const gb = g.createLinearGradient(512, 0, 512 - 300, 300); gb.addColorStop(0, "#f6f1e4"); gb.addColorStop(1, "#d9d1bd");
      g.fillStyle = gb; g.beginPath(); g.roundRect(14, 14, 484, 484, 46); g.fill(); g.lineWidth = 10; g.strokeStyle = "#a89f8a"; g.stroke();
      g.restore();
    }
  });
};

// ---------------- evidence board ----------------
const WIN = [
  { x: 150, y: 250, c: "#e8b33a", hair: "#2a201a" }, { x: 650, y: 230, c: "#3fae8a", hair: "#e8c45a" }, { x: 120, y: 560, c: "#7b5ac9", hair: "#8a5a3c" },
  { x: 680, y: 560, c: "#e2453c", hair: "#2a201a" }, { x: 150, y: 870, c: "#3f7fd0", hair: "#5a3b2a" }, { x: 650, y: 880, c: "#f08a2c", hair: "#c9c9d1" },
  { x: 400, y: 1080, c: "#56b847", hair: "#2a201a" }, { x: 400, y: 210, c: "#c0262f", hair: "#e8c45a" },
];
const CENTER = { x: 400, y: 600 };
const polaroid = (g: CanvasRenderingContext2D, x: number, y: number, shirt: string, hair: string, rot: number, label: string, guard = false, w = 150) => {
  g.save(); g.translate(x, y); g.rotate(rot);
  g.fillStyle = "#f7f4ec"; g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillRect(-w / 2, -w * 0.62, w, w * 1.25); g.shadowColor = "transparent";
  g.fillStyle = guard ? "#3a4458" : "#9fc3e6"; g.fillRect(-w / 2 + 10, -w * 0.62 + 10, w - 20, w * 0.9);
  const s = w / 150;
  g.fillStyle = shirt; g.beginPath(); g.ellipse(0, 40 * s, 50 * s, 34 * s, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#f5c9a0"; g.beginPath(); g.arc(0, -8 * s, 26 * s, 0, 7); g.fill();
  g.fillStyle = hair; if (guard) { g.fillRect(-30 * s, -40 * s, 60 * s, 16 * s); g.fillRect(-36 * s, -26 * s, 72 * s, 6 * s); g.fillStyle = "#e8c45a"; g.fillRect(-6 * s, -36 * s, 12 * s, 9 * s); } else { g.beginPath(); g.arc(0, -18 * s, 26 * s, Math.PI, 0); g.fill(); }
  g.fillStyle = INK; g.beginPath(); g.arc(-9 * s, -8 * s, 3 * s, 0, 7); g.arc(9 * s, -8 * s, 3 * s, 0, 7); g.fill();
  if (guard) { g.fillStyle = "#c9c9d1"; g.fillRect(-14 * s, 2 * s, 28 * s, 6 * s); }
  g.fillStyle = INK; g.font = `900 ${Math.round(22 * s)}px "Arial Black", Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(label, 0, w * 0.5);
  g.restore();
};
export const drawBoard = (d: DynTex, t: number) => {
  const k = Math.round(clamp01((t - STRINGS[0]) / (STRINGS[1] - STRINGS[0])) * 40) / 40, rv = t >= REVEAL_T ? Math.round(clamp01((t - REVEAL_T) / 0.3) * 10) / 10 : 0;
  d.set(`bd${k}_${rv}`, (g, w, h) => {
    g.fillStyle = "#b98a55"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const a = Math.sin(i * 12.9898) * 43758.5453, r1 = a - Math.floor(a), b2 = Math.sin(i * 78.233) * 43758.5453, r2 = b2 - Math.floor(b2); g.fillStyle = i % 2 ? "rgba(90,55,25,.3)" : "rgba(240,210,160,.25)"; g.fillRect(r1 * w, r2 * h, 3, 2); }
    g.fillStyle = "#f7f4ec"; g.fillRect(170, 30, 460, 90); g.fillStyle = "#c0262f"; g.font = '900 54px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("\"LUCKY\" WINNERS", 400, 77);
    WIN.forEach((p, i) => polaroid(g, p.x, p.y, p.c, p.hair, ((i % 3) - 1) * 0.08, "$1,000,000"));
    // centre: the one man (a "?" card until the reveal)
    polaroid(g, CENTER.x, CENTER.y, "#3a4458", "#2b3448", 0.03, rv > 0 ? "THE GUARD" : "???", true, 190);
    if (rv < 1) { g.fillStyle = `rgba(36,23,38,${0.92 * (1 - rv)})`; g.fillRect(CENTER.x - 85, CENTER.y - 108, 170, 160); g.fillStyle = `rgba(255,255,255,${1 - rv})`; g.font = '900 120px "Arial Black", Arial'; g.fillText("?", CENTER.x, CENTER.y - 28); }
    // red strings, one after another
    g.strokeStyle = "#e0262f"; g.lineWidth = 7; g.lineCap = "round";
    WIN.forEach((p, i) => {
      const u = clamp01(k * WIN.length - i * 0.85); if (u <= 0) return;
      g.beginPath(); g.moveTo(p.x, p.y - 80); g.lineTo(p.x + (CENTER.x - p.x) * u, p.y - 80 + (CENTER.y - 70 - (p.y - 80)) * u); g.stroke();
    });
    for (const p of WIN) { g.fillStyle = "#e0262f"; g.beginPath(); g.arc(p.x, p.y - 80, 11, 0, 7); g.fill(); }
    g.fillStyle = "#e0262f"; g.beginPath(); g.arc(CENTER.x, CENTER.y - 70, 13, 0, 7); g.fill();
    if (rv > 0) { g.strokeStyle = `rgba(224,38,47,${rv})`; g.lineWidth = 12; g.beginPath(); g.ellipse(CENTER.x, CENTER.y + 10, 150, 170, 0, 0, 7); g.stroke(); }
  });
};

// ---------------- $ counter ----------------
export const drawCounter = (d: DynTex, t: number) => {
  const u = ease((t - COUNT[0]) / (COUNT[1] - COUNT[0])), v = Math.round((24_000_000 * u) / 10_000) * 10_000, yr = 1989 + Math.round(12 * u);
  const off = t < COUNT[0] - 0.3;
  d.set(off ? "cntOff" : `cnt${v}`, (g, w, h) => {
    g.fillStyle = "#101a14"; g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.lineWidth = 16; g.strokeStyle = "#e8c45a"; g.stroke();
    if (off) return;
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#9fb0a6"; g.font = '900 54px "Arial Black", Arial'; g.fillText(`1989 → ${yr}`, w / 2, 110);
    g.fillStyle = u >= 1 ? "#ffd23f" : "#5cf5a6"; g.font = '900 150px "Arial Black", Arial';
    g.fillText("$" + v.toLocaleString("en-US"), w / 2, 300, w - 60);
  });
};
