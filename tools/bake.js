"use strict";
/* defs.js → ゲームが読む mega/<id>.bin と textures/mega/<id>.png */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), T = __dirname, OUT = path.join(T, '..', 'src/client/resources');
const src = ['engine.js', 'defs.js'].map(f => fs.readFileSync(path.join(T, f), 'utf8').replace(/^\s*"use strict";/m, '').replace('"use strict";', '')).join('\n');
const { D, Model, bake, faces } = new Function('module', src + '\nreturn {D,Model,bake,faces};')({ exports: {} });
const crcT = [...Array(256)].map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
function png(w, h, px) { const raw = Buffer.alloc((w * 4 + 1) * h); for (let y = 0; y < h; y++) Buffer.from(px.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1); const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }; const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 6; return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw, { level: 9 })), ch('IEND', Buffer.alloc(0))]); }
/* arx/ary/arz/az は技の動き（発射の溜め）に、load は弾の込め具合に連動する */
const AX = { rx: 0, ry: 1, rz: 2, y: 3, sy: 4, arx: 5, ary: 6, arz: 7, az: 8, load: 9, punch0: 10, punch1: 11, fist0: 12, fist1: 13 };
const index = [];
for (const d of D) {
  const m = new Model(d.id); m.by.root.part = 'root'; const seen = new Set(['root']);
  m.bone = function (n, p, x, y, z, rx = 0, ry = 0, rz = 0) { if (this.by[n]) throw Error(d.id + ': 骨の名前が重複 ' + n); Model.prototype.bone.call(this, n, p, x, y, z, rx, ry, rz); return this.by[n]; };
  const at = n => { if (!seen.has(n)) { seen.add(n); m.bone(n, null, 0, 0, 0); m.by[n].part = n; } return n; };
  /* d.shed に入れた材質の箱は、竜の殻がはがれると消える（tag 1）。only に入れた材質は、はがれた後だけ出る（tag 2）。shed と tint の両方なら tag 4。tint に入れた材質には、描く時に肌の色が掛かる（tag 3）。影なしの面には自動で色が掛かるので、掛けたくない材質は raw に入れる（tag 5） */
  const box0 = m.box, shed = new Set(), only = new Set(), tint = new Set(), raw = new Set();
  m.box = function (b, x, y, z, w, h, dd, mat, ...o) { const t = shed.has(mat) ? tint.has(mat) ? 4 : 1 : only.has(mat) ? 2 : tint.has(mat) ? 3 : raw.has(mat) ? 5 : 0; if (t) { const n = b + '#' + t; if (!this.by[n]) { Model.prototype.bone.call(this, n, b, 0, 0, 0); this.by[n].tag = t; } b = n; } return box0.call(this, b, x, y, z, w, h, dd, mat, ...o); };
  d.build(m, at, shed, only, tint, raw);
  const g = bake(m), out = []; const w = { b: v => out.push(Buffer.from([v])), i: v => { const b = Buffer.alloc(4); b.writeInt32BE(v); out.push(b); }, f: v => { const b = Buffer.alloc(4); b.writeFloatBE(v); out.push(b); }, s: v => { const b = Buffer.from(v, 'utf8'), l = Buffer.alloc(2); l.writeUInt16BE(b.length); out.push(l, b); } };
  const list = a => { w.i(a.length); a.forEach(w.s); };
  w.i(0x4d454741); list(d.entities); list(d.models); w.f(d.root); w.f(d.lift || 0); w.s(d.legs ? d.legs[0] : ''); w.f(d.legs ? d.legs[1] : 0);
  const ps = Object.entries(d.parts); w.i(ps.length); for (const [n, q] of ps) { w.s(n); for (const v of [...(q.p || [0, 0, 0]), ...(q.r || [0, 0, 0]), ...(q.s || [1, 1, 1])]) w.f(v); }
  w.i(m.bones.length); let nq = 0;
  for (const b of m.bones) {
    w.i(b.p ? m.bones.indexOf(b.p) : -1); w.s(b.p ? '' : b.part); b.base.forEach(w.f); w.f(b.ground || 0); w.b(b.tag || 0); const an = b.an || []; w.i(an.length); for (const a of an) { w.b(AX[a.a]); w.b(a.spin ? 1 : 0); w.f(a.spin || a.amp || 0); w.f(a.spd || 0); w.f(a.ph || 0); }
    const v = [];
    for (const r of g.draws.filter(q => q.b === b)) for (let t = r.first; t < r.first + r.count; t += 6) { const at8 = i => [...g.data.subarray((t + i) * 8, (t + i) * 8 + 8)]; v.push([at8(0), at8(1), at8(2), at8(5)]); }
    w.i(v.length); nq += v.length;
    for (const q of v) { let n = 0, e = 0, fl = 0; const us = q.map(a => a[6] * g.W), vs = q.map(a => a[7] * g.H); for (let y = Math.floor(Math.min(...vs)); y < Math.max(...vs) - .1; y++) for (let x = Math.floor(Math.min(...us)); x < Math.max(...us) - .1; x++) { const a = g.px[(y * g.W + x) * 4 + 3]; if (a) { n++; if (a < 210) e++; else if (a < 235) fl++; } } w.b(n && e / n > .5 ? 1 : n && fl / n > .5 ? 2 : 0); q[0].slice(3, 6).forEach(w.f); for (const a of q) { a.slice(0, 3).forEach(w.f); w.f(a[6]); w.f(a[7]); } }
  }
  const px = new Uint8Array(g.px); for (let i = 3; i < px.length; i += 4) if (px[i]) px[i] = 255;
  fs.mkdirSync(path.join(OUT, 'mega'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'assets/mega3c/textures/mega'), { recursive: true });
  fs.writeFileSync(path.join(OUT, 'mega', d.id + '.bin'), Buffer.concat(out)); fs.writeFileSync(path.join(OUT, 'assets/mega3c/textures/mega', d.id + '.png'), png(g.W, g.H, px)); index.push(d.id);
  console.log(d.id, '骨', m.bones.length, '面', nq, 'テクスチャ', g.W + 'x' + g.H);
}
fs.writeFileSync(path.join(OUT, 'mega/index.txt'), index.join('\n') + '\n');
