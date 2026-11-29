// The modern fake investment app on the phone (made-up name "MOONVEST"): "GUARANTEED" returns, a rocket chart, coins.
import { DynTex } from "../silver/places";

export const drawApp = (d: DynTex, t: number) => {
  const k = Math.floor(t * 4) % 2, pct = 300 + Math.floor(Math.max(0, t - 71.3) * 40);
  d.set(`app${k}_${Math.min(pct, 999)}`, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "#1a0f3a"); bg.addColorStop(1, "#3a1460"); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#c9d3e6"; g.font = "700 30px Arial"; g.textAlign = "left"; g.fillText("9:41", 30, 40); g.textAlign = "right"; g.fillText("100%", w - 30, 40); g.textAlign = "center";
    g.fillStyle = "#ffd72e"; g.font = '900 66px "Arial Black", Arial'; g.fillText("MOONVEST", w / 2, 140);
    g.fillStyle = k ? "#5cf5a6" : "#3fdc8a"; g.beginPath(); g.roundRect(40, 210, w - 80, 120, 30); g.fill();
    g.fillStyle = "#0b1226"; g.font = '900 52px "Arial Black", Arial'; g.fillText("GUARANTEED", w / 2, 252); g.font = '900 44px "Arial Black", Arial'; g.fillText(`+${Math.min(pct, 999)}% RETURNS`, w / 2, 302);
    // rocket chart
    g.strokeStyle = "#5cf5a6"; g.lineWidth = 12; g.lineJoin = "round"; g.beginPath();
    for (let i = 0; i <= 20; i++) { const x = 60 + (i / 20) * (w - 120), y = 760 - 330 * (i / 20) ** 2.6 - 18 * Math.sin(i * 1.7); i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.font = "90px Arial"; g.fillText("🚀", w - 90, 410);
    // coins
    for (let i = 0; i < 4; i++) { const cx = 110 + i * 110, cy = 880; g.fillStyle = "#e8b33a"; g.beginPath(); g.arc(cx, cy, 44, 0, 7); g.fill(); g.strokeStyle = "#8a5a10"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#8a5a10"; g.font = '900 40px "Arial Black", Arial'; g.fillText("M", cx, cy + 2); }
    g.fillStyle = k ? "#ff4fd8" : "#ff7ae4"; g.beginPath(); g.roundRect(60, 960, w - 120, 90, 45); g.fill(); g.fillStyle = "#ffffff"; g.font = '900 42px "Arial Black", Arial'; g.fillText("INVEST NOW", w / 2, 1006);
  });
};
