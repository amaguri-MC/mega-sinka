/* 箱モデルの描画。16単位 = 1ブロック、+Y上、+Z正面、テクスチャは1単位=1px */
"use strict";
const D2R = Math.PI / 180;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

/* ---------- 乱数・色 ---------- */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hash2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function vnoise(x, y, s) { const X = Math.floor(x), Y = Math.floor(y), f = x - X, g = y - Y, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); const m = (p, q, r) => p + (q - p) * r; return m(m(hash2(X, Y, s), hash2(X + 1, Y, s), a), m(hash2(X, Y + 1, s), hash2(X + 1, Y + 1, s), a), b); }
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
function toHsl([r, g, b]) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; let h = 0; if (d) { h = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; } return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
function toRgb([h, s, l]) { h = ((h % 360) + 360) % 360; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2; const t = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return t.map(v => Math.round((v + m) * 255)); }
/* 7段階の色。暗部は青寄り、明部は黄寄りに色相をずらす */
function ramp(h) { const [H, S, L] = toHsl(hex(h)); const out = []; for (let i = 0; i < 7; i++) { const k = (i - 3) / 3; const toward = k < 0 ? 250 : 50; let d = ((toward - H + 540) % 360) - 180; out.push(toRgb([H + clamp(d, -60, 60) * Math.abs(k) * .22, clamp(S * (1 + (k < 0 ? .12 : -.1) * Math.abs(k)), 0, 1), clamp(L * (1 + k * .62) + (k > 0 ? k * .07 : 0), .02, .97)])); } return out; }
const pick = (r, i) => r[clamp(Math.round(i), 0, 6)];
const edge = (u, v, w, h) => u === 0 || v === 0 || u === w - 1 || v === h - 1;

/* ---------- 素材：(u,v,w,h,面,乱数,種) → [r,g,b,発光] / null=透明 ---------- */
const Mat = {
  skin(c, o = {}) { const r = ramp(c); return (u, v, w, h, f, R, s) => { let i = 3.5 - 1.5 * v / Math.max(h - 1, 1) + (vnoise(u / 2.5, v / 2.5, s) - .5) * 2.6 + (R() - .5) * .7; if (edge(u, v, w, h) && w > 3 && h > 3) i -= .7; return [...pick(r, i), 0]; }; },
  /* うろこ：半分ずつずれた下向きの山形 */
  scale(c) { const r = ramp(c); return (u, v, w, h, f, R, s) => { const row = Math.floor(v / 4), a = u + (row % 2) * 3, x = a % 6, y = v % 4, d = x < 3 ? 2 - x : x - 3; let i = 3.1 - 1.1 * v / h + (hash2(Math.floor(a / 6), row, s) - .5) * 1.7 + (R() - .5) * .4; if (y + d > 4) i -= 1.8; else if (y + d === 4) i -= .8; else if (y === 0 && d < 2) i += .9; else if (d === 0) i += .35; return [...pick(r, i), 0]; }; },
  belly(c) { const r = ramp(c); return (u, v, w, h, f, R) => { const y = v % 5; let i = 3.4 + (R() - .5) * .8; if (y === 0) i += 1; if (y === 4) i -= 1.8; if (u === 0 || u === w - 1) i -= 1; return [...pick(r, i), 0]; }; },
  metal(c, trim) {
    const r = ramp(c), t = trim ? ramp(trim) : null; return (u, v, w, h, f, R, s) => {
      const m = Math.min(w, h), tl = u === 0 || v === 0, br = u === w - 1 || v === h - 1;
      if (t && m >= 5 && (tl || br)) return [...pick(t, br ? 2 : 4.6 + (R() - .5)), 0];
      let i = 3.7 - 1.7 * v / Math.max(h, 1) + (vnoise(u / 5, v / 1.5, s) - .5) * 1.5;
      const p = t && m >= 5 ? 1 : 0;
      if (m >= 3) { if (u === p || v === p) i += 1.4; if (u === w - 1 - p || v === h - 1 - p) i -= 1.5; }
      if (m >= 9) { const a = u === p + 2 || u === w - 3 - p, b = v === p + 2 || v === h - 3 - p; if (a && b) i = 6; if ((u === p + 3 || u === w - 2 - p) && (v === p + 3 || v === h - 2 - p)) i = 1; }
      if (w >= 18 && h >= 7 && u === (w >> 1)) i = 1; if (w >= 18 && h >= 7 && u === (w >> 1) + 1) i += 1;
      if (h >= 22 && w >= 7 && v === (h >> 1)) i = 1;
      if (R() < .012) i += 1.5; return [...pick(r, i), 0];
    };
  },
  glow(c) { const a = hex(c); return (u, v, w, h) => { const d = Math.max(Math.abs((u + .5) / w - .5), Math.abs((v + .5) / h - .5)) * 2, k = clamp(1.05 - d, 0, 1) * (Math.min(w, h) < 3 ? .18 : Math.min(w, h) < 5 ? .5 : 1); return [...a.map(x => Math.round(x + (255 - x) * k * .85)), 1]; }; },
  vent(c, g) { const r = ramp(c), a = hex(g); return (u, v, w, h, f, R) => edge(u, v, w, h) ? [...pick(r, 3.6 + (R() - .5)), 0] : v % 3 === 1 ? [...a, 1] : [...pick(r, 1), 0]; },
  pod(c, g) { const r = ramp(c), a = hex(g); return (u, v, w, h, f, R) => { if (edge(u, v, w, h)) return [...pick(r, v === 0 ? 5 : 2.5), 0]; const x = (u - 1) % 4, y = (v - 1) % 4; if (f !== 'f') return [...pick(r, 3 + (R() - .5)), 0]; return x < 3 && y < 3 ? (x === 1 && y === 1 ? [255, 255, 255, 1] : [...a, 1]) : [...pick(r, 1.5), 0]; }; },
  fur(c, c2) { const r = ramp(c), q = c2 ? ramp(c2) : r; return (u, v, w, h, f, R, s) => { const len = 3 + Math.floor(hash2(u, 1, s) * 3), y = (v + Math.floor(hash2(u, 7, s) * 5)) % len; let i = 3.5 - 1.3 * v / h + (vnoise(u / 3, v / 5, s) - .5) * 2.2; if (y === len - 1) i -= .8; else if (y === 0) i += .4; const low = v > h * (.68 + .22 * hash2(u >> 1, 3, s)); return [...pick(low ? q : r, i), 0]; }; },
  cloth(c, o = {}) { const r = ramp(c), t = o.trim ? ramp(o.trim) : null; return (u, v, w, h, f, R, s) => { if (o.torn && v > h - 1 - Math.floor(hash2(Math.floor(u / 2), 5, s) * o.torn)) return null; let i = 3.2 + Math.sin(u * 1.15 + hash2(1, 1, s) * 6) * 1.1 - v / h * .9 + (R() - .5) * .7; if (t && (v === 1 || v === 2)) return [...pick(t, 3.6 + (R() - .5)), 0]; return [...pick(r, i), 0]; }; },
  rock(c, lava) { const r = ramp(c), g = lava ? hex(lava) : null; return (u, v, w, h, f, R, s) => { const n = vnoise(u / 4.2, v / 4.2, s), k = Math.abs(vnoise(u / 6.5 + 9, v / 6.5, s + 3) - .5); if (g && k < .045) return [...g.map(x => Math.round(x + (255 - x) * (.045 - k) * 12)), 1]; let i = 3.6 + (n - .5) * 4 - v / h * .8 + (R() - .5) * .9; if (g && k < .09) i = 1; return [...pick(r, i), 0]; }; },
  brick(c, m) { const r = ramp(c), q = ramp(m || c); return (u, v, w, h, f, R, s) => { const row = Math.floor(v / 5), x = (u + (row % 2) * 4) % 8, y = v % 5; if (y === 4 || x === 7) return [...pick(q, 1), 0]; const k = hash2(Math.floor((u + (row % 2) * 4) / 8), row, s); return [...pick(k > .86 && m ? q : r, 3 + (k - .5) * 2 + (y === 0 ? 1 : 0) + (x === 0 ? .5 : 0) + (R() - .5) * .8), 0]; }; },
  bone(c) { const r = ramp(c || '#cfc6ae'); return (u, v, w, h, f, R, s) => { let i = 4 - 1.2 * v / h + (R() - .5) * .8; if (vnoise(u / 2, v / 3, s) > .74) i -= 1.6; if (w > 3 && u === w - 1) i -= 1; return [...pick(r, i), 0]; }; },
  horn(c, tip) { const r = ramp(c); return (u, v, w, h, f, R) => [...pick(r, 3.4 + ((w > h ? u : v) % 3 === 0 ? -1.3 : .4) + (R() - .5) * .6), 0]; },
  wood(c) { const r = ramp(c); return (u, v, w, h, f, R, s) => [...pick(r, 3.2 + (hash2(w > h ? Math.floor(v / 2) : Math.floor(u / 2), 2, s) - .5) * 2.4 + (R() - .5) * .8), 0]; },
  /* 巣の六角模様 */
  comb(c, g) { const r = ramp(c), q = ramp(g); return (u, v, w, h, f, R) => { const row = Math.floor(v / 4), x = (u + (row % 2) * 2) % 4, y = v % 4; const wall = y === 3 || x === 3 || (y === 0 && x !== 1 && x !== 0); return [...(wall ? pick(q, 4.4 + (R() - .5)) : pick(r, y === 1 ? 3 : 1.6)), 0]; }; },
  crystal(c) { const r = ramp(c), a = hex(c); return (u, v, w, h, f, R, s) => { const d = (u + v + Math.floor(hash2(1, 2, s) * 5)) % 7; const i = 3.3 + (d < 2 ? 2.2 : d === 2 ? 1 : 0) - 1.6 * v / h + (u === 0 ? 1 : 0); return [...pick(r, i), .35]; }; },
  /* 翼膜：vが小さい側が後ろの縁。指の骨の間がえぐれる */
  wing(c, seg, o = {}) { const r = ramp(c), g = o.glow ? hex(o.glow) : null; return (u, v, w, h, f, R, s) => { const p = u / w * seg, q = p - Math.floor(p), cut = Math.sin(q * Math.PI) * h * (o.cut || .22) + hash2(u >> 1, 1, s) * 2; if (v < cut) return null; const rib = Math.min(q, 1 - q) * w / seg; if (rib < .9) return [...pick(r, 1), 0]; if (g && (rib < 1.9 || v < cut + 1.2) && v < h * .9) return [...g, 1]; const vein = Math.abs(((u * .5 + v) % 11) - 5) < .6 && hash2(u >> 2, v >> 2, s) > .35; let i = 2.2 + 2 * v / h + (vnoise(u / 5, v / 5, s) - .5) * 1.8 + (R() - .5) * .5 - (vein ? 1 : 0); return [...pick(r, i), 0]; }; },
  clear(c) { const a = hex(c); return (u, v, w, h, f, R, s) => { const e = edge(u, v, w, h), vein = (u + v * 2) % 9 === 0 || v === (h >> 1); if (e && (u + v) % 7 === 0) return null; return [...a.map(x => Math.round(clamp(x * (e || vein ? .55 : 1 + (vnoise(u / 3, v / 3, s) - .5) * .25), 0, 255))), e || vein ? 0 : .25]; }; },
  /* 透ける虫の羽：明るい面と細い脈 */
  veil(c) { const a = hex(c); return (u, v, w, h, f, R, s) => { const vein = Math.abs((u * .9 + v * 2.1) % 9 - 4) < .5 || v === (h >> 1), e = edge(u, v, w, h); if (!e && !vein && (u + v) % 2 && hash2(u, v, s) > .25) return null; return [...a.map(x => Math.round(x * (vein || e ? .72 : 1))), .9]; }; },
  /* 向きによる影を付けない素材（発光0.2 = bake.js が「影なし」の印にする） */
  fluff(c) { const r = ramp(c); return (u, v, w, h, f, R, s) => { const tip = v === 0 ? 1 : v === h - 1 ? -1.5 : 0; return [...pick(r, 3.7 + tip + (hash2(u, 3, s) - .5) * 2.2 - (f === 'd' || f === 'b' ? 1 : 0)), .2]; }; },
  gold(c) { const r = ramp(c); return (u, v, w, h, f, R, s) => [...pick(r, (f === 't' ? 3.9 : v === 0 && h > 1 ? 3.7 : 3) - (f === 'r' || f === 'l' ? .9 : f === 'd' ? 1.6 : 0) - (u === w - 1 && w > 1 ? .9 : 0)), .2]; },
  /* 無地：継ぎ目を見せたくない細かい節に使う */
  /* なめらかな飛膜：後ろのふちが弧を描く。c=付け根、c2=ふち */
  web(c, c2, seg) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const p = (u + .5) / w * seg, q = p - Math.floor(p), cut = Math.sin(q * Math.PI) * h * .2; if (v < cut) return null; const k = Math.round(clamp((v - cut) / (h - cut), 0, 1) * 10) / 10, n = 1 + (vnoise(u / 3, v / 3, s) - .5) * .1; return [...A.map((x, i) => Math.round(clamp((B[i] + (x - B[i]) * Math.pow(k, .7)) * n, 0, 255))), .12]; }; },
  /* 丸いうろこ模様：互いちがいに並び、ふちが暗く真ん中が明るい。u=横、v=たて。段差のない面に描く */
  scute(c, sz = 5) { const A = hex(c); return (u, v, w, h, f, R, s) => { const X = u - w / 2 + 50 * sz, col = Math.floor(X / sz), q = X / sz - col - .5, t = Math.abs(q) * 2, r = hash2(col, s, 3), k = (t > .72 ? -.34 : t > .4 ? -.02 : .16) + (r - .5) * .22; return [...A.map(x => Math.round(clamp(k > 0 ? x + (255 - x) * k : x * (1 + k), 0, 255))), .12]; }; },
  /* 星空：もやのような星雲に、大小の星が散る */
  night(c, c2, e) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const q = hash2(u, v, s + 5); if (q > .986) return [255, 255, 255, e]; if (q > .97) return [150, 205, 255, e]; const n = clamp((vnoise(u / 4.5, v / 4.5, s) * .7 + vnoise(u / 2, v / 2, s + 3) * .4 - .42) * 2.4, 0, 1); return [...A.map((x, i) => Math.round(x + (B[i] - x) * n)), e]; }; },
  /* 流れ落ちる砂：縦の筋が途切れながら続き、粒が光る。c=地、c2=明るい筋 */
  flow(c, c2) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const k = clamp(vnoise(u * 1.3, v / 7, s) * 1.5 - .3 + (hash2(u, v, s) - .5) * .5, 0, 1); return [...A.map((x, i) => Math.round(x + (B[i] - x) * Math.round(k * 5) / 5)), .15]; }; },
  /* バニラのmob風のドット：同じ色の濃淡を数段だけ使い、横長のむらと、下ほど暗い縁を付ける */
  pelt(c) { const a = hex(c); return (u, v, w, h, f, R, s) => { const n = vnoise(u / 2.6, v / 1.3, s) + (hash2(u, v, s) - .5) * .3, k = (n > .72 ? .06 : n > .42 ? 0 : n > .25 ? -.06 : -.13) - (v === h - 1 && h > 3 ? .08 : 0); return [...a.map(x => Math.round(clamp(x * (1 + k), 0, 255))), 0]; }; },
  /* pelt の先を別の色で染める。n>0 は上から n 段、n<0 は下から。境目はドットのぎざぎざ */
  dip(c, c2, n) { const A = Mat.pelt(c), B = Mat.pelt(c2), q = Math.abs(n); return (u, v, w, h, f, R, s) => { const e = q + [1, 0, 0, 1, 2, 1, 0][(u + s) % 7 | 0], on = f === 't' ? n > 0 : f === 'd' ? n < 0 : n > 0 ? v < e : h - 1 - v < e; return (on ? B : A)(u, v, w, h, f, R, s); }; },
  /* 光がにじむ単色。e=明るさ(0〜1) */
  lit(c, e) { const a = hex(c); return () => [...a, e]; },
  /* 砂けむり：粒だけを描き、すき間は抜く。k=濃さ。上のふちほど薄い */
  dust(c, c2, k, e = .5) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const n = vnoise(u / 5, v / 1.6, s) * .6 + hash2(u, v, s) * .55; if (n > k * (.72 + .5 * v / h) + .12) return null; const q = hash2(u >> 1, v, s + 7); return [...A.map((x, i) => Math.round(x + (B[i] - x) * q)), e]; }; },
  plain(c) { const a = hex(c); return () => [...a, 0]; },
  /* なめらかな肌：むらを抑え、縁だけ少し暗い */
  soft(c) { const a = hex(c); return (u, v, w, h, f, R, s) => { const k = Math.round(((vnoise(u / 3, v / 3, s) - .5) * .16 - v / Math.max(h, 1) * .07 - (edge(u, v, w, h) && w > 3 && h > 3 ? .07 : 0)) * 24) / 24; return [...a.map(x => Math.round(clamp(x * (1 + k), 0, 255))), 0]; }; },
  /* なめらかな殻：継ぎ目も鋲もなく、上から下へ色が沈む */
  shell(c, c2) { const r = ramp(c), q = ramp(c2); return (u, v, w, h, f, R, s) => { const k = h > 1 ? v / (h - 1) : .4, x = w > 1 ? Math.abs(u / (w - 1) - .42) : 0; let i = 3.9 - 1.7 * k - x * 1.5 + (vnoise(u / 6, v / 6, s) - .5) * .5; if (f === 't') i = 3.8 - x; if (f === 'd') i = 2.2; const low = h > 4 && v > h * .74 + Math.sin(u * .9 + s) * 1.1; return [...pick(low ? q : r, low ? i + 1 : i), 0]; }; },
  /* ガラス玉：上が明るく、下へ深い色。e=.2（影なし） */
  glass(c) { const a = hex(c); return (u, v, w, h, f) => { let k = f === 't' ? .5 : f === 'd' ? -.45 : .42 - .95 * v / Math.max(h - 1, 1); k = Math.round(k * 6) / 6; return [...a.map((x, i) => Math.round(k > 0 ? x + ([255, 214, 96][i] - x) * k * 1.3 : x * (1 + k))), .2]; }; },
  /* 宝玉：斜めの面で輝く */
  gem(c) { const a = hex(c); return (u, v, w, h, f, R) => { const d = (u / w + v / h) / 2, k = d < .3 ? .75 : d < .42 ? .25 : d > .82 ? -.32 : 0; return [...a.map(x => Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))), 1]; }; },
  /* 翼の色：骨の側は体の黒、縁へ向かって鮮やかに */
  dusk(c, c2, seg) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const p = u / w * seg, q = p - Math.floor(p), cut = Math.sin(q * Math.PI) * h * .15 + hash2(u >> 1, 1, s) * 1.6; if (v < cut) return null; const k = clamp((v - cut) / (h * .86), 0, 1); if (k > .55 && hash2(u, v, s) < (k - .55) / .45) return null; if (Math.min(q, 1 - q) * w / seg < 1) return [26, 20, 34, 0]; const n = (vnoise(u / 7, v / 5, s) - .5) * .25, m = clamp(k * 1.5 + n, 0, 1); return [...A.map((x, i) => Math.round(x + (B[i] - x) * Math.floor(m * 6) / 6)), v < cut + 2 ? 1 : 0]; }; },
  /* 膜：縁（後ろ）が波形に切れ、骨の側 c から縁 c2 へ色が変わる。dusk と違い、それだけで翼やひれになる */
  mem(c, c2, seg) { const A = hex(c), B = hex(c2); return (u, v, w, h, f, R, s) => { const p = u / w * seg, q = p - Math.floor(p), cut = Math.sin(q * Math.PI) * h * .24 + hash2(u >> 1, 1, s) * .9; if (v < cut) return null; const k = clamp((v - cut) / (h - cut), 0, 1), rib = Math.min(q, 1 - q) * w / seg < .6, m = clamp(1 - k * 1.25 + (vnoise(u / 5, v / 4, s) - .5) * .25, 0, 1); return [...A.map((x, i) => Math.round((x + (B[i] - x) * Math.round(m * 6) / 6) * (rib ? .62 : 1))), v < cut + 1.4 ? .95 : 0]; }; },
  flame(a, b) { const A = hex(a), B = hex(b); return (u, v, w, h, f, R, s) => { const n = vnoise(u / 2.2, 1, s) * .7 + Math.abs(2 * (u + .5) / w - 1) * .35, k = v / h; if (k < n) return null; const q = clamp((k - n) / (1 - n + .01), 0, 1); return [...A.map((x, i) => Math.round(q > .8 ? x + (255 - x) * .55 : x * q + B[i] * (1 - q))), 1]; }; },
  /* 顔などの手描き。行=文字列、文字→素材 */
  pix(rows, map, base) { const M = {}; for (const k in map) M[k] = map[k]; return (u, v, w, h, f, R, s) => { if (f !== 'f') return base(u, v, w, h, f, R, s); const ch = (rows[v] || '')[u]; const m = M[ch]; return m ? (typeof m === 'string' ? [...hex(m), ch === ch.toUpperCase() && /[A-Z]/.test(ch) ? 1 : 0] : m(u, v, w, h, f, R, s)) : base(u, v, w, h, f, R, s); }; }
};

/* ---------- モデルの組み立て ---------- */
class Model {
  constructor(id) { this.id = id; this.bones = []; this.by = {}; this.boxes = []; this.glows = []; this.bone('root', null, 0, 0, 0); }
  bone(n, p, x, y, z, rx = 0, ry = 0, rz = 0) { const b = { n, p: p ? this.by[p] : null, base: [x, y, z, rx, ry, rz], x, y, z, rx, ry, rz, sx: 1, sy: 1, sz: 1, m: null, armor: p ? this.by[p].armor : false }; if (p && !b.p) throw Error(this.id + ': 親がない ' + p); this.bones.push(b); this.by[n] = b; return n; }
  box(bn, x, y, z, w, h, d, mat, o = {}) { if (!this.by[bn]) throw Error(this.id + ': 骨がない ' + bn); this.boxes.push({ b: this.by[bn], x, y, z, w, h, d, mat, armor: !!o.armor, fx: !!o.fx, g: o.g || 0 }); return this; }
  glow(bn, x, y, z, size, c, o = {}) { this.glows.push({ b: this.by[bn], x, y, z, size, c: hex(c).map(v => v / 255), armor: !!o.armor, fx: !!o.fx, k: o.k || 1 }); }
  reset() { for (const b of this.bones) { [b.x, b.y, b.z, b.rx, b.ry, b.rz] = b.base; b.sx = b.sy = b.sz = 1; } }
  solve() { for (const b of this.bones) { const l = trs(b); b.m = b.p ? mul(b.p.m, l) : l; } }
}
function faces(b) {
  const g = b.g, x0 = b.x - g, y0 = b.y - g, z0 = b.z - g, x1 = b.x + b.w + g, y1 = b.y + b.h + g, z1 = b.z + b.d + g, W = x1 - x0, H = y1 - y0, D = z1 - z0, F = [];
  if (b.w && b.h) { F.push({ f: 'f', o: [x0, y1, z1], u: [W, 0, 0], v: [0, -H, 0], n: [0, 0, 1], w: b.w, h: b.h }, { f: 'b', o: [x1, y1, z0], u: [-W, 0, 0], v: [0, -H, 0], n: [0, 0, -1], w: b.w, h: b.h, share: !b.d, flip: 'u' }); }
  if (b.d && b.h) { F.push({ f: 'r', o: [x1, y1, z1], u: [0, 0, -D], v: [0, -H, 0], n: [1, 0, 0], w: b.d, h: b.h }, { f: 'l', o: [x0, y1, z0], u: [0, 0, D], v: [0, -H, 0], n: [-1, 0, 0], w: b.d, h: b.h, share: !b.w, flip: 'u' }); }
  if (b.w && b.d) { F.push({ f: 't', o: [x0, y1, z0], u: [W, 0, 0], v: [0, 0, D], n: [0, 1, 0], w: b.w, h: b.d }, { f: 'd', o: [x0, y0, z1], u: [W, 0, 0], v: [0, 0, -D], n: [0, -1, 0], w: b.w, h: b.d, share: !b.h, flip: 'v' }); }
  return F;
}
function bake(model) {
  const list = []; model.boxes.forEach((b, bi) => { let prev = null; faces(b).forEach((f, fi) => { f.box = b; f.seed = bi * 7 + fi * 131 + 17; f.w = Math.max(1, Math.round(f.w)); f.h = Math.max(1, Math.round(f.h)); if (f.share) f.src = prev; prev = f; list.push(f); }); });
  const own = list.filter(f => !f.src).sort((a, b) => b.h - a.h || b.w - a.w); const W = 512; let x = 0, y = 0, rowH = 0;
  for (const f of own) { if (x + f.w > W) { x = 0; y += rowH; rowH = 0; } f.tx = x; f.ty = y; x += f.w; rowH = Math.max(rowH, f.h); }
  let H = 64; while (H < y + rowH) H *= 2; const px = new Uint8Array(W * H * 4);
  for (const f of own) { const R = rng(f.seed); for (let v = 0; v < f.h; v++) for (let u = 0; u < f.w; u++) { const c = f.box.mat(u, v, f.w, f.h, f.f, R, f.seed); if (!c) continue; const i = ((f.ty + v) * W + f.tx + u) * 4; px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255 - Math.round(c[3] * 155); } }
  const groups = new Map(); for (const f of list) { const s = f.src || f, b = f.box, key = model.bones.indexOf(b.b) + (b.armor ? 'a' : '') + (b.fx ? 'x' : ''); if (!groups.has(key)) groups.set(key, { b: b.b, armor: b.armor, fx: b.fx, v: [] }); const e = .02; let u0 = s.tx + e, u1 = s.tx + s.w - e, v0 = s.ty + e, v1 = s.ty + s.h - e; if (f.src && f.flip === 'u') [u0, u1] = [u1, u0]; if (f.src && f.flip === 'v') [v0, v1] = [v1, v0]; const P = (a, c) => [0, 1, 2].map(i => f.o[i] + f.u[i] * a + f.v[i] * c); const q = [[...P(0, 0), ...f.n, u0 / W, v0 / H], [...P(0, 1), ...f.n, u0 / W, v1 / H], [...P(1, 1), ...f.n, u1 / W, v1 / H], [...P(1, 0), ...f.n, u1 / W, v0 / H]]; groups.get(key).v.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); }
  const data = [], draws = []; let n = 0; for (const g of groups.values()) { draws.push({ b: g.b, armor: g.armor, fx: g.fx, first: n, count: g.v.length / 8 }); n += g.v.length / 8; for (const k of g.v) data.push(k); }
  return { W, H, px, data: new Float32Array(data), draws };
}

/* ---------- 行列 ---------- */
function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; }
function trs(b) { const cx = Math.cos(b.rx * D2R), sx = Math.sin(b.rx * D2R), cy = Math.cos(b.ry * D2R), sy = Math.sin(b.ry * D2R), cz = Math.cos(b.rz * D2R), sz = Math.sin(b.rz * D2R); return new Float32Array([cz * cy * b.sx, sz * cy * b.sx, -sy * b.sx, 0, (cz * sy * sx - sz * cx) * b.sy, (sz * sy * sx + cz * cx) * b.sy, cy * sx * b.sy, 0, (cz * sy * cx + sz * sx) * b.sz, (sz * sy * cx - cz * sx) * b.sz, cy * cx * b.sz, 0, b.x, b.y, b.z, 1]); }
const xf = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
const nrm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function look(e, c) { const z = nrm(e.map((v, i) => v - c[i])), x = nrm(crs([0, 1, 0], z)), y = crs(z, x); return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]); }
function persp(fov, asp, n, f) { const t = 1 / Math.tan(fov * D2R / 2); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }
const ortho = (r, n, f) => new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]);

/* 姿勢を解いたあとの外接箱（演出は除く） */
function bounds(model, armor = true) { const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (const k of model.boxes) { if (k.fx || (k.armor && !armor)) continue; for (let i = 0; i < 8; i++) { const p = xf(k.b.m, k.x + (i & 1 ? k.w : 0), k.y + (i & 2 ? k.h : 0), k.z + (i & 4 ? k.d : 0)); for (let j = 0; j < 3; j++) { a[j] = Math.min(a[j], p[j]); b[j] = Math.max(b[j], p[j]); } } } return { a, b }; }

/* ---------- WebGL2 ---------- */
class Stage {
  constructor(cv) {
    this.cv = cv; const gl = this.gl = cv.getContext('webgl2', { antialias: true, alpha: false }); if (!gl) throw Error('webgl2');
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;precision highp sampler2DShadow;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    const pr = (v, f) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); ['P', 'N', 'T'].forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
    const shade = `uniform sampler2DShadow sm;uniform vec3 L,E;uniform vec3 fogc;uniform float fogd;in vec3 w;in vec4 s;
      float shadow(vec3 n){vec3 q=s.xyz*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;float b=.0012+.0022*(1.-max(dot(n,L),0.)),a=0.;for(int i=0;i<9;i++){a+=texture(sm,vec3(q.xy+(vec2(float(i%3),float(i/3))-1.)/1400.,q.z-b));}return a/9.;}`;
    this.main = pr(`in vec3 P,N;in vec2 T;uniform mat4 V,M,S;out vec3 w,n;out vec2 t;out vec4 s;void main(){vec4 q=M*vec4(P,1);w=q.xyz;n=mat3(M)*N;t=T;s=S*q;gl_Position=V*q;}`,
      shade + `in vec3 n;in vec2 t;uniform sampler2D tx;uniform float pulse;uniform vec3 key,sky,rim;out vec4 o;void main(){vec4 c=texture(tx,t);if(c.a<.2)discard;vec3 a=pow(c.rgb,vec3(2.2)),N=normalize(n),v=normalize(E-w);float e=clamp((1.-c.a)/.608,0.,1.);
      float d=max(dot(N,L),0.)*shadow(N);vec3 l=key*d*.82+mix(vec3(.2,.17,.19),sky,N.y*.5+.5)+rim*pow(1.-max(dot(N,v),0.),3.)*.9+rim*max(dot(N,normalize(vec3(-.7,.15,-.7))),0.)*.8;
      float sp=pow(max(dot(N,normalize(L+v)),0.),24.)*d*.12;vec3 k=a*l+sp;k=mix(k,a*(1.5+.5*pulse),e);k=k/(1.+k*.22);o=vec4(pow(k,vec3(1./2.2)),1);}`);
    this.dep = pr(`in vec3 P,N;in vec2 T;uniform mat4 S,M;out vec2 t;void main(){t=T;gl_Position=S*M*vec4(P,1);}`, `in vec2 t;uniform sampler2D tx;out vec4 o;void main(){if(texture(tx,t).a<.2)discard;o=vec4(1);}`);
    this.gnd = pr(`in vec3 P,N;in vec2 T;uniform mat4 V,S;uniform float R;uniform vec3 C;out vec3 w;out vec4 s;void main(){w=P*R+C;s=S*vec4(w,1);gl_Position=V*vec4(w,1);}`,
      shade + `uniform vec3 gc;uniform float R;uniform vec3 C;out vec4 o;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}void main(){vec2 b=floor(w.xz/16.),p=floor(w.xz);vec2 f=fract(w.xz/16.);float r=length(w.xz-C.xz)/R;float n=h(b)*.16+h(p)*.08*smoothstep(1.,.2,r);float g=(f.x<.05||f.y<.05)?.78:1.;vec3 k=gc*(.86+n)*g*(.45+.75*shadow(vec3(0,1,0)));k=mix(k,fogc,smoothstep(.25,.8,r)*.6);o=vec4(pow(k,vec3(1./2.2)),1.-smoothstep(.45,.98,r));}`);
    this.bg = pr(`in vec3 P,N;in vec2 T;out vec2 t;void main(){t=P.xz;gl_Position=vec4(P.x,P.z,.9999,1);}`, `in vec2 t;uniform vec3 a,b;out vec4 o;void main(){o=vec4(pow(mix(b,a,smoothstep(-.35,1.1,t.y+.18*t.x*t.x)),vec3(1./2.2)),1);}`);
    this.spr = pr(`in vec3 P,N;in vec2 T;uniform mat4 V;uniform vec3 C,X,Y;uniform float z;out vec2 t;void main(){t=P.xz;gl_Position=V*vec4(C+(X*P.x+Y*P.z)*z,1);}`, `in vec2 t;uniform vec3 c;uniform float k;out vec4 o;void main(){float d=max(0.,1.-length(t));o=vec4(c*(d*d*.5+pow(d,6.)*.6)*k,1);}`);
    this.quad = this.vao(new Float32Array([-1, 0, -1, 0, 1, 0, 0, 0, -1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, -1, 0, -1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, -1, 0, 1, 0, 0, 0]));
    const t = this.st = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 1536, 1536, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    this.cache = new Map();
  }
  vao(d) { const gl = this.gl, a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, d, gl.STATIC_DRAW); [[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); return a; }
  load(m) { let g = this.cache.get(m); if (g) return g; const gl = this.gl, k = bake(m); g = { draws: k.draws, va: this.vao(k.data), tx: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, g.tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, k.W, k.H, 0, gl.RGBA, gl.UNSIGNED_BYTE, k.px); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); this.cache.set(m, g); return g; }
  /* items:[{m,ox,armor,fx}] cam:{yaw,pitch,dist,c} env:{top,bottom,ground,key,sky,rim} */
  draw(items, cam, env, R, pulse, W, H) {
    const gl = this.gl, L = nrm([.55, .95, .62]), cl = c => c.map(v => Math.pow(v / 255, 2.2)); for (const i of items) { i.g = this.load(i.m); i.m.bones[0].x += i.ox || 0; i.m.solve(); }
    const S = mul(ortho(R * 1.25, 0, R * 6), look(L.map((v, i) => v * R * 3 + cam.s[i]), cam.s));
    const cp = Math.cos(cam.pitch), E = [cam.c[0] + Math.sin(cam.yaw) * cp * cam.dist, cam.c[1] + Math.sin(cam.pitch) * cam.dist, cam.c[2] + Math.cos(cam.yaw) * cp * cam.dist];
    const v = look(E, cam.c), V = mul(persp(32, W / H, cam.dist * .05, cam.dist * 8), v);
    const each = (u, f) => { for (const i of items) { gl.bindVertexArray(i.g.va); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, i.g.tx); for (const d of i.g.draws) { if ((d.armor && i.armor === false) || (d.fx && (!i.fx || f)) || d.b.sx < .01) continue; gl.uniformMatrix4fv(u.M, false, d.b.m); gl.drawArrays(gl.TRIANGLES, d.first, d.count); } } };
    gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.viewport(0, 0, 1536, 1536); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.dep.p); gl.uniformMatrix4fv(this.dep.u.S, false, S); gl.uniform1i(this.dep.u.tx, 0); each(this.dep.u, true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(this.quad); gl.useProgram(this.bg.p); gl.uniform3fv(this.bg.u.a, cl(hex(env.top))); gl.uniform3fv(this.bg.u.b, cl(hex(env.bottom))); gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.st);
    const com = u => { gl.uniformMatrix4fv(u.V, false, V); gl.uniformMatrix4fv(u.S, false, S); gl.uniform1i(u.sm, 1); gl.uniform3fv(u.L, L); if (u.E) gl.uniform3fv(u.E, E); if (u.fogc) gl.uniform3fv(u.fogc, cl(hex(env.bottom))); };
    gl.useProgram(this.gnd.p); com(this.gnd.u); gl.uniform1f(this.gnd.u.R, R * 3.2); gl.uniform3f(this.gnd.u.C, cam.s[0], 0, cam.s[2]); gl.uniform3fv(this.gnd.u.gc, cl(hex(env.ground))); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); if (E[1] > 0) gl.drawArrays(gl.TRIANGLES, 0, 6); gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE); gl.useProgram(this.main.p); com(this.main.u); const u = this.main.u; gl.uniform1i(u.tx, 0); gl.uniform1f(u.pulse, pulse); gl.uniform3fv(u.key, env.key); gl.uniform3fv(u.sky, env.sky); gl.uniform3fv(u.rim, env.rim); each(u, false); gl.disable(gl.CULL_FACE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.useProgram(this.spr.p); const q = this.spr.u; gl.bindVertexArray(this.quad); gl.uniformMatrix4fv(q.V, false, V); gl.uniform3f(q.X, v[0], v[4], v[8]); gl.uniform3f(q.Y, v[1], v[5], v[9]); const toE = nrm(E.map((x, i) => x - cam.c[i]));
    for (const i of items) for (const s of i.m.glows) { if ((s.armor && i.armor === false) || (s.fx && !i.fx) || s.b.sx < .01) continue; const p = xf(s.b.m, s.x, s.y, s.z); gl.uniform3fv(q.C, p.map((x, j) => x + toE[j] * s.size * .3)); gl.uniform1f(q.z, s.size); gl.uniform3fv(q.c, s.c); gl.uniform1f(q.k, s.k * (.6 + .4 * pulse)); gl.drawArrays(gl.TRIANGLES, 0, 6); }
    gl.depthMask(true); gl.disable(gl.BLEND);
  }
}
