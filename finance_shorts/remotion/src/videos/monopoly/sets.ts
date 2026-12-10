// "Why Nobody Won the Burger Prize Game" world (our own designs, made-up brands, no real logos):
//  - DINER (origin): "BIG BUN" burger restaurant: menu boards, counter, tables with trays, cups carrying peel-off game
//    stickers, a PEEL & WIN poster. HERO cup on the front table for the sticker close-ups.
//  - PLANT (x = 200): high-security printing plant: printing press with rollers + stamping platen, sheets of game pieces,
//    caged secure room, armoured van (IRONSIDE SECURITY).
//  - BACK (x = 300): back room: swap table with a SEALED envelope, game rules notice, cash piles, a $ counter on the wall.
//  - STUDIO (x = 400): "PRIZE GAME LIVE" TV set: WINNER backdrop with bulbs, stage, studio lights, TV camera.
//  - FBI (x = 600): dark field office: desk, ringing phone, lamp, blinds, evidence board with red strings.
//  - JAIL (x = 800): cell with bars and a sliding barred door.
// Rule: no coplanar faces (layers sit >= 6 mm apart), so nothing z-fights / flickers.
import * as THREE from "three";
import { lam, quad, boxGeo, Batch, V } from "../bridge/build";
import { ctex } from "../bridge/paint";
import { signTex, wallPaint, carpet } from "../pepsi/tex";
import { DynTex } from "../silver/places";

export type V3 = [number, number, number];
export const PLANT = 200, BACK = 300, STUDIO = 400, FBI = 600, JAIL = 800;
/** hero cup on the front table (sticker faces +z) */
export const CUP: V3 = [0.0, 0.78, 2.3];
export const CUP_R = 0.058, CUP_H = 0.2;
/** centre of the sticker on the hero cup */
export const STK: V3 = [CUP[0], CUP[1] + 0.105, CUP[2] + CUP_R * 0.905 + 0.003];
export const STK_W = 0.075;
/** the swap table top (back room) */
export const SWAP: V3 = [BACK + 1.2, 0.8, -2.6];
/** evidence board centre (FBI) */
export const BOARD: V3 = [FBI + 3.0, 2.0, -8.9];
export const BOARD_W = 2.0, BOARD_H = 3.0;
/** diner tables (x, z); diners sit on the stool in front (+z) */
export const TABLES: [number, number][] = [[-2.0, -4.4], [0.6, -5.2], [2.3, -3.6], [-1.3, -1.9], [1.3, -1.2], [-3.6, 0.0]];

const mesh = (g: THREE.BufferGeometry, m: THREE.Material, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
const col = (key: string, c: string) => lam("mo_" + key, () => ({ color: c }));
const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
const box = (w: number, h: number, d: number, m: THREE.Material) => mesh(new THREE.BoxGeometry(w, h, d), m);
const cyl = (r0: number, r1: number, h: number, m: THREE.Material, seg = 16) => mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m);
const glow = (c: string) => new THREE.MeshBasicMaterial({ color: c });
const pic = (t: THREE.Texture, transparent = false) => new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, transparent });
const plane = (w: number, h: number, m: THREE.Material) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);

// ---------- painted textures ----------
const tiles = () => ctex("mo_tiles", 512, 512, (g) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? "#f4efe4" : "#c8323a"; g.fillRect(x * 64, y * 64, 64, 64); } });
const concrete = () => ctex("mo_concrete", 512, 512, (g, r) => { g.fillStyle = "#8e939c"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1800; i++) { g.fillStyle = r() < 0.5 ? "rgba(40,44,52,.18)" : "rgba(220,225,235,.16)"; g.fillRect(r() * 512, r() * 512, 3, 3); } g.strokeStyle = "rgba(30,34,40,.35)"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); });
const steelWall = () => ctex("mo_steel", 512, 512, (g) => { g.fillStyle = "#5d6a7c"; g.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 64) { g.fillStyle = "#4c5868"; g.fillRect(x, 0, 6, 512); } g.fillStyle = "#f2c230"; g.fillRect(0, 440, 512, 72); g.fillStyle = "#1c1f26"; for (let x = -80; x < 600; x += 80) { g.beginPath(); g.moveTo(x, 512); g.lineTo(x + 40, 440); g.lineTo(x + 80, 440); g.lineTo(x + 40, 512); g.fill(); } });
const mesh2 = () => ctex("mo_mesh", 256, 256, (g) => { g.clearRect(0, 0, 256, 256); g.strokeStyle = "#b9c0cc"; g.lineWidth = 4; for (let k = -256; k < 512; k += 26) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 256, 256); g.stroke(); g.beginPath(); g.moveTo(k + 256, 0); g.lineTo(k, 256); g.stroke(); } });
const nightCity = () => ctex("mo_nightCity", 1024, 512, (g, r) => {
  const sky = g.createLinearGradient(0, 0, 0, 512); sky.addColorStop(0, "#0e1530"); sky.addColorStop(1, "#2a2450"); g.fillStyle = sky; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024;) { const w = 60 + r() * 90, h = 160 + r() * 260; g.fillStyle = r() < 0.5 ? "#1b2140" : "#232a4d"; g.fillRect(x, 512 - h, w, h);
    for (let y = 512 - h + 12; y < 500; y += 22) for (let wx = x + 8; wx < x + w - 10; wx += 16) if (r() < 0.4) { g.fillStyle = r() < 0.8 ? "#ffd98a" : "#9fd4ff"; g.fillRect(wx, y, 8, 10); }
    x += w + 4; }
});
/** BIG BUN logo: a cartoon bun in a red roundel (made-up brand) */
export const bunLogo = (g: CanvasRenderingContext2D, cx: number, cy: number, s: number) => {
  g.save(); g.translate(cx, cy); g.scale(s, s); g.lineJoin = "round";
  g.fillStyle = "#d62f3a"; g.strokeStyle = "#241726"; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#f2a93b"; g.beginPath(); g.ellipse(0, -14, 62, 40, 0, Math.PI, 0); g.lineTo(62, -8); g.lineTo(-62, -8); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#5a2d14"; g.beginPath(); g.roundRect(-64, -6, 128, 18, 8); g.fill(); g.stroke();
  g.fillStyle = "#56b847"; g.beginPath(); g.roundRect(-66, 12, 132, 10, 5); g.fill();
  g.fillStyle = "#f2a93b"; g.beginPath(); g.roundRect(-60, 22, 120, 26, 12); g.fill(); g.stroke();
  g.fillStyle = "#fff4cf"; for (const [x, y] of [[-30, -34], [0, -42], [26, -30], [-12, -24], [40, -20]]) { g.beginPath(); g.ellipse(x, y, 5, 3, 0.4, 0, 7); g.fill(); }
  g.restore();
};
const logoSign = () => ctex("mo_logo", 1400, 420, (g) => {
  g.fillStyle = "#ffd23f"; g.beginPath(); g.roundRect(8, 8, 1384, 404, 60); g.fill(); g.lineWidth = 14; g.strokeStyle = "#241726"; g.stroke();
  bunLogo(g, 230, 210, 1.6);
  g.fillStyle = "#d62f3a"; g.font = '900 220px "Arial Black", Arial'; g.textBaseline = "middle"; g.lineWidth = 16; g.strokeStyle = "#241726"; g.strokeText("BIG BUN", 430, 222); g.fillText("BIG BUN", 430, 222);
});
const menuTex = (k: number) => ctex("mo_menu" + k, 900, 600, (g) => {
  g.fillStyle = "#1d1a24"; g.fillRect(0, 0, 900, 600); g.strokeStyle = "#ffd23f"; g.lineWidth = 12; g.strokeRect(10, 10, 880, 580);
  const items = [[["BIG BUN", "$2.99"], ["DOUBLE BUN", "$3.99"], ["CHICKEN BITES", "$3.49"], ["FRIES", "$1.49"]], [["SODA", "$1.29"], ["SHAKE", "$1.99"], ["APPLE PIE", "$0.99"], ["COFFEE", "$0.89"]], [["KIDS BOX", "$2.49"], ["SALAD", "$2.99"], ["COOKIES", "$0.79"], ["ICE CREAM", "$0.99"]]][k % 3];
  g.textBaseline = "middle";
  items.forEach(([n, p], i) => { const y = 90 + i * 135; g.fillStyle = "#ffffff"; g.font = '900 64px "Arial Black", Arial'; g.textAlign = "left"; g.fillText(n, 50, y); g.fillStyle = "#ffd23f"; g.textAlign = "right"; g.fillText(p, 850, y); });
});
const prizePoster = () => ctex("mo_poster", 700, 1000, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 1000); gr.addColorStop(0, "#d62f3a"); gr.addColorStop(1, "#8f1c24"); g.fillStyle = gr; g.fillRect(0, 0, 700, 1000);
  g.strokeStyle = "#ffd23f"; g.lineWidth = 20; g.strokeRect(10, 10, 680, 980);
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#ffffff"; g.font = '900 120px "Arial Black", Arial'; g.fillText("PEEL", 350, 150); g.fillText("& WIN!", 350, 280);
  g.save(); g.translate(350, 560); g.rotate(-0.08); g.fillStyle = "#ffd23f"; g.beginPath(); g.roundRect(-300, -110, 600, 220, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = "#241726"; g.stroke();
  g.fillStyle = "#1f8f4e"; g.font = '900 120px "Arial Black", Arial'; g.fillText("$1,000,000", 0, 4); g.restore();
  g.fillStyle = "#ffffff"; g.font = '900 54px "Arial Black", Arial'; g.fillText("PRIZE GAME", 350, 780); g.font = "700 40px Arial"; g.fillText("on every cup & fries", 350, 860);
});
const cupTex = () => ctex("mo_cup", 1024, 512, (g) => {
  g.fillStyle = "#fbf7ee"; g.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 128) { g.fillStyle = "#d62f3a"; g.fillRect(x, 0, 52, 512); }
  g.fillStyle = "#ffd23f"; g.fillRect(0, 0, 1024, 46); g.fillRect(0, 466, 1024, 46);
  // logo on the back of the cup (the sticker covers the front)
  bunLogo(g, 768, 256, 0.9);
});
const friesTex = () => ctex("mo_fries", 512, 512, (g) => { g.fillStyle = "#d62f3a"; g.fillRect(0, 0, 512, 512); bunLogo(g, 256, 300, 1.1); g.fillStyle = "#ffd23f"; g.fillRect(0, 0, 512, 40); });
/** one printed sheet of game pieces (gold "winner" rare, others plain) */
export const sheetTex = () => ctex("mo_sheet", 1024, 768, (g) => {
  g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 1024, 768);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) {
    const px = 30 + x * 164, py = 30 + y * 182, gold = x === 3 && y === 1;
    g.fillStyle = gold ? "#ffd23f" : "#d62f3a"; g.beginPath(); g.roundRect(px, py, 140, 160, 14); g.fill(); g.lineWidth = 5; g.strokeStyle = "#241726"; g.stroke();
    g.fillStyle = gold ? "#8a5a10" : "#ffffff"; g.font = '900 30px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(gold ? "$1M" : "PEEL", px + 70, py + 60); g.font = "700 22px Arial"; g.fillText(gold ? "WINNER" : "& WIN", px + 70, py + 110);
  }
});
const vanSide = () => ctex("mo_van", 1024, 512, (g) => {
  g.fillStyle = "#3d4a3a"; g.fillRect(0, 0, 1024, 512); g.fillStyle = "#2f392d"; for (let x = 0; x < 1024; x += 128) g.fillRect(x, 0, 4, 512);
  for (const [x, y] of [[60, 60], [964, 60], [60, 452], [964, 452], [512, 60], [512, 452]]) { g.fillStyle = "#8a9488"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); }
  g.fillStyle = "#e8c45a"; g.font = '900 72px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("IRONSIDE", 760, 210);
  g.fillStyle = "#f4f1ea"; g.font = '900 40px "Arial Black", Arial'; g.fillText("SECURITY TRANSPORT", 760, 300);
});
const corkBoard = () => ctex("mo_cork", 512, 512, (g, r) => { g.fillStyle = "#b98a55"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 2400; i++) { g.fillStyle = r() < 0.5 ? "rgba(90,55,25,.3)" : "rgba(240,210,160,.25)"; g.fillRect(r() * 512, r() * 512, 3, 2); } });
const studioWall = () => ctex("mo_studioW", 1024, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, "#2a1450"); gr.addColorStop(1, "#4a1f6e"); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); g.strokeStyle = "rgba(255,210,63,.2)"; g.lineWidth = 6; for (let x = -512; x < 1024; x += 90) { g.beginPath(); g.moveTo(x, 512); g.lineTo(x + 512, 0); g.stroke(); } });
const winnerBackdrop = () => ctex("mo_winner", 1600, 800, (g) => {
  const gr = g.createRadialGradient(800, 420, 40, 800, 420, 900); gr.addColorStop(0, "#ffe58a"); gr.addColorStop(0.5, "#ff9f1c"); gr.addColorStop(1, "#c0262f"); g.fillStyle = gr; g.fillRect(0, 0, 1600, 800);
  g.save(); g.translate(800, 420); for (let i = 0; i < 24; i++) { g.rotate(Math.PI / 12); g.fillStyle = i % 2 ? "rgba(255,255,255,.16)" : "rgba(255,255,255,0)"; g.beginPath(); g.moveTo(0, 0); g.lineTo(1000, -130); g.lineTo(1000, 130); g.fill(); } g.restore();
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = '900 190px "Arial Black", Arial'; g.lineWidth = 18; g.strokeStyle = "#241726"; g.strokeText("WINNER!", 800, 250); g.fillStyle = "#ffffff"; g.fillText("WINNER!", 800, 250);
  g.font = '900 72px "Arial Black", Arial'; g.lineWidth = 10; g.strokeText("PRIZE GAME LIVE", 800, 410); g.fillStyle = "#ffd23f"; g.fillText("PRIZE GAME LIVE", 800, 410);
});
const rulesTex = () => ctex("mo_rules", 1000, 1300, (g) => {
  g.fillStyle = "#f7f3e8"; g.fillRect(0, 0, 1000, 1300); g.lineWidth = 18; g.strokeStyle = "#241726"; g.strokeRect(9, 9, 982, 1282);
  g.fillStyle = "#d62f3a"; g.fillRect(9, 9, 982, 200); g.fillStyle = "#ffffff"; g.font = '900 110px "Arial Black", Arial'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("GAME RULES", 500, 112);
  g.fillStyle = "#241726"; g.font = '900 96px "Arial Black", Arial'; ["STAFF &", "SECURITY", "CANNOT", "WIN"].forEach((l, i) => g.fillText(l, 500, 360 + i * 130));
  g.strokeStyle = "#d62f3a"; g.lineWidth = 46; g.beginPath(); g.moveTo(170, 960); g.lineTo(830, 1250); g.moveTo(830, 960); g.lineTo(170, 1250); g.stroke();
  g.fillStyle = "#4a4a55"; g.font = "700 40px Arial"; g.fillText("rule 7(b)", 500, 1110);
});

export class Sets {
  root = new THREE.Group();
  stickerTex = new DynTex(512, 512);
  boardTex = new DynTex(800, 1200);
  counterTex = new DynTex(1024, 512);
  platen = new THREE.Group();
  rollers: THREE.Mesh[] = [];
  sheets = new THREE.Group();
  handset = new THREE.Group();
  cellDoor = new THREE.Group();
  cash = new THREE.Group();
  bulbs: THREE.MeshBasicMaterial[] = [];
  lamp!: THREE.MeshBasicMaterial;

  constructor() { this.diner(); this.plant(); this.back(); this.studio(); this.fbi(); this.jail(); }

  /** open-front room: floor, back + side walls, a no-shadow ceiling */
  private room(x0: number, w: number, h: number, d: number, floor: THREE.Material, wall: THREE.Material, ceil = "#1b1620") {
    const g = new THREE.Group(), b = new Batch(); this.root.add(g);
    b.add(boxGeo(V(x0 - w / 2 - 0.3, -0.3, -d), V(x0 + w / 2 + 0.3, 0, 8), 2), floor);
    b.add(boxGeo(V(x0 - w / 2, 0, -d - 0.3), V(x0 + w / 2, h, -d), 2), wall);
    for (const s of [-1, 1]) b.add(boxGeo(V(x0 + s * w / 2 - (s > 0 ? 0 : 0.3), 0, -d), V(x0 + s * w / 2 + (s > 0 ? 0.3 : 0), h, 8), 2), wall);
    b.build(g);
    const c = box(w + 0.6, 0.2, d + 8, col("ceil" + ceil, ceil)); c.castShadow = false; at(c, x0, h + 0.1, (8 - d) / 2); g.add(c);
    return g;
  }

  // ================= DINER =================
  private diner() {
    const D = 11, g = this.room(0, 16, 4.4, D, lam("mo_tilesM", () => ({ map: tiles() })), lam("mo_dinerWall", () => ({ map: wallPaint("mo_dinerWallT", "#fff1d6", "#d62f3a", true) })), "#f4efe4");
    const b = new Batch();
    const logo = plane(5.2, 1.56, pic(logoSign())); at(logo, -1.2, 3.55, -D + 0.08); g.add(logo);
    for (let k = 0; k < 3; k++) { const m = plane(2.1, 1.4, pic(menuTex(k))); at(m, -3.6 + k * 2.4, 2.1, -D + 0.08); g.add(m); }
    const poster = plane(1.6, 2.28, pic(prizePoster())); at(poster, 4.9, 2.2, -D + 0.08); g.add(poster);
    const poster2 = plane(1.3, 1.86, pic(prizePoster())); poster2.rotation.y = -Math.PI / 2; at(poster2, 7.98, 2.0, -3.5); poster2.rotation.y = -Math.PI / 2; g.add(poster2);
    // counter with registers, a stack of trays, a drinks machine
    b.add(boxGeo(V(-6, 0, -7.4), V(3.2, 1.05, -6.4), 0), col("counter", "#d62f3a"));
    b.add(boxGeo(V(-6.1, 1.05, -7.5), V(3.3, 1.12, -6.3), 0), col("counterTop", "#e8e2d6"));
    for (const x of [-4.2, -1.6, 1.0]) { b.add(boxGeo(V(x - 0.25, 1.12, -7.1), V(x + 0.25, 1.32, -6.7), 0), col("reg", "#2b2e3a")); b.add(boxGeo(V(x - 0.18, 1.32, -6.98), V(x + 0.18, 1.56, -6.9), 0), col("regScr", "#3a4a6a")); }
    b.add(boxGeo(V(-6.8, 0, -10.6), V(-5.4, 2.2, -9.6), 0), col("drinks", "#c9ced8"));
    // tables + stools; each table: tray, cup, fries box
    const cupM = lam("mo_cupM", () => ({ map: cupTex() })), lid = col("lid", "#f4f1ea"), straw = col("straw", "#d62f3a");
    const friesM = lam("mo_friesM", () => ({ map: friesTex() })), fry = col("fry", "#f2c230"), tray = col("tray", "#c0262f");
    const tableAt = (x: number, z: number, hero = false) => {
      g.add(at(cyl(0.6, 0.6, 0.05, col("tableTop", "#f4efe4"), 28), x, 0.74, z));
      g.add(at(cyl(0.06, 0.06, 0.72, col("tableLeg", "#8a8f99"), 10), x, 0.37, z));
      g.add(at(cyl(0.3, 0.34, 0.03, col("tableFoot", "#8a8f99"), 16), x, 0.015, z));
      for (const dz of hero ? [] : [-0.95, 0.95]) { g.add(at(cyl(0.05, 0.05, 0.5, col("stoolLeg", "#2a2a30"), 8), x, 0.25, z + dz)); g.add(at(cyl(0.24, 0.24, 0.08, col("stool", "#ffd23f"), 18), x, 0.52, z + dz)); }
      g.add(at(box(0.5, 0.02, 0.36, tray), x - 0.05, 0.775, z));
      if (!hero) {
        g.add(at(cyl(CUP_R, CUP_R * 0.8, CUP_H, cupM, 24), x + 0.1, 0.785 + CUP_H / 2, z + 0.02));
        g.add(at(cyl(CUP_R + 0.004, CUP_R + 0.004, 0.015, lid, 24), x + 0.1, 0.785 + CUP_H + 0.007, z + 0.02));
      }
      const fb = new THREE.Group(); fb.add(at(box(0.11, 0.12, 0.06, friesM), 0, 0.06, 0));
      for (let i = 0; i < 9; i++) fb.add(at(box(0.012, 0.09, 0.012, fry), -0.04 + (i % 5) * 0.02, 0.13 + (i % 3) * 0.01, -0.015 + (i % 2) * 0.025));
      at(fb, x - 0.17, 0.785, z - 0.05); g.add(fb);
    };
    for (const [x, z] of TABLES) tableAt(x, z);
    // hero table + hero cup (sticker on the front)
    tableAt(CUP[0] - 0.12, CUP[2] - 0.05, true);
    g.add(at(cyl(CUP_R, CUP_R * 0.8, CUP_H, cupM, 40), CUP[0], CUP[1] + CUP_H / 2, CUP[2]));
    g.add(at(cyl(CUP_R + 0.005, CUP_R + 0.005, 0.016, lid, 40), CUP[0], CUP[1] + CUP_H + 0.008, CUP[2]));
    const st = cyl(0.006, 0.006, 0.14, straw, 8); st.rotation.z = 0.15; at(st, CUP[0] + 0.01, CUP[1] + CUP_H + 0.07, CUP[2]); st.rotation.z = 0.15; g.add(st);
    // sticker = an open strip of the (tapered) cup wall, 2.5 mm proud of it, centred on +z
    const sh = STK_W * 1.1, rAt = (y: number) => CUP_R * (0.8 + 0.2 * (y - CUP[1]) / CUP_H) + 0.0025;
    const sticker = mesh(new THREE.CylinderGeometry(rAt(STK[1] + sh / 2), rAt(STK[1] - sh / 2), sh, 40, 1, true, -0.7, 1.4), pic(this.stickerTex.tex, true), false);
    at(sticker, CUP[0], STK[1], CUP[2]); g.add(sticker);
    // napkin holder + ketchup on the hero table (for a fuller close-up)
    g.add(at(box(0.1, 0.1, 0.06, col("napkin", "#c9ced8")), CUP[0] + 0.28, 0.83, CUP[2] - 0.15));
    g.add(at(cyl(0.025, 0.03, 0.16, col("ketchup", "#c0262f"), 12), CUP[0] + 0.38, 0.86, CUP[2] - 0.05));
    // windows on the left wall with a sunny street
    const win = plane(4.4, 2.0, pic(ctex("mo_dayStreet", 1024, 512, (gg, r) => { const sk = gg.createLinearGradient(0, 0, 0, 512); sk.addColorStop(0, "#8fc6f2"); sk.addColorStop(1, "#d9efff"); gg.fillStyle = sk; gg.fillRect(0, 0, 1024, 512); for (let x = 0; x < 1024;) { const w = 80 + r() * 120, h = 160 + r() * 200; gg.fillStyle = ["#e3c9a0", "#c99c7a", "#b6c4d6", "#e6dccb"][Math.floor(r() * 4)]; gg.fillRect(x, 512 - h, w, h); gg.fillStyle = "rgba(60,80,110,.5)"; for (let y = 512 - h + 16; y < 490; y += 34) for (let wx = x + 10; wx < x + w - 16; wx += 26) gg.fillRect(wx, y, 14, 20); x += w + 6; } gg.fillStyle = "#6a6d78"; gg.fillRect(0, 470, 1024, 42); })));
    win.rotation.y = Math.PI / 2; at(win, -7.96, 2.0, -4.0); win.rotation.y = Math.PI / 2; g.add(win);
    for (const x of [-4.5, 0, 4.5]) g.add(at(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24), glow("#fff3d6"), false), x, 4.33, -4));
    b.build(g);
  }

  // ================= PRINTING PLANT =================
  private plant() {
    const X = PLANT, D = 14, g = this.room(X, 22, 6.0, D, lam("mo_concM", () => ({ map: concrete() })), lam("mo_steelM", () => ({ map: steelWall() })), "#2b3040"), b = new Batch();
    // printing press (centre-left): base, frame, three rollers, stamping platen, output tray with sheets
    const body = col("press", "#3c6e9e"), dark = col("pressD", "#243447"), steel = col("pressS", "#b9c0cc");
    b.add(boxGeo(V(X - 6, 0, -9.5), V(X + 1, 1.0, -6.5), 0), dark);
    b.add(boxGeo(V(X - 5.8, 1.0, -9.3), V(X - 4.8, 3.4, -6.7), 0), body);
    b.add(boxGeo(V(X - 0.2, 1.0, -9.3), V(X + 0.8, 3.4, -6.7), 0), body);
    b.add(boxGeo(V(X - 5.8, 3.4, -9.3), V(X + 0.8, 3.9, -6.7), 0), body);
    for (let i = 0; i < 3; i++) { const r = cyl(0.32, 0.32, 2.5, steel, 24); r.rotation.x = Math.PI / 2; at(r, X - 4.0 + i * 1.15, 1.45, -8.0); r.rotation.x = Math.PI / 2; g.add(r); this.rollers.push(r); }
    this.platen.add(at(box(1.4, 0.35, 2.3, col("platen", "#2b3448")), 0, 0, 0)); this.platen.add(at(cyl(0.12, 0.12, 1.6, steel, 12), 0, 0.95, 0));
    at(this.platen, X - 0.55 - 1.2, 2.5, -8.0); g.add(this.platen);
    const sm = pic(sheetTex());
    for (let i = 0; i < 6; i++) { const p = plane(1.2, 0.9, sm); p.rotation.x = -Math.PI / 2; at(p, 0, 0.012 * i, 0); p.rotation.x = -Math.PI / 2; this.sheets.add(p); }
    b.add(boxGeo(V(X + 1, 0, -8.8), V(X + 3.2, 0.95, -7.2), 0), dark);
    at(this.sheets, X + 2.1, 0.96, -8.0); g.add(this.sheets);
    const pSign = plane(4.4, 0.9, pic(signTex("mo_pSign", ["GAME PIECES • HIGH SECURITY"], { bg: "#f2c230", fg: "#1c1f26", w: 1400, h: 280, sizes: [110], shadow: false }))); at(pSign, X - 2.5, 4.6, -D + 0.08); g.add(pSign);
    // caged secure room (right)
    const cage = new THREE.MeshBasicMaterial({ map: mesh2(), transparent: true, side: THREE.DoubleSide, depthWrite: false });
    (cage.map as THREE.Texture).wrapS = (cage.map as THREE.Texture).wrapT = THREE.RepeatWrapping; (cage.map as THREE.Texture).repeat.set(6, 4);
    const front = plane(5, 3.4, cage); at(front, X + 7.5, 1.7, -6.0); g.add(front);
    const side = plane(4, 3.4, cage); side.rotation.y = Math.PI / 2; at(side, X + 5.0, 1.7, -8.0); side.rotation.y = Math.PI / 2; g.add(side);
    for (const x of [X + 5.0, X + 10.0]) b.add(boxGeo(V(x - 0.05, 0, -6.05), V(x + 0.05, 3.4, -5.95), 0), steel);
    b.add(boxGeo(V(X + 5.0, 3.35, -6.05), V(X + 10, 3.45, -5.95), 0), steel);
    const ao = plane(1.8, 0.42, pic(signTex("mo_auth", ["AUTHORIZED ONLY"], { bg: "#c0262f", fg: "#ffffff", w: 1000, h: 230, sizes: [120], shadow: false }))); at(ao, X + 7.5, 2.7, -5.94); g.add(ao);
    for (let i = 0; i < 4; i++) b.add(boxGeo(V(X + 6 + i * 0.9, 0, -9.5), V(X + 6.7 + i * 0.9, 1.1 + (i % 2) * 0.4, -8.6), 0), col("crate", "#8a6a3a"));
    // armoured van (left), long side facing the camera
    const vg = new THREE.Group(), vm = lam("mo_vanM", () => ({ map: vanSide() })), vd = col("vanD", "#2f392d"), vgl = col("vanGl", "#1f2a3a");
    vg.add(at(box(4.2, 2.2, 2.1, vm), -0.4, 1.55, 0));
    vg.add(at(box(1.6, 1.6, 2.06, col("vanCab", "#3d4a3a")), 2.5, 1.25, 0));
    vg.add(at(box(0.04, 0.7, 1.7, vgl), 3.31, 1.6, 0)); vg.add(at(box(1.0, 0.6, 0.04, vgl), 2.6, 1.65, 1.04));
    vg.add(at(box(1.0, 0.6, 0.04, vgl), 2.6, 1.65, -1.04));
    for (const x of [-1.8, 1.0, 2.6]) for (const z of [1.0, -1.0]) { const w = cyl(0.42, 0.42, 0.3, vd, 18); w.rotation.x = Math.PI / 2; at(w, x, 0.42, z); w.rotation.x = Math.PI / 2; vg.add(w); }
    vg.add(at(box(0.08, 1.8, 0.9, col("vanDoor", "#2f392d")), -2.55, 1.55, 0.45));
    at(vg, X - 6.5, 0, -2.6); g.add(vg);
    for (const x of [-8, -2, 4, 9]) g.add(at(mesh(new THREE.BoxGeometry(1.6, 0.08, 0.4), glow("#e6f0ff"), false), X + x, 5.95, -5));
    b.build(g);
  }

  // ================= BACK ROOM (swap table, rules, cash) =================
  private back() {
    const X = BACK, D = 8, g = this.room(X, 10, 3.8, D, lam("mo_backFloor", () => ({ map: carpet("mo_backCarpet", "#4a3d3a") })), lam("mo_backWall", () => ({ map: wallPaint("mo_backWallT", "#c9b48a", "#6a5a3a") })), "#2a2420"), b = new Batch();
    const [sx, sy, sz] = SWAP;
    b.add(boxGeo(V(sx - 1.0, sy - 0.05, sz - 0.6), V(sx + 1.0, sy, sz + 0.6), 0), col("swapTop", "#5a3b2a"));
    for (const dx of [-0.9, 0.9]) for (const dz of [-0.5, 0.5]) b.add(boxGeo(V(sx + dx - 0.04, 0, sz + dz - 0.04), V(sx + dx + 0.04, sy - 0.05, sz + dz + 0.04), 0), col("swapLeg", "#3a2416"));
    // sealed envelope on the table (with a slot window where the piece sits)
    const env = plane(0.42, 0.3, pic(ctex("mo_env", 840, 600, (gg) => {
      gg.fillStyle = "#e9dcbc"; gg.fillRect(0, 0, 840, 600); gg.strokeStyle = "#8a7550"; gg.lineWidth = 8; gg.strokeRect(4, 4, 832, 592);
      gg.beginPath(); gg.moveTo(4, 4); gg.lineTo(420, 300); gg.lineTo(836, 4); gg.stroke();
      gg.save(); gg.translate(600, 430); gg.rotate(-0.15); gg.strokeStyle = "#c0262f"; gg.lineWidth = 12; gg.strokeRect(-200, -60, 400, 120); gg.fillStyle = "#c0262f"; gg.font = '900 80px "Arial Black", Arial'; gg.textAlign = "center"; gg.textBaseline = "middle"; gg.fillText("SEALED", 0, 4); gg.restore();
      gg.fillStyle = "#3a2c1a"; gg.fillRect(110, 330, 200, 200);
    })));
    env.rotation.x = -Math.PI / 2; at(env, sx - 0.1, sy + 0.007, sz); env.rotation.x = -Math.PI / 2; g.add(env);
    // desk lamp
    g.add(at(cyl(0.12, 0.14, 0.03, col("lampBase", "#2b2e3a"), 16), sx + 0.7, sy + 0.015, sz - 0.35));
    g.add(at(cyl(0.015, 0.015, 0.5, col("lampArm", "#2b2e3a"), 8), sx + 0.7, sy + 0.27, sz - 0.35));
    g.add(at(mesh(new THREE.ConeGeometry(0.14, 0.16, 18, 1, true), col("lampShade", "#2f6a4a"), false), sx + 0.62, sy + 0.5, sz - 0.3));
    g.add(at(mesh(new THREE.SphereGeometry(0.05, 10, 8), glow("#fff2c4"), false), sx + 0.62, sy + 0.45, sz - 0.3));
    // game rules notice on the left wall area of the back wall
    const rules = plane(1.6, 2.08, pic(rulesTex())); at(rules, X - 2.6, 2.0, -D + 0.08); g.add(rules);
    // $ counter display on the back wall (right)
    const cnt = plane(2.8, 1.4, pic(this.counterTex.tex)); at(cnt, X + 1.7, 2.75, -D + 0.08); g.add(cnt);
    // cash piles (bundles appear over time)
    const bill = lam("mo_bundle", () => ({ map: ctex("mo_bundleT", 256, 128, (gg) => { gg.fillStyle = "#9fd08f"; gg.fillRect(0, 0, 256, 128); gg.fillStyle = "#e9f5e0"; gg.beginPath(); gg.ellipse(128, 64, 30, 40, 0, 0, 7); gg.fill(); gg.fillStyle = "#c9a24a"; gg.fillRect(100, 0, 56, 128); gg.fillStyle = "#1f5a2a"; gg.font = '900 34px "Arial Black", Arial'; gg.fillText("$100", 10, 40); }) }));
    for (let i = 0; i < 120; i++) {
      const ring = Math.floor(i / 24), k = i % 24, a = (k / 24) * Math.PI * 2 + ring;
      const r = 0.15 + 0.3 * (1 - ring / 5), y = 0.06 + ring * 0.12;
      const m = box(0.3, 0.11, 0.15, bill); at(m, X + 2.3 + Math.cos(a) * r * (1 + (k % 3) * 0.4), y, -5.2 + Math.sin(a) * r * (1 + (k % 2) * 0.5), a); this.cash.add(m);
    }
    g.add(this.cash);
    // a chair by the table
    b.add(boxGeo(V(sx - 1.6, 0, sz - 0.3), V(sx - 1.1, 0.48, sz + 0.2), 0), col("chair", "#6a4a30"));
    b.add(boxGeo(V(sx - 1.65, 0.48, sz - 0.3), V(sx - 1.58, 1.1, sz + 0.2), 0), col("chairBack", "#6a4a30"));
    b.build(g);
    g.add(at(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.05, 20), glow("#fff3d6"), false), X, 3.77, -3.5));
  }

  // ================= TV STUDIO =================
  private studio() {
    const X = STUDIO, D = 10, g = this.room(X, 18, 6.0, D, col("studioFloor", "#1f1a2a"), lam("mo_studioWM", () => ({ map: studioWall() })), "#120e18"), b = new Batch();
    const bd = plane(8, 4, pic(winnerBackdrop())); at(bd, X, 3.3, -D + 0.1); g.add(bd);
    for (let i = 0; i < 26; i++) {
      const u = i / 25, x = X - 4.2 + 8.4 * (i < 13 ? u * 2 : 1), y = i < 13 ? 5.45 : 5.45 - (u - 0.5) * 2 * 4.2;
      const m = new THREE.MeshBasicMaterial({ color: "#fff3b0" }); this.bulbs.push(m);
      g.add(at(mesh(new THREE.SphereGeometry(0.09, 10, 8), m, false), i < 13 ? x : X + 4.25, i < 13 ? 5.45 : y, -D + 0.25));
      if (i >= 13) { const m2 = new THREE.MeshBasicMaterial({ color: "#fff3b0" }); this.bulbs.push(m2); g.add(at(mesh(new THREE.SphereGeometry(0.09, 10, 8), m2, false), X - 4.25, y, -D + 0.25)); }
    }
    b.add(boxGeo(V(X - 5, 0, -D + 0.4), V(X + 5, 0.4, -4.0), 0), col("stage", "#3a1f5a"));
    b.add(boxGeo(V(X - 5.05, 0.4, -4.05), V(X + 5.05, 0.46, -3.95), 0), col("stageEdge", "#ffd23f"));
    // studio lights on stands + TV camera on a tripod (foreground right)
    for (const x of [-6.5, 6.5]) { g.add(at(cyl(0.04, 0.04, 2.6, col("stand", "#2a2a30"), 8), X + x, 1.3, -3.5)); const hd = cyl(0.3, 0.22, 0.5, col("lampHead", "#2a2a30"), 16); hd.rotation.x = Math.PI / 2.4; at(hd, X + x, 2.7, -3.4); hd.rotation.x = Math.PI / 2.4; g.add(hd); g.add(at(mesh(new THREE.CircleGeometry(0.26, 20), glow("#fffbe8"), false), X + x, 2.62, -3.12)); }
    const camG = new THREE.Group();
    for (const a of [0, 2.1, 4.2]) { const l = cyl(0.03, 0.03, 1.4, col("tripod", "#2a2a30"), 6); l.position.set(Math.cos(a) * 0.3, 0.65, Math.sin(a) * 0.3); l.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22); camG.add(l); }
    camG.add(at(box(0.5, 0.45, 0.9, col("tvcam", "#2b2e3a")), 0, 1.55, 0)); const lens = cyl(0.14, 0.16, 0.35, col("tvlens", "#14101a"), 16); lens.rotation.x = Math.PI / 2; at(lens, 0, 1.55, -0.6); lens.rotation.x = Math.PI / 2; camG.add(lens);
    camG.add(at(box(0.08, 0.08, 0.04, glow("#ff3b3b")), 0.18, 1.82, -0.2));
    at(camG, X + 3.4, 0, 1.2); g.add(camG);
    b.build(g);
  }

  // ================= FBI FIELD OFFICE =================
  private fbi() {
    const X = FBI, D = 9, g = this.room(X, 12, 3.8, D, lam("mo_fbiFloor", () => ({ map: carpet("mo_fbiCarpet", "#2a3040") })), lam("mo_fbiWall", () => ({ map: wallPaint("mo_fbiWallT", "#3a4458", "#262c3a") })), "#161a24"), b = new Batch();
    // evidence board (cork frame + drawn photos/strings)
    b.add(boxGeo(V(BOARD[0] - BOARD_W / 2 - 0.12, BOARD[1] - BOARD_H / 2 - 0.12, -D), V(BOARD[0] + BOARD_W / 2 + 0.12, BOARD[1] + BOARD_H / 2 + 0.12, -D + 0.06), 0), col("boardFrame", "#5a3b2a"));
    const bd = plane(BOARD_W, BOARD_H, pic(this.boardTex.tex)); at(bd, BOARD[0], BOARD[1], -D + 0.075); g.add(bd); void corkBoard;
    const fs = plane(2.4, 0.6, pic(signTex("mo_fbiSign", ["FBI FIELD OFFICE"], { bg: "#14213f", fg: "#e8c45a", w: 1000, h: 250, sizes: [110], shadow: false }))); at(fs, X - 0.7, 3.05, -D + 0.08); g.add(fs);
    // window with blinds (left)
    const win = plane(2.6, 1.8, pic(nightCity())); at(win, X - 4.6, 1.8, -D + 0.08); g.add(win);
    for (let i = 0; i < 12; i++) b.add(boxGeo(V(X - 5.9, 0.95 + i * 0.15, -D + 0.12), V(X - 3.3, 1.0 + i * 0.15, -D + 0.16), 0), col("blind", "#c9ced8"));
    // desk with lamp and phone (front centre)
    b.add(boxGeo(V(X - 1.6, 0, -4.2), V(X + 1.0, 0.76, -3.0), 0), col("fbiDesk", "#4a3a2a"));
    b.add(boxGeo(V(X - 1.65, 0.76, -4.25), V(X + 1.05, 0.8, -2.95), 0), col("fbiDeskTop", "#2b2420"));
    for (let i = 0; i < 4; i++) b.add(boxGeo(V(X - 1.3 + i * 0.03, 0.8 + i * 0.012, -3.9), V(X - 0.8 + i * 0.03, 0.81 + i * 0.012, -3.5), 0), col("file" + (i % 2), i % 2 ? "#e9dcbc" : "#c9b48a"));
    g.add(at(cyl(0.1, 0.12, 0.03, col("fLampB", "#2b2e3a"), 16), X + 0.7, 0.815, -3.9));
    g.add(at(cyl(0.012, 0.012, 0.42, col("fLampA", "#2b2e3a"), 8), X + 0.7, 1.03, -3.9));
    g.add(at(mesh(new THREE.ConeGeometry(0.13, 0.15, 18, 1, true), col("fLampS", "#2f6a4a"), false), X + 0.62, 1.22, -3.82));
    this.lamp = new THREE.MeshBasicMaterial({ color: "#fff2c4" }); g.add(at(mesh(new THREE.SphereGeometry(0.045, 10, 8), this.lamp, false), X + 0.62, 1.18, -3.82));
    // phone: base + handset (handset jiggles while ringing)
    g.add(at(box(0.24, 0.07, 0.2, col("phoneB", "#1c1f26")), X - 0.5, 0.835, -3.45));
    g.add(at(box(0.16, 0.012, 0.1, col("phoneKeys", "#5a6478")), X - 0.5, 0.876, -3.4));
    const hs = box(0.26, 0.05, 0.06, col("handset", "#1c1f26")); this.handset.add(hs);
    for (const dx of [-0.12, 0.12]) this.handset.add(at(box(0.06, 0.06, 0.08, col("handset", "#1c1f26")), dx, -0.02, 0));
    at(this.handset, X - 0.5, 0.9, -3.5); g.add(this.handset);
    b.build(g);
  }

  // ================= JAIL =================
  private jail() {
    const X = JAIL, g = this.room(X, 10, 4.2, 7, col("jailFloor", "#7a7f8c"), lam("mo_jailWall", () => ({ map: wallPaint("mo_jailWallT", "#b9bec8", "#7a8090") })), "#2b3040"), b = new Batch();
    b.add(boxGeo(V(X - 2.6, 0, -6.8), V(X + 2.6, 0.5, -6.0), 0), col("bench", "#6c7584"));
    b.add(boxGeo(V(X + 1.0, 2.4, -7.0 + 0.01), V(X + 1.6, 2.8, -7.0 + 0.04), 0), col("jailWin", "#1c2340"));
    const bar = col("bars", "#3a3d47");
    for (let k = 0; k < 9; k++) g.add(at(cyl(0.045, 0.045, 3.6, bar, 8), X - 3.6 + k * 0.32, 1.8, -2.4));
    for (const y of [0.3, 3.5]) g.add(at(box(2.9, 0.1, 0.1, bar), X - 2.32, y, -2.4));
    for (let k = 0; k < 8; k++) this.cellDoor.add(at(cyl(0.045, 0.045, 3.6, bar, 8), k * 0.32, 1.8, 0));
    for (const y of [0.3, 1.8, 3.5]) this.cellDoor.add(at(box(2.4, 0.1, 0.1, bar), 1.12, y, 0));
    at(this.cellDoor, X - 0.6, 0, -2.25); g.add(this.cellDoor);
    for (let k = 0; k < 4; k++) g.add(at(cyl(0.045, 0.045, 3.6, bar, 8), X + 2.0 + k * 0.32, 1.8, -2.4));
    b.add(boxGeo(V(X - 3.7, 3.55, -2.5), V(X + 3.1, 4.2, -2.3), 0), col("cellTop", "#3a3d47"));
    b.build(g);
    g.add(at(mesh(new THREE.BoxGeometry(1.0, 0.06, 0.3), glow("#e6f0ff"), false), X, 4.15, -4.5));
    void quad;
  }
}
