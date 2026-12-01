// "The Country That Didn't Exist" world (our own designs, period look, no real logos):
//  - MAP (x = 0): MacGregor's office: big parchment map of "POYAIS" on a table, a miniature dream city that rises out of
//    the map, the guidebook, quill, globe, bookshelves, a rainy London window
//  - BALL (x = 200): a London ballroom (columns, chandeliers, tall windows)
//  - PARA (x = 400): the imagined paradise: cathedral, opera house, bank, palms, a river with gold nuggets
//  - BOND (x = 600): the Poyais loan office: counter, posters, bond certificate, a money printing press, the shoemaker's trunk
//  - HARB (x = 800): a harbour at dusk with a sailing ship, and open sea
//  - JUNG (x = 1000): the "capital": a beach and pure jungle with hand-made signs nailed to trees, a swamp, a modern desk
//  - COURT (x = 1200): a Paris salon (left) + a courtroom; VEN (x = 1400): a sunny Caracas plaza
import * as THREE from "three";
import { lam, boxGeo, Batch, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { woodFloor, signTex, wallPaint, woodPanel, marble, carpet } from "../pepsi/tex";
import { DynTex } from "../silver/places";
import { riverX, riverW, strip, waterTex, WATER_Y, BED_Y, R_Z0, R_Z1, GOLD_N, bankHD, operaHD, cathedralHD, palaceHD, house, bridge, statue, fountain, roundTree } from "./city";

export type V3 = [number, number, number];
export const MAP = 0, BALL = 200, PARA = 400, BOND = 600, HARB = 800, JUNG = 1000, COURT = 1200, VEN = 1400;
export const TABLE_Y = 0.95;
/** where the dream city stands on the map (= the "ST. JOSEPH" star on the map texture) */
export const CITY_ON_MAP: V3 = [MAP + 0.28, TABLE_Y + 0.006, -2.23];
/** the modern phone lying on the map (shots 24-25) and on the jungle desk (shot 26) */
export const PHONE_MAP: V3 = [MAP + 0.25, TABLE_Y + 0.012, -2.1];
export const PHONE_JUNG: V3 = [JUNG + 6.2, 0.92, -2.2];
/** the dream city: river edges and the hero buildings (world coordinates) */
export const edgeL = (z: number) => PARA + riverX(z) - riverW(z) / 2, edgeR = (z: number) => PARA + riverX(z) + riverW(z) / 2;
export const CATH_Z = -100, OPERA_Z = -62, BANK_Z = -28;
/** front-centre (ground) of each hero building, and the side it faces */
export const CATH_F: V3 = [edgeR(CATH_Z) + 10, 0, CATH_Z], OPERA_F: V3 = [edgeL(OPERA_Z) - 8.5, 0, OPERA_Z], BANK_F: V3 = [edgeR(BANK_Z) + 14.5, 0, BANK_Z];

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const col = (key: string, c: string) => lam("py_" + key, () => ({ color: c }));
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const box = (w: number, h: number, d: number, m: THREE.Material) => mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 16) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
const glow = (c: string) => new THREE.MeshBasicMaterial({ color: c });
const pic = (t: THREE.Texture) => new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide });
const picL = (key: string, t: () => THREE.Texture) => lam("py_" + key, () => ({ map: t() }));
const plane = (w: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const SERIF = 'Georgia, "DejaVu Serif", "Liberation Serif", serif';
/** geometry helper: transformed copy */
const G = (geo: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) =>
  geo.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)));

// ---------- painted textures ----------
const parchment = (g: CanvasRenderingContext2D, w: number, h: number, r: () => number) => {
  const p = g.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, w * 0.7); p.addColorStop(0, "#f3e3bd"); p.addColorStop(1, "#d9bf8a");
  g.fillStyle = p; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,80,30,${0.03 + r() * 0.05})`; g.beginPath(); g.arc(r() * w, r() * h, 4 + r() * 30, 0, 7); g.fill(); }
};
/** the Poyais map: sea, coast, mountains, a river, the "capital" star, compass, cartouche */
const mapTex = () => ctex("py_map", 2048, 1170, (g, r) => {
  const W = 2048, H = 1170; parchment(g, W, H, r);
  // land mass (right / lower part), sea top-left
  const coast: [number, number][] = [];
  for (let i = 0; i <= 40; i++) { const u = i / 40; coast.push([150 + u * 1850, 170 + 260 * Math.sin(u * 3.1) * (1 - u) + 60 * Math.sin(u * 19) + 30 * r()]); }
  g.fillStyle = "#cfdcb2"; g.beginPath(); g.moveTo(150, H); coast.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(W, H); g.closePath(); g.fill();
  g.strokeStyle = "#5a3b22"; g.lineWidth = 6; g.beginPath(); coast.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
  g.strokeStyle = "rgba(60,110,140,.35)"; g.lineWidth = 3; for (let k = 1; k < 5; k++) { g.beginPath(); coast.forEach(([x, y], i) => (i ? g.lineTo(x, y - k * 22) : g.moveTo(x, y - k * 22))); g.stroke(); }
  // forest dots + mountains
  for (let i = 0; i < 160; i++) { const x = 250 + r() * 1750, y = 520 + r() * 600; g.fillStyle = "rgba(70,110,60,.45)"; g.beginPath(); g.arc(x, y, 9 + r() * 8, 0, 7); g.fill(); }
  for (let i = 0; i < 12; i++) { const x = 300 + i * 150 + r() * 40, y = 1000 + r() * 60; g.fillStyle = "#b89a6a"; g.strokeStyle = "#5a3b22"; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 50, y); g.lineTo(x, y - 80); g.lineTo(x + 50, y); g.closePath(); g.fill(); g.stroke(); }
  // river from the mountains to the sea, past the capital
  g.strokeStyle = "#4f8fb8"; g.lineWidth = 12; g.beginPath(); g.moveTo(900, 1000); g.bezierCurveTo(1000, 800, 1300, 700, 1230, 520); g.bezierCurveTo(1180, 400, 1100, 330, 1080, 240); g.stroke();
  // sea label + waves
  g.fillStyle = "#3c6f8f"; g.font = `italic 700 54px ${SERIF}`; g.textAlign = "left"; g.fillText("Bay of Honduras", 260, 150);
  for (let i = 0; i < 14; i++) { const x = 200 + r() * 1100, y = 60 + r() * 200; g.strokeStyle = "rgba(60,110,140,.5)"; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14, 3.4, 6.0); g.stroke(); g.beginPath(); g.arc(x + 26, y, 14, 3.4, 6.0); g.stroke(); }
  // the capital "ST. JOSEPH" (u .6, v .42)
  const cx = 0.6 * W, cy = 0.42 * H;
  g.fillStyle = "#c0262f"; g.beginPath(); for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2 - Math.PI / 2, rr = k % 2 ? 14 : 34; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill();
  g.fillStyle = "#3a2414"; g.font = `700 44px ${SERIF}`; g.textAlign = "center"; g.fillText("St. Joseph", cx, cy + 86);
  // big title
  g.fillStyle = "#5a2a16"; g.font = `900 190px ${SERIF}`; g.fillText("POYAIS", 0.42 * W, 0.8 * H);
  // compass rose
  const kx = 1830, ky = 980; g.strokeStyle = "#5a3b22"; g.lineWidth = 4; g.beginPath(); g.arc(kx, ky, 90, 0, 7); g.stroke();
  g.fillStyle = "#5a3b22"; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; g.beginPath(); g.moveTo(kx + Math.cos(a) * 110, ky + Math.sin(a) * 110); g.lineTo(kx + Math.cos(a + 0.5) * 22, ky + Math.sin(a + 0.5) * 22); g.lineTo(kx + Math.cos(a - 0.5) * 22, ky + Math.sin(a - 0.5) * 22); g.closePath(); g.fill(); }
  g.font = `900 46px ${SERIF}`; g.fillText("N", kx, ky - 125);
  // ornate border
  g.strokeStyle = "#5a3b22"; g.lineWidth = 14; g.strokeRect(20, 20, W - 40, H - 40); g.lineWidth = 4; g.strokeRect(44, 44, W - 88, H - 88);
});
const guideTex = () => ctex("py_guide", 512, 680, (g) => {
  g.fillStyle = "#5a2a16"; g.fillRect(0, 0, 512, 680); g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(24, 24, 464, 632);
  g.fillStyle = "#e8c45a"; g.textAlign = "center"; g.font = `900 64px ${SERIF}`; g.fillText("POYAIS", 256, 230);
  g.font = `700 34px ${SERIF}`; g.fillText("A GUIDE FOR", 256, 330); g.fillText("SETTLERS", 256, 375); g.font = `italic 700 30px ${SERIF}`; g.fillText("London, 1822", 256, 560);
});
const guidePages = () => ctex("py_guidePages", 1400, 920, (g, r) => {
  parchment(g, 1400, 920, r); g.fillStyle = "rgba(60,40,20,.25)"; g.fillRect(694, 0, 12, 920);
  g.fillStyle = "#5a2a16"; g.textAlign = "center"; g.font = `900 72px ${SERIF}`; g.fillText("POYAIS", 350, 150); g.font = `italic 700 40px ${SERIF}`; g.fillText("A Guide for Settlers", 350, 215);
  g.fillStyle = "#3a2414"; g.font = `700 34px ${SERIF}`; ["The capital, St. Joseph,", "has a cathedral, an opera", "house and a fine bank.", "The rivers carry gold.", "The soil gives three", "harvests a year."].forEach((l, i) => g.fillText(l, 350, 320 + i * 62));
  // right page: a colour engraving of the promised city
  const X0 = 760, Y0 = 70, W = 580, H = 780; const sky = g.createLinearGradient(0, Y0, 0, Y0 + H * 0.5); sky.addColorStop(0, "#7fb8e8"); sky.addColorStop(1, "#d8ecf8"); g.fillStyle = sky; g.fillRect(X0, Y0, W, H);
  g.fillStyle = "#7fbf5a"; g.fillRect(X0, Y0 + H * 0.55, W, H * 0.45);
  g.fillStyle = "#3f9ad0"; g.beginPath(); g.moveTo(X0 + W * 0.42, Y0 + H * 0.55); g.lineTo(X0 + W * 0.58, Y0 + H * 0.55); g.lineTo(X0 + W * 0.8, Y0 + H); g.lineTo(X0 + W * 0.2, Y0 + H); g.fill();
  for (let i = 0; i < 26; i++) { g.fillStyle = "#ffd23a"; g.beginPath(); g.arc(X0 + W * (0.3 + r() * 0.4), Y0 + H * (0.62 + r() * 0.35), 5 + r() * 6, 0, 7); g.fill(); }
  g.fillStyle = "#f1ead8"; g.fillRect(X0 + 40, Y0 + 230, 120, 220); g.fillStyle = "#5a6478"; g.beginPath(); g.moveTo(X0 + 40, Y0 + 230); g.lineTo(X0 + 100, Y0 + 120); g.lineTo(X0 + 160, Y0 + 230); g.fill();
  g.fillStyle = "#f4e2c0"; g.fillRect(X0 + 220, Y0 + 300, 160, 150); g.fillStyle = "#3fae96"; g.beginPath(); g.arc(X0 + 300, Y0 + 300, 70, Math.PI, 0); g.fill(); g.fillStyle = "#e8b83a"; g.fillRect(X0 + 294, Y0 + 205, 12, 30);
  g.fillStyle = "#ece2cc"; g.fillRect(X0 + 420, Y0 + 320, 140, 130); g.beginPath(); g.moveTo(X0 + 410, Y0 + 320); g.lineTo(X0 + 490, Y0 + 270); g.lineTo(X0 + 570, Y0 + 320); g.fill(); g.fillStyle = "#e8b83a"; g.beginPath(); g.arc(X0 + 490, Y0 + 300, 14, 0, 7); g.fill();
  g.strokeStyle = "#5a2a16"; g.lineWidth = 10; g.strokeRect(X0, Y0, W, H);
});
const booksTex = () => ctex("py_books", 1024, 256, (g, r) => {
  g.fillStyle = "#2a1810"; g.fillRect(0, 0, 1024, 256);
  for (let x = 4; x < 1020;) { const w = 18 + r() * 26, h = 170 + r() * 70; g.fillStyle = ["#6a2a26", "#2f4a3a", "#3a3f6a", "#7a5a2a", "#4a2a3a"][Math.floor(r() * 5)]; g.fillRect(x, 256 - h, w, h); g.fillStyle = "rgba(232,196,90,.7)"; g.fillRect(x + 3, 256 - h + 20, w - 6, 5); g.fillRect(x + 3, 256 - 30, w - 6, 4); x += w + 2; }
});
const londonRain = () => ctex("py_london", 1024, 1024, (g, r) => {
  const s = g.createLinearGradient(0, 0, 0, 1024); s.addColorStop(0, "#5a6780"); s.addColorStop(1, "#9aa6b8"); g.fillStyle = s; g.fillRect(0, 0, 1024, 1024);
  g.fillStyle = "#3f4658"; for (let x = 0; x < 1024;) { const w = 80 + r() * 120, h = 200 + r() * 260; g.fillRect(x, 1024 - h, w, h); for (let k = 0; k < 3; k++) g.fillRect(x + 10 + k * 22, 1024 - h - 30, 10, 30); x += w; }
  g.fillStyle = "#3a4152"; g.beginPath(); g.arc(560, 640, 120, Math.PI, 0); g.fill(); g.fillRect(440, 640, 240, 400); g.fillRect(548, 470, 24, 60);   // a domed church
  for (let i = 0; i < 26; i++) { g.fillStyle = "#ffd98a"; g.fillRect(r() * 1024, 700 + r() * 300, 10, 14); }
  g.strokeStyle = "rgba(220,230,245,.35)"; g.lineWidth = 2; for (let i = 0; i < 220; i++) { const x = r() * 1024, y = r() * 1024; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 8, y + 34); g.stroke(); }
});
/** bond certificate (made-up design) */
const bondTex = () => ctex("py_bond", 1400, 1000, (g, r) => {
  parchment(g, 1400, 1000, r);
  g.strokeStyle = "#1f4a3a"; g.lineWidth = 26; g.strokeRect(30, 30, 1340, 940); g.lineWidth = 6; g.strokeRect(70, 70, 1260, 860);
  for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(31,74,58,.35)"; g.lineWidth = 3; g.beginPath(); g.arc(700, 520, 180 + i * 4, 0, 7); g.stroke(); }
  const fit = (txt: string, y: number, size: number, style: string, colr: string, maxW = 1080) => { g.font = `${style} ${size}px ${SERIF}`; const w = g.measureText(txt).width, k = Math.min(1, maxW / w); g.save(); g.translate(700, y); g.scale(k, 1); g.fillStyle = colr; g.fillText(txt, 0, 0); g.restore(); };
  g.textAlign = "center";
  fit("KINGDOM OF POYAIS", 200, 70, "900", "#1f4a3a"); fit("GOVERNMENT BOND", 370, 104, "900", "#7a1f1a", 1000);
  fit("£100", 640, 220, "900", "#1f4a3a", 900); fit("Six per cent · Interest guaranteed", 780, 48, "italic 700", "#1f4a3a", 960);
  g.fillStyle = "#c0262f"; g.beginPath(); g.arc(1170, 820, 70, 0, 7); g.fill(); g.fillStyle = "#f3e3bd"; g.font = `900 46px ${SERIF}`; g.fillText("P", 1170, 836);
});
/** Poyais bank note (made-up) */
export const noteDraw = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, v = 0) => {
  const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, v % 2 ? "#d6e6ef" : "#e2eef2"); gr.addColorStop(1, "#9cc2d2");
  g.fillStyle = gr; g.strokeStyle = "#1f4a6a"; g.lineWidth = Math.max(3, h * 0.05); g.beginPath(); g.roundRect(x, y, w, h, h * 0.08); g.fill(); g.stroke();
  g.strokeStyle = "rgba(31,74,106,.7)"; g.lineWidth = Math.max(2, h * 0.025); g.strokeRect(x + w * 0.05, y + h * 0.1, w * 0.9, h * 0.8);
  g.fillStyle = "#1f4a6a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 ${Math.round(h * 0.17)}px ${SERIF}`; g.fillText("BANK OF POYAIS", x + w * 0.5, y + h * 0.3);
  g.font = `900 ${Math.round(h * 0.34)}px ${SERIF}`; g.fillText("1", x + w * 0.15, y + h * 0.62); g.fillText("1", x + w * 0.85, y + h * 0.62);
  g.font = `700 ${Math.round(h * 0.15)}px ${SERIF}`; g.fillText("ONE DOLLAR", x + w * 0.5, y + h * 0.7);
};
const notesTex = () => ctex("py_notes", 512, 256, (g) => { for (let k = 0; k < 5; k++) { g.save(); g.translate(256, 128); g.rotate(-0.3 + k * 0.15); noteDraw(g, -200, -70, 400, 150, k); g.restore(); } });
const posterTex = () => ctex("py_poster", 600, 860, (g, r) => {
  parchment(g, 600, 860, r); g.strokeStyle = "#5a2a16"; g.lineWidth = 12; g.strokeRect(14, 14, 572, 832);
  g.fillStyle = "#5a2a16"; g.textAlign = "center"; g.font = `900 52px ${SERIF}`; g.fillText("SETTLERS", 300, 120); g.fillText("WANTED!", 300, 180);
  g.fillStyle = "#2f6a3a"; g.font = `900 64px ${SERIF}`; g.fillText("POYAIS", 300, 290);
  g.fillStyle = "#3a2414"; g.font = `700 34px ${SERIF}`; ["Rich soil", "Rivers of gold", "A capital city", "with an opera house"].forEach((l, i) => g.fillText(l, 300, 380 + i * 52));
  g.fillStyle = "#c0262f"; g.font = `900 46px ${SERIF}`; g.fillText("LAND: 4 SHILLINGS", 300, 680); g.fillText("AN ACRE", 300, 735);
});
const jungleBack = () => ctex("py_jback", 2048, 512, (g, r) => {
  g.fillStyle = "#2f5a32"; g.fillRect(0, 0, 2048, 512);
  for (let i = 0; i < 700; i++) { g.fillStyle = ["#24502a", "#3a6e38", "#2c6034", "#4a7e3a", "#1f4425"][Math.floor(r() * 5)]; g.beginPath(); g.ellipse(r() * 2048, 60 + r() * 452, 30 + r() * 60, 18 + r() * 40, r() * 3, 0, 7); g.fill(); }
  g.fillStyle = "#3a2a1a"; for (let i = 0; i < 26; i++) { const x = r() * 2048; g.fillRect(x, 300 + r() * 80, 10 + r() * 10, 220); }
});
const sand = () => ctex("py_sand", 512, 512, (g, r) => { g.fillStyle = "#d8c08a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = r() < 0.5 ? "rgba(150,110,60,.18)" : "rgba(255,240,200,.25)"; g.fillRect(r() * 512, r() * 512, 3, 3); } });
const mud = () => ctex("py_mud", 512, 512, (g, r) => { g.fillStyle = "#5a4a2e"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,60,30,.35)" : "rgba(120,100,60,.3)"; g.beginPath(); g.arc(r() * 512, r() * 512, 3 + r() * 12, 0, 7); g.fill(); } });
const grassT = () => ctex("py_grass", 512, 512, (g, r) => { g.fillStyle = "#7fbf5a"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? "rgba(60,120,50,.3)" : "rgba(200,240,140,.3)"; g.fillRect(r() * 512, r() * 512, 2, 6); } });
const woodSign = (key: string, lines: string[], sizes?: number[]) => signTex("py_" + key, lines, { bg: "#a9794a", fg: "#2a1a10", border: "#4a2c1a", w: 900, h: 320, sizes: sizes ?? [130], shadow: false, font: SERIF, radius: 12 });

export class Sets {
  root = new THREE.Group();
  /** the miniature dream city on the map (scale.y animated: rises / sinks) */
  mini = new THREE.Group();
  miniJungle = new THREE.Group();
  /** the press platen (moves up / down) and the growing stack of printed notes */
  platen = new THREE.Group();
  noteStack = new THREE.Group();
  shipAway = new THREE.Group();
  /** the abandoned trunk + fallen POYAIS sign on the beach (only after the colony failed) */
  wreck = new THREE.Group();
  /** modern phone screen (fake investment app) */
  appTex = new DynTex(540, 1080);
  phoneMap = new THREE.Group();
  goldGlints: THREE.Mesh[] = [];
  ship = new THREE.Group();
  shipSea = new THREE.Group();

  constructor() { this.mapRoom(); this.ballroom(); this.paradise(); this.bondOffice(); this.harbour(); this.jungle(); this.court(); this.venezuela(); }

  /** open-front room: floor, back + side walls, a no-shadow ceiling */
  private room(x0: number, w: number, h: number, d: number, floor: THREE.Material, wall: THREE.Material, ceil = "#2a1c16") {
    const g = new THREE.Group(), b = new Batch(); this.root.add(g);
    b.add(boxGeo(V(x0 - w / 2 - 0.3, -0.3, -d), V(x0 + w / 2 + 0.3, 0, 5), 2), floor);
    b.add(boxGeo(V(x0 - w / 2, 0, -d - 0.3), V(x0 + w / 2, h, -d), 2), wall);
    for (const s of [-1, 1]) b.add(boxGeo(V(x0 + s * w / 2 - (s > 0 ? 0 : 0.3), 0, -d), V(x0 + s * w / 2 + (s > 0 ? 0.3 : 0), h, 5), 2), wall);
    b.build(g);
    const c = box(w + 0.6, 0.2, d + 5, col("ceil" + ceil, ceil)); c.castShadow = false; at(c, x0, h + 0.1, (5 - d) / 2); g.add(c);
    return g;
  }

  // ---------- reusable buildings (1 unit = 1 m at scale 1) ----------
  private cathedral(s: number) {
    const g = new THREE.Group(), wall = col("cathW", "#f1ead8"), roofM = col("cathR", "#8a4a3a"), gold = col("gold", "#e8c45a"), dark = col("dark", "#2a1c24");
    g.add(at(box(6, 7, 8, wall), 0, 3.5, 0));
    const gable = new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 3)]);
    const gm = mesh(new THREE.ExtrudeGeometry(gable, { depth: 8.2, bevelEnabled: false }), roofM); gm.position.set(0, 7, -4.1); g.add(gm);
    for (const sx of [-2.6, 2.6]) {
      g.add(at(box(2, 12, 2, wall), sx, 6, 4.2));
      const sp = mesh(new THREE.ConeGeometry(1.5, 4, 4), col("spire", "#5a6a8a")); sp.position.set(sx, 14, 4.2); sp.rotation.y = Math.PI / 4; g.add(sp);
      g.add(at(cyl(0.12, 0.12, 1.2, gold, 6), sx, 16.4, 4.2));
      for (let k = 0; k < 3; k++) g.add(at(box(0.6, 1.4, 0.1, dark), sx, 4 + k * 3, 5.22));
    }
    g.add(at(cyl(1.3, 1.3, 0.12, gold, 24), 0, 8.4, 4.05).rotateX(Math.PI / 2) as THREE.Object3D);
    g.add(at(box(1.8, 3.2, 0.2, dark), 0, 1.6, 4.05));
    g.scale.setScalar(s); return g;
  }
  private opera(s: number) {
    const g = new THREE.Group(), wall = col("opW", "#f4e2c0"), gold = col("gold", "#e8c45a");
    g.add(at(cyl(3.6, 3.6, 5.5, wall, 32), 0, 2.75, 0));
    const dome = mesh(new THREE.SphereGeometry(3.6, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), col("dome", "#3fa28a")); dome.position.set(0, 5.5, 0); g.add(dome);
    g.add(at(cyl(0.3, 0.5, 1.4, gold, 12), 0, 9.7, 0));
    g.add(at(box(6, 0.5, 2.6, wall), 0, 5.6, 3.6));
    for (let k = 0; k < 4; k++) g.add(at(cyl(0.32, 0.36, 5.3, col("colW", "#fbf4e4"), 14), -2.25 + k * 1.5, 2.65, 4.6));
    const ped = new THREE.Shape([new THREE.Vector2(-3.2, 0), new THREE.Vector2(3.2, 0), new THREE.Vector2(0, 1.6)]);
    const pm = mesh(new THREE.ExtrudeGeometry(ped, { depth: 2.4, bevelEnabled: false }), wall); pm.position.set(0, 5.85, 2.5); g.add(pm);
    g.scale.setScalar(s); return g;
  }
  private bankB(s: number, sign: boolean) {
    const g = new THREE.Group(), wall = col("bkW", "#ece4d2");
    g.add(at(box(9, 6.5, 6, wall), 0, 3.25, 0));
    g.add(at(box(10, 0.6, 1.6, wall), 0, 0.3, 3.8)); g.add(at(box(10, 0.7, 2.6, wall), 0, 6.85, 3.3));
    for (let k = 0; k < 6; k++) g.add(at(cyl(0.34, 0.38, 5.9, col("colW", "#fbf4e4"), 14), -3.75 + k * 1.5, 3.55, 4.2));
    const ped = new THREE.Shape([new THREE.Vector2(-5, 0), new THREE.Vector2(5, 0), new THREE.Vector2(0, 2)]);
    const pm = mesh(new THREE.ExtrudeGeometry(ped, { depth: 2.4, bevelEnabled: false }), wall); pm.position.set(0, 7.2, 2.1); g.add(pm);
    if (sign) { const sg = plane(6.4, 0.9, pic(signTex("py_bankSign", ["BANK OF POYAIS"], { bg: "#1f4a3a", fg: "#e8c45a", w: 1300, h: 180, sizes: [110], shadow: false, font: SERIF }))); sg.position.set(0, 6.85, 4.62); g.add(sg); }
    g.add(at(box(1.6, 3, 0.2, col("dark", "#2a1c24")), 0, 1.5, 3.05));
    g.scale.setScalar(s); return g;
  }
  private palm(b: Batch, x: number, z: number, h: number, seed: number) {
    const trunk = col("palmT", "#8a6a44"), leaf = col("palmL", "#3f9a4a"), lean = (hh(seed, 1) - 0.5) * 0.5;
    for (let k = 0; k < 6; k++) { const u = k / 6, r = 0.22 - u * 0.08; b.add(G(new THREE.CylinderGeometry(r * 0.9, r, h / 6, 8), x + lean * u * u * h * 0.5, (u + 1 / 12) * h, z), trunk); }
    const tx = x + lean * h * 0.5, ty = h;
    for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2 + hh(seed, 2); b.add(G(new THREE.SphereGeometry(1, 10, 6), tx + Math.cos(a) * 1.1, ty - 0.25, z + Math.sin(a) * 1.1, 0, -a, -0.35, 1.5, 0.12, 0.38), leaf); }
    b.add(G(new THREE.SphereGeometry(0.35, 10, 8), tx, ty, z), col("palmC", "#6a8a3a"));
  }
  private jTree(b: Batch, x: number, z: number, h: number, seed: number) {
    const bark = col("bark", "#5a3f28"), leaves = [col("jl0", "#2f7a3a"), col("jl1", "#3f8f3f"), col("jl2", "#256a34")];
    b.add(G(new THREE.CylinderGeometry(0.22, 0.34, h, 9), x, h / 2, z), bark);
    for (let k = 0; k < 5; k++) { const a = hh(seed, k) * 6.28, rr = 0.6 + hh(seed, k + 9) * 0.9; b.add(G(new THREE.IcosahedronGeometry(1, 1), x + Math.cos(a) * rr * 0.8, h - 0.2 + hh(seed, k + 3) * 1.2, z + Math.sin(a) * rr * 0.6, 0, a, 0, 1.4 + hh(seed, k + 5), 0.9, 1.3), leaves[(seed + k) % 3]); }
  }
  private fern(b: Batch, x: number, z: number, s: number, seed: number) {
    const m = col("fern", "#3f9a4a");
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + hh(seed, 3); b.add(G(new THREE.SphereGeometry(1, 8, 6), x + Math.cos(a) * 0.45 * s, 0.25 * s, z + Math.sin(a) * 0.45 * s, 0, -a, 0.5, 0.7 * s, 0.08 * s, 0.22 * s), m); }
  }

  // ================= MAP ROOM =================
  private mapRoom() {
    const X = MAP, g = this.room(X, 9, 4.2, 7.5, lam("py_mapFloor", () => ({ map: woodFloor("py_mapFloorW", "#6a4a32") })), lam("py_panel", () => ({ map: woodPanel() })));
    const b = new Batch(), T = TABLE_Y, wood = col("tableW", "#5a3622"), dk = col("tableD", "#3a2214");
    // table + legs
    b.add(boxGeo(V(X - 1.7, T - 0.08, -3.15), V(X + 1.7, T, -1.05), 0), wood);
    for (const [lx, lz] of [[-1.55, -3.0], [1.55, -3.0], [-1.55, -1.2], [1.55, -1.2]]) b.add(boxGeo(V(X + lx - 0.07, 0, lz - 0.07), V(X + lx + 0.07, T - 0.08, lz + 0.07), 0), dk);
    // bookshelves (back wall), window with rainy London, candles, globe
    for (const sx of [-3.0, 3.0]) { b.add(boxGeo(V(X + sx - 1.1, 0, -7.45), V(X + sx + 1.1, 3.4, -7.0), 0), dk); }
    for (const sx of [-3.0, 3.0]) for (let k = 0; k < 4; k++) { const bk = plane(2.0, 0.62, picL("books", booksTex)); at(bk, X + sx, 0.5 + k * 0.78, -6.98); g.add(bk); }
    const win = plane(2.0, 2.4, pic(londonRain())); at(win, X, 2.2, -7.48); g.add(win);
    b.add(boxGeo(V(X - 1.15, 0.92, -7.5), V(X + 1.15, 1.0, -7.3), 0), dk); b.add(boxGeo(V(X - 1.15, 3.4, -7.5), V(X + 1.15, 3.5, -7.3), 0), dk);
    b.add(boxGeo(V(X - 0.04, 1.0, -7.47), V(X + 0.04, 3.4, -7.44), 0), dk); b.add(boxGeo(V(X - 1.0, 2.15, -7.47), V(X + 1.0, 2.23, -7.44), 0), dk);
    b.build(g);
    // map, guidebook, quill + inkpot, candles, globe
    const map = plane(2.8, 1.6, lam("py_mapM", () => ({ map: mapTex() }))); map.rotation.x = -Math.PI / 2; at(map, X, T + 0.004, -2.1); map.receiveShadow = true; g.add(map);
    // the guidebook lies OPEN: left page title + text, right page a colour picture of the "capital"
    const bookG = new THREE.Group();
    bookG.add(at(box(0.74, 0.03, 0.5, col("bookC", "#5a2a16")), 0, 0.015, 0));
    const pages = plane(0.7, 0.46, lam("py_guidePages", () => ({ map: guidePages() }))); pages.rotation.x = -Math.PI / 2; pages.position.set(0, 0.032, 0); bookG.add(pages);
    bookG.position.set(X - 1.0, T, -2.2); bookG.rotation.y = 0.12; g.add(bookG); void guideTex;
    g.add(at(cyl(0.05, 0.06, 0.08, col("ink", "#14101a"), 12), X + 1.2, T + 0.04, -1.5));
    const quill = mesh(new THREE.ConeGeometry(0.03, 0.42, 6), col("quill", "#f4f1ea")); quill.position.set(X + 1.24, T + 0.24, -1.5); quill.rotation.z = -0.4; g.add(quill);
    for (const [cx, cz] of [[-1.45, -2.9], [1.45, -2.95]]) { g.add(at(cyl(0.035, 0.035, 0.22, col("candle", "#f4ead0"), 10), X + cx, T + 0.11, cz)); g.add(at(mesh(new THREE.SphereGeometry(0.035, 8, 6), glow("#ffd27a"), false), X + cx, T + 0.26, cz)); }
    const globe = mesh(new THREE.SphereGeometry(0.32, 24, 16), lam("py_globe", () => ({ map: ctex("py_globeT", 512, 256, (gg, r) => { gg.fillStyle = "#6fa3b8"; gg.fillRect(0, 0, 512, 256); gg.fillStyle = "#d8c08a"; for (let i = 0; i < 9; i++) { gg.beginPath(); gg.ellipse(r() * 512, 40 + r() * 180, 30 + r() * 50, 20 + r() * 40, r(), 0, 7); gg.fill(); } }) })));
    at(globe, X + 2.6, 1.35, -4.6); g.add(globe); g.add(at(cyl(0.04, 0.12, 1.0, dk, 8), X + 2.6, 0.5, -4.6));
    // the miniature dream city on the map (rises out of it in the hook)
    const s = 0.016, m = this.mini;
    const mc = cathedralHD(); mc.scale.setScalar(s); m.add(at(mc, -0.3, 0, 0.02));
    const mo = operaHD(); mo.scale.setScalar(s); m.add(at(mo, 0.06, 0, -0.08));
    const mb = bankHD(); mb.scale.setScalar(s); m.add(at(mb, 0.42, 0, 0.06));
    const pb = new Batch(); [[-0.55, 0.16], [-0.12, 0.2], [0.24, 0.22], [0.66, 0.12], [-0.5, -0.2], [0.25, -0.25]].forEach(([px, pz], i) => this.palm(pb, px / s, pz / s, 9, i)); const pg = new THREE.Group(); pb.build(pg); pg.scale.setScalar(s); m.add(pg);
    at(m, ...CITY_ON_MAP); m.scale.set(1, 1, 1); g.add(m);
    m.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
    const js = 0.045, jb = new Batch(); for (let i = 0; i < 30; i++) this.jTree(jb, (hh(i, 41) - 0.5) * 1.35 / js, (hh(i, 42) - 0.5) * 0.6 / js, 5 + hh(i, 43) * 3, i + 300);
    for (let i = 0; i < 14; i++) this.fern(jb, (hh(i, 44) - 0.5) * 1.3 / js, (hh(i, 45) - 0.5) * 0.6 / js, 1.2, i + 330);
    const jg = this.miniJungle; jb.build(jg, false); jg.userData.s = js; jg.scale.set(js, 0.001, js); at(jg, ...CITY_ON_MAP); jg.visible = false; g.add(jg);
    // modern phone lying on the map (shots 24-25)
    const ph = this.phoneMap; ph.add(at(box(0.16, 0.012, 0.32, col("phone", "#14101a")), 0, 0, 0));
    const scr = plane(0.145, 0.295, pic(this.appTex.tex)); scr.rotation.x = -Math.PI / 2; at(scr, 0, 0.0065, 0); ph.add(scr);
    at(ph, ...PHONE_MAP); ph.rotation.y = 0.18; ph.visible = false; g.add(ph);
  }

  // ================= BALLROOM =================
  private ballroom() {
    const X = BALL, g = this.room(X, 16, 6, 10, lam("py_ballFloor", () => ({ map: woodFloor("py_ballFloorW", "#a8784e") })), lam("py_ballWall", () => ({ map: wallPaint("py_ballWallT", "#e9dcc0", "#b89a6a") })), "#efe6d2");
    const b = new Batch(), colM = col("colW", "#fbf4e4"), gold = col("gold", "#e8c45a");
    for (let k = 0; k < 6; k++) { const x = X - 6.5 + k * 2.6; b.add(G(new THREE.CylinderGeometry(0.32, 0.36, 5.6, 16), x, 2.8, -9.4), colM); b.add(boxGeo(V(x - 0.45, 5.6, -9.85), V(x + 0.45, 5.85, -8.95), 0), gold); }
    for (let k = 0; k < 3; k++) { const w = plane(1.8, 3.6, pic(londonRain())); at(w, X - 5.2 + k * 5.2, 2.7, -9.95); g.add(w); b.add(boxGeo(V(X - 6.15 + k * 5.2, 0.85, -9.99), V(X - 4.25 + k * 5.2, 0.95, -9.85), 0), gold); }
    b.add(boxGeo(V(X - 8, 0.01, -8), V(X + 8, 0.02, 1), 0), lam("py_ballRug", () => ({ map: carpet("py_ballRugT", "#8a2a35") })));
    b.build(g);
    for (const cx of [-4, 0, 4]) { // chandeliers
      g.add(at(cyl(0.02, 0.02, 1.2, gold, 6), X + cx, 5.4, -3.5));
      g.add(at(cyl(0.7, 0.4, 0.25, gold, 16), X + cx, 4.75, -3.5));
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.add(at(mesh(new THREE.SphereGeometry(0.06, 8, 6), glow("#fff0c0"), false), X + cx + Math.cos(a) * 0.65, 4.95, -3.5 + Math.sin(a) * 0.65)); }
    }
  }

  // ================= PARADISE (the dream): river city =================
  waterMat!: THREE.MeshBasicMaterial;
  gold: THREE.Mesh[] = [];
  private paradise() {
    const X = PARA, g = new THREE.Group(), b = new Batch(); this.root.add(g);
    const eL = (z: number) => edgeL(z), eR = (z: number) => edgeR(z), CITY0 = -190, CITY1 = 70;
    const grass = lam("py_grassM2", () => { const t = grassT().clone(); t.repeat.set(30, 1); t.needsUpdate = true; return { map: t }; });
    g.add(mesh(strip(R_Z0, R_Z1, 2, () => X - 150, eL, 0, 8), grass)); g.add(mesh(strip(R_Z0, R_Z1, 2, eR, () => X + 150, 0, 8), grass));
    const pave = lam("py_pave", () => ({ map: ctex("py_paveT", 256, 256, (gg, r) => { gg.fillStyle = "#d9cdb4"; gg.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) { gg.fillStyle = r() < 0.5 ? "#e2d7c0" : "#cfc2a6"; gg.fillRect(x + 2, y + 2, 60, 28); } }) }));
    g.add(mesh(strip(CITY0, CITY1, 2, (z) => eL(z) - 7, eL, 0.03, 4), pave)); g.add(mesh(strip(CITY0, CITY1, 2, eR, (z) => eR(z) + 7, 0.03, 4), pave));
    const quay = lam("py_quay", () => ({ map: ctex("py_quayT", 256, 128, (gg, r) => { gg.fillStyle = "#b8aa90"; gg.fillRect(0, 0, 256, 128); for (let y = 0; y < 128; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 256; x += 64) { gg.fillStyle = r() < 0.5 ? "#c4b69c" : "#a99a80"; gg.fillRect(x + 2, y + 2, 60, 28); } }) }));
    for (const e of [eL, eR]) g.add(mesh(strip(R_Z0, R_Z1, 2, e, e, (_z, side) => (side ? BED_Y : 0.04), 3), quay));
    // parapets along the city quays
    for (const [e, o] of [[eL, -0.45], [eR, 0.45]] as [(z: number) => number, number][]) {
      g.add(mesh(strip(CITY0, CITY1, 2, (z) => e(z) + o, (z) => e(z) + o, (_z, side) => (side ? 0.03 : 0.75), 3), quay));
      g.add(mesh(strip(CITY0, CITY1, 2, (z) => e(z), (z) => e(z) + o, 0.75, 3), col("parTop", "#e6dcc6")));
    }
    const bed = lam("py_bed", () => ({ map: ctex("py_bedT", 256, 256, (gg, r) => { gg.fillStyle = "#c9a96a"; gg.fillRect(0, 0, 256, 256); for (let k = 0; k < 500; k++) { gg.fillStyle = r() < 0.15 ? "rgba(255,210,60,.8)" : "rgba(110,90,50,.25)"; gg.beginPath(); gg.arc(r() * 256, r() * 256, 1 + r() * 4, 0, 7); gg.fill(); } }) }));
    g.add(mesh(strip(R_Z0, R_Z1, 2, eL, eR, BED_Y, 6), bed));
    this.waterMat = new THREE.MeshBasicMaterial({ map: waterTex(), transparent: true, opacity: 0.84, depthWrite: false });
    const water = new THREE.Mesh(strip(R_Z0, R_Z1, 1.5, eL, eR, WATER_Y, 10), this.waterMat); water.renderOrder = 1; g.add(water);
    // drifting gold (positions set per frame)
    for (let i = 0; i < GOLD_N; i++) { const n = mesh(new THREE.IcosahedronGeometry(0.09 + hh(i, 3) * 0.13, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(i % 3 ? "#ffb400" : "#ffd84a").multiplyScalar(1.2) }), false); n.scale.y = 0.55; n.renderOrder = 2; g.add(n); this.gold.push(n); this.goldGlints.push(n); }
    // hero buildings facing the river
    const cath = cathedralHD(); cath.position.set(...CATH_F); cath.rotation.y = -Math.PI / 2; g.add(cath);
    const op = operaHD(); op.position.set(OPERA_F[0] - 10.6, 0, OPERA_Z); op.rotation.y = Math.PI / 2; g.add(op);
    const bk = bankHD(); bk.position.set(BANK_F[0] + 9.2, 0, BANK_Z); bk.rotation.y = -Math.PI / 2; g.add(bk);
    const st = statue(); st.position.set(edgeR(BANK_Z + 14) + 9, 0, BANK_Z + 14); g.add(st);
    const fo = fountain(); fo.position.set(edgeL(OPERA_Z + 16) - 11, 0, OPERA_Z + 16); g.add(fo);
    // bridges
    for (const z of [-82, -45, -150]) g.add(bridge(z).translateX(X));
    // town houses on both quays (two rows), skipping the hero plots
    const busy = (z: number, side: number) => (side > 0 ? Math.abs(z - CATH_Z) < 15 || Math.abs(z - BANK_Z) < 12 || Math.abs(z - BANK_Z - 14) < 4 : Math.abs(z - OPERA_Z) < 15 || Math.abs(z - OPERA_Z - 16) < 6);
    let hi = 0;
    for (const side of [-1, 1]) for (let row = 0; row < 2; row++) for (let z = CITY0; z < CITY1; ) {
      const w = 7 + hh(hi, 1) * 3, hgt = 11 + hh(hi, 2) * 6 + row * 4, d = 9;
      if (!busy(z + w / 2, side) || row === 1) {
        const hs = house(hi, w, hgt, d), e = side < 0 ? eL(z + w / 2) - 7.4 - row * 22 : eR(z + w / 2) + 7.4 + row * 22;
        if (!(row === 1 && busy(z + w / 2, side) && false)) { hs.position.set(e + side * d / 2, 0, z + w / 2); hs.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(hs); }
      }
      z += w + 0.4; hi++;
    }
    // promenade palms + round trees
    for (let k = 0; k < 26; k++) { const z = CITY0 + 6 + k * 9.7, side = k % 2 ? 1 : -1; if (busy(z, side)) continue; this.palm(b, side < 0 ? eL(z) - 5.5 : eR(z) + 5.5, z, 6 + hh(k, 3) * 2, k + 200); }
    for (let k = 0; k < 40; k++) { const z = CITY1 + 4 + hh(k, 5) * 60, side = k % 2 ? 1 : -1; roundTree(b, side < 0 ? eL(z) - 4 - hh(k, 6) * 30 : eR(z) + 4 + hh(k, 6) * 30, z, 1 + hh(k, 7) * 0.5, k); }
    for (let k = 0; k < 50; k++) { const z = CITY0 - 10 - hh(k, 8) * 120, side = k % 2 ? 1 : -1; roundTree(b, side < 0 ? eL(z) - 3 - hh(k, 9) * 50 : eR(z) + 3 + hh(k, 9) * 50, z, 1.2 + hh(k, 10) * 0.6, k + 60); }
    // the royal palace on a green hill, mountains with a waterfall far upstream
    const hx = PARA + riverX(-240) + 60, hz = -240;
    const hill = mesh(new THREE.SphereGeometry(1, 32, 16), col("hill2", "#7fbf5a")); hill.scale.set(70, 22, 50); hill.position.set(hx, -6, hz); g.add(hill);
    const pal = palaceHD(); pal.position.set(hx, 14.5, hz + 8); pal.rotation.y = -0.35; g.add(pal);
    for (let i = 0; i < 12; i++) { const x = X + (i - 6) * 45 + hh(i, 12) * 20; b.add(G(new THREE.ConeGeometry(30 + hh(i, 13) * 20, 60 + hh(i, 14) * 40, 7), x, 25, -400 - hh(i, 15) * 40), col("mount", i % 2 ? "#7a9ab0" : "#8aa8bc")); }
    const fall = plane(10, 60, new THREE.MeshBasicMaterial({ color: "#e8f6ff" })); fall.position.set(X + riverX(-395), 30, -394); g.add(fall);
    // rowboats moored on the river
    for (const z of [-12, -70, -120]) { const bx = PARA + riverX(z) + riverW(z) * 0.32; const bo = box(1.4, 0.5, 3.6, col("boat", "#8a4a2a")); bo.position.set(bx, WATER_Y + 0.1, z); bo.rotation.y = 0.1; g.add(bo); }
    b.build(g);
  }

  // ================= LOAN OFFICE (bonds, printing press, shoemaker) =================
  private bondOffice() {
    const X = BOND, g = this.room(X, 12, 4.6, 8, lam("py_bondFloor", () => ({ map: woodFloor("py_bondFloorW", "#7a5234") })), lam("py_bondWall", () => ({ map: wallPaint("py_bondWallT", "#d9e2cf", "#5a7a5a", true) })));
    const b = new Batch(), wood = col("ctr", "#6a3f26"), top = col("ctrTop", "#4a2c1a");
    b.add(boxGeo(V(X - 3.4, 0, -4.4), V(X + 1.6, 1.05, -3.7), 0), wood); b.add(boxGeo(V(X - 3.5, 1.05, -4.5), V(X + 1.7, 1.12, -3.6), 0), top);
    // printing press (right)
    const iron = col("iron", "#3a3d47"), brass = col("brass", "#c9a24a");
    b.add(boxGeo(V(X + 2.9, 0, -4.2), V(X + 4.6, 1.0, -2.8), 0), iron);
    b.add(boxGeo(V(X + 2.95, 1.0, -4.15), V(X + 3.15, 2.4, -2.85), 0), iron); b.add(boxGeo(V(X + 4.35, 1.0, -4.15), V(X + 4.55, 2.4, -2.85), 0), iron);
    b.add(boxGeo(V(X + 2.9, 2.4, -4.2), V(X + 4.6, 2.65, -2.8), 0), iron);
    b.add(G(new THREE.CylinderGeometry(0.28, 0.28, 1.3, 20), X + 3.75, 1.45, -3.5, 0, 0, Math.PI / 2), brass);
    b.add(G(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), X + 3.75, 2.0, -2.6, Math.PI / 2, 0, 0), brass);
    b.add(G(new THREE.TorusGeometry(0.26, 0.035, 8, 24), X + 3.75, 2.0, -1.97), iron);
    for (let k = 0; k < 4; k++) b.add(G(new THREE.BoxGeometry(0.5, 0.03, 0.03), X + 3.75, 2.0, -1.97, 0, 0, (k * Math.PI) / 4), iron);
    b.build(g);
    const ns = plane(1.5, 0.75, pic(notesTex())); ns.rotation.x = -Math.PI / 2; at(ns, X + 3.75, 1.012, -3.5); g.add(ns);
    // platen that stamps down onto the sheet, and the growing stack of fresh notes on a tray in front
    this.platen.add(at(box(1.2, 0.18, 1.0, col("platen", "#2a2c34")), 0, 0, 0)); this.platen.add(at(cyl(0.06, 0.06, 0.6, brass, 8), 0, 0.38, 0));
    at(this.platen, X + 3.75, 1.5, -3.5); g.add(this.platen);
    g.add(at(box(1.0, 0.06, 0.6, col("tray", "#6a4a2a")), X + 3.75, 0.95, -2.35));
    for (let k = 0; k < 14; k++) { const n = plane(0.5, 0.22, pic(ctex("py_noteTop" + (k % 2), 420, 180, (gg) => noteDraw(gg, 6, 6, 408, 168, k)))); n.rotation.set(-Math.PI / 2, 0, (k % 3 - 1) * 0.08); n.position.set((k % 2) * 0.22 - 0.11, 0.035 + k * 0.012, 0); this.noteStack.add(n); }
    at(this.noteStack, X + 3.75, 0.95, -2.35); g.add(this.noteStack);
    const pressSign = plane(1.6, 0.36, pic(signTex("py_press", ["BANK OF POYAIS"], { bg: "#1f4a6a", fg: "#f4f1ea", w: 900, h: 200, sizes: [100], shadow: false, font: SERIF }))); at(pressSign, X + 3.75, 2.53, -2.79); g.add(pressSign);
    const sg = plane(4.6, 0.8, pic(signTex("py_loan", ["POYAIS LOAN OFFICE"], { bg: "#1f4a3a", fg: "#e8c45a", w: 1400, h: 240, sizes: [130], shadow: false, font: SERIF }))); at(sg, X - 1.0, 3.55, -7.95); g.add(sg);
    for (const px of [-4.6, 2.6]) { const p = plane(1.2, 1.7, lam("py_posterM", () => ({ map: posterTex() }))); at(p, X + px, 2.2, -7.95); g.add(p); }
    // bond certificate on the counter (close-up), stack of bonds, inkpot
    const bond = plane(0.7, 0.5, lam("py_bondM", () => ({ map: bondTex() }))); bond.rotation.x = -Math.PI / 2; at(bond, X - 1.2, 1.124, -4.0); g.add(bond);
    for (let k = 0; k < 6; k++) { const s2 = plane(0.6, 0.43, lam("py_bondM", () => ({ map: bondTex() }))); s2.rotation.set(-Math.PI / 2, 0, 0.1 * (k % 3)); at(s2, X - 2.6, 1.125 + k * 0.006, -4.05); g.add(s2); }
    g.add(at(cyl(0.05, 0.06, 0.08, col("ink", "#14101a"), 12), X - 0.5, 1.16, -4.2));
    // the shoemaker's corner (left): open trunk with tools, a shoe on a last
    const trunkM = col("trunk", "#7a4a2a"), band = col("trunkB", "#3a2214");
    g.add(at(box(1.1, 0.5, 0.6, trunkM), X - 3.9, 0.25, -2.4)); g.add(at(box(1.14, 0.06, 0.64, band), X - 3.9, 0.4, -2.4));
    const lid = box(1.1, 0.6, 0.08, trunkM); lid.position.set(X - 3.9, 0.78, -2.72); lid.rotation.x = -0.25; g.add(lid);
    g.add(at(box(0.5, 0.12, 0.2, col("shoe", "#2a1a10")), X - 4.05, 0.56, -2.35)); g.add(at(cyl(0.03, 0.03, 0.4, col("hamH", "#8a6a44"), 6), X - 3.65, 0.56, -2.3).rotateZ(1.3) as THREE.Object3D);
  }

  // ================= HARBOUR + SHIP =================
  /** a tall ship (1820s brig): lofted planked hull with gunports, stern castle, bowsprit + jibs, three masts with
   *  billowing square sails, shrouds, flags, and a foam line at the waterline (local y = 1.0) */
  private makeShip(s: number) {
    const g = new THREE.Group(), L = 18, N = 36, M = 12, keel = 0, deck = 2.7;
    const hullTex = ctex("py_hullT", 1024, 256, (gg, r) => {
      gg.fillStyle = "#4a2c1a"; gg.fillRect(0, 0, 1024, 256);
      for (let y = 0; y < 256; y += 16) { gg.fillStyle = r() < 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.08)"; gg.fillRect(0, y, 1024, 14); }
      gg.fillStyle = "#e8c45a"; gg.fillRect(0, 150, 1024, 12); gg.fillStyle = "#e8dcc0"; gg.fillRect(0, 176, 1024, 34);
      for (let k = 0; k < 14; k++) { gg.fillStyle = "#1a1410"; gg.fillRect(150 + k * 52, 182, 22, 22); }
      gg.fillStyle = "#2a1a10"; gg.fillRect(0, 236, 1024, 20); gg.fillStyle = "#1f3a2a"; gg.fillRect(0, 0, 1024, 40);
    });
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = -L / 2 + t * L;
      let half = 2.1 * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 6)); if (t > 0.55) half *= 1 - 0.75 * ((t - 0.55) / 0.45) ** 1.6;
      const sheer = deck + 0.5 * (2 * t - 1) ** 2 + (t < 0.15 ? 0.6 * (1 - t / 0.15) : 0);
      for (let j = 0; j <= M; j++) { const th = -Math.PI / 2 + (j / M) * Math.PI; pos.push(x, keel + (sheer - keel) * (1 - Math.cos(th)) * (Math.abs(th) > 1.2 ? 1 : 1), half * Math.sin(th)); uv.push(t, Math.abs(j / M - 0.5) * 2); }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const hg = new THREE.BufferGeometry(); hg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); hg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); hg.setIndex(idx); hg.computeVertexNormals();
    const hullM = new THREE.MeshLambertMaterial({ map: hullTex, side: THREE.DoubleSide }); const hull = new THREE.Mesh(hg, hullM); hull.castShadow = true; g.add(hull);
    // deck, stern castle with gold-trimmed windows, rails
    g.add(at(box(L * 0.86, 0.1, 3.6, col("deckW", "#a9794a")), 0.2, deck - 0.35, 0));
    const castle = box(3.4, 1.4, 3.8, col("hull", "#4a2c1a")); castle.position.set(-L / 2 + 2.0, deck + 0.35, 0); g.add(castle);
    const winT = ctex("py_sternWin", 256, 128, (gg) => { gg.fillStyle = "#4a2c1a"; gg.fillRect(0, 0, 256, 128); gg.fillStyle = "#e8c45a"; gg.fillRect(0, 0, 256, 12); gg.fillRect(0, 116, 256, 12); for (let k = 0; k < 4; k++) { gg.fillStyle = "#e8c45a"; gg.fillRect(18 + k * 60, 30, 44, 64); gg.fillStyle = "#ffd98a"; gg.fillRect(24 + k * 60, 36, 32, 52); } });
    for (const sz of [1.91, -1.91]) { const w = plane(3.2, 1.2, new THREE.MeshLambertMaterial({ map: winT, side: THREE.DoubleSide })); w.position.set(-L / 2 + 2.0, deck + 0.4, sz); g.add(w); }
    for (const sz of [1.7, -1.7]) g.add(at(box(L * 0.7, 0.12, 0.08, col("hullT", "#e8c45a")), 1.0, deck + 0.35, sz));
    // masts, yards, billowing square sails (lit cream), topsails
    const mast = col("mast", "#6a4a2a"), sail = new THREE.MeshLambertMaterial({ color: "#fbf4e2", emissive: "#4a4030", side: THREE.DoubleSide });
    for (const [mx, mh] of [[-4.0, 15], [1.4, 17], [5.8, 13]] as [number, number][]) {
      g.add(at(cyl(0.18, 0.26, mh, mast, 10), mx, deck + mh / 2 - 0.4, 0));
      g.add(at(cyl(0.5, 0.5, 0.25, mast, 10), mx, deck + mh * 0.62, 0));                                 // fighting top
      for (let k = 0; k < 3; k++) {
        const w = 6.4 - k * 1.5, h = mh * 0.23, y = deck + 1.6 + k * mh * 0.27 + h / 2;
        g.add(at(cyl(0.08, 0.08, w + 0.8, mast, 6), mx + 0.25, y + h / 2, 0).rotateX(Math.PI / 2) as THREE.Object3D);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(5.0, 5.0, h, 12, 1, true, -w / 10, w / 5), sail); sl.castShadow = true;
        sl.position.set(mx - 4.6, y, 0); sl.rotation.y = Math.PI / 2; g.add(sl);
      }
      // shrouds: rope ladders from the top down to both rails
      for (const sz of [1.9, -1.9]) for (let r2 = -2; r2 <= 2; r2++) { const a = new THREE.Vector3(mx, deck + mh * 0.62, 0), b2 = new THREE.Vector3(mx + r2 * 0.35, deck + 0.3, sz); const rp = cyl(0.02, 0.02, a.distanceTo(b2), col("rope", "#3a2a20"), 4); rp.position.copy(a).add(b2).multiplyScalar(0.5); rp.lookAt(b2); rp.rotateX(Math.PI / 2); g.add(rp); }
      const fl = plane(1.6, 0.5, new THREE.MeshLambertMaterial({ color: "#c0262f", side: THREE.DoubleSide })); fl.position.set(mx - 0.8, deck + mh - 0.1, 0); g.add(fl);
    }
    // bowsprit + two triangular jib sails
    const bs = cyl(0.12, 0.16, 7, mast, 8); bs.position.set(L / 2 + 1.6, deck + 1.4, 0); bs.rotation.z = -1.25; g.add(bs);
    for (const [k, tw] of [[0, 1], [1, 0.75]] as [number, number][]) { const sh = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(-4.2 * tw, 0), new THREE.Vector2(-0.2, 8.5 * tw)]); const jm = new THREE.Mesh(new THREE.ShapeGeometry(sh), sail); jm.position.set(L / 2 + 3.6 - k * 1.4, deck + 1.0 + k * 0.6, 0); g.add(jm); }
    // green Poyais ensign at the stern
    const ens = plane(2.0, 1.25, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: ctex("py_ensign", 256, 160, (gg) => { gg.fillStyle = "#1f6a4a"; gg.fillRect(0, 0, 256, 160); gg.fillStyle = "#e8c45a"; gg.fillRect(0, 60, 256, 40); gg.fillRect(80, 0, 40, 160); }) }));
    ens.position.set(-L / 2 - 0.2, deck + 2.6, 0); g.add(ens); g.add(at(cyl(0.05, 0.05, 3, mast, 6), -L / 2 + 0.6, deck + 1.9, 0));
    // foam line at the waterline (local y 1.0)
    const foam = new THREE.Mesh(new THREE.RingGeometry(1, 1.25, 48), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
    foam.rotation.x = -Math.PI / 2; foam.position.set(0.4, 1.02, 0); foam.scale.set(L * 0.5, 2.0, 1); g.add(foam);
    g.scale.setScalar(s); return g;
  }
  private harbour() {
    const X = HARB, g = new THREE.Group(), b = new Batch(); this.root.add(g);
    b.add(boxGeo(V(X - 200, -0.6, -200), V(X + 200, -0.4, 60), 0), col("seaD", "#2f5f8a"));
    b.add(boxGeo(V(X - 14, -0.6, 2), V(X + 4, 0.6, 9), 0), lam("py_dock", () => ({ map: woodFloor("py_dockW", "#7a5a3a") })));
    for (let k = 0; k < 8; k++) b.add(G(new THREE.CylinderGeometry(0.18, 0.18, 2.2, 8), X - 13 + k * 2.3, -0.2, 2.1), col("post", "#4a3424"));
    for (let k = 0; k < 4; k++) b.add(boxGeo(V(X - 12 + k * 2.6, 0.6, 4), V(X - 11 + k * 2.6, 1.4, 5), 0), col("crate", "#a9794a"));
    for (let i = 0; i < 6; i++) b.add(boxGeo(V(X - 40 + i * 9, 0.6, 12), V(X - 33 + i * 9, 6 + hh(i, 2) * 6, 22), 0), col("whouse" + (i % 2), i % 2 ? "#6a4a3a" : "#5a4a4a"));
    b.build(g);
    this.ship.add(this.makeShip(1)); at(this.ship, X + 4, -1.42, -6); g.add(this.ship);
    this.shipSea.add(this.makeShip(1)); at(this.shipSea, X + 40, -1.42, -14, 0.35); g.add(this.shipSea);
    // far coast line (seen from the sea)
    const fb = new Batch(); for (let i = 0; i < 10; i++) fb.add(G(new THREE.ConeGeometry(10 + hh(i, 3) * 8, 8 + hh(i, 4) * 8, 7), X + 10 + i * 12, 2, -80 - hh(i, 5) * 8), col("coastG", "#3f7a4a")); fb.build(g);
  }

  // ================= JUNGLE (the "capital") =================
  private jungle() {
    const X = JUNG, g = new THREE.Group(), b = new Batch(); this.root.add(g);
    b.add(boxGeo(V(X - 80, -0.2, -60), V(X + 80, 0, 3), 0), lam("py_mudM", () => ({ map: mud() })));
    b.add(boxGeo(V(X - 80, -0.2, 3), V(X + 80, 0, 22), 0), lam("py_sandM", () => ({ map: sand() })));
    b.add(boxGeo(V(X - 200, -0.5, 22), V(X + 200, -0.15, 200), 0), col("seaJ", "#3f8fb8"));
    b.add(boxGeo(V(X + 2.6, -0.15, -3.5), V(X + 7.5, 0.01, 0.5), 0), col("swamp", "#4a5a2e"));
    const back = plane(160, 22, pic(jungleBack())); at(back, X, 9, -30); g.add(back);
    // dense trees, keeping clear lanes for the sign trees and the camera
    const keep = (x: number, z: number) => Math.hypot(x - (X - 2.3), z + 2.6) < 1.4 || Math.hypot(x - (X + 1.9), z + 3.5) < 1.4 || Math.hypot(x - (X + 0.2), z + 5.0) < 1.6 || (z > -1.0 && Math.abs(x - X) < 7);
    for (let i = 0; i < 110; i++) { const x = X + (hh(i, 1) - 0.5) * 34, z = -1.2 - hh(i, 2) * 24; if (keep(x, z)) continue; this.jTree(b, x, z, 4 + hh(i, 3) * 4, i); }
    for (let i = 0; i < 60; i++) { const x = X + (hh(i, 21) - 0.5) * 30, z = 1.5 - hh(i, 22) * 14; if (keep(x, z) || (Math.abs(x - X) < 6 && z > -1.5)) continue; this.fern(b, x, z, 0.8 + hh(i, 23), i); }
    for (let i = 0; i < 10; i++) { const x = X + (hh(i, 31) - 0.5) * 30; if (Math.abs(x - X) < 5) continue; this.palm(b, x, 4 + hh(i, 32) * 5, 4.5 + hh(i, 33) * 2.5, i + 40); }
    // the three sign trees
    this.jTree(b, X - 2.3, -2.6, 6.5, 101); this.jTree(b, X + 1.9, -3.5, 6.8, 102); this.jTree(b, X + 0.2, -5.0, 7.2, 103);
    // modern desk standing in the jungle (shot 26)
    const dk = col("deskM", "#e8e4dc");
    b.add(boxGeo(V(X + 5.5, 0.84, -2.6), V(X + 6.9, 0.9, -1.8), 0), dk);
    for (const [lx, lz] of [[5.55, -2.55], [6.85, -2.55], [5.55, -1.85], [6.85, -1.85]]) b.add(boxGeo(V(X + lx - 0.03, 0, lz - 0.03), V(X + lx + 0.03, 0.84, lz + 0.03), 0), col("deskL", "#9aa3b0"));
    b.build(g);
    const sign = (key: string, lines: string[], x: number, y: number, z: number, rot: number, w = 1.5) => { const s = plane(w, w * 0.36, pic(woodSign(key, lines, lines.length > 1 ? [110, 80] : undefined))); s.position.set(x, y, z); s.rotation.set(0, 0, rot); g.add(s); };
    sign("capital", ["CAPITAL", "CITY"], X - 2.3, 1.95, -2.24, 0.05);
    sign("opera", ["OPERA HOUSE"], X + 1.9, 2.1, -3.14, -0.06);
    sign("bankJ", ["BANK"], X + 0.2, 2.0, -4.64, 0.04, 1.2);
    // the abandoned trunk + fallen sign on the beach (shot 20)
    this.wreck.add(at(box(1.0, 0.45, 0.6, col("trunk", "#7a4a2a")), X - 1.2, 0.22, 5.2, 0.3)); g.add(this.wreck);
    const fallen = plane(1.6, 0.58, pic(woodSign("poyaisB", ["POYAIS"]))); fallen.rotation.set(-Math.PI / 2 + 0.25, 0, 0.4); at(fallen, X - 0.2, 0.1, 6.0); fallen.rotation.set(-Math.PI / 2 + 0.25, 0, 0.4); this.wreck.add(fallen);
    // the ship sailing away from the beach ("no ship home")
    this.shipAway.add(this.makeShip(1)); at(this.shipAway, X + 12, -1.42, 70, 0.5); g.add(this.shipAway);
    // phone on the jungle desk
    const ph = new THREE.Group(); ph.add(at(box(0.16, 0.012, 0.32, col("phone", "#14101a")), 0, 0, 0));
    const scr = plane(0.145, 0.295, pic(this.appTex.tex)); scr.rotation.x = -Math.PI / 2; at(scr, 0, 0.0065, 0); ph.add(scr);
    at(ph, ...PHONE_JUNG); ph.rotation.y = 0.18; g.add(ph);
  }

  // ================= PARIS SALON + COURTROOM =================
  private court() {
    const X = COURT, g = this.room(X, 14, 6, 9, lam("py_courtF", () => ({ map: woodFloor("py_courtFW", "#8a5a3c") })), lam("py_woodPanel", () => ({ map: woodPanel() })), "#2b2433");
    const b = new Batch(), mm = lam("py_marble", () => ({ map: marble() })), wd = col("bench", "#6a3f26");
    b.add(boxGeo(V(X - 2.4, 0, -7.6), V(X + 2.4, 1.6, -6.4), 0), wd);
    b.add(boxGeo(V(X - 2.5, 1.6, -7.7), V(X + 2.5, 1.7, -6.3), 0), col("benchTop", "#4a2c1a"));
    b.add(boxGeo(V(X - 1.2, 0, -8.9), V(X + 1.2, 4.2, -8.7), 0), mm);
    // salon corner (left): small table with a map, a French window
    b.add(boxGeo(V(X - 5.6, 0.85, -2.9), V(X - 3.0, 0.92, -1.8), 0), col("salonT", "#7a4a2a"));
    for (const [lx, lz] of [[-5.5, -2.8], [-3.1, -2.8], [-5.5, -1.9], [-3.1, -1.9]]) b.add(boxGeo(V(X + lx - 0.05, 0, lz - 0.05), V(X + lx + 0.05, 0.85, lz + 0.05), 0), col("salonL", "#4a2c1a"));
    b.build(g);
    const map = plane(1.4, 0.8, lam("py_mapM", () => ({ map: mapTex() }))); map.rotation.x = -Math.PI / 2; at(map, X - 4.3, 0.925, -2.35); g.add(map);
    const fs = plane(3.2, 0.7, pic(signTex("py_paris", ["PARIS"], { bg: "#1d3f8a", fg: "#ffffff", w: 1000, h: 220, sizes: [130], shadow: false, font: SERIF }))); at(fs, X - 4.3, 3.6, -8.95); g.add(fs);
    const seal = plane(1.5, 1.5, pic(ctex("py_seal", 256, 256, (gg) => { gg.fillStyle = "#e8c45a"; gg.beginPath(); gg.arc(128, 128, 120, 0, 7); gg.fill(); gg.strokeStyle = "#241726"; gg.lineWidth = 10; gg.stroke(); gg.fillStyle = "#241726"; gg.font = "900 60px Arial"; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("⚖", 128, 132); })));
    at(seal, X, 3.4, -8.65); g.add(seal);
  }

  // ================= VENEZUELA (Caracas plaza) =================
  private venezuela() {
    const X = VEN, g = new THREE.Group(), b = new Batch(); this.root.add(g);
    b.add(boxGeo(V(X - 60, -0.2, -40), V(X + 60, 0, 30), 0), lam("py_plazaT", () => ({ map: ctex("py_plazaTT", 256, 256, (gg, r) => { gg.fillStyle = "#d9c4a0"; gg.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 32) for (let x = 0; x < 256; x += 32) { gg.fillStyle = (x + y) % 64 ? "#cdb48a" : "#e2d0ae"; gg.fillRect(x + 1, y + 1, 30, 30); } }) })));
    // colonial government house: yellow, arcaded ground floor, balconies, red tile roof, a bell tower
    const fac = ctex("py_colonial", 2048, 640, (gg, r) => {
      gg.fillStyle = "#f2c94c"; gg.fillRect(0, 0, 2048, 640); for (let k = 0; k < 600; k++) { gg.fillStyle = `rgba(150,100,20,${r() * 0.06})`; gg.fillRect(r() * 2048, r() * 640, 8, 8); }
      gg.fillStyle = "#f7f0e0"; gg.fillRect(0, 300, 2048, 24); gg.fillRect(0, 0, 2048, 30);
      for (let k = 0; k < 11; k++) { const cx = 93 + k * 186; gg.fillStyle = "#f7f0e0"; gg.beginPath(); gg.moveTo(cx - 74, 640); gg.lineTo(cx - 74, 440); gg.arc(cx, 440, 74, Math.PI, 0); gg.lineTo(cx + 74, 640); gg.fill(); gg.fillStyle = "#6a4a3a"; gg.beginPath(); gg.moveTo(cx - 60, 640); gg.lineTo(cx - 60, 445); gg.arc(cx, 445, 60, Math.PI, 0); gg.lineTo(cx + 60, 640); gg.fill();
        gg.fillStyle = "#f7f0e0"; gg.fillRect(cx - 52, 80, 104, 190); gg.fillStyle = "#3f7a8a"; gg.fillRect(cx - 42, 90, 84, 180); gg.fillStyle = "#2a2430"; gg.fillRect(cx - 62, 262, 124, 10); for (let q = 0; q < 8; q++) gg.fillRect(cx - 58 + q * 16, 224, 4, 40); }
    });
    const front = plane(44, 13.75, lam("py_colonialM", () => ({ map: fac }))); at(front, X, 6.875, -6.0); g.add(front);
    b.add(boxGeo(V(X - 22, 0, -16), V(X + 22, 13.7, -6.05), 0), col("colonial", "#e8bd44"));
    b.add(boxGeo(V(X - 22.6, 13.7, -16.4), V(X + 22.6, 14.3, -5.4), 0), col("vRoof", "#b8553a"));
    b.add(boxGeo(V(X + 12, 0, -14), V(X + 17, 22, -9), 0), col("colonial", "#e8bd44"));
    b.add(boxGeo(V(X + 13.5, 16, -8.98), V(X + 15.5, 19, -8.9), 0), col("bell", "#3a2a24"));
    for (let i = 0; i < 8; i++) this.palm(b, X + (i % 2 ? 1 : -1) * (4.5 + i * 1.8), -2.5 + (i % 3) * 2.4, 6 + hh(i, 4) * 2, i + 70);
    b.add(G(new THREE.CylinderGeometry(1.6, 1.8, 0.9, 24), X - 5, 0.45, -1.5), col("fountain", "#e8e0d0"));
    b.add(G(new THREE.CylinderGeometry(0.4, 0.55, 2.4, 12), X - 5, 1.6, -1.5), col("fountain", "#e8e0d0"));
    b.build(g);
    const vb = new Batch(), white = col("venWhite", "#f7f0e0"), iron = col("venIron", "#2a2430");
    for (let k = 0; k <= 11; k++) { const x = X - 22 + k * 4; vb.add(boxGeo(V(x - 0.32, 0, -6.0), V(x + 0.32, 7.3, -5.55), 0), white); vb.add(boxGeo(V(x - 0.42, 0, -6.0), V(x + 0.42, 0.5, -5.45), 0), white); }
    vb.add(boxGeo(V(X - 22.3, 7.2, -6.05), V(X + 22.3, 7.6, -5.3), 0), white); vb.add(boxGeo(V(X - 22.5, 13.3, -6.05), V(X + 22.5, 13.8, -5.2), 0), white);
    for (let k = 0; k < 11; k++) { const cx = X - 22 + (93 + k * 186) / 2048 * 44; vb.add(boxGeo(V(cx - 1.35, 7.85, -6.0), V(cx + 1.35, 8.0, -5.2), 0), white); vb.add(boxGeo(V(cx - 1.35, 8.85, -5.25), V(cx + 1.35, 8.95, -5.15), 0), iron); for (let q = 0; q < 9; q++) vb.add(boxGeo(V(cx - 1.25 + q * 0.31, 8.0, -5.24), V(cx - 1.21 + q * 0.31, 8.88, -5.18), 0), iron); }
    vb.build(g);
    const dome = mesh(new THREE.SphereGeometry(2.9, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col("venDome", "#3f8a9a")); dome.position.set(X + 14.5, 22, -11.5); g.add(dome);
    g.add(at(cyl(0.6, 0.8, 1.6, white, 12), X + 14.5, 25.6, -11.5)); g.add(at(box(0.18, 1.4, 0.18, col("gold", "#e8c45a")), X + 14.5, 27.0, -11.5)); g.add(at(box(0.8, 0.18, 0.18, col("gold", "#e8c45a")), X + 14.5, 27.3, -11.5));
    const fl = plane(2.6, 1.6, new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, map: ctex("py_venFlag", 240, 150, (gg) => { gg.fillStyle = "#f2c94c"; gg.fillRect(0, 0, 240, 50); gg.fillStyle = "#1d3f8a"; gg.fillRect(0, 50, 240, 50); gg.fillStyle = "#c0262f"; gg.fillRect(0, 100, 240, 50); }) }));
    at(fl, X - 1.6, 15.6, -6.2); g.add(fl); g.add(at(cyl(0.06, 0.06, 4, col("pole", "#d9d2c2"), 6), X - 3.0, 15.3, -6.2));
  }
}
