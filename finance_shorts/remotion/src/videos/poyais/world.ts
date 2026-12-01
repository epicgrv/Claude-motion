// Poses the Poyais world for frame f: camera, camera-relative sun (frozen per shot), sky/fog, the rising / sinking dream city,
// the fake app, gold glints, the ship, and the cast / effect cards from cast.ts.
import * as THREE from "three";
import { TONE, CHAR, untone } from "../bridge/shade";
import { LIGHTS, LOOK } from "../bridge/lights";
import { NOINK } from "../bridge/ink";
import { cloudHD } from "../bridge/paint";
import { Pool, Actor, Fx } from "../bridge/cast";
import { Sets, PARA, HARB, JUNG, VEN } from "./sets";
import { goldPos } from "./city";
import { FPS, Shot, camAt, shotAt, CRUMBLE_T, PRINT_T } from "./story";
import { drawApp } from "./screens";
import { stage } from "./cast";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** where each shot happens (for cloud placement) */
const centre = (id: number): [number, number] => ((id >= 5 && id <= 8 && id !== 6) || id === 30 || id === 31 ? [PARA, 0] : id === 14 || id === 15 ? [HARB, 0] : (id >= 16 && id <= 20) || id === 26 || id === 43 || id === 44 ? [JUNG, 0] : id === 23 ? [VEN, 0] : [0, 0]);

const GLINT = new THREE.Color("#fff3b0");
export class World {
  root = new THREE.Group();
  sets = new Sets();
  private pool = new Pool();
  private actors: Actor[] = [];
  private fxs: Fx[] = [];
  private sun: THREE.DirectionalLight; private hemi: THREE.HemisphereLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#bccbec", 25, 420);
  private sunCache = new Map<number, THREE.Vector3>();
  private shadowR = new Map<number, number>();
  private clouds: THREE.Mesh[] = [];
  private cloudMaps: Record<"day" | "golden", THREE.Texture[]>;
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    R.add(this.sets.root);
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.5);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    R.add(this.hemi, this.sun, this.sun.target);
    this.cloudMaps = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.3, d = 560 + (i % 3) * 70, w = 130 + (i % 4) * 30;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 40, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK);
      this.clouds.push(m); R.add(m);
    }
  }

  private shotSun(s: Shot) {
    let v = this.sunCache.get(s.id);
    if (v) return v;
    let fx = 0, fz = 0;
    for (let f = Math.ceil(s.s * FPS); f < s.e * FPS; f += 3) {
      const c = camAt(f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1;
      fx += x / n; fz += z / n;
    }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    const L = LIGHTS[s.light];
    const az = THREE.MathUtils.degToRad(s.sunAz ?? (s.light === "golden" ? 35 : 125)), el = THREE.MathUtils.degToRad(s.sunEl ?? (s.light === "golden" ? 14 : L.el));
    const hx = fx * Math.cos(az) - fz * Math.sin(az), hz = fz * Math.cos(az) + fx * Math.sin(az);
    v = new THREE.Vector3(hx * Math.cos(el), Math.sin(el), hz * Math.cos(el)).normalize();
    this.sunCache.set(s.id, v);
    return v;
  }
  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(t), L = LIGHTS[s.light], K = LOOK[s.light];
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const focus = V(...c.look), dist = cam.position.distanceTo(focus);
    const sunDir = this.shotSun(s);
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    // stable shadows: the shadow area is fixed per shot (from the shot's first frame) and its centre snaps to the
    // shadow-map texel grid, so moving cameras no longer make shadow edges / dark roofs shimmer or flicker
    let Rr = this.shadowR.get(s.id);
    if (Rr === undefined) { const c0 = camAt(Math.ceil(s.s * FPS)); Rr = THREE.MathUtils.clamp(Math.hypot(c0.pos[0] - c0.look[0], c0.pos[1] - c0.look[1], c0.pos[2] - c0.look[2]) * 1.3 + 6, 8, 70); this.shadowR.set(s.id, Rr); }
    const texel = (2 * Rr) / 2048, sf = focus.clone();
    sf.set(Math.round(sf.x / texel) * texel, Math.round(sf.y / texel) * texel, Math.round(sf.z / texel) * texel);
    this.sun.position.copy(sf).addScaledVector(sunDir, 220); this.sun.target.position.copy(sf);
    const sc = this.sun.shadow.camera;
    sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); // night interiors: warmer, less blue shade so cast shadows read as shadows, not blue puddles
    if (s.light === "golden") { TONE.uShadeCol.value.set(0.2, 0.17, 0.21); TONE.uShadeLift.value.set(0.05, 0.05, 0.09); }
    else { TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift); }
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg));
    su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear + 40; this.fog.far = L.fogFar + 260;
    scene.fog = this.fog; scene.background = null;
    for (let i = 0; i < this.clouds.length; i++) {
      const [cx, cz] = centre(s.id), a = (i / 10) * Math.PI * 2 + 0.3, d = 560 + (i % 3) * 70;
      const m = this.clouds[i]; m.position.x = cx + Math.cos(a) * d; m.position.z = cz + Math.sin(a) * d;
      m.lookAt(cam.position.x, m.position.y, cam.position.z);
      (m.material as THREE.MeshBasicMaterial).map = this.cloudMaps[s.light][i % 4];
    }
    this.poseProps(t, s.id);
    // ---- cast ----
    const right = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const st = stage(s.id, t, s.s, s.light, { pos: cam.position, right, sun: sunDir });
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    const used: Actor[] = [];
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0);
      a.mesh.scale.set(sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
      used.push(a);
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    const fused: Fx[] = [];
    for (const p of st.fx) {
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y, p.z), Math.max(p.w, p.h)))) continue;
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw);
      e2.use(!!p.soft); e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0);
      else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
      e2.mesh.renderOrder = p.flat ? 0.5 : 2;
      fused.push(e2);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (const a of used) a.bind();
    for (const e2 of fused) e2.bind();
    return focus;
  }

  private poseProps(t: number, id: number) {
    const S = this.sets;
    // HOOK: the dream city stands on the map, then crumbles and sinks while jungle grows in its place
    const back = (u: number) => { const x = Math.min(1, Math.max(0, u)), c = 1.5; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };
    let k = 1, jk = 0;
    if (id === 1) { k = t < CRUMBLE_T ? 1 : Math.max(0.001, 1 - ((t - CRUMBLE_T) / 0.45) ** 1.5); jk = Math.max(0, back((t - CRUMBLE_T - 0.12) / 0.5)); }
    else if (id === 46 || id === 45) { k = 0.001; jk = 0; }
    else if (id === 24 || id === 25) { k = 0.001; jk = 0; }
    S.mini.scale.set(1, k, 1); S.mini.visible = k > 0.002;
    S.mini.rotation.z = id === 1 && t > CRUMBLE_T ? 0.06 * Math.sin((t - CRUMBLE_T) * 30) * (1 - k) : 0;
    const js = S.miniJungle.userData.s as number; S.miniJungle.scale.set(js, Math.max(0.001, js * jk), js); S.miniJungle.visible = jk > 0.01;
    // the printing press stamps (shot 11) and the stack of fresh notes grows
    const press = id === 11 && t >= PRINT_T ? ((t - PRINT_T) % 0.55) / 0.55 : 1;
    S.platen.position.y = 1.5 - 0.42 * (press < 0.3 ? Math.sin((press / 0.3) * Math.PI) : 0);
    const shown = id === 11 ? Math.min(14, Math.max(2, Math.floor((t - 27.0) * 6))) : 14;
    S.noteStack.children.forEach((c, i) => (c.visible = i < shown));
    S.phoneMap.visible = id === 24 || id === 25;
    S.wreck.visible = id === 20 || id === 44;
    S.shipAway.position.z = 70 + (id === 44 ? (t - 51.95) * 3 : 0); S.shipAway.position.y = -1.42 + 0.1 * Math.sin(t * 1.4);
    if (id === 24 || id === 25 || id === 26) drawApp(S.appTex, t);
    // the river flows toward +z and carries the gold
    if (S.waterMat.map) S.waterMat.map.offset.y = -t * 0.18;
    S.gold.forEach((m, i) => { const [x, y, z] = goldPos(i, t); m.position.set(PARA + x, y, z); m.rotation.set(0.3 * Math.sin(t * 1.3 + i), t * 0.9 + i * 2, 0.3 * Math.cos(t + i)); });
    // gold nuggets twinkle
    // smooth glint (no hard on/off switch, which reads as flicker)
    S.goldGlints.forEach((m, i) => { const k = Math.max(0, Math.sin(t * 2.2 + i * 1.7)) ** 6; (m.material as THREE.MeshBasicMaterial).color.set(i % 3 ? "#ffb400" : "#ffd84a").lerp(GLINT, k * 0.6).multiplyScalar(1.2 + 0.25 * k); });
    // the ship sails off (shot 14) / sails on the open sea (shot 15)
    S.ship.position.x = HARB + 4 + (id === 14 ? Math.max(0, t - 39.6) * 2.0 : 0);
    S.shipSea.position.x = HARB + 40 + (id === 15 ? (t - 42.4) * 1.5 : 0); S.shipSea.position.y = -1.42 + 0.12 * Math.sin(t * 1.6); S.shipSea.rotation.z = 0.03 * Math.sin(t * 1.3);
  }
}
