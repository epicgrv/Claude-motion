// The imagined Poyais capital (what MacGregor promised): a natural river winding through a grand riverside city, gold
// drifting in the water, and buildings you recognise without reading a sign: a neoclassical BANK (steps, columns, gold
// coin in the pediment), an OPERA HOUSE (arcades, paired columns, green-and-gold dome, theatre masks), a gothic CATHEDRAL
// (twin spires, rose window, buttresses), a royal PALACE on a hill, colourful town houses, stone bridges, a gold statue.
// All local coordinates: x across, z along the river (flowing toward +z), y up; the set adds PARA to x.
import * as THREE from "three";
import { lam } from "../bridge/build";
import { ctex } from "../bridge/paint";

const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const col = (key: string, c: string) => lam("pc_" + key, () => ({ color: c }));
const tex = (key: string, t: () => THREE.Texture) => lam("pc_" + key, () => ({ map: t() }));
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const put = <T extends THREE.Object3D>(p: THREE.Object3D, o: T, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); p.add(o); return o; };
const box = (w: number, h: number, d: number, m: THREE.Material) => mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 16) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
const plane = (w: number, h: number, m: THREE.Material) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.receiveShadow = true; return o; };

// ---------------- the river ----------------
/** river centre line x(z) and width w(z): a natural meander, no start or end in view */
export const riverX = (z: number) => 7 * Math.sin(z / 38) + 3.5 * Math.sin(z / 15 + 1.2);
export const riverW = (z: number) => 10 + 1.6 * Math.sin(z / 23 + 0.4);
export const R_Z0 = -420, R_Z1 = 140, WATER_Y = -0.22, BED_Y = -0.75;
/** quad strip along z between two x functions */
export const strip = (z0: number, z1: number, dz: number, xa: (z: number) => number, xb: (z: number) => number, y: number | ((z: number, side: 0 | 1) => number), vScale = 8) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const Y = (z: number, s: 0 | 1) => (typeof y === "number" ? y : y(z, s));
  let n = 0;
  for (let z = z0; z <= z1 + 1e-6; z += dz, n++) { pos.push(xa(z), Y(z, 0), z, xb(z), Y(z, 1), z); uv.push(0, -z / vScale, 1, -z / vScale); }
  for (let i = 0; i + 1 < n; i++) { const a = i * 2, b = a + 1, c = a + 2, d = a + 3; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
export const waterTex = () => {
  const t = ctex("pc_water", 512, 512, (g, r) => {
    const gr = g.createLinearGradient(0, 0, 512, 0); gr.addColorStop(0, "#1f7aa8"); gr.addColorStop(0.5, "#35a2cc"); gr.addColorStop(1, "#1f7aa8"); g.fillStyle = gr; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 90; i++) { const x = 30 + r() * 452, y = r() * 512, l = 30 + r() * 90; g.strokeStyle = `rgba(255,255,255,${0.12 + r() * 0.22})`; g.lineWidth = 2 + r() * 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y + l / 2, x, y + l); g.stroke(); }
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(255,255,255,.35)"; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 10, 2, 0, 0, 7); g.fill(); }
  }).clone();
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; return t;
};
/** drifting gold: N nuggets carried downstream (toward +z) through the city reach */
export const GOLD_N = 110, GOLD_Z0 = -40, GOLD_L = 75;
export const goldPos = (i: number, t: number): [number, number, number] => {
  const speed = 1.1 + hh(i, 4) * 0.6, z = GOLD_Z0 + ((hh(i, 1) * GOLD_L + t * speed) % GOLD_L), o = (hh(i, 2) - 0.5) * 0.8;
  return [riverX(z) + o * riverW(z) * 0.5, WATER_Y + 0.03 + 0.03 * Math.sin(t * 2.3 + i), z];
};

// ---------------- painted textures ----------------
const stoneBlocks = (g: CanvasRenderingContext2D, w: number, h: number, base: string, r: () => number, bh = 32) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += bh) for (let x = (y / bh) % 2 ? -bh : 0; x < w; x += bh * 2) { g.fillStyle = `rgba(${r() < 0.5 ? "255,255,255" : "120,100,70"},${0.05 + r() * 0.07})`; g.fillRect(x + 2, y + 2, bh * 2 - 4, bh - 4); }
  g.strokeStyle = "rgba(110,90,60,.25)"; g.lineWidth = 2; for (let y = 0; y < h; y += bh) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
};
const archWin = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, glass: string, frame = "#e9dfc8") => {
  g.fillStyle = frame; g.beginPath(); g.moveTo(x - 6, y + h + 6); g.lineTo(x - 6, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2 + 6, Math.PI, 0); g.lineTo(x + w + 6, y + h + 6); g.closePath(); g.fill();
  g.fillStyle = glass; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.fill();
  g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w / 2, y + 6); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.55); g.lineTo(x + w, y + h * 0.55); g.stroke();
};
const bankWall = () => ctex("pc_bankWall", 1024, 576, (g, r) => {
  stoneBlocks(g, 1024, 576, "#ece2cc", r, 36);
  for (let k = 0; k < 4; k++) archWin(g, 70 + k * 245, 120, 120, 300, "#3a4a5e");
  g.fillStyle = "rgba(90,70,40,.25)"; g.fillRect(0, 540, 1024, 36); g.fillRect(0, 0, 1024, 24);
});
const friezeTex = (text: string) => ctex("pc_frieze_" + text, 1600, 160, (g) => {
  g.fillStyle = "#e6dbc2"; g.fillRect(0, 0, 1600, 160); g.fillStyle = "#b08a3a"; g.font = `900 104px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, 800, 86);
  g.fillStyle = "rgba(90,70,40,.3)"; g.fillRect(0, 0, 1600, 10); g.fillRect(0, 150, 1600, 10);
});
const coinRelief = () => ctex("pc_coinRelief", 1024, 300, (g) => {
  g.fillStyle = "#e6dbc2"; g.beginPath(); g.moveTo(0, 300); g.lineTo(512, 0); g.lineTo(1024, 300); g.closePath(); g.fill();
  // laurel branches + a big gold coin with the pound sign: reads "money"
  g.strokeStyle = "#a88a4a"; g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 70, 250); g.quadraticCurveTo(512 + s * 260, 240, 512 + s * 330, 160); g.stroke(); for (let k = 0; k < 7; k++) { const u = k / 7, x = 512 + s * (90 + u * 230), y = 248 - u * u * 90; g.fillStyle = "#a88a4a"; g.beginPath(); g.ellipse(x, y - 14, 10, 22, s * 0.6, 0, 7); g.fill(); } }
  const cg = g.createRadialGradient(495, 150, 10, 512, 175, 95); cg.addColorStop(0, "#fff3b0"); cg.addColorStop(1, "#d29b1e"); g.fillStyle = cg; g.beginPath(); g.arc(512, 175, 92, 0, 7); g.fill();
  g.strokeStyle = "#8a5a10"; g.lineWidth = 8; g.stroke(); g.beginPath(); g.arc(512, 175, 72, 0, 7); g.stroke();
  g.fillStyle = "#8a5a10"; g.font = `900 110px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("£", 512, 182);
});
const operaFront = () => ctex("pc_operaFront", 2048, 1024, (g, r) => {
  stoneBlocks(g, 2048, 1024, "#f0e4c8", r, 40);
  // ground floor: rusticated arcade with 7 round arches (lit lobby behind)
  g.fillStyle = "rgba(120,95,60,.18)"; for (let y = 640; y < 1024; y += 40) g.fillRect(0, y, 2048, 6);
  for (let k = 0; k < 7; k++) { const cx = 146 + k * 292; g.fillStyle = "#e4d4b0"; g.beginPath(); g.moveTo(cx - 108, 1024); g.lineTo(cx - 108, 760); g.arc(cx, 760, 108, Math.PI, 0); g.lineTo(cx + 108, 1024); g.fill();
    g.fillStyle = "#ffcf7a"; g.beginPath(); g.moveTo(cx - 88, 1024); g.lineTo(cx - 88, 765); g.arc(cx, 765, 88, Math.PI, 0); g.lineTo(cx + 88, 1024); g.fill();
    g.fillStyle = "#c79a3a"; g.fillRect(cx - 12, 662, 24, 30); }
  g.fillStyle = "#d9c7a0"; g.fillRect(0, 600, 2048, 40);
  // first floor: tall round-topped windows (gold light) between paired columns, balustrade
  for (let k = 0; k < 7; k++) { const cx = 146 + k * 292; archWin(g, cx - 62, 250, 124, 300, "#ffd98a", "#e4d4b0");
    for (const dx of [-128, -100, 100, 128]) { g.fillStyle = "#f7eedc"; g.fillRect(cx + dx - 10, 200, 20, 400); g.fillStyle = "#c9a24a"; g.fillRect(cx + dx - 16, 196, 32, 16); } }
  g.fillStyle = "#e4d4b0"; g.fillRect(0, 560, 2048, 40); for (let x = 10; x < 2048; x += 34) { g.fillStyle = "#f7eedc"; g.fillRect(x, 566, 14, 30); }
  // attic: gold medallions (composer busts) + gold garlands
  g.fillStyle = "#d9c7a0"; g.fillRect(0, 150, 2048, 46);
  for (let k = 0; k < 8; k++) { const cx = 8 + k * 292; const cg = g.createRadialGradient(cx - 10, 80, 5, cx, 90, 50); cg.addColorStop(0, "#fff0a0"); cg.addColorStop(1, "#c98e1e"); g.fillStyle = cg; g.beginPath(); g.arc(cx, 90, 46, 0, 7); g.fill(); g.fillStyle = "#8a5a10"; g.beginPath(); g.arc(cx, 82, 16, 0, 7); g.fill(); g.fillRect(cx - 18, 98, 36, 22); }
  g.strokeStyle = "#d4a63a"; g.lineWidth = 8; for (let k = 0; k < 7; k++) { const x = 8 + k * 292; g.beginPath(); g.moveTo(x + 50, 70); g.quadraticCurveTo(x + 146, 150, x + 242, 70); g.stroke(); }
});
const masksTex = () => ctex("pc_masks", 1024, 384, (g) => {
  g.fillStyle = "#e6dbc2"; g.fillRect(0, 0, 1024, 384);
  g.fillStyle = "#b08a3a"; g.font = `900 120px ${SERIF}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("OPERA", 512, 300);
  const mask = (cx: number, happy: boolean) => { const cg = g.createLinearGradient(cx - 90, 20, cx + 90, 200); cg.addColorStop(0, "#fff0a0"); cg.addColorStop(1, "#c98e1e"); g.fillStyle = cg; g.beginPath(); g.ellipse(cx, 120, 86, 100, happy ? -0.2 : 0.2, 0, 7); g.fill(); g.strokeStyle = "#8a5a10"; g.lineWidth = 6; g.stroke();
    g.fillStyle = "#3a2414"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 32, 95, 18, happy ? 10 : 14, 0, 0, 7); g.fill(); }
    g.beginPath(); if (happy) g.arc(cx, 140, 40, 0.15, Math.PI - 0.15); else g.arc(cx, 185, 40, Math.PI + 0.15, -0.15); g.lineWidth = 12; g.strokeStyle = "#3a2414"; g.stroke(); };
  mask(400, true); mask(624, false);
});
const cathedralFront = () => ctex("pc_cathFront", 1024, 1170, (g, r) => {
  stoneBlocks(g, 1024, 1170, "#e3dccd", r, 30);
  // three pointed portals with carved arches + doors
  const portal = (cx: number, w: number, h: number) => { for (let k = 4; k >= 0; k--) { g.fillStyle = k % 2 ? "#cfc6b2" : "#ddd5c3"; g.beginPath(); const ww = w / 2 + k * 14; g.moveTo(cx - ww, 1170); g.lineTo(cx - ww, 1170 - h + ww); g.quadraticCurveTo(cx - ww, 1170 - h - k * 14, cx, 1170 - h - 40 - k * 18); g.quadraticCurveTo(cx + ww, 1170 - h - k * 14, cx + ww, 1170 - h + ww); g.lineTo(cx + ww, 1170); g.fill(); }
    g.fillStyle = "#5a3a2a"; g.fillRect(cx - w / 2, 1170 - h + w / 2 + 20, w, h - w / 2 - 20); g.fillStyle = "#c9a24a"; g.fillRect(cx - 3, 1170 - h + w / 2 + 20, 6, h - w / 2 - 20); };
  portal(512, 150, 330); portal(230, 110, 260); portal(794, 110, 260);
  // gallery of statues
  g.fillStyle = "#cfc6b2"; g.fillRect(60, 700, 904, 90); for (let k = 0; k < 14; k++) { const x = 90 + k * 64; g.fillStyle = "#8a8070"; g.beginPath(); g.arc(x, 722, 10, 0, 7); g.fill(); g.fillRect(x - 10, 732, 20, 46); }
  // rose window
  const cx = 512, cy = 470, R = 190; g.fillStyle = "#cfc6b2"; g.beginPath(); g.arc(cx, cy, R + 24, 0, 7); g.fill();
  const cols = ["#3f5fbf", "#c0262f", "#e8c45a", "#2f8a5a", "#7a3fa0"];
  for (let k = 0; k < 24; k++) { const a0 = (k / 24) * Math.PI * 2, a1 = ((k + 1) / 24) * Math.PI * 2; g.fillStyle = cols[k % 5]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill(); }
  g.strokeStyle = "#e3dccd"; g.lineWidth = 8; for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
  for (const rr of [R, R * 0.6, R * 0.25]) { g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.stroke(); }
  // lancets above
  for (const x of [380, 512, 644]) { g.fillStyle = "#3f5fbf"; g.beginPath(); g.moveTo(x - 22, 230); g.lineTo(x - 22, 140); g.quadraticCurveTo(x, 100, x + 22, 140); g.lineTo(x + 22, 230); g.fill(); }
  g.fillStyle = "#cfc6b2"; g.beginPath(); g.moveTo(0, 90); g.lineTo(512, 0); g.lineTo(1024, 90); g.lineTo(1024, 110); g.lineTo(0, 110); g.fill();
});
const towerTex = () => ctex("pc_tower", 256, 1024, (g, r) => {
  stoneBlocks(g, 256, 1024, "#e3dccd", r, 28);
  for (const y of [120, 420, 720]) { g.fillStyle = "#2a2430"; g.beginPath(); g.moveTo(88, y + 200); g.lineTo(88, y + 40); g.quadraticCurveTo(128, y - 10, 168, y + 40); g.lineTo(168, y + 200); g.fill(); g.fillStyle = "#cfc6b2"; g.fillRect(124, y + 30, 8, 170); }
});
const naveSide = () => ctex("pc_naveSide", 1024, 512, (g, r) => { stoneBlocks(g, 1024, 512, "#e3dccd", r, 28); for (let k = 0; k < 6; k++) { const x = 60 + k * 165; g.fillStyle = ["#3f5fbf", "#c0262f", "#2f8a5a"][k % 3]; g.beginPath(); g.moveTo(x, 420); g.lineTo(x, 180); g.quadraticCurveTo(x + 35, 110, x + 70, 180); g.lineTo(x + 70, 420); g.fill(); } });
const palaceFront = () => ctex("pc_palace", 2048, 512, (g, r) => {
  stoneBlocks(g, 2048, 512, "#f4ead6", r, 26);
  for (let k = 0; k < 22; k++) { const x = 30 + k * 92; for (const y of [90, 280]) { g.fillStyle = "#e4d4b0"; g.fillRect(x - 6, y - 6, 56, 126); g.fillStyle = y === 90 ? "#3a4a6a" : "#ffd98a"; g.fillRect(x, y, 44, 114); } g.fillStyle = "#c9a24a"; g.fillRect(x + 64, 60, 10, 440); }
  g.fillStyle = "#c9a24a"; g.fillRect(0, 0, 2048, 22); g.fillRect(0, 230, 2048, 14);
});
const houseTex = (i: number) => ctex("pc_house" + i, 512, 768, (g, r) => {
  const base = ["#f2c94c", "#e98a6a", "#8fc7d8", "#f4e3c8", "#b8d89a", "#e6a0b8"][i % 6];
  g.fillStyle = base; g.fillRect(0, 0, 512, 768); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 512, r() * 768, 6, 6); }
  g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(0, 0, 512, 18); g.fillRect(0, 250, 512, 10); g.fillRect(0, 500, 512, 10);
  for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 3; k++) { const x = 52 + k * 160, y = 60 + fl * 250;
    g.fillStyle = "#f4f1ea"; g.fillRect(x - 8, y - 8, 104, 166); g.fillStyle = fl === 2 && k === 1 ? "#6a4a3a" : "#3a4a62"; g.fillRect(x, y, 88, 150);
    if (!(fl === 2 && k === 1)) { g.fillStyle = "#2f6a5a"; g.fillRect(x - 30, y, 26, 150); g.fillRect(x + 92, y, 26, 150); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.strokeRect(x + 4, y + 4, 80, 142); g.beginPath(); g.moveTo(x + 44, y); g.lineTo(x + 44, y + 150); g.stroke(); }
    if (fl === 1) { g.fillStyle = "#2a2430"; g.fillRect(x - 14, y + 150, 116, 8); for (let b = 0; b < 8; b++) g.fillRect(x - 10 + b * 15, y + 120, 4, 32); }
    if (fl < 2 && r() < 0.5) { g.fillStyle = "#e2453c"; for (let f = 0; f < 5; f++) { g.beginPath(); g.arc(x + 10 + f * 16, y + 160, 7, 0, 7); g.fill(); } } }
});

// ---------------- parts ----------------
const STONE = () => tex("stone", () => ctex("pc_stoneT", 256, 256, (g, r) => stoneBlocks(g, 256, 256, "#ece2cc", r, 32)));
const GOLD = () => col("gold", "#e8b83a");
const column = (p: THREE.Object3D, x: number, y: number, z: number, h: number, r: number, ionic = true) => {
  const m = col("colW", "#f7f0e0");
  put(p, box(r * 2.6, r * 0.6, r * 2.6, m), x, y + r * 0.3, z);
  put(p, cyl(r * 0.92, r, h - r * 1.4, m, 20), x, y + r * 0.6 + (h - r * 1.4) / 2, z);
  put(p, box(r * 2.5, r * 0.5, r * 2.5, m), x, y + h - r * 0.55, z);
  if (ionic) for (const s of [-1, 1]) put(p, cyl(r * 0.36, r * 0.36, r * 2.3, col("volute", "#ece2cc"), 12), x + s * r * 1.05, y + h - r * 0.75, z, Math.PI / 2);
  put(p, box(r * 2.8, r * 0.3, r * 2.8, m), x, y + h - r * 0.15, z);
};
const steps = (p: THREE.Object3D, w: number, n: number, rise: number, run: number, z0: number) => { for (let k = 0; k < n; k++) put(p, box(w, rise * (k + 1), run, col("step", "#e4dccb")), 0, (rise * (k + 1)) / 2, z0 + (n - 1 - k) * run + run / 2); };
const pediment = (p: THREE.Object3D, w: number, h: number, d: number, y: number, z: number, face?: THREE.Material) => {
  const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(0, h)]);
  put(p, mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), col("ped", "#ece2cc")), 0, y, z - d);
  const roof = (sx: number) => { const L = Math.hypot(w / 2, h) + 0.4; const b = box(L, 0.35, d + 0.5, col("cornice", "#e0d6c0")); b.position.set(sx * w / 4, y + h / 2 + 0.12, z - d / 2); b.rotation.z = -sx * Math.atan2(h, w / 2); p.add(b); };
  roof(-1); roof(1);
  if (face) { const f = plane(w * 0.92, h * 0.9, face); f.position.set(0, y + h * 0.42, z + 0.06); p.add(f); }
};
const lamp = (p: THREE.Object3D, x: number, z: number, h = 4) => { const iron = col("iron", "#2a2a34"); put(p, cyl(0.08, 0.12, h, iron, 8), x, h / 2, z); put(p, box(0.45, 0.55, 0.45, new THREE.MeshBasicMaterial({ color: "#fff2c4" })), x, h + 0.25, z); put(p, mesh(new THREE.ConeGeometry(0.4, 0.35, 4), iron), x, h + 0.7, z, 0, Math.PI / 4); };
const flag = (p: THREE.Object3D, x: number, y: number, z: number) => {
  put(p, cyl(0.06, 0.06, 4, col("pole", "#d9d2c2"), 6), x, y + 2, z); put(p, mesh(new THREE.SphereGeometry(0.14, 8, 6), GOLD()), x, y + 4.1, z);
  const f = plane(2.2, 1.4, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: ctex("pc_flag", 256, 160, (g) => { g.fillStyle = "#1f6a4a"; g.fillRect(0, 0, 256, 160); g.fillStyle = "#e8c45a"; g.fillRect(0, 60, 256, 40); g.fillRect(80, 0, 40, 160); g.fillStyle = "#c0262f"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 14 : 32; g.lineTo(100 + Math.cos(a) * rr, 80 + Math.sin(a) * rr); } g.fill(); }) }));
  f.position.set(x + 1.15, y + 3.2, z); p.add(f);
};
const goldFigure = (p: THREE.Object3D, x: number, y: number, z: number, s: number) => {
  const pts = [[0, 0], [0.42, 0], [0.4, 0.3], [0.3, 0.5], [0.34, 1.2], [0.24, 1.45], [0.14, 1.55], [0.2, 1.75], [0.12, 1.92], [0, 1.95]].map(([a, b]) => new THREE.Vector2(a * s, b * s));
  put(p, mesh(new THREE.LatheGeometry(pts, 14), GOLD()), x, y, z);
  put(p, box(1.4 * s, 0.12 * s, 0.12 * s, GOLD()), x, y + 1.35 * s, z, 0, 0, 0.6);   // raised arm / lyre
};

// ---------------- buildings (front faces +z, origin = centre of the ground footprint) ----------------
export const bankHD = () => {
  const g = new THREE.Group(), stone = STONE();
  put(g, box(19, 1.3, 13, col("podium", "#e4dccb")), 0, 0.65, 0);
  steps(g, 15, 6, 0.22, 0.45, 6.5);
  // main block with painted stone + tall windows, side wings
  const wall = tex("bankWallM", bankWall);
  put(g, box(17, 9, 10, stone), 0, 1.3 + 4.5, -1.5);
  for (const s of [-1, 1]) { const w = plane(4.6, 6.8, wall); w.position.set(s * 6.2, 5.0, 3.52); g.add(w); }
  // portico: 6 ionic columns, entablature with the name, pediment with the gold coin
  for (let k = 0; k < 6; k++) column(g, -6.25 + k * 2.5, 1.3, 5.4, 7.4, 0.42);
  put(g, box(17.4, 1.3, 3.4, col("entab", "#e6dcc6")), 0, 8.7 + 0.65, 4.9);
  const fr = plane(15, 1.0, tex("friezeBank", () => friezeTex("BANK OF POYAIS"))); fr.position.set(0, 9.35, 6.62); g.add(fr);
  pediment(g, 17.8, 3.4, 3.4, 10.0, 6.6, tex("coinRel", coinRelief));
  // bronze double doors with gold handles, door frame
  put(g, box(3.6, 5.2, 0.3, col("doorFrame", "#d9cfb8")), 0, 3.9, 3.55);
  for (const s of [-1, 1]) { put(g, box(1.5, 4.6, 0.25, col("bronze", "#6a4a2a")), s * 0.78, 3.6, 3.7); put(g, mesh(new THREE.SphereGeometry(0.09, 8, 6), GOLD()), s * 0.2, 3.5, 3.86); for (let k = 0; k < 3; k++) put(g, box(1.1, 1.1, 0.06, col("bronzeP", "#5a3a20")), s * 0.78, 2.0 + k * 1.45, 3.84); }
  // roof balustrade, flags, urns, lamps
  for (let k = 0; k < 36; k++) put(g, cyl(0.09, 0.12, 0.7, col("balu", "#f2ead8"), 8), -8.4 + k * 0.48, 10.65, 3.2);
  put(g, box(17.2, 0.2, 0.5, col("balT", "#e6dcc6")), 0, 11.05, 3.2);
  flag(g, -7.6, 10.3, -1); flag(g, 7.6, 10.3, -1);
  for (const s of [-1, 1]) { lamp(g, s * 8.6, 9.2); put(g, box(1.2, 1.0, 1.2, col("urnB", "#e4dccb")), s * 8.6, 1.8, 7.6); put(g, mesh(new THREE.SphereGeometry(0.55, 12, 8), col("urn", "#d9cfb8")), s * 8.6, 2.8, 7.6); }
  return g;
};
export const operaHD = () => {
  const g = new THREE.Group(), stone = STONE(), cream = col("opCream", "#f0e4c8");
  steps(g, 26, 4, 0.25, 0.6, 8.2);
  put(g, box(24, 14.5, 16, stone), 0, 1 + 7.25, 0);
  const fr = plane(24, 12, tex("operaFrontM", operaFront)); fr.position.set(0, 1 + 6, 8.03); g.add(fr);
  for (let k = 0; k < 7; k++) for (const dx of [-1.55, -1.25, 1.25, 1.55]) { const x = -10.29 + k * 3.43 + dx * 0.95; column(g, x, 5.5, 8.4, 4.3, 0.17, false); }
  put(g, box(25, 0.5, 1.4, col("cornice", "#e0d6c0")), 0, 9.95, 8.3); put(g, box(25, 0.6, 1.4, col("cornice", "#e0d6c0")), 0, 13.1, 8.3);
  const at = plane(14, 3.2, tex("masksM", masksTex)); at.position.set(0, 14.5, 8.05); g.add(at);
  put(g, box(14.6, 3.6, 0.6, cream), 0, 14.5, 7.7);
  goldFigure(g, -11.4, 13.4, 8.0, 2.0); goldFigure(g, 11.4, 13.4, 8.0, 2.0);
  // green copper dome with gold ribs + lantern
  const dome = mesh(new THREE.SphereGeometry(6.5, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), col("copper", "#4fae96")); dome.position.set(0, 15.5, -1); dome.scale.y = 0.8; g.add(dome);
  put(g, cyl(6.6, 6.6, 1.2, cream, 32), 0, 15.0, -1);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2, rib = mesh(new THREE.TorusGeometry(6.55, 0.09, 4, 24, Math.PI / 2), GOLD()); rib.position.set(0, 15.5, -1); rib.rotation.set(0, a, Math.PI / 2); rib.scale.set(0.8, 1, 1); g.add(rib); }
  put(g, cyl(0.9, 1.1, 2.0, cream, 12), 0, 21.5, -1); put(g, mesh(new THREE.SphereGeometry(1.0, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), GOLD()), 0, 22.5, -1); goldFigure(g, 0, 23.3, -1, 1.2);
  // stage house with a gold Apollo on the gable
  put(g, box(18, 20, 6, stone), 0, 10, -10);
  const gs = new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 4)]); put(g, mesh(new THREE.ExtrudeGeometry(gs, { depth: 6, bevelEnabled: false }), col("copper", "#4fae96")), 0, 20, -13);
  goldFigure(g, 0, 24, -10, 1.8);
  for (const s of [-1, 1]) for (let k = 0; k < 2; k++) lamp(g, s * (7 + k * 4.5), 11.5, 4.2);
  return g;
};
export const cathedralHD = () => {
  const g = new THREE.Group(), stone = tex("cathStone", () => ctex("pc_cathStoneT", 256, 256, (gg, r) => stoneBlocks(gg, 256, 256, "#e3dccd", r, 28))), slate = col("slate", "#5a6478");
  const nave = tex("naveSideM", naveSide);
  put(g, box(14, 16, 30, stone), 0, 8, -15);
  for (const s of [-1, 1]) { const w = plane(28, 12, nave); w.position.set(s * 7.02, 7, -15); w.rotation.y = s * Math.PI / 2; g.add(w); for (let k = 0; k < 7; k++) put(g, box(1.2, 12, 1.8, stone), s * 7.7, 6, -3 - k * 4.2); }
  const rs = new THREE.Shape([new THREE.Vector2(-7.4, 0), new THREE.Vector2(7.4, 0), new THREE.Vector2(0, 8)]); put(g, mesh(new THREE.ExtrudeGeometry(rs, { depth: 29.4, bevelEnabled: false }), slate), 0, 16, -30);
  const fr = plane(14, 16, tex("cathFrontM", cathedralFront)); fr.position.set(0, 8, 0.12); g.add(fr);
  const gab = new THREE.Shape([new THREE.Vector2(-7, 0), new THREE.Vector2(7, 0), new THREE.Vector2(0, 7.5)]); put(g, mesh(new THREE.ExtrudeGeometry(gab, { depth: 0.8, bevelEnabled: false }), stone), 0, 16, -0.5);
  put(g, box(0.25, 2.2, 0.25, GOLD()), 0, 24.6, -0.3); put(g, box(1.2, 0.25, 0.25, GOLD()), 0, 25.0, -0.3);
  // twin towers with spires, pinnacles and gold crosses
  const tw = tex("towerM", towerTex);
  for (const s of [-1, 1]) {
    const x = s * 9.6; put(g, box(5.4, 27, 5.4, stone), x, 13.5, -2);
    const tf = plane(5.4, 21, tw); tf.position.set(x, 14, 0.82); g.add(tf);
    put(g, mesh(new THREE.ConeGeometry(3.4, 15, 8), slate), x, 27 + 7.5, -2, 0, Math.PI / 8);
    for (const [dx, dz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 0.4], [2.4, 0.4]]) put(g, mesh(new THREE.ConeGeometry(0.45, 3.2, 6), stone), x + dx, 28.6, -2 + dz);
    put(g, box(0.22, 2.4, 0.22, GOLD()), x, 43.2, -2); put(g, box(1.2, 0.22, 0.22, GOLD()), x, 43.6, -2);
  }
  put(g, mesh(new THREE.ConeGeometry(1.2, 11, 8), slate), 0, 24 + 5.5, -18);
  return g;
};
export const palaceHD = () => {
  const g = new THREE.Group(), stone = STONE();
  put(g, box(70, 13, 16, stone), 0, 6.5, 0);
  const fr = plane(70, 13, tex("palaceM", palaceFront)); fr.position.set(0, 6.5, 8.02); g.add(fr);
  put(g, box(22, 18, 18, stone), 0, 9, 1);
  for (let k = 0; k < 8; k++) column(g, -8.75 + k * 2.5, 0, 10.4, 14, 0.5);
  pediment(g, 22.5, 4.5, 3, 18, 11.4);
  const dome = mesh(new THREE.SphereGeometry(9, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), GOLD()); dome.position.set(0, 22, 0); g.add(dome);
  put(g, cyl(9.2, 9.2, 4, col("drum", "#f4ead6"), 32), 0, 20, 0); goldFigure(g, 0, 31, 0, 2.2);
  for (const s of [-1, 1]) { put(g, box(10, 17, 18, stone), s * 36, 8.5, 1); put(g, mesh(new THREE.SphereGeometry(4, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), col("copper", "#4fae96")), s * 36, 17, 1); flag(g, s * 20, 13, 2); }
  return g;
};
/** a town house (front faces +z): painted facade, hipped red roof, chimney */
export const house = (i: number, w: number, h: number, d = 9) => {
  const g = new THREE.Group();
  put(g, box(w, h, d, col("houseSide" + (i % 6), ["#e9c046", "#dd7e5e", "#7fb6c6", "#e8d6b8", "#a8c88a", "#d890a8"][i % 6])), 0, h / 2, 0);
  const f = plane(w, h, tex("houseF" + (i % 6), () => houseTex(i % 6))); f.position.set(0, h / 2, d / 2 + 0.06); g.add(f);
  const roof = mesh(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.3, 3.4, 4), col("roofTile", "#b8553a")); roof.position.set(0, h + 1.7, 0); roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414); g.add(roof);
  put(g, box(0.7, 2.2, 0.7, col("chim", "#8a4a3a")), w * 0.25, h + 1.8, -d * 0.2);
  return g;
};
/** stone arch bridge spanning the river at z (deck along x) */
export const bridge = (z: number) => {
  const g = new THREE.Group(), W = riverW(z) + 8, x0 = riverX(z);
  const s = new THREE.Shape(); s.moveTo(-W / 2, -1.2); s.lineTo(W / 2, -1.2); s.lineTo(W / 2, 1.0); s.lineTo(-W / 2, 1.0); s.closePath();
  const n = 3, span = (W - 6) / n;
  for (let k = 0; k < n; k++) { const cx = -W / 2 + 3 + span * (k + 0.5), r = span * 0.42; const hole = new THREE.Path(); hole.moveTo(cx - r, -1.2); hole.lineTo(cx - r, -0.2); hole.absarc(cx, -0.2, r, Math.PI, 0, true); hole.lineTo(cx + r, -1.2); hole.closePath(); s.holes.push(hole); }
  const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false }), STONE()); m.position.set(x0, 0, z - 2); g.add(m);
  for (const sz of [-2.1, 2.1]) for (let k = 0; k < Math.floor(W / 0.6); k++) put(g, cyl(0.1, 0.13, 0.8, col("balu", "#f2ead8"), 8), x0 - W / 2 + 0.3 + k * 0.6, 1.4, z + sz);
  for (const sz of [-2.1, 2.1]) put(g, box(W, 0.2, 0.4, col("balT", "#e6dcc6")), x0, 1.9, z + sz);
  for (const sx of [-1, 1]) for (const sz of [-2.1, 2.1]) lamp(g, x0 + sx * (W / 2 - 0.4), z + sz, 3);
  return g;
};
/** the gold statue of MacGregor himself on a plinth (he made himself the hero) */
export const statue = () => {
  const g = new THREE.Group();
  put(g, box(2.4, 2.4, 2.4, col("plinth", "#e4dccb")), 0, 1.2, 0); put(g, box(2.8, 0.3, 2.8, col("plinthT", "#d9cfb8")), 0, 2.55, 0);
  goldFigure(g, 0, 2.7, 0, 1.9);
  put(g, cyl(0.04, 0.04, 1.6, GOLD(), 6), 0.7, 4.5, 0, 0, 0, -0.5);
  return g;
};
export const fountain = () => {
  const g = new THREE.Group(), st = col("fountainS", "#e8e0d0");
  put(g, cyl(3, 3.2, 0.8, st, 28), 0, 0.4, 0); put(g, cyl(2.7, 2.7, 0.1, new THREE.MeshBasicMaterial({ color: "#5fc0dc" }), 28), 0, 0.76, 0);
  put(g, cyl(0.4, 0.6, 2.2, st, 12), 0, 1.6, 0); put(g, cyl(1.3, 0.9, 0.35, st, 20), 0, 2.7, 0); put(g, mesh(new THREE.SphereGeometry(0.35, 10, 8), GOLD()), 0, 3.1, 0);
  return g;
};
export const roundTree = (b: { add: (g: THREE.BufferGeometry, m: THREE.Material) => void }, x: number, z: number, s: number, seed: number) => {
  b.add(new THREE.CylinderGeometry(0.2 * s, 0.28 * s, 2.6 * s, 8).translate(x, 1.3 * s, z), col("trunk", "#6a4a2e"));
  for (let k = 0; k < 4; k++) b.add(new THREE.IcosahedronGeometry(1.4 * s, 1).scale(1 + hh(seed, k) * 0.3, 0.9, 1).translate(x + (hh(seed, k + 3) - 0.5) * 1.6 * s, 3.4 * s + hh(seed, k + 6) * 1.2 * s, z + (hh(seed, k + 9) - 0.5) * 1.6 * s), col("leafR" + (k % 2), k % 2 ? "#4f9a4a" : "#6aae4f"));
};
