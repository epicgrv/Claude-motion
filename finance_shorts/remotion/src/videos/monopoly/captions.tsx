// Prize-game text layer (same system as Silver Thursday v2 / Glitch): style A captions (classic multi-word), hook headline, banners.
//  - captions: ONE clean premium font (Montserrat 900, uppercase), white with a thin dark outline + soft shadow,
//    no tilt, no blur, no curvy italic. Key words turn solid yellow, money gets a green pill, "negative" words a red line.
//  - two modes: "multi" (2-4 words, up to 2 lines) and "single" (one big word at a time).
//  - captions sit in the lower safe zone (default 76 % from the top) and move lower where a shot has important text.
//  - banners (BANKRUPT, $1.1 BILLION LOAN, ...) are screen-space labels in a fixed top zone, always fully inside the frame.
import React from "react";
import { AbsoluteFill } from "remotion";
import { LINES, Word } from "./vo";
import { STAMPS } from "./story";
import "@fontsource/montserrat/800.css";
import "@fontsource/montserrat/900.css";

const SANS = '"Montserrat", "Arial Black", sans-serif';
const INK = "#140c18";
export type CapMode = "multi" | "single" | "auto";
type Look = "classic" | "neon" | "boxed";
/** sample (step 5): which caption look plays when */
const styleAt = (t: number): { kind: "multi" | "single"; look: Look } => { void t; return { kind: "multi", look: "classic" }; }; // user picked style A

type Kind = "money" | "accent" | "scratch" | "small" | "normal";
const YEAR = /^(19\d\d|20\d\d|\d+(st|nd|rd|th)|12)[.,]?$/i;
const MONEY = /\$|million|billion|dollars/i;
const ACCENT = /nobody|win|prizes|monopoly|anyone|guarding|winning|stealing|jerry|jacobson|cop|security|chief|printer|sealed|escorted|untouchable|looking|swapped|real|winner|pocket|normal|claim|sold|friends|family|strangers|lucky|cut|fbi|anonymous|phone|call|one|man|prison|peel|sticker|piece/i;
const SCRATCH = /^stealing[.,]?$/i;
const SMALL = /^(a|an|the|to|of|at|for|and|in|is|he|it|so|but|with|on|we|do|was|his|him|be|by|that's|what|who|this|plus|two)[.,!?…]*$/i;
const kindOf = (w: string): Kind => (YEAR.test(w) ? "normal" : MONEY.test(w) ? "money" : SCRATCH.test(w) ? "scratch" : ACCENT.test(w) ? "accent" : SMALL.test(w) ? "small" : "normal");

/** glue number pieces split by the transcriber ("$700" ",000") */
const glue = (ws: Word[]) => {
  const out: Word[] = [];
  for (const w of ws) { const p = out[out.length - 1]; if (p && /^[,.%-]/.test(w.w)) out[out.length - 1] = { w: p.w + w.w, s: p.s, e: w.e }; else out.push({ ...w }); }
  return out;
};
const WORDS: Word[] = LINES.flatMap((l) => glue(l.words));
type Chunk = { words: Word[]; s: number; e: number };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  for (const l of LINES) {
    const ws = glue(l.words); let cur: Word[] = [];
    const flush = () => { if (cur.length) out.push({ words: cur, s: cur[0].s, e: cur[cur.length - 1].e }); cur = []; };
    ws.forEach((w, i) => { const prev = ws[i - 1]; if (cur.length && (cur.length >= 3 || (prev && w.s - prev.e > 0.3) || /[.,?!…]$/.test(prev?.w ?? ""))) flush(); cur.push(w); });
    flush();
  }
  out.forEach((c, i) => { const n = out[i + 1]; c.e = n ? Math.min(n.s, c.e + 0.4) : c.e + 0.6; });
  return out;
})();
const clean = (w: string) => w.replace(/[,]$/, "").replace(/^\$24$/, "$24").toUpperCase();
const easeOut = (u: number) => 1 - (1 - Math.min(1, Math.max(0, u))) ** 2;
const backOut = (u: number) => { const x = Math.min(1, Math.max(0, u)), c = 1.6; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2; };

/** caption height (top of the caption block, % of frame) per moment: lower where a shot shows important text */
const LOW: [number, number][] = [[3.3, 6.35], [44.31, 50]];
const capTop = (t: number) => (LOW.some(([a, b]) => t >= a && t < b) ? 82 : 76);

const OUTLINE = `0 0 2px ${INK}, 0 0 2px ${INK}, 0 0 3px ${INK}`;
const SHADOW = "0 6px 14px rgba(0,0,0,0.55)";
let LOOK: Look = "classic";
const wordStyle = (k: Kind, size: number, cur: boolean): React.CSSProperties => LOOK === "neon" ? ({
  fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -1, lineHeight: 1.05, color: k === "accent" ? "#3ef0ff" : k === "money" ? "#5cf5a6" : "#ffffff",
  WebkitTextStroke: `${Math.round(size / 16)}px #1a0f2e`, paintOrder: "stroke fill",
  textShadow: k === "accent" ? "0 0 18px rgba(62,240,255,0.9), 0 0 40px rgba(255,79,216,0.6)" : `0 0 16px rgba(255,79,216,${cur ? 0.9 : 0.5}), ${SHADOW}`,
}) : ({
  fontFamily: SANS, fontWeight: 900, fontSize: size, letterSpacing: -1, lineHeight: 1.05, color: k === "accent" ? "#ffd72e" : "#ffffff",
  WebkitTextStroke: LOOK === "boxed" ? "0px" : `${Math.round(size / 14)}px ${INK}`, paintOrder: "stroke fill", textShadow: LOOK === "boxed" ? "none" : `${SHADOW}${cur ? ", 0 0 22px rgba(255,215,46,0.45)" : ""}`,
});
const WordView: React.FC<{ w: Word; t: number; size: number; cur: boolean; out: number }> = ({ w, t, size, cur, out }) => {
  const k = kindOf(w.w), age = t - (w.s - 0.05);
  const sz = k === "small" ? size * 0.72 : size;
  if (age < 0) return <span style={{ ...wordStyle(k, sz, false), opacity: 0, margin: "0 12px" }}>{clean(w.w)}</span>;
  const sc = 0.7 + 0.3 * backOut(age / 0.22) + (cur ? 0.04 : 0);
  const wrap: React.CSSProperties = { display: "inline-block", position: "relative", whiteSpace: "nowrap", margin: "0 12px", opacity: easeOut(age / 0.12) * (1 - out), transform: `scale(${sc})` };
  if (k === "money") {
    const wipe = easeOut((age - 0.06) / 0.18);
    return (
      <span style={{ ...wrap, padding: "4px 22px" }}>
        <span style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${100 * wipe}%`, background: "#22c36e", borderRadius: 18, border: `5px solid ${INK}`, boxShadow: SHADOW }} />
        <span style={{ ...wordStyle(k, sz, false), position: "relative", color: "#ffffff" }}>{clean(w.w)}</span>
      </span>
    );
  }
  if (k === "scratch") {
    const scr = easeOut((age - 0.2) / 0.18);
    return (
      <span style={wrap}>
        <span style={wordStyle(k, sz, cur)}>{clean(w.w)}</span>
        <span style={{ position: "absolute", left: "-3%", top: "46%", height: Math.round(sz / 7), width: `${106 * scr}%`, background: "#ff3b3b", borderRadius: 8, boxShadow: `0 0 0 4px ${INK}` }} />
      </span>
    );
  }
  return <span style={wrap}><span style={wordStyle(k, sz, cur)}>{clean(w.w)}</span></span>;
};

export const Captions: React.FC<{ t: number; mode?: CapMode }> = ({ t, mode = "auto" }) => {
  const st = mode === "auto" ? styleAt(t) : { kind: mode, look: "classic" as Look };
  LOOK = st.look; mode = st.kind;
  const top = `${capTop(t)}%`;
  if (mode === "single") {
    const i = WORDS.findIndex((w, k) => t >= w.s - 0.05 && t < Math.min((WORDS[k + 1]?.s ?? w.e + 0.5) - 0.05, w.e + 0.5));
    if (i < 0) return null;
    return (
      <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top }}>
        <WordView key={i} w={WORDS[i]} t={t} size={124} cur={false} out={0} />
      </AbsoluteFill>
    );
  }
  if (t >= STAMPS[0] - 0.1 && t < 18.51) return null; // the stamps carry these words
  const c = CHUNKS.find((k) => t >= k.s - 0.06 && t < k.e);
  if (!c) return null;
  const out = Math.min(1, Math.max(0, (t - (c.e - 0.12)) / 0.12));
  const len = (ws: Word[]) => ws.reduce((a, w) => a + clean(w.w).length, 0) + ws.length - 1;
  let lines: Word[][] = c.words.length <= 2 ? [c.words] : [c.words.slice(0, 2), c.words.slice(2)];
  if (lines.some((l) => l.length > 1 && len(l) > 15)) lines = c.words.length === 2 ? [[c.words[0]], [c.words[1]]] : [c.words.slice(0, 1), c.words.slice(1)];
  let idx = 0;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", maxWidth: 980 }}>
        {lines.map((ln, li) => (
          <div key={li} style={{ display: "flex", justifyContent: "center", alignItems: "center", margin: LOOK === "boxed" ? "6px 0" : "4px 0",
            ...(LOOK === "boxed" ? { background: "rgba(14,10,20,0.88)", borderRadius: 22, padding: "8px 14px", boxShadow: "0 8px 20px rgba(0,0,0,0.35)" } : {}) }}>
            {ln.map((w) => { const i = idx++; const nxt = c.words[i + 1]; const cur = t >= w.s - 0.05 && (!nxt || t < nxt.s - 0.05); return <WordView key={i} w={w} t={t} size={92} cur={cur} out={out} />; })}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** on-screen hook headline (from frame 1): "HE GUARDED $1,000,000 PIECES" then, on "was stealing them", "...AND STOLE THEM" */
export const HookTitle: React.FC<{ t: number }> = ({ t }) => {
  if (t > 3.3) return null;
  const SW = 1.93; // "was stealing them"
  const a = (d: number) => easeOut((t - d) / 0.18);
  const st = (d: number, size: number, color: string, fade: number): React.CSSProperties => ({
    display: "inline-block", opacity: a(d) * fade, transform: `translateY(${24 * (1 - a(d))}px) scale(${0.85 + 0.15 * a(d)})`,
    fontFamily: SANS, fontWeight: 900, fontSize: size, color, letterSpacing: -1.5, WebkitTextStroke: `${Math.round(size / 13)}px ${INK}`, paintOrder: "stroke fill", textShadow: SHADOW, whiteSpace: "nowrap",
  });
  const f1 = 1 - Math.min(1, Math.max(0, (t - (SW - 0.08)) / 0.1)), f2 = 1 - Math.min(1, Math.max(0, (t - 3.12) / 0.18));
  // the "STOLE" slam: overshoot + a short shake
  const k = t - SW, slam = k < 0 ? 0 : k < 0.12 ? 1.9 - 0.9 * (k / 0.12) : 1, shake = k > 0 && k < 0.35 ? 10 * Math.sin(k * 90) * (1 - k / 0.35) : 0;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: "7%" }}>
      {t < SW ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.04 }}>
          <span style={st(-0.2, 84, "#ffffff", f1)}>HE GUARDED</span>
          <span style={st(-0.1, 132, "#5cf5a6", f1)}>$1,000,000</span>
          <span style={st(0.35, 84, "#ffffff", f1)}>PIECES...</span>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1.04, transform: `translateX(${shake}px)` }}>
          <span style={st(SW, 92, "#ffffff", f2)}>...AND STOLE</span>
          <span style={{ ...st(SW, 170, "#ff3b3b", f2), transform: `scale(${slam})` }}>THEM</span>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------------- banners (screen space, top safe zone) ----------------
type Banner = { s: number; e: number; text: string; bg: string; fg?: string; sub?: string; subCols?: [string, string]; y?: number };
export const BANNERS: Banner[] = [
  { s: 3.45, e: 6.3, text: "1989 → 2001", bg: "#14213f" },
  { s: 9.85, e: 12.86, text: "JERRY JACOBSON", sub: "EX-COP • SECURITY CHIEF", subCols: ["#3f6fb5", "#b3242f"], bg: "#14213f" },
  { s: 14.11, e: 16.01, text: "$1,000,000 PIECES", bg: "#1f8f4e" },
  { s: 35.51, e: 37.81, text: "FBI • 2001", bg: "#14213f" },
  { s: 42.81, e: 44.31, text: "3 YEARS IN PRISON", bg: "#d62f3a" },
];
export const Banners: React.FC<{ t: number }> = ({ t }) => {
  const b = BANNERS.find((k) => t >= k.s && t < k.e);
  if (!b) return null;
  const age = t - b.s, sc = 0.6 + 0.4 * backOut(age / 0.2), op = easeOut(age / 0.1) * (1 - Math.min(1, Math.max(0, (t - (b.e - 0.12)) / 0.12)));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: `${b.y ?? 10}%` }}>
      <div style={{ transform: `scale(${sc})`, opacity: op, background: b.bg, border: `6px solid ${INK}`, borderRadius: 26, padding: b.sub ? "16px 40px 20px" : "14px 40px",
        boxShadow: "0 10px 0 rgba(20,12,24,0.9), 0 18px 30px rgba(0,0,0,0.35)", maxWidth: 940, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: b.text.length > 16 ? 64 : 80, lineHeight: 1.05, color: b.fg ?? "#ffffff", letterSpacing: -1 }}>{b.text}</div>
        {b.sub ? <div style={{ display: "flex", justifyContent: "center", gap: 18, marginTop: 10 }}>{b.sub.split("•").map((x, i) => <span key={i} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, lineHeight: 1, color: "#ffffff", background: b.subCols ? b.subCols[i] : i ? "#d62f3a" : "#1f8f4e", borderRadius: 14, padding: "8px 18px", whiteSpace: "nowrap" }}>{x.trim()}</span>)}</div> : null}
      </div>
    </AbsoluteFill>
  );
};

/** SEALED / ESCORTED / UNTOUCHABLE: red rubber stamps that slam onto the screen one after another */
const STAMP_TXT: [string, number, number][] = [["SEALED", -7, 30], ["ESCORTED", 5, 44], ["UNTOUCHABLE", -4, 58]];
export const Stamps: React.FC<{ t: number }> = ({ t }) => {
  if (t < STAMPS[0] || t >= 18.51) return null;
  const fade = 1 - Math.min(1, Math.max(0, (t - 18.31) / 0.2));
  return (
    <AbsoluteFill>
      {STAMP_TXT.map(([txt, rot, top], i) => {
        const age = t - STAMPS[i]; if (age < 0) return null;
        const sc = age < 0.1 ? 2.2 - 1.2 * (age / 0.1) : 1, op = Math.min(1, age / 0.05) * fade;
        return (
          <div key={i} style={{ position: "absolute", left: 0, right: 0, top: `${top}%`, display: "flex", justifyContent: "center" }}>
            <div style={{ transform: `rotate(${rot}deg) scale(${sc})`, opacity: op, border: "12px solid #e0262f", borderRadius: 22, padding: "6px 34px",
              fontFamily: SANS, fontWeight: 900, fontSize: txt.length > 9 ? 104 : 124, letterSpacing: 2, color: "#e0262f", background: "rgba(255,246,236,0.82)",
              boxShadow: "0 10px 26px rgba(0,0,0,0.4)" }}>{txt}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
