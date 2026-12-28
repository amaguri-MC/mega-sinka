"use strict";
/* メガ進化の飾り。元のmobの部位(part)に取り付ける。座標は部位の付け根が原点、+X=mobの左、+Y=上、+Z=前、16=1ブロック。
   parts: 元の体の部位ごとの拡大率 s・ずらし p（ゲーム側の座標 +Y下 +Z後）・角度 r
   root: 全体の倍率。足が地面に着く高さは MegaModels が計算する（legs=[足の部位, 足の長さ]） */
const X = (s, x, w) => s > 0 ? x : -x - w, both = f => { f(1); f(-1); }, side = s => s > 0 ? 'left' : 'right';
const D = [];
const def = o => D.push(o);
const sway = (a, amp, spd, ph = 0) => ({ a, amp, spd, ph }), spin = (a, spd) => ({ a, spin: spd });
/* 先細りに曲がる角・尾・毛束。[長さ, 太さ, 曲げx, 曲げz]を順につなぐ */
function chain(m, n, parent, pos, rot, segs, mats, an) { let p = parent; segs.forEach(([len, w, rx = 0, rz = 0], i) => { const b = n + '_' + i; m.bone(b, p, ...(i ? [0, segs[i - 1][0] - .4, 0] : pos), ...(i ? [rx, 0, rz] : rot)); if (an) m.by[b].an = an(i); m.box(b, -w / 2, 0, -w / 2, w, len, w, mats[Math.min(i, mats.length - 1)]); p = b; }); return p; }

/* ===== ゾンビ：右腕だけ巨大化、背骨が突き抜け、爪が伸びる ===== */
def({ id: 'zombie', entities: ['zombie'], models: ['zombie'], root: 1.18, legs: ['right_leg', 12],
  parts: { head: { p: [0, 1.5, -3], r: [6, 0, 5], s: [1.05, 1.05, 1.05] }, body: { s: [1.3, 1, 1.35], r: [10, 0, 0] }, right_arm: { p: [-3, 0, -1], s: [2.05, 1.35, 2.05] }, left_arm: { p: [1.5, .5, -1], s: [1.2, 1.15, 1.2] }, right_leg: { p: [-.8, 0, 0], s: [1.2, 1, 1.2] }, left_leg: { p: [.8, 0, 0], s: [1.2, 1, 1.2] } },
  build(m, at) {
    const bn = Mat.bone('#d5cba9'), cl = Mat.horn('#e4d9b4'), gl = Mat.glow('#a4ff4a'), fl = Mat.fur('#33482c', '#6f9a3c'), rag = Mat.cloth('#2f5560', { torn: 5 });
    at('body'); for (let i = 0; i < 4; i++) chain(m, 'sp' + i, 'body', [0, -1 - i * 2.6, -1.6], [-58 - i * 7, 0, i % 2 ? 7 : -7], [[1.3, 2.7 - i * .2], [2.2 - i * .2, 1.8, -14], [2 - i * .2, 1, -18], [1.3, .5, -14]], [Mat.skin('#3f5e36'), bn, bn, cl]);
    m.bone('sash', 'body', 0, -10, 0); both(s => { m.bone('r' + s, 'sash', s * 2.6, -1, 2.3, -6, 0, s * 4).an = 0; m.by['r' + s].an = [sway('rx', 7, 1.6, s)]; m.box('r' + s, -2.2, -7.6, -.3, 4.4, 8.4, .6, rag); m.bone('q' + s, 'sash', s * 2.6, -1, -2.4, 8, 0, s * 4); m.by['q' + s].an = [sway('rx', 7, 1.6, s + 2)]; m.box('q' + s, -2.2, -8.6, -.2, 4.4, 9.4, .6, rag); });
    at('right_arm'); for (let i = 0; i < 4; i++) { m.bone('c' + i, 'right_arm', -2.6 + i * 1.05, -9.6, .3 + (i % 2) * .5, -14); m.box('c' + i, -.4, -3.6, -.5, .8, 3.8, 1, cl); m.box('c' + i, -.25, -5.2, -.3, .5, 1.8, .6, cl); }
    chain(m, 'sh', 'right_arm', [-1.6, 1.5, 0], [0, 0, 28], [[2.6, 1.8], [2.4, 1.1, 0, -20]], [bn, cl]); chain(m, 'si', 'right_arm', [-2.6, -1, -.4], [0, 0, 62], [[2, 1.4], [1.8, .8, 0, -18]], [bn, cl]);
    for (const [x, y, w, h] of [[-2.4, -3.4, .5, 1.4], [-1.9, -4.6, .5, 1.5], [-2.5, -6, .6, 1.6], [-1.9, -7.5, .5, 1.7], [-1.4, -4.4, .7, .4], [-.7, -4.8, .4, .7], [-3, -6.4, .5, .4], [-1.4, -7.2, .8, .4]]) m.box('right_arm', x, y, 1.92, w, h, .3, gl);
    at('left_arm'); for (let i = 0; i < 3; i++) { m.bone('d' + i, 'left_arm', -.4 + i * 1.3, -9.7, .3, -12); m.box('d' + i, -.4, -2.8, -.4, .8, 3, .8, cl); }
    at('head'); both(s => chain(m, 'h' + s, 'head', [s * 3.4, 6.6, 0], [-18, 0, s * -42], [[3, 1.8], [2.6, 1.2, 0, s * 34]], [bn, cl])); for (let i = 0; i < 4; i++) { chain(m, 'k' + i, 'head', [-1.5 + i, 7.6, -1.5 - (i % 2)], [-44 - i * 4, 0, 8 - i * 6], [[3.4, 1.6], [3, 1, -18]], [fl], j => [sway('rx', 4, 1.7, i + j)]); }
  } });

/* ===== スケルトン：肋骨が羽のように開き、魂の火が灯る ===== */
def({ id: 'skeleton', entities: ['skeleton'], models: ['skeleton'], root: 1.22, legs: ['right_leg', 12],
  parts: { head: { s: [1.12, 1.12, 1.12] }, body: { s: [1.2, 1, 1.2] }, right_arm: { p: [-1.2, 0, 0], s: [1.5, 1.2, 1.5] }, left_arm: { p: [1.2, 0, 0], s: [1.5, 1.2, 1.5] }, right_leg: { s: [1.35, 1, 1.35] }, left_leg: { s: [1.35, 1, 1.35] } },
  build(m, at) {
    const bn = Mat.bone('#cfcdc6'), bd = Mat.bone('#a3a29c'), so = Mat.glow('#4fe0ff'), fl = Mat.flame('#8cf3ff', '#1c7bd0'), cp = Mat.cloth('#28454f', { torn: 7 });
    at('body'); both(s => { for (let i = 0; i < 4; i++) { const n = 'w' + s + i; m.bone(n, 'body', s * 2.4, -1.4 - i * 2, -1.8, 0, s * 24, s * (46 - i * 26)); m.by[n].an = [sway('rz', s * 3.5, 1.5, i * .5)]; m.box(n, X(s, 0, 9 - i), -.6, -.6, 9 - i, 1.2, 1.2, bn); m.bone(n + 'b', n, s * (8.7 - i), 0, 0, 0, s * 12, s * -58); m.box(n + 'b', X(s, 0, 8 - i), -.5, -.5, 8 - i, 1, 1, bd); m.bone(n + 'c', n + 'b', s * (7.7 - i), 0, 0, 0, 0, s * -34); m.box(n + 'c', X(s, 0, 4.5), -.3, -.3, 4.5, .6, .6, bn); } });
    m.box('body', -1.5, -7.6, -1.4, 3, 4, 2.8, so); m.bone('sf', 'body', 0, -5.6, 0); m.box('sf', -2.5, 0, 0, 5, 6, 0, fl); m.box('sf', 0, 0, -2, 0, 6, 4, fl); m.by.sf.an = [sway('sy', .16, 9)];
    m.bone('cape', 'body', 0, -9, -1.9, 10); m.by.cape.an = [sway('rx', 7, 1.5)]; m.box('cape', -4, -11.6, -.2, 8, 12.2, .6, cp);
    at('head'); both(s => { chain(m, 'h' + s, 'head', [s * 3.6, 6, -.5], [-12, 0, s * -66], [[3.4, 2], [3.4, 1.5, 0, s * 38], [3.2, .9, 0, s * 26]], [bd, bn]); }); m.bone('hf', 'head', 0, 7.6, -.6, -12); m.by.hf.an = [sway('sy', .18, 8), sway('rx', 5, 3)]; m.box('hf', 0, 0, -4, 0, 8, 7, fl); m.box('hf', -3, 0, 0, 6, 7, 0, fl);
    both(s => { const a = side(s) + '_arm'; at(a); m.bone('el' + s, a, s * .2, -4, -.5, -124); m.box('el' + s, -.6, 0, -.6, 1.2, 3.6, 1.2, bn); m.box('el' + s, -.35, 3.4, -.35, .7, 2.4, .7, bd); for (let i = 0; i < 3; i++) m.box(a, -.9 + i * .65, -12, -.3, .45, 2.2, .7, bd); });
  } });

/* 段をつけた球。m=地の色、g=光る帯 */
function marble(m, b, r, mt, gl, hi) { const a = r * .6, c = r * .84; m.box(b, -r, -a, -a, r * 2, a * 2, a * 2, mt); m.box(b, -a, -r, -a, a * 2, r * 2, a * 2, mt); m.box(b, -a, -a, -r, a * 2, a * 2, r * 2, mt); m.box(b, -c, -c, -a * .98, c * 2, c * 2, a * 1.96, mt); m.box(b, -c, -a * .98, -c, c * 2, a * 1.96, c * 2, mt); m.box(b, -a * .98, -c, -c, a * 1.96, c * 2, c * 2, mt);
  /* 中を通るねじれた帯を、表面に浮かせて見せる */
  const t = r * .15; [[-.36, .86, .9], [0, 1.02, 1.02], [.36, .86, .9]].forEach(([q, e, g], i) => { const o = q * r, y0 = [-.1, -.34, -.58][i] * r, hh = r * .68; m.box(b, o - r * .19, y0, -r * g - .04, r * .38, hh, r * g * 2 + .08, gl); }); m.box(b, -r * .52, r * .46, r * .8, r * .3, r * .26, r * .2, hi); }

/* ===== クリーパー：腹に発射口を持つ、ずんぐりした玉撃ち。両腕で火薬玉をつかみ、背中に次の玉を背負う ===== */
def({ id: 'creeper', entities: ['creeper'], models: ['creeper'], root: 1.22, legs: ['right_hind_leg', 6],
  parts: { head: { s: [1.32, 1.32, 1.32] }, body: { s: [1.2, 1.2, 1.2] }, right_hind_leg: { p: [-1.6, 0, 1], s: [1.6, 1, 1.5] }, left_hind_leg: { p: [1.6, 0, 1], s: [1.6, 1, 1.5] }, right_front_leg: { p: [-1.6, 0, -1.2], s: [1.6, 1, 1.5] }, left_front_leg: { p: [1.6, 0, -1.2], s: [1.6, 1, 1.5] } },
  build(m, at) {
    const lf = Mat.fur('#3f8a34', '#a8d84a'), gl = Mat.glow('#ff9a1f'), fu = Mat.horn('#6b5a3e'), fl = Mat.flame('#ffe27a', '#ff5a1a'), cl = Mat.horn('#2b3a26'), g1 = Mat.skin('#74c45e'), g2 = Mat.skin('#469440'), g3 = Mat.skin('#a5dc7c'), dk = Mat.skin('#1d2a1c'), hot = Mat.skin('#0f1710'), iron = Mat.glass('#ff8318'), band = Mat.glow('#fff0a8'), hi = Mat.glow('#fff1c4');
    at('head'); { const e = chain(m, 'f', 'head', [0, 7.4, .4], [-14, 0, 0], [[3.4, 2.2], [3.2, 1.8, -22, 5], [3, 1.4, -28, 9], [2.6, 1, -30, 9]], [fu], j => [sway('rz', 3.5, 1.8, j)]); m.box(e, -1, 2, -1, 2, 2, 2, gl); m.bone('fs', e, 0, 3.2, 0); m.by.fs.an = [sway('sy', .25, 11)]; m.box('fs', -2.2, 0, 0, 4.4, 6, 0, fl); m.box('fs', 0, 0, -2.2, 0, 6, 4.4, fl); }
    both(s => { for (let i = 0; i < 3; i++) chain(m, 'g' + s + i, 'head', [s * 3.8, 5.6 - i * 2.4, -2.2], [-64, s * 18, s * (-34 - i * 22)], [[4.6 - i * .6, 2], [3.6 - i * .5, 1.2, -16]], [lf], j => [sway('rx', 4, 1.6, i + j)]); });
    /* 胴：丸い樽。前に発射口の輪 */
    at('body'); const cy = -6.2; m.box('body', -5, -11.6, -3.2, 10, 11, 5.8, g2); m.box('body', -5.8, -10.2, -2.6, 11.6, 8.4, 4.8, g2); m.box('body', -4, -10.8, -4, 8, 9.4, 7, g2);
    m.bone('port', 'body', 0, cy, 0); both(q => { m.box('port', X(q, 3, 2.1), -3, 2.2, 2.1, 6, 3.6, g3); m.box('port', -3, q > 0 ? 3 : -5.1, 2.2, 6, 2.1, 3.6, g3); both(w => m.box('port', X(q, 2.4, 1.9), w > 0 ? 2.4 : -4.3, 2.22, 1.9, 1.9, 3.5, g3)); m.box('port', X(q, 3.1, 1.3), -2.4, 5.6, 1.3, 4.8, .8, dk); m.box('port', -2.4, q > 0 ? 3.1 : -4.4, 5.6, 4.8, 1.3, .8, dk); });
    m.box('port', -3, -3, 2.4, 6, 6, .5, hot);
    m.bone('ball', 'port', 0, 0, 5); m.by.ball.an = [{ a: 'load', amp: 1 }, { a: 'az', amp: -1.3 }]; marble(m, 'ball', 2.9, iron, band, hi);
    /* 腕：前へ回して玉を両側からつかむ */
    both(s => { m.box('body', X(s, 4.6, 3.2), cy - 1.2, -2.2, 3.2, 4.8, 4.4, g2); m.bone('ar' + s, 'body', s * 6.9, cy + 1, .4, 0, s * 10); m.by['ar' + s].an = [{ a: 'ary', amp: s * 7 }, sway('ry', 1.4, 1.5, s)]; m.box('ar' + s, -1.7, -1.8, -1.6, 3.4, 3.6, 6, g1); m.box('ar' + s, -1.3, 1.8, -.8, 2.6, .7, 4, g3);
      m.bone('fa' + s, 'ar' + s, 0, 0, 4, 0, s * -52); m.by['fa' + s].an = [{ a: 'ary', amp: s * -20 }]; m.box('fa' + s, -1.6, -1.9, -.6, 3.2, 3.8, 4.4, g1); m.box('fa' + s, -1.9, -2.1, 3, 3.8, 4.2, 1.6, g3); for (let i = -1; i < 2; i++) m.box('fa' + s, X(s, -1.9, 1.7), i * 1.4 - .5, 4.4, 1.7, 1, 1.7, cl);
      chain(m, 'lf' + s, 'ar' + s, [s * .6, 1.6, -.6], [-58, 0, s * -30], [[3.4, 1.8], [2.6, 1, -16]], [lf], j => [sway('rx', 4, 1.6, j + s)]); });
    /* 背中：次の玉を抱える葉のかご */
    m.bone('bag', 'body', 0, -5.6, -4.4); m.box('bag', -3, -5.4, -1.2, 6, 10.4, 1.8, g2); both(s => { m.box('bag', X(s, 2.3, 1.1), -5.2, -4.4, 1.1, 2.4, 3.8, g1); m.box('bag', X(s, 2.3, 1.1), .6, -4.2, 1.1, 1.6, 3.4, g1); }); m.box('bag', -2.4, -5.9, -4.6, 4.8, 1.2, 4, g1); m.bone('n0', 'bag', 0, -2.4, -2.8); marble(m, 'n0', 2.4, iron, band, hi); m.bone('n1', 'bag', 0, 2.7, -2.6); marble(m, 'n1', 2.3, iron, band, hi); for (let i = -1; i < 2; i++) chain(m, 'bl' + i, 'bag', [i * 2, 4.4, -1], [-50, 0, i * -26], [[3.8, 2], [3, 1.1, -16]], [lf], j => [sway('rx', 4, 1.6, i + j)]);
    ['right_hind_leg', 'left_hind_leg', 'right_front_leg', 'left_front_leg'].forEach((n, i) => { at(n); const f = i > 1 ? 1 : -1; for (let q = -1; q < 2; q++) m.box(n, q * 1.2 - .4, -6, f > 0 ? 1.8 : -3.2, .8, 1.3, 1.4, cl); });
  } });

/* 飛び道具。creeper_ball=跳ねる火薬玉、dragon_orb=竜の光弾 */
def({ id: 'creeper_ball', entities: [], models: [], root: 1, legs: null, parts: {}, build(m) { marble(m, 'root', 5, Mat.glass('#ff8318'), Mat.glow('#fff0a8'), Mat.glow('#fff8e0')); } });
def({ id: 'dragon_orb', entities: [], models: [], root: 1, legs: null, parts: {}, build(m) { const a = Mat.glow('#d23cff'), b = Mat.glow('#ffb0ff'), c = Mat.crystal('#a03cf0'); marble(m, 'root', 4.6, a, b, b); for (let i = 0; i < 6; i++) chain(m, 's' + i, 'root', [0, 0, 0], [i * 60, 0, i * 47], [[6.4, 2.6], [3, 1.2]], [c, b]); } });

/* ===== クモ：腹が膨れ、前脚が大鎌になる ===== */
def({ id: 'spider', entities: ['spider'], models: ['spider'], root: 1.15, legs: null, lift: 1.5,
  parts: { head: { s: [1.12, 1.12, 1.12] }, body1: { p: [0, -2, 3], r: [-14, 0, 0], s: [1.55, 1.5, 1.55] }, right_front_leg: { p: [0, -1, 0], r: [0, -14, 68], s: [1.05, 1.5, 1.5] }, left_front_leg: { p: [0, -1, 0], r: [0, 14, -68], s: [1.05, 1.5, 1.5] } },
  build(m, at) {
    const re = Mat.glow('#ff2f3f'), bl = Mat.metal('#5b4d57'), ed = Mat.horn('#e3d2c4'), pu = Mat.crystal('#b02a48'), fr = Mat.fur('#241d1c', '#6c2430');
    at('body1'); m.box('body1', -3, 3.9, -4.4, 6, .3, 1.2, re); m.box('body1', -.6, 3.9, -3.4, 1.2, .3, 6, re); m.box('body1', -3, 3.9, 2, 6, .3, 1.2, re); m.box('body1', -1.8, 3.92, -.9, 3.6, .3, 1.8, re);
    [[0, 3.6, -2.5, -22, 0, 7, 1.9], [-2.7, 3.4, -.6, -14, 26, 5.4, 1.6], [2.7, 3.4, -.6, -14, -26, 5.4, 1.6], [-2.8, 3, -4, -40, 24, 5, 1.5], [2.8, 3, -4, -40, -24, 5, 1.5], [0, 2.6, -5.4, -62, 0, 5.4, 1.7]].forEach(([x, y, z, a, c, h, w], i) => chain(m, 'c' + i, 'body1', [x, y, z], [a, 0, c], [[h * .6, w], [h * .5, w * .6, -10]], [pu]));
    m.bone('st', 'body1', 0, -1.5, -5.6, 14); m.box('st', -1.6, -1.6, -3.4, 3.2, 3.2, 3.8, bl); m.box('st', -.8, -.8, -7.4, 1.6, 1.6, 4.4, ed); m.box('st', -.4, -.4, -9.6, .8, .8, 2.6, re);
    at('head'); both(s => { m.bone('m' + s, 'head', s * 2.4, -2.4, 7.4, 34, s * 16); m.box('m' + s, -.9, -.9, 0, 1.8, 1.8, 3.2, bl); m.bone('n' + s, 'm' + s, 0, 0, 3, 42, s * -30); m.box('n' + s, -.6, -.6, 0, 1.2, 1.2, 3.8, ed); m.by['m' + s].an = [sway('ry', s * 7, 2.6)]; chain(m, 'h' + s, 'head', [s * 2.8, 3.4, 2], [-46, 0, s * -20], [[4, 1.8], [3.4, 1, -22]], [pu]); }); for (let i = 0; i < 5; i++) chain(m, 'fr' + i, 'head', [-2.8 + i * 1.4, 3.2, .4], [-66, 0, (2 - i) * 10], [[3, 1.4], [2.4, .8, -14]], [fr]);
    both(s => { const n = side(s) + '_front_leg'; at(n); m.bone('sc' + s, n, s * 14.2, 0, 0, 0, 0, s * -62); m.box('sc' + s, X(s, -1.4, 11), -1, -.7, 11, 2.2, 1.4, bl); m.box('sc' + s, X(s, 0, 10), -2.6, -.3, 10, 1.8, .6, ed); m.bone('sd' + s, 'sc' + s, s * 9.2, 0, 0, 0, 0, s * -30); m.box('sd' + s, X(s, 0, 9), -.8, -.5, 9, 1.6, 1, bl); m.box('sd' + s, X(s, 0, 9), -2, -.25, 9, 1.4, .5, ed); m.bone('se' + s, 'sd' + s, s * 8.4, 0, 0, 0, 0, s * -22); m.box('se' + s, X(s, 0, 6), -1.6, -.25, 6, 1.6, .5, ed); m.box('se' + s, X(s, 5, 2.4), -1.4, -.2, 2.4, .8, .4, re); chain(m, 'kn' + s, n, [s * 6, .6, 0], [0, 0, s * 6], [[2.6, 1.4], [2.4, .8]], [pu]); });
  } });

/* ===== エンダーマン：さらに長く、背後に欠片の輪、虚空の衣 ===== */
def({ id: 'enderman', entities: ['enderman'], models: ['enderman'], root: 1.14, legs: ['right_leg', 30],
  parts: { head: { s: [1.08, 1.08, 1.08] }, body: { s: [1.12, 1, 1.15] }, right_arm: { p: [-1, 0, 0], s: [1.35, 1.08, 1.35] }, left_arm: { p: [1, 0, 0], s: [1.35, 1.08, 1.35] } },
  build(m, at) {
    const vo = Mat.cloth('#1f1730', { torn: 12 }), vi = Mat.cloth('#3a2160', { torn: 9 }), hn = Mat.horn('#2a2238'), cr = Mat.crystal('#c04cff'), gl = Mat.glow('#d873ff'), pe = Mat.crystal('#1f8f86');
    at('head'); both(s => { const e = chain(m, 'h' + s, 'head', [s * 3.2, 7, -1], [-36, 0, s * -30], [[4.4, 1.9], [4.4, 1.5, -20, s * 10], [4.4, 1.1, -22, s * 18], [3.6, .7, 20, s * 10]], [hn, hn, hn, cr]); chain(m, 'i' + s, 'head', [s * 3.8, 4, -1.5], [-62, 0, s * -52], [[3.4, 1.4], [3.4, .9, -18]], [hn, cr]); });
    at('body'); m.box('body', -1.2, -6, 1.85, 2.4, 2.4, .5, gl); m.box('body', -.4, -8.6, 1.9, .8, 7.6, .3, gl);
    both(s => { for (let i = 0; i < 2; i++) { const n = 'v' + s + i; m.bone(n, 'body', s * (1.8 + i * 1.8), -1, -1.9, 8 + i * 4, 0, s * (5 + i * 9)); m.by[n].an = [sway('rx', 6, 1.3, i + s), sway('rz', 3, .9, i)]; m.box(n, -2.4, -25.6 + i * 5, -.1 - i * .3, 4.8, 26.2 - i * 5, .6, i ? vi : vo); } chain(m, 'p' + s, 'body', [s * 3.8, -.6, 0], [0, 0, s * -58], [[3.8, 2.2], [3.4, 1.4, 0, s * 26], [2.6, .8, 0, s * 20]], [hn, hn, cr]); });
    m.bone('ring', 'body', 0, -2, -6.5); m.by.ring.an = [spin('rz', 22)]; for (let i = 0; i < 8; i++) { const n = 'o' + i; m.bone(n, 'ring', 0, 0, 0, 0, 0, i * 45); const w = i % 2 ? 1.5 : 2.2; m.box(n, -w / 2, 12.5, -w / 2, w, i % 2 ? 3.4 : 5.4, w, i % 4 === 0 ? pe : cr); m.box(n, -w / 4, i % 2 ? 11.4 : 11, -w / 4, w / 2, 1.8, w / 2, gl); }
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 3; i++) { m.bone('k' + s + i, a, -.7 + i * .7, -27.6, 0, 0, 0, (1 - i) * -7); m.box('k' + s + i, -.25, -4.6, -.35, .5, 4.8, .7, cr); } m.box(a, -1.2, -20, -1.2, 2.4, .7, 2.4, gl); m.box(a, -1.2, -22.4, -1.2, 2.4, .5, 2.4, gl); chain(m, 'el' + s, a, [0, -13, -.9], [-128, 0, 0], [[3, 1.1], [2.4, .6]], [hn, cr]); });
  } });

/* ===== 魔女：斜めにかぶった大きな帽子、体を包んで広がる長い髪、すそを引いて漂う ===== */
const HAT = (() => { const t = { rx: -9, rz: 17, sx: 2.1, sy: 1.7, c: [0, -9, 0] }, a = t.rx * D2R, b = t.rz * D2R; /* 傾きの中心を頭のてっぺんにする（ゲーム側の座標） */
  const v = [-5 * t.sx, -7.6 - 2 * t.sy + 9, -5 * t.sx], y = v[1] * Math.cos(a) - v[2] * Math.sin(a), z = v[1] * Math.sin(a) + v[2] * Math.cos(a), x = v[0];
  return { rx: t.rx, rz: t.rz, s: [t.sx, t.sy, t.sx], p: [x * Math.cos(b) - y * Math.sin(b) + 5, x * Math.sin(b) + y * Math.cos(b) - 9 + 10.03, z + 5] }; })();
def({ id: 'witch', entities: ['witch'], models: ['witch'], root: .88, legs: ['right_leg', 12], lift: 3,
  parts: { hat: { p: HAT.p, r: [HAT.rx, 0, HAT.rz], s: HAT.s }, body: { s: [.92, 1, .92] }, arms: { s: [1, 1, 1] } },
  build(m, at) {
    const hr = Mat.fur('#3d2a58', '#5a3f86'), h2 = Mat.fur('#5a3f86', '#5fbf8f'), h3 = Mat.fur('#4fae86', '#a6f0b4'), hb = Mat.cloth('#2d2833'), hu = Mat.cloth('#241f2a'), pu = Mat.skin('#8a4fb8'), gd = Mat.metal('#d6a43c'), gl = Mat.glow('#7dff6a'), gls = [Mat.crystal('#e2508a'), Mat.crystal('#53c8e0'), Mat.crystal('#9bdc46'), Mat.crystal('#f0a63c')], ck = Mat.wood('#8a6038');
    /* 髪：帽子の下から流れ、体を包んですそで外へ巻く */
    at('head'); for (let i = 0; i < 11; i++) { const a = 58 + i * 24.4, side = Math.abs(a - 180) / 122, k = 1 - side * .16; chain(m, 'h' + i, 'head', [Math.sin(a * D2R) * 4.3, 7.6, Math.cos(a * D2R) * 4.3], [172, a, 0], [[6 * k, 3.1], [6 * k, 3.3, -5], [6 * k, 3.2, -4], [5.5 * k, 2.8, -7], [5 * k, 2.2, -14], [3.6 * k, 1.5, -26], [2.4, .8, -34]], [hr, hr, h2, h2, h3], j => [sway('rx', 1 + j * .7, 1.2, i * .9 - j * .6), sway('rz', .8 + j * .5, .9, i - j * .5)]); }
    both(s => chain(m, 'sl' + s, 'head', [s * 4.1, 7.4, 3], [176, s * 24, 0], [[5, 2], [5, 1.9, -3], [4.4, 1.6, -5], [3.6, 1.2, -12], [2.2, .7, -24]], [hr, hr, h2, h3], j => [sway('rx', 1 + j * .8, 1.3, j * -.6 + s)]));
    /* 帽子：元の帽子に、波打つ丸いつばと、横へ垂れる長い先を足す */
    m.bone('ht', 'head', 0, 9, 0, HAT.rx, 0, -HAT.rz); for (let i = 0; i < 18; i++) { const a = i * 20, r = a * D2R, back = .5 - .5 * Math.cos(r), n = 'bm' + i; m.bone(n + 'o', 'ht', 0, .2, 0, 0, a); m.bone(n, n + 'o', 0, 0, 8.6, 6 + back * 20 + Math.sin(r * 3 + .6) * 12 - Math.max(0, Math.cos(r)) * 26); m.by[n].an = [sway('rx', 2.2, 1.3, i * .8)]; m.box(n, -2.5, -.75, 0, 5, 1.5, 6.4, hb); m.bone(n + 'b', n, 0, 0, 6.2, 10 + back * 12 + Math.sin(r * 3 + .6) * 9); m.box(n + 'b', -3, -.6, 0, 6, 1.2, 4.6, hu); m.box(n + 'b', -3.05, -.75, 4.3, 6.1, 1.5, .7, pu); }
    const e = chain(m, 'hz', 'ht', [1.2, 11.6, -2.4], [-10, 0, -16], [[5, 7.4], [5, 6.2, -5, -15], [5, 5, -4, -20], [4.8, 3.9, 3, -24], [4.6, 2.9, 5, -26], [4.2, 2, 5, -18], [3.4, 1.2, 0, 18]], [hb], j => [sway('rz', 1 + j * .5, 1.1, j * -.6), sway('rx', .8 + j * .4, .9, j * -.5)]);
    m.bone('lamp', e, 0, 3.4, 0); m.by.lamp.an = [sway('rz', 14, 1.6)]; m.box('lamp', -1.5, .5, -1.5, 3, 3, 3, gl); m.box('lamp', -1.8, -.2, -1.8, 3.6, .9, 3.6, gd);
    m.box('hz_1', -3.4, .6, -3.4, 6.8, 1.2, 6.8, pu); m.box('hz_4', -1.8, .4, -1.8, 3.6, .9, 3.6, pu);
    /* すそ：足を隠して広がる破れ衣。体は少し浮く */
    at('body'); const g1 = Mat.cloth('#3a2450', { torn: 5 }), g2 = Mat.cloth('#54307a', { torn: 7 }); for (let i = 0; i < 12; i++) { const a = i * 30, n = 'g' + i; m.bone(n, 'body', Math.sin(a * D2R) * 2.9, -10, Math.cos(a * D2R) * 2.4, -13 - (i % 2) * 5, a); m.by[n].an = [sway('rx', 4, 1.3, i * 1.1)]; m.box(n, -1.9, -8.4, -.3, 3.8, 8.6, .6, i % 2 ? g2 : g1); m.bone(n + 'b', n, 0, -8, 0, -16); m.by[n + 'b'].an = [sway('rx', 7, 1.3, i * 1.1 - .8)]; m.box(n + 'b', -1.9 , -6.4, -.3, 3.8, 6.6, .6, i % 2 ? g2 : g1); }
    m.box('body', -1.5, -3.2, 2.9, 3, 3, .8, gd); m.box('body', -.8, -2.5, 3.5, 1.6, 1.6, .5, gl);
    /* 薬瓶 */
    m.bone('orb', 'body', 0, -8, 0); m.by.orb.an = [spin('ry', 34)]; for (let i = 0; i < 4; i++) { const n = 'v' + i; m.bone(n, 'orb', 0, 0, 0, 0, i * 90); m.bone(n + 'b', n, 0, 0, 20, 0, 0, i % 2 ? 14 : -12); m.by[n + 'b'].an = [sway('y', 1.8, 1.7, i * 1.6)]; m.box(n + 'b', -1.5, -2, -1.5, 3, 3, 3, gls[i]); m.box(n + 'b', -.7, 1, -.7, 1.4, 1.6, 1.4, gls[i]); m.box(n + 'b', -.8, 2.4, -.8, 1.6, .8, 1.6, ck); }
  } });

/* ===== ウシ：角が頭の横から下へ張り出し、大きな弧を描いて反り上がる。胸毛と尾が伸びる ===== */
def({ id: 'cow', entities: ['cow'], models: ['cow', 'cold_cow', 'warm_cow'], root: 1.3, legs: ['right_hind_leg', 12],
  parts: { head: { p: [0, 1, -1.5], s: [1.18, 1.18, 1.18] }, body: { s: [1.18, 1, 1.12] }, right_front_leg: { p: [-.7, 0, 0], s: [1.35, 1, 1.35] }, left_front_leg: { p: [.7, 0, 0], s: [1.35, 1, 1.35] } },
  build(m, at) {
    const hn = Mat.horn('#d9ccae'), hd = Mat.horn('#6b5a48'), mn = Mat.fur('#d9ccb4', '#f1e9da'), mr = Mat.fur('#4a3528', '#a08766'), dk = Mat.fur('#3a2a22', '#6a4a34'), gl = Mat.glow('#ffd24a'), gd = Mat.metal('#d6a43c');
    at('head'); both(s => { chain(m, 'h' + s, 'head', [s * 3.4, 2.4, 2.6], [10, 0, s * -140], [[3.6, 3], [3.4, 2.8, 4, s * 26], [3.2, 2.5, 5, s * 26], [3.2, 2.1, 5, s * 28], [3.2, 1.7, 4, s * 26], [3, 1.2, -4, s * 14], [2.4, .7, -8, s * -6]], [hd, hd, hn]); }); for (let i = 0; i < 5; i++) chain(m, 'f' + i, 'head', [-2.4 + i * 1.2, 3.6, 1.4 + (i % 2)], [38 - (i % 2) * 64, 0, (2 - i) * 9], [[2.6, 1.6], [2, 1, 20]], [mn]);
    m.bone('bell', 'head', 0, -4.6, -1.6); m.by.bell.an = [sway('rz', 10, 2)]; m.box('bell', -1.5, -3, -1.5, 3, 2.6, 3, gd); m.box('bell', -.6, -3.8, -.6, 1.2, 1, 1.2, gl);
    at('root'); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const a = (i - 2) * 38; chain(m, 'n' + r + i, 'root', [Math.sin(a * D2R) * 5.4, -6.6 + Math.cos(a * D2R) * 4.6, 7.6 - r * 2], [-80 + r * 4, 0, -a], [[3.4, 3.4], [2.8, 2.3, 10], [1.8, 1.2, 8]], [mr, mn], j => [sway('rx', 2.5, 1.5, i + j)]); }
    for (let i = 0; i < 4; i++) chain(m, 'u' + i, 'root', [(i - 1.5) * 1.8, -11.6, 7], [196, 0, (i - 1.5) * -5], [[3.4, 2.4], [2.8, 1.6, -10], [1.6, .9, -6]], [mr, mn], j => [sway('rx', 5, 1.4, i + j)]);
    chain(m, 't', 'root', [0, -3, -9.6], [-138, 0, 0], [[5, 1.2], [5, 1.1, -22], [3.6, 2.6, 6], [3, 1.6, 12]], [dk, dk, mn], j => [sway('rz', 8, 1.7, j * .7)]);
  } });

/* ===== ニワトリ：とさかと尾羽が大きく流れる ===== */
def({ id: 'chicken', entities: ['chicken'], models: ['chicken', 'cold_chicken'], root: 1.55, legs: ['right_leg', 5],
  parts: { head: { p: [0, -.2, .3], s: [1.15, 1.32, 1.15] }, right_wing: { p: [-.4, 0, 0], s: [1.2, 1.25, 1.35] }, left_wing: { p: [.4, 0, 0], s: [1.2, 1.25, 1.35] } },
  build(m, at) {
    const rd = Mat.fur('#c9302c', '#ff9a3a'), wh = Mat.fur('#efe9dc', '#d8c9a8'), gn = Mat.fur('#1f5a58', '#38b89a'), og = Mat.fur('#e07a2a', '#ffd05a'), cl = Mat.horn('#5a4632');
    at('head'); for (let i = 0; i < 4; i++) chain(m, 'c' + i, 'head', [0, 5.6 - i * .5, 1.4 - i * 1], [-10 - i * 26, 0, 0], [[2.8 + i * .5, 1.5], [2.4 + i * .5, 1.1, -14], [1.6, .6, -14]], [rd], j => [sway('rx', 3, 1.8, i + j * .6)]); both(s => { m.bone('w' + s, 'head', s * .6, 0, 2.6); m.by['w' + s].an = [sway('rz', 8, 2, s)]; m.box('w' + s, -.4, -1.4, -.3, .8, 1.8, .6, Mat.skin('#b92a28')); for (let i = 0; i < 4; i++) chain(m, 'g' + s + i, 'head', [s * (.5 + i * .5), .8, 1.2 - i * .9], [168 + i * 12, 0, s * (5 + i * 4)], [[2.2, 1.1], [1.8, .7, -8]], [og], j => [sway('rx', 3, 1.7, i + j)]); });
    at('root'); for (let i = 0; i < 9; i++) { const a = i - 4, long = 1 - Math.abs(a) * .1; chain(m, 't' + i, 'root', [a * .62, -14.4 + Math.abs(a) * .3, -3.6], [-34 - (i % 2) * 16, 0, a * -12], [[5 * long, 1.8], [5 * long, 2, -26], [4.6 * long, 1.8, -30], [3.4 * long, 1, -26]], [i % 2 ? og : wh, i % 2 ? rd : gn], j => [sway('rx', 3, 1.5, i * .5 + j * .6)]); }
    both(s => { const w = side(s) + '_wing'; at(w); for (let i = 0; i < 3; i++) { m.bone('f' + s + i, w, s * (.7 + i * .16), -2.6, -1 - i * 1, 42 + i * 14); m.box('f' + s + i, -.35, -5.4, -.8, .7, 5.6, 1.6, i % 2 ? og : gn); } });
  } });

/* ===== オオカミ：たてがみが逆立ち、尾が三つに分かれる ===== */
def({ id: 'wolf', entities: ['wolf'], models: ['wolf', 'wolf_armor'], root: 1.4, legs: ['right_hind_leg', 8],
  parts: { head: { p: [0, -1.4, -1], s: [1.16, 1.16, 1.16] }, upper_body: { p: [0, -.6, 0], s: [1.2, 1.1, 1.22] }, right_front_leg: { s: [1.3, 1, 1.3] }, left_front_leg: { s: [1.3, 1, 1.3] }, tail: { s: [.02, .02, .02] } },
  build(m, at) {
    const wh = Mat.fur('#e4e1dc', '#a8b7c4'), gy = Mat.fur('#7f7d7c', '#4c5a6c'), bl = Mat.fur('#4c5a6c', '#8fd6f2'), fg = Mat.horn('#f0ead8'), gl = Mat.glow('#7fe4ff');
    at('root'); for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) { const a = (i - 2) * 40; chain(m, 'm' + r + i, 'root', [Math.sin(a * D2R) * 4.6, -13.4 + Math.cos(a * D2R) * 4.3, 5.6 - r * 1.9], [-70 - r * 3, 0, -a], [[2.6, 3.3], [2.4 - r * .1, 2.6, 7], [2, 1.7, 7], [1.4, .8, 6]], [gy, r % 2 ? gy : wh, wh, bl], j => [sway('rx', 2.6, 1.7, i + j + r)]); }
    for (let i = 0; i < 4; i++) chain(m, 'b' + i, 'root', [0, -11, -1.6 - i * 2.1], [-66 - i * 3, 0, 0], [[2.2, 2.8 - i * .3], [1.9, 2 - i * .2, 6], [1.4, 1, 6]], [gy, gy, bl]);
    [-1, 0, 1].forEach(q => chain(m, 't' + (q + 1), 'root', [q * .8, -11.6, -8.6], [-66 + Math.abs(q) * -16, 0, q * -20], [[4.6, 2.2], [5, 3, -10, q * -4], [4.8, 2.4, 14, q * 6], [3.6, 1.2, 14]], [gy, wh, bl], j => [sway('rz', 6, 1.6, q + j * .7), sway('rx', 3, 1.2, q + j)]));
    at('head'); both(s => { chain(m, 'e' + s, 'head', [1 + s * 2, 4.4, -.5], [-16, 0, s * -12], [[1.6, 1.7], [1.5, 1.1, -10], [1, .6, -8]], [gy, gy, bl]); for (let i = 0; i < 3; i++) chain(m, 'cr' + s + i, 'head', [1 + s * (.4 + i * .9), 2.6, -1.4 - i * .3], [-62, 0, s * (-8 - i * 16)], [[2.8, 1.5], [2.2, .8, -10]], [wh, bl], j => [sway('rx', 3, 1.7, i + j)]); m.box('head', 1 + X(s, 1.15, .6), -3.5, 4.1, .6, 2.2, .7, fg); m.box('head', 1 + X(s, 1.25, .35), -4.4, 4.25, .35, 1, .4, fg); m.box('head', 1 + (s > 0 ? 1.4 : -2.6), .6, 1.95, 1.2, .4, .2, gl); chain(m, 'ch' + s, 'head', [1 + s * 2.9, -.6, -.6], [-116, 0, s * -36], [[2.8, 1.8], [2.2, 1, -8]], [wh, bl]); });
  } });

/* ===== ハチ：女王蜂。金の冠、白い毛皮のえり、長く大きな腹、まわりを飛ぶ小さな取り巻き ===== */
def({ id: 'bee', entities: ['bee'], models: ['bee'], root: 1.6, legs: null, lift: 5,
  parts: { right_wing: { p: [-1.6, -.6, 0], s: [1.6, 1, 1.2] }, left_wing: { p: [1.6, -.6, 0], s: [1.6, 1, 1.2] }, stinger: { s: [1.3, 1.3, 1.3] } },
  build(m, at) {
    const gd = Mat.metal('#ffcb3d'), am = Mat.crystal('#f5a51e'), hn = Mat.glow('#ffc43a'), jl = Mat.crystal('#ff5a8c'), dk = Mat.fur('#4a2a1e'), ye = Mat.fur('#e2a02a', '#f3c659'), fu = Mat.fluff('#dccfae'), cg = Mat.gold('#f5a60a'), sp = Mat.skin('#4a342c'), st = Mat.horn('#3f2f2c'), wi = Mat.veil('#fdf0c8');
    at('bone');
    /* 白い毛皮のえり：黒いぶち入り */
    for (let r = 0; r < 3; r++) for (let i = 0; i < 14; i++) { const a = (i + r / 2) * 360 / 14, n = 'r' + r + i; chain(m, n, 'bone', [Math.sin(a * D2R) * 3.5, -.4 + Math.cos(a * D2R) * 3.5, 3 - r * 1.3], [-66, 0, -a], [[1.7, 2.3], [1.5, 1.7, 8]], [fu], j => [sway('rx', 2.4, 1.8, i + j)]); if (r === 1 && i % 2) m.box(n + '_1', -.3, .5, .82, .6, .8, .1, sp); }
    /* 冠：金の輪、とがり七つ、中央に桃色の宝石 */
    m.bone('cr', 'bone', 0, 3.6, .9, -6); for (const z of [-3, 2.4]) m.box('cr', -3.3, 0, z, 6.6, 1.9, .7, cg); both(s => m.box('cr', X(s, 2.6, .7), 0, -2.4, .7, 1.9, 4.8, cg)); m.box('cr', -2.6, 0, -2.4, 5.2, 1.4, 4.8, Mat.skin('#a8324f'));
    [0, 90, 180, 270].forEach((ry, q) => { m.bone('sd' + q, 'cr', 0, 1.8, -.05, 0, ry); [-1, 0, 1].forEach(i => { const k = i ? .85 : ry ? .95 : 1.35, x = i * 2.15 - 1.1, z = ry % 180 ? 2.6 : 2.4; m.box('sd' + q, x, 0, z, 2.2, .75 * k, .7, cg); m.box('sd' + q, x + .35, .75 * k, z + .02, 1.5, .75 * k, .66, cg); m.box('sd' + q, x + .7, 1.5 * k, z + .04, .8, .8 * k, .62, cg); }); });
    m.box('cr', -.8, .5, 2.95, 1.6, 1.6, .5, jl); both(s => m.box('cr', X(s, 1.8, .8), .6, 2.95, .8, .8, .3, jl));
    /* 腹：女王らしく長く大きい。金の帯で締める */
    let p = 'bone'; [[7.2, 7, 3.4, ye], [8.4, 8.2, 3.6, dk], [7.8, 7.6, 3.4, ye], [6.4, 6.2, 3.2, dk], [4.8, 4.6, 2.8, ye], [3.2, 3, 2.4, dk]].forEach(([w, h, l, mt], i, L) => { const n = 'ab' + i; m.bone(n, p, 0, i ? 0 : -.2, i ? -L[i - 1][2] + .2 : -4.6, i < 2 ? -4 : -9); m.by[n].an = [sway('rx', 1.8, 1.6, i * .6)]; m.box(n, -w / 2, -h / 2, -l, w, h, l + .3, mt); if (i % 2) m.box(n, -w / 2 - .2, -h / 2 - .2, -.5, w + .4, h + .4, .7, gd); p = n; });
    m.bone('sg', p, 0, 0, -2.2, -8); m.box('sg', -.8, -.8, -2.4, 1.6, 1.6, 2.6, gd); m.box('sg', -.5, -.5, -5.4, 1, 1, 3.2, st); m.box('sg', -.25, -.25, -7.4, .5, .5, 2.2, hn);
    /* 後ろ羽：裾を引くように長く流れる */
    both(s => { m.bone('hw' + s, 'bone', s * 1.8, 3.6, -1.4, 10, s * 62, s * 16); m.by['hw' + s].an = [sway('rz', s * 9, 22)]; m.box('hw' + s, X(s, 0, 17), 0, -6, 17, 0, 7, wi); chain(m, 'an' + s, 'bone', [s * 2.6, 3.9, 4.3], [44, 0, s * -40], [[2.4, .7], [2.6, .6, -20], [2, .5, -30], [.8, .9]], [dk], j => [sway('rx', 5, 2.4, j + s)]); });
    /* 取り巻き */
    m.bone('orb', 'bone', 0, 4, -3); for (let i = 0; i < 4; i++) { const o = 'o' + i, n = 'mi' + i; m.bone(o, 'orb', 0, 0, 0, 0, [112, 152, 208, 248][i]); m.by[o].an = [sway('ry', 9, 1.1, i * 1.5)]; m.bone(n, o, 0, (i % 3 ? 5 : 0), i % 3 ? 11 : 13.5, 0, -[112, 152, 208, 248][i]); m.by[n].an = [sway('y', 1.2, 2.4, i * 1.7), sway('rz', 9, 3, i)]; m.box(n, -.9, -.9, .5, 1.8, 1.8, 1.3, ye); m.box(n, -1, -1, -.6, 2, 2, 1.2, dk); m.box(n, -.9, -.9, -1.8, 1.8, 1.8, 1.3, ye); m.box(n, -.2, -.2, -2.7, .4, .4, 1, st); both(s => { m.box(n, X(s, .45, .3), -.1, 1.72, .3, .6, .15, sp); m.bone(n + 'w' + s, n, s * .4, .95, 0, 0, s * 24, s * 28); m.by[n + 'w' + s].an = [sway('rz', s * 24, 36, i)]; m.box(n + 'w' + s, X(s, 0, 2.4), 0, -1, 2.4, 0, 1.7, wi); }); }
  } });

/* ===== アイアンゴーレム：拳が巨大化し、根付いた花木が育つ ===== */
def({ id: 'iron_golem', entities: ['iron_golem'], models: ['iron_golem'], root: 1.18, legs: ['right_leg', 13],
  parts: { head: { s: [.98, .98, .98] }, body: { s: [1.12, 1, 1.1] }, right_arm: { p: [3.9, 0, 0], s: [1.5, 1.02, 1.6] }, left_arm: { p: [-3.9, 0, 0], s: [1.5, 1.02, 1.6] }, right_leg: { p: [-1, 0, 0], s: [1.2, 1, 1.2] }, left_leg: { p: [1, 0, 0], s: [1.2, 1, 1.2] } },
  build(m, at) {
    const ir = Mat.rock('#c7bcae'), id = Mat.rock('#9d9186'), vn = Mat.wood('#4c6b34'), lf = Mat.fur('#4f8a3a', '#8cc25a'), pt = Mat.skin('#c62f2a'), pc = Mat.glow('#ffd24a'), gl = Mat.glow('#ff8a4a');
    const flower = (n, p, pos, rot, k = 1) => { m.bone(n, p, ...pos, ...rot); m.box(n, -.4 * k, 0, -.4 * k, .8 * k, 2 * k, .8 * k, vn); for (let i = 0; i < 5; i++) { m.bone(n + i, n, 0, 2 * k, 0, 0, i * 72); m.bone(n + i + 'p', n + i, 0, 0, .6 * k, -24); m.box(n + i + 'p', -1.2 * k, -.2, 0, 2.4 * k, .5 * k, 2.6 * k, pt); } m.box(n, -.9 * k, 1.8 * k, -.9 * k, 1.8 * k, 1.1 * k, 1.8 * k, pc); };
    at('body'); for (const [x, y, w, h] of [[1, -.6, 1, 2.2], [0, -2.4, 1.2, 2.2], [1, -4.4, 1.1, 2.2], [.1, -6.2, 1.2, 2.2], [-1.2, -8, 1.3, 2.2], [2, -3.4, 1.8, .9], [3.6, -4.2, .9, 1.4], [-1.9, -5.6, 1.9, .9], [-3, -6.8, 1, 1.5]]) m.box('body', x, y, 5.85, w, h, .3, gl); flower('fb', 'body', [-4, 2, -3], [-24, 20, 18], 1.6); flower('fc', 'body', [3.4, 2, -4], [-38, 0, -14], 1.2);
    for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1; m.bone('vb' + i, 'body', s * (5 + i % 3 * 1.4), 2, -4.8, 6, 0, s * -4); m.by['vb' + i].an = [sway('rx', 3, 1.2, i)]; m.box('vb' + i, -1, -10 - i % 3 * 3, 0, 2, 10 + i % 3 * 3, 0, Mat.cloth('#5d8f3e', { torn: 5 })); }
    both(s => { const a = side(s) + '_arm'; at(a); const ms = Mat.fur('#5f7f45', '#87a35c'); [[11, 1.4, 0, 6.4, 5.6, 7, 9, 14, 8, 0], [9.4, 3.6, -2.4, 3.8, 3.6, 4, 24, -20, -16, 1], [13, 3.4, 2, 3.4, 3.4, 3.8, -18, 26, 20, 0], [11.6, 5, -.6, 3.6, 2.4, 3.8, 10, 34, -12, 2], [10.8, -24.4, 0, 6.2, 7.6, 7.2, -7, 12, 7, 0], [13.4, -23, 2.2, 3.4, 4.6, 3.6, 22, -14, 18, 1], [8.8, -26.4, -2, 3.8, 4.2, 4.2, -20, 22, -14, 1], [12, -27.6, 1.4, 4.2, 3.4, 4.4, 12, -28, 10, 0], [13, -21, -2.2, 3, 3.2, 3.4, -24, 18, 26, 2]].forEach(([x, y, z, w, h, d, i, j, k, c], q) => { const n = 'rk' + s + q; m.bone(n, a, s * x, y, z, i, s * j, s * k); m.box(n, -w / 2, -h / 2, -d / 2, w, h, d, [ir, id, ms][c]); }); for (let i = 0; i < 3; i++) { m.bone('vv' + s + i, a, s * (9 + i * 1.8), 0, i % 2 ? 4.3 : -4.3); m.by['vv' + s + i].an = [sway('rz', 4, 1.4, i)]; m.box('vv' + s + i, -1, -9 - i * 2, 0, 2, 9 + i * 2, 0, Mat.cloth('#5d8f3e', { torn: 4 })); } });
    flower('fa', 'left_arm', [10.6, 6.6, 1], [0, 0, -12], 1.7); flower('fd', 'right_arm', [-9.4, 6.4, 2.4], [22, 0, 20], 1.05);
    at('head'); for (let i = 0; i < 6; i++) chain(m, 'l' + i, 'head', [(i - 2.5) * 1.2, 11.6, -1.4 + (i % 2) * 1.6], [-34 - (i % 2) * 22, 0, (2.5 - i) * 13], [[2.8, 1.5], [2.4, 1, -18]], [lf], j => [sway('rx', 4, 1.5, i + j)]);
  } });

/* ===== ブタ：丸まった尻尾の「ぐるぐる」が全身に広がった姿。首元から尻尾の先まで、一本の太い輪で続いている ===== */
def({ id: 'pig', entities: ['pig'], models: ['pig', 'cold_pig', 'warm_pig'], root: 1.36, legs: ['right_hind_leg', 6],
  parts: { head: { p: [0, -.8, -1.8], s: [1.24, 1.24, 1.14] }, body: { p: [0, .4, .2], s: [.94, .96, 1] }, right_front_leg: { p: [-2.6, 0, .3], s: [1.35, 1, 1.35] }, left_front_leg: { p: [2.6, 0, .3], s: [1.35, 1, 1.35] }, right_hind_leg: { p: [-2.6, 0, .3], s: [1.35, 1, 1.35] }, left_hind_leg: { p: [2.6, 0, .3], s: [1.35, 1, 1.35] } },
  build(m, at, shed, only, tint) {
    const pk = Mat.soft('#f4f4f4'), pn = Mat.soft('#d9668a'), hf = Mat.soft('#b9345f'), no = Mat.soft('#7c2a45'), sw = Mat.soft('#d2476f'), mix = (a, b, k) => '#' + [1, 3, 5].map(q => Math.round(parseInt(a.substr(q, 2), 16) * (1 - k) + parseInt(b.substr(q, 2), 16) * k).toString(16).padStart(2, '0')).join(''), sk = c => { const t = Mat.plain(c); tint.add(t); return t; }; tint.add(pk);
    at('head'); m.box('head', -2.7, -3.6, 7.6, 5.4, 3.7, 2, pk); m.box('head', -2.2, -3.1, 9.5, 4.4, 2.7, .5, pn); both(q => m.box('head', X(q, .6, 1), -2.5, 9.95, 1, 1.5, .15, no));
    /* 巻き尾：付け根から輪が広がり、上へ向かって細くなるらせん。軸(+Y)ごと伸び縮みする */
    at('root');
    /* ほおの渦巻き */
    at('head'); both(q => { const M = 20; for (let i = 0; i < M; i++) { const f = k => { const a = k / M * Math.PI * 3.6 + 1, R = .2 + k / M * 1.9; return [Math.cos(a) * R, Math.sin(a) * R]; }, A = f(i), B = f(i + 1), l = Math.hypot(B[0] - A[0], B[1] - A[1]), n = 'sp' + q + i; m.bone(n, 'head', q * 4, -1.2 + A[1], 3.4 + A[0], Math.atan2(B[0] - A[0], B[1] - A[1]) / D2R, 0, 0); m.box(n, -.3, -.1, -.28, .6, l + .2, .56, sw); } });
    /* 胴から尻尾まで一本のらせん。軸は胴の中を後ろへ進み、おしりで上へ曲がる */
    at('root'); const NB = 120, N = 212, ease = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const axis = []; { let y = -14, z = 6.9, g = Math.PI / 2; for (let i = 0; i <= N + 1; i++) { const u = i / NB, a = 56 * ease(.88, 1.12, u) * D2R, st = i < NB ? 15.2 / NB : .23; axis.push([y, z, a, g]); y += Math.sin(a) * st; z -= Math.cos(a) * st; g += Math.PI * 2 / (i < NB ? 40 : 35); } }
    const rad = i => { const u = i / NB, t = Math.max(0, (i - NB) / (N - NB)); return i <= NB ? 5.7 * (.84 + .16 * ease(0, .25, u)) * (1 - .3 * ease(.8, 1, u)) : 4 + 3 * ease(0, .3, t) - 4.6 * ease(.42, 1, t); };
    const P = i => { const [y, z, a, g] = axis[i], R = rad(i), c = Math.cos(g) * R, d = Math.sin(g) * R; return [c, y + Math.cos(a) * d, z + Math.sin(a) * d]; };
    const Q = [0, axis[NB][0], axis[NB][1]], fi = -34 * D2R, turn = v => [v[0], v[1] * Math.cos(fi) + v[2] * Math.sin(fi), -v[1] * Math.sin(fi) + v[2] * Math.cos(fi)];
    m.bone('tb', 'root', ...Q, -34); m.by.tb.an = [sway('sy', .1, 3.4), sway('rx', 3.5, 1.7), sway('rz', 3.5, 1.3)];
    for (let i = 0; i < N; i++) {
      const tail = i >= NB; let A = P(i), d = P(i + 1).map((v, q) => v - A[q]), ax = [0, Math.sin(axis[i][2]), -Math.cos(axis[i][2])]; const l = Math.hypot(...d), t = Math.max(0, (i - NB) / (N - NB));
      if (tail) { A = turn(A.map((v, q) => v - Q[q])); d = turn(d); ax = turn(ax); }
      /* 向き: Y=輪の進む方向、X=らせんの軸、Z=外側。輪どうしがねじれない */
      const Y = d.map(v => v / l), dot = ax[0] * Y[0] + ax[1] * Y[1] + ax[2] * Y[2]; let Xa = ax.map((v, q) => v - dot * Y[q]); const xl = Math.hypot(...Xa); Xa = Xa.map(v => v / xl); const Za = [Xa[1] * Y[2] - Xa[2] * Y[1], Xa[2] * Y[0] - Xa[0] * Y[2], Xa[0] * Y[1] - Xa[1] * Y[0]];
      const n = 'co' + i, w = tail ? 4.4 - 3 * Math.pow(t, 1.3) : 4.6, col = sk(mix('#f4f4f4', '#dc5f9e', Math.pow(ease(.45, 1.7, i / NB), 1.15)));
      m.bone(n, tail ? 'tb' : 'root', ...A, Math.atan2(Y[2], Za[2]) / D2R, Math.asin(Math.max(-1, Math.min(1, -Xa[2]))) / D2R, Math.atan2(Xa[1], Xa[0]) / D2R);
      const e = .16; m.box(n, -w / 2, -e, -w * .3, w, l + e * 2, w * .6, col); m.box(n, -w * .31, -e, -w / 2, w * .62, l + e * 2, w, col);
    }
    ['right_front_leg', 'left_front_leg', 'right_hind_leg', 'left_hind_leg'].forEach(n => { at(n); both(q => m.box(n, X(q, .15, 1.6), -6.02, 1.2, 1.6, 1.7, 1.5, hf)); });
  } });

/* ===== ヒツジ：巻き角と、雲のような毛。毛は染めた色になり、刈ると消える ===== */
def({ id: 'sheep', entities: ['sheep'], models: ['sheep'], root: 1.26, legs: ['right_hind_leg', 12],
  parts: { head: { p: [0, -.6, -1.4], s: [1.16, 1.16, 1.16] }, right_front_leg: { p: [-.6, 0, 0] }, left_front_leg: { p: [.6, 0, 0] } },
  build(m, at, shed) {
    const w1 = Mat.fluff('#e9e9ec'), w2 = Mat.fluff('#d2d2d9'), hn = Mat.horn('#c9a566'), hd = Mat.horn('#8a6638'), ht = Mat.horn('#f2dfae'), gl = Mat.glow('#ffd76a'); [w1, w2].forEach(x => shed.add(x));
    const puff = (n, p, pos, r, k, an) => { m.bone(n, p, ...pos, ...r); m.by[n].an = an; m.box(n, -k, -k * .72, -k * .72, k * 2, k * 1.44, k * 1.44, w1); m.box(n, -k * .72, -k, -k * .72, k * 1.44, k * 2, k * 1.44, w1); m.box(n, -k * .72, -k * .72, -k, k * 1.44, k * 1.44, k * 2, w2); };
    at('head'); both(s => { chain(m, 'h' + s, 'head', [s * 2.2, 3, 1], [8, 0, s * -74], [[4.6, 3.4], [3.8, 3.5, -72], [3.8, 3.3, 5, s * -40], [3.7, 3.1, 5, s * -42], [3.5, 2.8, 6, s * -44], [3.2, 2.4, 6, s * -46], [2.9, 2, 7, s * -46], [2.5, 1.4, 8, s * -40], [1.8, .7, 8, s * -30]], [hd, hn, hn, hd, hn, hn, hd, ht, gl]); });
    for (let i = 0; i < 5; i++) puff('t' + i, 'head', [[0, 4.3, 2.4], [-1.9, 4, 1], [1.9, 4, 1], [0, 5, .2], [0, 3.6, 3.8]][i], [0, i * 20, i * 13], [1.9, 1.7, 1.7, 1.9, 1.2][i], [sway('y', .15, 1.5, i)]);
    at('root'); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = (i + r / 2) * 40; puff('n' + r + i, 'root', [Math.sin(a * D2R) * (5 - r * .2), -9.6 + Math.cos(a * D2R) * 4.6, 7.4 - r * 2.3], [0, a * .4, -a], 2.7 + ((i * 7 + r * 5) % 4) * .3, [sway('y', .2, 1.4, i + r)]); }
    for (let i = 0; i < 9; i++) puff('b' + i, 'root', [(i % 3 - 1) * 3.4, -4.6 + (i % 3 === 1 ? 1 : 0), .6 - Math.floor(i / 3) * 3.3], [0, i * 33, 0], 2.9 + (i * 5 % 3) * .35, [sway('y', .25, 1.3, i)]);
    both(s => { for (let i = 0; i < 6; i++) puff('sd' + s + i, 'root', [s * 5.4, -7.2 - (i % 2) * 3.6, .4 - Math.floor(i / 2) * 3.2], [i * 21, 0, 0], 2.6 + (i % 3) * .3, [sway('y', .2, 1.3, i * 1.3)]); });
    for (let i = 0; i < 7; i++) puff('bk' + i, 'root', [(i % 3 - 1) * 3.4, -6.6 - Math.floor(i / 3) * 3, -7.8], [0, i * 41, 0], 2.5 + (i % 2) * .4, [sway('y', .2, 1.3, i)]);
    for (let i = 0; i < 4; i++) puff('tl' + i, 'root', [0, -7 + i * 1.6, -10.6 - i * 2], [0, i * 30, 0], 2.7 - i * .42, [sway('y', .3, 1.7, i)]);
  } });

/* ===== ブレイズ：炎の冠と、宙に浮く溶岩の拳。下は燃えさかる尾になる ===== */
def({ id: 'blaze', entities: ['blaze'], models: ['blaze'], root: 1.12, legs: null, lift: 5,
  parts: Object.fromEntries([['head', { s: [1.24, 1.24, 1.24] }], ...Array.from({ length: 12 }, (_, i) => ['part' + i, { s: [1.3, 1.45, 1.3] }])]),
  build(m, at) {
    const hn = Mat.horn('#6b2c12'), ht = Mat.glow('#ffb02a'), lv = Mat.rock('#5a2a18', '#ff8a1a'), l2 = Mat.rock('#3c1d14', '#ffc23a'), f1 = Mat.flame('#fff0a0', '#ff7a10'), f2 = Mat.flame('#ffc83a', '#e0340a'), go = Mat.glow('#ffd45a'), or = Mat.glow('#ff8a1a');
    at('head'); both(s => chain(m, 'h' + s, 'head', [s * 3.4, 2.6, .6], [-8, 0, s * -78], [[3.4, 2.8], [3.2, 2.3, 0, s * 34], [3, 1.7, 0, s * 32], [2.6, 1.1, 0, s * 12], [1.8, .6]], [hn, hn, hn, ht]));
    for (let i = 0; i < 7; i++) { const a = i * 360 / 7, n = 'fc' + i; m.bone(n, 'head', Math.sin(a * D2R) * 2.8, 3.8, Math.cos(a * D2R) * 2.8, -12, a); m.by[n].an = [sway('sy', .25, 8, i * 1.7), sway('rx', 5, 4, i)]; m.box(n, -2.4, 0, 0, 4.8, 6 + (i % 2) * 2.4, 0, i % 2 ? f1 : f2); }
    m.bone('fm', 'head', 0, 3.8, 0); m.by.fm.an = [sway('sy', .2, 7)]; m.box('fm', -3, 0, 0, 6, 10, 0, f1); m.box('fm', 0, 0, -3, 0, 10, 6, f1);
    /* 胴：溶岩の芯。下へ細くなり、炎の尾が揺れる */
    at('root'); m.box('root', -3.1, -9.6, -2.6, 6.2, 4.6, 5.2, lv); m.box('root', -1.4, -8.6, 2.2, 2.8, 2.8, .8, go); let p = 'root'; [[5, 3.6], [4.4, 3.4], [3.6, 3.2], [2.8, 3], [1.8, 2.6]].forEach(([w, l], i) => { const n = 'sp' + i; m.bone(n, p, 0, i ? -l + .1 : -9.4, 0); m.by[n].an = [sway('rx', 4, 1.6, i * -.7), sway('rz', 4, 1.3, i * -.7)]; m.box(n, -w / 2, -l, -w / 2, w, l, w, i % 2 ? or : l2); if (i > 0) { m.bone(n + 'f', n, 0, -l * .5, 0, 180); m.by[n + 'f'].an = [sway('sy', .25, 7, i)]; m.box(n + 'f', -w * .9, 0, 0, w * 1.8, 5, 0, f2); m.box(n + 'f', 0, 0, -w * .9, 0, 5, w * 1.8, f2); } p = n; });
    /* 拳 */
    both(s => { const n = 'fi' + s; m.bone(n, 'root', s * 14, -9, 5, 8, s * -14, s * 8); m.by[n].an = [sway('y', 1.4, 1.5, s), sway('rx', 6, 1.2, s)]; m.box(n, -2.9, -2.8, -3, 5.8, 5.6, 5.4, lv); m.box(n, -2.2, -2.2, -4, 4.4, 4.4, 1.2, go); for (let i = 0; i < 4; i++) { m.box(n, -2.9 + i * 1.5, -.4, 2, 1.3, 2.6, 2.2, l2); m.box(n, -2.8 + i * 1.5, -2.6, 2.4, 1.1, 2.3, 1.3, l2); } m.box(n, X(s, -4.2, 1.7), -1.6, .2, 1.7, 2.2, 3.4, l2); for (let i = 0; i < 3; i++) { m.bone(n + i, n, (i - 1) * 1.7, 1.8, -3.2, -72 + i * 9); m.by[n + i].an = [sway('sy', .3, 8, i + s)]; m.box(n + i, -2, 0, 0, 4, 7 - (i % 2) * 2, 0, f1); m.box(n + i, 0, 0, -2, 0, 7 - (i % 2) * 2, 4, f2); } });
  } });

/* ===== ガスト：クラゲのようなひだと長い帯 ===== */
def({ id: 'ghast', entities: ['ghast'], models: ['ghast'], root: 1.08, legs: null, lift: 4,
  parts: Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['tentacle' + i, { s: [1.5, 1.7, 1.5] }])),
  build(m, at) {
    const wh = Mat.skin('#e9e7ea'), gy = Mat.skin('#b9b7c2'), vl = Mat.cloth('#e6e3ea', { torn: 3 }), v2 = Mat.cloth('#bcd9e4', { torn: 3 }), te = Mat.glow('#6fe6ff'), rd = Mat.glow('#ff5a5a'), fl = Mat.flame('#d8fbff', '#58b8e8'), cr = Mat.crystal('#9be9ff'), t0 = Mat.fluff('#e6e4ea'), t1 = Mat.fluff('#cfe0ea'), t2 = Mat.fluff('#a6dcee');
    at('body');
    /* すそのひだ：顔の下から傘のように広がる、一枚続きの膜。二段 */
    const sk = Mat.mem('#efedf2', '#8fdcf2', 2); for (let r = 0; r < 2; r++) { const L = r ? 9 : 6.5; for (let q = 0; q < 8; q++) { const e = 'e' + r + q, c = q % 2; m.bone(e, 'body', 0, -7.2 - r * .5, 0, 0, q * 45); for (let i = 0; i < (c ? 1 : 3); i++) { const n = 'v' + r + q + i, w = c ? 6.4 : 5.6; m.bone(n, e, c ? 0 : (i - 1) * 5.4, 0, (c ? 10.2 : 7.6) - r * .8, -118 + r * 14); m.by[n].an = [sway('rx', 7, 1.4, i * .7 + q * 1.1 + r)]; m.box(n, -w / 2, 0, -L, w, 0, L, sk); } } }
    /* 長い帯 */
    both(s => { for (let q = 0; q < 2; q++) { let p = 'body'; for (let i = 0; i < 6; i++) { const n = 'rb' + s + q + i, w = [1.8, 2.2, 2.2, 1.8, 1.3, .8][i]; m.bone(n, p, i ? 0 : s * 5, i ? -4.4 : -7.2, i ? 0 : q ? -5 : 4.4, i ? (q ? 5 : -3) : q ? 16 : -8, 0, i ? 0 : s * 12); m.by[n].an = [sway('rx', 6, 1.1, i * -.7 + q * 2 + s), sway('rz', 5, .9, i * -.6 + s)]; m.box(n, -w / 2, -4.6, -.2, w, 5, .4, i > 3 ? te : i > 1 ? v2 : vl); p = n; } } });
    /* 頭：なめらかに後ろへ流れる触手と、青い鬼火 */
    for (let i = 0; i < 7; i++) { const x = (i - 3) * 2.2, k = 1 - Math.abs(i - 3) * .1; chain(m, 'tp' + i, 'body', [x, 7.4, 1.5 - Math.abs(i - 3) * 1.4], [-34 - (i % 2) * 14, 0, x * -4], [[3.4 * k, 2.6], [3.2 * k, 2.3, -10], [3 * k, 1.9, -12], [2.8 * k, 1.5, -12], [2.4 * k, 1, -10], [1.6, .6, -8]], [t0, t0, t1, t1, t2, te], j => [sway('rx', 3 + j, 1.3, i * .8 + j * -.7), sway('rz', 2 + j, 1, i + j * -.6)]); }
    m.bone('fl', 'body', 0, 7.8, 0); m.by.fl.an = [sway('sy', .2, 5)]; for (let i = 0; i < 4; i++) { m.bone('fl' + i, 'fl', 0, 0, 0, 0, i * 45); m.box('fl' + i, -4, 0, 0, 8, 7, 0, fl); }
  } });

/* ===== ファントム：4枚の翼と、先が割れた長い尾 ===== */
def({ id: 'phantom', entities: ['phantom'], models: ['phantom'], root: 1.2, legs: null, lift: 0,
  parts: { left_wing_base: { s: [1.22, 1.1, 1.3] }, right_wing_base: { s: [1.22, 1.1, 1.3] }, head: { s: [1.15, 1.2, 1.15] } },
  build(m, at) {
    const bl = Mat.skin('#46549a'), bd = Mat.skin('#2c3568'), bn = Mat.bone('#cbc6b0'), gl = Mat.glow('#9dff3a'), mm = Mat.mem('#2f3a78', '#8cf25a', 2), m3 = Mat.mem('#3b4788', '#8cf25a', 3), hn = Mat.horn('#d8d3bd');
    at('body'); both(s => { const n = 'rw' + s, x0 = -.5 + s * 2; m.bone(n, 'body', x0, .4, .4, 0, s * 34, s * 14); m.by[n].an = [sway('rz', s * 13, 2.6, 1.6)]; m.box(n, X(s, 0, 11), -.6, -1.1, 11, 1.3, 1.4, bn); m.box(n, X(s, 0, 11), 0, -8.6, 11, 0, 8, mm); m.bone(n + 'b', n, s * 10.8, 0, 0, 0, s * 26, s * 8); m.by[n + 'b'].an = [sway('rz', s * 16, 2.6, .8)]; m.box(n + 'b', X(s, 0, 9), -.4, -.9, 9, .9, 1.1, bn); m.box(n + 'b', X(s, 0, 9), 0, -7.4, 9, 0, 6.8, mm); });
    for (let i = 0; i < 5; i++) chain(m, 'sp' + i, 'body', [-.5, 1.6, 6 - i * 1.9], [-48, 0, 0], [[2.6 - Math.abs(i - 1.5) * .3, 1.5], [2.4, .8, -14]], [bd, gl]);
    both(s => { const a = side(s) + '_wing_tip'; at(a); m.box(a, X(s, 0, 13), -.52, -13.5, 13, 0, 7, m3); chain(m, 'cl' + s, a, [s * 12.6, -.4, -.4], [0, 0, s * -78], [[3, 1.3], [2.6, .9, 0, s * -26], [1.8, .4, 0, s * -26]], [hn]); chain(m, 'ck' + s, a, [s * .4, 0, -.3], [58, 0, s * -16], [[2.4, 1.3], [2.2, .7, -24]], [hn]); });
    at('head'); both(s => { chain(m, 'h' + s, 'head', [-.5 + s * 2.6, .8, 1.2], [-58, 0, s * -26], [[3.4, 1.6], [3.4, 1.3, -12, s * 8], [3, .9, 10, s * 8], [2.2, .5, 16]], [bd, bl, hn, gl], j => [sway('rx', 1.5, 1.4, j)]); chain(m, 'jw' + s, 'head', [-.5 + s * 2.7, -1.6, 4], [104, 0, s * 20], [[2.4, 1], [2, .5, 24, s * -26]], [hn]); }); m.box('head', -1.1, .9, 3.2, 1.2, 1, 2.1, gl);
    /* 尾 */
    at('tail_tip'); const e = chain(m, 'tl', 'tail_tip', [-.5, -.5, -5.4], [-92, 0, 0], [[5, 1.9], [5, 1.6, 4], [4.6, 1.3, 5], [4, 1.1, 5]], [bl, bd], j => [sway('rx', 5, 1.7, j * -.8), sway('rz', 5, 1.3, j * -.8)]);
    both(s => { m.bone('tf' + s, e, 0, 3.4, 0, 90, s * 30, 0); m.by['tf' + s].an = [sway('ry', 6, 1.5, s)]; m.box('tf' + s, -.6, -.4, -9.5, 1.2, .8, 9.6, bn); m.box('tf' + s, X(s, .4, 5), 0, -9, 5, 0, 8.4, mm); for (let i = 0; i < 3; i++) { m.bone('ts' + s + i, 'tl_' + i, 0, 2.4, 0, 0, 0, s * -58); m.box('ts' + s + i, -.35, 0, -.35, .7, 3.4 - i * .5, .7, gl); } });
  } });

/* ===== ウィザースケルトン：両肩の頭蓋骨、破れたマント、黒い王の角 ===== */
def({ id: 'wither_skeleton', entities: ['wither_skeleton'], models: ['wither_skeleton'], root: 1.16, legs: ['right_leg', 12],
  parts: { head: { s: [1.08, 1.08, 1.08] }, body: { s: [1.25, 1, 1.3] }, right_arm: { p: [-2.2, 0, 0], s: [1.75, 1.18, 1.75] }, left_arm: { p: [2.2, 0, 0], s: [1.75, 1.18, 1.75] }, right_leg: { s: [1.5, 1, 1.5] }, left_leg: { s: [1.5, 1, 1.5] } },
  build(m, at) {
    const b1 = Mat.bone('#4a4a50'), b2 = Mat.bone('#2f2f35'), hn = Mat.horn('#5c5a62'), ht = Mat.horn('#a9a4b4'), ey = Mat.glow('#8fd0ff'), fl = Mat.flame('#cdefff', '#3a6fd8'), cp = Mat.cloth('#1f1c24', { torn: 9 }), ci = Mat.cloth('#3a2a4c', { torn: 9 }), dk = Mat.skin('#121216');
    const skull = (n, p, pos, r, s) => { m.bone(n, p, ...pos, ...r); m.by[n].an = [sway('rz', 3, 1.4, s), sway('rx', 3, 1.7, s)]; m.box(n, -2.7, -.6, -2.8, 5.4, 4.6, 5.4, b1); m.box(n, -2.1, -1.8, -1, 4.2, 1.4, 3.4, b2); both(q => { m.box(n, X(q, .5, 1.6), .7, 2.45, 1.6, 1.5, .3, dk); m.box(n, X(q, .9, .8), 1, 2.62, .8, .8, .25, ey); }); m.box(n, -.4, -.1, 2.45, .8, .7, .3, dk); for (let i = 0; i < 4; i++) m.box(n, -1.7 + i * .9, -1.7, 2.2, .6, 1, .4, ht); both(q => chain(m, n + 'h' + q, n, [q * 2, 3.4, -.6], [-20, 0, q * -40], [[2, 1.1], [1.8, .6, 0, q * 30]], [hn, ht])); };
    at('body'); both(s => { skull('sk' + s, 'body', [s * 5.2, 1.6, .2], [0, s * 16, s * -10], s); for (let i = 0; i < 3; i++) { const n = 'rb' + s + i; m.bone(n, 'body', s * 3, -4 - i * 2.2, 1.6, 0, s * -30, s * -8); m.box(n, X(s, 0, 3), -.5, -.5, 3, 1, 1, b1); m.bone(n + 'b', n, s * 2.8, 0, 0, 0, s * -78, 0); m.box(n + 'b', X(s, 0, 2), -.45, -.45, 2, .9, .9, b1); m.bone(n + 'c', n + 'b', s * 1.8, 0, 0, 0, s * -48); m.box(n + 'c', X(s, 0, 1.8), -.4, -.4, 1.8, .8, .8, b1); m.bone(n + 'd', n + 'c', s * 1.6, 0, 0, 0, s * -34); m.box(n + 'd', X(s, 0, 1.6), -.28, -.28, 1.6, .56, .56, ht); } });
    m.box('body', -1.4, -6.4, .4, 2.8, 2.8, 1.8, ey); for (let i = 0; i < 4; i++) chain(m, 'sp' + i, 'body', [0, -1 - i * 2.7, -1.8], [-62, 0, 0], [[2.8 - i * .3, 1.8], [2.4 - i * .3, 1, -18], [1.4, .5, -16]], [b2, hn, ht]);
    for (let i = 0; i < 7; i++) { const n = 'cp' + i; m.bone(n, 'body', (i - 3) * 1.25, .4, -2.5 - (i % 2) * .3, 7 + (i % 2) * 3, (i - 3) * -3, (i - 3) * 3); m.by[n].an = [sway('rx', 4, 1.3, i * .8)]; m.box(n, -1.2, -9, -.3, 2.4, 9.4, .5, i % 2 ? ci : cp); m.bone(n + 'b', n, 0, -8.6, 0, 5); m.by[n + 'b'].an = [sway('rx', 7, 1.3, i * .8 - .8)]; m.box(n + 'b', -1.4, -9.6, -.3, 2.8, 10, .5, i % 2 ? ci : cp); }
    at('head'); both(s => { chain(m, 'h' + s, 'head', [s * 3.4, 6, -.6], [-6, 0, s * -70], [[3.4, 2.4], [3.4, 2, -6, s * 34], [3.2, 1.5, -8, s * 30], [3, 1, -10, s * 8], [2, .5]], [b2, hn, hn, ht]); chain(m, 'g' + s, 'head', [s * 2, 7.6, 1.6], [-30, 0, s * -20], [[2.4, 1.4], [2.2, .8, -16, s * 12]], [hn, ht]); });
    m.bone('hf', 'head', 0, 7.4, -.6, -14); m.by.hf.an = [sway('sy', .2, 7), sway('rx', 5, 3)]; m.box('hf', 0, 0, -4, 0, 8, 7, fl); m.box('hf', -3, 0, 0, 6, 7, 0, fl);
    both(s => { const a = side(s) + '_arm'; at(a); chain(m, 'el' + s, a, [s * .3, -4, -.6], [-128, 0, s * -10], [[2.6, 1.1], [2.2, .6, 12]], [hn, ht]); for (let i = 0; i < 3; i++) m.box(a, -1 + i * .72, -12, -.3, .5, 2.4, .8, ht); });
  } });

/* ===== ウォーデン：枝角、開いた肋骨の奥で光る魂、背中の結晶 ===== */
def({ id: 'warden', entities: ['warden'], models: ['warden'], root: 1.1, legs: ['right_leg', 13],
  parts: { left_arm: { p: [2.6, 0, 0], s: [1.3, 1.03, 1.35] }, right_arm: { p: [-2.6, 0, 0], s: [1.3, 1.03, 1.35] }, left_tendril: { s: [1.15, 1.15, 1] }, right_tendril: { s: [1.15, 1.15, 1] }, left_leg: { p: [.6, 0, 0], s: [1.2, 1, 1.25] }, right_leg: { p: [-.6, 0, 0], s: [1.2, 1, 1.25] } },
  build(m, at) {
    const sk = Mat.skin('#12343c'), sd = Mat.skin('#0b2029'), bn = Mat.bone('#d3ccaa'), hd = Mat.horn('#1c5560'), gl = Mat.glow('#36e6ee'), cr = Mat.crystal('#1fb4c4'), fl = Mat.flame('#c8ffff', '#189ab0'), bd = Mat.bone('#a79f80');
    at('head'); both(s => { const a = chain(m, 'an' + s, 'head', [s * 6, 14.6, -1], [-14, 0, s * -40], [[6, 3.2], [6, 2.7, -4, s * -14], [5.6, 2.2, 2, s * 26], [5, 1.6, 4, s * 24], [3.6, 1, 0, s * 10]], [sk, hd, hd, hd, gl]); [[0, 4, -70, 5], [1, 3.6, 44, 6], [2, 3, -58, 5], [3, 2.4, 40, 3.6]].forEach(([j, y, r, l], i) => chain(m, 'ab' + s + i, 'an' + s + '_' + j, [0, y, 0], [i % 2 ? 24 : 8, 0, s * r], [[l * .55, 1.7 - i * .15], [l * .5, .9, 0, s * (r > 0 ? -22 : 22)]], [hd, gl])); for (let i = 0; i < 2; i++) chain(m, 'fg' + s + i, 'head', [s * (6.2 - i * 2.4), 1.2, 5], [160, 0, s * 6], [[2.4 - i * .5, 1.3], [1.6, .6, 10]], [bn]); });
    at('body'); both(s => { for (let i = 0; i < 4; i++) { const l = [6, 7, 6.6, 5.2][i], n = 'rb' + s + i; m.bone(n, 'body', s * 7.4, 9 - i * 4.2, 3.6, 0, s * -36, s * (8 - i * 7)); m.by[n].an = [sway('ry', s * 6, 1.5, i * .5)]; m.box(n, X(s, 0, 2), -1, -1, 2, 2, l, bn); m.bone(n + 'b', n, s * 1, 0, l - .6, 0, s * -66); m.box(n + 'b', -.8, -.8, 0, 1.6, 1.6, l * .72, bn); m.box(n + 'b', -.45, -.45, l * .7, .9, .9, 1.8, bd); } });
    m.bone('ht', 'body', 0, 2.6, 4.6); m.by.ht.an = [sway('sy', .08, 3)]; m.box('ht', -2.6, -3, -.8, 5.2, 6, 2.2, gl); m.box('ht', -1.6, -4.4, -.6, 3.2, 9, 1.6, gl); for (let i = 0; i < 3; i++) { m.bone('sf' + i, 'ht', (i - 1) * 2.2, 1.6, 1, 14, (i - 1) * 14, (i - 1) * -16); m.by['sf' + i].an = [sway('sy', .25, 6, i)]; m.box('sf' + i, -2, 0, 0, 4, 6 - Math.abs(i - 1), 0, fl); }
    [[0, 11, 12, 4, -46, 0], [-5, 9, 10, 3.4, -50, 22], [5, 9, 10, 3.4, -50, -22], [0, 4, 11, 3.6, -64, 0], [-5.4, 2, 8, 2.8, -68, 24], [5.4, 2, 8, 2.8, -68, -24], [0, -3, 8, 2.8, -78, 0]].forEach(([x, y, l, w, a, c], i) => { m.bone('mb' + i, 'body', x, y, -6.6, a, 0, c); m.box('mb' + i, -w * .75, -.6, -w * .75, w * 1.5, 2.4, w * 1.5, sd); chain(m, 'cr' + i, 'mb' + i, [0, 1, 0], [0, 0, 0], [[l * .5, w], [l * .38, w * .7, -8], [l * .24, w * .36, -8]], [cr, cr, gl]); });
    both(s => { const a = side(s) + '_arm'; at(a); m.box(a, X(s, -4.4, 9), -3.6, -4.5, 9, 5.4, 9, sk); [[1.6, 1.4, 0, 8, -34], [3.6, -1.6, 2, 5.4, -58], [3.4, -1.8, -2.6, 5.4, -62]].forEach(([x, y, z, l, r], i) => chain(m, 'sh' + s + i, a, [s * x, y, z], [z * 8, 0, s * r], [[l * .5, 2.6], [l * .4, 1.8, 0, s * 12], [l * .3, .9, 0, s * 12]], [hd, cr, gl]));
      for (let i = 0; i < 4; i++) m.box(a, X(s, 3.9, .35), -9 - i * 4, -2.2 + (i % 2) * 1.6, .35, 2, 2.6, gl); for (let i = 0; i < 3; i++) chain(m, 'cw' + s + i, a, [-2.6 + i * 2.6, -27.4, 1.6], [164, 0, 0], [[2.8, 2], [2.4, 1.3, -16], [1.8, .6, -16]], [bd, bn]); chain(m, 'el' + s, a, [s * 2, -13, -3.6], [-126, 0, s * -20], [[3.6, 2.4], [3.2, 1.4, 16], [2, .6, 12]], [hd, cr, gl]); });
  } });

/* ===== ガーディアン：長いとげと大きなひれ、流れるひげ ===== */
def({ id: 'guardian', entities: ['guardian'], models: ['guardian'], root: 1.16, legs: null, lift: 3,
  parts: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['spike' + i, { s: [1.3, 1.6, 1.3] }])),
  build(m, at) {
    const pr = Mat.rock('#5f9a88'), pd = Mat.rock('#3c6a60'), cr = Mat.crystal('#6fd6b8'), og = Mat.horn('#e07f35'), ot = Mat.glow('#ffb04a'), gl = Mat.glow('#7dfbe0'), f1 = Mat.mem('#3f7f72', '#ff9a45', 3), f2 = Mat.mem('#3f7f72', '#ff9a45', 2), rd = Mat.glow('#ff4d6a');
    at('head'); m.bone('c', 'head', 0, -16, 0);
    /* 目のふち */
    both(s => { m.box('c', X(s, 3.6, 1.8), -3, 7.9, 1.8, 6, 1.4, pr); m.box('c', -3.8, s > 0 ? 2.6 : -4, 7.9, 7.6, 1.4, 1.4, pr); m.box('c', X(s, 3.1, .6), -2.4, 8.02, .6, 4.8, .8, gl); m.box('c', -2.6, s > 0 ? 2.1 : -2.7, 8.02, 5.2, .6, .8, gl); chain(m, 'br' + s, 'c', [s * 3, 4, 8.4], [-34, 0, s * -52], [[3, 1.8], [2.8, 1.2, -10, s * 20], [1.8, .6, -10]], [pd, og, ot]); });
    /* 冠の結晶 */
    [[0, 7.6, 1, 7, 2.8, -8, 0], [-3.2, 7.4, -.4, 5.4, 2.2, -14, 20], [3.2, 7.4, -.4, 5.4, 2.2, -14, -20], [0, 7.4, -3.6, 6, 2.4, -34, 0], [-5, 7, 2, 3.8, 1.7, 4, 34], [5, 7, 2, 3.8, 1.7, 4, -34]].forEach(([x, y, z, l, w, a, c], i) => chain(m, 'cr' + i, 'c', [x, y, z], [a, 0, c], [[l * .6, w], [l * .5, w * .6, -6]], [cr, i % 2 ? cr : gl]));
    /* 横のひれ：3枚重ね */
    both(s => { for (let i = 0; i < 3; i++) { const n = 'fi' + s + i; m.bone(n, 'c', s * 7.6, 2.6 - i * 3.2, -1.4, 0, s * (22 + i * 9), s * (26 - i * 28)); m.by[n].an = [sway('rz', s * 11, 1.9, i * -.7), sway('ry', 5, 1.4, i)]; m.box(n, X(s, 0, 13 - i * 2), -.6, -1, 13 - i * 2, 1.2, 1.3, og); m.box(n, X(s, 0, 13 - i * 2), 0, -9 + i, 13 - i * 2, 0, 8.4 - i, f1); }
      /* ひげ */
      for (let i = 0; i < 2; i++) chain(m, 'wh' + s + i, 'c', [s * (2 + i * 2.6), -5.4 + i * .6, 7.6], [128 + i * 14, 0, s * (30 + i * 22)], [[4, 1.2], [4.4, 1.1, 16, s * 6], [4.4, .9, 18, s * 4], [4, .7, -14], [3, .5, -22]], [og, og, og, ot], j => [sway('rx', 5, 1.5, j * -.7 + i + s), sway('rz', 4, 1.2, j * -.7)]); });
    /* 背びれ */
    m.bone('df', 'c', 0, 5.6, -.6, 0, 34, 90); m.by.df.an = [sway('ry', 5, 1.5)]; m.box('df', 0, 0, -9, 13, 0, 9, f1); m.box('df', 0, -.6, -.6, 13.4, 1.2, 1.2, og);
    /* 尾びれ */
    at('tail2'); both(s => { const n = 'tf' + s; m.bone(n, 'tail2', 1.5, -15, -5, 0, s * 34, s * 90); m.by[n].an = [sway('ry', 6, 2, s)]; m.box(n, X(1, 0, 15), -.55, -1, 15, 1.1, 1.2, og); m.box(n, 0, 0, -10, 15, 0, 9.4, f1); });
    chain(m, 'tm', 'tail2', [1, -15, -5], [-90, 0, 0], [[4, 1.4], [4, 1, 0], [3, .6]], [og, ot], j => [sway('rz', 6, 2, j * -.7)]);
  } });

/* 小さな頭蓋骨。k=大きさ、t=[骨, 影, 黒, 目] */
function skullAt(m, n, p, pos, r, k, t, ph = 0) { m.bone(n, p, ...pos, ...r); m.by[n].an = [sway('rz', 4, 1.5, ph), sway('rx', 3, 1.9, ph)]; m.box(n, -k, -k * .3, -k, k * 2, k * 1.7, k * 2, t[0]); m.box(n, -k * .75, -k * .85, -k * .3, k * 1.5, k * .6, k * 1.2, t[1]); both(q => { m.box(n, X(q, k * .2, k * .58), k * .22, k * .9, k * .58, k * .55, k * .14, t[2]); m.box(n, X(q, k * .34, k * .3), k * .34, k * .96, k * .3, k * .3, k * .13, t[3]); }); m.box(n, -k * .15, -k * .12, k * .9, k * .3, k * .24, k * .12, t[2]); }
/* 円に近い板。+Z を向く */
const disc = (m, b, cx, cy, z, R, t, mt) => [20, 45, 70].forEach((a, i) => { const w = Math.cos(a * D2R) * R, h = Math.sin(a * D2R) * R; m.box(b, cx - w, cy - h, z + i * .012, w * 2, h * 2, t, mt); });

/* ===== ウィザー：三つの頭が巨大化し、背骨から尾の先まで小さな頭が連なる ===== */
def({ id: 'wither', entities: ['wither'], models: ['wither'], root: 1.1, legs: null, lift: 5,
  parts: { center_head: { p: [0, -3, -1], s: [1.3, 1.3, 1.3] }, left_head: { p: [4.4, -2, 0], s: [1.6, 1.6, 1.6] }, right_head: { p: [-1.8, -2, 0], s: [1.6, 1.6, 1.6] }, shoulders: { s: [1.2, 1.25, 1.3] }, ribcage: { s: [1.2, 1.06, 1.2] } },
  build(m, at) {
    const b1 = Mat.bone('#3d3d42'), b2 = Mat.bone('#232327'), dk = Mat.skin('#0c0c0f'), ey = Mat.glow('#bfe6ff'), hn = Mat.horn('#4b4a55'), ht = Mat.glow('#8fc8ff'), fl = Mat.flame('#e4f6ff', '#3f7ad8'), t = [b1, b2, dk, ey];
    /* 大きな頭：角の冠と、開いた顎、青い炎 */
    const crown = (h, x, y, z, k, ph) => { at(h); both(s => { chain(m, h + 'a' + s, h, [x + s * 2.6 * k, y - 1.2, z - .6], [-16, 0, s * -52], [[3 * k, 2.2 * k], [3 * k, 1.7 * k, -8, s * 28], [2.6 * k, 1.2 * k, -10, s * 22], [1.8 * k, .6 * k]], [b2, hn, hn, ht]); chain(m, h + 'b' + s, h, [x + s * 1.3 * k, y - .5, z + 1.2 * k], [-34, 0, s * -16], [[2.2 * k, 1.3 * k], [1.8 * k, .7 * k, -18]], [hn, ht]); }); m.bone(h + 'f', h, x, y - .4, z - 1, -22); m.by[h + 'f'].an = [sway('sy', .22, 7, ph), sway('rx', 5, 3, ph)]; m.box(h + 'f', 0, 0, -3 * k, 0, 6.5 * k, 6 * k, fl); m.box(h + 'f', -2.6 * k, 0, 0, 5.2 * k, 5.5 * k, 0, fl); };
    crown('center_head', 0, 4, 0, 1.15, 0); crown('left_head', 1, 4, 1, .8, 1.4); crown('right_head', 1, 4, 1, .8, 2.8);
    [['center_head', 0, -4, 1, 1], ['left_head', 1, -2, 1.6, .75], ['right_head', 1, -2, 1.6, .75]].forEach(([h, x, y, z, k], i) => { const n = 'jw' + i; m.bone(n, h, x, y + .2, z - 2.4, 16); m.by[n].an = [sway('rx', 5, 2.1, i * 2)]; m.box(n, -3 * k, -1.7, -.6, 6 * k, 1.5, 5.4 * k, b2); for (let q = 0; q < 4; q++) m.box(n, (-2.6 + q * 1.5) * k, -.3, 4 * k, .8 * k, 1.1, .6, b1); });
    /* 首：太い椎骨で肩とつながる */
    at('shoulders'); both(s => { for (let i = 0; i < 3; i++) { const n = 'nk' + s + i; m.bone(n, 'shoulders', s * (8.4 + i * .5), -3.4 + i * 1.7, -1, 0, i * 12, s * -8); m.box(n, -1.9, -.7, -1.9, 3.8, 1.5, 3.8, i % 2 ? b2 : b1); } skullAt(m, 'ss' + s, 'shoulders', [s * 5, -8.6, .8], [8, s * 14, s * 8], 2, t, s); chain(m, 'sp' + s, 'shoulders', [s * 6, -4.4, -1.8], [-66, 0, s * -24], [[3.6, 2], [3, 1.2, -14], [2, .6, -14]], [b2, hn, ht]); });
    /* 背骨にも頭が並ぶ */
    at('ribcage'); for (let i = 0; i < 3; i++) chain(m, 'bs' + i, 'ribcage', [1.5, -1.2 - i * 3, -2.8], [-64, 0, 0], [[3.4 - i * .4, 1.9], [2.8 - i * .4, 1.1, -14], [1.8, .5, -14]], [b2, hn, ht]);
    both(s => { for (let i = 0; i < 2; i++) skullAt(m, 'rs' + s + i, 'ribcage', [1.5 + s * (6.4 - i * 2.2), -2.2 - i * 5.2, i * .8], [0, s * 24, s * 10], 1.9 - i * .35, t, s + i); });
    /* 尾：椎骨が前へ巻き込み、先は頭 */
    at('tail'); let p = 'tail'; for (let i = 0; i < 5; i++) { const n = 'tv' + i, w = 3.8 - i * .36; m.bone(n, p, i ? 0 : 1.5, i ? -2.9 : -5.2, i ? 0 : -1.5, i ? -25 : -10); m.by[n].an = [sway('rx', 3.5, 1.4, i * -.6), sway('rz', 4, 1.1, i * -.6)]; m.box(n, -w / 2, -2.6, -w / 2, w, 2.4, w, i % 2 ? b2 : b1); m.box(n, -w * .3, -3.1, -w * .3, w * .6, .9, w * .6, ht); chain(m, n + 's', n, [0, -1.2, -w / 2 + .3], [-78, 0, 0], [[2.4 - i * .2, 1.2], [1.6, .6, -16]], [hn, ht]); both(s => { m.bone(n + 'r' + s, n, s * w * .4, -1.2, 0, 0, s * -20, s * -22); m.box(n + 'r' + s, X(s, 0, 2.6 - i * .25), -.4, -.4, 2.6 - i * .25, .8, .8, b1); }); p = n; } skullAt(m, 'tt', p, [0, -4, 0], [100, 0, 0], 2.3, t, 3);
  } });

/* ===== エルダーガーディアン：顔いっぱいの目玉。ひれと尾にも目玉模様が広がる ===== */
def({ id: 'elder_guardian', entities: ['elder_guardian'], models: ['elder_guardian'], root: 1.05, legs: null, lift: 3,
  parts: Object.fromEntries(Array.from({ length: 12 }, (_, i) => ['spike' + i, { s: [1.35, 1.35, 1.35] }])),
  build(m, at) {
    const sk = Mat.soft('#b5ae98'), sd = Mat.soft('#8c8674'), wh = Mat.soft('#fff4e0'), vn = Mat.soft('#c9707a'), i1 = Mat.glow('#a24be0'), i2 = Mat.glow('#d58cff'), pu = Mat.plain('#0b0712'), hi = Mat.glow('#ffffff'), hn = Mat.horn('#8a7ab0'), fm = Mat.mem('#8f8878', '#a877e6', 3), gl = Mat.glow('#c77dff');
    at('head'); m.bone('c', 'head', 0, -16, 0);
    /* 白目：顔の前面をおおう大きな球 */
    [[6.7, 7.6, 1.6], [6.1, 9, 1.3], [4.9, 10.1, 1.1]].forEach(([R, z, t], i) => disc(m, 'c', 0, 0, z, R, t, i < 2 ? wh : wh));
    for (let i = 0; i < 9; i++) { const a = i * 40 + 12; m.bone('vn' + i, 'c', 0, 0, 9, 0, 0, a); m.box('vn' + i, -.16, 4.7, .4, .32, 1.5, .98, vn); }
    /* 黒目は元の目の部位に付いていて、相手を追って動く */
    at('eye'); disc(m, 'eye', 0, -16, 2.6, 3.9, .7, i1); disc(m, 'eye', 0, -16, 3.2, 2.9, .4, i2); m.box('eye', -.75, -18.7, 3.5, 1.5, 5.4, .4, pu); m.box('eye', -1.15, -17.6, 3.52, 2.3, 3.2, .4, pu); m.box('eye', -2.1, -14.9, 3.8, 1.1, 1.1, .3, hi);
    /* まぶた：上は重く、下は浅い */
    for (let i = 0; i < 9; i++) { const a = -76 + i * 19, n = 'ld' + i; m.bone(n, 'c', 0, 0, 7.4, 0, 0, a); m.box(n, -1.5, 5.9 - Math.cos(a * D2R) * .9, 0, 3, 2.7, 3.4 - Math.abs(i - 4) * .25, i % 2 ? sk : sd); } for (let i = 0; i < 7; i++) { const a = 118 + i * 20.7, n = 'lw' + i; m.bone(n, 'c', 0, 0, 7.4, 0, 0, a); m.box(n, -1.5, 6.3, 0, 3, 1.7, 2.2, i % 2 ? sk : sd); }
    for (let i = 0; i < 5; i++) chain(m, 'ls' + i, 'c', [(i - 2) * 2.7, 7.6 - Math.abs(i - 2) * .7, 8.6], [-26, 0, (i - 2) * -17], [[3.2 - Math.abs(i - 2) * .3, 1.4], [2.8, .9, -16], [1.8, .4, -16]], [hn, hn, gl]);
    /* 横のひれ：目玉模様 */
    both(s => { for (let i = 0; i < 2; i++) { const n = 'fi' + s + i; m.bone(n, 'c', s * 7.4, 2.4 - i * 5, -2, 0, s * (24 + i * 10), s * (22 - i * 38)); m.by[n].an = [sway('rz', s * 9, 1.3, i * -.8), sway('ry', 5, 1, i)]; const L = 15 - i * 4; m.box(n, X(s, 0, L), -.6, -1, L, 1.2, 1.3, hn); m.box(n, X(s, 0, L), 0, -10.5 + i * 2, L, 0, 9.8 - i * 2, fm); both(u => { m.bone(n + 'e' + u, n, s * L * .56, 0, -4.6 + i, u * -90); disc(m, n + 'e' + u, 0, 0, .06, 2.5 - i * .5, .1, wh); disc(m, n + 'e' + u, 0, 0, .18, 1.6 - i * .35, .1, i1); m.box(n + 'e' + u, -.35, -1 + i * .2, .3, .7, 2 - i * .4, .1, pu); }); }
      /* 体の横にも、閉じかけの小さな目 */
      [[3.2, 3.6, 1.25], [-2.6, -4.2, 1], [-5, 2, .8]].forEach(([z, y, k], i) => { const n = 'se' + s + i; m.bone(n, 'c', s * 8, y, z, 0, s * 90); disc(m, n, 0, 0, -.1, 1.5 * k, .3, wh); disc(m, n, 0, 0, .22, .85 * k, .15, i1); m.box(n, -.22 * k, -.7 * k, .38, .44 * k, 1.4 * k, .1, pu); m.box(n, -1.7 * k, .7 * k, -.1, 3.4 * k, 1.1 * k, .7, sd); }); });
    /* 尾びれ */
    at('tail2'); both(s => { const n = 'tf' + s; m.bone(n, 'tail2', 1.5, -15, -5, 0, s * 32, s * 90); m.by[n].an = [sway('ry', 6, 1.4, s)]; m.box(n, 0, -.6, -1, 13, 1.2, 1.2, hn); m.box(n, 0, 0, -9.6, 13, 0, 9, fm); });
  } });

/* ===== ラヴェジャー：大角。角は頭から肩、背中へと列になって続く ===== */
def({ id: 'ravager', entities: ['ravager'], models: ['ravager'], root: 1.06, legs: ['right_front_leg', 37],
  parts: { neck: { p: [0, 1, -1], s: [1.2, 1.16, 1.12] }, left_horn: { s: [1.1, .6, 1.1] }, right_horn: { s: [1.1, .6, 1.1] }, left_front_leg: { p: [3, 0, -1], s: [1.35, 1, 1.3] }, right_front_leg: { p: [-3, 0, -1], s: [1.35, 1, 1.3] }, left_hind_leg: { s: [.95, 1, .95] }, right_hind_leg: { s: [.95, 1, .95] } },
  build(m, at) {
    const h1 = Mat.horn('#6d6353'), h2 = Mat.horn('#a4967a'), h3 = Mat.horn('#dccfae'), fr = Mat.fur('#3a3f45', '#5c6166'), fd = Mat.fur('#2b2f34', '#454a50'), gl = Mat.glow('#ff5a3a');
    at('head'); both(s => { chain(m, 'mh' + s, 'head', [s * 6.6, 14.4, 5], [0, 0, s * -84], [[7, 6.4], [6.4, 6, 24, s * 20], [6.2, 5.2, 24, s * 22], [6, 4.2, 20, s * 22], [5.6, 3, 10, s * 16], [4.6, 1.6, 4, s * 8]], [h1, h1, h2, h2, h3, h3]);
      chain(m, 'bh' + s, 'head', [s * 4, 19.4, 4], [-20, 0, s * -30], [[4.4, 3.4], [4, 2.4, 14, s * 18], [3, 1.2, 14, s * 14]], [h1, h2, h3]); chain(m, 'ch' + s, 'head', [s * 7.4, 3, 6], [96, 0, s * -34], [[4, 2.8], [3.6, 1.8, -20, s * 18], [2.6, .9, -20]], [h1, h2, h3]); m.box('head', X(s, 3.4, 2.4), 10.2, 14, 2.4, 1.2, .3, gl); });
    for (let i = 0; i < 3; i++) chain(m, 'nh' + i, 'head', [0, 18 - i * .4, 11 - i * 4.5], [28 - i * 26, 0, 0], [[3.4 + i * .7, 3], [3 + i * .5, 2, -10], [2.2, 1, -12]], [h1, h2, h3]);
    /* 肩から背中：角の列。前ほど大きい */
    at('root'); for (let i = 0; i < 6; i++) for (const q of [-1, 0, 1]) { const k = 1 - i * .13, z = 7.4 - i * 5; chain(m, 'rh' + i + q, 'root', [q * 5.4, 5.4 - (q ? .8 : 0), z - (q ? 0 : 2.4)], [-46 - i * 4, 0, q * -34], [[(q ? 5.4 : 6.6) * k, (q ? 3.6 : 4.2) * k], [(q ? 4.6 : 5.6) * k, 2.6 * k, -12, q * 12], [3.6 * k, 1.3 * k, -14, q * 10]], [h1, h2, h3]); }
    for (let i = 0; i < 16; i++) { const a = (i % 8 - 3.5) * 24, r = i >> 3; chain(m, 'mn' + i, 'root', [Math.sin(a * D2R) * 8.2, -2 + Math.cos(a * D2R) * 8, 9.4 - r * 3.4], [-104 + r * 8, 0, -a], [[5, 3.4], [4.4, 2.4, -14], [3, 1.2, -14]], [fd, fr], j => [sway('rx', 3, 1.4, i + j * -.7)]); }
    both(s => { const f = side(s) + '_front_leg'; at(f); for (let i = 0; i < 3; i++) chain(m, 'lh' + s + i, f, [s * 3.6, -3 - i * 6, 1 - i], [10, 0, s * (-52 - i * 12)], [[(6.4 - i * 1.4) * .9, 3.4 - i * .5], [4.8 - i, 2.2 - i * .3, 10, s * 22], [3 - i * .5, 1, 10, s * 20]], [h1, h2, h3]); for (let i = -1; i < 2; i++) m.box(f, i * 2.4 - .9, -37, 3.4, 1.8, 2.8, 2.2, h2); at(side(s) + '_hind_leg'); for (let i = -1; i < 2; i++) m.box(side(s) + '_hind_leg', i * 2.4 - .8, -37, 3.6, 1.6, 2, 1.6, h2); });
  } });

/* ===== ピグリン：長い耳。耳飾りの金が、体をつたって腕の先まで広がる ===== */
def({ id: 'piglin', entities: ['piglin'], models: ['piglin'], root: 1.16, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.4, -.6], s: [1.2, 1.18, 1.2] }, left_ear: { p: [-.2, .3, 0], s: [1.2, 1.4, 1.6] }, right_ear: { p: [.2, .3, 0], s: [1.2, 1.4, 1.6] }, body: { s: [1.25, 1, 1.3] }, right_arm: { p: [-1.6, 0, 0], s: [1.4, 1.12, 1.4] }, left_arm: { p: [1.6, 0, 0], s: [1.4, 1.12, 1.4] }, right_leg: { p: [-.4, 0, 0], s: [1.15, 1, 1.15] }, left_leg: { p: [.4, 0, 0], s: [1.15, 1, 1.15] } },
  build(m, at) {
    const g1 = Mat.gold('#f6c33a'), g2 = Mat.gold('#d9962a'), g3 = Mat.gold('#ffe27a'), iv = Mat.horn('#efe2c4'), h1 = Mat.fur('#c98a1e', '#ffd95a'), h2 = Mat.fur('#8a4a1e', '#d9962a'), gl = Mat.glow('#ffe58a');
    /* 溶けた金が流れる筋。[x, y, 長さ, 幅] を面 z に貼る */
    const drip = (b, z, L, th = .3) => L.forEach(([x, y, l, w], i) => { m.box(b, x - w / 2, y - l, z, w, l, th, i % 3 ? g1 : g2); m.box(b, x - w * .8, y - l - w * .5, z + (th > 0 ? .02 : -.02), w * 1.6, w * 1.3, th * 1.25, g3); });
    at('head'); both(s => { const e = side(s) + '_ear'; at(e); [[-4.3, .6, 2.3]].forEach(([y, h, d]) => m.box(e, X(s, -.25, 1.5), y, -d, 1.5, h, d * 2, g1)); m.bone('er' + s, e, s * .6, -5, 0); m.by['er' + s].an = [sway('rx', 14, 2, s)]; m.box('er' + s, -.35, -1.1, -.9, .7, .45, 1.8, g2); m.box('er' + s, -.35, -1.1, -.9, .7, 1.1, .5, g1); m.box('er' + s, -.35, -1.1, .4, .7, 1.1, .5, g1); m.box('er' + s, -.4, -1.7, -.4, .8, .8, .8, gl);
      chain(m, 'tk' + s, 'head', [s * 2.7, 1, 4.6], [28, 0, s * -36], [[1.6, 1.4], [1.6, 1, -20, s * 20], [1.2, .5, -20]], [iv, iv, g3]); m.box('head', X(s, 5, .3), 4.6, -1.6, .3, 1.4, 3.2, g2); });
    m.box('head', -1.1, .1, 4.95, 2.2, .5, .5, g1); m.box('head', -1.1, -.9, 4.95, .5, 1.2, .5, g1); m.box('head', .6, -.9, 4.95, .5, 1.2, .5, g1); m.box('head', -1.1, -1.2, 4.95, 2.2, .5, .5, g3);
    /* 金のたてがみ：額から背中まで一続き */
    for (let i = 0; i < 9; i++) for (const q of [-1, 1]) { const k = i < 5; chain(m, 'mo' + i + q, 'head', [q * .9, k ? 7.7 : 6.4 - (i - 5) * 1.9, k ? 3.2 - i * 1.5 : -3.6], [k ? -8 - i * 14 : -92 - (i - 5) * 9, 0, q * -(9 + (i % 2) * 8)], [[2 + (i % 2) * .4, 2.3], [1.9, 1.8, -12], [1.4, 1, -14]], [h2, g2, g1], j => [sway('rx', 3, 1.7, i * .7 + j * -.7)]); }
    at('body'); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) chain(m, 'bm' + i + q, 'body', [q * .8, -.6 - i * 2, -1.8], [-124 - i * 6, 0, q * -12], [[2, 2], [1.8, 1.4, -12], [1.2, .7, -12]], [h2, g2, g1], j => [sway('rx', 3, 1.7, i + j * -.7)]);
    drip('body', 2.02, [[-3.2, 0, 4.2, 1], [-1.9, 0, 6.6, .8], [-.6, 0, 3.4, 1], [.8, 0, 5.4, .9], [2.1, 0, 3, .9], [3.3, 0, 6, .8]]); m.box('body', -4.1, -1.2, 1.9, 8.2, 1.3, .5, g1); drip('body', -2.3, [[-3, 0, 5, .9], [2.6, 0, 6, .9]]);
    /* 肩からあふれた金が、腕と脚を筋になって流れ落ちる。指先まで届いた所だけ金の爪になる */
    const run = (b, x0, x1, z0, z1, top, len, seed) => { [[0, x0, x1, z1, 1], [0, x0, x1, z0, -1], [1, z0, z1, x1, 1], [1, z0, z1, x0, -1]].forEach(([ax, a, c, at0, d], f) => { for (let i = 0; i < 4; i++) { const h = (i * 37 + f * 23 + seed * 11) % 17 / 17, w = .55 + ((i + f) % 3) * .22, l = len * (.3 + h * .7), u = a + (i + .5) / 4 * (c - a), y = top - (i % 2) * .3, g = i % 2 ? g2 : g1, o = d > 0 ? at0 - .02 : at0 - .24;
      if (ax) { m.box(b, o, y - l, u - w / 2, .26, l, w, g); m.box(b, o - .04, y - l - w * .5, u - w * .75, .34, w * 1.2, w * 1.5, g3); } else { m.box(b, u - w / 2, y - l, o, w, l, .26, g); m.box(b, u - w * .75, y - l - w * .5, o - .04, w * 1.5, w * 1.2, .34, g3); } } }); };
    both(s => { const a = side(s) + '_arm', x = X(s, -1, 4), l = side(s) + '_leg'; at(a); m.box(a, x - .12, 1.2, -2.12, 4.24, .95, 4.24, g1); m.box(a, x + .6, 2, -1.4, 2.8, .4, 2.8, g3); run(a, x, x + 4, -2, 2, 1.4, 9.6, s + 2); for (let i = 0; i < 3; i++) chain(m, 'cl' + s + i, a, [x + .7 + i * 1.3, -9.7, .9], [168, 0, 0], [[1.7, 1.1], [1.5, .6, -18]], [g2, g3]);
      at(l); run(l, -2, 2, -2, 2, -.2, 9.4, s + 5); });
  } });

/* ===== ホグリン：巨大な牙と、頭から尾まで続く剛毛 ===== */
def({ id: 'hoglin', entities: ['hoglin'], models: ['hoglin'], root: 1.14, legs: ['right_front_leg', 14],
  parts: { head: { p: [0, 0, -.6], s: [1.12, 1.1, 1.06] }, body: { s: [1.06, 1, 1] }, mane: { s: [1, .05, .05] }, left_horn: { s: [.05, .05, .05] }, right_horn: { s: [.05, .05, .05] }, left_ear: { s: [1.2, 1.2, 1.3] }, right_ear: { s: [1.2, 1.2, 1.3] }, left_front_leg: { p: [1, 0, 0], s: [1.25, 1, 1.25] }, right_front_leg: { p: [-1, 0, 0], s: [1.25, 1, 1.25] } },
  build(m, at) {
    const tk = Mat.horn('#e9dcbc'), td = Mat.horn('#b39c74'), f1 = Mat.fur('#6b2f26', '#b8582e'), f2 = Mat.fur('#b8582e', '#eaa049'), f3 = Mat.fur('#eaa049', '#ffdf94'), hf = Mat.horn('#4a2f28');
    /* 牙：元の牙の外側から、大きく弧を描いて前へ出る */
    at('head'); both(s => { chain(m, 'tk' + s, 'head', [s * 6, -1, 13], [-6, 0, s * -88], [[5.4, 4.6], [5, 4.3, 4, s * 34], [5, 3.8, -4, s * 32], [4.8, 3, -8, s * 24], [4.4, 2, -10, s * 14], [3.4, 1, -10, s * 8]], [td, td, tk, tk, tk]); chain(m, 'tj' + s, 'head', [s * 4.6, -2.6, 17], [10, 0, s * -56], [[3, 2.2], [3, 1.6, -6, s * 30], [2.2, .8, -8, s * 24]], [td, tk]); });
    /* 剛毛：頭のてっぺんから尾まで。肩がいちばん高い */
    const lock = (n, p, pos, r, L, w, ph) => chain(m, n, p, pos, r, [[L * .4, w], [L * .36, w * .74, -12], [L * .3, w * .4, -14]], [f1, f2, f3], j => [sway('rx', 3.5, 1.7, ph + j * -.7)]);
    for (let i = 0; i < 4; i++) for (const q of [-1.5, -.5, .5, 1.5]) lock('hm' + i + q, 'head', [q * 2.2, 2.4, 7.4 - i * 2.3], [-52 - i * 3, 0, q * -16], (Math.abs(q) > 1 ? 5.4 : 7) + i * 1.1, 2.4, i + q);
    at('root'); for (let i = 0; i < 10; i++) for (const q of [-2, -1, 0, 1, 2]) { const k = Math.sin((i + 2.4) / 12.5 * Math.PI), z = 12 - i * 2.7 + Math.abs(q) * .5; lock('bm' + i + q, 'root', [q * 2.9, -.4 - Math.abs(q) * .5, z], [-34 - i * 4.5, 0, q * -17], (14.5 - Math.abs(q) * 2.6) * (.4 + .6 * k), 2.9 - Math.abs(q) * .25, i * .5 + q); }
    /* 脇腹：背中の毛がそのまま垂れ下がる。肩ほど長い */
    both(s => { for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) lock('sd' + s + r + i, 'root', [s * (7.6 + (r === 0 ? 0 : .7)), -.8 - r * 2.6, 11.8 - i * 2.9 - (r % 2) * 1.4], [-150 + r * 4, 0, s * (r ? 7 : 24)], (7.6 - r * .8) * (1 - i * .055), 2.6 - r * .2, i * .6 + r); });
    let p = 'root'; for (let i = 0; i < 4; i++) { const n = 'tl' + i; m.bone(n, p, 0, i ? 3.2 : -3.4, i ? 0 : -12.8, i ? 14 : -118); m.by[n].an = [sway('rx', 5, 1.8, i * -.7), sway('rz', 7, 1.3, i * -.7)]; const w = 2.4 - i * .4; m.box(n, -w / 2, 0, -w / 2, w, 3.6, w, f1); if (i > 1) for (let q = 0; q < 4; q++) lock(n + 'q' + q, n, [0, 1.6, 0], [q % 2 ? 34 : -34, 0, q > 1 ? 34 : -34], 4.4, 1.8, q); p = n; }
    both(s => { const f = side(s) + '_front_leg', h = side(s) + '_hind_leg'; at(f); at(h);  for (const [l, y, d] of [[f, -14, 3], [h, -11, 2.5]]) both(q => m.box(l, X(q, .2, d - .5), y - .02, d - 1.4, d - .5, 2.2, 1.9, hf)); });
  } });

/* ===== ウマ：炎のたてがみ。首から背中、尾、ひづめまで燃え広がる ===== */
def({ id: 'horse', entities: ['horse'], models: ['horse', 'horse_armor'], root: 1.06, legs: ['right_front_leg', 10],
  parts: { head_parts: { p: [0, -.4, -.4], s: [1.06, 1.06, 1.06] }, mane: { s: [.6, 1, .6] }, tail: { s: [.6, .6, .6] }, left_ear: { s: [1, 1.08, 1] }, right_ear: { s: [1, 1.08, 1] } },
  build(m, at, shed) {
    const F = [['#c4260c', '#ff6a14', '#ffb52e', '#fff0a0'], ['#c4260d', '#ff6a15', '#ffb52f', '#fff0a1']].map(a => a.map(c => Mat.glow(c))), f1 = Mat.flame('#fff3a8', '#ff7a14'), f2 = Mat.flame('#ffb52e', '#d8300c'), g1 = Mat.flame('#fff3a9', '#ff7a15'); F[1].forEach(x => shed.add(x)); shed.add(g1); /* 背中の炎は、鞍を付けると消える */
    /* 炎の房：根元は赤く、先は黄色く細くなる */
    const lick = (n, p, pos, r, L, w, ph, set = 0, bend = 10) => chain(m, n, p, pos, r, [[L * .34, w], [L * .3, w * .82, bend], [L * .26, w * .56, bend], [L * .2, w * .28, bend]], F[set], j => [sway('rx', 5 + j, 3, ph + j * -.9), sway('rz', 4 + j, 2.3, ph * 1.7 + j * -.9)]);
    at('head_parts'); at('head'); for (let i = 0; i < 9; i++) for (const q of [-1, 1]) lick('mn' + i + q, 'head_parts', [q * .7, 11 - i * 1.9, -4.8 - (i > 6 ? .6 : 0)], [-64 - i * 3, 0, q * -(14 + (i % 3) * 7)], 8.5 + Math.sin(i / 8 * Math.PI) * 3.6 - (i % 2), 2.2, i + q, 0, -9);
    for (let i = 0; i < 3; i++) lick('fr' + i, 'head_parts', [(i - 1) * 1, 11, -2.4 + (i % 2) * .8], [18 - i * 6, 0, (i - 1) * -26], 5, 1.7, i, 0, 14); m.bone('fm', 'head_parts', 0, 4, -6, -78); m.by.fm.an = [sway('sy', .18, 7)]; m.box('fm', 0, 0, -7, 0, 11, 15, f1);
    at('root'); for (let i = 0; i < 8; i++) for (const q of [-1, 0, 1]) lick('bk' + i + q, 'root', [q * 1.9, -2.9 - Math.abs(q) * .2, 9.4 - i * 2.5], [-54, 0, q * -26], (q ? 5 : 7.2) - i * .15, q ? 1.8 : 2.3, i * .7 + q, 1, -8); m.bone('bf', 'root', 0, -3, .4, -20); m.by.bf.an = [sway('sy', .2, 7)]; m.box('bf', 0, 0, -9, 0, 6, 19, g1);
    at('tail'); for (let i = 0; i < 11; i++) { const a = i * 137.5 * D2R, r = i / 11; chain(m, 'tl' + i, 'tail', [Math.cos(a) * 1.4, -1 - r * 3, -2 + Math.sin(a) * 1.4], [-146 + Math.sin(a) * 14, 0, Math.cos(a) * -16], [[7, 3.6], [7, 3.2, 14], [6.4, 2.4, 14], [5, 1.4, 12], [3.4, .7, 10]], [F[0][0], F[0][1], F[0][1], F[0][2], F[0][3]], j => [sway('rx', 4 + j, 2.4, i + j * -.8), sway('rz', 4 + j, 1.9, i * 2 + j * -.8)]); }
    /* ひづめ */
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, i) => { at(l); const x = i % 2 ? 1 : -1, z = i < 2 ? -.1 : -1; for (let q = 0; q < 6; q++) { const a = q * 60 * D2R; lick('hf' + i + q, l, [x + Math.sin(a) * 2, -9.6, z + Math.cos(a) * 2], [Math.cos(a) * 30 - 12, 0, Math.sin(a) * -30], 4.6 + (q % 2) * 1.6, 1.6, q + i * 2, 0, -8); } m.box(l, x - 2.2, -10.02, z - 2.2, 4.4, 1.6, 4.4, F[0][0]); });
  } });

/* ===== ネコ：二股に分かれる長い尾と大きな目。毛色は元のネコに合わせる ===== */
def({ id: 'cat', entities: ['cat'], models: ['cat'], root: 1.22, legs: ['right_front_leg', 10],
  parts: { head: { p: [0, -.8, -.4], s: [1.45, 1.45, 1.35] }, body: { s: [1.12, 1, 1.05] }, tail1: { s: [1.5, 1, 1.5] }, tail2: { s: [1.5, 1, 1.5] } },
  build(m, at, shed, only, tint) {
    const w1 = Mat.soft('#f2f2f2'), w2 = Mat.soft('#d4d4d4'), w3 = Mat.soft('#a2a2a2'), pk = Mat.soft('#e79aa4'), ey = Mat.glow('#8dff4a'), ed = Mat.plain('#1c2a14'), pu = Mat.plain('#050805'), hi = Mat.glow('#ffffff'), gl = Mat.glow('#c8ff8a'); [w1, w2, w3].forEach(x => tint.add(x));
    at('head'); both(s => { /* 目：顔からはみ出すほど大きい */
      m.box('head', X(s, .35, 2.05), -.55, 2.9, 2.05, 2.1, .3, ed); m.box('head', X(s, .5, 1.75), -.4, 3.02, 1.75, 1.8, .3, ey); m.box('head', X(s, 1.12, .5), -.3, 3.16, .5, 1.6, .3, pu); m.box('head', X(s, 1.6, .4), .75, 3.24, .4, .4, .3, hi);
      m.bone('ea' + s, 'head', s * 1.6, 1.6, -.8, -4, s * -10, s * -14); m.by['ea' + s].an = [sway('rz', 4, 1.9, s)]; [[2.2, .8], [1.7, .7], [1.1, .6], [.5, .5]].reduce((y, [w, h]) => { m.box('ea' + s, -w / 2, y, -.4, w, h, .8, w1); if (w > .6) m.box('ea' + s, -w * .3, y, .34, w * .6, h * .92, .12, pk); return y + h - .04; }, 0);
      for (let i = 0; i < 2; i++) chain(m, 'ck' + s + i, 'head', [s * 2.3, -.5 - i * .8, .6], [-30, 0, s * (-78 - i * 16)], [[1.1, .9], [.9, .5, -8, s * 8]], [w1, w2]); });
    /* 胸から首のえり毛 */
    at('root'); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = (i + r / 2) * 40; chain(m, 'rf' + r + i, 'root', [Math.sin(a * D2R) * 2, -16.2 + Math.cos(a * D2R) * 2, 7.2 - r * 1.4], [-52 - r * 14, 0, -a], [[2.2, 1.7], [1.9, 1.2, -12], [1.2, .5, -10]], [w1, w1, w2], j => [sway('rx', 2, 1.6, i + r + j * -.6)]); }
    /* 背中に沿って尾へつながる毛 */
    for (let i = 0; i < 7; i++) chain(m, 'bk' + i, 'root', [0, -13.7, 4 - i * 1.9], [-66, 0, i % 2 ? 9 : -9], [[1.9, 1.5], [1.7, 1, -10], [1, .4]], [w2, w1, w1], j => [sway('rx', 2, 1.6, i + j * -.6)]);
    /* 尾：途中で二股に分かれ、縞が光る先へ続く */
    const tuft = (b, y, z, w, k, mt) => { for (const [a, c] of [[34, 0], [-34, 0], [0, 34], [0, -34]]) chain(m, b + 'k' + y + a + c, b, [Math.sign(-c) * w * .3, y, z + Math.sign(a) * w * .3], [a, 0, c], [[1.5 * k, w * .8], [1.1 * k, w * .42, Math.sign(-a) * 14, Math.sign(-c) * 14]], [mt]); };
    /* 根元から太い。元の細い尾は毛の中に隠れる */
    at('tail1'); at('tail2'); [['tail1', .9], ['tail2', 1.15]].forEach(([b, w], q) => { for (let i = 0; i < 5; i++) { const n = b + 'u' + i, v = w + (q ? .08 : .05) * i; m.bone(n, b, 0, -i * 1.62, -.5, 180); m.box(n, -v / 2 - .1, 0, -v / 2 - .1, v + .2, 1.8, v + .2, i % 3 === 2 ? w3 : w1); tuft(n, .5, 0, v, .62, i % 3 === 2 ? w3 : w1); } });
    both(s => { let p = 'tail2'; for (let i = 0; i < 11; i++) { const n = 'tl' + s + i, w = [1.5, 1.6, 1.75, 1.9, 2, 2.05, 2, 1.9, 1.6, 1.2, .7][i], mt = i > 8 ? gl : i % 3 === 2 ? w3 : w1; m.bone(n, p, i ? 0 : s * .1, i ? 1.9 : -7.4, i ? 0 : -.5, i ? [0, 20, 22, 24, 24, 20, 12, -6, -26, -34, -36][i] : 184, 0, i ? s * (i < 5 ? 7 : -5) : s * -8); m.by[n].an = [sway('rx', 3, 1.5, i * -.55 + s), sway('rz', 4, 1.2, i * -.55 + s * 2)]; m.box(n, -w * .4, -.2, -w * .4, w * .8, 2.3, w * .8, mt); if (i < 9) tuft(n, .2, 0, w, .95, mt); p = n; } });
  } });

/* ===== スライム：透けた体の中で光る核。元の中身の箱は隠し、泡と、とろけるしずくを足す ===== */
def({ id: 'slime', entities: ['slime'], models: ['slime'], root: 1.2, legs: null, lift: 0,
  parts: { 'main:cube': { p: [0, 19, 0], s: [.05, .05, .05] }, 'main:left_eye': { p: [.1, -1.4, .2], s: [1.05, 1.05, 1.05] }, 'main:right_eye': { p: [-.1, -1.4, .2], s: [1.05, 1.05, 1.05] } },
  build(m, at) {
    const gn = Mat.soft('#7cc868'), gd = Mat.soft('#5aa84c'), gl = Mat.glow('#eaff8a'), g2 = Mat.glow('#a6ff5a'), cr = Mat.glow('#7dff3c'), cw = Mat.glow('#fbffe0');
    at('root');
    /* 核：星の形に光り、ゆっくり回る。細い筋が体の中へ伸びる */
    m.bone('co', 'root', 0, -19.8, -1); m.by.co.an = [spin('ry', 40), sway('y', .25, 1.6)]; [[0, 0, 0], [45, 0, 0], [0, 45, 0], [0, 0, 45]].forEach((a, i) => { m.bone('c' + i, 'co', 0, 0, 0, ...a); m.box('c' + i, -1.3, -1.3, -1.3, 2.6, 2.6, 2.6, i % 2 ? gl : cr); }); m.box('co', -.7, -1.95, -.7, 1.4, 3.9, 1.4, cw); m.box('co', -1.95, -.7, -.7, 3.9, 1.4, 1.4, cw); m.box('co', -.7, -.7, -1.95, 1.4, 1.4, 3.9, cw);
    for (let i = 0; i < 7; i++) chain(m, 'vn' + i, 'root', [0, -19.8, -1], [i * 51, 0, 40 + i * 83], [[1.9, .5], [1, .35, 24], [.8, .2, -30]], [cr, g2]);
    [[2.6, -17.4, 1.4, .8], [-2.7, -21.8, .8, 1], [-2.2, -17.6, -2.4, .7], [2.6, -21.6, -2.2, 1], [.8, -17, 2.6, .6], [-1.4, -22.6, 2.4, .6], [3, -19.4, -.4, .5]].forEach(([x, y, z, k], i) => { m.bone('bb' + i, 'root', x, y, z); m.by['bb' + i].an = [sway('y', .7, 1.3, i * 1.7)]; m.box('bb' + i, -k / 2, -k / 2, -k / 2, k, k, k, g2); });
    /* 頭：とろけたしずくが、角のように立ち上がる */
    [[0, -.4, 2.6, 2.6, 0], [-2.3, .4, 1.5, 1.7, 16], [2.3, .2, 1.7, 1.7, -16]].forEach(([x, z, l, w, a], i) => { const n = 'cr' + i; m.bone(n, 'root', x, -16.1, z, -8, 0, a); m.by[n].an = [sway('sy', .14, 3, i * 1.3), sway('rz', 5, 2, i)]; m.box(n, -w / 2, 0, -w / 2, w, l * .34, w, gd); m.box(n, -w * .37, l * .34, -w * .37, w * .74, l * .33, w * .74, gn); m.box(n, -w * .22, l * .67, -w * .22, w * .44, l * .33, w * .44, gn); m.bone(n + 'd', n, 0, l * .94, 0); m.box(n + 'd', -w * .16, 0, -w * .16, w * .32, w * .32, w * .32, g2); });
    /* 上のふちから垂れるしずく。顔にはかからない */
    m.box('root', -4.12, -16.35, -4.12, 8.24, .5, 8.24, gn); for (let q = 0; q < 4; q++) { m.bone('fc' + q, 'root', 0, -16, 0, 0, q * 90); (q ? [[-3.4, 1.6, 1], [-2, 2.8, 1], [-.2, 1.2, 1.2], [1.4, 3.4, 1], [3.2, 1.9, 1.1]] : [[-3.6, .9, .9], [0, 1, 1.4], [3.6, .8, .9]]).forEach(([x, l, w]) => { m.box('fc' + q, x - w / 2, -l, 3.86, w, l, .26, gn); m.box('fc' + q, x - w * .6, -l - .35, 3.82, w * 1.2, .7, .42, gn); }); }
    /* 足元：とけ広がる */
    for (let i = 0; i < 16; i++) { const a = i * 22.5, n = 'pd' + i, l = .7 + (i * 7 % 4) * .32, R = 3.9 / Math.max(Math.abs(Math.sin(a * D2R)), Math.abs(Math.cos(a * D2R))) * .97; m.bone(n, 'root', Math.sin(a * D2R) * R, -24, Math.cos(a * D2R) * R, 0, a); m.by[n].an = [sway('sy', .14, 3, i)]; m.box(n, -1.05, .02, -.8, 2.1, .7, l + .8, gn); m.box(n, -.7, .01, l - .2, 1.4, .36, .8, gd); }
  } });

/* 宝石の結晶。+Y へ伸び、先がとがる */
function shard(m, n, p, pos, r, L, w, t, an) { m.bone(n, p, ...pos, ...r); if (an) m.by[n].an = an; m.box(n, -w / 2, 0, -w / 2, w, L * .62, w, t[0]); m.bone(n + 'q', n, 0, 0, 0, 0, 45); m.box(n + 'q', -w * .42, 0, -w * .42, w * .84, L * .7, w * .84, t[0]); m.box(n, -w * .33, L * .6, -w * .33, w * .66, L * .22, w * .66, t[1]); m.box(n, -w * .16, L * .8, -w * .16, w * .32, L * .2, w * .32, t[1]); }

/* ===== 村人：エメラルドの大商人。額・背中・肩・すそから結晶が生え、手の前に大きな宝石が浮かぶ ===== */
def({ id: 'villager', entities: ['villager'], models: ['villager', 'villager_no_hat'], root: 1.14, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.2, -.4], s: [1.14, 1.14, 1.14] }, nose: { p: [0, -.4, 1.4], s: [1.35, 1.5, 1.4] }, body: { s: [1.24, 1, 1.28] }, arms: { p: [0, 0, -.6], s: [1.2, 1.1, 1.1] }, right_leg: { p: [-.3, 0, 0], s: [1.15, 1, 1.15] }, left_leg: { p: [.3, 0, 0], s: [1.15, 1, 1.15] } },
  build(m, at) {
    const c1 = Mat.crystal('#1fae5c'), c2 = Mat.gem('#3df08c'), c3 = Mat.crystal('#148a48'), gl = Mat.glow('#7dffb4'), br = Mat.soft('#4a3426'), gd = Mat.gold('#e8b83a'), t = [c1, c2], u = [c3, c2];
    at('head'); both(s => { m.bone('bw' + s, 'head', s * 1.9, 4.9, 4, 0, 0, s * 7); m.box('bw' + s, -1.9, -.4, 0, 3.8, .9, .45, br); m.box('head', X(s, 1.1, 1.8), 3, 3.98, 1.8, 1, .16, gl); });
    shard(m, 'fj', 'head', [0, 6.2, 3.6], [38, 0, 0], 3.4, 1.7, t); both(s => { shard(m, 'fk' + s, 'head', [s * 1.7, 6.6, 3.4], [30, 0, s * -22], 2.4, 1.2, u); });
    /* 背中：扇のように広がる結晶。外ほど短い */
    at('body'); for (let i = 0; i < 9; i++) { const a = (i - 4) * 19, L = 15 - Math.abs(i - 4) * 1.5 + (i % 2 ? -2 : 0); shard(m, 'fa' + i, 'body', [Math.sin(a * D2R) * 2.6, -3.4 + Math.cos(a * D2R) * 1.6, -3 - (i % 2) * .6], [-16 - (i % 2) * 7, 0, -a], L, 2.5 - Math.abs(i - 4) * .16, i % 2 ? u : t, [sway('rx', 1.6, 1.2, i * .8)]); }
    for (let i = 0; i < 4; i++) shard(m, 'bk' + i, 'body', [(i % 2 ? 1 : -1) * 1.3, -6.6 - i * 2.6, -2.9], [-66 - i * 6, 0, (i % 2 ? -1 : 1) * 16], 5.4 - i * .8, 2 - i * .2, i % 2 ? u : t);
    both(s => { [[4, .3, 0, 4.6, 1.8, -36], [4.6, -.8, 1.6, 3.2, 1.4, -62], [4.4, -.9, -1.8, 3.4, 1.4, -58]].forEach(([x, y, z, L, w, r], i) => shard(m, 'sh' + s + i, 'body', [s * x, y, z], [z * 7, 0, s * r], L, w, i ? u : t)); });
    /* すそ：地面から育ったような結晶の群れ。大小まぜ、後ろほど厚く、前は開ける */
    for (let i = 0; i < 13; i++) { const a = 48 + i * 22, S = Math.sin(a * D2R), C = Math.cos(a * D2R), back = (1 - C) / 2, k = [1, .55, .8, .45, .9][i % 5]; shard(m, 'hm' + i, 'body', [S * 4, -17.4 + k * 1.4, C * 3.3], [C * 26, 0, S * -26], (3 + back * 3.4) * k + 1, 1 + k * .9, i % 2 ? u : t); }
    /* 手の前に浮かぶ大きなエメラルド */
    at('root'); m.bone('big', 'root', 0, -8.6, 9.4); m.by.big.an = [sway('y', .6, 1.7), spin('ry', 45)]; m.box('big', -1.9, -2.4, -1.9, 3.8, 4.8, 3.8, c2); m.bone('bg2', 'big', 0, 0, 0, 0, 45); m.box('bg2', -1.6, -2.9, -1.6, 3.2, 5.8, 3.2, c1); m.box('big', -.9, -3.9, -.9, 1.8, 7.8, 1.8, c2);
  } });

/* ===== スノーゴーレム：雪だるまが積み上がり、枝の腕は氷の木に。ふちから、つららが下がる ===== */
def({ id: 'snow_golem', entities: ['snow_golem'], models: ['snow_golem'], root: 1.08, legs: null, lift: 0,
  parts: { lower_body: { s: [1.3, 1.12, 1.3] }, upper_body: { p: [0, -1.4, 0], s: [1.24, 1.12, 1.24] }, head: { p: [0, -2.4, 0], s: [1.14, 1.14, 1.14] }, left_arm: { p: [1.4, -1, 0], s: [1.15, 1.2, 1.2] }, right_arm: { p: [-1.4, -1, 0], s: [1.15, 1.2, 1.2] } },
  build(m, at) {
    const sn = Mat.fluff('#f4f8fc'), sb = Mat.fluff('#d2e4f2'), ic = Mat.crystal('#8fd8f4'), ig = Mat.gem('#bff0ff'), i2 = Mat.crystal('#5fb4e0'), gl = Mat.glow('#d8f8ff'), wd = Mat.wood('#6b4a2e'), t = [ic, ig], u = [i2, ig];
    /* 玉のふち：段をつけて丸くし、つららを下げる */
    const rim = (b, R, y, n, L, k) => { for (let i = 0; i < n; i++) { const a = i * 360 / n, sn1 = Math.sin(a * D2R), cs = Math.cos(a * D2R), q = R / Math.max(Math.abs(sn1), Math.abs(cs)) * .99; shard(m, k + i, b, [sn1 * q, y, cs * q], [180, 0, 0], L * (.55 + ((i * 5 + n) % 7) / 9), 1.3 - (i % 3) * .2, i % 2 ? u : t); } };
    at('upper_body'); rim('upper_body', 5.2, 1.1, 20, 4.2, 'iu');
    at('lower_body'); rim('lower_body', 6.2, 11.6, 22, 4.6, 'il');
    /* 足元：地面から外へ突き出す氷の結晶。大小をまぜる */
    for (let i = 0; i < 18; i++) { const a = i * 20 + (i * 7 % 5) * 3, S = Math.sin(a * D2R), C = Math.cos(a * D2R), q = 5.4 / Math.max(Math.abs(S), Math.abs(C)), k = [1, .5, .75, .4, .9, .6][i % 6], t0 = 30 + (i * 5 % 4) * 9; shard(m, 'dr' + i, 'lower_body', [S * q, .1, C * q], [C * t0, 0, -S * t0], 2 + k * 4.4, 1.2 + k * 1.1, i % 2 ? u : t); }
    /* 首：氷の結晶のえり巻き */
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const a = (i + r / 2) * 30; shard(m, 'cl' + r + i, 'upper_body', [Math.sin(a * D2R) * 4.4, 8.6, Math.cos(a * D2R) * 4.4], [(r ? 78 : 100) * Math.cos(a * D2R), 0, -(r ? 78 : 100) * Math.sin(a * D2R)], (r ? 3.4 : 4.4) + (i % 2) * .9, 1.7, r ? t : u); }
    /* 頭：雪の帽子と氷の冠 */
    at('head'); m.box('head', -4.4, 7.6, -4.4, 8.8, 1.3, 8.8, sn); m.box('head', -3.4, 8.6, -3.6, 6.8, 1.1, 7, sn); [[0, 0, 8.4, 2.3, -4, 0], [-2.4, .4, 6, 1.8, -2, 18], [2.4, .4, 6, 1.8, -2, -18], [-3.6, -1.8, 4.2, 1.4, -18, 34], [3.6, -1.8, 4.2, 1.4, -18, -34], [0, -2.8, 5.6, 1.8, -30, 0]].forEach(([x, z, L, w, a, c], i) => shard(m, 'cr' + i, 'head', [x, 9, z], [a, 0, c], L, w, i % 2 ? u : t)); for (let i = 0; i < 7; i++) m.box('head', -4.4 + i * 1.3, 7.7 - 1 - (i * 5 % 4) * .4, 4.1, 1, 1.4 + (i * 5 % 4) * .4, .5, sn);
    /* 腕：どちらも +X が枝の先。枝分かれした氷の木 */
    ['left_arm', 'right_arm'].forEach((a, q) => { at(a); const e = chain(m, 'br' + q, a, [9.6, -1, 0], [0, 0, -90], [[4.4, 1.7], [4, 1.3, 12, 14], [3.4, .9, -10, 12]], [wd]); [[a, [5.4, -.6, 0], [30, 0, -34], 4.6], [a, [8, -1.2, 0], [-34, 0, -140], 5], ['br' + q + '_0', [0, 2.6, 0], [24, 0, 48], 5], ['br' + q + '_1', [0, 1.6, 0], [-30, 0, -44], 5], ['br' + q + '_1', [0, 3, 0], [38, 0, 30], 4]].forEach(([p, pos, r, L], i) => { const n = 'tw' + q + i, f = chain(m, n, p, pos, r, [[L * .5, 1.1], [L * .45, .8, 0, i % 2 ? 16 : -16]], [wd]); [[0, 0], [38, 40], [-38, -40]].forEach(([x, z], j) => shard(m, n + 'c' + j, f, [0, L * .36, 0], [x, 0, z], j ? 2.6 : 3.8, j ? .9 : 1.3, j ? u : t)); }); [[0, 0], [40, 0], [-40, 0], [0, 40], [0, -40]].forEach(([x, z], j) => shard(m, 'hd' + q + j, e, [0, 2.8, 0], [x, 0, z], j ? 3.8 : 5.4, j ? 1.2 : 1.6, j ? u : t)); });
    /* まわりを舞う雪の結晶 */
    at('root'); m.bone('orb', 'root', 0, -8, 0); m.by.orb.an = [spin('ry', 26)]; for (let i = 0; i < 7; i++) { const a = i * 360 / 7, n = 'fl' + i; m.bone(n, 'orb', Math.sin(a * D2R) * 14, (i * 5 % 7) * 2 - 8, Math.cos(a * D2R) * 14, 0, a); m.by[n].an = [sway('y', 1.4, 1.2, i), spin('rz', 50)]; for (let q = 0; q < 3; q++) { m.bone(n + q, n, 0, 0, 0, 0, 0, q * 60); m.box(n + q, -.2, -1.3, -.2, .4, 2.6, .4, gl); } }
  } });

/* ===== エンダーマイト：背中にエンダーパールが並び、体は長く伸びてうねる ===== */
def({ id: 'endermite', entities: ['endermite'], models: ['endermite'], root: 1.75, legs: null, lift: 0,
  parts: { segment0: { s: [1.15, 1.1, 1.1] }, segment1: { s: [1.15, 1.05, 1.1] }, segment2: { s: [1.3, 1.1, 1.6] }, segment3: { s: [2.2, 1.2, 1.4] } },
  build(m, at) {
    const p1 = Mat.soft('#2b8c7c'), p2 = Mat.soft('#6fd8c0'), hi = Mat.glow('#d8fff4'), bd = Mat.skin('#2a2036'), b2 = Mat.skin('#3d2f50'), ey = Mat.glow('#e07bff'), sp = Mat.horn('#6d4696'), gl = Mat.horn('#b07ae0');
    const pearl = (n, b, pos, r, ph) => { m.bone(n, b, ...pos); m.by[n].an = [sway('sy', .06, 2.4, ph)]; marble(m, n, r, p1, p1, hi); [[-.5, .28, .62, .3], [-.05, .02, .84, .34], [.38, -.3, .72, .28]].forEach(([x, y, z, k]) => { for (const q of [1, -1]) { m.box(n, (x * q - k / 2) * r, (y - k * .4) * r, q > 0 ? (z + .1) * r : -(z + .22) * r, k * r, k * .8 * r, .12 * r, p2); m.box(n, q > 0 ? (z + .1) * r : -(z + .22) * r, (y - k * .4) * r, (-x * q - k / 2) * r, .12 * r, k * .8 * r, k * r, p2); } }); };
    const legs = (b, x, y, z, L, k) => both(s => { const n = k + s; chain(m, n, b, [s * x, y, z], [0, s * 0, s * -64], [[L * .5, .5], [L * .6, .3, 0, s * -78]], [sp, gl], j => j ? null : [sway('rz', 9, 7, ph0++), sway('rx', 9, 7, ph0)]); }); let ph0 = 0;
    const spine = (b, pos, L, k, a = -40) => both(s => chain(m, k + s, b, [s * pos[0], pos[1], pos[2]], [a, 0, s * -48], [[L * .5, .75], [L * .35, .45, -12], [L * .3, .2, -12]], [sp, sp, gl]));
    /* 頭：パールが一つ目になる。牙と触角 */
    at('segment0'); pearl('e0', 'segment0', [0, .5, -.2], .85, 0); both(s => { m.box('segment0', X(s, .45, 1.15), -1.5, .92, 1.15, .7, .22, ey); chain(m, 'jw' + s, 'segment0', [s * 1.3, -2.4, 1], [78, 0, s * -22], [[1.3, .7], [1.2, .4, 6, s * 40]], [sp, gl]); chain(m, 'an' + s, 'segment0', [s * 1, -.2, .8], [44, 0, s * -28], [[1.8, .4], [1.6, .28, 20], [.5, .42, 24]], [sp, sp, ey], j => [sway('rx', 5, 3, j + s)]); }); legs('segment0', 1.9, -2.2, 0, 2, 'l0');
    at('segment1'); pearl('e1', 'segment1', [0, .5, 0], 2, 1.2); spine('segment1', [2.4, -.4, 1.4], 2.4, 's1a', 10); spine('segment1', [2.6, -.6, -1.2], 3, 's1b'); legs('segment1', 2.9, -3, 1.3, 2.6, 'l1a'); legs('segment1', 2.9, -3, -1.1, 2.6, 'l1b');
    at('segment2'); pearl('e2', 'segment2', [0, .2, 0], 1.1, 2.4); spine('segment2', [1.3, -.7, 0], 1.8, 's2');
    /* 尾：元の体の先に、パールを載せた節が続く */
    at('segment3'); let p = 'segment3'; for (let i = 0; i < 6; i++) { const n = 'tl' + i, w = 2 - i * .24, h = 2 - i * .2; m.bone(n, p, 0, i ? .12 : -2 + h / 2, i ? -1.35 : -.6, i ? 9 : 0); m.by[n].an = [sway('ry', 9, 4, i * -.8), sway('rx', 3, 2.4, i * -.8)]; m.box(n, -w * .42, -h / 2, -1.5, w * .84, h, 1.5, i % 2 ? b2 : bd); m.box(n, -w * .55, -h * .4, -1.3, w * 1.1, h * .7, 1, i % 2 ? bd : b2); if (i < 5) pearl('t' + i, n, [0, h / 2 + .15, -.75], .62 - i * .06, i); both(s => chain(m, n + 's' + s, n, [s * w * .4, 0, -.7], [-30, 0, s * -72], [[1.2 - i * .1, .45], [.9, .25, 0, s * 18]], [sp, gl])); p = n; } both(s => chain(m, 'te' + s, p, [s * .2, .1, -1.3], [-76, 0, s * -20], [[1.4, .5], [1.4, .35, 14], [1, .2, 14]], [sp, sp, gl]));
  } });

/* ===== シルバーフィッシュ：銀の毛が全身から波のように広がる。長い触角と三本の尾 ===== */
def({ id: 'silverfish', entities: ['silverfish'], models: ['silverfish'], root: 1.6, legs: null, lift: 0,
  parts: { segment0: { s: [1.3, 1.25, 1.2] }, segment1: { s: [1.25, 1.15, 1.2] }, segment2: { s: [1.2, 1.1, 1.1] }, segment3: { s: [1.5, 1.1, 1.1] }, segment4: { s: [1.5, 1.2, 1.1] }, segment5: { s: [1.2, 1.4, 1.1] }, layer0: { s: [.05, .05, .05] }, layer1: { s: [.05, .05, .05] }, layer2: { s: [.05, .05, .05] } },
  build(m, at) {
    const s1 = Mat.soft('#77808a'), s2 = Mat.soft('#a9b4bf'), s3 = Mat.soft('#dfe8ef'), gl = Mat.glow('#eaf8ff'), ey = Mat.glow('#ff5a4a'), dk = Mat.soft('#4e565f');
    /* 節ごとに、真ん中から左右へ毛を並べる。頭側は立ち、尾側は寝る */
    const row = (b, hw, top, z, n, L, a, k) => { for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, c = Math.abs(u); chain(m, k + i, b, [u * hw, top - c * c * hw * .55, z], [a - c * 16, 0, u * -74], [[L * .42 * (1 - c * .18), .95], [L * .36, .7, -11, u * -9], [L * .3, .36, -12, u * -12]], [s1, s2, s3], j => [sway('rx', 3 + j, 2.6, u * 1.6 + z * .4 + j * -.7)]); } };
    at('segment0'); both(s => { m.box('segment0', X(s, .45, .8), -1, .85, .8, .7, .3, ey); chain(m, 'an' + s, 'segment0', [s * 1.1, -.1, .7], [34, 0, s * -52], [[2.5, .5], [2.4, .42, 10, s * -8], [2.2, .34, 12, s * -8], [1.4, .22, 12, s * -6]], [s2, s2, s3, s3], j => [sway('rx', 4 + j, 2.2, j * -.8 + s), sway('rz', 4 + j, 1.8, j * -.8)]); chain(m, 'jw' + s, 'segment0', [s * .8, -1.5, .9], [96, 0, s * -12], [[.9, .5], [.8, .3, 0, s * 40]], [s2, s3]); }); row('segment0', 1.2, -.1, -.2, 5, 3.2, -30, 'r0');
    at('segment1'); row('segment1', 1.9, 0, 0, 7, 5, -34, 'r1');
    at('segment2'); row('segment2', 2.8, 0, .9, 9, 7, -36, 'r2'); row('segment2', 2.8, .1, -.7, 9, 7.6, -44, 'r3');
    at('segment3'); row('segment3', 1.4, 0, .3, 7, 6.4, -50, 'r4'); row('segment3', 1.4, 0, -1, 7, 5.8, -56, 'r5');
    at('segment4'); row('segment4', .95, 0, 0, 5, 5, -60, 'r6'); at('segment5'); row('segment5', .9, 0, 0, 5, 4, -66, 'r7');
    /* 脚 */
    [['segment1', 1.9, -2.4], ['segment2', 2.8, -3.2], ['segment3', 1.4, -2.3]].forEach(([b, x, y], i) => both(s => chain(m, 'lg' + i + s, b, [s * x, y, .2], [0, 0, s * -70], [[1.7, .5], [1.6, .36, 0, s * -72]], [dk, s3], j => j ? null : [sway('rz', 8, 7, i * 1.6 + s), sway('rx', 8, 7, i * 1.6)])));
    /* 三本の尾 */
    at('segment6'); [-1, 0, 1].forEach(s => { const L = s ? 1 : 1.3; let p = 'segment6'; for (let i = 0; i < 6; i++) { const n = 'tl' + s + i, w = .85 - i * .11; m.bone(n, p, i ? 0 : s * .25, i ? 1.9 * L : -.5, i ? 0 : -.8, i ? 7 : -94, 0, i ? s * -4 : s * -24); m.by[n].an = [sway('rx', 4, 2, i * -.7 + s), sway('rz', 6, 1.7, i * -.7 + s)]; m.box(n, -w / 2, -.1, -w / 2, w, 2.1 * L, w, i % 2 ? s2 : s3); if (i < 5) both(q => chain(m, n + 'h' + q, n, [q * w * .3, 1 * L, 0], [0, 0, q * -46], [[1.3 - i * .15, .3], [.8, .18, 0, q * 16]], [s2, s3])); p = n; } });
  } });

/* ===== マグマキューブ：体そのものが火山。頂上から溶岩があふれ、割れ目を流れる ===== */
def({ id: 'magma_cube', entities: ['magma_cube'], models: ['magma_cube'], root: 1.2, legs: null, lift: 0,
  parts: { cube7: { s: [1.18, 1, 1.18] }, cube6: { s: [1.1, 1, 1.1] }, cube5: { s: [1.14, 1, 1.14] }, cube3: { s: [1.08, 1, 1.08] }, cube1: { s: [1.06, 1, 1.06] } },
  build(m, at) {
    const rk = Mat.rock('#3a1f1a', '#ff8a1a'), r2 = Mat.rock('#2a1614', '#ff6a10'), r3 = Mat.rock('#4a2820'), lv = Mat.glow('#ff8a1c'), l2 = Mat.glow('#ffc83a'), l3 = Mat.glow('#fff3b0'), f1 = Mat.flame('#fff3b0', '#ff7a12'), f2 = Mat.flame('#ffb83a', '#d8300c');
    /* 中は溶岩で満ちている。跳ねて体が割れると見える */
    at('root'); m.bone('in', 'root', 0, -20, 0); m.by.in.an = [sway('sy', .03, 2.4)]; m.box('in', -3.7, -3.9, -3.7, 7.4, 7.8, 7.4, lv);
    /* 頂上：段になった火口 */
    at('cube0'); [[3.7, 0, 1.1], [3, 1, 1.1], [2.35, 2, 1.1], [1.8, 3, .9]].forEach(([R, y, h], i) => { both(s => { m.box('cube0', X(s, R - 1, 1), -16 + y - .05, -R, 1, h + .05, R * 2, i % 2 ? r2 : rk); m.box('cube0', -R + 1, -16 + y - .04, X(s, R - 1, 1), R * 2 - 2, h + .04, 1, i % 2 ? r2 : rk); }); }); m.box('cube0', -2.8, -16, -2.8, 5.6, 1.4, 5.6, lv); m.box('cube0', -1.7, -14.7, -1.7, 3.4, 2.4, 3.4, l2); m.box('cube0', -1, -12.4, -1, 2, .5, 2, l3);
    m.bone('fr', 'cube0', 0, -12.4, 0); m.by.fr.an = [sway('sy', .25, 7)]; for (let i = 0; i < 3; i++) { m.bone('fr' + i, 'fr', 0, 0, 0, 0, i * 60); m.box('fr' + i, -2, 0, 0, 4, 5 - i * .6, 0, i ? f2 : f1); } for (let i = 0; i < 5; i++) { const a = i * 72, n = 'em' + i; m.bone(n, 'cube0', Math.sin(a * D2R) * 1.6, -8.4 + (i * 3 % 5) * .8, Math.cos(a * D2R) * 1.6, i * 30, a, 20); m.by[n].an = [sway('y', 1.2, 2.2, i * 1.3)]; const k = .75 - (i % 3) * .15; m.box(n, -k / 2, -k / 2, -k / 2, k, k, k, i % 2 ? l2 : rk); }
    /* 火口からあふれた溶岩が、四方の面を流れ落ちる。段ごとに体の層へ付けるので、跳ねると一緒に伸びる */
    /* 割れ目は一段ごとに横へずれ、途中で枝分かれし、下へ行くほど細く暗く冷えていく */
    const hot = [l2, lv, Mat.glow('#f2660f'), Mat.glow('#c8420a'), Mat.glow('#8e2607'), Mat.glow('#5e1606')];
    const crack = [[-2.6, -1.7, -2.3, -1.2, -1.9, -2.9], [.4, 1.3, .6, 1.7, 2.6, 2]], limb = [[2, -3.4, 1.5], [3, .3, 1.5], [4, 3.3, 1.2]];
    for (let q = 1; q < 4; q++) { const f = q === 2 ? -1 : 1; const put = (c, x, w, h, y, mt, z) => { const n = 'fw' + q + c, b = 'cube' + c; at(b); if (!m.by[n]) m.bone(n, b, 0, -16 - c, 0, 0, q * 90); m.box(n, x * f - w / 2, y, 3.74 + z, w, h, .4 + (c > 4 ? .5 : 0), mt); };
      crack.forEach((xs, i) => xs.slice(0, q === 2 ? 6 : 6 - i).forEach((x, c) => { const w = 1.5 - c * .17; put(c, x, w, 1.04, -1.02, hot[c], .02 * i); if (c) { const p = xs[c - 1]; put(c, (x + p) / 2, Math.abs(x - p) + w * .8, .42, -.42, hot[c], .01); } }));
      limb.forEach(([c, x, w]) => put(c, x, w, .4, -.62, hot[c + 1], .03)); }
    /* 正面は顔。目の上だけ、火口から短くあふれる */
    [[-3.2, 1, 1.1], [0, 2, 1.3], [3.1, 1, 1.2]].forEach(([x, L, w], i) => { for (let c = 0; c < L; c++) { const n = 'ff' + c, b = 'cube' + c; at(b); if (!m.by[n]) m.bone(n, b, 0, -16 - c, 0); m.box(n, x - w * (1 - c * .3) / 2, -1.02, 3.74 + i * .01, w * (1 - c * .3), 1.06, .4, c ? lv : l2); } });
    /* 山すそ：四隅の岩が下へ行くほど張り出す。とげは肩に一段だけ */
    for (let c = 1; c < 8; c++) { const b = 'cube' + c, w = 1.2 + c * .16; at(b); for (let q = 0; q < 4; q++) { const n = 'rg' + c + q; m.bone(n, b, 0, -16 - c, 0, 0, q * 90 + 45); m.box(n, -w / 2, -1.01, 4.6, w, 1.03, .8 + c * .13, (c + q) % 3 ? rk : r2); } }
    [[2, 2.6]].forEach(([c, L]) => { const b = 'cube' + c; at(b); for (let q = 0; q < 4; q++) { const a = q * 90 + 45; m.bone('hn' + c + q, b, Math.sin(a * D2R) * 5.2, -16.6 - c, Math.cos(a * D2R) * 5.2, 0, a); chain(m, 'hm' + c + q, 'hn' + c + q, [0, 0, -.3], [58, 0, 0], [[L * .55, 1.7], [L * .45, 1, -20], [L * .35, .5, -18]], [r3, rk, lv]); } });
    at('cube7'); for (let i = 0; i < 12; i++) { const a = i * 30 + 8, n = 'pd' + i; m.bone(n, 'cube7', Math.sin(a * D2R) * 4.2, -24, Math.cos(a * D2R) * 4.2, 0, a); m.box(n, -1, .02, -.4, 2, .6 + (i % 3) * .2, 1.7 + (i % 2) * .6, i % 2 ? r2 : lv); }
  } });

/* ===== シュルカー：殻の上に、小さな殻が群れて育つ。すき間から目がのぞく ===== */
def({ id: 'shulker', entities: ['shulker'], models: ['shulker'], root: 1.06, legs: null, lift: 0,
  parts: { head: { p: [0, -3.6, 0], s: [1.35, 1.35, 1.35] } },
  build(m, at, shed, only, tint) {
    const a1 = Mat.shell('#f2f2f2', '#b0b0b0'), a2 = Mat.shell('#c8c8c8', '#8a8a8a'), a3 = Mat.shell('#ffffff', '#cfcfcf'), sk = Mat.soft('#d8d79a'), ey = Mat.glow('#ffe14a'), pu = Mat.plain('#1a1020'), gl = Mat.glow('#f0a8ff'), g2 = Mat.glow('#ffffff'), dk = Mat.plain('#2a1a30'); [a1, a2, a3].forEach(x => tint.add(x));
    /* 小さな殻。R=半分の幅。ふたが息をするように開き、中から片目がのぞく */
    const mini = (n, b, pos, r, R, ph) => { m.bone(n, b, ...pos, ...r); m.box(n, -R, 0, -R, R * 2, R * .75, R * 2, a2); m.box(n, -R * .8, R * .7, -R * .8, R * 1.6, R * .5, R * 1.6, dk); m.box(n, -R * .5, R * .5, -R * .5, R, R * .85, R, sk); both(q => m.box(n, X(q, R * .1, R * .3), R * .86, R * .47, R * .3, R * .3, .12, ey)); const l = n + 'l'; m.bone(l, n, 0, R * 1.25, -R * .9, -16); m.by[l].an = [sway('rx', 9, 1.4, ph)]; m.box(l, -R, 0, -R * .1, R * 2, R * .75, R * 2, a1); m.box(l, -R * .72, R * .7, R * .18, R * 1.44, R * .4, R * 1.44, a3); m.box(l, -R * .3, R * 1.05, R * .6, R * .6, R * .3, R * .6, a2); };
    /* 殻：角へ向けて反り上がる四枚の花びら */
    at('lid'); m.box('lid', -6.4, 15.8, -6.4, 12.8, 1.5, 12.8, a1); m.box('lid', -4.6, 17.1, -4.6, 9.2, 1.4, 9.2, a3);
    for (let q = 0; q < 4; q++) { const a = q * 90 + 45; m.bone('pt' + q, 'lid', Math.sin(a * D2R) * 9.6, 12.4, Math.cos(a * D2R) * 9.6, 0, a); chain(m, 'pu' + q, 'pt' + q, [0, 0, -.8], [38, 0, 0], [[4.4, 4.4], [4, 3.3, -18], [3.4, 2.1, -20], [2.6, 1, -20]], [a2, a1, a3, a3]); m.bone('pd' + q, 'lid', Math.sin(a * D2R) * 9.4, 5.2, Math.cos(a * D2R) * 9.4, 0, a); chain(m, 'pe' + q, 'pd' + q, [0, 0, -.8], [104, 0, 0], [[3, 2.8], [2.6, 1.7, -22], [1.8, .8, -20]], [a2, a1, a3]); }
    /* 群れ */
    mini('m0', 'lid', [0, 18.2, -.4], [0, 14, 0], 3, 0); mini('m1', 'lid', [-4.8, 16.4, 3.6], [10, -24, 18], 2.1, 1.3); mini('m2', 'lid', [5, 16.4, 2.4], [6, 32, -20], 1.9, 2.6); mini('m3', 'lid', [1.6, 16.6, -5], [-16, 160, -6], 1.8, 3.9);
    mini('m4', 'lid', [7.9, 9.6, -2.4], [0, 90, -78], 2.1, .7); mini('m5', 'lid', [-7.9, 8.8, 1.6], [0, -90, 78], 2.4, 2); mini('m6', 'lid', [-2, 10.4, -7.9], [-80, 180, 0], 2.2, 3.1);
    at('base'); mini('m7', 'base', [7.9, 3.6, 3.6], [0, 80, -84], 1.7, 1.9); mini('m8', 'base', [-7.9, 3.4, -3.4], [0, -100, 84], 1.8, 4.4); for (let q = 0; q < 4; q++) { m.bone('bs' + q, 'base', 0, 0, 0, 0, q * 90); m.box('bs' + q, -8.6, .02, 6.6, 17.2, 2.2, 2.4, a2); m.box('bs' + q, -6, .01, 8.4, 12, 1.3, 1.6, a1); }
    /* まわりを回る光の弾 */
    at('root'); m.bone('orb', 'root', 0, -14, 0); m.by.orb.an = [spin('ry', 34)]; for (let i = 0; i < 4; i++) { const a = i * 90, n = 'bu' + i; m.bone(n, 'orb', Math.sin(a * D2R) * 14, i % 2 ? 3.4 : -2.6, Math.cos(a * D2R) * 14, 0, a); m.by[n].an = [sway('y', 1.6, 1.5, i), spin('rx', 90)]; m.box(n, -1.3, -1.3, -.3, 2.6, 2.6, .6, gl); m.box(n, -.3, -1.3, -1.3, .6, 2.6, 2.6, gl); m.box(n, -1.3, -.3, -1.3, 2.6, .6, 2.6, gl); m.box(n, -.6, -.6, -.6, 1.2, 1.2, 1.2, g2); }
    /* 中の頭：大きな目 */
    at('head'); both(s => { m.box('head', X(s, .35, 1.9), -4.1, 2.95, 1.9, 1.9, .3, ey); m.box('head', X(s, .9, .8), -3.9, 3.12, .8, 1.5, .3, pu); });
  } });

/* ===== ヴェックス：幽霊の翼が幾重にも広がり、下半身は青白い炎になる ===== */
def({ id: 'vex', entities: ['vex'], models: ['vex'], root: 1.35, legs: null, lift: 3,
  parts: { head: { s: [1.12, 1.12, 1.12] }, left_wing: { s: [1, .05, .05] }, right_wing: { s: [1, .05, .05] }, left_arm: { p: [.3, 0, 0], s: [1.35, 1.35, 1.35] }, right_arm: { p: [-.3, 0, 0], s: [1.35, 1.35, 1.35] }, body: { s: [1.15, 1, 1.15] } },
  build(m, at) {
    const w1 = Mat.mem('#7f97b8', '#eaf8ff', 2), w2 = Mat.mem('#6a80a4', '#bfe6ff', 2), bn = Mat.soft('#8ea3bd'), b2 = Mat.soft('#65799a'), hn = Mat.soft('#a9bdd2'), gl = Mat.glow('#d6f4ff'), fl = Mat.flame('#eafaff', '#6fa8e0'), f2 = Mat.flame('#bfe4ff', '#4a78c0'), ey = Mat.glow('#ff5a5a'), cl = Mat.cloth('#8fa6c4', { torn: 3 }), c2 = Mat.cloth('#b4cae0', { torn: 3 });
    /* 翼：上ほど大きい三対。それぞれずれて羽ばたく */
    at('body'); both(s => { [[13, 7.4, 30, 34, 0], [10.4, 6.2, 16, 2, .7], [7.4, 5, 6, -28, 1.4]].forEach(([L, d, ry, rz, ph], i) => { const n = 'wg' + s + i, y = -.8 - i * .9; m.bone(n, 'body', s * .9, y, -1.1, -52, s * ry, s * rz); m.by[n].an = [sway('ry', 13, 7, ph), sway('rz', s * 9, 7, ph + .6)]; m.box(n, X(s, 0, L * .55), -.35, -.6, L * .55, .7, .8, bn); m.box(n, X(s, 0, L * .55), 0, -d, L * .55, 0, d - .3, i % 2 ? w2 : w1); m.bone(n + 'b', n, s * L * .54, 0, 0, 0, s * 24, s * 10); m.by[n + 'b'].an = [sway('ry', 10, 7, ph - .8)]; m.box(n + 'b', X(s, 0, L * .5), -.25, -.5, L * .5, .5, .6, b2); m.box(n + 'b', X(s, 0, L * .5), 0, -d * .92, L * .5, 0, d * .9, i % 2 ? w2 : w1); chain(m, n + 'c', n + 'b', [s * L * .48, 0, -.1], [0, 0, s * -84], [[1.4, .6], [1.1, .3, 0, s * 26]], [hn, gl]); }); });
    /* 下半身：裂けた衣と炎の尾 */
    for (let i = 0; i < 10; i++) { const a = i * 36, n = 'sk' + i; m.bone(n, 'body', Math.sin(a * D2R) * 1.3, -2.8, Math.cos(a * D2R) * 1, Math.cos(a * D2R) * -13, 0, Math.sin(a * D2R) * 13); m.by[n].an = [sway('rx', 6, 2, i * .7)]; m.box(n, -.6, -3.6, -.12, 1.2, 3.8, .24, i % 2 ? cl : c2); m.bone(n + 'b', n, 0, -3.4, 0, -10); m.by[n + 'b'].an = [sway('rx', 9, 2, i * .7 - .8)]; m.box(n + 'b', -.55, -3.2, -.12, 1.1, 3.4, .24, i % 2 ? cl : c2); }
    let p = 'body'; for (let i = 0; i < 4; i++) { const n = 'ft' + i, w = 2.4 - i * .4; m.bone(n, p, 0, i ? -2.6 : -4, 0, i ? -9 : -6); m.by[n].an = [sway('rx', 7, 2, i * -.8), sway('rz', 7, 1.6, i * -.8)]; m.bone(n + 'f', n, 0, .4, 0, 180); m.by[n + 'f'].an = [sway('sy', .15, 8, i)]; m.box(n + 'f', -w, 0, 0, w * 2, 4, 0, i % 2 ? f2 : fl); m.box(n + 'f', 0, 0, -w, 0, 4, w * 2, i % 2 ? f2 : fl); p = n; }
    /* 頭：後ろへ流れる角と、燃える目 */
    at('head'); both(s => { chain(m, 'hn' + s, 'head', [s * 1.8, 4, -.4], [-42, 0, s * -42], [[2.4, 1.2], [2.3, .95, -14, s * 16], [2, .65, -12, s * 16], [1.4, .35]], [b2, hn, hn, gl]); m.box('head', X(s, .5, 1.3), 1.6, 2.42, 1.3, .8, .2, ey); m.bone('ef' + s, 'head', s * 1.8, 2, 2.3, -52, 0, s * -30); m.by['ef' + s].an = [sway('sy', .3, 8, s)]; m.box('ef' + s, -.6, 0, 0, 1.2, 2.6, 0, fl); });
    for (let i = 0; i < 5; i++) chain(m, 'hr' + i, 'head', [(i - 2) * .8, 4.7, -1.2], [-66 - (i % 2) * 14, 0, (i - 2) * -14], [[2, 1], [1.8, .7, -12], [1.4, .35, -12]], [b2, hn, gl], j => [sway('rx', 4, 2.2, i + j * -.7)]);
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 3; i++) chain(m, 'cw' + s + i, a, [s * .25 - .55 + i * .55, -3.3, .3], [164, 0, 0], [[1, .42], [.9, .22, -18]], [hn, gl]); chain(m, 'el' + s, a, [s * .6, -1.4, -.6], [-120, 0, s * -24], [[1.6, .7], [1.4, .35, 14]], [hn, gl]); });
  } });

/* ===== ピリジャー：背中に矢が扇のように広がり、矢羽根が腕と上着のすそをおおう ===== */
def({ id: 'pillager', entities: ['pillager'], models: ['pillager'], root: 1.14, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.2, -.5], s: [1.1, 1.1, 1.1] }, nose: { p: [0, 0, .9], s: [1.2, 1.3, 1.25] }, body: { s: [1.24, 1, 1.24] }, right_arm: { p: [-1.3, 0, 0], s: [1.22, 1.06, 1.22] }, left_arm: { p: [1.3, 0, 0], s: [1.22, 1.06, 1.22] }, right_leg: { p: [-.4, 0, 0], s: [1.15, 1, 1.15] }, left_leg: { p: [.4, 0, 0], s: [1.15, 1, 1.15] } },
  build(m, at) {
    const wd = Mat.wood('#7a5a38'), st = Mat.soft('#9aa0a6'), fw = Mat.soft('#e6e2d6'), fr = Mat.soft('#a8322e'), fd = Mat.soft('#3a3b40'), fg = Mat.soft('#5a5c63'), br = Mat.soft('#1f1c1e'), ey = Mat.glow('#ff4a3a'), lt = Mat.soft('#4a3426');
    /* 羽根：中心の軸と、先へ細くなる左右の羽枝 */
    const feather = (n, b, pos, r, L, w, c1, c2, an) => { m.bone(n, b, ...pos, ...r); if (an) m.by[n].an = an; [[0, .72], [.28, 1], [.56, .8], [.82, .42]].forEach(([y, k], i) => m.box(n, -w * k / 2, y * L, -.12 + i * .012, w * k, L * .3, .24, i > 1 ? c2 : c1)); m.box(n, -.14, -.3, -.2, .28, L * .95, .4, wd); };
    const arrow = (n, b, pos, r, L, ph) => { m.bone(n, b, ...pos, ...r); m.by[n].an = [sway('rz', 1.6, 1.3, ph), sway('rx', 1.6, 1.1, ph)]; m.box(n, -.35, 0, -.35, .7, L, .7, wd); for (let q = 0; q < 3; q++) { m.bone(n + 'v' + q, n, 0, L - 4.6, 0, 0, q * 120); [[0, 1.2], [1, 1.7], [2, 1.7], [3, 1.2]].forEach(([y, w]) => m.box(n + 'v' + q, .2, y, -.12, w, 1.05, .24, q ? fw : fr)); } m.box(n, -.5, L - .5, -.5, 1, .8, 1, fr); };
    /* 矢の扇 */
    at('body'); m.box('body', -3, -8, -4.6, 6, 6.6, 1.8, lt); m.box('body', -3.2, -3, -4.8, 6.4, 1, 2.2, fd); for (let i = 0; i < 11; i++) { const a = (i - 5) * 15.5; arrow('ar' + i, 'body', [(i - 5) * .42, -4.4, -3.8 - (i % 2) * .7], [-13 - (i % 2) * 8, 0, -a], 18 - Math.abs(i - 5) * .9 - (i % 2) * 1.6, i * .9); }
    /* 上着：黒い羽根が重なる。肩から腕、すそへ */
    /* 向きは外側へ平らに。外を向いた骨(+Z=外)から、羽根を垂らす */
    const ring = (k, b, y, rx, rz, n, off, tilt, L, w, c1, c2, skip) => { for (let i = 0; i < n; i++) { const a = (i + off) * 360 / n, x = Math.sin(a * D2R), z = Math.cos(a * D2R); if (skip && z < -.7) continue; m.bone(k + i + 'o', b, x * rx, y, z * rz, 0, a); feather(k + i, k + i + 'o', [0, 0, 0], [tilt, 0, 0], L, w, c1, c2, [sway('rx', 3, 1.5, i + y)]); } };
    ring('cla', 'body', -.2, 3.5, 2.6, 12, 0, 74, 4.2, 2.3, fd, fr); ring('clb', 'body', -.8, 3.7, 2.8, 12, .5, 118, 5, 2.4, fd, fg, true);
    for (let r = 0; r < 3; r++) ring('sk' + 'abc'[r], 'body', -10.2 - r * 2.6, 4.2, 3.3, 14, r / 2, 162, 5.4, 2.6, r % 2 ? fg : fd, r === 2 ? fr : fg);
    both(s => { const a = side(s) + '_arm'; at(a); for (let r = 0; r < 4; r++) for (let i = -1; i < 2; i++) { const n = 'ag' + s + r + i; m.bone(n, a, s * 3.05, .9 - r * 2.3, i * 1.35, 0, 0, s * 163); m.bone(n + 'y', n, 0, 0, 0, i * -9, 90); feather(n + 'f', n + 'y', [0, 0, 0], [0, 0, 0], 4.2, 1.9, r % 2 ? fg : fd, r === 3 ? fr : fg, [sway('rx', 3, 1.6, r + i)]); } });
    /* 顔：つり上がった眉と赤い目。こめかみにも羽根 */
    at('head'); both(s => { m.bone('bw' + s, 'head', s * 1.9, 4.6, 4, 0, 0, s * 20); m.box('bw' + s, -2.2, -.6, 0, 4.4, 1.2, .7, br); m.box('head', X(s, 1.2, 1.7), 3.1, 3.98, 1.7, .9, .16, ey); for (let i = 0; i < 3; i++) feather('hf' + s + i, 'head', [s * 4, 7 - i * 1.8, -1 - i * .4], [-58 - i * 8, s * 30, s * (-24 - i * 12)], 6.4 - i * 1.1, 1.9, i ? fd : fr, i ? fg : fw, [sway('rx', 3, 1.7, i + s)]); }); for (let i = 0; i < 4; i++) feather('ch' + i, 'head', [0, 9.7, 1.6 - i * 1.6], [-32 - i * 14, 0, i % 2 ? 9 : -9], 6 - i * .4, 1.9, fd, i % 2 ? fg : fr, [sway('rx', 3, 1.7, i)]);
  } });

/* 枝サンゴ：枝分かれを繰り返し、先ほど明るい */
function coral(m, n, p, pos, r, L, w, c1, c2, d = 0) { m.bone(n, p, ...pos, ...r); if (!d) m.by[n].an = [sway('rz', 2.5, 1.3, pos[0] + pos[1])]; m.box(n, -w / 2, 0, -w / 2, w, L, w, d > 1 ? c2 : c1); if (d > 1) return; const h = m.bones.length; [[24, 34], [-30, 12], [10, -38]].slice(0, d ? 2 : 3).forEach(([a, c], i) => coral(m, n + 'abc'[i], n, [0, L * (i === 1 ? .62 : .9), 0], [a + h % 13, 0, c - h % 11], L * (.72 - i * .08), w * .72, c1, c2, d + 1)); }
/* 丸い袋。mt=表面、hi=つや */
function blob(m, n, b, pos, r, mt, hi, ph, rot = [0, 0, 0]) { m.bone(n, b, ...pos, ...rot); m.by[n].an = [sway('sy', .06, 2.2, ph)]; const N = r > 4 ? 11 : r > 2.2 ? 9 : r > 1.5 ? 7 : 5, H = 2 * r / N; for (let i = 0; i < N; i++) { const y = -r + i * H, c = Math.sqrt(Math.max(.05, r * r - (y + H / 2) ** 2)), M = Array.isArray(mt) ? mt[Math.min(mt.length - 1, Math.floor(i / N * mt.length))] : mt, h = H + .02; m.box(n, -c, y, -c * .42, c * 2, h, c * .84, M); m.box(n, -c * .42, y, -c, c * .84, h, c * 2, M); m.box(n, -c * .75, y, -c * .75, c * 1.5, h, c * 1.5, M); } if (hi) m.box(n, r * .2, r * .62, r * .42, r * .3, r * .16, r * .26, hi); }
/* 平たい布・葉の帯。[長さ, 幅, 曲げx, 曲げz] */
function strip(m, n, p, pos, rot, segs, t, mats, an) { let b0 = p; segs.forEach(([L, w, rx = 0, rz = 0], i) => { const b = n + '_' + i; m.bone(b, b0, ...(i ? [0, segs[i - 1][0] - .25, 0] : pos), ...(i ? [rx, 0, rz] : rot)); if (an) m.by[b].an = an(i); m.box(b, -w / 2, 0, -t / 2, w, L, t, mats[Math.min(i, mats.length - 1)]); b0 = b; }); return b0; }

/* ===== 溺死体：背中と肩がサンゴ礁になり、昆布が髪のように垂れる ===== */
def({ id: 'drowned', entities: ['drowned'], models: ['drowned'], root: 1.2, legs: ['right_leg', 12],
  parts: { head: { p: [0, .6, -1.6], s: [1.08, 1.08, 1.08] }, body: { s: [1.28, 1, 1.4], r: [6, 0, 0] }, right_arm: { p: [-1.6, 0, 0], s: [1.5, 1.2, 1.5] }, left_arm: { p: [1.4, 0, 0], s: [1.25, 1.12, 1.25] }, right_leg: { p: [-.6, 0, 0], s: [1.2, 1, 1.2] }, left_leg: { p: [.6, 0, 0], s: [1.2, 1, 1.2] } },
  build(m, at) {
    const k1 = Mat.soft('#2f6b34'), k2 = Mat.soft('#4c8f3a'), k3 = Mat.soft('#7db04a'), pk = Mat.soft('#d8508c'), p2 = Mat.soft('#f79ac4'), yl = Mat.soft('#d9b02c'), y2 = Mat.soft('#f8e27a'), bl = Mat.soft('#3457c8'), b2 = Mat.soft('#7fa2f4'), rd = Mat.soft('#b52b38'), r2 = Mat.soft('#ee7470'), rf = Mat.rock('#5f7a74'), r0 = Mat.rock('#486059'), ey = Mat.glow('#7ffcee');
    /* 昆布：茎から左右交互に葉が出る */
    const kelp = (n, p, pos, rot, L, cnt, bend, ph, w = 1.5) => { let b0 = p; for (let i = 0; i < cnt; i++) { const b = n + '_' + i, e = 1 - i / cnt * .45; m.bone(b, b0, ...(i ? [0, L - .2, 0] : pos), ...(i ? [bend[i - 1] || 0, 0, i % 2 ? 5 : -5] : rot)); m.by[b].an = [sway('rx', 3 + i * .6, 1.4, ph - i * .7), sway('rz', 3 + i * .6, 1.1, ph * 2 - i * .7)]; m.box(b, -.3, 0, -.3, .6, L, .6, k1); [1, -1].forEach(s => { const f = b + 'f' + s; m.bone(f, b, s * .2, L * (s > 0 ? .1 : .5), 0, 0, s * 20, s * -42); m.box(f, -w * e / 2, 0, -.14, w * e, L * .95 * e, .28, i > cnt - 2 ? k3 : (i + s) % 3 ? k2 : k1); m.box(f, -w * e * .28, L * .9 * e, -.12, w * e * .56, L * .4 * e, .24, k3); }); b0 = b; } };
    at('head'); both(s => m.box('head', X(s, 1, 2), 3, 3.98, 2, 1, .2, ey)); for (let i = 0; i < 13; i++) { const a = 62 + i * 19.7, L = 2.7 + (i * 5 % 4) * .28; m.bone('ka' + i, 'head', 0, 7.7, -.2, 0, a); kelp('kh' + i, 'ka' + i, [0, 0, 3.2 - (i % 2) * 1.2], [52, 0, 0], L, 5 + (i % 3 ? 1 : 0), [58, 48, 16, 2, -6], i * 1.3, 1.7); } for (let i = 0; i < 7; i++) m.box('head', -4 + (i % 3) * 2.6, 7.7, -3.8 + (i >> 1) * 2, 2.8, .5 + (i % 3) * .3, 2.4, i % 2 ? k1 : k2);
    /* 岩礁：大きさの違う岩がもたれ合い、そこからサンゴが生える */
    at('body'); [[-3, -1.6, -3, 5.4, 5, 4, 10], [2, -2.6, -3.2, 5, 5.4, 3.8, -14], [-.8, -6.2, -2.8, 6, 4.4, 3.4, 6], [-4.2, .6, -1, 3.6, 2.8, 4.4, 20], [3.8, .3, -1.2, 2.8, 2, 3.6, -18], [1.2, -9.2, -2.4, 3.6, 3, 2.6, 16]].forEach(([x, y, z, w, h, d, c], i) => { m.bone('rf' + i, 'body', x, y, z, i * 7 - 18, i * 11 - 20, c); m.box('rf' + i, -w / 2, -h / 2, -d / 2, w, h, d, i % 2 ? r0 : rf); m.box('rf' + i, -w * .35, -h * .4, -d / 2 - .7, w * .7, h * .8, d * .6, i % 2 ? rf : r0); });
    [[-4.4, 1.4, -1.6, -14, 30, 4.8, 1.6, pk, p2], [-2, 1, -3.8, -46, 12, 4.4, 1.5, yl, y2], [-5.2, .4, .8, 24, 52, 3.2, 1.2, bl, b2], [2.2, .4, -4, -52, -18, 4.6, 1.5, bl, b2], [4.4, .8, -1.4, -14, -40, 3.6, 1.3, rd, r2], [-.6, -4, -4.8, -78, 8, 3.8, 1.4, rd, r2], [3, -5, -4.4, -88, -30, 3, 1.2, pk, p2], [-3.4, -6.4, -4, -96, 34, 2.8, 1.1, bl, b2], [.8, -8.8, -3.8, -104, -8, 2.6, 1, yl, y2]].forEach(([x, y, z, a, c, L, w, c1, c2], i) => coral(m, 'co' + i, 'body', [x, y, z], [a, 0, c], L, w, c1, c2));
    for (let i = 0; i < 7; i++) { const a = [30, 78, 128, 170, 214, 268, 322][i]; m.bone('kw' + i, 'body', 0, -10.4, 0, 0, a); kelp('kb' + i, 'kw' + i, [0, 0, 2.6 + Math.abs(Math.sin(a * D2R)) * 1.4], [160, 0, 0], 2.6, 3 + (i % 3 ? 1 : 0), [10, 4, -8], i * 2.1, 1.6); }
    /* 腕：前へ伸ばした腕から昆布が垂れ、右腕にもサンゴ */
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 3; i++) kelp('kr' + s + i, a, [s * (1 + (i % 2) * .9), -2.6 - i * 2.4, -1.8], [-104, 0, s * (8 - i * 9)], 2.2, 3 + (i % 2), [-8, -6], i * 1.7 + s, 1.3); });
    [[-2.6, .8, 0, 0, 58, 3, 1.2, pk, p2], [-2.8, -2.6, .8, 20, 74, 2.4, 1, yl, y2], [-2.4, -5.6, .6, 40, 64, 2, .9, bl, b2]].forEach(([x, y, z, a, c, L, w, c1, c2], i) => coral(m, 'ca' + i, 'right_arm', [x, y, z], [a, 0, c], L, w, c1, c2));
  } });

/* ===== ハスク：足元が砂の竜巻になり、砂が両手からこぼれる ===== */
def({ id: 'husk', entities: ['husk'], models: ['husk'], root: 1.2, legs: ['right_leg', 12],
  parts: { head: { p: [0, .4, -1], s: [1.1, 1.1, 1.1] }, body: { s: [1.3, 1, 1.4], r: [6, 0, 0] }, right_arm: { p: [-1.6, 0, 0], s: [1.45, 1.22, 1.45] }, left_arm: { p: [1.6, 0, 0], s: [1.45, 1.22, 1.45] } },
  build(m, at) {
    const S = ['#b08f58', '#cbb07a', '#e0cc98', '#f2e6c2'].map(c => Mat.soft(c)), w1 = Mat.cloth('#8a7350'), w2 = Mat.cloth('#a58c62', { torn: 3 }), w3 = Mat.cloth('#6d5a40'), ey = Mat.glow('#ffb63a');
    /* 竜巻：長さの違う砂の帯が、広がりながら巻き上がる */
    at('root'); m.bone('st', 'root', 0, -24, 0); m.by.st.an = [spin('ry', 110)]; m.bone('dg', 'root', 0, -24, 0); m.by.dg.an = [spin('ry', 70)];
    /* 継ぎ目が出ないよう、影のない素材で細い帯を重ねる。両端は細く消える */
    const P = ['#b89a66', '#c8aa76', '#d6bc88', '#e4cf9e'].map(c => Mat.lit(c, .3));
    /* 砂粒の霧を三重に重ねる。層ごとに速さが違うので、流れて見える */
    const D1 = [['#c9ab74', '#e6d3a2', .5], ['#d2b680', '#eddcb0', .36], ['#bf9f68', '#dcc592', .25]].map(a => Mat.dust(...a));
    [[0, 'st', 150, 3], [1, 'dg', 95, 4.3], [2, 'mist', 60, 5.8]].forEach(([l, b, sp, R0]) => { if (b === 'mist') { m.bone(b, 'root', 0, -24, 0); m.by[b].an = [spin('ry', sp)]; } [[0, 6.4], [5.4, 6.6], [11, 6.4]].forEach(([y, h], k) => { const cnt = 12, tilt = 30, R = R0 + (y + h / 2) * .58; for (let i = 0; i < cnt; i++) { const a = i * 30 + k * 11 + l * 7, n = 'fg' + l + k + 'v' + i, w = 2 * (R + h * .3) * Math.tan(15 * D2R) + .6; m.bone(n, b, Math.sin(a * D2R) * R, y + h / 2, Math.cos(a * D2R) * R, tilt, a, 0); m.box(n, -w / 2, -h / 2 - .3, 0, w, h + .6 + (i * 5 % 3) * .5, 0, D1[Math.min(2, l + (k === 2 ? 1 : 0))]); } }); });
    /* 霧の中を走る、濃い砂の筋 */
    for (let q = 0; q < 14; q++) { const y0 = .4 + q * 1.05, cnt = 5 + (q * 5 % 4), a0 = q * 137.5, rise = .22 + (q * 3 % 4) * .08, dr = ((q * 7 % 5) - 1) * .6; for (let i = 0; i < cnt; i++) { const t = (i + .5) / cnt, y = y0 + i * rise, R = 3.6 + y * .58 + dr, a = a0 + i * 13, h = Math.max(.14, Math.sin(Math.PI * t) * .62), n = 'sa' + q + 'v' + i, w = R * 13 * D2R * 1.1; m.bone(n, 'st', Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, 0, a, Math.atan(rise / (R * 13 * D2R)) / D2R); m.box(n, -w / 2, -h / 2, -h * .5, w, h, h, P[1 + (q % 3)]); } }
    for (let i = 0; i < 90; i++) { const a = i * 137.5, y = .2 + (i * 37 % 90) / 90 * 17, R = 3 + y * .6 + ((i * 13 % 11) / 11 - .35) * 3, k = .26 + (i * 5 % 4) * .15, n = 'sp' + i; m.bone(n, i % 2 ? 'st' : 'dg', Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, 0, a, 0); m.box(n, -k * .8, -k / 2, -k / 2, k * 1.6, k, k, P[i % 4]); }
    for (let i = 0; i < 22; i++) { const a = i * 137.5, y = (i * 7 % 22) * .8 + .6, R = 6 + y * .62 + (i % 4) * 1.1, k = .35 + (i % 3) * .22, n = 'gr' + i; m.bone(n, 'dg', Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, i * 40, i * 70, 0); m.by[n].an = [sway('y', .9, 2, i)]; m.box(n, -k / 2, -k / 2, -k / 2, k, k, k, P[i % 4]); }
    /* 地面を走る砂 */
    for (let i = 0; i < 9; i++) { const a = i * 40 + (i % 3) * 9, n = 'du' + i, w = 3 + (i * 5 % 4) * .9; m.bone(n, 'st', Math.sin(a * D2R) * 5.6, .02, Math.cos(a * D2R) * 5.6, 0, a + 34); m.box(n, -w / 2, 0, -1, w, .3 + (i % 3) * .3, 2.2, P[i % 4]); }
    /* 体：砂よけの布。首から長くなびく */
    at('body'); [[4.3, .2, 2.8, 2.2, 0], [4.7, -1.2, 3, 1.6, 5]].forEach(([w, y, d, h, r], i) => { m.bone('sf' + i, 'body', 0, y, 0, 0, 0, r); m.box('sf' + i, -w, -h / 2, -d, w * 2, h, d * 2, i ? w2 : w1); });
    [[-2.6, -.4, 20, 7], [1.6, -.2, -12, 8], [3.6, -.8, -38, 5]].forEach(([x, y, c, cnt], q) => strip(m, 'tl' + q, 'body', [x, y, -2.8], [-112, 0, c], Array.from({ length: cnt }, (_, i) => [2.9, 3 - i * .26, [0, 10, 8, -6, -10, -6, 6, 10][i], (q - 1) * -3]), .4, [w1, w1, w2, w2, S[1], S[2], S[3]], i => [sway('rx', 6 + i * 1.4, 3, q * 1.3 - i * .8), sway('rz', 4 + i, 2.3, q - i * .8)]));
    at('head'); both(s => m.box('head', X(s, 1, 2.1), 2.9, 3.98, 2.1, 1.1, .2, ey)); m.bone('hb', 'head', 0, 5.8, 0, -5, 0, 4); m.box('hb', -4.4, -.7, -4.4, 8.8, 2, 8.8, w1); m.box('hb', -4.1, 1.2, -4.1, 8.2, 1.5, 8.2, w3); m.box('hb', -3, 2.6, -3.2, 6, 1, 6.2, w1); m.box('head', -4.35, -.4, -4.35, 8.7, 2, 8.6, w1); strip(m, 'ht', 'hb', [-1.6, 1, -4.2], [-120, 0, 14], [[3, 2.8], [3, 2.6, 12], [3, 2.2, -8], [2.8, 1.7, -10], [2.4, 1.1, 8]], .4, [w1, w1, w2, S[1], S[2]], i => [sway('rx', 7 + i, 3, i * -.8), sway('rz', 5 + i, 2.4, i * -.8)]);
    /* 腕：ほどけた包帯と、こぼれ落ちる砂 */
    both(s => { const a = side(s) + '_arm'; at(a); [[-.4, 1.8, 6], [-3.4, 1.4, -8], [-5.4, 1.6, 7]].forEach(([y, h, r], i) => { const n = 'bd' + s + i; m.bone(n, a, s * 1, y, 0, 0, 0, r); m.box(n, -2.25, -h / 2, -2.25, 4.5, h, 4.5, i % 2 ? w3 : w1); }); [[-9.4, 1.3, 6, 1], [-8.2, -.4, 4.4, -.5], [-9, .4, 7.4, .2], [-5.6, .9, 3.4, .6]].forEach(([y, x, L, z], i) => chain(m, 'sd' + s + i, a, [s * x, y, -1.6 + z * .4], [-94, 0, s * (i - 1) * 7], [[L * .36, 1.5 - i * .12], [L * .34, 1.05, 4], [L * .3, .55, 4], [L * .2, .28]], [P[1], P[2], P[2], P[3]], j => [sway('rz', 4 + j, 4, i + j * -.8)])); });
  } });

/* ===== ストレイ：凍りついたぼろ布が、吹雪に流されたまま固まっている ===== */
def({ id: 'stray', entities: ['stray'], models: ['stray'], root: 1.24, legs: ['right_leg', 12],
  parts: { head: { p: [0, .4, -.8], s: [1.12, 1.12, 1.12] }, body: { s: [1.18, 1, 1.25] }, right_arm: { p: [-.8, 0, 0], s: [1.25, 1.18, 1.25] }, left_arm: { p: [.8, 0, 0], s: [1.25, 1.18, 1.25] }, right_leg: { s: [1.2, 1, 1.2] }, left_leg: { s: [1.2, 1, 1.2] } },
  build(m, at) {
    const c0 = Mat.cloth('#46585f'), c1 = Mat.cloth('#5f757d'), c2 = Mat.cloth('#86a0a8'), c3 = Mat.cloth('#b4ccd4'), c4 = Mat.cloth('#dcecf2'), ic = Mat.soft('#a4d2e4'), i2 = Mat.soft('#86bcd4'), ig = Mat.soft('#d2ecf6'), ey = Mat.glow('#9fe8ff'), t = [ic, ig], u = [i2, ig];
    /* 外套：後ろへ流れる長い布。先ほど白く凍り、つららが下がる */
    at('body'); for (let i = 0; i < 11; i++) { const o = i - 5, a = 180 + o * 19, cnt = 7 - (i * 5 % 3), k = 1 - Math.abs(o) * .055, b = 'cm' + i; m.bone(b, 'body', 0, .1 - (i % 2) * .5, 0, 0, a); const bend = [0, -6, -10, -13, -12, -8, 6]; strip(m, 'cp' + i, b, [0, 0, 2.5 + Math.abs(Math.sin(a * D2R)) * 1.6], [150 - (i % 2) * 5, 0, o * 1.4], Array.from({ length: cnt }, (_, j) => [4 * k, [3.4, 3.7, 3.9, 3.8, 3.3, 2.6, 1.8][j], bend[j], ((i + j) % 3 - 1) * 3]), .42, [c0, c1, c1, c2, c3, c4, c4], j => [sway('rx', .8 + j * .5, 1.3, i * .7 - j * .6)]);
      for (let j = 2; j < cnt; j++) { if ((i * 3 + j) % 4 === 0) continue; const L = 1.6 + ((i * 3 + j * 5) % 5) * .75, sum = 150 - (i % 2) * 5 + bend.slice(1, j + 1).reduce((x, y) => x + y, 0); shard(m, 'ci' + i + 'v' + j, 'cp' + i + '_' + j, [((i + j) % 3 - 1) * [0, 0, 1, 1, .8, .5, .2][j], 1.7, 0], [180 - sum, 0, 0], L + .5, .9 + (i % 3) * .16, (i + j) % 2 ? t : u); } }
    /* 肩と首：重なる布 */
    for (let i = 0; i < 12; i++) { const a = i * 30, b = 'nk' + i; m.bone(b, 'body', 0, .6, 0, 0, a); strip(m, 'nc' + i, b, [0, 0, 1.6 + Math.abs(Math.sin(a * D2R)) * 1.4], [96, 0, 0], [[2.6, 2.9], [2.4 + (i % 3) * .5, 2.6, 46], [1.4, 1.7, 14]], .45, [c1, i % 2 ? c1 : c2, c3]); }
    /* 頭巾：とがった先が後ろへ長く流れる */
    at('head'); both(s => { m.box('head', X(s, 1, 2), 3, 3.98, 2, 1.1, .2, ey); m.box('head', X(s, 4.02, .7), -.8, -4.4, .7, 8.8, 7.6, c1); m.box('head', X(s, 3.4, 1.2), 2.4, 2.6, 1.2, 5.6, 1.9, c0); m.box('head', X(s, 3.6, .9), -1, 2.2, .9, 3.6, 1.6, c0); }); m.box('head', -4.5, 7.7, -4.6, 9, 1, 9.2, c1); m.box('head', -4, -.8, -4.8, 8, 9, .9, c1); m.box('head', -3.4, 8.6, -4.2, 6.8, .9, 7.4, c0);
    { let p = 'head'; [[4, 7.4, -58], [4, 6.2, -16], [3.8, 5, -14], [3.6, 3.8, -10], [3.4, 2.7, 6], [3, 1.7, 12], [2.4, .9, 10]].forEach(([L, w, r], i) => { const n = 'hd' + i; m.bone(n, p, 0, i ? [0, 4, 4, 3.8, 3.6, 3.4, 3][i] - .5 : 5.4, i ? 0 : -1.4, r, 0, i > 3 ? 4 : 0); m.by[n].an = [sway('rx', 1 + i * .7, 1.4, i * -.6), sway('ry', 1 + i * .7, 1.1, i * -.6)]; m.box(n, -w / 2, 0, -w * .42, w, L, w * .84, [c1, c1, c2, c2, c3, c3, c4][i]); if (i > 1) for (let q = 0; q < 2; q++) shard(m, n + 'i' + q, n, [(q ? -.3 : .32) * w, 1 + q * 1.4, -w * .3], [180 + 58 + 16 * i * .7, 0, 0], 1.5 + (i * 3 + q) % 4 * .6, .8, q ? t : u); p = n; }); }
    [[-3, 1.6], [-1.4, 1], [.4, 1.5], [2.2, .9], [3.4, 1.9]].forEach(([x, L], i) => shard(m, 'fi' + i, 'head', [x, 7.9, 4.3], [180, 0, 0], L, .75, i % 2 ? t : u));
    /* 腕：裂けたそでと、つらら */
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 6; i++) { const q = i * 60 + 15, b = 'sl' + s + i; m.bone(b, a, 0, -3.6 - (i % 2) * 1.6, 0, 0, q); strip(m, 'sv' + s + i, b, [0, 0, 1.15], [164, 0, 0], [[2.8, 1.9], [2.4 + (i % 3) * .5, 1.7, -8], [1.8, 1.1, -10]], .35, [c1, c2, c4], j => [sway('rx', 2 + j, 1.5, i - j * .6)]); } [[-1.4, 2.4, 40], [-3, 2, 58], [.6, 2.8, 24]].forEach(([y, L, c], i) => shard(m, 'ai' + s + i, a, [s * 1, y, -.3], [-20, 0, s * -c], L + 1, 1.2, i % 2 ? t : u)); });
    both(s => { const l = side(s) + '_leg'; at(l); for (let i = 0; i < 5; i++) { const q = i * 72 + 20, b = 'lg' + s + i; m.bone(b, l, 0, -2 - (i % 2) * 2.4, 0, 0, q); strip(m, 'lv' + s + i, b, [0, 0, 1.4], [170, 0, 0], [[3.2, 1.9], [2.6, 1.5, -4], [1.6, 1, -6]], .35, [c0, c1, c3]); } });
  } });

/* ===== 洞窟グモ：腹が毒の袋の房になってふくれ、毒が脚の節まで回っている ===== */
def({ id: 'cave_spider', entities: ['cave_spider'], models: ['cave_spider'], root: 1.45, legs: null, lift: 0,
  parts: { head: { s: [1.05, 1.05, 1.05] }, body1: { p: [0, -1.4, 1.6], r: [-20, 0, 0], s: [1.1, 1, 1.05] } },
  build(m, at) {
    const G = a => a.map((c, i) => Mat.lit(c, .5 + i * .06)), v1 = G(['#5a8a18', '#79aa1c', '#98c824', '#b2de34', '#c6ea4c']), v2 = G(['#7a9c1e', '#a2c62a', '#c4e444', '#d8f068']), v3 = G(['#48781a', '#5f9420', '#7cb02a', '#94c436']), hi = Mat.lit('#f8ffd0', .9), dr = Mat.glow('#c4ff52'), sk = Mat.soft('#16343a'), s2 = Mat.soft('#22505a'), fg = Mat.horn('#d9d2b0');
    /* 毒の袋：一番大きな袋に、大小の袋がぶどうのように付く */
    at('body1'); [[0, 5.6, -2.6, 6.4, v1], [-4.8, 3.6, 2.6, 3.7, v2], [4.6, 3, 2, 3.1, v3], [4.4, 5, -7.2, 3.8, v2], [-4.4, 3.6, -7.6, 3.2, v3], [.2, 3.4, 5, 2.7, v3], [-6.4, .2, -2.6, 2.6, v2], [6.6, -.4, -2.4, 2.8, v1], [.4, 1.2, -9.4, 3.3, v1], [-2.6, 9.6, -5.2, 2.6, v3], [3, 10.2, -1.2, 2.1, v2], [-3.4, -2, -8, 2, v2], [3.8, -2.4, -7.4, 1.7, v3], [-1.6, 6.6, 3.2, 1.7, v2]].forEach(([x, y, z, r, mt], i) => blob(m, 'ps' + i, 'body1', [x, y, z], r, mt, hi, i * 1.1, [i * 13 % 40 - 20, i * 37 % 60 - 30, i * 23 % 40 - 20]));
    /* 黒い皮が、体から指のように袋をつかむ。袋の丸みに沿って曲がる */
    for (let i = 0; i < 8; i++) { const a = i * 45 + 22, S = Math.sin(a * D2R), C = Math.cos(a * D2R), n = 'wr' + i, k = 1 - (i % 3) * .12; m.bone(n, 'body1', S * 5.4, 1.4, -2.6 + C * 5.6, 0, a); chain(m, 'wq' + i, n, [0, 0, 0], [34, 0, 0], [[3.2 * k, 2], [3 * k, 1.6, -26], [2.8 * k, 1.2, -28], [2.6 * k, .8, -26], [1.8 * k, .4, -22]], [sk, sk, s2, s2, s2]); }
    /* 腹の先：毒針としたたるしずく */
    chain(m, 'nd', 'body1', [0, -1.6, -8], [-120, 0, 0], [[2.6, 2], [2.4, 1.2, -16], [2, .6, -16]], [s2, fg, fg]);
    /* 頭：毒のたまったほおと、長い牙 */
    at('head'); both(s => { blob(m, 'ck' + s, 'head', [s * 3.4, -1.6, 6.2], 1.7, v2, hi, s); chain(m, 'fa' + s, 'head', [s * 1.9, -2.4, 7.4], [128, 0, s * -10], [[2, 1.5], [2.1, 1, 26], [1.9, .5, 22]], [s2, fg, fg]); m.bone('dp' + s, 'head', s * 2.4, -7.4, 8); m.by['dp' + s].an = [sway('y', .5, 2.4, s), sway('sy', .18, 2.4, s)]; m.box('dp' + s, -.4, -.5, -.4, .8, 1, .8, dr); m.box('dp' + s, -.2, .4, -.2, .4, .7, .4, dr); }); [[-1.4, 4, 2, 1.6], [1.6, 4, .6, 1.9], [.2, 4, 4.4, 1.1]].forEach(([x, y, z, r], i) => blob(m, 'hp' + i, 'head', [x, y, z], r, [v3, v1, v2][i], hi, i));
    at('body0'); blob(m, 'b0', 'body0', [0, 3, -.4], 2.3, v3, hi, 2);
    /* 脚：節がふくらみ、先へ行くほど小さい */
    ['front', 'middle_front', 'middle_hind', 'hind'].forEach((k, q) => both(s => { const l = side(s) + '_' + k + '_leg', n = 'lj' + q + s; at(l); blob(m, n + 'a', l, [s * (5 + q % 2), .6, 0], 1.5, q % 2 ? v2 : v1, null, q + s); chain(m, n + 'b', l, [s * 1.5, 1, 0], [0, 0, s * -88], [[3, .7], [3, .5]], [v1[2], v1[3]]); chain(m, n + 'c', l, [s * (6.8 + q % 2), 1, 0], [0, 0, s * -14], [[1.8, .8], [1.4, .4]], [s2, sk]); chain(m, n + 't', l, [s * 13.6, 0, 0], [0, 0, s * -112], [[2, 1.3], [1.8, .8, 0, s * -10], [1.3, .4]], [sk, s2, s2]); }));
  } });

/* ===== キツネ：一本の大きな尾が七本に分かれ、扇のように広がる ===== */
def({ id: 'fox', entities: ['fox'], models: ['fox'], root: 1.35, legs: ['left_front_leg', 6.5],
  parts: { head: { p: [-.15, -.8, -.6], s: [1.15, 1.15, 1.15] }, body: { s: [1.12, 1, 1.12] }, tail: { s: [.05, .05, .05] } },
  build(m, at, shed, only, tint) {
    const o1 = Mat.soft('#f4f4f4'), o2 = Mat.soft('#d6d6d6'), o3 = Mat.soft('#b2b2b2'), wh = Mat.soft('#fbf6ee'), w2 = Mat.soft('#e6ddd2'), bk = Mat.soft('#2c2326'); [o1, o2, o3].forEach(x => tint.add(x));
    /* bk0: 胴の向き(寝ている箱)を、上=+Y・前=+Z に直した骨 */
    at('body'); m.bone('up', 'body', 0, 0, 0, -90);
    const W = [1.5, 2.3, 3.1, 3.7, 3.9, 3.5, 2.6, 1.4], L = [2.6, 3, 3.2, 3.3, 3.2, 3, 2.6, 2.2], B = [0, 14, 14, 10, 0, -14, -22, -22];
    for (let q = 0; q < 7; q++) { const o = q - 3, k = 1.36 - Math.abs(o) * .07; let p = 'up'; for (let i = 0; i < 8; i++) { const n = 'tl' + q + 'v' + i, w = W[i] * k, l = L[i] * k; m.bone(n, p, i ? 0 : o * .55, i ? L[i - 1] * k - .5 : 1 - Math.abs(o) * .3, i ? 0 : -14.2, i ? B[i] : -62 - Math.abs(o) * 5 - (q % 2) * 10, 0, i ? (i < 5 ? o * -2.4 : o * 3) : o * -27); m.by[n].an = [sway('rx', 1.6 + i * .5, 1.5, q * .9 - i * .55), sway('rz', 1.6 + i * .6, 1.2, q * 1.3 - i * .55)]; const mt = i > 5 ? wh : i === 5 ? w2 : i % 2 ? o2 : o1; m.box(n, -w / 2, 0, -w * .4, w, l, w * .8, mt); m.bone(n + 'x', n, 0, 0, 0, 0, 45); m.box(n + 'x', -w * .42, .1, -w * .42, w * .84, l * .92, w * .84, mt);
      if (i > 0 && i < 6) [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([x, z], j) => { if ((i + j + q) % 2) return; chain(m, n + 'h' + j, n, [x * w * .34, l * .35, z * w * .28], [z * 34, 0, -x * 34], [[1.7, w * .5], [1.3, w * .26, z * -12, x * 12]], [i > 4 ? wh : i === 4 ? w2 : o1]); }); p = n; } }
    /* 背から尾へ続く毛並み */
    for (let i = 0; i < 6; i++) chain(m, 'bk' + i, 'up', [(i % 2 ? .5 : -.5), 2.2, -5 - i * 1.7], [-66, 0, i % 2 ? -9 : 9], [[2, 1.9], [1.8, 1.2, -8], [1.2, .5, -8]], [o1, o1, o2], j => [sway('rx', 2, 1.6, i + j * -.6)]);
    /* 胸の白い毛 */
    for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = 90 + (i - 3) * 27 + 90, S = Math.sin(a * D2R), C = Math.cos(a * D2R); chain(m, 'ch' + r + i, 'up', [S * 2.6, -.4 + C * 2.6, -3.6 - r * 1.6], [C * 40 + 64, 0, -S * 62], [[2.2, 1.9], [1.8, 1.3, 14], [1.2, .6, 14]], [r ? o1 : wh, r ? o1 : wh, r ? o2 : w2], j => [sway('rx', 2, 1.5, i + r + j * -.6)]); }
    /* 頭：大きな耳とほおの毛 */
    at('head'); both(s => { const c = 1 + s * 2.7; m.bone('er' + s, 'head', c, 1.7, 3, -8, s * -12, s * -14); m.by['er' + s].an = [sway('rz', 3, 1.9, s)]; [[2.7, 1.5, o1], [2.3, 1.4, o1], [1.7, 1.3, bk], [1, 1.1, bk], [.5, .7, bk]].reduce((y, [w, h, mt]) => { m.box('er' + s, -w / 2, y, -.5, w, h + .05, 1, mt); if (w > 1.5) m.box('er' + s, -w * .27, y, .44, w * .54, h, .12, w2); return y + h; }, 0); for (let i = 0; i < 3; i++) chain(m, 'ck' + s + i, 'head', [1 + s * 3.8, -1 - i * 1, 1.4], [-34, 0, s * (-84 - i * 17)], [[1.8 - i * .2, 1.4], [1.5, .9, -12, s * 8], [.9, .4]], [i ? wh : o1, i ? wh : o1, w2]); });
  } });

/* ===== ヤギ：頭より大きな巻き角。長い毛が胴から垂れる ===== */
def({ id: 'goat', entities: ['goat'], models: ['goat'], root: 1.2, legs: ['left_front_leg', 10],
  parts: { left_horn: { s: [.05, .05, .05] }, right_horn: { s: [.05, .05, .05] }, left_front_leg: { s: [1.15, 1, 1.15] }, right_front_leg: { s: [1.15, 1, 1.15] } },
  build(m, at) {
    const h1 = Mat.soft('#8d7a62'), h2 = Mat.soft('#6d5c49'), h3 = Mat.soft('#a8977c'), h4 = Mat.soft('#cbbd9e'), f1 = Mat.soft('#f1ede4'), f2 = Mat.soft('#dbd4c6'), f3 = Mat.soft('#bfb5a3');
    /* 角：ひたいから後ろへ回り、耳の下をくぐって前へ出る一巻き半 */
    at('head'); both(s => { m.bone('hm' + s, 'head', -.5 + s * 1.9, 8.8, 8.6, 0, s * -30, s * -16); let p = 'hm' + s; for (let i = 0; i < 17; i++) { const t = i / 16, w = 4.7 * Math.pow(1 - t, .7) + .5, l = 3.7 - t * 2, n = 'hn' + s + 'v' + i; m.bone(n, p, 0, i ? 3.7 - (i - 1) / 16 * 2 - .5 : 0, 0, i ? -25 - t * 10 : 8, 0, i ? s * -(3.2 + t * 2.4) : 0); m.box(n, -w * .46, 0, -w * .46, w * .92, l, w * .92, t > .78 ? h4 : i % 2 ? h1 : h3); m.box(n, -w * .53, .2 + (i % 3) * .12, -w * .53, w * 1.06, l * .3, w * 1.06, t > .7 ? h3 : h2); p = n; } });
    /* ひげと額の毛 */
    for (let i = 0; i < 5; i++) chain(m, 'bd' + i, 'head', [-.5 + (i - 2) * .55, -1.6, 9.6 + (i % 2) * .8], [176 - (i % 2) * 8, 0, (i - 2) * 5], [[2.6 + (2 - Math.abs(i - 2)) * .8, 1.3], [2.2, .9, 7], [1.6, .45, 8]], [f1, f2, f3], j => [sway('rx', 4 + j, 1.5, i + j * -.7)]);
    for (let i = 0; i < 5; i++) chain(m, 'tp' + i, 'head', [-.5 + (i - 2) * .7, 9.6, 8 + (i % 2)], [i % 2 ? 40 : -30, 0, (i - 2) * -14], [[1.8, 1.3], [1.4, .7, 24]], [f1, f2]);
    /* 胴：足首まで垂れる長い毛。上の段ほど短く、重なる */
    at('root'); [[-8, 4.4, 5.6, 8], [-11.4, 5, 5.5, 9], [-14.6, 5.6, 5.3, 8]].forEach(([y, L, x, cnt], r) => both(s => { for (let i = 0; i < cnt; i++) { const z = 7.4 - i * (15.6 / (cnt - 1)), k = L * (.78 + ((i * 5 + r * 3) % 6) * .09), xx = z < -2 ? x - 1 : x; chain(m, 'fl' + r + s + 'v' + i, 'root', [.5 + s * (xx - (i % 2) * .35), y + ((i * 7 + r * 5) % 5 - 2) * .55, z], [180 + ((i * 3 + r) % 5 - 2) * 5, 0, s * (11 + (i % 3) * 3)], [[k * .46, 2.7 - (i % 3) * .3], [k * .4, 2 - (i % 2) * .3, 4, s * -7], [k * .34, 1, 4, s * -5]], [(i + r) % 3 ? f1 : f2, f1, f3], j => [sway('rz', 1.5 + j, 1.5, i * .8 + j * -.7), sway('rx', 1.5 + j, 1.2, i * .6 + r)]); } }));
    for (let i = 0; i < 9; i++) chain(m, 'bk' + i, 'root', [.5 + (i % 3 - 1) * 1.4, -6 - (i > 5 ? .8 : 0), 7 - i * 1.9], [-104, 0, (i % 3 - 1) * -26], [[2.2, 2.2], [2, 1.5, -10], [1.4, .7, -10]], [f1, f2, f3], j => [sway('rx', 1.6, 1.4, i + j * -.6)]);
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 26; chain(m, 'cs' + i, 'root', [.5 + Math.sin(a * D2R) * 4.6, -13.4 + Math.cos(a * D2R) * -1.4, 8], [158, 0, Math.sin(a * D2R) * 18], [[2.8, 2.2], [2.6, 1.6, 8], [2 + (i % 2) * .7, .8, 8]], [f1, f1, f3], j => [sway('rx', 2 + j, 1.4, i + j * -.7)]); }
    chain(m, 'ta', 'root', [.5, -8, -9], [-50, 0, 0], [[2, 1.8], [1.8, 1.4, -26], [1.4, .7, -26]], [f1, f2, f3], j => [sway('rz', 7, 2.2, j * -.6)]);
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); for (let i = 0; i < 6; i++) { const a = i * 60, S = Math.sin(a * D2R), C = Math.cos(a * D2R); chain(m, 'hf' + q + i, l, [1.5 + S * 1.4, -6.6, -1.5 + C * 1.4], [180 - C * 22, 0, S * 22], [[1.7, 1.5], [1.6 + (i % 2) * .4, .9]], [f1, f3]); } });
  } });

/* ===== ウサギ：耳がマントのように長く伸び、体を包む ===== */
def({ id: 'rabbit', entities: ['rabbit'], models: ['rabbit'], root: 1.6, legs: null, lift: 0,
  parts: { left_ear: { s: [.05, .05, .05] }, right_ear: { s: [.05, .05, .05] }, head: { s: [1.12, 1.12, 1.12] }, tail: { s: [.4, .4, .4] } },
  build(m, at, shed, only, tint) {
    const c1 = Mat.soft('#f2f2f2'), c2 = Mat.soft('#d8d8d8'), c3 = Mat.soft('#b4b4b4'), pk = Mat.soft('#e8a6ac'), p2 = Mat.soft('#d58a94'), wh = Mat.soft('#fbf8f2'); [c1, c2, c3].forEach(x => tint.add(x));
    /* 耳：立ち上がってから外へ折れ、体の横を地面近くまでおおい、先が反る */
    at('head'); both(s => { m.bone('em' + s, 'head', s * 1.3, 2.7, -.7, 0, s * 128); const E = [[2.4, 1.9, -4], [2.3, 2.5, 8], [1.8, 3.3, 52], [1.9, 4.4, 58], [2.7, 5, 54], [2.9, 5.3, 14], [2.9, 5.2, 0], [2.7, 4.8, -4], [2.3, 4, -14], [1.8, 3, -24], [1.1, 1.5, -28]]; let p = 'em' + s; E.forEach(([L, w, r], i) => { const n = 'ea' + s + 'v' + i; m.bone(n, p, 0, i ? E[i - 1][0] - .2 : 0, 0, r, 0, i > 2 && i < 7 ? s * 2.5 : 0); m.by[n].an = [sway('rx', .8 + i * .28, 1.5, i * -.45 + s * .6), sway('rz', .5 + i * .2, 1.1, i * -.45)]; both(q => { const h = n + 'w' + q; m.bone(h, n, 0, 0, 0, 0, q * -24); m.box(h, X(q, -.1, w * .5 + .1), 0, -.45, w * .5 + .1, L + .1, .9, i > 8 ? c3 : i > 7 ? c2 : c1); m.box(h, X(q, 0, w * .38), 0, .42, w * .38, L + .1, .16, i > 7 ? p2 : pk); });
      if (i > 3 && i < 10) both(q => chain(m, n + 'f' + q, n, [q * w * .34, .2, .5], [0, 0, q * -17], [[2.3, .8], [1.2, .5, 0, q * 9]], [i > 7 ? c3 : c1])); p = n; }); });
    /* 胸のふわふわ：あごの下から垂れる */
    for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) chain(m, 'nk' + r + i, 'head', [(i - 2) * .85, -1.7 + r * .1, 1.5 + r * .9 - Math.abs(i - 2) * .3], [156 - r * 14, 0, (i - 2) * -12], [[1.6, 1.4], [1.4 + (i % 2) * .4, 1, 12], [.9, .5, 12]], [c1, r ? c1 : c2], j => [sway('rx', 2.5, 1.6, i + r + j * -.6)]);
    /* 尾：大きな綿玉 */
    at('body'); m.bone('pf', 'body', 0, 3, -2.4); m.by.pf.an = [sway('rz', 4, 2.2)]; blob(m, 'pq', 'pf', [0, 0, 0], 2.3, wh, null, 0); for (let i = 0; i < 16; i++) { const y = 1 - (i + .5) / 8, a = i * 137.5, k = Math.sqrt(1 - y * y), n = 'pt' + i; m.bone(n + 'o', 'pf', 0, 0, 0, 0, a); chain(m, n, n + 'o', [0, y * 1.7, k * 1.7], [Math.acos(y) / D2R, 0, 0], [[1.1, 1.2], [.7, .6]], [wh]); }
    /* 額の毛 */
    at('head'); for (let i = 0; i < 4; i++) chain(m, 'tf' + i, 'head', [(i - 1.5) * .6, 2.8, 2.2 - (i % 2) * .8], [i % 2 ? 26 : 50, 0, (i - 1.5) * -16], [[1.2, .9], [1, .5, 22]], [c1, c2]);
  } });

/* ===== カメ：甲羅が小さな島になる。砂浜、草地、岩山と滝、ヤシの木 ===== */
def({ id: 'turtle', entities: ['turtle'], models: ['turtle'], root: 1.35, legs: null, lift: 0,
  parts: { head: { p: [0, -1, -1], s: [1.3, 1.3, 1.3] }, left_front_leg: { p: [1, 0, 0], s: [1.2, 1.2, 1.4] }, right_front_leg: { p: [-1, 0, 0], s: [1.2, 1.2, 1.4] }, left_hind_leg: { s: [1.3, 1.2, 1.1] }, right_hind_leg: { s: [1.3, 1.2, 1.1] } },
  build(m, at) {
    const sa = Mat.soft('#e6d49c'), s2 = Mat.soft('#cdb67c'), g1 = Mat.soft('#74b844'), g2 = Mat.soft('#5a9c38'), g3 = Mat.soft('#96d05a'), rk = Mat.rock('#8a8d90'), r2 = Mat.rock('#6c7074'), wa = Mat.soft('#4fb4e6'), w2 = Mat.soft('#a4e2f8'), wh = Mat.soft('#f2fbff'), tr = Mat.wood('#8f6a42'), t2 = Mat.wood('#6e4e32'), l1 = Mat.soft('#3f8c3a'), l2 = Mat.soft('#62b048'), nu = Mat.soft('#6a4226'), sh = Mat.shell('#4e8a4a', '#2c5a38'), s3 = Mat.shell('#6aa858', '#3a6e42'), pk = Mat.soft('#d8508c'), p2 = Mat.soft('#f79ac4'), yl = Mat.soft('#d9b02c'), y2 = Mat.soft('#f8e27a'), fw = Mat.soft('#f4e04a'), fr = Mat.soft('#e85a5a');
    at('body'); m.bone('up', 'body', 0, 0, 0, -90); m.bone('is', 'up', 0, -4.4, -13);
    /* 段：角を落とした平たい台。x,z=中心、a,b=半分の幅 */
    const land = (y, h, x, z, a, b, mt) => { m.box('is', x - a, y, z - b * .62, a * 2, h, b * 1.24, mt); m.box('is', x - a * .62, y + .01, z - b, a * 1.24, h, b * 2, mt); m.box('is', x - a * .84, y + .005, z - b * .84, a * 1.68, h, b * 1.68, mt); };
    /* 甲羅のふち：うろこ状の板が島を支える */
    for (let i = 0; i < 18; i++) { const a = i * 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R), n = 'sc' + i; m.bone(n, 'is', S * 9.4, -.6, C * 10.4, 0, a); chain(m, 'sd' + i, n, [0, 0, -1], [104, 0, 0], [[3, 4], [1.8 + (i % 3) * .4, 2.8, 18], [1, 1.4, 14]], [sh, s3, s3]); }
    land(-.4, 1.5, 0, 0, 10.4, 11.4, s2); land(1, .7, .2, -.2, 9.6, 10.6, sa); land(1.6, 1.3, -.6, -.8, 8, 8.8, g2); land(2.8, .6, -.8, -1, 7.4, 8, g1); land(3.3, 1.3, -1.8, -2.4, 5.2, 5.4, g2); land(4.5, .6, -1.9, -2.6, 4.7, 4.8, g3);
    /* 岩山：かたむいた岩を積む。滝が池へ落ち、浜へ流れ出る */
    [[-2.4, 5, -4, 6, 4.6, 5, 8], [-1, 8.6, -4.6, 4.6, 4, 3.8, -10], [-1.9, 11.8, -4.4, 3.2, 2.6, 2.8, 5], [-5, 5, -2.8, 3.6, 3.4, 3.4, -12], [1.6, 5, -5.4, 3.4, 3.2, 3.2, 14], [-1.7, 13.8, -4.5, 1.8, 1.6, 1.7, -6]].forEach(([x, y, z, w, h, d, c], i) => { const n = 'rk' + i; m.bone(n, 'is', x, y, z, i * 5 - 10, i * 24 - 30, c); m.box(n, -w / 2, -.8, -d / 2, w, h + .8, d, i % 2 ? r2 : rk); m.box(n, -w * .36, h - .1, -d * .36, w * .72, .5, d * .72, i % 3 ? g1 : g3); });
    m.box('is', -2.6, 5, -1.9, 1.6, 6.4, .7, wa); m.box('is', -2.2, 5, -1.3, .7, 6, .3, w2); m.box('is', -2.5, 11.2, -3.4, 1.4, .5, 2, wa); m.box('is', -3.3, 4.9, -1.4, 3, .4, 2.8, wa); m.box('is', -3, 4.95, -1.3, 2.4, .7, .7, wh); m.box('is', -2.4, 3.2, 1.2, 1.3, 2, .8, wa); m.box('is', -2.4, 3.25, 1.5, 1.3, .3, 5.6, wa); m.box('is', -2.3, 1.5, 6.8, 1.2, 2, .8, wa); m.box('is', -2.6, 1.55, 7.2, 1.8, .3, 3, wa); m.box('is', -2.6, 1.6, 7.3, 1.8, .5, .6, wh);
    /* ヤシの木 */
    const palm = (n, x, y, z, ry, H, lean) => { m.bone(n, 'is', x, y, z, 0, ry); const e = chain(m, n + 't', n, [0, 0, 0], [lean, 0, 0], [[H * .3, 1.3], [H * .28, 1.1, -7], [H * .26, .95, -8], [H * .24, .85, -8]], [t2, tr, tr, tr], j => [sway('rx', .8, 1.2, x + j * -.5)]); m.bone(n + 'c', e, 0, H * .22, 0); for (let i = 0; i < 7; i++) { m.bone(n + 'l' + i, n + 'c', 0, 0, 0, 0, i * 51 + 10); strip(m, n + 'f' + i, n + 'l' + i, [0, 0, 0], [58 + (i % 3) * 9, 0, 0], [[2.2, 1.1], [2.2, 1.7, 24], [2, 1.3, 26], [1.4 + (i % 2) * .5, .7, 20]], .3, [l1, l2, i % 2 ? l1 : l2, l2], j => [sway('rx', 2 + j, 1.7, i + j * -.6)]); } for (let i = 0; i < 3; i++) m.box(n + 'c', Math.sin(i * 2.1) * .7 - .45, -1, Math.cos(i * 2.1) * .7 - .45, .9, .9, .9, nu); };
    palm('pa', 4.8, 3, 2.6, 40, 11, 20); palm('pb', 5.6, 2.8, -4.4, 110, 8, 24); palm('pc', -6, 2.6, 5, -60, 6.5, 20);
    /* 茂み・花・サンゴ */
    [[2.4, 3.2, 5, 1.5], [-5.6, 3.2, 1.2, 1.3], [3.4, 3.2, -7, 1.7], [-6, 3, -5.4, 1.5], [1.4, 4.9, .8, 1.1]].forEach(([x, y, z, r], i) => { blob(m, 'bs' + i, 'is', [x, y + r * .5, z], r, i % 2 ? l1 : l2, null, i, [0, i * 30, 0]); [[.5, .8, .5], [-.6, .6, .7], [.2, .95, -.4]].forEach(([a, b, c], j) => m.box('bs' + i, a * r - .22, b * r - .1, c * r - .22, .45, .45, .45, (i + j) % 2 ? fw : fr)); });
    coral(m, 'cr0', 'is', [-8.4, 1.4, 1.4], [10, 0, 24], 1.8, .8, pk, p2); coral(m, 'cr1', 'is', [8.4, 1.4, -.6], [-8, 0, -26], 1.7, .75, yl, y2); coral(m, 'cr2', 'is', [1.6, 1.4, -10], [-28, 0, -8], 1.7, .75, pk, p2);
    /* ふちから垂れるつる */
    for (let i = 0; i < 15; i++) { const a = i * 24 + (i % 3) * 6 + 14, S = Math.sin(a * D2R), C = Math.cos(a * D2R), n = 'vn' + i; if (C > .86) continue; m.bone(n, 'is', S * 10.6, .8, C * 11.4, 0, a); strip(m, 'vm' + i, n, [((i % 2) - .5) * 1.4, 0, .2], [150, 0, 0], Array.from({ length: 2 + (i * 5 % 3) }, (_, j) => [1.7, 1.5 - j * .3, 8]), .4, [l1, l2, g3], j => [sway('rx', 3 + j, 1.5, i + j * -.7)]); }
    /* 頭：こけと小さな花 */
    at('head'); m.box('head', -2.4, .9, -2.6, 4.6, .6, 4.4, g2); m.box('head', -1.6, 1.4, -2, 3, .5, 2.8, g1); m.box('head', .4, 1.8, -.6, .5, .9, .5, l1); m.box('head', .1, 2.6, -.9, 1.1, .5, 1.1, fr); m.box('head', .4, 3, -.6, .5, .3, .5, fw); both(s => { for (let i = 0; i < 2; i++) strip(m, 'hv' + s + i, 'head', [s * 2.3, 1, -1.6 + i * 1.8], [160, s * 90, 0], [[1.5, 1.1], [1.2, .8, 8]].slice(0, 2 - i), .3, [l1, l2], j => [sway('rx', 4, 1.6, i + j)]); });
  } });

/* 厚みのある板をつないだ波・羽根。[長さ, 幅x, 奥行z, 曲げx, 曲げz] */
function plate(m, n, p, pos, rot, segs, mats, an) { let b0 = p; segs.forEach(([L, w, d, rx = 0, rz = 0], i) => { const b = n + '_' + i; m.bone(b, b0, ...(i ? [0, segs[i - 1][0] - .3, 0] : pos), ...(i ? [rx, 0, rz] : rot)); if (an) m.by[b].an = an(i); m.box(b, -w / 2, 0, -d / 2, w, L, d, mats[Math.min(i, mats.length - 1)]); b0 = b; }); return b0; }

/* ===== イカ：足が何倍にも伸びてうねる、深海の大イカ ===== */
def({ id: 'squid', entities: ['squid'], models: ['squid'], root: 1.15, legs: null, lift: 16,
  parts: Object.fromEntries([['body', { s: [1.05, 1.12, 1.05] }], ...Array.from({ length: 8 }, (_, i) => ['tentacle' + i, { s: [1.35, .6, 1.35] }])]),
  build(m, at) {
    const a1 = Mat.soft('#4d6a82'), a2 = Mat.soft('#3c566e'), a3 = Mat.soft('#6b8aa0'), a4 = Mat.soft('#8fb0c0'), sk = Mat.soft('#e0c4c8'), gl = Mat.lit('#74f0ff', .9), ed = Mat.plain('#16202c'), ey = Mat.glow('#ffd84a'), pu = Mat.plain('#0a0c12');
    /* 足：うねりながら伸び、内側に吸盤が並ぶ。二本はさらに長く、先がへらになる */
    for (let i = 0; i < 8; i++) { const t = 'tentacle' + i, long = i === 1 || i === 5, cnt = long ? 11 : 8 + (i % 2); at(t); let p = t; for (let j = 0; j < cnt; j++) { const u = j / (cnt - 1), n = 'tn' + i + 'v' + j, L = long ? 7.6 : 6.4 - (i % 3) * .5, w = long ? (j > cnt - 4 ? [2.2, 2.6, 1.3][j - cnt + 3] : 1.35) : 2.5 * (1 - u) + .55, bend = [16, 13, 6, -9, -18, -15, 6, 20, 24, 18, 14][j] * (long ? .7 : 1) + (i % 3 - 1) * 3; m.bone(n, p, 0, j ? L - .4 : -12, 0, j ? bend : 184, 0, j ? ((i * 3 + j) % 5 - 2) * 4 : 0); m.by[n].an = [sway('rx', 3 + j * .7, 1.5, i * .8 - j * .6), sway('rz', 3 + j * .6, 1.1, i * 1.3 - j * .6)]; m.box(n, -w / 2, 0, -w / 2, w, L, w, [a2, a1, a1, a3, a3, a3, a4, a4, a4, a4, a4][j]); for (let k = 0; k < 2; k++) { const q = w * .34; m.box(n, (k ? .06 : -.06) * w - q / 2 + (k ? .2 : -.2) * w, L * (.18 + k * .44), -w / 2 - .22, q, q, .3, sk); } if (j % 2 && !long) m.box(n, -.22, L * .4, w / 2 - .06, .44, .44, .16, gl); p = n; } }
    /* 胴：先のとがった外套と、大きなひれ */
    at('body'); [[11.4, 1.6, 8], [9.6, 1.8, 9.5], [7.4, 2, 11.2], [5, 2.2, 13.1], [2.8, 2.2, 15.2], [1.2, 1.6, 17.3]].forEach(([w, h, y], i) => { m.box('body', -w / 2, y, -w * .4, w, h, w * .8, i % 2 ? a1 : a2); m.box('body', -w * .4, y, -w / 2, w * .8, h, w, i % 2 ? a1 : a2); });
    both(s => { for (let r = 0; r < 7; r++) { const n = 'fi' + s + r, L = [4.4, 7.4, 9.6, 10.4, 9, 6.6, 3.8][r]; plate(m, n, 'body', [s * (4.6 - Math.max(0, r - 1) * .72), 5.6 + r * 1.75, -.4], [0, 0, s * (-94 + r * 2)], [[L * .44, 2.1, 1.1], [L * .36, 2.05, .8, 0, s * 4], [L * .28, 1.8, .5, 0, s * 4]], [a2, a3, a4], j => [sway('rx', 4 + j * 5, 1.8, r * .45 - j * .7)]); } });
    /* 胴を走る青い光の点 */
    [[-3.6, 5.4, 1], [-1.2, 6.8, .7], [1.6, 5.8, 1.1], [3.8, 4, .8], [-4.4, 2.2, .7], [.2, 3.4, .6], [2.4, 1.2, .7], [-2.6, -.6, .9], [4.2, -2, .6], [-4.4, -4.6, .6]].forEach(([x, y, k], i) => { for (const z of [5.98, -6.2]) m.box('body', (z > 0 ? x : -x) - k / 2, y - k / 2, z, k, k, .22, gl); });
    /* 目：顔の左右に大きく */
    both(s => { m.box('body', X(s, 5.6, 1), -5.6, -2.2, 1, 5, 5, ed); m.box('body', X(s, 6.1, .8), -4.9, -1.5, .8, 3.6, 3.6, ey); m.box('body', X(s, 6.5, .6), -4.4, .1, .6, 2.6, 1, pu); m.box('body', X(s, 5.4, 1.2), -.8, -2.6, 1.2, 1.2, 5.6, a2); });
  } });

/* ===== イルカ：ひれが波そのものになり、泡が散る ===== */
def({ id: 'dolphin', entities: ['dolphin'], models: ['dolphin'], root: 1.3, legs: null, lift: 5,
  parts: { body: { s: [1.04, 1.04, 1.04] }, back_fin: { s: [.05, .05, .05] }, left_fin: { s: [.05, .05, .05] }, right_fin: { s: [.05, .05, .05] } },
  build(m, at) {
    const w0 = Mat.soft('#1c5fae'), w1 = Mat.soft('#2b82d2'), w2 = Mat.soft('#4aa8ea'), w3 = Mat.soft('#86d2f6'), fo = Mat.lit('#f4fdff', .35), W = [w0, w1, w2, w3, fo];
    /* 泡：波のふちに不ぞろいに付く */
    const foam = (b, x, y, z, k, ph) => { for (let i = 0; i < 3; i++) { const q = k * (1 - i * .24); m.box(b, x - q / 2 + ((i * 7 + ph) % 3 - 1) * k * .5, y + i * k * .34, z - q / 2 + ((i * 5 + ph) % 3 - 1) * k * .55, q, q, q, fo); } };
    at('body');
    /* 背びれ：前から後ろへ巻く大波。後ろに小さな波が続く */
    [[-3.4, 1, 9], [-8.6, .66, 6], [.4, .5, 5], [-12, .42, 4]].forEach(([z, k, d], q) => { const S = [[4.6 * k, 3 * Math.sqrt(k), d], [4.2 * k, 2.5 * Math.sqrt(k), d * .9, -14], [3.8 * k, 2 * Math.sqrt(k), d * .74, -22], [3 * k, 1.5 * Math.sqrt(k), d * .54, -30], [2 * k, 1 * Math.sqrt(k), d * .32, -34]]; plate(m, 'db' + q, 'body', [0, 6.4, z], [-14, 0, 0], S, W, j => [sway('rx', 2 + j * 1.5, 2.2, q - j * .7), sway('rz', 1.5 + j, 1.7, q - j * .7)]); for (let j = 1; j < 5; j++) foam('db' + q + '_' + j, 0, S[j][0] * .3, S[j][2] * .5, 1.15 * Math.sqrt(k), j + q); });
    m.box('body', -4.1, 6.3, -12.8, 8.2, .9, 12.9, w1); m.box('body', -2.6, 7, -12, 5.2, .4, 11.6, w2);
    /* 胸びれ：左右へ広がって先が巻き上がる波 */
    both(s => { [[-2.4, 1, 7, 0], [-6.6, .7, 5, .8]].forEach(([z, k, d, ph], q) => { const n = 'pf' + s + q, S = [[4.6 * k, 1.9, d], [4.6 * k, 1.8, d * 1.02, -5, s * 6], [4.4 * k, 1.6, d * .9, -7, s * 14], [3.8 * k, 1.3, d * .68, -9, s * 24], [2.8 * k, 1, d * .42, -10, s * 32]]; plate(m, n, 'body', [s * 3.4, 2.2 - q * .6, z], [0, s * 12, s * (-104 + q * 10)], S, W, j => [sway('rz', 2.5 + j * 1.6, 2, ph - j * .7), sway('rx', 1.5 + j, 1.6, ph - j * .6)]); for (let j = 1; j < 5; j++) foam(n + '_' + j, 0, S[j][0] * .35, S[j][2] * .5, 1.05 * k, j + q); });
      /* わき腹を流れる水の筋 */
      for (let q = 0; q < 3; q++) for (let i = 0; i < 6; i++) { const n = 'st' + s + q + i, u = i * 1.05 + q * 1.9, h = [1.7, 1.2, .7][q]; m.bone(n, 'body', s * (4.02 + q * .05), 5.7 - q * 1.5 + Math.sin(u) * .55, .4 - i * 2.2, Math.cos(u) * 15); m.box(n, -.2, -h / 2, -2.4, .4, h, 2.6, [w1, w2, w3][q]); } });
    /* 尾びれ：しぶきを上げて割れる波 */
    at('tail_fin'); both(s => { const S = [[3.6, 4.4, 1.6], [3.8, 5.6, 1.5, 8], [3.6, 5.4, 1.3, 16, s * -6], [3.2, 4, 1.1, 24, s * -8], [2.4, 2.2, .9, 30, s * -8]]; plate(m, 'tf' + s, 'tail_fin', [s * .8, 0, -.6], [-94, s * -40, 0], S, W, j => [sway('rx', 3 + j * 2, 2.4, j * -.7)]); for (let j = 1; j < 5; j++) { foam('tf' + s + '_' + j, s * S[j][1] * .46, S[j][0] * .4, .3, 1.1, j); foam('tf' + s + '_' + j, -s * S[j][1] * .4, S[j][0] * .6, .3, .8, j + 1); } });
    at('tail'); for (let i = 0; i < 3; i++) plate(m, 'tr' + i, 'tail', [0, 2.2, -2.4 - i * 3], [-34, 0, 0], [[1.9 - i * .3, 1.6, 3], [1.6 - i * .3, 1.1, 2, -24], [1, .7, 1.1, -26]], [w1, w3, fo], j => [sway('rx', 3 + j, 2.2, i - j * .6)]);
    /* 頭：ひたいへ寄せる波と、散るしぶき */
    at('head'); for (let i = 0; i < 3; i++) plate(m, 'hw' + i, 'head', [(i - 1) * 2, 2.8, -.6], [-52, 0, (i - 1) * -16], [[2.4, 2.2, 1.4], [2.2, 1.7, 1.1, -14], [1.5, 1, .8, -18]], [w1, w2, fo], j => [sway('rx', 3 + j, 2, i - j * .6)]);
    at('body'); for (let i = 0; i < 16; i++) { const n = 'dr' + i, a = i * 137.5, R = 7 + (i * 5 % 7), k = .35 + (i % 4) * .16; m.bone(n, 'body', Math.sin(a * D2R) * R, 5 + (i * 7 % 11), -5 + Math.cos(a * D2R) * R, i * 30, i * 50); m.by[n].an = [sway('y', 1.4, 2.2, i * 1.7)]; m.box(n, -k / 2, -k / 2, -k / 2, k, k, k, i % 3 ? w3 : fo); }
  } });

/* ===== オウム：虹色の長い尾羽が、噴水のように広がって垂れる ===== */
def({ id: 'parrot', entities: ['parrot'], models: ['parrot'], root: 1.75, legs: null, lift: 0,
  parts: { head: { p: [0, -.3, 0], s: [1.2, 1.2, 1.2] }, feather: { s: [.05, .05, .05] }, tail: { s: [1, 1, 1] } },
  build(m, at) {
    const R = [['#d8283a', '#f4646c'], ['#ee6a1e', '#ff9c54'], ['#f2b41c', '#ffdc66'], ['#a8cc28', '#d2ea6a'], ['#34ac48', '#74d880'], ['#1fae9e', '#6ae0d2'], ['#2a86dc', '#74b8f8'], ['#4450d0', '#848ef4'], ['#8a3cc8', '#bc7cf0'], ['#c837a4', '#f07cd2'], ['#e0305c', '#ff7c98']].map(a => a.map(c => Mat.soft(c))); R.forEach((c, i) => c[2] = R[(i + 3) % 11][1]);
    /* 一枚の羽根：軸の左右に羽枝。先に目玉もよう */
    const plume = (n, p, pos, rot, k, cnt, c, bends, ph, amp = 1) => { let b0 = p; for (let j = 0; j < cnt; j++) { const u = j / (cnt - 1), b = n + 'v' + j, L = 2.5 * k, w = k * (.7 + Math.sin(Math.PI * Math.min(1, u * .92 + .05)) * 1.35) * (j === cnt - 1 ? .62 : 1); m.bone(b, b0, ...(j ? [0, L - .18, 0] : pos), ...(j ? [bends[j - 1] || 0, 0, ((j + ph) % 3 - 1) * 1.6] : rot)); m.by[b].an = [sway('rx', (1 + j * .5) * amp, 1.5, ph * .7 - j * .55), sway('rz', (1 + j * .6) * amp, 1.2, ph * 1.1 - j * .55)]; m.box(b, -w / 2, 0, -.13, w, L, .26, c[0]); m.box(b, -w * .24, 0, -.19, w * .48, L, .38, c[1]); m.box(b, -.08, 0, -.22, .16, L, .44, c[0]); if (j > 1 && j < cnt - 1) both(s => { const f = b + 'b' + s; m.bone(f, b, s * w * .4, L * .1, 0, 0, 0, s * -26); m.box(f, -w * .2, 0, -.1, w * .4, L * .86, .2, c[j % 2]); }); if (j === cnt - 2) { const e = b + 'e', z = w * .5; m.bone(e, b, 0, L * .5, 0, 0, 0, 45); m.box(e, -z * .42, -z * .42, -.25, z * .84, z * .84, .5, c[2]); } b0 = b; } };
    at('tail'); m.bone('up', 'tail', 0, -1.6, -.4, -58); for (let i = 0; i < 11; i++) { const o = i - 5, e = Math.abs(o); plume('pl' + i, 'up', [o * .16, 0, -.2 - (i % 2) * .3], [-16 - e * 5 - (i % 2) * 9, 0, o * -17], 1.24 - e * .05, 10 - (e >> 1), R[i], [-3, -7, -12, -16, -18, -18, -15, -8, 10], i); }
    for (let i = 0; i < 6; i++) plume('pm' + i, 'up', [(i - 2.5) * .24, .3, .1], [-52 - (i % 2) * 8, 0, (i - 2.5) * -17], .62, 5, R[(i * 2 + 1) % 11], [-10, -16, -18, -10], i + 3);
    /* 冠羽：頭から後ろへ */
    at('head'); for (let i = 0; i < 7; i++) plume('cr' + i, 'head', [(i % 2 - .5) * .3, 2.3 + (i < 4 ? i * .14 : 0), .9 - i * .42], [-12 - i * 13, 0, (i % 2 ? -1 : 1) * (4 + i)], .56 + Math.sin(i / 6 * Math.PI) * .16, 5, R[(i * 1.6) | 0], [-9, -14, -16, -12], i, .8);
    /* つばさ：先へ虹の羽根が重なる。元の翼は 付け根から -Y へ伸びる */
    both(s => { const w = side(s) + '_wing'; at(w); for (let i = 0; i < 5; i++) { const n = 'wg' + s + i; m.bone(n, w, s * .52, -1.6 - i * .7, 1.1 - i * .55, 180 - (i - 2) * 5); m.box(n, -.12, 0, -.42, .24, 3.2 + i * .35, .84, R[(i * 2) % 11][0]); m.box(n, -.17, 2.2 + i * .3, -.3, .34, 1.2, .6, R[(i * 2) % 11][1]); } });
  } });

/* ===== コウモリ：体を何重にも包めるほど巨大な翼 ===== */
def({ id: 'bat', entities: ['bat'], models: ['bat'], root: 1.45, legs: null, lift: 3,
  parts: { head: { p: [0, -.4, 0], s: [1.3, 1.3, 1.5] }, body: { s: [1.35, 1.2, 1.7] }, left_ear: { s: [1.05, 1.1, 1] }, right_ear: { s: [1.05, 1.1, 1] }, left_wing: { s: [1, 1, 1] }, right_wing: { s: [1, 1, 1] }, left_wing_tip: { s: [.05, .05, .05] }, right_wing_tip: { s: [.05, .05, .05] } },
  build(m, at) {
    const m1 = Mat.web('#4a3040', '#c84a62', 1), m2 = Mat.web('#4a3040', '#e05a6e', 1), m3 = Mat.web('#4a3040', '#f0707a', 1), bn = Mat.soft('#5a3c48'), b2 = Mat.soft('#4e3340'), cl = Mat.horn('#e8dcc4'), f1 = Mat.soft('#5c4434'), f2 = Mat.soft('#7a5c46'), f3 = Mat.soft('#9c7c60'), ey = Mat.glow('#ff4a4a');
    /* wf: 膜を立てるための向き直し（膜は -Z へ広がる → 下へ） */
    both(s => { const a = side(s) + '_wing'; at(a); m.bone('wf' + s, a, 0, 1.6, 0, -90, 0, s * 10); const f = 'wf' + s; m.box(f, X(s, 0, 7.6), -.25, -.28, 7.6, .5, .56, bn); m.box(f, X(s, 0, 7.6), 0, -9.4, 7.6, 0, 9.4, m1);
      m.bone('wt' + s, 'wf' + s, s * 7.4, 0, 0, 0, s * -26, s * -12); m.by['wt' + s].an = [sway('rz', s * 9, 2.4, -.4)]; const t = 'wt' + s; m.box(t, X(s, -.5, 1), -.45, -.5, 1, .9, 1, b2); chain(m, 'cw' + s, t, [s * .2, 0, .4], [70, 0, s * -10], [[1.5, .8], [1.3, .5, 26], [.9, .25, 26]], [b2, cl, cl]);
      /* 三本の指で張った膜。先へ行くほど後ろへ折れる */
      let p = t; [[9, 12, m2, 0, .9], [8.4, 12.4, m2, 15, .75], [7.4, 10.4, m3, 18, .55]].forEach(([L, d, mt, ry, th], i) => { const n = 'wm' + s + i; m.bone(n, p, i ? s * [0, 8.8, 8.2][i] : 0, 0, 0, 0, i ? s * ry : 0, 0); m.by[n].an = [sway('ry', s * (2 + i * 2), 2.4, i * -.6), sway('rz', s * (3 + i * 2), 2.4, i * -.6)]; m.box(n, X(s, 0, L), -th * .22, -.22, L, th * .44, .44, bn); m.box(n, X(s, 0, L), 0, -d, L, 0, d, mt); m.bone(n + 'f', n, 0, 0, 0, 0, i ? s * -ry * .5 : 0, 0); m.box(n + 'f', -.1, -.11, -d * .96, .2, .22, d * .96, b2); p = n; }); chain(m, 'wc' + s, p, [s * 6.8, 0, 0], [0, 0, s * -90], [[1.6, .6], [1.4, .4, -16], [1, .2, -18]], [b2, cl]);  });
    /* えり毛と、大きな耳の毛 */
    at('body'); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = i * 40 + r * 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R); chain(m, 'rf' + r + i, 'body', [S * 1.2, -.1 - r * .7, C * .7], [C * 128, 0, S * -128], [[1.1, .9], [1, .65, C * 10, S * -10], [.7, .3]], [r ? f2 : f1, f2, f3], j => [sway('rx', 2, 1.8, i + j * -.6)]); }
    for (let i = 0; i < 5; i++) chain(m, 'ch' + i, 'body', [(i - 2) * .5, -2.2 - (i % 2) * .5, .8], [150, 0, (i - 2) * -8], [[1.1, .8], [.9, .45, 14]], [f2, f3]);
    at('head'); both(s => { m.box('head', X(s, .35, 1.1), 1, .98, 1.1, .7, .12, ey); chain(m, 'fg' + s, 'head', [s * .7, .3, 1], [172, 0, 0], [[.8, .34], [.5, .18]], [cl]); for (let i = 0; i < 2; i++) chain(m, 'ck' + s + i, 'head', [s * 1.8, .9 - i * .6, .2], [-20, 0, s * (-92 - i * 18)], [[.9, .7], [.7, .35, -10]], [f1, f3]); }); for (let i = 0; i < 4; i++) chain(m, 'tp' + i, 'head', [(i - 1.5) * .5, 2.9, .3 - (i % 2) * .5], [-24, 0, (i - 1.5) * -14], [[.9, .7], [.8, .4, -16]], [f1, f3]);
  } });

/* ===== パンダ：背中に竹林が茂る ===== */
def({ id: 'panda', entities: ['panda'], models: ['panda'], root: 1.15, legs: ['right_front_leg', 9],
  parts: { head: { p: [0, -.4, -.6], s: [1.08, 1.08, 1.08] }, body: { s: [1.06, 1, 1.04] }, right_front_leg: { p: [-.4, 0, 0], s: [1.15, 1, 1.15] }, left_front_leg: { p: [.4, 0, 0], s: [1.15, 1, 1.15] }, right_hind_leg: { s: [1.12, 1, 1.12] }, left_hind_leg: { s: [1.12, 1, 1.12] } },
  build(m, at) {
    const b1 = Mat.soft('#7fb63c'), b2 = Mat.soft('#659a30'), b3 = Mat.soft('#9ccc56'), nd = Mat.soft('#4d7a26'), l1 = Mat.soft('#3f8a34'), l2 = Mat.soft('#5cae40'), l3 = Mat.soft('#88cc58'), g1 = Mat.soft('#5f9e3a'), g2 = Mat.soft('#77b848'), so = Mat.soft('#6e5238'), sh = Mat.soft('#a88a54'), s2 = Mat.soft('#c8ac70');
    /* 笹の葉：細長く、垂れる */
    const leaf = (n, p, pos, ry, r0, k, c, ph) => { m.bone(n + 'o', p, ...pos, 0, ry); strip(m, n, n + 'o', [0, 0, .3], [r0, 0, 0], [[1.5 * k, .7 * k], [1.7 * k, 1.15 * k, 20], [1.4 * k, .7 * k, 20], [.9 * k, .3 * k, 14]], .18, [c, c, c === l1 ? l2 : l3, l3], j => [sway('rx', 2.5 + j * 1.5, 1.8, ph - j * .6)]); };
    at('body'); m.bone('up', 'body', 0, 0, 0, -90);
    /* 土と草の地面。背中の丸みに沿って重なる */
    /* 小さな塚を重ね、背中から盛り上がる草地にする。ふちはそろえない */
    const mound = (x, y, z, a, b, h, c) => { for (let k = 0; k < 3; k++) { const e = 1 - k * .2, yy = y + k * h / 3; m.box('up', x - a * e, yy, z - b * e * .55, a * 2 * e, h / 3 + .03, b * 1.1 * e, c); m.box('up', x - a * e * .55, yy + .01, z - b * e, a * 1.1 * e, h / 3 + .03, b * 2 * e, c); m.box('up', x - a * e * .82, yy + .005, z - b * e * .82, a * 1.64 * e, h / 3 + .03, b * 1.64 * e, c); } };
    [[0, 5.2, 0, 9.4, 12.6, 2.6, g1], [-3, 6, 3.6, 6.4, 6.6, 2.8, g2], [3, 6, -3.4, 6.2, 6.4, 3, g2], [1, 7, 1, 5.4, 6, 2.6, g1], [-5.6, 4.6, -5, 4.4, 5, 2.8, g1], [5.8, 4.6, 5.4, 4.2, 5.2, 2.7, g2], [-6.4, 4.2, 8.6, 3.6, 3.6, 2.5, g2], [6.2, 4.2, -9.4, 3.8, 3.4, 2.6, g1], [0, 5.4, -10.6, 5, 2.6, 2, g2]].forEach(a => mound(...a));
    /* わき腹に広がるこけ：大きさのちがう丸い斑 */
    both(s => { [[4.4, 7.6, 2.6], [2.2, 3.6, 3.4], [4.2, -1.4, 2.8], [1.4, -5.8, 3], [3.8, -9.8, 2.4], [-.8, 1, 1.7], [-1.4, -8.6, 1.5], [-.4, 6.4, 1.6]].forEach(([y, z, q], i) => { m.box('up', X(s, 9.3, .7), y - q * .5, z - q, .7, q, q * 2, i % 2 ? g1 : g2); m.box('up', X(s, 9.3, .8), y - q, z - q * .55, .8, q * 2, q * 1.1, i % 2 ? g1 : g2); }); });
    /* ふちからのぞく笹 */
    for (let i = 0; i < 26; i++) { const a = i * 137.5, S = Math.sin(a * D2R), C = Math.cos(a * D2R), k = .82 + (i % 4) * .07; if (C > .8) continue; leaf('rm' + i, 'up', [Math.max(-9, Math.min(9, S * 12)) * k, 7, Math.max(-12.4, Math.min(12.4, C * 16)) * k], a, 52 + (i % 3) * 16, 1.5 + (i % 3) * .3, i % 2 ? l1 : l2, i); }
    /* 竹：高さも傾きもばらばら。節ごとに少し曲がり、上ほど葉が茂る */
    [[-1.4, 2.6, 8, 1.7, -4, 3], [3.2, -.6, 7, 1.6, -8, -9], [-4.4, -2.4, 6, 1.5, -10, 12], [1, -5, 7, 1.6, -18, -3], [4.8, 4.2, 5, 1.3, 9, -16], [-5.2, 4.4, 5, 1.3, 11, 17], [-1.8, -8.2, 5, 1.3, -28, 8], [5.6, -5.4, 4, 1.2, -20, -21], [1.6, 8.6, 4, 1.2, 16, -4], [-6, -6.8, 4, 1.1, -20, 20], [7.4, -9.6, 4, 1.2, -18, -16], [-3.8, -11, 5, 1.3, -20, 9], [7.8, 1, 5, 1.3, -4, -18], [-7.8, .6, 4, 1.2, 3, 20], [-2, 10.4, 3, 1.1, 18, 8]].forEach(([x, z, cnt, w, a, c], q) => { let p = 'up'; for (let i = 0; i < cnt; i++) { const n = 'bm' + q + 'v' + i, L = 3.5 - (q % 3) * .25, k = 1 - i / cnt * .4, ww = w * k; m.bone(n, p, ...(i ? [0, L - .05, 0] : [x, 6.6, z]), ...(i ? [a * .11, (q * 40) % 90 * .1, c * -.1 + ((i + q) % 3 - 1) * 1.6] : [a, 0, -c * -1])); m.by[n].an = [sway('rx', .5 + i * .15, 1.2, q - i * .3), sway('rz', .5 + i * .15, 1, q * 1.7 - i * .3)]; m.box(n, -ww / 2, 0, -ww / 2, ww, L, ww, [b2, b1, b3][(i + q) % 3]); m.bone(n + 'r', n, 0, 0, 0, 0, 45); m.box(n + 'r', -ww * .52, L - .42, -ww * .52, ww * 1.04, .34, ww * 1.04, nd); if (i >= cnt - 4 || i > 1 && (i + q) % 2) { const lv = i === cnt - 1 ? 6 : 3; for (let j = 0; j < lv; j++) leaf(n + 'l' + j, n, [0, L * (i === cnt - 1 ? .9 : .86), 0], j * (360 / lv) + q * 37 + i * 50, (i === cnt - 1 ? 34 : 58) + (j % 3) * 14, 1.25 + ((i + j + q) % 3) * .22, (i + j) % 2 ? l1 : l2, q + i + j); } p = n; } });
    /* たけのこ */
    [[-3.6, 7, 2.6], [6, 1.4, 2.2], [-6.4, 1, 2], [3, -8.6, 1.9]].forEach(([x, z, h], i) => { m.bone('tk' + i, 'up', x, 6.6, z, z * -2, i * 30, x * -2); [[1.7, 0], [1.3, .34], [.9, .66], [.45, .92]].forEach(([w, y], j) => m.box('tk' + i, -w / 2, y * h, -w / 2, w, h * .4, w, j === 3 ? l2 : j % 2 ? s2 : sh)); });
    /* 首と腕にも笹 */
    at('head'); for (let i = 0; i < 9; i++) { const a = 60 + i * 30; leaf('hn' + i, 'head', [Math.sin(a * D2R) * 5.4, -2 + (i % 2) * 1.6, -3.4 + Math.cos(a * D2R) * 1.4], a, 74 + (i % 3) * 12, 1.8, i % 2 ? l1 : l2, i); } for (let i = 0; i < 3; i++) leaf('ht' + i, 'head', [-2.4 + i * 1.1, 4.9, 1.4], -50 + i * 60, 50, 1.4, i % 2 ? l1 : l2, i); both(s => ['front', 'hind'].forEach((f, q) => { const l = side(s) + '_' + f + '_leg'; at(l); for (let i = 0; i < 4; i++) { const a = s * (30 + i * 42); leaf('lg' + s + q + i, l, [Math.sin(a * D2R) * 2.7, -1.4 - (i % 2) * 1.5, Math.cos(a * D2R) * 2.7], a, 128, 1.3, i % 2 ? l1 : l2, i + s); } }));
  } });

/* ===== ホッキョクグマ：背中が氷山になる ===== */
def({ id: 'polar_bear', entities: ['polar_bear'], models: ['polar_bear'], root: 1.12, legs: ['right_front_leg', 10],
  parts: { head: { p: [0, .4, -.6], s: [1.18, 1.18, 1.18] }, right_front_leg: { p: [-.5, 0, 0], s: [1.35, 1, 1.25] }, left_front_leg: { p: [.5, 0, 0], s: [1.35, 1, 1.25] }, right_hind_leg: { s: [1.15, 1, 1.1] }, left_hind_leg: { s: [1.15, 1, 1.1] } },
  build(m, at) {
    const i0 = Mat.soft('#4f9cc8'), i1 = Mat.soft('#78bfe0'), i2 = Mat.soft('#a4d8ee'), i3 = Mat.soft('#cdebf6'), sn = Mat.soft('#f8fcff'), s2 = Mat.soft('#e4eef4'), dp = Mat.lit('#5cc8f4', .4), cl = Mat.soft('#bfe6f6'), t = [i1, i3], u = [i0, i2], v = [i2, sn];
    at('body'); m.bone('up', 'body', 2, 0, -3, -90);
    /* 氷山：かたむいた大きな塊がくい違って重なる。下は濃い青、上は雪 */
    const berg = (n, x, y, z, w, h, d, a, r, c, cap) => { m.bone(n, 'up', x, y, z, a, r, c); m.box(n, -w / 2, -2, -d / 2, w, h * .4 + 2, d, i0); m.box(n, -w * .46, h * .38, -d * .46, w * .92, h * .3, d * .92, i1); m.box(n, -w * .4, h * .66, -d * .4, w * .8, h * .22, d * .8, i2); m.box(n, -w * .33, h * .86, -d * .33, w * .66, h * .14, d * .66, cap ? sn : i3); if (cap) { m.box(n, -w * .42, h * .84, -d * .3, w * .6, .7, d * .72, sn); m.box(n, -w * .2, h - .02, -d * .2, w * .4, .8, d * .4, sn); m.box(n, w * .1, h * .58, d * .36, w * .3, h * .28, .6, sn); } m.box(n, -w * .1, h * .06, d / 2 - .12, w * .16, h * .3, .24, dp); };
    berg('b0', -.4, 0, 9.4, 9, 14, 8.6, -7, 22, 6, 1); berg('b1', 3.4, 0, 15, 7, 10, 7, 9, -18, -14, 1); berg('b2', -4, 0, 15.6, 6.6, 8, 6.4, 13, 34, 13, 1); berg('b3', 2.6, 0, 4, 7, 9, 6, -16, 40, -12, 1); berg('b4', -4.2, 0, 4.4, 6, 6.6, 5.6, -18, 10, 17, 1); berg('b5', .4, 0, 20.4, 6.6, 6, 5, 22, 8, -3, 1); berg('b6', -.4, 0, .8, 7.4, 7, 5, -24, 24, 4, 1);
    m.bone('pk', 'b0', .3, 13.4, 0, 8, 30, -9); m.box('pk', -2.4, 0, -2.2, 4.8, 3.2, 4.4, i2); m.box('pk', -1.7, 3, -1.6, 3.4, 2.6, 3.2, i3); m.box('pk', -1, 5.4, -.9, 2, 2, 1.8, sn);
    /* すき間から突き出す氷の刃 */
    [[-6.4, .4, 10, 6, 34, 7, 2.1], [7, .4, 10.6, 4, -36, 7.4, 2.2], [-6, 0, 18.6, 26, 34, 5.6, 1.8], [6.2, 0, 19.4, 26, -34, 5.2, 1.7], [-5.6, 0, 1.4, -28, 34, 5.4, 1.7], [6, 0, .6, -30, -32, 6, 1.8], [2, 0, 23.4, 52, -10, 4.6, 1.6], [-2.4, 0, 23, 48, 14, 5.2, 1.7], [0, 0, -1.6, -58, 4, 5, 1.7]].forEach(([x, y, z, a, c, L, w], i) => shard(m, 'sp' + i, 'up', [x, y, z], [a, 0, -c], L, w, i % 3 ? t : u));
    /* 背中をおおう雪原。ふちは丸くふくらんで外へこぼれる */
    m.box('up', -8, .7, -2.2, 16, 1.3, 15.6, sn); m.box('up', -7.1, .7, 13, 14.2, 1.2, 12.6, sn); m.box('up', -8.4, .3, -.6, 16.8, 1, 12.6, s2); m.box('up', -7.5, .3, 13, 15, .9, 10.8, s2);
    [[0, 5.6, 7.9, 7.6, 1.6], [0, 18, 7, 7.4, 1.5], [-2.6, 2.6, 5.2, 4.2, 2.6], [3, 4.6, 5, 5, 2.9], [-2.8, 12, 5, 5.4, 2.7], [3.2, 13, 4.6, 5.6, 2.5], [-1, 20, 5.4, 4.8, 2.5], [1.6, -.6, 5.4, 2, 1.9]].forEach(([x, z, a, b, h], i) => { const M = i % 3 === 2 ? s2 : sn; m.box('up', x - a, .8, z - b * .66, a * 2, h, b * 1.32, M); m.box('up', x - a * .66, .8, z - b, a * 1.32, h, b * 2, M); m.box('up', x - a * .84, .8, z - b * .84, a * 1.68, h + .35, b * 1.68, M); });
    /* おしりへ垂れる雪 */
    for (let i = 0; i < 6; i++) { const h = 2.4 + (i * 5 % 4) * 1.1, w = 2.6 + (i % 2) * .5, x = (i - 2.5) * 2.5, n = 'rs' + i; m.bone(n, 'up', x, .5, -1.3, 4); m.box(n, -w / 2, -h * .6, -.9, w, h * .6 + .5, 1.9, sn); m.box(n, -w * .38, -h, -.7, w * .76, h * .45, 1.4, s2); if (i % 2) shard(m, n + 'i', n, [0, -h + .3, 0], [180, 0, 0], 1.7, .9, v); }
    /* 氷山からなだれ落ちた雪が、わき腹をおおう。段ごとに外へ重なり、下のふちだけ短いつららが付く */
    both(s => { for (let i = 0; i < 11; i++) { const z = -.6 + i * 2.35, x = i > 5 ? 6 : 7, h = 3 + (i * 7 % 5) * 1.05, w = 3.1 + (i % 3) * .5, n = 'sf' + s + i; m.bone(n, 'up', s * (x + .2), .5, z, 0, 0, s * 3); m.box(n, -.9, -h * .5, -w / 2, 1.9, h * .5 + .6, w, sn); m.box(n, -.8, -h * .82, -w * .4, 1.5, h * .4, w * .8, s2); m.box(n, -.7, -h, -w * .26, 1.1, h * .24, w * .52, i3); if (i % 2) shard(m, n + 'i', n, [s * .1, -h + .3, 0], [180, 0, s * 4], 1.5 + (i * 3 % 4) * .5, .9, v); } });
    /* 頭と足：氷のたてがみと爪 */
    at('head'); for (let r = 0; r < 2; r++) for (let i = 0; i < 7; i++) { const a = (i - 3) * 32 + r * 10; shard(m, 'mn' + r + i, 'head', [Math.sin(a * D2R) * 2.9, Math.cos(a * D2R) * 2.4, -1.6 - r * 1.4], [-50 - r * 8, 0, -a], 3 + (i % 2) * 1 + r * .8, 1.5, (i + r) % 2 ? t : v); } both(s => { for (let i = 0; i < 2; i++) shard(m, 'ck' + s + i, 'head', [s * 3.2, -1 - i * 1.5, .2 - i * .4], [-34, 0, s * (-104 - i * 14)], 2 - i * .3, 1, v); });
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); for (let i = 0; i < 3; i++) chain(m, 'cw' + q + i, l, [(i - 1) * 1.3, -9.3, 1.8], [104, 0, (i - 1) * -8], [[1.4, .9], [1.2, .5, 24]], [i1, cl]); for (let i = 0; i < 5; i++) { const s = q % 2 ? -1 : 1, a = s * (-10 + i * 42), S = Math.sin(a * D2R), C = Math.cos(a * D2R); chain(m, 'lg' + q + i, l, [S * 1.5, -7.2 - (i % 2) * .5, C * 1.5 + (q < 2 ? -.6 : -1.6)], [180 - C * 16, 0, S * 16], [[1.7, 2], [1.2, 1.4]], [sn, s2]); } });
  } });

/* ===== ラクダ：こぶが砂丘の連なりになり、砂がわき腹へ流れ落ちる ===== */
def({ id: 'camel', entities: ['camel'], models: ['camel'], root: 1.06, legs: ['right_front_leg', 23],
  parts: { hump: { s: [.6, .3, .6] } },
  build(m, at, shed) {
    /* 高い砂丘は鞍を付けると消える。同じ色でも別の素材にするため、色を1だけ変える */
    const c = ['#d9b878', '#e2c488', '#ead09a', '#f2dcac', '#f9e9c4'], S = c.map(x => Mat.lit(x, .22)), Q = ['#d9b879', '#e2c489', '#ead09b', '#f2dcad', '#f9e9c5'].map(x => Mat.lit(x, .22)), G1 = ['#4e8a3c', '#6aa84c', '#e6eec8', '#ee5a8a'].map(x => Mat.soft(x)), G2 = ['#4e8a3d', '#6aa84d', '#e6eec9', '#ee5a8b'].map(x => Mat.soft(x)), D1 = Mat.dust('#e8cc92', '#fae8bc', .3); [...Q, ...G2, D1].forEach(x => shed.add(x));
    at('body');
    /* 砂丘：低い層を細かく積んで、すそがなだらかに広がる山にする。尾根は風下へ曲がり、片側だけ急に落ちる */
    const dune = (n, x, y, z, ry, a, b, H, lay, M) => { m.bone(n, 'body', x, y, z, 0, ry); for (let i = 0; i < lay; i++) { const t0 = i / lay, k = Math.pow(1 - t0, 1.25), d = b * (k * .86 + .14 * (1 - t0)) + .3, ox = Math.sin(t0 * 1.7) * a * .42, h = H / lay + .04, y0 = t0 * H; for (let q = -3; q <= 3; q++) { const zz = q / 3.5, w = a * k * Math.sqrt(1 - zz * zz * .92) + .25, wob = Math.sin(q * .9 + t0 * 3) * a * .14; m.box(n, ox + wob - w * 1.1, y0, zz * d - d * .15, w * 1.9, h, d * .3, M[Math.min(4, Math.floor(t0 * 4 + (q + 3) % 2 * .5 + .2))]); } } };
    dune('d1', -1, 11.8, 9.4, 10, 8.4, 9.6, 14.6, 20, Q); dune('d2', 1, 11.7, -.4, -20, 7.4, 6, 7.6, 11, Q); dune('d3', -.6, 11.7, 18.6, 24, 7, 6, 6.6, 9, S); dune('d0', 0, 11.6, 10, 0, 8.2, 14, 1.4, 3, S);
    /* わき腹へ流れ落ちる砂。長さも幅もばらばら */
    both(s => { for (let i = 0; i < 13; i++) { const z = 22 - i * 2.05, L = 4 + (i * 7 % 6) * 1.2, w = 2.3 + (i * 5 % 3) * .5; plate(m, 'fl' + s + i, 'body', [s * 7.1, 12, z], [0, 0, s * -164], [[L * .4, .9, w], [L * .36, .8, w * .8, 0, s * -9], [L * .32, .6, w * .46, 0, s * -5]], [S[2 + i % 2], S[1 + i % 3], S[i % 2]]); } });
    /* 尾根から風に飛ぶ砂 */
    m.bone('wd', 'd1', 3.4, 13.4, -.6, -98, 0, -30); m.by.wd.an = [sway('rx', 4, 2), sway('sy', .1, 3)]; { for (let i = 0; i < 3; i++) { m.bone('wd' + i, 'wd', (i - 1) * 1.6, 0, 0, i * 6, i * 40 - 40); m.box('wd' + i, -2.6, 0, 0, 5.2, 9 - i * 1.6, 0, D1); } }
    /* サボテン。うね、とげ、花 */
    const cactus = (n, x, y, z, k, [gr, g2, nd, fl]) => { m.bone(n, 'body', x, y, z, 0, x * 20); const rib = (b, w, L) => { m.box(b, -w / 2, 0, -w / 2, w, L, w, gr); m.box(b, -w * .3, .05, -w * .58, w * .24, L * .96, w * 1.16, g2); m.box(b, w * .08, .05, -w * .58, w * .24, L * .96, w * 1.16, g2); m.box(b, -w * .58, .05, -w * .12, w * 1.16, L * .96, w * .24, g2); m.box(b, -w * .3, L - .05, -w * .3, w * .6, .4, w * .6, g2); for (let i = 0; i < 4; i++) m.box(b, (i % 2 ? .56 : -.66) * w, L * (.2 + i * .2), (i % 3 - 1) * w * .3, w * .1 + .1, .24, .24, nd); }; rib(n, 1.9 * k, 6.4 * k); [[1, 2.2, 2.6], [-1, 3.2, 2]].forEach(([s, y0, L], i) => { m.bone(n + 'a' + i, n, s * .8 * k, y0 * k, 0, 0, 0, s * -90); m.box(n + 'a' + i, -.6 * k, 0, -.6 * k, 1.2 * k, 1.9 * k, 1.2 * k, gr); m.bone(n + 'b' + i, n, s * 2.4 * k, y0 * k - .3, 0); rib(n + 'b' + i, 1.25 * k, L * k); }); m.box(n, -.6 * k, 6.7 * k, -.6 * k, 1.2 * k, .7 * k, 1.2 * k, fl); }; cactus('c0', -4.2, 14.4, 19, 1.15, G1); cactus('c1', 5, 13.6, 2, .95, G2);
    /* 首すじの砂の波と、頭のふさ */
    at('head'); for (let i = 0; i < 7; i++) plate(m, 'nk' + i, 'head', [0, 19.6 - i * 2.1, 7.6 - (i > 5 ? 1.4 : 0)], [-70 - (i % 2) * 8, 0, 0], [[2, 4.4 - (i % 2) * .6, 1.4], [1.8, 3.4, 1.1, -16], [1.2, 1.8, .8, -18]], [S[1 + i % 2], S[2], S[4]], j => [sway('rx', 1.2 + j, 1.5, i - j * .6)]); for (let i = 0; i < 6; i++) plate(m, 'tp' + i, 'head', [(i % 3 - 1) * 1.4, 21, 14 - (i >> 1) * 2.2], [-40 - (i >> 1) * 16, 0, (i % 3 - 1) * -20], [[1.8, 1.7, 1.2], [1.6, 1.1, .9, -16], [1, .6, .5, -18]], [S[1], S[2], S[4]], j => [sway('rx', 2 + j, 1.7, i - j * .6)]); for (let i = 0; i < 6; i++) plate(m, 'bd' + i, 'head', [(i % 2 - .5) * 2.2, -.6 + (i > 3 ? 1 : 0), 11.6 - i * 1.7], [172 - (i % 2) * 14, 0, (i % 2 - .5) * -10], [[2.4, 1.9, 1.2], [2.2, 1.3, .9, 8], [1.3, .7, .6, 8]], [S[0], S[1], S[3]], j => [sway('rx', 3 + j, 1.5, i - j * .6)]);
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); for (let i = 0; i < 7; i++) { const a = i * 51; plate(m, 'lg' + q + i, l, [Math.sin(a * D2R) * 2.2, -17.4 - (i % 2), Math.cos(a * D2R) * 2.2], [180 - Math.cos(a * D2R) * 14, 0, Math.sin(a * D2R) * 14], [[2.2, 1.7, 1.5], [2 + (i % 3) * .3, 1.1, 1]], [S[1 + i % 2], S[3]]); } });
  } });

/* ===== ストライダー：頭の毛が、噴き上がり流れ落ちる溶岩の炎になる ===== */
def({ id: 'strider', entities: ['strider'], models: ['strider'], root: 1.12, legs: ['right_leg', 16],
  parts: Object.fromEntries([['right_leg', { s: [1.2, 1, 1.2] }], ['left_leg', { s: [1.2, 1, 1.2] }], ...['left', 'right'].flatMap(s => ['bottom', 'middle', 'top'].map(k => [s + '_' + k + '_bristle', { s: [.05, .05, .05] }]))]),
  build(m, at, shed) {
    const L = ['#5a1a16', '#b8300e', '#f0620f', '#ffa426', '#ffe07a'], A = L.map((c, i) => i ? Mat.lit(c, .55 + i * .1) : Mat.soft(c)), B = ['#5a1a17', '#b8300f', '#f06210', '#ffa427', '#ffe07b'].map((c, i) => i ? Mat.lit(c, .55 + i * .1) : Mat.soft(c)), cr = Mat.rock('#4a2422', '#ff7a1a'), c2 = Mat.rock('#38191a', '#ff5a10'); B.forEach(x => shed.add(x));
    /* 炎の房：根元は冷えた皮、先へ赤→橙→黄 */
    const lick = (n, p, pos, rot, len, w, bend, M, ph) => chain(m, n, p, pos, rot, [[len * .16, w], [len * .24, w * 1.16, bend], [len * .24, w * .92, bend], [len * .22, w * .6, -bend * .6], [len * .18, w * .28, -bend]], M, j => [sway('rx', 3 + j * 1.6, 3, ph - j * .8), sway('rz', 3 + j * 1.6, 2.4, ph * 1.7 - j * .8)]);
    at('body');
    /* 頭頂：高く噴き上がる。真ん中ほど高い。鞍を付けると消える */
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 2.7 + (r % 2 ? .8 : -.4), z = 5.8 - r * 3, c = 1 - (Math.abs(x) / 9 + Math.abs(z - .5) / 14) * .7; lick('tp' + r + i, 'body', [x, 5.4, z], [-10 - r * 5 + (i % 2) * 9, 0, x * -4.6], 21 * c + (i * 5 + r * 3) % 4 * 1.6, 2.9 - (i + r) % 3 * .4, -7, B, i * 1.3 + r * .9); }
    /* 左右：いったん立ち上がってから、溶岩が髪のように流れ落ちる */
    both(s => { for (let i = 0; i < 7; i++) for (let r = 0; r < 2; r++) { const n = 'sd' + s + i + r, z = 6.6 - i * 2.2, len = 13 + (i * 5 + r * 7) % 5 * 1.5 - r * 3; plate(m, n, 'body', [s * 7.6, 5.2 - r * 3.6, z], [0, 0, s * (-58 - r * 24)], [[2.6, 2, 2.3], [2.8, 2.3, 2.5, 0, s * -34], [len * .26, 2, 2.2, 0, s * -36], [len * .26, 1.6, 1.8, 0, s * -20 + r * s * 8], [len * .24, 1.1, 1.3, 0, s * 6], [len * .16, .6, .7, 0, s * 8]], [A[0], A[1], A[2], A[2], A[3], A[4]], j => [sway('rz', 1.5 + j * 1.2, 2, i * .8 + r - j * .7), sway('rx', 1.5 + j * 1.2, 1.6, i * 1.3 - j * .7)]); if ((i + r) % 3 === 0) blob(m, n + 'd', n + '_5', [0, len * .16 + .6, 0], .75, A[3], A[4], i); } });
    /* 後ろ髪 */
    for (let i = 0; i < 6; i++) plate(m, 'bk' + i, 'body', [(i - 2.5) * 2.6, 5, -7.6], [-52 - (i % 2) * 12, 0, (i - 2.5) * -6], [[2.6, 2.4, 2], [3, 2.6, 2.2, -34], [4, 2.2, 1.9, -34], [4 + (i % 3) * .8, 1.6, 1.4, -14], [2.8, .9, .8, 6]], [A[0], A[1], A[2], A[3], A[4]], j => [sway('rx', 1.5 + j * 1.2, 2, i - j * .7)]);
    /* 前髪：目の上へ短くかかる */
    for (let i = 0; i < 6; i++) plate(m, 'fr' + i, 'body', [(i - 2.5) * 2.6, 5.4, 7.4], [48, 0, (i - 2.5) * -9], [[1.8, 2.3, 1.5], [1.6, 1.9, 1.3, 44], [1.1 + (i % 2) * .7, 1.1, .9, 40]], [A[0], A[2], A[3]], j => [sway('rx', 2 + j, 2.2, i - j * .6)]);
    /* 頭の皮：ひび割れた溶岩の殻 */
    m.box('body', -8.4, 5.2, -8.4, 16.8, 1.4, 16.8, cr); both(s => { [[4, 5.4, 4], [-2, 6, 5], [-6.4, 4.6, 3]].forEach(([z, h, d], i) => m.box('body', X(s, 7.8, .8), 6 - h, z - d / 2, .8, h, d, i % 2 ? c2 : cr)); });
    /* 足：すねを溶岩が伝い、足元で燃える */
    both(s => { const l = side(s) + '_leg'; at(l); for (let i = 0; i < 6; i++) { const a = i * 60, S = Math.sin(a * D2R), C = Math.cos(a * D2R); lick('ft' + s + i, l, [S * 2, -14.6, C * 2], [C * 32 - 6, 0, S * -32], 5 + (i % 2) * 2, 1.7, -8, A, i + s); } for (let i = 0; i < 5; i++) { const a = i * 72 + 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R); plate(m, 'th' + s + i, l, [S * 1.7, .6, C * 1.7], [180 - C * 5, 0, S * 5], [[2.2, 1.5, 1.5], [2 + (i % 3) * 1.3, 1.1, 1.1], [1.4, .6, .6]], [A[1], A[2], A[3]]); } });
  } });

/* 角の丸い小山。h を細かい段に分けて積む */
function knoll(m, bn, x, y, z, a, b, h, c, N = 4) { for (let k = 0; k < N; k++) { const e = Math.sqrt(1 - (k / N) ** 2 * .8), yy = y + k * h / N, t = h / N + .03; m.box(bn, x - a * e, yy, z - b * e * .5, a * 2 * e, t, b * e, c); m.box(bn, x - a * e * .5, yy + .01, z - b * e, a * e, t, b * 2 * e, c); m.box(bn, x - a * e * .8, yy + .005, z - b * e * .8, a * 1.6 * e, t, b * 1.6 * e, c); m.box(bn, x - a * e * .93, yy + .007, z - b * e * .66, a * 1.86 * e, t, b * 1.32 * e, c); } }

/* ===== ウーパールーパー：エラが大きな羽飾りのように広がる ===== */
def({ id: 'axolotl', entities: ['axolotl'], models: ['axolotl'], root: 1.6, legs: null, lift: 0,
  parts: { head: { p: [0, -.2, 0], s: [1.18, 1.18, 1.12] }, left_gills: { s: [.05, .05, .05] }, right_gills: { s: [.05, .05, .05] }, top_gills: { s: [.05, .05, .05] }, tail: { s: [1, 1.1, 1.1] } },
  build(m, at, shed, only, tint) {
    const g0 = Mat.lit('#b4b4b4', .15), g1 = Mat.lit('#d2d2d2', .15), g2 = Mat.lit('#f0f0f0', .15), tp = Mat.lit('#ffffff', .15), wh = Mat.soft('#fff2f4'); [g0, g1, g2, tp].forEach(x => tint.add(x));
    /* エラ：太い軸から、やわらかい房が両側へ羽のように出る */
    const gill = (n, p, pos, rot, k, cnt, bends, ph) => { let b0 = p; for (let j = 0; j < cnt; j++) { const u = j / (cnt - 1), b = n + 'v' + j, L = 2.1 * k, w = (1.35 - u * .95) * k; m.bone(b, b0, ...(j ? [0, L - .15, 0] : pos), ...(j ? [bends[0], 0, bends[1] + (j > cnt - 4 ? bends[1] * 1.6 : 0)] : rot)); m.by[b].an = [sway('rx', 1.6 + j * .7, 1.5, ph - j * .55), sway('rz', 1.4 + j * .7, 1.2, ph * 1.6 - j * .55)]; m.box(b, -w / 2, 0, -w / 2, w, L, w, j < 2 ? g0 : j < cnt - 2 ? g1 : g2);
      const F = k * (1.5 + Math.sin(Math.PI * Math.min(1, u * .8 + .16)) * 3); for (let q = 0; q < 2; q++) both(s => { const f = F * (.86 + ((j * 3 + q * 5 + s) % 3) * .1); strip(m, b + 'f' + q + (s > 0 ? 'a' : 'b'), b, [s * w * .3, L * (q ? .55 : .08), 0], [(q ? 16 : -16), 0, s * (-62 + u * 26)], [[f * .5, .95 * k], [f * .4, .72 * k, 0, s * 15], [f * .28, .4 * k, 0, s * 15]], .38 * k, [j < 1 ? g0 : g1, g2, tp], i => [sway('rz', 3 + i * 2, 1.7, ph + j * .5 + q - i * .6)]); }); b0 = b; } gillTip(b0, k); };
    const gillTip = (b, k) => [-24, 0, 24].forEach((c, i) => strip(m, b + 't' + i, b, [0, 1.8 * k, 0], [0, 0, c], [[1.6 * k, .6 * k], [1.1 * k, .3 * k]], .3 * k, [g2, tp]));
    at('head'); both(s => { gill('ga' + s, 'head', [s * 2.6, 2.4, 1], [-22, 0, s * -26], .98, 7, [-5, s * -3], s); gill('gb' + s, 'head', [s * 3.8, 1, 1], [-26, 0, s * -66], 1.12, 7, [-5, s * 4], s + 2); gill('gc' + s, 'head', [s * 3.8, -.8, .8], [-30, 0, s * -104], .82, 6, [-4, s * 7], s + 4); });
    /* 背から尾へ続くひれ：一枚の波うつ帯 */
    at('body'); for (let i = 0; i < 7; i++) { const h = [1.6, 2.4, 3, 3.4, 3.6, 3.6, 3.4][i]; strip(m, 'bf' + i, 'body', [0, 1.8, 7 - i * 1.4], [0, 90, 0], [[h * .55, 1.6], [h * .3, 1.5, 6], [h * .24, 1.1, 8]], .5, [g0, g1, g2], j => [sway('rx', 1.6 + j * 3, 1.6, i * .7 - j * .6)]); }
    at('tail'); for (let i = 0; i < 9; i++) { const h = [3.4, 3.8, 4.2, 4.4, 4.4, 4, 3.4, 2.6, 1.6][i], z = -.4 - i * 1.4; strip(m, 'tf' + i, 'tail', [0, 1, z], [0, 90, 0], [[h * .5, 1.6], [h * .34, 1.5, 5], [h * .24, 1.1, 7]], .5, [g0, g1, g2], j => [sway('rx', 2 + j * 3, 1.6, i * .7 + 4 - j * .6)]); if (i > 1) strip(m, 'tg' + i, 'tail', [0, -.6, z], [180, 90, 0], [[h * .36, 1.6], [h * .24, 1.2, 5]], .5, [g0, g2], j => [sway('rx', 2 + j * 3, 1.6, i * .7 + 4 - j * .6)]); }
    for (let i = 0; i < 5; i++) strip(m, 'te' + i, 'tail', [0, (i - 2) * .8, -11.4], [-90 + (i - 2) * 24, 0, 0], [[2.2, .5], [1.8, .5], [1.2, .4]], 1.3 - Math.abs(i - 2) * .15, [g1, g2, tp], j => [sway('rz', 5 + j * 3, 1.6, 2 - j * .6)]);
    /* 足先の小さなふさ */
    both(s => ['front', 'hind'].forEach((f, q) => { const l = side(s) + '_' + f + '_leg'; at(l); for (let i = 0; i < 3; i++) strip(m, 'lf' + s + q + i, l, [s * (1.2 - i * .5), -.8 - i * .8, -.1], [-30, 0, s * (-86 - i * 22)], [[1.4, .8], [1, .4]], .35, [g1, g2], j => [sway('rz', 4, 1.6, i + j)]); }));
  } });

/* ===== カエル：のどの袋が風船のようにふくらむ ===== */
def({ id: 'frog', entities: ['frog'], models: ['frog'], root: 1.5, lift: .5, legs: ['left_leg', 3],
  parts: { body: { p: [0, -5, 0], r: [-20, 0, 0], s: [1.08, 1.05, 1] }, left_leg: { p: [.6, -5, 0], s: [1.4, 2.67, 1.9] }, right_leg: { p: [-.6, -5, 0], s: [1.4, 2.67, 1.9] }, left_arm: { p: [1, .2, .6], r: [20, 0, 0], s: [1.15, 3, 1.15] }, right_arm: { p: [-1, .2, .6], r: [20, 0, 0], s: [1.15, 3, 1.15] }, left_eye: { p: [1, -.4, 0], s: [1.45, 1.45, 1.45] }, right_eye: { p: [-1, -.4, 0], s: [1.45, 1.45, 1.45] } },
  build(m, at, shed, only, tint, raw) {
    const sac = ['#c89868', '#dcb482', '#ecce9e', '#f8e2b8', '#fff2d4'].map(c => { const x = Mat.lit(c, .15); raw.add(x); return x; }), sv = Mat.soft('#dcb482'), sk = Mat.soft('#f0f0f0'), s2 = Mat.soft('#bcbcbc'), s3 = Mat.soft('#8e8e8e'), hi = Mat.lit('#ffffff', .6); [sk, s2, s3].forEach(x => tint.add(x));
    /* のど：体と同じくらいの丸い袋。息に合わせて大きくなる */
    at('body'); m.bone('sc', 'body', 0, -2.4, 5.6, 20); m.by.sc.an = [sway('sx', .07, 1.8), sway('sy', .07, 1.8), sway('sz', .09, 1.8)]; blob(m, 'sb', 'sc', [0, -.7, 1], 4.6, sac, null, 0); m.by.sb.an = []; m.box('sb', 1.2, 2, 3.5, 1.3, 1, .5, hi); m.box('sb', 2.6, 1.1, 3.2, .6, .6, .5, hi);
    /* 両わきの袋：あごの後ろから外へふくらむ。後ろから見てもふくらんで見える */
    both(s => { const b = 'sd' + s; m.bone(b, 'body', s * 4.6, -.4, 3.4); blob(m, b + 'b', b, [0, 0, 0], 3, sac, null, s); m.by[b + 'b'].an = [sway('sx', .08, 1.8), sway('sy', .08, 1.8), sway('sz', .08, 1.8)]; m.box(b + 'b', X(s, .8, .9), 1.6, 1.2, .9, .7, .5, hi); });
    /* 背：空気をためて丸く張った皮。二本の太いすじが目の後ろから腰へ走る */
    const kk = ['#8c8c8c', '#a4a4a4', '#bcbcbc', '#d2d2d2', '#e4e4e4'].map(c => { const x = Mat.lit(c, .15); tint.add(x); return x; }); m.bone('hp', 'body', 0, .3, .6); m.by.hp.an = [sway('sx', .04, 1.8), sway('sy', .06, 1.8)]; blob(m, 'hb', 'hp', [0, 0, 0], 4.1, kk, null, 0); m.by.hb.an = []; both(s => chain(m, 'rd' + s, 'hp', [s * 1.9, 2.6, 3], [-78, 0, s * 4], [[2.2, 1.1], [2.2, 1.2, -16], [2.2, 1.1, -26], [1.8, .7, -26]], [s2, s2, s3, s3]));
    /* まぶた：大きな目の上にかぶさる */
    both(s => { const e = side(s) + '_eye'; at(e); m.box(e, -1.6, .7, -1.6, 3.2, .45, 3.3, sk); m.box(e, -1.1, 1.05, -1.1, 2.2, .35, 2.2, s2); });
    /* 太ももと、指先の吸盤 */
    both(s => { const l = side(s) + '_leg'; at(l); const f = side(s) + '_foot', h = side(s) + '_hand'; at(f); [[-2.4, 3], [0, 3.6], [2.4, 3]].forEach(([x, z]) => m.box(f, x - .5, 0, z - .5, 1, .16, 1, s2)); at(h); [[-2.4, 2.6], [0, 3.3], [2.4, 2.6]].forEach(([x, z]) => m.box(h, x - .5, 0, z - .5, 1, .16, 1, s2)); });
  } });

/* ===== アレイ：光の羽が何枚も重なって広がる ===== */
def({ id: 'allay', entities: ['allay'], models: ['allay'], root: 1.6, legs: null, lift: 6,
  parts: { head: { s: [1.08, 1.08, 1.08] }, left_wing: { s: [.05, .05, .05] }, right_wing: { s: [.05, .05, .05] } },
  build(m, at) {
    const G = [['#2f9fdc', '#56c2f0', '#8fe0fb', '#d4f7ff'], ['#3a86d8', '#64aef0', '#a0d4fb', '#e2f6ff'], ['#4bc0dc', '#7fdcf0', '#b8f2fb', '#f4ffff']].map((a, q) => a.map((c, i) => Mat.lit(c, .36 + i * .1))), st = Mat.lit('#f4ffff', .95), w1 = Mat.lit('#7fd8f8', .6), w2 = Mat.lit('#c8f4ff', .8);
    /* 羽根一枚：根元が細く、中ほどが広く、先がとがる */
    const pet = (n, p, pos, rot, L, w, M, ph, bz) => strip(m, n, p, pos, rot, [[L * .2, w * .4], [L * .22, w * .74, 0, bz], [L * .22, w, 0, bz], [L * .2, w * .96, 0, bz], [L * .12, w * .74, 0, bz], [L * .06, w * .42, 0, bz]], .24, [M[0], M[0], M[1], M[2], M[2], M[3]], j => [sway('rx', 1 + j * 1.3, 2.4, ph - j * .5)]);
    at('body'); both(s => { [[0, 19, 4, -36, -30, 3.6, 0], [1, 16, 4, -84, -20, 3.3, 1], [2, 11.5, 3, -126, -12, 2.8, 0]].forEach(([g, L, cnt, rz, ry, w], q) => { const b = 'wg' + s + q; m.bone(b, 'body', s * .8, -.4 - q * .9, -1 - q * .15, 0, s * -ry, 0); m.by[b].an = [sway('ry', s * (9 - q), 4.4, q * -.55), sway('rz', s * (5 - q * .6), 4.4, q * -.55 - .6)]; for (let i = 0; i < cnt; i++) { const o = i - (cnt - 1) / 2, k = [1, .94, .84, .7][i]; pet(b + 'p' + i, b, [0, 0, -i * .22], [-4 - q * 3, 0, s * (rz - o * 10.5)], L * k, w * (1 - i * .06), G[g], q + i * .5, s * (q < 2 ? -3 : 2.4)); } });  });
    /* すそ：光のすじがたなびく */
    for (let i = 0; i < 7; i++) { const a = i * 51 + 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R); strip(m, 'sk' + i, 'body', [S * 1, -4, C * .6], [180 - C * 18 - 8, 0, S * 18], [[2.2, 1.5], [2 + (i % 3) * .5, 1.2, 7], [1.6, .8, 8], [1.2, .35, 8]], .25, [w1, w1, w2, st], j => [sway('rx', 4 + j * 2, 1.9, i - j * .6)]); }
    /* 頭：小さな光の羽と、額の星 */
    at('head'); both(s => { for (let i = 0; i < 3; i++) pet('hd' + s + i, 'head', [s * 2.2, 3.4 - i * .9, -.6], [-30, 0, s * (-44 - i * 24)], 5 - i * .8, 1.2, G[i], i + s, s * -4); }); m.bone('sr', 'head', 0, 4, 2.6, 0, 0, 45); m.box('sr', -.55, -.55, -.1, 1.1, 1.1, .4, st);
    for (let i = 0; i < 12; i++) { const a = i * 137.5, R = 5 + (i * 5 % 6), k = .28 + (i % 3) * .14; m.bone('sp' + i, 'body', Math.sin(a * D2R) * R, -5 + (i * 7 % 13), Math.cos(a * D2R) * R * .6 - 3, 0, 0, 45); m.by['sp' + i].an = [sway('y', 1.2, 1.7, i * 1.9), sway('sy', .4, 2.6, i)]; m.box('sp' + i, -k / 2, -k / 2, -k / 2, k, k, k, i % 2 ? st : w2); }
  } });

/* ===== ムーシュルーム：背中に巨大キノコの森 ===== */
def({ id: 'mooshroom', entities: ['mooshroom'], models: ['mooshroom'], root: 1.2, legs: ['right_hind_leg', 12],
  parts: { head: { p: [0, .6, -1], s: [1.15, 1.15, 1.15] }, body: { s: [1.15, 1, 1.1] }, right_front_leg: { p: [-.6, 0, 0], s: [1.25, 1, 1.25] }, left_front_leg: { p: [.6, 0, 0], s: [1.25, 1, 1.25] } },
  build(m, at, shed, only, tint, raw) {
    const C = ['#a8a8a8', '#cacaca', '#e4e4e4', '#f6f6f6'].map(c => { const x = Mat.lit(c, .15); tint.add(x); return x; }), sp = Mat.lit('#fffaf0', .15), st = Mat.soft('#f0e4cc'), s2 = Mat.soft('#dccba8'), gi = Mat.soft('#e6cfae'), g2 = Mat.soft('#c8a884'), my = Mat.lit('#8c7078', .15), m2 = Mat.lit('#a48a8e', .15), m3 = Mat.lit('#785c64', .15), m4 = Mat.lit('#c4b0ac', .15);
    [sp, my, m2, m3, m4].forEach(x => raw.add(x));
    /* キノコ：少し曲がった柄、段のある丸いかさ、裏のひだ、白い斑点 */
    const shroom = (n, p, pos, rot, H, R, ph, flat = 1) => { const w = Math.max(.7, R * .36), segs = H > 5 ? [[H * .36, w * 1.35], [H * .34, w, rot[0] * -.35, rot[2] * -.35], [H * .32, w * .92, rot[0] * -.35, rot[2] * -.35]] : [[H * .55, w * 1.2], [H * .5, w, rot[0] * -.4, rot[2] * -.4]], e = chain(m, n, p, pos, rot, segs, [st, s2, st], j => [sway('rx', .7, 1.1, ph + j * -.5), sway('rz', .7, .9, ph * 1.4 + j * -.5)]); const c = n + 'c'; m.bone(c, e, 0, segs[segs.length - 1][0] - .1, 0, 0, ph * 40); m.by[c].an = [sway('rz', 1.2, 1.1, ph), sway('sy', .03, 1.6, ph)];
      const disc8 = (y, h, r, mt) => { m.box(c, -r, y, -r * .42, r * 2, h, r * .84, mt); m.box(c, -r * .42, y, -r, r * .84, h, r * 2, mt); m.box(c, -r * .75, y, -r * .75, r * 1.5, h, r * 1.5, mt); }; const N = R > 5 ? 8 : R > 2.6 ? 6 : 4, D = R * .82 * flat, hh = D / N; if (R > 2.6) { m.box(c, -w * .8, -R * .16, -w * .8, w * 1.6, R * .18, w * 1.6, s2); for (let i = 0; i < 8; i++) { const g = c + 'g' + i; m.bone(g, c, 0, 0, 0, 0, i * 22.5); m.box(g, -R * .86, -R * .05, -.09, R * 1.72, R * .07, .18, g2); } } disc8(-.02, hh * .5, R * .93, gi); for (let i = 0; i < N; i++) { const u = (i + .35) / N, r = R * Math.sqrt(Math.max(.03, 1 - u * u)); disc8(hh * .4 + i * hh, hh + .02, r, C[Math.min(3, Math.floor(u * 4))]); }
      const K = R > 5 ? 11 : R > 2.6 ? 7 : 4; for (let i = 0; i < K; i++) { const u = .16 + (i * .37 % 1) * .74, a = i * 137.5 + ph * 50, r = R * Math.sqrt(1 - u * u), z = R * (.13 + (i * 5 % 3) * .05), b = c + 's' + i; m.bone(b, c, Math.sin(a * D2R) * r, hh * .4 + u * D, Math.cos(a * D2R) * r, 90 - Math.asin(u) / D2R, a); const t0 = R * .1, tt = R * .1 + Math.max(.3, R * .07); m.box(b, -z, -t0, -z * .7, z * 2, tt, z * 1.4, sp); m.box(b, -z * .7, -t0, -z, z * 1.4, tt, z * 2, sp); } };
    at('body'); m.bone('up', 'body', 0, 0, 0, -90);
    /* 菌糸の地面：背中のふちまで盛り上がって、わき腹へ垂れる */
    [[0, .6, 1, 5.6, 8.4, 3.2, my], [-1.4, 2.4, 4.6, 3.6, 3.8, 1.9, m2], [1.6, 2.4, -2.6, 3.6, 4.2, 2, m2], [0, 2.8, 1, 3.2, 4.2, 1.9, my]].forEach(a => knoll(m, 'up', ...a, 7));
    /* 背中一面の短いこけ。外へ寝て、土台の角を隠す */
    for (let i = 0; i < 70; i++) { const a = i * 137.5, k = Math.sqrt((i + .5) / 70), S = Math.sin(a * D2R), C = Math.cos(a * D2R); m.bone('ts' + i, 'up', S * k * 5.4, 4.4 - k * k * 1.7, 1 + C * k * 8.2, 0, a); strip(m, 'tt' + i, 'ts' + i, [0, -.3, 0], [34 + k * 34, 0, (i % 3 - 1) * 9], [[1.1, 1.3], [1, 1, 26], [.7, .5, 24]], .4, [i % 2 ? my : m2, i % 3 ? m2 : my, m4], j => [sway('rx', 2 + j * 2, 1.5, i - j * .6)]); }
    /* ふちから垂れるこけ。長さも太さもばらばらで、先ほど細い */
    for (let i = 0; i < 44; i++) { const a = i * 360 / 44, S = Math.sin(a * D2R), C = Math.cos(a * D2R), x = Math.max(-5.9, Math.min(5.9, S * 8.4)), z = 1 + Math.max(-9.2, Math.min(9.2, C * 13)); if (z > 9.6 && Math.abs(x) < 4.4) continue; const ry = Math.abs(x) > 5.8 ? Math.sign(x) * 90 : z > 0 ? 0 : 180, L = 1 + (i * 7 % 6) * .42; m.bone('ms' + i, 'up', x, 3.2, z, 0, ry); strip(m, 'mt' + i, 'ms' + i, [0, 0, -.4], [96, 0, (i % 3 - 1) * 6], [[.9, 2], [1.7 * L, 1.8, 74], [1.3 * L, 1.2, 8], [.8 * L, .6]], .4, [my, i % 2 ? my : m2, i % 3 ? m2 : m3, m3], j => [sway('rx', 1 + j * 1.2, 1.5, i - j * .6)]); }
    /* 森：主役の一本と、まわりの大小 */
    [[-.6, 0, -1, 4, 11, 8.2], [3.4, 6.6, 9, -13, 7.4, 4.8], [-4, 6.2, 10, 15, 5, 3.6], [3.8, -5.4, -13, -14, 6.4, 4.4], [-4, -5.6, -16, 14, 4.4, 3.4], [.4, 9.4, 26, -2, 3.2, 2.3], [-1, -8, -34, 4, 3, 2.2], [5, 1.4, 2, -32, 3.4, 2.3], [-5.2, 1.2, 0, 34, 3.4, 2.4], [2, 9, 20, -18, 1.8, 1.3], [-2.4, 8.8, 22, 16, 2, 1.4], [5, -2.4, -4, -40, 2, 1.4], [-5, -2.4, -6, 38, 1.8, 1.2]].forEach(([x, z, a, c, H, R], i) => shroom('sh' + i, 'up', [x, 4.2 - (Math.abs(x) > 4.5 ? .8 : 0), z], [a, 0, c], H, R, i));
    /* わき腹のサルノコシカケ */
    both(s => { [[1, 5.4, 2.1], [-1.6, 2.6, 1.6], [.4, -3.8, 2.2], [-2.4, -1, 1.5], [-3, 6.4, 1.3]].forEach(([y, z, R], i) => { const n = 'sk' + s + i; m.bone(n, 'up', s * 6.2, y, z, 0, 0, s * 6); m.by[n].an = [sway('rz', .8, 1.2, i)]; for (let k = 0; k < 3; k++) { const r = R * (1 - k * .25); m.box(n, X(s, 0, r), k * .42, -r, r, .44, r * 2, C[1 + k]); m.box(n, X(s, 0, r * 1.35), k * .42, -r * .6, r * 1.35, .44, r * 1.2, C[1 + k]); } m.box(n, X(s, 0, R * 1.2), -.25, -R * .8, R * 1.2, .28, R * 1.6, gi); m.box(n, X(s, R * .5, R * .4), 1.2, -R * .3, R * .4, .3, R * .5, sp); }); });
    /* 頭：角の間に小さな群れ */
    at('head'); [[-.4, 2.6, -8, 5, 3, 2.5], [1.9, 1.6, -4, -24, 2, 1.5], [-2.4, 2, 0, 26, 1.8, 1.4], [.8, 4.6, 26, -10, 1.3, 1]].forEach(([x, z, a, c, H, R], i) => shroom('hs' + i, 'head', [x, 3.8, z], [a, 0, c], H, R, i + 3)); for (let i = 0; i < 18; i++) { const a = i * 137.5, k = Math.sqrt((i + .5) / 18), S = Math.sin(a * D2R), C = Math.cos(a * D2R); m.bone('hq' + i, 'head', S * k * 3, 3.8, 3 + C * k * 2.4, 0, a); strip(m, 'ht' + i, 'hq' + i, [0, 0, 0], [40 + k * 40, 0, 0], [[1, 1.4], [.9, 1, 26], [.6, .5, 22]], .4, [my, m2, m4], j => [sway('rx', 2 + j * 2, 1.5, i - j * .6)]); }
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); const s = q % 2 ? -1 : 1; shroom('ls' + q, l, [s * 1.9, -5.4 - (q % 3), .4], [0, 0, s * -58], 1.3, 1.1, q); });
  } });

/* ===== ラマ：毛がふくらんで、体ごと雲になる ===== */
def({ id: 'llama', entities: ['llama', 'trader_llama'], models: ['llama', 'trader_llama'], root: 1.15, legs: ['left_front_leg', 14],
  parts: {},
  build(m, at, shed, only, tint) {
    /* 背と腹の雲は、じゅうたんや箱を付けると消える（shed） */
    const E = [.15, .15, .15, .15, .15], mk = (a, sh) => a.map((c, i) => { const x = Mat.lit(c, E[i]); tint.add(x); if (sh) shed.add(x); return x; }), A = mk(['#b4b6c0', '#ccced6', '#e0e2e8', '#f0f1f5', '#ffffff']), B = mk(['#b4b6c1', '#ccced7', '#e0e2e9', '#f0f1f6', '#fffffe'], 1), bl = Mat.soft('#f4b8b8');
    const puff = (list, b, id, M) => list.forEach(([x, y, z, r], i) => { blob(m, id + i, b, [x, y, z], r, M, null, i * 1.3, [0, i * 37 % 45, 0]); m.by[id + i].an = [sway('y', .16, 1.3, i * 1.7), sway('sy', .04, 1.5, i * 1.1)]; });
    at('body'); m.bone('up', 'body', 0, 0, 0, -90);
    puff([[0, 3.6, 2, 5.6], [-3.4, 4, 6.6, 4], [3.2, 4.4, 6, 3.8], [3.6, 4, -3, 4.4], [-3.4, 4.6, -3, 4.2], [0, 7.2, 1, 3.8], [0, 5.6, -7, 3.6], [-6, -.4, 4.6, 3.8], [6, -.4, 4.4, 3.8], [-6.2, -1, -1.2, 4], [6.2, -1, -1, 4], [-5.4, .2, -6, 3.4], [5.4, .2, -6, 3.4], [-4.4, -5.4, 3.4, 3.2], [4.4, -5.4, 3.2, 3.2], [-4.2, -5.8, -3.4, 3.2], [4.2, -5.8, -3.6, 3.2], [0, -6.4, 0, 3.4], [2.6, 8.4, -2, 2.4], [-2.6, 8, 4.4, 2.4], [-6, 2, 1.6, 3], [6, 2, 1.8, 3], [-5.8, -3.6, .8, 3], [5.8, -3.6, .6, 3]], 'up', 'cb', B);
    puff([[0, -2.6, 9.8, 4.2], [0, -.4, -8.8, 3.6], [-1.6, 2, -10.6, 2.5], [1.4, 3.6, -11, 1.9]], 'up', 'ce', A);
    /* 首：前は細く、後ろと横へふくらむ */
    at('head'); puff([[-3.6, 0, 2, 3.2], [3.6, 0, 2, 3.2], [0, .6, -1, 3.8], [0, -.8, 5.4, 3], [-3.4, 4.6, 2, 2.7], [3.4, 4.6, 2, 2.7], [0, 5.4, -.6, 3.2], [0, 4.2, 5.6, 2.4], [-3.4, 8.4, 1.4, 2.3], [3.4, 8.4, 1.4, 2.3], [0, 9.6, -.8, 2.9], [0, 13.4, -.6, 2.7], [-3.6, 11.8, 1, 1.9], [3.6, 11.8, 1, 1.9], [-3.2, 2.4, 4.8, 2.4], [3.2, 2.4, 4.8, 2.4], [-3.3, 6.8, 4.2, 1.9], [3.3, 6.8, 4.2, 1.9]], 'head', 'cn', A);
    /* 頭の上：もこもこの前髪。目と耳は出す */
    puff([[0, 17.4, 3, 2.9], [-1.8, 16.8, 5, 1.8], [1.8, 16.8, 5, 1.8], [0, 19.4, 1.8, 2], [.4, 16.6, 6.4, 1.3]], 'head', 'ch', A); both(s => m.box('head', X(s, 3.9, .3), 10.4, 3.6, .3, 1.2, 1.6, bl));
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); puff([[0, -1.6, 0, 3.2], [(q % 2 ? -.7 : .7), -5, .3, 2.7], [0, -7.6, 0, 2.75]], l, 'cl' + q, A); });
    /* まわりにただよう、ちぎれ雲 */
    at('root'); [[-13, 6, 3, 1.7], [12.6, 9, -4, 1.5], [9, 14, -11, 1.9], [-10.6, 13, -9, 1.3]].forEach(([x, y, z, r], i) => { m.bone('fl' + i, 'root', x, y - 12, z); m.by['fl' + i].an = [sway('y', 1.2, .9, i * 1.8), sway('x', .8, .7, i)]; puff([[0, 0, 0, r], [r * 1.05, -.3, .2, r * .7], [-r, -.35, 0, r * .62]], 'fl' + i, 'fc' + i, A); });
  } });

/* ===== スニッファー：背中が太古の花畑になる ===== */
def({ id: 'sniffer', entities: ['sniffer'], models: ['sniffer'], root: 1.06, legs: ['left_front_leg', 9],
  parts: { head: { s: [1.05, 1.05, 1.05] } },
  build(m, at) {
    const g1 = Mat.soft('#4f8a3c'), g2 = Mat.soft('#69a648'), g3 = Mat.soft('#8cc45c'), g4 = Mat.soft('#3c6e34'), te = Mat.soft('#2f8474'), t2 = Mat.soft('#56b49a'), t3 = Mat.soft('#92dcc0'), P = { o: ['#d8481c', '#f0801e', '#ffbe3c', '#ffe88a'], b: ['#2c5cb4', '#4a8adc', '#84bcf4', '#d0ecff'], p: ['#b83a80', '#e46aa8', '#f8a4cc', '#ffe0ee'], w: ['#c8b8dc', '#e2d6f0', '#f6f0fc', '#ffffff'], y: ['#d89a1c', '#f2c234', '#fde070', '#fff6c0'] }; for (const k in P) P[k] = P[k].map((c, i) => Mat.lit(c, .15)); const cn = Mat.lit('#ffd84a', .5), c2 = Mat.lit('#e89020', .4);
    const leafy = (n, p, pos, ry, rx, L, w, M, ph) => { m.bone(n + 'o', p, ...pos, 0, ry); strip(m, n, n + 'o', [0, 0, .2], [rx, 0, 0], [[L * .28, w * .6], [L * .28, w, 22], [L * .26, w * .8, 24], [L * .2, w * .34, 22]], .34, M, j => [sway('rx', 1.5 + j, 1.4, ph - j * .5)]); };
    /* 花：茎が少し曲がり、花びらが二重に開く。kind = 'cup'(上向き) / 'open'(平たく開く) */
    const bloom = (n, pos, rot, H, k, c, cnt, kind, ph) => { const e = chain(m, n, 'body', pos, rot, [[H * .36, .9 * Math.sqrt(k)], [H * .34, .8 * Math.sqrt(k), rot[0] * -.3, rot[2] * -.3], [H * .32, .7 * Math.sqrt(k), rot[0] * -.3, rot[2] * -.3]], [g4, g1, g2], j => [sway('rx', .9, 1.2, ph - j * .5), sway('rz', .9, 1, ph * 1.6 - j * .5)]), f = n + 'f', M = P[c]; m.bone(f, e, 0, H * .3, 0, rot[0] * .2 + 14, ph * 50); m.by[f].an = [sway('rz', 2, 1.3, ph), sway('sy', .04, 1.8, ph)];
      for (let r = 0; r < (H < 3 ? 1 : 2); r++) for (let i = 0; i < cnt; i++) { const a = (i + r / 2) * 360 / cnt, b = f + r + 'v' + i, q = k * (r ? .78 : 1.1), x0 = kind === 'cup' ? (r ? 14 : 30) : (r ? 42 : 74), bd = kind === 'cup' ? (r ? -6 : -4) : (r ? 4 : 10); m.bone(b, f, 0, 0, 0, 0, a); strip(m, b + 'p', b, [0, .1, .35 * k], [x0, 0, 0], [[1.5 * q, 1.2 * q], [1.6 * q, 2 * q, bd], [1.4 * q, 1.7 * q, bd * 1.6], [.8 * q, .9 * q, bd * 2 + 8]], .3 * k, r ? [M[1], M[2], M[2], M[3]] : [M[0], M[1], M[1], M[2]], j => [sway('rx', 1.5 + j, 1.6, ph + i * .3 - j * .4)]); }
      m.box(f, -.55 * k, 0, -.55 * k, 1.1 * k, 1.1 * k, 1.1 * k, c2); for (let i = 0; i < 5; i++) { const a = i * 72, s = f + 's' + i; m.bone(s, f, 0, .6 * k, 0, 0, a); m.bone(s + 'b', s, 0, 0, .3 * k, 20); m.box(s + 'b', -.09 * k, 0, -.09 * k, .18 * k, 1.5 * k, .18 * k, cn); m.box(s + 'b', -.2 * k, 1.4 * k, -.2 * k, .4 * k, .4 * k, .4 * k, cn); } if (H > 3) for (let i = 0; i < 2; i++) leafy(n + 'l' + i, n + '_' + i, [0, H * .2, 0], ph * 70 + i * 160, 48, 3.6 * k, 1.3 * k, [g1, g2, g2, g3], ph + i); };
    /* 苔の丘：背中のふちまで盛り上がり、わき腹へこぼれる */
    at('body'); [[0, 13.2, 0, 12.8, 20.4, 1.8, g1], [-3.6, 14.4, 8, 8.4, 10.6, 2.2, g2], [4, 14.4, -7.6, 8, 11.4, 2.4, g2], [0, 15.4, 0, 8, 12, 2.2, g1], [-5.6, 14.2, -11, 6, 7.6, 1.9, g1], [5.4, 14.2, 11.4, 6.4, 7, 1.9, g1]].forEach(([x, y, z, a, b, h, c]) => { m.box('body', x - a, y, z - b * .7, a * 2, h, b * 1.4, c); m.box('body', x - a * .72, y + .02, z - b, a * 1.44, h, b * 2, c); m.box('body', x - a * .88, y + .01, z - b * .88, a * 1.76, h, b * 1.76, c); });
    both(s => { for (let i = 0; i < 13; i++) leafy('sd' + s + i, 'body', [s * 12.2, 14.4, 18.6 - i * 3.1], s * 90 + (i % 3 - 1) * 14, 78, 6.5 + (i * 7 % 5) * 1.5, 3.4 + (i % 2), i % 3 ? [g1, g1, g2, g3] : [te, te, t2, t3], i); }); for (let i = 0; i < 6; i++) { leafy('rb' + i, 'body', [(i - 2.5) * 4.2, 14.4, -19.8], 180, 80, 6 + (i % 3) * 1.6, 3.6, [g1, g1, g2, g3], i); }
    /* 大きな花 */
    [[-1.4, 1.4, -4, 3, 11, 2.5, 'o', 7, 'cup'], [6, 9.6, 12, -16, 8, 2, 'p', 6, 'open'], [-7, 9, 12, 18, 7, 1.9, 'b', 6, 'cup'], [6.6, -5.6, -8, -20, 8.4, 2.1, 'b', 7, 'open'], [-7, -6.4, -10, 18, 9, 2.2, 'p', 7, 'open'], [1.4, -13.4, -20, -5, 8, 2, 'y', 6, 'cup'], [0, 15.4, 24, 2, 5.4, 1.7, 'y', 6, 'open'], [9.4, 2, 2, -34, 4.8, 1.5, 'w', 6, 'open'], [-9.6, 1.2, 2, 34, 4.8, 1.5, 'w', 6, 'open'], [-8.4, -14.6, -24, 24, 5, 1.6, 'o', 6, 'cup'], [8.6, -14, -24, -24, 5, 1.6, 'w', 6, 'open'], [9.4, 15, 20, -28, 4, 1.4, 'o', 6, 'cup'], [-9.4, 15.4, 20, 28, 4, 1.4, 'p', 5, 'open']].forEach(([x, z, a, c, H, k, col, cnt, kd], i) => bloom('fw' + i, [x, 15.8 - (Math.abs(x) > 8 ? .8 : 0), z], [a, 0, c], H, k, col, cnt, kd, i));
    /* わき腹：つるが垂れ、そこにも花が咲く。下へ行くほど小さい */
    both(s => { [[14.6, 8.6, 1.7, 'p', 6], [6.4, 9.6, 1.5, 'y', 6], [-3, 7.4, 1.8, 'b', 7], [-12, 9.4, 1.6, 'o', 6], [10.4, 2.6, 1.35, 'w', 6], [1.4, 1.4, 1.4, 'o', 5], [-7.8, 2, 1.4, 'p', 6], [-16.4, 3.4, 1.3, 'y', 5], [16.8, 1, 1.1, 'b', 5]].forEach(([z, y, k, c, cnt], i) => bloom('sf' + s + i, [s * 12, y + (s > 0 ? 0 : (i % 3 - 1) * 1.2), z * s * (s > 0 ? 1 : -1) + (s > 0 ? 0 : 1.6)], [(i % 3 - 1) * 8, 0, s * -74], 1.8 + (i % 2) * .8, k, c, cnt, 'open', i + s * 3));
      for (let i = 0; i < 9; i++) { const z = 17.4 - i * 4.3, cnt = 4 + (i * 5 % 4); let p = 'body'; for (let j = 0; j < cnt; j++) { const n = 'vi' + s + i + 'v' + j; m.bone(n, p, ...(j ? [0, 2.8, 0] : [s * 12.8, 14.6, z]), j ? (j % 2 ? 7 : -7) : 180, 0, j ? 0 : s * 3); m.by[n].an = [sway('rx', .8 + j * .4, 1.2, i - j * .5)]; m.box(n, -.35, 0, -.35, .7, 3, .7, g4); both(q => leafy(n + 'l' + q, n, [0, .8 + (q > 0 ? .9 : 0), 0], q * 90 + s * 40, 62, 2.9, 1.7, j % 2 ? [g1, g2, g2, g3] : [te, t2, t2, t3], i + j)); p = n; } } });
    /* おしり */
    [[-6, 9.6, 1.6, 'b', 6], [5.4, 8.4, 1.7, 'o', 7], [-1, 4.6, 1.5, 'p', 6], [-8, 2.6, 1.2, 'y', 5], [7.4, 1.6, 1.2, 'w', 6]].forEach(([x, y, k, c, cnt], i) => bloom('rf' + i, [x, y, -19.6], [-74, 0, (i % 3 - 1) * 8], 2, k, c, cnt, 'open', i + 5));
    /* シダと、くるりと巻いた若芽 */
    [[3, 4.6], [-4, -2], [-3.4, 13.4], [3.4, -9.6], [-3, -17], [10, 7], [-10.4, 6.6], [10.4, -9.6], [-10.6, -9.4]].forEach(([x, z], q) => { for (let i = 0; i < 6; i++) leafy('fe' + q + 'v' + i, 'body', [x, 16, z], i * 60 + q * 23, 34 + (i % 2) * 14, 6.4 + (i * 5 + q) % 3 * 1.2, 1.7, q % 2 ? [te, t2, t2, t3] : [g4, g1, g2, g3], i + q); });
    [[2.4, 9.6, 1], [-4.6, 4.4, -1], [4.6, -1.4, 1], [-2.4, -9.4, -1], [8, 12, 1]].forEach(([x, z, s], q) => { let p = 'body'; for (let i = 0; i < 12; i++) { const L = i < 4 ? 2.3 : 1.5 - (i - 4) * .08, w = 1.2 - i * .06, n = 'cu' + q + 'v' + i; m.bone(n, p, ...(i ? [0, (i < 5 ? 2.3 : 1.5 - (i - 5) * .08) - .15, 0] : [x, 16, z]), i ? 0 : -6, i ? 0 : q * 50, i < 4 ? s * 3 : s * -(34 + i * 2)); m.by[n].an = [sway('rz', .8, 1.2, q - i * .3)]; m.box(n, -w / 2, 0, -w / 2, w, L, w, i < 5 ? te : i < 9 ? t2 : t3); p = n; } });
    /* 頭：苔と小さな花の冠。耳にはつる */
    at('head'); m.box('head', -5.6, 7.2, 1.2, 11.2, 1, 8.6, g1); m.box('head', -4.2, 7.4, .6, 8.4, 1.3, 9.8, g2); [[-3.6, 6.6, 'p'], [0, 8.2, 'o'], [3.6, 6.6, 'b'], [-2, 3.4, 'w'], [2.4, 3.2, 'y']].forEach(([x, z, c], q) => { const f = 'hf' + q; m.bone(f, 'head', x, 8.5, z, (z - 5) * 6, q * 30, -x * 5); m.box(f, -.5, 0, -.5, 1, .9, 1, cn); for (let i = 0; i < 5; i++) { m.bone(f + i, f, 0, 0, 0, 0, i * 72); strip(m, f + 'p' + i, f + i, [0, .1, .3], [68, 0, 0], [[1.1, 1.2], [1, 1.4, -6], [.6, .7, -6]], .28, [P[c][1], P[c][2], P[c][3]]); } });
    both(s => { const e = side(s) + '_ear'; at(e); for (let i = 0; i < 4; i++) leafy('er' + s + i, e, [s * .9, -1.6 - i * 4, .4 - (i % 2) * 1.2], s * 90 + (i % 2 ? 24 : -24), 128, 3.6, 1.7, [g1, g2, g2, g3], i); });
    for (let i = 0; i < 14; i++) { const a = i * 137.5, R = 5 + (i * 5 % 9), k = .4 + (i % 3) * .15; m.bone('po' + i, 'body', Math.sin(a * D2R) * R, 23 + (i * 7 % 11), Math.cos(a * D2R) * R * 1.5); m.by['po' + i].an = [sway('y', 1.6, 1, i * 1.7), sway('x', 1, .8, i)]; m.box('po' + i, -k / 2, -k / 2, -k / 2, k, k, k, cn); }
  } });

/* ===== アルマジロ：甲羅が大きな渦巻きになって、背中でせり上がる ===== */
def({ id: 'armadillo', entities: ['armadillo'], models: ['armadillo'], root: 1.6, legs: ['left_hind_leg', 3],
  parts: { body: { s: [1.05, 1, 1.05] }, head: { p: [0, 0, -.4], s: [1.2, 1.2, 1.2] }, left_front_leg: { p: [.4, 0, 0], s: [1.35, 1, 1.35] }, right_front_leg: { p: [-.4, 0, 0], s: [1.35, 1, 1.35] }, left_hind_leg: { p: [.4, 0, 0], s: [1.35, 1, 1.35] }, right_hind_leg: { p: [-.4, 0, 0], s: [1.35, 1, 1.35] } },
  build(m, at) {
    const a1 = Mat.soft('#a4604c'), a2 = Mat.soft('#bd7a60'), a3 = Mat.soft('#d49a7c'), a4 = Mat.soft('#ecc4a4'), a0 = Mat.soft('#7c4438'), cl = Mat.horn('#e8d8bc');
    /* 渦：首のうしろから背をおおい、おしりで立ち上がって、内へ内へと巻く。幅も厚みも先ほど細い */
    const sc = ['#a86450', '#b4705a', '#c07c64', '#cc8a70', '#d89a7e', '#e2ac90'].map(c => Mat.scute(c, 2.6)), e0 = Mat.lit('#8a5042', .15), e1 = Mat.lit('#a0604e', .15);
    at('body'); let p = 'body'; const N = 54, LL = []; for (let i = 0; i < N; i++) { const flat = i < 7, u = flat ? 0 : (i - 7) / (N - 8), L = flat ? 1.75 : 1.26 * Math.pow(1 - u, .62) + .46, w = 10 * Math.pow(1 - u, .45) + 2.4, t = 2.5 * Math.pow(1 - u, .8) + .8, n = 'sp' + i; LL.push(L); m.bone(n, p, ...(i ? [0, LL[i - 1] - .06, 0] : [0, 6.6, 10.2]), i ? (flat ? 1.6 : 13 + u * 11) : -90, 0, 0); if (i > 9) m.by[n].an = [sway('rx', .1, 1.2, i * -.1)];
      /* 断面は丸いかまぼこ形（外側 -Z と内側 +Z の両方へふくらむ）。継ぎ目が出ないように次の節へ深く重ねる */
      const M = sc[Math.min(5, Math.floor(u * 4.2) + (i % 4 === 3 ? 1 : 0))], O = L + .75; [[1, .46], [.92, .7], [.78, .88], [.56, 1]].forEach(([kw, kt], q) => m.box(n, -w * kw / 2, 0, -t * kt / 2, w * kw, O, t * kt, q ? M : i % 4 === 3 ? e1 : e0)); p = n; }
    /* わき：帯の続きが、うろこのように重なって下りる */
    both(s => { for (let i = 0; i < 6; i++) { const z = 9 - i * 2, k = 1 + Math.sin(i / 5 * Math.PI) * .25; plate(m, 'sd' + s + i, 'body', [s * 4, 6.6, z], [0, 0, s * (-128 - (i % 2) * 3)], [[2.4 * k, .9, 2.5], [2.3 * k, .8, 2.4, 0, s * -30], [1.7 * k, .6, 1.8, 0, s * -16], [.9, .4, 1, 0, s * -6]], [i % 2 ? a1 : a2, i % 2 ? a2 : a3, a3, a4]); } });
    /* 頭の盾 */
    at('head_cube'); [[0, 2.6, 1.7, .5], [.2, 2, 1.2, .9]].forEach(([y, w, h, z], i) => m.box('head_cube', -w / 2 - .3, .9 - i * 1.2 - h * .4, .8, w + .6, h, .6, i ? a3 : a2)); m.box('head_cube', -1.1, -1.9, .8, 2.2, 1, .5, a4);
    /* しっぽ：輪の重なり */
    at('tail'); { let q = 'tail'; [[2, 1.9], [2, 1.6], [1.9, 1.3], [1.8, 1], [1.6, .7], [1.2, .4]].forEach(([L, w], i) => { const n = 'ta' + i; m.bone(n, q, 0, i ? [0, 2, 2, 1.9, 1.8, 1.6][i] - .15 : .2, i ? 0 : -.6, i ? 9 : 186); m.by[n].an = [sway('rz', 3 + i, 1.7, i * -.6)]; m.box(n, -w / 2, 0, -w / 2, w, L, w, i % 2 ? a1 : a2); m.box(n, -w / 2 - .15, L * .62, -w / 2 - .15, w + .3, L * .3, w + .3, a4); q = n; }); }
    both(s => ['front', 'hind'].forEach((f, k) => { const l = side(s) + '_' + f + '_leg'; at(l); for (let i = 0; i < 3; i++) chain(m, 'cw' + s + k + i, l, [(i - 1) * .7, -2.5, .8], [100, 0, (i - 1) * -10], [[1.1, .55], [.9, .3, 26]], [cl]); }));
  } });

/* ===== フグ：とげが巨大な星のように突き出す（メガ形態では、いつも一番ふくらんだ姿） ===== */
def({ id: 'pufferfish', entities: ['pufferfish'], models: ['pufferfish_big'], root: 1.7, legs: null, lift: 6,
  parts: { body: { s: [1.05, 1.05, 1.05] }, left_blue_fin: { s: [.05, .05, .05] }, right_blue_fin: { s: [.05, .05, .05] } },
  build(m, at) {
    const y1 = Mat.soft('#e09a1c'), y2 = Mat.soft('#f2b830'), y3 = Mat.soft('#fbd768'), wh = Mat.soft('#fff6dc'), or = Mat.soft('#c8701a'), w1 = Mat.soft('#efe6cc'), w2 = Mat.soft('#fffaf0'), b1 = Mat.soft('#2f86b8'), b2 = Mat.soft('#58b4dc'), b3 = Mat.soft('#a4e0f4');
    at('body');
    /* 体：顔の面を残して、ほかの面を丸くふくらませる */
    [[3.3, .9], [2.3, 1.5]].forEach(([a, h], i) => { m.box('body', -a, 8, -a, a * 2, h, a * 2, i ? y2 : y1); m.box('body', -a, -h, -a, a * 2, h, a * 2, i ? w2 : w1); m.box('body', -a, 4 - a, -4 - h, a * 2, a * 2, h, i ? y2 : y1); both(s => m.box('body', X(s, 4, h), 4 - a, -a, h, a * 2, a * 2, i ? y3 : y2)); });
    /* とげ：星の角になる大きな八本 + 全方位の中小 */
    const spike = (n, d, L, w, M, ph) => { const l = Math.hypot(...d), [x, y, z] = d.map(v => v / l), R = 4 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) * .9; m.bone(n, 'body', x * R, 4 + y * R, z * R, 0, Math.atan2(x, z) / D2R); m.by[n].an = [sway('sx', .05, 2, ph), sway('sy', .05, 2, ph), sway('sz', .05, 2, ph)]; chain(m, n + 'k', n, [0, 0, 0], [Math.acos(y) / D2R, 0, 0], Array.from({ length: 11 }, (_, i) => [L / 10 + .1, w * (1.12 - i * .1)]), M); };
    const Y = ['#d08418', '#d88e1c', '#e09820', '#e7a226', '#edac2e', '#f2b63a', '#f6c04a', '#f9cb62', '#fbd884', '#fde8b4', '#fff6dc'].map(c => Mat.lit(c, .15)), W = ['#d8cba8', '#ddd1b0', '#e2d7b9', '#e7ddc3', '#ebe3cc', '#efe8d5', '#f3eddd', '#f6f1e4', '#f9f5eb', '#fcf9f2', '#ffffff'].map(c => Mat.lit(c, .15)); for (let i = 0; i < 8; i++) { const a = i * 45 * D2R, y = Math.cos(a); spike('st' + i, [Math.sin(a), y, -.08], i % 2 ? 11 : 14, i % 2 ? 3 : i % 4 ? 2.6 : 3.6, y < -.5 ? W : Y, i); }
    for (let i = 0, k = 0; i < 40; i++) { const y = 1 - (i + .5) / 20, a = i * 137.5 * D2R, r = Math.sqrt(1 - y * y), x = Math.sin(a) * r, z = Math.cos(a) * r; if (z > .3 || Math.abs(z) < .2) continue; spike('sm' + k++, [x, y, z], 5.6 + (i * 7 % 5) * .9, 2 + (i % 3) * .25, y < -.35 ? W : Y, i); }
    /* 顔のわきと下だけに短いとげ。目とひたいは空ける */
    [80, 112, 145, 180, 215, 248, 280].forEach((d, i) => { const a = d * D2R; spike('fc' + i, [Math.sin(a), Math.cos(a), .55], 3.6 + (i % 2) * 1.2, 1.5, Math.cos(a) < -.4 ? W : Y, i); });
    /* ひれと尾：青い波形 */
    both(s => { for (let i = 0; i < 4; i++) strip(m, 'fn' + s + i, 'body', [s * 4.8, 4.6 - i * .7, 2.2 - i * .4], [-34 - i * 8, 0, s * (-66 - i * 17)], [[2, 1.4], [2.4, 1.9, 4], [1.8, 1.4, 5], [1, .7, 6]], .4, [b1, b2, b2, b3], j => [sway('rx', 6 + j * 4, 3.4, i * -.5 - j * .5)]); });
    for (let i = 0; i < 5; i++) strip(m, 'tl' + i, 'body', [0, 4 + (i - 2) * .6, -5], [-90 + (i - 2) * 13, 0, 0], [[2.6, .5], [2.6, .5], [2.4, .4], [1.4, .3]], 2.1 - Math.abs(i - 2) * .15, [b1, b2, b2, b3], j => [sway('rz', 6 + j * 4, 3, j * -.6)]);
  } });

/* ふちからあふれて垂れる流れ。[中心x, 中心z, 半幅x, 半幅z] の四角いふちに沿って並び、先は丸いしずく */
function ooze(m, id, p, [cx, cz, hx, hz], top, n, len, w, M, ph = 0, skip) { for (let i = 0; i < n; i++) { const a = (i + .37 * ph) * 360 / n, S = Math.sin(a * D2R), C = Math.cos(a * D2R), sx = Math.max(-1, Math.min(1, S * 1.42)), sz = Math.max(-1, Math.min(1, C * 1.42)); if (skip && skip(sx, sz)) continue; const ry = Math.abs(sx) >= 1 ? Math.sign(sx) * 90 : sz > 0 ? 0 : 180, h = ((i * 7 + ph * 3) % 6) / 5, L = len * (.35 + h * .75), W = w * (.75 + ((i * 5 + ph) % 4) * .17), b = id + i; m.bone(b + 'o', p, cx + sx * hx, top, cz + sz * hz, 0, ry); strip(m, b, b + 'o', [0, 0, -.6 - (i % 3) * .5], [88 - (i % 2) * 8, 0, (i * 3 % 5 - 2) * 3], [[1.1 + (i % 3) * .5, W * 1.9], [.9, W * 2, 40], [L * .36, W * 1.9, 46], [L * .22, W * 1.35, 2], [L * .24, W * .62], [L * .18, W * .4], [W * .7, W * .8], [W * .4, W * .5]], .7, M[i % M.length], j => [sway('rx', .5 + j * .4, 1.3, i - j * .4), sway('sy', j > 1 ? .04 : 0, 1.2, i)]); if (i % 3 === 0) { m.box(b + '_2', -W * .3, L * .06, .3, W * .22, L * .28, .2, M.hi); m.box(b + '_3', -W * .1, 0, .3, W * .16, L * .16, .2, M.hi); } } }
/* 枝：曲がりながら伸び、先で二、三本に分かれる。葉は leaf(骨, 番号) */
function bough(m, n, p, pos, rot, L, w, d, M, leaf, k = 0) { const q = (k * 7 + n.length * 3) % 5 - 2, e = chain(m, n, p, pos, rot, [[L * .36, w], [L * .36, w * .84, q * 5, 7 - k % 3 * 7], [L * .34, w * .7, -q * 6, k % 2 ? 9 : -9]], M, j => [sway('rx', .5 + (2 - d) * .5, 1.1, k - j * .4), sway('rz', .5 + (2 - d) * .5, .9, k * 1.7 - j * .4)]); if (d <= 0) { leaf(e, k, L * .34); return; } [[26, 30], [-32, 8], [8, -36]].slice(0, d > 1 ? 3 : 2 + k % 2).forEach(([a, c], i) => bough(m, n + 'abc'[i], i === 1 ? n + '_1' : e, [0, L * (i === 1 ? .3 : .3), 0], [a + q * 5, k * 40, c - q * 4], L * (.76 - i * .06), w * .62, d - 1, M, leaf, k * 3 + i + 1)); }

/* ===== ブリーズ：体を支える風が、大きな竜巻になって渦を巻く ===== */
def({ id: 'breeze', entities: ['breeze'], models: ['breeze'], root: 1.2, legs: null, lift: 10,
  parts: { head: { s: [1.15, 1.15, 1.15] }, rods: { s: [1.5, 1.35, 1.5] } },
  build(m, at) {
    const D = [['#8f9ad6', '#c4ccf4', .5], ['#a9b4e6', '#dfe6fd', .4], ['#c6d0f4', '#f6f9ff', .28]].map(a => Mat.dust(...a, .15)), P = ['#7f8bcc', '#9ea9e2', '#c3ccf4', '#e6ecff', '#ffffff'].map(c => Mat.lit(c, .15)), cl = ['#aab4e0', '#c8d0f0', '#e2e8fb', '#ffffff'].map(c => Mat.lit(c, .15)), lf = Mat.soft('#7fae5c'), l2 = Mat.soft('#a8cc72');
    /* 風の霧：速さの違う三重のじょうご。上へ行くほど大きく開く */
    const bowl = y => 2.2 + y * .3 + Math.pow(y / 25, 2.6) * 6.6;
    at('root'); [[0, 170, 0], [1, 115, 2], [2, 75, 4.4]].forEach(([l, sp, dr]) => { const b = 'fn' + l; m.bone(b, 'root', 0, -32, 0); m.by[b].an = [spin('ry', sp)]; [[0, 6.4], [5.6, 6.4], [11.2, 6.4], [17, 6.4]].forEach(([y, h], k) => { const R0 = bowl(y) + dr, R1 = bowl(y + h) + dr, R = (R0 + R1) / 2, tilt = Math.atan((R1 - R0) / h) / D2R, H = Math.hypot(R1 - R0, h); for (let i = 0; i < 14; i++) { const a = i * 360 / 14 + k * 13 + l * 8, n = b + 'k' + k + 'v' + i, w = 2 * R1 * Math.tan(Math.PI / 14) + .5; m.bone(n, b, Math.sin(a * D2R) * R, y + h / 2, Math.cos(a * D2R) * R, tilt, a, 0); m.box(n, -w / 2, -H / 2 - .3, 0, w, H + .6 + (i * 5 % 3) * .7, 0, D[l]); } }); });
    /* 渦の筋：長い弧が巻き上がり、ふちからはみ出して流れる。両端は細い */
    const arc = (n, p, a0, y0, dr, span, rise, H, M) => { const c = Math.round(span / 13); for (let i = 0; i < c; i++) { const t = (i + .5) / c, y = y0 + i * rise, R = bowl(Math.min(25, y)) + dr + t * 1.6, a = a0 + i * 13, h = Math.max(.12, Math.sin(Math.PI * Math.pow(t, .8)) * H), w = R * 13 * D2R * 1.12, b = n + 'v' + i; m.bone(b, p, Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, 0, a, Math.atan(rise / (R * 13 * D2R)) / D2R); m.box(b, -w / 2, -h / 2, -h * .3, w, h, h * .6, M); } };
    for (let q = 0; q < 26; q++) arc('ar' + q, q % 3 ? 'fn0' : 'fn1', q * 137.5, .4 + q * .84, .4 + (q * 7 % 5) * .5, 90 + (q * 5 % 5) * 26, .34 + (q % 4) * .1, .5 + (q * 11 % 5) * .22, P[1 + q % 4]);
    /* 頭のまわりをめぐる大きな風。顔の前は低く通る */
    m.bone('hi', 'root', 0, -32, 0, 14, 0, 4); m.bone('hs', 'hi', 0, 0, 0); m.by.hs.an = [spin('ry', 95)]; for (let q = 0; q < 11; q++) arc('hr' + q, 'hs', q * 137.5, 22.6 + (q % 4) * 1.5, .8 + (q * 3 % 5) * .8, 70 + (q % 3) * 24, .3, .8 + (q % 3) * .4, P[2 + q % 3]);
    /* ふちで千切れる雲 */
    m.bone('cr', 'root', 0, -32, 0); m.by.cr.an = [spin('ry', 60)]; for (let i = 0; i < 9; i++) { const a = i * 40 + (i % 3) * 8, R = 13.6 + (i % 3) * 1.3, r = 1.5 + (i * 5 % 4) * .45; blob(m, 'cb' + i, 'cr', [Math.sin(a * D2R) * R, 22 + (i % 3) * 1.1, Math.cos(a * D2R) * R], r, cl, null, i); blob(m, 'cc' + i, 'cr', [Math.sin((a - 8) * D2R) * R, 21.6 + (i % 3) * 1.1, Math.cos((a - 8) * D2R) * R], r * .66, cl, null, i); }
    /* 巻き上げられた葉 */
    for (let i = 0; i < 12; i++) { const a = i * 137.5, y = 2 + (i * 5 % 12) * 2.1, R = bowl(Math.min(25, y)) + 3, n = 'lf' + i; m.bone(n, i % 2 ? 'fn1' : 'hs', Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, i * 50, a, i * 30); m.by[n].an = [spin('rx', 160 + i * 14)]; m.box(n, -.5, -.7, -.08, 1, 1.4, .16, i % 2 ? lf : l2); }
    /* 頭：後ろへ巻き上がる風の髪 */
    at('head'); for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1; plate(m, 'hd' + i, 'head', [(i - 2) * 1.5, 7.4, .8 - Math.abs(i - 2) * .7], [-26 - Math.abs(i - 2) * 9, 0, (i - 2) * -13], [[3, 2.4, 1.5], [3, 2, 1.3, -20], [2.6, 1.5, 1, -30], [2, 1, .8, -42], [1.4, .6, .5, -46]], [P[0], P[1], P[2], P[3], P[4]], j => [sway('rx', 3 + j * 2, 2.6, i - j * .6), sway('rz', 2 + j, 2, i * s - j * .6)]); }
  } });

/* ===== クリーキング：枝が大樹のように広がり、淡い葉と苔が垂れる ===== */
def({ id: 'creaking', entities: ['creaking'], models: ['creaking'], root: 1.08, legs: ['left_leg', 16],
  parts: { left_leg: { s: [1.25, 1, 1.25] }, right_leg: { s: [1.25, 1, 1.25] } },
  build(m, at) {
    const b0 = Mat.wood('#4c4543'), b1 = Mat.wood('#5e5653'), b2 = Mat.wood('#746a66'), l1 = Mat.lit('#7f8d7e', .15), l2 = Mat.lit('#98a694', .15), l3 = Mat.lit('#b9c4b0', .15), l4 = Mat.lit('#d2dac6', .15), ms = Mat.soft('#a3aca0'), m2 = Mat.soft('#c6cdbf'), rs = Mat.lit('#ff7d1c', .6), r2 = Mat.lit('#ffb648', .8), M = [b0, b1, b2];
    /* 葉のかたまり：平たい葉を何枚も重ね、苔を一筋垂らす */
    const leaf = (b, k, L) => { m.bone(b + 'lf', b, 0, L * .9, 0, k * 17 % 40 - 20, k * 50, k * 23 % 40 - 20); for (let i = 0; i < 9; i++) { const a = i * 137.5, u = 1 - i / 8 * 1.5, q = Math.sqrt(Math.max(0, 1 - u * u)), n = b + 'lf' + i, R = 2.6 + (k * 5 % 3) * .4; m.bone(n, b + 'lf', Math.sin(a * D2R) * q * R, u * R * .7, Math.cos(a * D2R) * q * R, 0, a); strip(m, n + 's', n, [0, 0, -.6], [58 + (1 - u) * 34, 0, (i % 3 - 1) * 10], [[1.5, 1.8], [1.6, 2.5, 14], [1.3, 1.6, 20], [.8, .6, 18]], .3, [l1, i % 2 ? l1 : l2, l3, l4], j => [sway('rx', 1.5 + j * 1.2, 1.5, k + i - j * .5)]); } };
    at('head'); [[-1.6, 12.2, 0, -6, 0, 24, 13, 2.8, 2], [1.7, 12.4, -.4, 4, 0, -14, 14.6, 3, 2], [0, 12.6, -1.6, -38, 0, 4, 12, 2.5, 1], [2.8, 9.6, -.6, -10, 0, -52, 14, 2.5, 2], [-2.8, 9.2, -.6, -8, 0, 58, 12.6, 2.4, 1], [.2, 12.4, 1.6, 30, 0, -4, 9.6, 2, 1]].forEach(([x, y, z, a, b, c, L, w, d], i) => bough(m, 'hb' + i, 'head', [x, y, z], [a, b, c], L, w, d, M, leaf, i + 1));
    at('body'); [[4.6, 1.6, -1, -18, -46, 15, 2.9, 2], [-4.6, 2.6, -1, -26, 46, 13, 2.7, 1], [1, 1, -2.4, -58, -14, 12, 2.4, 1], [-2.4, -2, -2.4, -76, 26, 7, 1.9, 0]].forEach(([x, y, z, a, c, L, w, d], i) => bough(m, 'bb' + i, 'body', [x, y, z], [a, 0, c], L, w, d, M, leaf, i * 2 + 3));
    /* 幹に絡む根と、割れ目ににじむ樹脂 */
    [[1, -1, 2.9, 7, 12], [4.2, -2.4, 2.8, 6, -10], [-3.4, 1.4, 2.9, 5, 16], [2.6, -6, 2.9, 4, -4]].forEach(([x, y, z, L, c], i) => chain(m, 'rt' + i, 'body', [x, y + 2, z - .7], [172, 0, c], [[L * .4, 1.7], [L * .36, 1.3, 6, -14], [L * .3, .8, 8, 16]], [b1, b2, b0])); [[2.2, -3.4, 1.9, 1, 2.2], [-2.6, -.4, 1.9, .9, 1.8], [4.4, -6.6, 1.9, .8, 1.5], [.9, -8.4, 1.9, .7, 1.2]].forEach(([x, y, z, w, h], i) => { m.box('body', x - w / 2, y - h, z, w, h, .7, rs); m.box('body', x - w * .3, y - h * .8, z + .5, w * .6, h * .5, .4, r2); });
    /* 腕：先が長い小枝の指に分かれる。途中からも葉枝 */
    both(s => { const a = side(s) + '_arm', y = s > 0 ? -18.6 : -23, x = s > 0 ? 1.5 : -.5; at(a); for (let i = 0; i < 4; i++) chain(m, 'fg' + s + i, a, [x + (i - 1.5) * .8, y + .6, (i % 2) * .8 - .4], [170 - (i % 2) * 16, 0, (i - 1.5) * -14], [[3, 1.1], [3, .8, -10, (i - 1.5) * -6], [2.6, .45, -12]], [b1, b2, b2]); bough(m, 'ab' + s, a, [x + s * 1, y * .45, 0], [-16, 0, s * -58], 5.6, 1.4, 1, M, leaf, s + 6); for (let i = 0; i < 4; i++) strip(m, 'am' + s + i, a, [x + (i % 2 ? .9 : -.9), -2 - i * 3.4, 1.2 - (i >> 1) * 2.4], [178, i * 60, 0], [[2, 1.2], [2.2, 1, 3], [1.6, .6, 3]], .35, [ms, ms, m2], j => [sway('rx', 3 + j * 2, 1.4, i - j * .6)]); });
    /* 足：地面をつかむ根 */
    both(s => { const l = side(s) + '_leg', x = s > 0 ? 0 : -1.5, y = s > 0 ? -15.4 : -16.8; at(l); for (let i = 0; i < 6; i++) { const a = i * 60 + 15, L = 4 + (i * 5 % 3) * 1.2, n = 'rf' + s + i; m.bone(n, l, x, y + 1.6, 0, 0, a); chain(m, n + 'c', n, [0, 0, .7], [112, 0, 0], [[L * .45, 1.6], [L * .4, 1.1, -14, i % 2 ? 14 : -14], [L * .35, .6, -4]], M); } for (let i = 0; i < 3; i++) chain(m, 'tw' + s + i, l, [x + s * 1, -4 - i * 3.6, 0], [i * 20 - 20, 0, s * (-52 - i * 12)], [[2, .8], [1.8, .5, 0, s * 16]], [b1, b2]); });
  } });

/* ===== ヴィンディケーター：斧が体より大きくなる。ふだんは背負い、襲うときは手に持つ ===== */
def({ id: 'vindicator', entities: ['vindicator'], models: ['vindicator'], root: 1.16, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.2, -.7], s: [1.06, 1.06, 1.06] }, body: { s: [1.3, 1, 1.3] }, arms: { s: [1.22, 1.1, 1.2] }, right_arm: { p: [-1.6, 0, 0], s: [1.45, 1.1, 1.45] }, left_arm: { p: [1.6, 0, 0], s: [1.45, 1.1, 1.45] }, right_leg: { p: [-.5, 0, 0], s: [1.25, 1, 1.25] }, left_leg: { p: [.5, 0, 0], s: [1.25, 1, 1.25] } },
  build(m, at, shed, only) {
    const set = (d, to) => { const h = c => '#' + (parseInt(c.slice(1), 16) + d).toString(16).padStart(6, '0'), o = { s1: Mat.lit(h('#7a858d'), .15), s2: Mat.rock(h('#5e686f')), s3: Mat.lit(h('#a3afb7'), .15), ed: Mat.lit(h('#f0f5f8'), .15), wd: Mat.wood(h('#5a3f2a')), w2: Mat.wood(h('#74543a')), lt: Mat.soft(h('#3c2a22')), gm: Mat.lit(h('#2fd67a'), .6), g2: Mat.lit(h('#b4ffd2'), .8), rd: Mat.soft(h('#8e2a2a')) }; for (const k in o) to.add(o[k]); return o; };
    /* 大斧：柄は +Y、刃は +Z へ開く三日月。刃こぼれと、柄に巻いた革と布 */
    const axe = (n, p, pos, rot, o, k) => { m.bone(n, p, ...pos, ...rot); chain(m, n + 'h', n, [0, -7 * k, 0], [0, 0, 0], [[8 * k, 1.7 * k], [9 * k, 1.5 * k, 3], [9 * k, 1.6 * k, -5], [7 * k, 1.9 * k, 3]], [o.wd, o.w2, o.wd, o.w2]); m.box(n, -1.2 * k, -7.8 * k, -1.2 * k, 2.4 * k, 1.8 * k, 2.4 * k, o.s2); [[-3, 1.1], [-.6, .8], [1.6, 1.2], [4, .8]].forEach(([y, h], i) => { m.bone(n + 'w' + i, n, 0, y * k, 0, i % 2 ? 9 : -9); m.box(n + 'w' + i, -1.15 * k, 0, -1.15 * k, 2.3 * k, h * k, 2.3 * k, o.lt); });
      const c = 18 * k, Q = 17; for (let i = -Q; i <= Q; i++) { const t = Math.abs(i) / Q, y = c + i * .72 * k, z1 = (13.8 - t * t * 2.2) * k, z0 = (t < .3 ? 1 : 1 + Math.pow((t - .3) / .7, .75) * 9.6) * k, h = .76 * k, q = z1 - z0, e = Math.min(1.7 * k, q * .75); m.box(n, -.95 * k, y - h / 2, z0, 1.9 * k, h, Math.max(.2, (q - e) * .55), o.s1); m.box(n, -.62 * k, y - h / 2, z0, 1.24 * k, h, q - e, o.s3); m.box(n, -.26 * k, y - h / 2, z1 - e - .1, .52 * k, h, e + .1, o.ed); }
      m.box(n, -1.7 * k, c - 3.4 * k, -1.9 * k, 3.4 * k, 6.8 * k, 4.2 * k, o.s2); m.box(n, -1.9 * k, c - 1.7 * k, -1 * k, 3.8 * k, 3.4 * k, 2.6 * k, o.gm); m.box(n, -2 * k, c - .2 * k, -.4 * k, 4 * k, 1.1 * k, 1 * k, o.g2); chain(m, n + 's', n, [0, c, -1.4 * k], [-94, 0, 0], [[3 * k, 3 * k], [2.8 * k, 2.1 * k, 8], [2.4 * k, 1 * k, 10]], [o.s2, o.s1, o.s3]);
      for (let i = 0; i < 3; i++) strip(m, n + 'r' + i, n, [(i - 1) * .5 * k, 12.4 * k, -.8 * k], [-150 - i * 12, 0, (i - 1) * 16], [[2.6 * k, 1.5 * k], [2.4 * k, 1.2 * k, -10], [1.8 * k, .6 * k, -10]], .3, [o.rd], j => [sway('rx', 4 + j * 2, 1.8, i - j * .6)]); };
    at('body'); axe('ab', 'body', [-4.4, -8.8, -5.2], [0, 90, -27], set(0, shed), .98); at('right_arm'); axe('ah', 'right_arm', [-1, -9.2, 1], [76, 0, 0], set(1, only), .98);
    /* 体：斧を支える革帯と、毛皮の肩 */
    at('body'); const l1 = Mat.soft('#4a332a'), l2 = Mat.soft('#64463a'), f1 = Mat.soft('#5a5550'), f2 = Mat.soft('#7d766e'), f3 = Mat.soft('#a49c92'), br = Mat.soft('#231c1c'), ey = Mat.glow('#ff5a3a'), ir = Mat.soft('#a4aeb4'); m.bone('bl', 'body', 0, -5.6, 0, 0, 0, 34); m.box('bl', -6.4, -1, -3.3, 12.8, 1.9, 6.6, l1); m.box('bl', -.9, -1.2, 3.1, 2.2, 2.3, .6, ir); m.box('body', -4.4, -12.4, -3.4, 8.8, 1.7, 6.8, l2); m.box('body', -1.2, -12.7, 3.2, 2.4, 2.2, .6, ir);
    for (let r = 0; r < 2; r++) for (let i = 0; i < 15; i++) { const a = i * 24 + r * 12, S = Math.sin(a * D2R), C = Math.cos(a * D2R); if (r && C > .7) continue; chain(m, 'fu' + r + i, 'body', [S * 3.8, .1 - r * .8, C * 2.7], [C * 112, 0, S * -112], [[2, 2], [1.9, 1.5, C * 16, S * -16], [1.4 + (i % 3) * .3, .7, C * 10, S * -10]], [f1, r ? f2 : f1, f3], j => [sway('rx', 1.6, 1.5, i + j * -.6)]); }
    for (let i = 0; i < 9; i++) { const a = i * 40 + 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R); m.bone('sk' + i, 'body', S * 4, -12.4, C * 3.1, 0, a); strip(m, 'sl' + i, 'sk' + i, [0, 0, .1], [172, 0, 0], [[3, 2.7], [2.6, 2.4, -3], [1.8 + (i % 3) * .5, 1.5, -4]], .45, [l1, i % 2 ? l1 : l2, l2], j => [sway('rx', 1.5 + j, 1.5, i - j * .6)]); }
    at('head'); both(s => { m.bone('bw' + s, 'head', s * 1.9, 4.9, 4, 0, 0, s * 24); m.box('bw' + s, -2.2, -.5, 0, 4.4, 1.2, .8, br); m.box('head', X(s, 1, 1.8), 3.2, 3.98, 1.8, .9, .16, ey); });
  } });

/* ===== エヴォーカー：ローブのすそが裂けて、牙の群れになる ===== */
def({ id: 'evoker', entities: ['evoker'], models: ['evoker'], root: 1.16, legs: ['right_leg', 12], lift: 1,
  parts: { head: { p: [0, -.3, -.4], s: [1.08, 1.08, 1.08] }, body: { s: [1.16, 1, 1.16] }, arms: { s: [1.12, 1.05, 1.12] }, right_arm: { p: [-.8, 0, 0], s: [1.2, 1.1, 1.2] }, left_arm: { p: [.8, 0, 0], s: [1.2, 1.1, 1.2] } },
  build(m, at) {
    const c0 = Mat.cloth('#1f1d24'), c1 = Mat.cloth('#2d2a33'), c2 = Mat.cloth('#413c48'), gd = Mat.gold('#d9a52e'), g2 = Mat.gold('#f4cf62'), b1 = Mat.soft('#a89878'), b2 = Mat.soft('#cdbf9c'), b3 = Mat.soft('#efe6ca'), th = Mat.soft('#fffaf0'), rd = Mat.soft('#6e1c28'), r2 = Mat.lit('#c02c40', .4), ey = Mat.glow('#b8ffdc'), br = Mat.soft('#2a2424');
    /* 反り返る牙 */
    const fang = (n, b, pos, rot, k, ph) => chain(m, n, b, pos, rot, [[1.5 * k, 1.5 * k], [1.5 * k, 1.25 * k, -12], [1.4 * k, .9 * k, -17], [1.2 * k, .5 * k, -20], [.7 * k, .24 * k, -18]], [b1, b2, b3, th, th], j => [sway('rx', 1.2 + j * .8, 2, ph - j * .4)]);
    /* ローブのすそ：重なり合う布が一周つながって広がり、ふちの全部が牙になる。下の段ほど大きい */
    at('body'); [['ta', 12, -8.6, 3.7, 2.8, [[2.8, 3], [2.6, 3.2, -12], [2, 3.2, -18]], 150, .8], ['tb', 15, -10.8, 3.8, 2.9, [[3.2, 3], [3.2, 3.5, -7], [3, 3.9, -12], [2.4, 4, -18]], 160, 1.24]].forEach(([id, cnt, y, rx, rz, segs, tilt, k], t) => { for (let i = 0; i < cnt; i++) { const a = (i + t * .5) * 360 / cnt, S = Math.sin(a * D2R), C = Math.cos(a * D2R), n = id + i; m.bone(n, 'body', S * rx, y, C * rz, 0, a); let p = n; segs.forEach(([L, w, x = 0], j) => { const b = n + '_' + j; m.bone(b, p, 0, j ? segs[j - 1][0] - .3 : 0, 0, j ? x : tilt - (i % 2) * 5); m.by[b].an = [sway('rx', .9 + j * .8, 1.4, i * .8 - j * .5)]; m.box(b, -w / 2, 0, -.3 - (i % 2) * .08, w, L, .6 + (i % 2) * .16, j > 1 ? c2 : t ? c1 : c0); m.box(b, -.16, .1, .3, .32, L - .2, .2, gd); p = b; }); const [L, w] = segs[segs.length - 1]; m.box(p, -w / 2, L - .5, -.5, w, .55, 1, gd); [-1, 0, 1].forEach(q => fang(n + 'f' + (q + 1), p, [q * w * .33, L - .3, 0], [q ? 6 : -4, 0, q * -9], k * (q ? .84 : 1.12), i + q)); } });
    /* 足元から突き出す牙。すその布に混じる */
    at('root'); for (let i = 0; i < 14; i++) { const a = i * 137.5, R = 3.4 + (i % 4) * 1.4, L = 2.6 + (i * 5 % 4) * .8, n = 'gr' + i; m.bone(n, 'root', Math.sin(a * D2R) * R, -25, Math.cos(a * D2R) * R, 0, a); chain(m, n + 'c', n, [0, 0, 0], [18, 0, 0], [[L * .4, 1.3], [L * .36, .9, -14], [L * .3, .45, -16]], [b1, b2, th]); }
    /* 肩の金のえり：布が重なり、小さな牙のふちどり */
    at('body'); for (let i = 0; i < 14; i++) { const a = i * 360 / 14, S = Math.sin(a * D2R), C = Math.cos(a * D2R), n = 'co' + i; m.bone(n, 'body', S * 3.6, .2, C * 2.7, 0, a); strip(m, n + 's', n, [0, 0, -.2], [104, 0, 0], [[2, 2.1], [1.9, 1.9, 34], [.6, 2]], .5, [c1, c2, gd]); chain(m, n + 't', n + 's_2', [0, .3, 0], [i % 2 ? 0 : 10, 0, 0], [[1 + (i % 3) * .3, 1.1], [.9, .75, -10], [.7, .35, -10]], [b2, b3, th]); }
    /* 胸から腹へ：ローブの合わせ目にも牙がかみ合う。そで口にも並ぶ */
    for (let i = 0; i < 7; i++) both(s => { const n = 'cf' + s + i; m.bone(n, 'body', s * 1.3, -1.6 - i * 1.5 - (s > 0 ? .7 : 0), 3.05, 0, 0, s * 82); m.box(n, -.42, 0, -.15, .84, .8, .55, b2); m.box(n, -.22, .7, -.1, .44, .8, .4, th); });
    at('arms'); for (let i = 0; i < 7; i++) { const x = -3.4 + i * 1.13; m.bone('af' + i, 'arms', x, -6, 1.2, 168 - (i % 2) * 12); m.box('af' + i, -.42, 0, -.36, .84, .9 + (i % 3) * .2, .72, b2); m.box('af' + i, -.22, .8, -.2, .44, .9 + (i % 3) * .2, .4, th); }
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 10; i++) { const q = i * 36, S = Math.sin(q * D2R), C = Math.cos(q * D2R), n = 'sf' + s + i; m.bone(n, a, s + S * 1.9, -9.4, C * 1.9, 0, q); chain(m, n + 'c', n, [0, 0, 0], [158, 0, 0], [[1.1, 1], [1, .7, 8], [.8, .3, 8]], [b2, b3, th]); } });
    at('head'); both(s => { m.bone('bw' + s, 'head', s * 1.9, 5, 4, 0, 0, s * 16); m.box('bw' + s, -2, -.4, 0, 4, .9, .6, br); m.box('head', X(s, 1, 1.8), 3.2, 3.98, 1.8, .9, .16, ey); });
  } });

/* ===== ゾンビピグリン：熱で溶けた金が、体から流れ落ちて足元にたまる ===== */
def({ id: 'zombified_piglin', entities: ['zombified_piglin'], models: ['zombified_piglin'], root: 1.18, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.2, -.8], s: [1.16, 1.14, 1.16] }, left_ear: { s: [1.15, 1.35, 1.4] }, right_ear: { s: [1.15, 1.1, 1.3] }, body: { s: [1.2, 1, 1.25] }, right_arm: { p: [-1.4, 0, 0], s: [1.5, 1.14, 1.5] }, left_arm: { p: [1.2, 0, 0], s: [1.2, 1.08, 1.2] }, right_leg: { p: [-.3, 0, 0], s: [1.2, 1, 1.2] }, left_leg: { p: [.3, 0, 0], s: [1.2, 1, 1.2] } },
  build(m, at) {
    const M = ['#d08e20', '#f2b234', '#ffd257', '#ffe48a', '#fff4c4'].map((c, i) => Mat.lit(c, i > 2 ? .5 : .15)), mk = (o, a) => { const x = a.map(c => c.map(k => o[k])); x.hi = o[3]; return x; }, O = ['#d08e20', '#f2b234', '#ffd257', '#fff0ae'].map(c => Mat.lit(c, .15)), F = mk(O, [[1, 1, 1, 1, 1, 2, 2, 2], [1, 1, 1, 1, 2, 2, 2, 3], [1, 1, 1, 1, 1, 1, 2, 2]]), G = mk(O, [[0, 0, 0, 0, 1, 1, 1, 2], [0, 0, 0, 0, 0, 1, 1, 1]]), ey = Mat.glow('#fff0a0'), bn = Mat.soft('#e4dcc4'), cr = Mat.soft('#8a5018');
    /* 頭：頭のてっぺんが溶けた金のかたまり。顔の右半分へ流れる */
    at('head'); knoll(m, 'head', 0, 6.6, 0, 4.9, 4.1, 2.6, O[1], 8);
    /* つむじから四方へ流れ、ふちを越えて垂れる。顔の片側だけは骨が見える */
    ooze(m, 'hp', 'head', [0, 0, 2.2, 1.8], 9.1, 15, 4.6, 1.5, F, 1); ooze(m, 'ho', 'head', [0, 0, 5, 4.1], 7.9, 34, 7.4, 1.15, F, 2, (x, z) => z > .5 && x > -.55 && x < .95); ooze(m, 'hf', 'head', [0, 0, 4.9, 4.05], 8, 14, 2.4, 1, G, 3, (x, z) => z < .5); both(s => m.box('head', X(s, 2, 1.8), 3.2, 3.98, 1.8, .9, .2, ey));
    /* 胴：肩からあふれ、骨の見える腹へ流れる */
    at('body'); ooze(m, 'bo', 'body', [0, 0, 4, 2], .5, 32, 10, 1.15, F, 3); ooze(m, 'bp', 'body', [0, 0, 4.15, 2.15], -5, 16, 7, 1, G, 4); for (let i = 0; i < 3; i++) m.box('body', .4, -4.4 - i * 1.6, 2.05, 3 - i * .4, .7, .4, bn);
    /* 右腕：分厚い金に飲まれ、指先から長く糸を引く */
    at('right_arm'); ooze(m, 'rs', 'right_arm', [-1, 0, 1.2, 1.2], 2.4, 10, 5, 1.2, F, 4); ooze(m, 'ra', 'right_arm', [-1, 0, 2.05, 2.05], 2.1, 24, 10.6, 1.05, F, 5); ooze(m, 'rb', 'right_arm', [-1, 0, 2.15, 2.15], -4, 16, 8, .95, G, 6);
    /* 指先から世界の下へ、細く長い糸を引く（腕は前へ上げている） */
    [[-2.6, -9.4, 5.6], [-1.6, -7, 7.4], [-.4, -9, 4.4], [.6, -6, 6.2], [-2, -4.4, 4.6]].forEach(([x, y, L], i) => plate(m, 'rt' + i, 'right_arm', [x, y, -1.8], [-94, 0, 0], [[L * .3, .95, .9], [L * .3, .6, .6], [L * .3, .36, .36], [.5, .62, .6], [.5, .8, .78], [.3, .5, .5]], [O[1], O[1], O[2], O[2], O[2], O[3]], j => [sway('sy', .06, 1.6, i), sway('rz', 1 + j, 1.3, i - j * .5)]));
    at('left_arm'); ooze(m, 'la', 'left_arm', [1, 0, 2.05, 2.05], 1.8, 13, 6.4, 1.2, F, 7);
    both(s => { const l = side(s) + '_leg'; at(l); ooze(m, 'lg' + s, l, [0, 0, 2.02, 2.02], -1.4 - (s > 0 ? 3 : 0), 11, 7, 1.2, G, s + 9); });
    /* 足元：広がる金だまり。泡がふくらむ */
    at('root'); [[0, 0, 7.6, 6.4, .7, 0], [-4.8, 2.6, 5, 4.6, .6, 1], [4.4, -2.8, 4.8, 4.4, .55, 1], [2.6, 4, 3.8, 3.2, .5, 1], [-1.6, 1, 4.6, 3.6, .95, 2]].forEach(([x, z, a, b, h, c]) => knoll(m, 'root', x, -24.05, z, a, b, h, M[c], 2)); [[-6, 3.6, 1], [5.2, -3.4, .8], [2.6, 5.2, .65], [-2.6, -4.6, .75], [7, 1, .5]].forEach(([x, z, r], i) => { blob(m, 'pb' + i, 'root', [x, -23.6, z], r, [M[1], M[2], M[3], M[4]], null, i); m.by['pb' + i].an = [sway('sy', .3, 1.6, i * 1.7), sway('sx', .16, 1.6, i * 1.7), sway('sz', .16, 1.6, i * 1.7)]; });
  } });

/* ===== ピグリンブルート：黄金の毛皮をまとった巨体 ===== */
def({ id: 'piglin_brute', entities: ['piglin_brute'], models: ['piglin_brute'], root: 1.32, legs: ['right_leg', 12],
  parts: { head: { p: [0, .8, -1.8], s: [1.02, 1.02, 1.02] }, body: { p: [0, 0, 0], r: [7, 0, 0], s: [1.65, 1, 1.75] }, right_arm: { p: [-3.4, .2, -.4], s: [1.75, 1.2, 1.75] }, left_arm: { p: [3.4, .2, -.4], s: [1.75, 1.2, 1.75] }, right_leg: { p: [-1, 0, 0], s: [1.5, 1, 1.5] }, left_leg: { p: [1, 0, 0], s: [1.5, 1, 1.5] } },
  build(m, at) {
    const f0 = Mat.lit('#9a6420', .15), f1 = Mat.lit('#bd822a', .15), f2 = Mat.lit('#dda43a', .15), f3 = Mat.lit('#f4c858', .15), f4 = Mat.lit('#ffe89c', .15), iv = Mat.soft('#f2e6c8'), i2 = Mat.soft('#cdb98c'), ey = Mat.glow('#ffdf5a'), dk = Mat.soft('#3a2614');
    /* 毛の束：根元は濃く、先は明るい金 */
    const lock = (n, p, pos, r, L, w, ph, b = -10) => chain(m, n, p, pos, r, [[L * .3, w * .86], [L * .3, w * .8, b], [L * .28, w * .54, b], [L * .24, w * .24, b]], [[f0, f1, f1][Math.abs(ph | 0) % 3], [f1, f1, f2][Math.abs(ph | 0) % 3], Math.abs(ph | 0) % 2 ? f2 : f3, Math.abs(ph | 0) % 2 ? f3 : f4], j => [sway('rx', 1.6 + j * 1.4, 1.5, ph * .7 - j * .6), sway('rz', 1 + j, 1.2, ph - j * .6)]);
    /* 外へ向けて垂れる毛の輪。y=高さ、tilt=外への開き */
    const ruff = (id, b, y, rx, rz, n, L, w, tilt, off, skip) => { for (let i = 0; i < n * 2; i++) { const a = (i + off) * 180 / n + (i * 7 % 3) * 3, S = Math.sin(a * D2R), C = Math.cos(a * D2R); if (skip && skip(S, C)) continue; m.bone(id + i, b, S * rx, y - (i * 5 % 4) * .62, C * rz, 0, a); lock(id + i + 'l', id + i, [0, 0, 0], [tilt + (i * 5 % 4) * 7, 0, (i * 3 % 5 - 2) * 6], L * (1.05 + (i * 5 % 4) * .16), w * .66, i + Math.round(y), 12); } };
    /* たてがみ：頭から背を越えて腰まで。肩がいちばん高い */
    at('head'); for (let i = 0; i < 6; i++) for (const q of [-2, -1, 0, 1, 2]) lock('hm' + i + q, 'head', [q * 1.3 + (i % 2) * .4, 7.4 - Math.max(0, i - 4) * 2, 3.4 - i * 1.5], [-14 - i * 13 + (q * 3 + 9) % 4 * 6, 0, q * -11], 5 + i * .6 - Math.abs(q) * .4, 1.4, i * 2 + q + 3); both(s => { for (let i = 0; i < 4; i++) lock('ck' + s + i, 'head', [s * 4.7, 3.4 - i * 1.3, .4 - i * .3], [-40, 0, s * (-126 - i * 10)], 4 + i * .4, 1.9, i + s * 2, -6); });
    at('body'); for (let r = 0; r < 7; r++) for (let i = -4; i < 5; i++) lock('bk' + r + 'q' + (i + 4), 'body', [i * .9 + (r % 2 ? .3 : -.3), .8 - r * 1.8 - (i * 5 + 40) % 4 * .4, -1.8], [-96 - r * 9 + (i * 3 + 30) % 4 * 6, 0, i * -7], (6.4 - Math.abs(r - 1) * .4) * (1 - Math.abs(i) * .05), 1.25, r * 2 + i + 9);
    /* 胸と肩の毛皮。腹は少し開く */
    ruff('ra', 'body', .4, 3.5, 1.7, 18, 4.6, 1.8, 112, 0); ruff('rb', 'body', -2, 3.8, 1.95, 18, 4.8, 1.8, 138, .5); ruff('rc', 'body', -5.4, 3.9, 2, 16, 4.6, 1.7, 148, 0); ruff('rd', 'body', -8.6, 3.9, 2, 16, 5, 1.7, 152, .5); ruff('re', 'body', -11, 3.9, 2, 16, 4.6, 1.7, 156, 0);
    both(s => { const a = side(s) + '_arm', x = s; at(a); const ring = (id, y, n, L, tilt, off, w) => { for (let i = 0; i < n * 2; i++) { const q = (i + off) * 180 / n + (i * 7 % 3) * 4, S = Math.sin(q * D2R), C = Math.cos(q * D2R), b = id + s + i; m.bone(b, a, x + S * 1.8, y - (i * 5 % 4) * .55, C * 1.8, 0, q); lock(b + 'l', b, [0, 0, 0], [tilt + (i * 5 % 4) * 7, 0, (i * 3 % 5 - 2) * 6], L * (1.1 + (i * 3 % 4) * .15), w * .64, i + Math.round(y) + s, 11); } }; ring('sa', 1.8, 12, 3.4, 78, 0, 1.6); ring('sb', .2, 12, 3.6, 128, .5, 1.6); ring('sc', -2.4, 11, 3.4, 142, 0, 1.5); ring('sd', -5, 11, 3.6, 146, .5, 1.5); for (let i = 0; i < 3; i++) chain(m, 'cl' + s + i, a, [x - 1.2 + i * 1.2, -9.7, 1.2], [160, 0, 0], [[1.4, 1], [1.2, .55, -20]], [i2, iv]); const l = side(s) + '_leg'; at(l); for (let r = 0; r < 2; r++) for (let i = 0; i < 16; i++) { const q = i * 22.5 + r * 11, S = Math.sin(q * D2R), C = Math.cos(q * D2R), b = 'lf' + s + r + i; m.bone(b, l, S * 1.8, -2 - r * 3.4 - (i * 5 % 4) * .6, C * 1.8, 0, q); lock(b + 'l', b, [0, 0, 0], [152 + (i % 3) * 6, 0, (i * 3 % 5 - 2) * 5], 4.4, 1.05, i + r, 7); } });
    /* 顔：大きな牙、濃い眉、光る目 */
    at('head'); both(s => { chain(m, 'tk' + s, 'head', [s * 2.8, .8, 4.6], [34, 0, s * -44], [[2.4, 1.7], [2.4, 1.3, -18, s * 24], [2.1, .9, -20, s * 18], [1.6, .4, -18]], [i2, iv, iv, iv]); m.bone('bw' + s, 'head', s * 2.6, 4.8, 4, 0, 0, s * 18); m.box('bw' + s, -2.2, -.4, 0, 4.4, 1.2, .8, dk); m.box('head', X(s, 2, 1.8), 3.2, 3.98, 1.8, .9, .2, ey); });
  } });

/* ===== ゾグリン：むき出しの骨が、背中とわき腹から突き出す ===== */
def({ id: 'zoglin', entities: ['zoglin'], models: ['zoglin'], root: 1.14, legs: ['right_front_leg', 14],
  parts: { head: { p: [0, 0, -.6], s: [1.1, 1.08, 1.06] }, mane: { s: [1, .05, .05] }, left_horn: { s: [.05, .05, .05] }, right_horn: { s: [.05, .05, .05] }, left_front_leg: { p: [.8, 0, 0], s: [1.2, 1, 1.2] }, right_front_leg: { p: [-.8, 0, 0], s: [1.2, 1, 1.2] } },
  build(m, at) {
    const b1 = Mat.soft('#a8987a'), b2 = Mat.soft('#cfc2a2'), b3 = Mat.soft('#eee5cb'), b4 = Mat.soft('#fffaea'), fl = Mat.soft('#8e3a3e'), f2 = Mat.soft('#b85a56'), gr = Mat.lit('#8ce86a', .5), dk = Mat.soft('#3a2226');
    /* 背骨：こぶのある骨節から、曲がったとげが後ろへ反る。肩がいちばん長い */
    at('root'); for (let i = 0; i < 9; i++) { const z = 11.4 - i * 2.9, k = [.62, .86, 1, .96, .84, .72, .6, .48, .36][i], n = 'vt' + i; m.bone(n, 'root', 0, -.2, z, -6 - i * 2); m.box(n, -2.4 * (.6 + k * .4), -1.6, -1.2, 4.8 * (.6 + k * .4), 2.6, 2.3, b1); m.box(n, -1.6, .7, -1.35, 3.2, 1.1, 2.6, b2); m.box(n, -3.4, -.9, -1.6, 6.8, .9, 3.1, i % 2 ? fl : f2); chain(m, n + 's', n, [0, 1.2, 0], [-10 - i * 3, 0, (i % 3 - 1) * 3], [[4.6 * k, 2.4 * k + .5], [4.4 * k, 2 * k + .35, -8], [4 * k, 1.5 * k + .25, -11], [3.4 * k, .9 * k + .15, -13], [2.4 * k, .45 * k + .1, -14]], [b1, b2, b3, b3, b4], j => [sway('rx', .5, 1.2, i + j * -.4)]); both(s => chain(m, n + 'w' + s, n, [s * 1.8, -.2, 0], [-14, 0, s * -62], [[2.4 * k + .6, 1.4 * k + .3], [2.2 * k + .4, 1 * k + .2, -10, s * 12], [1.6 * k, .5 * k + .1, -10, s * 10]], [b1, b2, b3])); }
    /* 肋骨：わき腹を破って外へ張り出し、下で内へ曲がる。根元に裂けた肉 */
    both(s => { for (let i = 0; i < 7; i++) { const z = 9.4 - i * 3 + [0, .5, -.4, .3, -.6, .2, -.3][i] * s, k = (s > 0 ? [.8, 1.12, .62, 1.05, .96, .5, .7] : [1.02, .7, 1.1, .92, .56, .84, .5])[i], cut = (s > 0 ? [0, 0, 1, 0, 0, 1, 0] : [0, 1, 0, 0, 1, 0, 0])[i], n = 'rb' + s + i; m.box('root', X(s, 7.8, .5), -3.4 - (i % 2) * .5, z - 1.4, .5, 2.6, 2.8, i % 2 ? fl : f2); chain(m, n, 'root', [s * 7.4, -2 - (i * 5 % 3) * .7, z], [-6 + (i * 7 % 5 - 2) * 7, 0, s * (-70 - (i * 3 % 4) * 7)], cut ? [[4 * k, 2], [4 * k, 1.8, 0, s * -20], [3 * k, 1.5, 0, s * -18], [1.6, .9, 0, s * -10], [1, .4, 8]] : [[3.6 * k, 2.1], [3.6 * k, 1.85, 0, s * -26], [3.6 * k, 1.6, 0, s * -32], [3.4 * k, 1.3, 0, s * -30], [3 * k, .95, 0, s * -26], [2.2 * k, .5, 0, s * -20]], [b1, b2, b2, b3, b3, b4], j => [sway('rz', .4, 1.6, i + j * -.3)]); } });
    /* 頭：割れた頭骨の面と、折れた太い牙 */
    at('head'); /* 頭骨は片側だけ、皮の裂け目からのぞく。目と鼻は元のまま */ [[1.2, 2.5, 1.4, 4.4, 5.2], [3, 2.5, .6, 3, 3.2], [.4, 2.5, 3.4, 2, 2.4]].forEach(([x, y, z, w, d], i) => { m.box('head', x, y, z, w, .9, d, i ? b2 : b3); }); m.box('head', .8, 2.45, 1, 5.4, .7, 6.4, fl); m.box('head', 2.6, 3.3, 2.6, 1.6, .5, 2.2, b4); both(s => { chain(m, 'tk' + s, 'head', [s * 6, -1, 13], [-4, 0, s * -84], [[4.6, 4], [4.4, 3.6, 4, s * 34], [4.4, 3, -4, s * 30], [s > 0 ? 4 : 2.2, s > 0 ? 2.2 : 2.6, -8, s * 22], [s > 0 ? 3.2 : .9, s > 0 ? 1.1 : 1.6, -10, s * 12]], [b1, b2, b3, b3, s > 0 ? b4 : b1]); chain(m, 'ch' + s, 'head', [s * 5.4, 2.4, 4.4], [-50, 0, s * -36], [[3, 2.2], [3, 1.6, -14, s * 10], [2.4, .8, -16]], [b1, b2, b3]); });
    /* 前足：ひざを破る骨 */
    both(s => { const f = side(s) + '_front_leg', h = side(s) + '_hind_leg'; at(f); at(h); chain(m, 'kn' + s, f, [s * 2.6, -3.6, 0], [-30, 0, s * -48], [[2.8, 1.8], [2.6, 1.3, -12, s * 14], [2, .6, -14]], [b1, b2, b4]); m.box(f, X(s, 2.7, .6), -11.6, -1, .6, 6.4, 2, b2); m.box(f, X(s, 2.6, .5), -12, -1.7, .5, 7.4, 3.4, fl); chain(m, 'kh' + s, h, [s * 2, -2.6, -1], [-46, 0, s * -36], [[2.2, 1.4], [2, .9, -12], [1.4, .4, -12]], [b1, b2, b4]); });
    let p = 'root'; for (let i = 0; i < 6; i++) { const n = 'tl' + i, w = 2 - i * .26; m.bone(n, p, 0, i ? 2.5 : -2.4, i ? 0 : -12.8, i ? 12 : -118); m.by[n].an = [sway('rx', 4, 1.8, i * -.6), sway('rz', 6, 1.3, i * -.6)]; m.box(n, -w / 2, 0, -w / 2, w, 1.7, w, i % 2 ? b2 : b1); m.box(n, -w * .3, 1.5, -w * .3, w * .6, 1.2, w * .6, b3); m.box(n, -w * .25, .3, -w * .9, w * .5, .9, w * .5, b3); p = n; }
  } });

/* ===== ボグド：体じゅうが苔とキノコの沼になる ===== */
def({ id: 'bogged', entities: ['bogged'], models: ['bogged'], root: 1.24, legs: ['right_leg', 12],
  parts: { head: { p: [0, .6, -1.6], s: [1.12, 1.12, 1.12] }, mushrooms: { s: [.05, .05, .05] }, body: { r: [8, 0, 0], s: [1.2, 1, 1.3] }, right_arm: { p: [-1.2, .4, -.4], s: [1.35, 1.16, 1.35] }, left_arm: { p: [1.2, .4, -.4], s: [1.35, 1.16, 1.35] }, right_leg: { s: [1.3, 1, 1.3] }, left_leg: { s: [1.3, 1, 1.3] } },
  build(m, at) {
    const g0 = Mat.lit('#4a6430', .15), g1 = Mat.lit('#5f8038', .15), g2 = Mat.lit('#7c9e46', .15), g3 = Mat.lit('#a6c062', .15), mu = Mat.lit('#4e4630', .15), m2 = Mat.lit('#655a3c', .15), wa = Mat.lit('#5c7048', .15), w2 = Mat.lit('#7d9460', .15), ey = Mat.glow('#c8ff7a'), st = Mat.soft('#e4d8bc'), s2 = Mat.soft('#c8b896'), gi = Mat.soft('#d8c4a0'), sp = Mat.lit('#fff6e2', .15), rd = Mat.soft('#5e4a30'), ct = Mat.soft('#7a5230'), C = { r: ['#8e1f1e', '#b02a26', '#cc3a30', '#e2584a'], b: ['#6a4a34', '#866044', '#a47c5a', '#c09a78'], g: ['#3f8a5c', '#54b078', '#82d8a0', '#c4f6d2'] }; for (const k in C) C[k] = C[k].map(c => Mat.lit(c, k === 'g' ? .5 : .15));
    /* キノコ：柄と、段のないなめらかな丸いかさ */
    const shroom = (n, p, pos, rot, H, R, k, ph) => { const w = Math.max(.6, R * .4), e = chain(m, n, p, pos, rot, [[H * .55, w * 1.2], [H * .5, w, rot[0] * -.4, rot[2] * -.4]], [s2, st], j => [sway('rx', .9, 1.1, ph - j * .5), sway('rz', .9, .9, ph * 1.4 - j * .5)]), c = n + 'c', N = R > 2 ? 6 : 4, h = R * .8 / N; m.bone(c, e, 0, H * .45, 0, 0, ph * 40); const d8 = (y, t, r, M) => { m.box(c, -r, y, -r * .42, r * 2, t, r * .84, M); m.box(c, -r * .42, y, -r, r * .84, t, r * 2, M); m.box(c, -r * .75, y, -r * .75, r * 1.5, t, r * 1.5, M); }; d8(-.03, h * .5, R * .92, gi); for (let i = 0; i < N; i++) { const u = (i + .35) / N; d8(h * .4 + i * h, h + .02, R * Math.sqrt(1 - u * u), C[k][Math.min(3, Math.floor(u * 4))]); } if (k !== 'b') for (let i = 0; i < (R > 2 ? 6 : 3); i++) { const u = .2 + (i * .37 % 1) * .68, a = i * 137.5, r = R * Math.sqrt(1 - u * u), z = R * .13, b = c + 's' + i; m.bone(b, c, Math.sin(a * D2R) * r, h * .4 + u * R * .8, Math.cos(a * D2R) * r, 90 - Math.asin(u) / D2R, a); m.box(b, -z, -R * .1, -z, z * 2, R * .1 + .22, z * 2, sp); } };
    /* 苔：外へ寝てから垂れる、先の細い房 */
    const moss = (id, p, [cx, cz, hx, hz], y, n, len, w, ph, skip) => { for (let i = 0; i < n; i++) { const a = (i + ph * .3) * 360 / n, S = Math.sin(a * D2R), Q = Math.cos(a * D2R), sx = Math.max(-1, Math.min(1, S * 1.42)), sz = Math.max(-1, Math.min(1, Q * 1.42)); if (skip && skip(sx, sz)) continue; const L = len * (.5 + ((i * 7 + ph) % 6) * .13), b = id + i; m.bone(b + 'o', p, cx + sx * hx, y, cz + sz * hz, 0, Math.abs(sx) >= 1 ? Math.sign(sx) * 90 : sz > 0 ? 0 : 180); strip(m, b, b + 'o', [0, 0, -.4], [94, 0, (i % 3 - 1) * 5], [[1, w], [L * .4, w * .92, 72], [L * .36, w * .66, 8], [L * .28, w * .3, 4]], .45, [g0, i % 2 ? g1 : g0, i % 3 ? g2 : g1, g3], j => [sway('rx', 1.2 + j * 1.3, 1.4, i + ph - j * .6)]); } };
    /* 背中：盛り上がった湿地。水たまり、キノコ、ガマの穂 */
    at('body'); m.bone('hu', 'body', 0, -.6, -2, -34); knoll(m, 'hu', 0, -2, -1, 6, 4.6, 4, g1, 6); knoll(m, 'hu', -2.4, -1, -2.4, 3.6, 3.2, 3.8, g2, 5); knoll(m, 'hu', 2.6, -1.4, -1.4, 3.4, 3.4, 4, g0, 5); m.box('hu', -.6, 1.7, -2.6, 3.4, .5, 2.6, wa); m.box('hu', -.1, 1.75, -3.1, 2.4, .5, 3.5, wa); m.box('hu', .4, 2.1, -2, 1.1, .2, .9, w2);
    [[-2.6, 2.6, -2.2, -14, 16, 5.6, 4.3, 'r'], [3.4, 2.4, -1.6, -8, -20, 4.4, 3.3, 'b'], [.4, 1.6, -4.6, -44, 0, 3.2, 2.4, 'g'], [-4.8, .8, .6, 8, 42, 2.8, 2, 'b'], [4.9, .4, 1.4, 12, -46, 2.4, 1.8, 'r'], [-1, 2, 1.8, 26, 6, 2, 1.5, 'g'], [2, 2, 1.6, 22, -8, 1.6, 1.2, 'r']].forEach(([x, y, z, a, c, H, R, k], i) => shroom('bs' + i, 'hu', [x, y, z], [a, 0, c], H, R, k, i));
    [[1.4, -.4, 12, 6, -5], [-.6, -4, 10, -14, 4], [3, -4, 9, -10, -14], [-3.6, .8, 8.4, 6, 13]].forEach(([x, z, H, a, c], i) => { const e = chain(m, 'rd' + i, 'hu', [x, 1.4, z], [a, 0, c], [[H * .36, .5], [H * .34, .45, -3], [H * .3, .4, -4]], [g0, g1, g2], j => [sway('rx', 1.6 + j, 1.3, i - j * .5)]); m.box(e, -.6, H * .1, -.6, 1.2, H * .22, 1.2, rd); m.box(e, -.45, H * .1 + .3, -.7, .9, H * .16, 1.4, ct); m.box(e, -.14, H * .3, -.14, .28, H * .1, .28, g3); for (let q = 0; q < 2; q++) strip(m, 'rl' + i + q, 'hu', [x + (q ? .5 : -.5), 1.4, z], [a - 6, q * 90, c + (q ? -14 : 14)], [[H * .3, .8], [H * .26, .7, 10], [H * .2, .3, 16]], .22, [g1, g2, g3], j => [sway('rx', 2 + j, 1.4, i + q - j * .5)]); });
    moss('ba', 'body', [0, 0, 4, 2], .3, 20, 7.4, 2, 1); moss('bb', 'body', [0, 0, 4.1, 2.1], -4.6, 16, 6.6, 1.9, 2); moss('bc', 'body', [0, 0, 4.1, 2.1], -9.4, 16, 6.6, 1.9, 3);
    /* 頭：はすの葉のかさをかぶり、苔の髪が垂れる */
    at('head'); knoll(m, 'head', 0, 6.4, -.1, 4.7, 4.7, 3.4, g1, 8); knoll(m, 'head', -1.4, 7.6, -1.2, 3, 3, 3.2, g2, 6); moss('hn', 'head', [0, 0, 2, 2], 9.7, 14, 5, 1.7, 7); shroom('hs0', 'head', [-2.4, 9.6, -1.6], [-10, 0, 16], 2.6, 2.1, 'r', 2); shroom('hs1', 'head', [2.9, 8.8, -.6], [0, 0, -26], 1.9, 1.4, 'g', 4); shroom('hs2', 'head', [.6, 9.4, -3], [-34, 0, -4], 1.7, 1.2, 'b', 5); shroom('hs3', 'head', [1, 9.8, 1], [14, 0, -8], 1.2, .9, 'r', 6);
    moss('ha', 'head', [0, 0, 4.05, 4.05], 7.7, 24, 8, 1.7, 4, (x, z) => z >= 1 && Math.abs(x) < .95); both(s => m.box('head', X(s, 1, 2.1), 2.8, 4.1, 2.1, 1.3, .3, ey)); moss('hj', 'head', [0, 0, 3, 3.6], .4, 9, 4.4, 1.5, 5, (x, z) => z < 1);
    /* 腕と脚：苔が巻き、小さなキノコが列になる */
    both(s => { const a = side(s) + '_arm', l = side(s) + '_leg'; at(a); moss('aa' + s, a, [0, 0, 1.1, 1.1], 1.8, 9, 5.6, 1.5, 6 + s); moss('ab' + s, a, [0, 0, 1.1, 1.1], -4, 8, 5.4, 1.4, 8 + s); [[1.6, 2.4, 1.9, 'b'], [-1.4, 1.8, 1.3, 'g'], [-4.2, 1.4, 1, 'r']].forEach(([y, H, R, k], i) => shroom('as' + s + i, a, [s * .9, y, -.2], [-8, 0, s * -58], H, R, k, i + s + 3)); at(l); moss('la' + s, l, [0, 0, 1.1, 1.1], -1.6, 8, 5, 1.5, 9 + s); moss('lb' + s, l, [0, 0, 1.1, 1.1], -6, 8, 5, 1.5, 11 + s); shroom('ls' + s, l, [s * .9, -4.6, .2], [10, 0, s * -62], 1.4, 1.1, s > 0 ? 'r' : 'b', s); });
    /* 足元：泥の水たまりと、はすの葉 */
    at('root'); [[0, 0, 7.4, 6.4, .5, mu], [-3.6, 2.6, 4.4, 4, .55, m2], [3.8, -2, 4.4, 4, .55, m2], [.6, .6, 4.6, 4, .65, wa]].forEach(([x, z, a, b, h, c]) => knoll(m, 'root', x, -24.05, z, a, b, h, c, 2)); [[-5.4, 3.4, 1.8], [5.2, 2.6, 1.5], [3.6, -4.8, 1.6]].forEach(([x, z, r], i) => { m.bone('pd' + i, 'root', x, -23.4, z, 0, i * 50); m.by['pd' + i].an = [sway('y', .14, 1.3, i)]; m.box('pd' + i, -r, 0, -r * .6, r * 2, .3, r * 1.2, g2); m.box('pd' + i, -r * .6, .02, -r, r * 1.2, .3, r * 2, g2); }); shroom('gs0', 'root', [-6, -23.6, -2.6], [0, 0, 14], 2.4, 1.8, 'b', 1); shroom('gs1', 'root', [6.2, -23.6, .2], [0, 0, -12], 2, 1.4, 'g', 3); [[-2, -5.6, 5], [4.6, 4.6, 4.4]].forEach(([x, z, H], i) => { for (let q = 0; q < 3; q++) strip(m, 'gg' + i + q, 'root', [x + (q - 1) * .6, -23.6, z], [q * 8 - 8, q * 50, (q - 1) * -12], [[H * .4, .8], [H * .35, .6, 8], [H * .3, .3, 12]], .22, [g0, g1, g3], j => [sway('rx', 2 + j, 1.4, i + q - j * .5)]); });
  } });

/* ===== ハッピーガスト：天空の守り神。大きな白い翼が何枚も広がり、触手は長い羽衣になる ===== */
def({ id: 'happy_ghast', entities: ['happy_ghast'], models: ['happy_ghast', 'happy_ghast_harness', 'happy_ghast_ropes'], root: 1.05, legs: null, lift: 9,
  parts: Object.fromEntries(Array.from({ length: 9 }, (_, i) => ['tentacle' + i, { s: [1.2, 1.2, 1.2] }])),
  build(m, at, shed) {
    /* 頭の上の羽は、ハーネスを付けると消える（shed）。人が乗る場所をふさがない */
    const w0 = Mat.lit('#b4c8e4', .32), w1 = Mat.lit('#d2e0f2', .34), w2 = Mat.lit('#e8f0fa', .34), w3 = Mat.lit('#fbfdff', .36), bl = Mat.lit('#8cc6f0', .36), gd = Mat.lit('#f6cf6a', .5), g2 = Mat.lit('#fff0b4', .8), t2 = Mat.lit('#ebf1fb', .32), t3 = Mat.lit('#f8fbfe', .32), tg = Mat.lit('#f6cf6b', .5), HX = ['#f4f9ff', '#d2ecff', '#aed8fa', '#b8c0f6', '#d8c2f4', '#f6d4e4', '#ffe8c8'], H = [0, 1, 2, 3, 4, 6].map(i => Mat.lit(HX[i], .4)), HG = Array.from({ length: 17 }, (_, j) => { const q = j / 16 * 6, i = Math.min(5, Math.floor(q)), f = q - i, c = x => [1, 3, 5].map(o => parseInt(HX[x].slice(o, o + 2), 16)), A = c(i), B = c(i + 1); return Mat.lit('#' + A.map((v, o) => Math.round(v + (B[o] - v) * f).toString(16).padStart(2, '0')).join(''), .4); }), d1 = Mat.lit('#dbe6f4', .32), d2 = Mat.lit('#ebf1fa', .32), d3 = Mat.lit('#f8fbff', .32); [t2, t3, tg].forEach(x => shed.add(x));
    /* 一枚の羽：付け根から先へなめらかに細くなる */
    const feather = (n, p, pos, rot, L, w, t, M, ph, c = 0) => strip(m, n, p, pos, rot, [[L * .26, w * .74], [L * .26, w, 0, c], [L * .24, w * .94, 0, c * 1.4], [L * .17, w * .64, 0, c * 1.6], [L * .08, w * .26, 0, c * 1.6]], t, M, j => [sway('rx', .7 + j * .9, 1.5, ph - j * .5)]);
    const quill = (n, p, pos, rot, L, w, t, M, ph, c = 0) => strip(m, n, p, pos, rot, [[L * .42, w * .9], [L * .38, w, 0, c * 2], [L * .22, w * .56, 0, c * 2]], t, M, j => [sway('rx', .7 + j * .9, 1.5, ph - j * .5)]);
    at('body');
    /* 翼：腕の骨に沿って、長い風切り羽、中くらいの羽、短い羽の三段を重ねる */
    const wing = (id, s, pos, base, sweep, k, ph) => { const a = id + 'a', b = id + 'b', c = id + 'c'; m.bone(a, 'body', ...pos, -12, s * sweep, s * -base); m.by[a].an = [sway('rz', s * 6, 1.3, ph), sway('ry', s * 3, 1.3, ph + .6)]; m.bone(b, a, 0, 9 * k, 0, 0, 0, s * -28); m.by[b].an = [sway('rz', s * 5, 1.3, ph - .5)]; m.bone(c, b, 0, 11 * k, 0, 0, 0, s * -12); m.by[c].an = [sway('rz', s * 4, 1.3, ph - 1)];
      m.box(a, -1.3 * k, -.6, -1 * k, 2.6 * k, 9.8 * k, 2 * k, w3); m.box(b, -1.1 * k, -.4, -.9 * k, 2.2 * k, 11.6 * k, 1.8 * k, w3); m.box(c, -.8 * k, -.3, -.7 * k, 1.6 * k, 4.6 * k, 1.4 * k, w3);
      const row = (q, f, w, t, M, M2) => { const F = q ? quill : feather, N = k > .7 ? 8 : 6, e = 8 / N, W = w * (k > .7 ? 1 : 1.24); for (let i = 0; i < N; i++) F(id + 'c' + q + i, c, [0, (4.2 - i * e * .55) * k, 0], [0, 0, s * -(-6 + i * e * 11)], (18 - i * e * .85) * f * k, W * k, t, M, ph + i * .3, s * -2.4); for (let i = 0; i < N; i++) F(id + 'b' + q + i, b, [0, (10.4 - i * e * 1.4) * k, 0], [0, 0, s * -(82 + i * e * 3.4)], (12.4 - i * e * .3) * f * k, W * 1.06 * k, t, M2, ph + 1 + i * .3, s * -2); for (let i = 0; i < N - 2; i++) F(id + 'a' + q + i, a, [0, (8.4 - i * e * 1.5) * k, 0], [0, 0, s * -(116 + i * 2)], (10 - i * e * .5) * f * k, W * 1.06 * k, t, M2, ph + 2 + i * .3, s * -2); }; row(0, 1, 2.3, .5, [w1, w1, w0, bl, gd], [w1, w1, w0, bl, bl]); row(1, .62, 2.5, 1.1, [w2, w2, w1], [w2, w2, w1]); row(2, .34, 2.6, 1.7, [w3, w3, w2], [w3, w3, w2]); };
    both(s => { wing('wa' + s, s, [s * 7, 5, -5], 26, 10, 1.12, 0); wing('wb' + s, s, [s * 7.4, 0, -6], 66, 22, .9, -.7); wing('wc' + s, s, [s * 7, -5, -6.6], 104, 34, .66, -1.4); });
    /* 背と横：やわらかい羽毛が、うろこのように重なる */
    const down = (n, p, pos, rot, L, w, i, T) => plate(m, n, p, pos, rot, [[L * .62, w, 1], [L * .4, w * .58, .8, 8]], T || (i % 2 ? [d3, d2] : [d2, d1]), j => [sway('rx', 1 + j, 1.5, i * .7 - j * .5)]);
    both(s => { for (let r = 0; r < 5; r++) for (let i = 0; i < 5; i++) { const b = 'ds' + s + r + i; m.bone(b, 'body', s * 7.7, 7.8 - r * 3.1, 5 - i * 2.9 - (r % 2) * 1.45, 0, s * 90); down(b + 'f', b, [0, 0, 0], [157 - (i + r) % 3 * 5, 0, ((i * 5 + r * 3) % 5 - 2) * 5], 5.6 + (i * 3 + r) % 3 * .5, 3.7, r); } });
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) { const b = 'db' + r + i; m.bone(b, 'body', -7 + i * 2.8 + (r % 2 - .5) * 1.4, 7.8 - r * 3.1, -7.7, 0, 180); down(b + 'f', b, [0, 0, 0], [157 - (i + r) % 3 * 5, 0, ((i * 5 + r * 3) % 5 - 2) * 5], 5.6 + (i * 3 + r) % 3 * .5, 3.7, r); }
    /* 頭の上：後ろへ流れる羽と、額の上に立つ三本の冠羽 */
    for (let r = 0; r < 5; r++) for (let i = 0; i < 6; i++) down('dt' + r + i, 'body', [-7 + i * 2.8 + (r % 2 - .5) * 1.4, 7.7, 6.4 - r * 3.1], [-68 + (i + r) % 3 * 5, 0, ((i * 5 + r * 3) % 5 - 2) * 5], 5.8, 3.7, r + i, r % 2 ? [t3, t2] : [t2, t3]);
    [[0, -14, 0, 13], [-2.6, -24, 20, 10], [2.6, -24, -20, 10], [-5, -34, 38, 7.6], [5, -34, -38, 7.6]].forEach(([x, a, c, L], i) => feather('cr' + i, 'body', [x, 8, 5], [a, 0, c], L, 2.6, .7, [t3, t3, t2, t2, tg], i, c * -.12));
    /* 顔のまわり：外へ開く羽のふち取り。顔そのものには何もかぶせない */
    for (let i = 0; i < 30; i++) { const a = i * 12, S = Math.sin(a * D2R), C = Math.cos(a * D2R), q = 1 / Math.max(Math.abs(S), Math.abs(C)); if (C > .74) continue; m.bone('fr' + i, 'body', S * q * 7.9, C * q * 7.9, 7.1, 0, 0, -a); quill('ff' + i, 'fr' + i, [0, -.4, 0], [-34 - (i % 2) * 14, 0, 0], 5 + (i * 5 % 3) * .8, 2.5, .8, i % 2 ? [d3, d2, d1] : [d2, d1, w0], i); }
    /* 羽衣：背中の後ろで大きな輪を描き、両はしが風に流れる */
    both(s => { const N = 17; m.bone('ho' + s, 'body', 0, 29, -13, -8); strip(m, 'hg' + s, 'ho' + s, [0, 0, 0], [0, 0, s * -96], Array.from({ length: N }, (_, j) => [4.6, 3.6 - Math.max(0, j - 12) * .5 + Math.sin(j * .9) * .3, [0, 0, -2, -3, -4, -3, 0, 3, 5, 5, 3, -4, -9, -8, 4, 10, 10][j], s * -[0, 9, 11, 13, 14, 14, 13, 10, 5, -3, -13, -20, -20, -10, 9, 20, 22][j]]), .5, HG, j => [sway('rx', .5 + j * .22, 1.4, j * -.45), sway('rz', .3 + j * .18, 1.1, s + j * -.45)]); for (let j = 0; j < N; j++) { const w = 3.6 - Math.max(0, j - 12) * .5; both(q => m.box('hg' + s + '_' + j, X(q, w / 2 - .2, .22), 0, -.3, .22, 4.6, .6, gd)); } });
    /* 触手：付け根に羽毛の輪、先は幾重もの長い羽衣になって後ろへ流れる */
    for (let i = 0; i < 9; i++) { const t = 'tentacle' + i, y = [5, 7, 4, 5, 5, 7, 8, 8, 5][i]; at(t); for (let q = 0; q < 5; q++) { const b = 'tc' + i + q; m.bone(b, t, 0, -.2, 0, 0, q * 72 + i * 20); down(b + 'f', b, [0, 0, .8], [156, 0, 0], y * .72, 1.9, q + i); } for (let q = 0; q < 3; q++) { const L = 15 + (i * 5 + q * 3) % 5 * 1.7, k = q ? 1.5 : 2.3; strip(m, 'tr' + i + q, t, [(q - 1) * .7 * (q ? 1 : 0), -y + 1.6, q * -.3], [184 + q * 7, 0, (q === 1 ? 9 : q ? -9 : 0)], [[L * .16, k * .8], [L * .18, k, 9], [L * .18, k * 1.1, 13], [L * .18, k, 15], [L * .16, k * .8, 6], [L * .14, k * .4, -14]], .34, q ? [H[1], H[1], H[2], H[3], H[4], H[5]] : [w3, w3, w2, H[1], H[2], gd], j => [sway('rx', 2.5 + j * 1.8, 1.5, i * .8 + q - j * .6), sway('rz', 2 + j * 1.4, 1.2, i * 1.3 + q - j * .6)]); } }
    /* 舞い散る羽と光の粒 */
    for (let i = 0; i < 12; i++) { const a = i * 137.5, R = 15 + (i * 5 % 4) * 3, n = 'pt' + i; m.bone(n, 'body', Math.sin(a * D2R) * R, -9 + (i * 7 % 12) * 2.4, Math.cos(a * D2R) * R * .7 - 5, i * 30, i * 50); m.by[n].an = [sway('y', 2, .9, i * 1.7), sway('rz', 14, 1.1, i)]; if (i % 3) m.box(n, -.32, -.32, -.32, .64, .64, .64, g2); else { m.box(n, -.6, -1.2, -.1, 1.2, 2.2, .2, w3); m.box(n, -.3, .9, -.1, .6, .9, .2, w1); } }
  } });

/* 稲妻：折れ曲がりながら伸び、途中で枝分かれする */
function bolt(m, n, p, pos, rot, L, w, d, M, k = 0) { const N = d ? 5 : 3; let b0 = p; for (let i = 0; i < N; i++) { const b = n + '_' + i, l = L / N * (1.15 - (i % 2) * .3), W = w * (1 - i / N * .75), s = (i + k) % 2 ? 1 : -1; m.bone(b, b0, ...(i ? [0, L / N * (1.15 - ((i - 1) % 2) * .3) - .1, 0] : pos), ...(i ? [s * (14 + (k * 5 + i * 3) % 3 * 7), 0, -s * (34 + (k * 7 + i) % 3 * 9)] : rot)); m.by[b].an = [sway('rz', 2.5, 13, k * 1.7 + i), sway('sx', .25, 17, k + i * 2)]; m.box(b, -W / 2, 0, -W / 2, W, l, W, M[0]); m.box(b, -W * .3, 0, -W * .72, W * .6, l * .96, W * 1.44, M[1]); if (d && (i === 1 || i === 2 || (i === 3 && d > 1))) bolt(m, n + 'f' + i, b, [0, l * .8, 0], [s * -26, k * 40, s * (40 + i * 5)], L * (.5 - i * .05), W * .7, d - 1, M, k + i + 1); b0 = b; } }

/* ===== 銅のゴーレム：頭の避雷針から、稲妻が枝分かれして走る ===== */
def({ id: 'copper_golem', entities: ['copper_golem'], models: ['copper_golem'], root: 1.45, legs: ['left_leg', 5],
  parts: { head: { s: [1.08, 1.08, 1.08] }, left_arm: { p: [.3, 0, 0], s: [1.3, 1.12, 1.3] }, right_arm: { p: [-.3, 0, 0], s: [1.3, 1.12, 1.3] } },
  build(m, at, shed, only, tint, raw) {
    const c1 = Mat.soft('#c8c8c8'), c2 = Mat.soft('#e2e2e2'), c3 = Mat.soft('#f8f8f8'), M = [Mat.lit('#9fdcff', .9), Mat.lit('#f4fdff', 1)], V = [Mat.lit('#b79cff', .9), Mat.lit('#f6f0ff', 1)], cr = Mat.lit('#ffffff', 1); [c1, c2, c3].forEach(x => tint.add(x)); [...M, ...V, cr].forEach(x => raw.add(x));
    at('head');
    /* 避雷針：つる草のようにねじれて枝分かれする。先に光の玉 */
    const tip = []; [[0, 9.4, 0, -10, 0, 7, 1.7], [-1, 8.6, .2, -6, 48, 7.4, 1.4], [1, 8.6, -.2, -10, -46, 7.8, 1.4], [0, 8.4, -1, -56, 8, 6.4, 1.3], [-.6, 6.4, .6, 24, 66, 5, 1.1], [.8, 6.6, .4, 20, -68, 5.2, 1.1]].forEach(([x, y, z, a, c, L, w], i) => { const e = chain(m, 'rd' + i, 'head', [x, y, z], [a, 0, c], [[L * .4, w * 1.15], [L * .34, w * .9, a * -.3, c * -.34], [L * .3, w * .68, 4, c * -.3]], [c1, c2, c2]); m.bone('kn' + i, e, 0, L * .3, 0); const r = w * .62 + .35; m.by['kn' + i].an = [sway('sx', .08, 6, i), sway('sy', .08, 6, i)]; blob(m, 'kb' + i, 'kn' + i, [0, r * .4, 0], r, [c1, c2, c3], null, i); m.box('kn' + i, -r * .5, r * 1.1, -r * .5, r, r * .5, r, cr); tip.push('kn' + i); });
    /* 稲妻：真ん中は空へ、左右は大きく広がって垂れる */
    [[0, 0, 0, 17, 1.15, 2], [1, -6, 26, 16, 1, 2], [2, 4, -28, 16.6, 1, 2], [3, -20, 6, 12, .85, 1], [4, 14, 44, 11, .8, 1], [5, 12, -46, 11.4, .8, 1]].forEach(([i, a, c, L, w, d]) => bolt(m, 'bt' + i, tip[i], [0, .6, 0], [a, 0, c], L, w, d, i % 3 === 1 ? V : M, i * 2 + 1)); [[1, -34, -6], [2, -30, 8], [0, 24, 14]].forEach(([i, a, c], q) => bolt(m, 'bu' + q, tip[i], [0, .6, 0], [a, 60, c], 9, .7, 1, q ? M : V, q + 9));
    /* 手から地面へ走る火花 */
    both(s => { const a = side(s) + '_arm'; at(a); for (let i = 0; i < 3; i++) bolt(m, 'hd' + s + i, a, [s * (1 + (i % 2) * .8), -8.6, (i - 1) * 1], [180 + (i - 1) * 34, 0, s * (-16 - i * 14)], 5.4 + i, .6, 1, i === 1 ? V : M, i + s + 3); m.box(a, X(s, .1, 2.8), -9.2, -1.9, 2.8, .6, 3.8, c3); });
    /* 肩と足元の銅のうず。体に電気が回る */
    at('body'); both(s => { let p = 'body'; for (let i = 0; i < 8; i++) { const n = 'cu' + s + i, L = 1.5 - i * .1, w = 1.2 - i * .09; m.bone(n, p, ...(i ? [0, 1.6 - i * .1 - .1, 0] : [s * 3.4, 5.6, -2.6]), i ? 0 : -30, 0, i ? s * -(26 + i * 4) : s * -30); m.box(n, -w / 2, 0, -w / 2, w, L + .1, w, i % 2 ? c2 : c1); p = n; } }); [[-3.4, 5.6, 3.2, 168, -34, 0], [3.4, 5.2, 3.2, 170, 36, 1], [-3, 5.6, -3.2, 192, -32, 1], [3.2, 5.4, -3.2, 190, 34, 0]].forEach(([x, y, z, a, c, v], i) => bolt(m, 'bs' + i, 'body', [x, y, z], [a, 0, c], 7.4, .7, 1, v ? V : M, i * 3 + 2));
  } });

/* ===== スケルトンホース：骨だけの大きな翼が広がる ===== */
def({ id: 'skeleton_horse', entities: ['skeleton_horse'], models: ['skeleton_horse', 'undead_horse_armor'], root: 1.06, legs: ['right_front_leg', 10],
  parts: { mane: { s: [.6, 1, .6] }, tail: { s: [.6, .6, .6] } },
  build(m, at) {
    const b1 = Mat.soft('#a8a496'), b2 = Mat.soft('#ccc8b8'), b3 = Mat.soft('#e8e5d8'), b4 = Mat.soft('#fbfaf4'), g1 = Mat.lit('#6fd8ea', .5), g2 = Mat.lit('#b4f4fc', .7), ey = Mat.glow('#7ff0ff');
    /* 骨：両はしがふくらんだ長骨 */
    const bone = (n, p, pos, rot, L, w, an) => { m.bone(n, p, ...pos, ...rot); if (an) m.by[n].an = an; m.box(n, -w * .36, 0, -w * .36, w * .72, L, w * .72, b3); m.box(n, -w * .62, -w * .3, -w * .5, w * 1.24, w * .8, w, b2); m.box(n, -w * .6, L - w * .5, -w * .5, w * 1.2, w * .8, w, b2); return n; };
    at('body'); both(s => { const h = bone('w1' + s, 'body', [s * 4.2, 6.4, 11], [-34, 0, s * -58], 10, 3.2, [sway('rz', s * 4, 1.6), sway('rx', 2, 1.6, .5)]), f = bone('w2' + s, h, [0, 9.6, 0], [30, 0, s * 22], 12, 2.7, [sway('rz', s * 4, 1.6, -.5)]), w = bone('w3' + s, f, [0, 11.6, 0], [22, 0, s * -30], 4.8, 2.3, [sway('rz', s * 4, 1.6, -1)]);
      /* 風切り骨：手首から扇のように後ろへ。間に青い霊気の羽がのこる */
      const quill = (n, p, y, a, L, k) => { let q = p; const S = [.4, .34, .3]; S.forEach((t, j) => { const b = n + 'v' + j, l = L * t, v = [1.15, .9, .62][j] * k; m.bone(b, q, 0, j ? L * S[j - 1] - .1 : y, 0, j ? -7 : a, 0, j ? 0 : s * -3); m.by[b].an = [sway('rx', .8 + j * .8, 1.6, a * .02 - j * .5)]; m.box(b, -v / 2, 0, -v / 2, v, l, v, j ? j > 1 ? b4 : b3 : b2); m.box(b, -v * .75, l - v * .5, -v * .7, v * 1.5, v * .7, v * 1.4, b3); for (let i = 0; i < 2 + (j < 2 ? 1 : 0); i++) { const c = b + 'g' + i, G = (2.4 - j * .5) * k * (1 - i * .08); strip(m, c, b, [0, l * (.1 + i * .3), -v * .3], [-142, 0, 0], [[G * .6, .9 * k], [G * .5, .5 * k, 10], [G * .3, .2 * k, 8]], .16, [g1, g1, g2], x => [sway('rx', 3 + x * 2, 2, i + j - x * .6)]); } q = b; }); };
      for (let i = 0; i < 7; i++) quill('qa' + s + i, w, 4 - i * .5, 4 - i * 15, 22 - i * 1.5 - (i % 2) * .8, 1.6 - i * .04); for (let i = 0; i < 6; i++) quill('qb' + s + i, f, 10 - i * 1.8, -96 - i * 5, 15 - i * .9, 1.35); for (let i = 0; i < 3; i++) quill('qc' + s + i, h, 7 - i * 2.4, -78 - i * 4, 10 - i, 1.15); });
    /* 背骨のとげ：首からしっぽまで */
    at('head_parts'); for (let i = 0; i < 7; i++) chain(m, 'ns' + i, 'head_parts', [0, 10 - i * 2.1, -4.8], [-72 - i * 4, 0, (i % 2 ? 5 : -5)], [[1.7, 1.3], [1.7 + Math.sin(i / 6 * Math.PI) * 1.2, .9, -10], [1.2, .4, -12]], [b1, b2, b4]);
    at('body'); for (let i = 0; i < 4; i++) chain(m, 'bs' + i, 'body', [0, 7.8, 2.4 - i * 2.2], [-46 - i * 7, 0, 0], [[1.5, 1.3], [1.5, .8, -10], [1, .35, -12]], [b1, b2, b4]);
    at('head'); both(s => m.box('head_parts', X(s, 2.92, .3), 7.6, -.6, .3, 1.3, 1.5, ey));
    /* 尾：骨の節が連なる */
    at('tail'); for (let q = 0; q < 3; q++) { let p = 'tail'; for (let i = 0; i < 7; i++) { const n = 'tl' + q + i, w = 1.5 - i * .16; m.bone(n, p, ...(i ? [0, 2.7, 0] : [(q - 1) * .8, -.6, -1]), i ? 8 - i : 196 - q * 6, 0, i ? (q - 1) * -3 : (q - 1) * 12); m.by[n].an = [sway('rx', 2 + i * .4, 1.5, q - i * .5), sway('rz', 2 + i * .5, 1.2, q * 2 - i * .5)]; m.box(n, -w / 2, 0, -w / 2, w, 1.7, w, i % 2 ? b3 : b2); m.box(n, -w * .24, 1.6, -w * .24, w * .48, 1.2, w * .48, b1); m.box(n, -w * .75, .4, -w * .2, w * 1.5, .6, w * .4, b4); p = n; } }
  } });

/* ===== ゾンビホース：腐ったたてがみが、緑の炎になって流れる ===== */
def({ id: 'zombie_horse', entities: ['zombie_horse'], models: ['zombie_horse'], root: 1.06, legs: ['right_front_leg', 10],
  parts: { mane: { s: [.6, 1, .6] }, tail: { s: [.6, .6, .6] } },
  build(m, at, shed) {
    const F = [['#1c7a34', '#38c440', '#a6f45a', '#f4ffc4'], ['#1c7a35', '#38c441', '#a6f45b', '#f4ffc5']].map(a => a.map((c, i) => Mat.lit(c, .66 + i * .11))), W = [['#eaffb0', '#2cc84a'], ['#b8ff70', '#12903c'], ['#eaffb1', '#2cc84b']].map(([a, b]) => Mat.flame(a, b)), bn = Mat.soft('#d8d0b4'), b2 = Mat.soft('#efe9d4'), fl = Mat.soft('#5a2f34'), rg = Mat.soft('#3f5a34'), r2 = Mat.soft('#5c7a44'), ey = Mat.glow('#d2ff6a'); F[1].forEach(x => shed.add(x)); shed.add(W[2]); /* 背中の炎は、鞍を付けると消える */
    /* 重く燃える炎：いったん立ち上がり、後ろへ長くたなびく。先は千切れる */
    const lick = (n, p, pos, r, L, w, ph, set = 0, bend = -12) => chain(m, n, p, pos, r, [[L * .26, w], [L * .24, w * .92, bend], [L * .24, w * .6, bend], [L * .24, w * .34, -bend * .8], [L * .2, w * .16, -bend * 1.4]], [F[set][0], F[set][1], F[set][1], F[set][2], F[set][3]], j => [sway('rx', 3.5 + j * 1.3, 2.2, ph + j * -.8), sway('rz', 3 + j * 1.3, 1.8, ph * 1.7 + j * -.8)]);
    /* 炎の幕：先がゆらめく薄い火。縦横に重ねて、ふくらみを出す */
    const sheet = (n, p, pos, r, w, h, k, ph) => { m.bone(n, p, ...pos, ...r); m.by[n].an = [sway('sy', .14, 7, ph), sway('rx', 5, 2.4, ph), sway('rz', 4, 1.9, ph * 1.6)]; m.box(n, -w / 2, 0, 0, w, h, 0, W[k]); m.box(n, 0, 0, -w / 2, 0, h, w, W[k]); };
    const ember = (id, p, list) => list.forEach(([x, y, z, k], i) => { m.bone(id + i, p, x, y, z, i * 40, i * 25); m.by[id + i].an = [sway('y', 1.6, 2.4, i * 1.9), sway('x', .8, 1.7, i)]; m.box(id + i, -k / 2, -k / 2, -k / 2, k, k, k, F[0][2 + i % 2]); });
    at('head_parts'); for (let i = 0; i < 8; i++) sheet('sm' + i, 'head_parts', [0, 11 - i * 2, -5], [-48 - i * 4, (i % 2 ? 1 : -1) * 12, (i % 3 - 1) * 14], 8, 15 + Math.sin(i / 7 * Math.PI) * 4 - (i % 2) * 2.4, i % 2, i * 1.1); ember('em', 'head_parts', [[3, 18, -9, .7], [-3.4, 15, -14, .5], [1.4, 20, -15, .45], [-1.6, 9, -20, .6], [3.6, 6, -18, .45], [-4, 21, -7, .4]]);
    at('body'); for (let i = 0; i < 6; i++) sheet('sb' + i, 'body', [(i % 3 - 1) * 1.6, 7.6, 13 - i * 3.2], [-44, 0, (i % 3 - 1) * -16], 8, 10 + (i % 2) * 2, 2, i * 1.3); at('tail'); for (let i = 0; i < 5; i++) sheet('st' + i, 'tail', [(i - 2) * .9, -1 - i % 2 * 2, -2], [-128 + (i % 3) * 14, 0, (i - 2) * -9], 10, 25 - (i % 2) * 5, i % 2, i); ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, i) => { at(l); for (let q = 0; q < 3; q++) { const a = q * 120 + 40; sheet('sh' + i + q, l, [(i % 2 ? 1 : -1) + Math.sin(a * D2R) * 1.8, -10, (i < 2 ? -.1 : -1) + Math.cos(a * D2R) * 1.8], [Math.cos(a * D2R) * 14 - 22, 0, Math.sin(a * D2R) * -14], 6, 9.6, q % 2, i + q); } });
    at('head_parts'); at('head'); for (let i = 0; i < 9; i++) for (const q of [-1, 0, 1]) lick('mn' + i + 'q' + (q + 1), 'head_parts', [q * .8, 11 - i * 1.9, -4.8 - (i > 6 ? .6 : 0) + (q ? 0 : .3)], [-52 - i * 4 - (q ? 10 : 0), 0, q * -(16 + (i % 3) * 8)], (q ? 10 : 13.5) + Math.sin(i / 8 * Math.PI) * 4.4 - (i % 2) * 1.6, q ? 2 : 2.4, i + q * 2); for (let i = 0; i < 4; i++) lick('fr' + i, 'head_parts', [(i - 1.5) * .9, 11, -2.2 + (i % 2) * .8], [2 - i * 4, 0, (i - 1.5) * -22], 6.6, 1.6, i, 0, -14); both(s => { m.box('head_parts', X(s, 2.95, .3), 7.6, -.6, .3, 1.4, 1.6, ey); lick('ey' + s, 'head_parts', [s * 3, 8.6, -.8], [-72, 0, s * -14], 4.6, .9, s); });
    /* 背から腰：燃え広がる */
    at('body'); for (let i = 0; i < 8; i++) for (const q of [-1, 0, 1]) lick('bk' + i + 'q' + (q + 1), 'body', [q * 2.4, 7.8 - Math.abs(q) * .3, 14 - i * 2.4], [-48 - (i % 2) * 8, 0, q * -30], (q ? 6.4 : 9.4) - i * .2, q ? 1.9 : 2.4, i * .7 + q, 1);
    /* 尾：いちばん大きな炎 */
    at('tail'); for (let i = 0; i < 13; i++) { const a = i * 137.5 * D2R, r = i / 13; chain(m, 'tl' + i, 'tail', [Math.cos(a) * 1.4, -1 - r * 3, -2 + Math.sin(a) * 1.4], [-130 + Math.sin(a) * 18, 0, Math.cos(a) * -20], [[6, 3.4], [6.4, 3.2, 12], [6, 2.5, 13], [5, 1.7, 8], [4, 1, -10], [2.6, .5, -14]], [F[0][0], F[0][1], F[0][1], F[0][2], F[0][2], F[0][3]], j => [sway('rx', 3.5 + j, 2, i + j * -.8), sway('rz', 3.5 + j, 1.6, i * 2 + j * -.8)]); }
    /* 裂けたわき腹：あばらがのぞき、ぼろの皮が垂れる */
    at('body'); [[2.2, 1.6, 2, 2.6], [3.6, .2, 2.6, 5], [5.8, -.8, 2.4, 6.4], [7.6, -.2, 2.2, 6.2], [9.2, .8, 1.8, 4.2], [10.6, 2, 1.2, 2]].forEach(([z, y, d, h], i) => { m.box('body', 4.75, y, z, .45 + (i % 2) * .02, h, d, fl); m.box('body', 4.7, y - .4, z + .3, .7, .6, d * .7, r2); m.box('body', 4.7, y + h - .2, z + .2, .8, .7, d * .8, rg); }); [[4, 4.9, 1.9, 8], [6.3, 5.4, 2.6, -3], [8.4, 5, 2.2, -12]].forEach(([z, y, L, t], i) => chain(m, 'ri' + i, 'body', [4.8, y, z], [t, 0, -158 + i * 4], [[L, .85], [L, .95, 6, -10], [L * .8, .8, 8, -18], [i === 1 ? .7 : L * .5, .5, 8, -20]], [bn, b2, bn, b2])); both(s => { for (let i = 0; i < 9; i++) { const L = 2.6 + (i * 7 % 5) * .8; strip(m, 'rg' + s + i, 'body', [s * 5.05, (s > 0 && i > 2 && i < 7 ? -.6 : 1.4) - (i % 2) * .8, 15 - i * 2.2], [180, s * 90, 0], [[L * .4, 2.1], [L * .36, 1.5, -5], [L * .3, .6, -5]], .35, [rg, i % 2 ? r2 : rg, r2], j => [sway('rx', 1.5 + j * 1.5, 1.5, i - j * .6)]); } });
    /* ひづめ：足元で燃える */
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, i) => { at(l); const x = i % 2 ? 1 : -1, z = i < 2 ? -.1 : -1; for (let q = 0; q < 4; q++) { const a = (q * 90 + 45) * D2R; lick('hf' + i + q, l, [x + Math.sin(a) * 1.8, -9.6, z + Math.cos(a) * 1.8], [Math.cos(a) * 16 - 34, 0, Math.sin(a) * -18], 6.6 + (q % 2) * 2.4, 2.2, q + i * 2, 0, -9); } m.box(l, x - 2.2, -10.02, z - 2.2, 4.4, 1.6, 4.4, F[0][0]); });
  } });

/* ===== ヤマネコ：毛の斑点が、花の咲くジャングルの葉になる ===== */
def({ id: 'ocelot', entities: ['ocelot'], models: ['ocelot'], root: 1.38, legs: ['right_front_leg', 10],
  parts: { head: { p: [0, -.6, -.4], s: [1.3, 1.3, 1.25] }, body: { s: [1.2, 1, 1.12] }, tail1: { s: [1.4, 1, 1.4] }, tail2: { s: [1.4, 1, 1.4] } },
  build(m, at) {
    const l0 = Mat.lit('#2a5e2c', .15), l1 = Mat.lit('#3c8436', .15), l2 = Mat.lit('#5cac42', .15), l3 = Mat.lit('#94d25c', .15), br = Mat.soft('#5c3a1e'), P = { p: ['#d83a7c', '#f474a4', '#ffc0d8'], o: ['#e85a1c', '#ff9438', '#ffd07a'], y: ['#e8a81c', '#ffd23e', '#fff09a'], v: ['#6a42c8', '#9a72ee', '#d8c2ff'] }, cn = Mat.lit('#ffe45a', .5), ey = Mat.glow('#9cff5a'); for (const k in P) P[k] = P[k].map(c => Mat.lit(c, .15));
    const leaf = (n, p, pos, rot, L, w, ph, dk = 0) => { m.bone(n + 'o', p, ...pos, ...rot); strip(m, n, n + 'o', [0, 0, 0], [0, 0, 0], [[L * .22, w * .55], [L * .25, w, 12], [L * .24, w * .86, 12], [L * .19, w * .54, 10], [L * .15, w * .24, 8]], .2, [dk ? l0 : l1, l1, l2, l2, l3], j => [sway('rx', 1.6 + j * 1.2, 1.5, ph - j * .5)]); m.box(n + '_1', -.07, 0, -.15, .14, L * .28, .3, l3); };
    const flower = (n, p, pos, rot, k, c, ph) => { m.bone(n, p, ...pos, ...rot); m.by[n].an = [sway('rz', 3, 1.4, ph), sway('sx', .04, 1.8, ph)]; for (let i = 0; i < 5; i++) { m.bone(n + i, n, 0, 0, 0, 0, i * 72); strip(m, n + 'p' + i, n + i, [0, .05, .15 * k], [62, 0, 0], [[.7 * k, .75 * k], [.8 * k, 1.15 * k, -8], [.5 * k, .7 * k, 24]], .16 * k + .06, P[c]); } m.box(n, -.28 * k, 0, -.28 * k, .56 * k, .6 * k, .56 * k, cn); m.box(n, -.1 * k, .5 * k, -.1 * k, .2 * k, .9 * k, .2 * k, cn); };
    /* 斑点：茶色い芯のまわりに葉が輪になって開く。u=胴の周りの角度（0=背） */
    at('body'); m.bone('up', 'body', 0, 0, 0, -90);
    /* 葉の輪は、骨を回してから外へ倒す */
    const ros = (n, u, z, k, c, ph) => { const S = Math.sin(u * D2R), C = Math.cos(u * D2R), q = 1 / Math.max(Math.abs(S) / 2.05, Math.abs(C) / 3.05), b = n + 'b'; m.bone(b, 'up', S * q, -5 + C * q, z, 0, 0, -u); m.box(b, -.5 * k, -.15, -.5 * k, k, .4, k, br); for (let i = 0; i < 6; i++) { m.bone(n + 'r' + i, b, 0, .1, 0, 0, i * 60 + ph * 23); leaf(n + 'l' + i, n + 'r' + i, [0, 0, .35 * k], [58 + (i % 2) * 12, 0, 0], 2.6 * k, 1.25 * k, ph + i, i % 3 === 0); } if (c) flower(n + 'f', b, [0, .35, 0], [0, ph * 40, 0], k * 1.05, c, ph); };
    [[0, -5, 1, 'p'], [62, -6.4, .8, 0], [-58, -5.6, .85, 'y'], [28, -9, .9, 'o'], [-34, -9.6, .9, 0], [92, -9.8, .74, 'v'], [-94, -9, .74, 0], [4, -12.6, 1, 'v'], [64, -13, .84, 0], [-62, -13.4, .84, 'p'], [30, -16.2, .9, 0], [-28, -16.6, .9, 'o'], [92, -16.4, .74, 'y'], [-94, -16.8, .74, 0], [2, -18.4, .8, 'p']].forEach(([u, z, k, c], i) => ros('sp' + i, u, z, k, c, i));
    /* えり巻き：大きな葉が顔をふちどる */
    at('head'); for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = i * 40 + r * 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R); if (r === 0 && C < -.9) continue; m.bone('mn' + r + i, 'head', S * 2, C * 1.5, -.9 - r * .8, 0, 0, -a); leaf('mf' + r + i, 'mn' + r + i, [0, 0, 0], [-24 - r * 22 - (i % 2) * 9, 180, (i * 7 % 5 - 2) * 5], 4 + r * 1 + (i * 5 % 4) * .75, 2.1, i + r, r); } [[-1.7, 2, .2, 20, 26, 'p', .9], [1.8, 2.1, -.2, 16, -30, 'o', .8], [.2, 2.4, -.8, -10, 0, 'y', .7]].forEach(([x, y, z, a, c, k, q], i) => flower('hf' + i, 'head', [x, y, z], [a, 0, c], q, k, i)); both(s => m.box('head', X(s, .8, 1.1), .1, 2.98, 1.1, .7, .14, ey));
    /* 尾：葉の付いたつるになり、先に大輪の花 */
    at('tail1'); at('tail2'); ['tail1', 'tail2'].forEach((t, q) => { for (let i = 0; i < 7; i++) { m.bone('tr' + q + i, t, 0, -.6 - i * 1.05, -.5, 0, i * 137.5); leaf('tf' + q + i, 'tr' + q + i, [0, 0, .4], [128 + (i % 2) * 12, 0, 0], 2.8 + (i % 3) * .3, 1.15, i + q * 7, i % 3 === 0); } }); { let p = 'tail2'; for (let i = 0; i < 8; i++) { const n = 'tv' + i, w = .95 - i * .06; m.bone(n, p, 0, i ? 1.5 : -7.6, i ? 0 : -.5, i ? 24 - i : 186); m.by[n].an = [sway('rx', 2 + i * .3, 1.4, i * -.5), sway('rz', 3 + i * .3, 1.1, i * -.5)]; m.box(n, -w / 2, 0, -w / 2, w, 1.7, w, i % 2 ? l1 : l0); for (let j = 0; j < 2; j++) { m.bone(n + 'r' + j, n, 0, .6, 0, 0, i * 97 + j * 180); leaf(n + 'l' + j, n + 'r' + j, [0, 0, .3], [54, 0, 0], 2.7, 1.1, i + j, j); } p = n; } flower('te', p, [0, 1.6, 0], [0, 0, 0], 1.9, 'p', 3); }
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); const f = q < 2, z = f ? -1 : -2; for (let i = 0; i < 4; i++) { m.bone('lr' + q + i, l, 0, f ? -4.6 : -2, z, 0, i * 90 + 45); leaf('lf' + q + i, 'lr' + q + i, [0, 0, 1], [140, 0, 0], 2.2, 1, i + q, i % 2); } });
  } });

/* ===== 村人ゾンビ：体を破って、濁った緑の結晶が突き出す ===== */
def({ id: 'zombie_villager', entities: ['zombie_villager'], models: ['zombie_villager', 'zombie_villager_no_hat'], root: 1.18, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.2, -.8], s: [1.12, 1.12, 1.12] }, body: { r: [5, 0, 0], s: [1.2, 1, 1.24] }, right_arm: { p: [-1.6, 0, 0], s: [1.6, 1.16, 1.6] }, left_arm: { p: [1, 0, 0], s: [1.15, 1.04, 1.15] }, right_leg: { p: [-.2, 0, 0], s: [1.15, 1, 1.15] }, left_leg: { p: [.2, 0, 0], s: [1.15, 1, 1.15] } },
  build(m, at) {
    const C = ['#2e4a26', '#44682e', '#5f8a38', '#84ac48', '#b4d068'].map(c => Mat.lit(c, .15)), hi = Mat.lit('#dcf08c', .5), sl = Mat.lit('#4c6a2a', .15), s2 = Mat.lit('#789a3a', .15), fl = Mat.soft('#5a2c30'), ey = Mat.glow('#ff5a3a'), br = Mat.soft('#2c3022');
    /* 結晶：六角の柱がねじれ、先がかけている。中ほどに光の筋 */
    const cry = (n, p, pos, rot, L, w, k, ph) => { m.bone(n, p, ...pos, ...rot); m.by[n].an = [sway('rz', .7, 1.1, ph), sway('rx', .7, .9, ph)]; m.bone(n + 'x', n, 0, 0, 0, 0, 45 + k * 7); [[0, .3, 1.12, 0], [.28, .3, 1, 1], [.56, .22, .8, 2], [.76, .15, .54, 3], [.9, .1, .28, 4]].forEach(([y, h, q, c], i) => { const W = w * q; m.box(n, -W / 2, y * L, -W / 2, W, h * L + .02, W, C[Math.min(4, c + (k % 2))]); m.box(n + 'x', -W * .44, y * L, -W * .44, W * .88, h * L, W * .88, C[c]); }); m.box(n, -w * .1, L * .16, w * .49, w * .2, L * .42, .14, hi); };
    const burst = (id, p, list) => list.forEach(([x, y, z, a, c, L, w], i) => cry(id + i, p, [x, y, z], [a, 0, c], L, w, i, i * 1.3));
    /* 裂け目：盛り上がった肉と、しみ出す緑のうみ */
    const wound = (id, p, x, y, z, r, ry) => { m.bone(id, p, x, y, z, 0, ry); for (let i = 0; i < 9; i++) { const a = i * 40, q = r * (.85 + (i * 5 % 3) * .12); m.bone(id + i, id, Math.sin(a * D2R) * q, Math.cos(a * D2R) * q, 0, 0, 0, -a); m.box(id + i, -r * .42, -r * .3, -.35, r * .84, r * .5, .9, i % 2 ? fl : br); } for (let i = 0; i < 3; i++) strip(m, id + 'd' + i, id, [(i - 1) * r * .6, -r * .7, .3], [180, 0, 0], [[1.4 + (i * 2 % 3) * .7, .8], [1.2, .55], [.6, .75]], .35, [sl, s2, s2], j => [sway('sy', .08, 1.5, i)]); };
    /* 右肩から背中：いちばん大きな群れ */
    at('body'); wound('wa', 'body', -2, -2, -3, 2.6, 180); burst('ba', 'body', [[-3, .4, -1.6, -22, 24, 13, 3], [-1, 0, -2.4, -34, 4, 10.4, 2.5], [-4.2, -1, -1.4, -14, 52, 9.6, 2.4], [1.2, -.6, -2.6, -46, -20, 7.8, 2], [-2.6, -3.4, -2.8, -70, 22, 8, 2.2], [.8, -5, -2.8, -82, -10, 6, 1.8], [-3.6, -6.6, -2.4, -88, 36, 5.6, 1.6], [2.8, -1.8, -2.4, -58, -44, 5, 1.5], [-.8, -8.4, -2.8, -104, 8, 4.4, 1.4]]);
    wound('wb', 'body', 1.4, -5.6, 3, 1.7, 0); burst('bb', 'body', [[1.2, -5, 2.6, 66, -12, 5.4, 1.5], [2.4, -6.2, 2.4, 78, -40, 4.2, 1.2], [.2, -6.4, 2.6, 92, 18, 3.8, 1.1], [1.8, -4, 2.6, 42, -26, 3.4, 1]]);
    /* 右腕：結晶にのまれ、手が大きなかぎ爪になる */
    at('right_arm'); burst('ra', 'right_arm', [[-2.4, 1, 0, -6, 66, 7.4, 2.2], [-2.6, -1.4, .8, 26, 88, 5.8, 1.8], [-2.4, -3.8, -.8, -26, 98, 5, 1.6], [-1, 1.8, -1.4, -40, 22, 5.4, 1.7], [-2.2, -6.4, .4, 10, 112, 4.2, 1.4]]); m.box('right_arm', -3.3, -8.4, -2.3, 4.6, 3.4, 4.6, C[1]); for (let i = 0; i < 4; i++) cry('cl' + i, 'right_arm', [-2.5 + i * 1, -8.6, (i % 2) * .8 - .4], [172 + (i % 2) * 14, 0, (i - 1.5) * -9], 5.4 - Math.abs(i - 1.5), 1.2, i, i);
    /* 頭：片側のひたいを破る。目は出す */
    at('head'); burst('ha', 'head', [[-2.6, 9.4, -.4, -14, 18, 7.6, 2.1], [-.6, 9.8, -1.4, -30, -4, 5.6, 1.7], [-3.8, 7.6, -1, -18, 56, 5.4, 1.7], [-3.6, 8.6, 1.6, 22, 40, 4, 1.3], [1, 9.8, .2, 4, -26, 3.8, 1.2], [-2.4, 6.6, -3.8, -84, 16, 4.6, 1.5]]); both(s => { m.box('head', X(s, 1, 1.9), 3.2, 3.98, 1.9, 1, .18, ey); m.bone('bw' + s, 'head', s * 1.9, 4.9, 4, 0, 0, s * 12); m.box('bw' + s, -1.9, -.4, 0, 3.8, .9, .45, br); });
    at('left_arm'); burst('la', 'left_arm', [[2.4, -2.4, 0, -4, -76, 4, 1.3], [2.4, -5, .8, 20, -92, 3.2, 1.1]]); both(s => { const l = side(s) + '_leg'; at(l); burst('lg' + s, l, s > 0 ? [[1.8, -5, 0, 6, -70, 3.2, 1.1]] : [[-1.8, -3, .4, 14, 72, 4.6, 1.5], [-1.6, -6, -.6, -20, 86, 3.6, 1.2], [-.4, -8, 1.8, 74, 10, 3, 1]]); });
    /* 足元にもこぼれて育つ */
    at('root'); [[-6, -2, 4.4, 1.5, 24], [-7.4, 1.6, 3, 1.1, 34], [5.6, -3.6, 3, 1.1, -20], [-3.4, -5.4, 3.6, 1.3, 8], [6.6, 2, 2.2, .9, -30]].forEach(([x, z, L, w, c], i) => cry('gr' + i, 'root', [x, -24.2, z], [z * 4, 0, c], L, w, i, i));
  } });

/* ===== 行商人：背中の荷物が、体の何倍もの山になる ===== */
def({ id: 'wandering_trader', entities: ['wandering_trader'], models: ['wandering_trader'], root: 1.14, legs: ['right_leg', 12],
  parts: { head: { p: [0, 0, -1], s: [1.1, 1.1, 1.1] }, body: { r: [6, 0, 0], s: [1.2, 1, 1.2] }, arms: { p: [0, .4, -.8], s: [1.15, 1.08, 1.1] }, right_leg: { p: [-.3, 0, 0], s: [1.15, 1, 1.15] }, left_leg: { p: [.3, 0, 0], s: [1.15, 1, 1.15] } },
  build(m, at) {
    const w1 = Mat.wood('#8a6238'), w2 = Mat.wood('#6a4828'), rp = Mat.soft('#c8a870'), sk = ['#8a6a48', '#a4845c', '#bc9c70', '#d0b48a'].map(c => Mat.lit(c, .15)), tc = ['#8e4a2e', '#b0603a', '#cc7a4c', '#de9468'].map(c => Mat.lit(c, .15)), bl = Mat.soft('#2f56a8'), b2 = Mat.soft('#4a78cc'), gd = Mat.soft('#e8b84a'), rd = Mat.soft('#b83a3a'), r2 = Mat.soft('#d86458'), gn = Mat.soft('#3f8a4c'), g2 = Mat.soft('#6cb45c'), cr = Mat.soft('#f0e4c8'), pu = Mat.soft('#7a4aa8'), dk = Mat.soft('#33302e'), lt = Mat.glow('#ffd06a'), l2 = Mat.lit('#fff0c0', 1), eg = Mat.gem('#3df08c');
    /* 荷物だけをひとまわり大きく組む */
    const M0 = m, K = 1.32, own = p => p === 'body' || p === 'head' || p === 'ht'; m = Object.create(M0); m.bone = (n, p, x, y, z, ...r) => own(p) ? M0.bone(n, p, x, y, z, ...r) : M0.bone(n, p, x * K, y * K, z * K, ...r); m.box = (b, x, y, z, w, h, d, t) => own(b) ? M0.box(b, x, y, z, w, h, d, t) : M0.box(b, x * K, y * K, z * K, w * K, h * K, d * K, t);
    const put = (n, p, pos, rot) => { m.bone(n, p, ...pos, ...rot); return n; };
    const crate = (n, p, pos, rot, w, h, d) => { put(n, p, pos, rot); m.box(n, -w / 2, 0, -d / 2, w, h, d, w1); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => m.box(n, a * w / 2 - .45, -.1, b * d / 2 - .45, .9, h + .2, .9, w2)); m.box(n, -w / 2 - .1, h * .42, -d / 2 - .12, w + .2, .7, d + .24, w2); };
    const sack = (n, p, pos, rot, r, M = sk) => { put(n + 'o', p, pos, rot); blob(m, n, n + 'o', [0, r * .8, 0], r, M, null, 0); m.by[n].an = []; m.box(n + 'o', -r * .34, r * 1.6, -r * .34, r * .68, r * .5, r * .68, M[1]); m.box(n + 'o', -r * .42, r * 1.62, -r * .42, r * .84, r * .16, r * .84, rp); m.box(n + 'o', -r * .5, r * 2, -r * .5, r, r * .2, r, M[2]); };
    /* 巻いたじゅうたん：横向きの丸太の形。両はしに渦 */
    const roll = (n, p, pos, rot, L, r, a, b) => { put(n, p, pos, rot); for (const [q, z] of [[1, .42], [.75, .75], [.42, 1]]) m.box(n, -L / 2, r - r * q, -r * z, L, r * 2 * q, r * 2 * z, a); for (const x of [-L * .3, 0, L * .3]) for (const [q, z] of [[1.03, .44], [.78, .78], [.44, 1.03]]) m.box(n, x - L * .05, r - r * q, -r * z, L * .1, r * 2 * q, r * 2 * z, b); both(s => { m.box(n, X(s, L / 2 - .02, .14), r * .55, -r * .45, .14, r * .9, r * .9, b); m.box(n, X(s, L / 2, .2), r * .8, -r * .2, .2, r * .4, r * .4, a); }); };
    const pot = (n, p, pos, rot, r, pl) => { put(n + 'o', p, pos, rot); blob(m, n, n + 'o', [0, r * .85, 0], r, tc, null, 0); m.by[n].an = []; m.box(n + 'o', -r * .5, r * 1.5, -r * .5, r, r * .5, r, tc[1]); m.box(n + 'o', -r * .68, r * 1.9, -r * .68, r * 1.36, r * .3, r * 1.36, tc[3]); if (pl) for (let i = 0; i < 6; i++) { put(n + 'r' + i, n + 'o', [0, r * 2, 0], [0, i * 60, 0]); strip(m, n + 'l' + i, n + 'r' + i, [0, 0, r * .2], [24 + (i % 2) * 20, 0, 0], [[r * .9, r * .5], [r * .9, r * .7, 22], [r * .7, r * .3, 26]], .22, [gn, g2, g2], j => [sway('rx', 3 + j * 2, 1.5, i - j * .5)]); } };
    const lamp = (n, p, pos, L, k, ph) => { put(n, p, pos, [0, 0, 0]); m.by[n].an = [sway('rz', 7, 1.7, ph), sway('rx', 6, 1.4, ph)]; m.box(n, -.12, -L, -.12, .24, L, .24, rp); m.box(n, -.9 * k, -L - .5 * k, -.9 * k, 1.8 * k, .6 * k, 1.8 * k, dk); m.box(n, -.7 * k, -L - 2.3 * k, -.7 * k, 1.4 * k, 1.9 * k, 1.4 * k, lt); m.box(n, -.4 * k, -L - 2 * k, -.8 * k, .8 * k, 1.3 * k, 1.6 * k, l2); m.box(n, -.9 * k, -L - 2.8 * k, -.9 * k, 1.8 * k, .5 * k, 1.8 * k, dk); };
    /* 背負子（しょいこ）。上の荷ほど、ゆっくり大きくゆれる */
    at('body'); put('pk', 'body', [0, -13, -3.4], [-5, 0, 0]); both(s => { m.box('pk', X(s, 3, .9), -1, -.9, .9, 19, .9, w2); m.box('body', X(s, 1.8, 1.4), -10, 2.95, 1.4, 10.4, .35, rp); }); [1, 6, 11, 16].forEach(y => m.box('pk', -4.4, y, -1, 8.8, .8, .8, w1)); m.box('pk', -5.4, -1.2, -7.4, 10.8, 1, 7.2, w1);
    crate('c0', 'pk', [-1.2, -.2, -4.2], [0, 5, 0], 8, 6, 6); sack('s0', 'pk', [4.6, -.2, -4], [0, 30, -6], 2.6); roll('r0', 'pk', [0, 5.8, -4], [0, -4, 1], 14, 1.9, rd, gd); roll('r1', 'pk', [.4, 9.2, -4.6], [0, 6, -2], 12.4, 1.7, bl, cr);
    put('p2', 'pk', [0, 12.2, -4.2], [0, 0, 2]); m.by.p2.an = [sway('rz', 1.2, 1.1), sway('rx', .8, .9)]; crate('c1', 'p2', [2.2, 0, 0], [0, -12, 0], 6, 5, 5.4); pot('q0', 'p2', [-3.6, 0, .6], [0, 0, 6], 2.7, 1); sack('s1', 'p2', [-3.4, 0, -3.4], [0, 0, 10], 2.3); sack('s2', 'p2', [6.4, .4, -1], [0, 40, -14], 2.1, tc);
    [[gn, 1.1, 5], [pu, 1, -8], [rd, 1.2, 12], [bl, .9, -3]].reduce((y, [c, h, r], i) => { put('bk' + i, 'p2', [2, y, .4], [0, r, 0]); m.box('bk' + i, -2.2, 0, -1.6, 4.4, h, 3.2, c); m.box('bk' + i, -2.05, h * .2, -1.7, 4.2, h * .6, 3.2, cr); return y + h; }, 5);
    put('p3', 'p2', [-.6, 6.2, -1.4], [0, 0, -4]); m.by.p3.an = [sway('rz', 1.8, 1.1, -.5), sway('rx', 1.2, .9, -.5)]; roll('r2', 'p3', [-.4, 2.8, 0], [0, -14, 5], 11, 1.6, g2, gd); sack('s3', 'p3', [-2.8, 0, .4], [0, 0, 6], 2); crate('c2', 'p3', [-1, 6, 0], [0, 20, 0], 5, 4.2, 4.6); pot('q1', 'p3', [3.4, 5.8, .4], [0, 0, -10], 1.9, 0); sack('s4', 'p3', [-5, 5.4, -.6], [0, 0, 18], 1.7, tc);
    put('p4', 'p3', [-.8, 10.4, 0], [0, 0, 5]); m.by.p4.an = [sway('rz', 2.6, 1.1, -1), sway('rx', 1.8, .9, -1)]; pot('q2', 'p4', [-1.2, 0, 0], [0, 0, 0], 2, 1); sack('s5', 'p4', [2.8, 0, .2], [0, 20, -8], 1.6); [[2, 3, .8, -20], [3, 3.2, .4, 10], [3.6, 2.8, 1, 34]].forEach(([x, y, z, c], i) => { put('gm' + i, 'p4', [x, y, z], [10, i * 30, -c]); m.box('gm' + i, -.35, 0, -.35, .7, 1.2, .7, eg); });
    /* いちばん上：縞の日よけ傘 */
    put('um', 'p4', [1.6, 2, -.6], [6, 0, -6]); m.box('um', -.35, 0, -.35, .7, 9, .7, w2); for (let i = 0; i < 12; i++) { put('ur' + i, 'um', [0, 9, 0], [0, i * 30, 0]); strip(m, 'uv' + i, 'ur' + i, [0, 0, 0], [98, 0, 0], [[3, 1.7], [3, 3.2, 9], [2.4, 4.3, 12], [1.1, 3.6, 40]], .35, i % 2 ? [bl, bl, bl, gd] : [cr, cr, cr, gd], j => [sway('rx', .6 + j * .4, 1.3, i - j * .4)]); } m.box('um', -.5, 8.8, -.5, 1, 1.4, 1, gd);
    /* 垂れ下がる灯り・布・小物 */
    lamp('l0', 'pk', [-6.8, 9, -4], 2, 1.1, 0); lamp('l1', 'p2', [7.6, 5.4, -1], 1.8, 1, 2); lamp('l2', 'p3', [-6, 4.6, 1.4], 2.6, .9, 4); lamp('l3', 'um', [0, 7, 7.6], 1.4, .85, 1); m.box('pk', -7.2, 8.9, -4.3, 7, .5, .5, w2);
    [[-5.6, 5.6, rd, gd, 6], [6, 6, b2, cr, 7], [4.4, 9, gn, gd, 5], [-4.6, 9.4, pu, cr, 5.6]].forEach(([x, y, c, d, L], i) => strip(m, 'fl' + i, 'pk', [x, y, -6.6 + (i % 2) * .8], [180, 0, (i % 2 ? 1 : -1) * 6], [[L * .34, 2.4], [L * .3, 2.3, -4], [L * .26, 2, -4], [L * .12, 1.6]], .28, [c, d, c, d], j => [sway('rx', 3 + j * 2, 1.5, i - j * .6)])); for (let i = 0; i < 5; i++) { put('tk' + i, 'pk', [-4.4 + i * 2.2, -1, -7.4], [0, 0, 0]); m.by['tk' + i].an = [sway('rz', 8, 1.8, i), sway('rx', 6, 1.5, i)]; const L = 1.4 + (i * 3 % 4) * .7; m.box('tk' + i, -.1, -L, -.1, .2, L, .2, rp); m.box('tk' + i, -.6, -L - 1.2, -.6, 1.2, 1.3, 1.2, [gd, eg, r2, gd, b2][i]); }
    at('head'); m.bone('ht', 'head', 0, 10, 0); for (let i = 0; i < 3; i++) strip(m, 'fe' + i, 'ht', [1.6 - i * .5, -.6, -2.4 - i * .3], [-40 - i * 14, 0, -14 + i * 12], [[2, .9], [2.2, 1.3, -14], [1.8, .7, -18]], .2, [[gd, r2, b2][i], [gd, r2, b2][i], cr], j => [sway('rx', 3 + j * 2, 1.6, i - j * .5)]);
  } });

/* ===== 発光イカ：体が光る星空になり、星の輪がめぐる ===== */
def({ id: 'glow_squid', entities: ['glow_squid'], models: ['glow_squid'], root: 1.12, legs: null, lift: 14,
  parts: Object.fromEntries([['body', { s: [1.04, 1.04, 1.04] }], ...Array.from({ length: 8 }, (_, i) => ['tentacle' + i, { s: [.9, .3, .9] }])]),
  build(m, at) {
    const n1 = Mat.night('#0c1238', '#3a2a86', 1), n2 = Mat.night('#141c54', '#7a3aa8', 1), n3 = Mat.night('#1c2c7a', '#2a8ab8', 1), n4 = Mat.lit('#3f7ad8', .9), n5 = Mat.lit('#74d4f4', 1), st = Mat.lit('#ffffff', 1), s2 = Mat.lit('#ffe9a0', 1), s3 = Mat.lit('#9fe8ff', 1), pk = Mat.lit('#e48cf4', 1), ln = Mat.lit('#5a86e0', .9), dk = Mat.lit('#070a20', .9);
    /* 星：十字にのびる光 */
    const star = (n, p, pos, k, mt, ph, rot = [0, 0, 0]) => { m.bone(n, p, ...pos, ...rot); m.by[n].an = [sway('sx', .22, 3, ph), sway('sy', .22, 3, ph)]; m.box(n, -k * .22, -k, -.12, k * .44, k * 2, .24, mt); m.box(n, -k, -k * .22, -.12, k * 2, k * .44, .24, mt); m.box(n, -k * .42, -k * .42, -.2, k * .84, k * .84, .4, st); };
    at('body');
    /* 夜空のドーム：体をすっぽり包み、先は流れ星のようにとがる */
    [[6.4, -8.2, 14.2]].forEach(([r, y, h]) => { m.box('body', -r, y, -r, r * 2, h, r * 2, n1); m.box('body', -r * .78, y + .3, -r * 1.14, r * 1.56, h - .3, r * 2.28, n1); m.box('body', -r * 1.14, y + .3, -r * .78, r * 2.28, h - .3, r * 1.56, n1); }); [[7.25, 5.9, 1.5], [7, 7.3, 1.4], [6.6, 8.6, 1.3], [6, 9.8, 1.2], [5.2, 10.9, 1.1], [4.2, 11.9, 1], [3, 12.8, .9], [1.7, 13.6, .8]].forEach(([r, y, h], i) => { const M = i < 4 ? n1 : n2; m.box('body', -r, y, -r * .5, r * 2, h, r, M); m.box('body', -r * .5, y, -r, r, h, r * 2, M); m.box('body', -r * .8, y, -r * .8, r * 1.6, h, r * 1.6, M); }); star('tp', 'body', [0, 16.4, 0], 2.1, s2, 0);
    /* 左右のひれ：オーロラの布 */
    both(s => { for (let i = 0; i < 6; i++) { const L = [5, 8, 9.6, 9, 7, 4.4][i]; strip(m, 'fi' + s + i, 'body', [s * 5.2, 5.4 + i * 1.8, 0], [0, 0, s * (-96 + i * 4)], [[L * .36, 2], [L * .34, 2, 0, s * 6], [L * .3, 1.7, 0, s * 6]], .6, [n2, n4, i % 2 ? n5 : pk], j => [sway('rx', 5 + j * 7, 1.6, i * .5 - j * .7)]); } });
    /* 顔：大きな光る目 */
    both(s => { const x = s * 2.7; disc(m, 'body', x, -2.2, 7.2, 2.1, .3, dk); disc(m, 'body', x, -2.2, 7.4, 1.75, .3, s3); disc(m, 'body', x + s * -.2, -2.3, 7.6, 1.1, .3, dk); m.box('body', x - .1, -1.9, 7.95, .8, .8, .2, st); m.box('body', x - .9, -3, 7.95, .4, .4, .2, st); });
    /* 星座：星を線で結ぶ。前・横・後ろ */
    const con = (id, face, pts) => { m.bone(id, 'body', 0, 0, 0, 0, face); pts.forEach(([x, y, k], i) => { star(id + 's' + i, id, [x, y, 7.5], k, i % 3 ? s3 : s2, i + face); if (i) { const [a, b] = pts[i - 1], L = Math.hypot(x - a, y - b); m.bone(id + 'l' + i, id, a, b, 7.35, 0, 0, Math.atan2(y - b, x - a) / D2R); m.box(id + 'l' + i, 0, -.1, -.08, L, .2, .16, ln); } }); }; con('ca', 0, [[-4.8, 3.6, .7], [-2.4, 5, .5], [.2, 3.4, .9], [2.6, 4.6, .5], [4.6, 2.4, .7]]); con('cb', 90, [[-4.6, -4.6, .6], [-3, -.6, .9], [0, .6, .5], [2.6, -1.8, .7], [4.4, 2.6, .9], [1.6, 4.4, .5]]); con('cc', 270, [[-4.4, 3.4, .9], [-1.6, 1.4, .6], [-3, -2.6, .7], [.6, -4.4, .5], [3.4, -1.6, .9], [4.4, 3, .6]]); con('cd', 180, [[-4, -4, .7], [-1.8, -.4, .6], [-3.4, 3.6, .9], [.6, 4.4, .6], [3.4, 1, .9], [1.2, -2.6, .6], [4.4, -5, .7]]);
    /* 足：星くずをまいて流れる帯 */
    for (let i = 0; i < 8; i++) { const t = 'tentacle' + i, cnt = 9; at(t); let p = t; for (let j = 0; j < cnt; j++) { const u = j / (cnt - 1), n = 'tn' + i + 'v' + j, L = 4.6 - (i % 3) * .4, w = 3 * Math.pow(1 - u, .7) + .5, bend = [12, 10, 4, -8, -16, -14, 6, 18, 22][j] + (i % 3 - 1) * 3; m.bone(n, p, 0, j ? L - .3 : -.4, 0, j ? bend : 184, 0, j ? ((i * 3 + j) % 5 - 2) * 4 : 0); m.by[n].an = [sway('rx', 3 + j * .8, 1.4, i * .8 - j * .6), sway('rz', 3 + j * .7, 1.1, i * 1.3 - j * .6)]; m.box(n, -w / 2, 0, -.5 + u * .25, w, L, 1 - u * .5, [n1, n1, n2, n2, n3, n3, n4, n5, n5][j]); if (j % 2 && j < 8) star(n + 's', n, [(j % 4 - 2) * w * .14, L * .5, .6], .34 + (i + j) % 3 * .14, (i + j) % 2 ? s2 : s3, i + j); p = n; } star('te' + i, p, [0, 4.4, 0], 1.1 + (i % 2) * .4, i % 2 ? s2 : pk, i); }
    /* 星の輪：土星のようにかたむいて回る */
    m.bone('ri', 'body', 0, 1.6, 0, 14, 0, -13); m.bone('rs', 'ri', 0, 0, 0); m.by.rs.an = [spin('ry', 26)]; [[13.4, .9, n4], [14.6, .7, pk], [15.7, .5, n5]].forEach(([R, w, mt], q) => { for (let i = 0; i < 44; i++) { if ((i * 7 + q * 5) % 9 === 0) continue; const a = i * 360 / 44 + q * 3, n = 'rg' + q + 'v' + i; m.bone(n, 'rs', Math.sin(a * D2R) * R, 0, Math.cos(a * D2R) * R, 0, a); m.box(n, -R * 4.1 * D2R - .1, -.13, -w / 2, R * 8.2 * D2R + .2, .26, w, mt); } }); for (let i = 0; i < 12; i++) { const a = i * 137.5, R = 13 + (i % 4) * 1.1; star('ro' + i, 'rs', [Math.sin(a * D2R) * R, (i % 3 - 1) * .5, Math.cos(a * D2R) * R], .7 + (i % 3) * .3, i % 3 ? s3 : s2, i, [0, a, 0]); }
  } });

/* 放射状のひれ：重なり合う筋が扇の形に広がる。M=[1本ごとの色の組] */
function fan(m, n, p, pos, rz, a0, a1, N, Lf, w, d, M, ph = 0, bend = -6) { for (let i = 0; i < N; i++) { const t = N > 1 ? i / (N - 1) : 0, L = Lf(t), W = w * (i % 2 ? .86 : 1); plate(m, n + i, p, pos, [a0 + (a1 - a0) * t, 0, rz], [[L * .28, W, d * .62], [L * .28, W * .9, d * .95, bend], [L * .26, W * .8, d * 1.12, bend], [L * .18, W * .66, d * .9, bend], [L * .09, W * .5, d * .45, bend]], M[i % M.length], j => [sway('rz', 1.2 + j * 1.3, 1.7, ph + t * 1.4 - j * .6), sway('rx', .6 + j * .5, 1.3, ph + t - j * .5)]); } }

/* 横を向いた丸い目 */
const fisheye = (m, b, s, x, y, z, k, a, p, w) => { [[1, .6], [.6, 1], [.84, .84]].forEach(([u, v], i) => { m.box(b, X(s, x, .16 + i * .01), y - k * u, z - k * v, .16 + i * .01, k * 2 * u, k * 2 * v, a); m.box(b, X(s, x + .07, .18 + i * .01), y - k * .58 * u, z + k * .08 - k * .58 * v, .18 + i * .01, k * 1.16 * u, k * 1.16 * v, p); }); m.box(b, X(s, x + .15, .2), y + k * .08, z + k * .16, .2, k * .34, k * .34, w); };

/* ===== タラ：三枚の背びれが、帆船の帆のように立ち上がる ===== */
def({ id: 'cod', entities: ['cod'], models: ['cod'], root: 2.7, legs: null, lift: 13,
  parts: { body: { s: [1.7, 1.25, 1.15] }, head: { s: [1.7, 1.25, 1.1] }, nose: { s: [1.7, 1.25, 1.1] }, top_fin: { s: [.05, .05, .05] }, left_fin: { s: [.05, .05, .05] }, right_fin: { s: [.05, .05, .05] }, tail_fin: { p: [0, 0, 1], s: [.05, .05, .05] } },
  build(m, at) {
    const A = ['#7a5a36', '#a07c4e', '#c6a472', '#e8d4a4', '#fff6dc'].map(c => Mat.lit(c, .15)), B = ['#64482a', '#8a683e', '#b08c5a', '#dcc08a', '#fff0cc'].map(c => Mat.lit(c, .15)), sp = Mat.soft('#5a4024'), ln = Mat.lit('#f4e6c0', .15), be = Mat.lit('#efe4c8', .15), ey = Mat.glow('#ffd050'), pu = Mat.plain('#14100c');
    at('body');
    /* 三枚の帆 */
    fan(m, 'sa', 'body', [0, 1.6, 1], 0, 20, -8, 6, t => 6.6 + Math.sin(t * 2.6 + .4) * 2, .5, 1.5, [A, B], 0, -5); fan(m, 'sb', 'body', [0, 1.7, -2.4], 0, 2, -30, 7, t => 8.4 + Math.sin(t * 2.6 + .4) * 2.4, .5, 1.6, [A, B], 1.2, -5); fan(m, 'sc', 'body', [0, 1.5, -5.6], 0, -24, -60, 6, t => 5.6 + Math.sin(t * 2.6 + .4) * 1.5, .45, 1.4, [A, B], 2.4, -5);
    /* 腹の二枚と、尾 */
    fan(m, 'ba', 'body', [0, -1.7, -2.6], 0, 214, 250, 5, t => 4 + Math.sin(t * 3) * 1.2, .4, 1.1, [A, B], 1, 6); fan(m, 'bb', 'body', [0, -1.6, -5.4], 0, 218, 254, 4, t => 3.2 + Math.sin(t * 3), .4, 1, [A, B], 2, 6);
    m.bone('tl', 'body', 0, 0, -7); m.by.tl.an = [sway('ry', 9, 2.4)]; m.box('tl', -.6, -1.3, -1.6, 1.2, 2.6, 1.9, A[1]); fan(m, 'ta', 'tl', [0, 0, -1.2], 0, -48, -132, 11, t => 5.4 + Math.abs(t - .5) * 6.4, .45, 1.2, [A, B], 0, 0);
    both(s => fan(m, 'pf' + s, 'body', [s * .9, -.7, -.4], s * -112, 6, -60, 6, t => 4.8 + Math.sin(t * 2.6) * 1.2, .35, 1.15, [A, B], s, -5));
    /* わき腹：明るい側線と、まだら */
    both(s => { for (let i = 0; i < 7; i++) m.box('body', X(s, .98, .14), .5 - Math.sin(i * .5) * .35, -.95 - i, .14, .34, 1.1, ln); [[1.3, -1], [1.2, -2.6], [1.4, -4.2], [1.2, -5.8], [-.6, -1.8], [-.7, -3.6], [-.5, -5.2]].forEach(([y, z], i) => { m.box('body', X(s, .97, .1), y - .3, z - .45, .1, .62, .9, sp); m.box('body', X(s, .97, .11), y - .5, z - .22, .11, 1, .44, sp); }); }); m.box('body', -.92, -2.1, -6.4, 1.84, .3, 6.4, be);
    at('head'); both(s => fisheye(m, 'head', s, .96, .8, 1.6, .72, ey, pu, be)); m.box('head', -.98, -.75, 3.62, 1.96, .22, .16, sp); m.box('head', -.9, -1.5, 3.3, 1.8, .72, .5, A[3]); both(s => m.box('head', X(s, 1.0, .06), -.72, 2.2, .06, .2, 1.5, sp)); fan(m, 'hc', 'head', [0, 1.8, .6], 0, 18, -40, 5, t => 3.4 + t * 1.6, .4, 1, [A, B], .5, -5);
    /* 下あごのひげ */
    chain(m, 'bd', 'head', [0, -1.8, 2.2], [150, 0, 0], [[1.4, .5], [1.4, .42, 12], [1.3, .34, 16], [1.1, .24, 20]], [A[1], A[2], A[3], A[4]], j => [sway('rx', 4 + j * 2, 1.8, j * -.6)]);
  } });

/* ===== サケ：光るイクラの粒が、房になって体をつつみ、尾の後ろへ流れる ===== */
def({ id: 'salmon', entities: ['salmon'], models: ['salmon', 'salmon_large', 'salmon_small'], root: 1.75, legs: null, lift: 8,
  parts: { body_front: { s: [1.4, 1.15, 1] }, body_back: { s: [1.4, 1.15, 1] }, head: { s: [1.5, 1.2, 1.3] }, top_front_fin: { s: [.05, .05, .05] }, top_back_fin: { s: [.05, .05, .05] }, back_fin: { s: [.05, .05, .05] }, left_fin: { s: [.05, .05, .05] }, right_fin: { s: [.05, .05, .05] } },
  build(m, at) {
    const E = ['#b8240a', '#e8461a', '#ff7430', '#ffa658'].map(c => Mat.lit(c, .55)), hi = Mat.lit('#fff4e0', 1), yo = Mat.lit('#ffd27a', .8), R = ['#8e2a22', '#b83c2c', '#d85a3c', '#f08a5a', '#ffd0a0'].map(c => Mat.lit(c, .15)), G = ['#7a221e', '#a03226', '#c44a32', '#e07448', '#ffc08c'].map(c => Mat.lit(c, .15)), j1 = Mat.soft('#5c6a48'), j2 = Mat.soft('#86906a'), tt = Mat.soft('#fff6e0'), ey = Mat.glow('#ffe070');
    /* 一粒：つやと、中の黄色い核 */
    const roe = (n, b, x, y, z, r, ph) => { m.bone(n + 'o', b, x, y, z, 0, ph * 50); blob(m, n, n + 'o', [0, 0, 0], r, E, null, ph); m.box(n, -r * .62, r * .32, r * .5, r * .4, r * .36, r * .36, hi); m.box(n, r * .1, -r * .3, r * .58, r * .36, r * .36, r * .42, yo); };
    const clus = (id, b, list) => list.forEach(([x, y, z, r], i) => roe(id + i, b, x, y, z, r, i * 1.7 + b.length));
    /* 背をおおう房：肩から後ろへ大きくなる */
    at('body_front'); clus('ra', 'body_front', [[0, 3, -1.4, 1], [-1.1, 2.9, -2.8, 1.1], [1, 3.2, -3.4, 1.25], [-.2, 4.4, -3.6, 1.05], [-1.4, 3.1, -5, 1.35], [1.3, 3.2, -6, 1.45], [0, 4.8, -5.6, 1.5], [-1.5, 1.4, -6.6, 1.2], [1.7, 1.3, -4.4, 1], [-1.8, .9, -4.6, .9]]);
    at('body_back'); clus('rb', 'body_back', [[0, 4, -.6, 1.8], [-1.6, 3, -1.8, 1.6], [1.7, 2.8, -1.6, 1.5], [.2, 5.8, -2, 1.5], [-1.2, 4.8, -3.4, 1.7], [1.4, 4.4, -3.8, 1.8], [0, 3.2, -5.4, 1.7], [-1.9, 1.4, -4, 1.4], [2, 1.2, -4.4, 1.35], [-1.6, 1.8, -6.6, 1.3], [1.6, 2, -7, 1.2], [0, 6.4, -4.4, 1.3], [-1.9, -.4, -2, 1.1], [1.9, -.5, -2.2, 1.1], [.2, 4.8, -7, 1.2]]);
    /* 尾から流れる粒の帯 */
    [[0, 1.6, 9, 1.5], [-1.2, .2, 8, 1.3], [1.3, .4, 8, 1.35], [0, -1.2, 7, 1.15]].forEach(([x, y, N, r0], q) => { let p = 'body_back'; for (let i = 0; i < N; i++) { const n = 'st' + q + 'v' + i, r = r0 * (1 - i / N * .72); m.bone(n, p, ...(i ? [(i * 5 % 3 - 1) * .3, (i * 7 % 3 - 1) * .3, -(r0 * (1 - (i - .5) / N * .72)) * 1.75] : [x, y, -8.6]), i ? (q - 1.5) * -3.4 : (q - 1) * -10, i ? x * -2 : x * 12); m.by[n].an = [sway('ry', 5 + i * .5, 1.9, q - i * .7), sway('rx', 3 + i * .4, 1.5, q * 2 - i * .6)]; roe(n + 'e', n, 0, 0, 0, r, i + q); p = n; } });
    /* 尾びれと胸びれ */
    m.bone('tl', 'body_back', 0, 0, -7.6); m.by.tl.an = [sway('ry', 8, 2.2)]; fan(m, 'ta', 'tl', [0, 0, 0], 0, -34, -146, 13, t => 7 + Math.abs(t - .5) * 9, .5, 1.9, [R, G], 0, 0);
    at('body_front'); both(s => fan(m, 'pf' + s, 'body_front', [s * 1.2, -1.4, -.8], s * -118, 4, -64, 7, t => 6.4 + Math.sin(t * 2.6) * 1.6, .4, 1.6, [R, G], s, -5)); fan(m, 'bf', 'body_back', [0, -2.2, -2.4], 0, 212, 252, 5, t => 4.6 + Math.sin(t * 3) * 1.2, .4, 1.4, [R, G], 1, 6);
    /* 鼻先：上下のあごが鉤のように曲がる */
    at('head'); chain(m, 'ju', 'head', [0, .9, 2.4], [84, 0, 0], [[1.7, 1.6], [1.5, 1.25, 16], [1.2, .9, 34], [.9, .5, 40]], [j1, j1, j2, j2]); chain(m, 'jd', 'head', [0, -1.3, 2.2], [98, 0, 0], [[1.9, 1.5], [1.6, 1.15, -20], [1.4, .8, -40], [1, .42, -34]], [j2, j2, j2, tt]); both(s => { fisheye(m, 'head', s, .94, .6, 1.4, .62, ey, Mat.plain('#14100c'), tt); [0, 1, 2].forEach(i => m.box('head', X(s, .62, .2), -.6, 2.8 + i * .7, .2, .6, .3, tt)); });
  } });

/* ===== 熱帯魚：体の何倍もある大きなひれが、扇のように広がる。色は元の魚に合わせる ===== */
def({ id: 'tropical_fish', entities: ['tropical_fish'], models: ['tropical_fish_small', 'tropical_fish_large'], root: 2.3, legs: null, lift: 12,
  parts: { body: { s: [1.5, 1.2, 1.2] }, tail: { s: [.05, .05, .05] }, top_fin: { s: [.05, .05, .05] }, bottom_fin: { s: [.05, .05, .05] }, left_fin: { s: [.05, .05, .05] }, right_fin: { s: [.05, .05, .05] } },
  build(m, at, shed, only, tint, raw) {
    const A = ['#a8a8a8', '#c8c8c8', '#e4e4e4', '#ffffff'].map(c => Mat.lit(c, .15)), B = ['#8c8c8c', '#b0b0b0', '#d2d2d2', '#f2f2f2'].map(c => Mat.lit(c, .15)), wh = ['#d8d4c8', '#f0ece0', '#fffcf2'].map(c => Mat.lit(c, .15)), ed = Mat.lit('#fff6d0', .5), dk = Mat.lit('#2a2630', .15), pu = Mat.plain('#101014'), ey = Mat.glow('#fff2a0'); [...A, ...B].forEach(x => tint.add(x)); [...wh, ed, dk].forEach(x => raw.add(x));
    const P = [[A[0], A[1], A[2], A[3], ed], [B[0], B[1], B[2], B[3], ed], [wh[0], wh[1], wh[2], wh[2], ed]], Q = [P[0], P[1], P[0], P[2]];
    at('body');
    /* 背：前が高く、後ろへ長く流れる */
    fan(m, 'tp', 'body', [0, 1.2, .4], 0, 10, -78, 15, t => 9 + Math.sin(t * 3.4 + .2) * 3.4 + t * 4, .5, 1.75, Q, 0, -6); fan(m, 'tq', 'body', [.05, 1.2, -1], 0, -20, -70, 6, t => 6 + t * 1.6, .7, 1.7, [P[1], P[0]], .6, -5);
    /* 腹 */
    fan(m, 'bt', 'body', [0, -1.2, .4], 0, 176, 262, 13, t => 6.4 + Math.sin(t * 3 + .3) * 2.8 + t * 4, .5, 1.7, Q, 1.4, 6);
    /* 尾：半円に開く大扇 */
    m.bone('tl', 'body', 0, 0, -2.9); m.by.tl.an = [sway('ry', 10, 1.7)]; m.box('tl', -.6, -1.1, -1.2, 1.2, 2.2, 1.6, A[1]); fan(m, 'ta', 'tl', [0, 0, -.6], 0, -22, -158, 21, t => 12.4 + Math.sin(t * Math.PI * 3) * 1.4 + Math.abs(t - .5) * 5, .5, 1.95, Q, 0, 0); fan(m, 'tb', 'tl', [.06, 0, -.6], 0, -46, -134, 9, t => 6.6, .75, 1.7, [P[1], P[0]], .4, 0);
    /* 胸びれ：左右へ */
    both(s => { fan(m, 'pf' + s, 'body', [s * .9, -.3, 1.2], s * -98, 14, -74, 9, t => 6.6 + Math.sin(t * 2.7) * 2, .4, 1.5, Q, s, -5); for (let i = 0; i < 2; i++) strip(m, 'fl' + s + i, 'body', [s * .5, -1.4, 1 - i * .8], [186 + i * 16, 0, s * 14], [[2.6, .7], [2.6, .6, 9], [2.6, .5, 12], [2.4, .4, 10], [2, .26, -8]], .3, [A[1], A[2], A[3], wh[2], ed], j => [sway('rx', 4 + j * 2, 1.6, i - j * .6), sway('rz', 3 + j * 1.6, 1.3, s + i - j * .6)]); fisheye(m, 'body', s, .99, .55, 1.9, .72, ey, pu, wh[2]); }); m.box('body', -.55, -1, 2.9, 1.1, .42, .55, A[2]); m.box('body', -.5, -.6, 2.9, 1, .42, .7, A[1]); m.box('body', -.42, -.66, 3.4, .84, .12, .12, dk);
  } });

/* ===== オタマジャクシ：尾が体の何倍もの大きな帯になって、ゆったりと波打つ ===== */
def({ id: 'tadpole', entities: ['tadpole'], models: ['tadpole'], root: 2.6, legs: null, lift: 10,
  parts: { body: { s: [1.5, 1.5, 1.5] }, tail: { s: [.05, .05, .05] } },
  build(m, at) {
    const b0 = Mat.soft('#4a3626'), b1 = Mat.soft('#6a4e36'), b2 = Mat.soft('#8a6a48'), bl = Mat.lit('#e8d4a8', .15), F = ['#5c4630', '#7d6242', '#a08a54', '#c4bc6c', '#eaf6a0'].map(c => Mat.lit(c, .15)), H = ['#4e3a28', '#6c5438', '#8c7848', '#b0a85c', '#dcee8c'].map(c => Mat.lit(c, .15)), sp = Mat.lit('#f2ffa0', .8), wh = Mat.soft('#fbf6e4'), pu = Mat.plain('#120e0a'), gl = Mat.lit('#ffffff', .8);
    at('body');
    /* 丸い頭と、とび出た目 */
    m.bone('hd', 'body', 0, .1, -1.5); blob(m, 'hb', 'hd', [0, 0, 0], 2, [b0, b1, b1, b2], null, 0); m.box('hb', -1.1, -1.75, -1.2, 2.2, .3, 2.6, bl);
    both(s => { blob(m, 'ey' + s, 'hd', [s * 1.25, 1.25, .8], .78, [b1, b2], null, s); m.box('ey' + s, X(s, .08, .84) - 0, -.5, .28, .84, 1.05, .6, wh); m.box('ey' + s, X(s, .14, .6), -.36, .62, .6, .76, .34, pu); m.box('ey' + s, X(s, .2, .2), .1, .8, .2, .22, .22, gl); }); m.box('hd', -.7, -.55, 1.94, 1.4, .16, .12, b0); both(s => m.box('hd', X(s, .6, .24), -.45, 1.9, .24, .24, .12, b0));
    /* 尾：背骨の節ごとに、上と下へひれが立つ。前から後ろへ波が走る */
    let p = 'hd'; const N = 17; for (let i = 0; i < N; i++) { const u = i / (N - 1), n = 'tl' + i, w = 1.7 * (1 - u) + .22, h = Math.sin(Math.min(1, u * 1.18) * Math.PI) * 6.6 * (1 - u * .3) + .5; m.bone(n, p, 0, i ? 0 : .1, i ? -1.75 : -1.5, [0, 3, 4, 4, 3, 2, 0, -3, -5, -6, -7, -7, -6, -4, -2, 0, 2][i]); m.by[n].an = [sway('ry', 5 + u * 9, 2.1, i * -.62), sway('rx', 1 + u * 2, 1.2, i * -.4)]; m.box(n, -w / 2, -w * .55, -2, w, w * 1.1, 2.3, [b1, b1, b0][i % 3]);
      [1, -1].forEach(q => { const G = h * (q > 0 ? 1 : .72), K = i % 2 ? F : H; [[0, .34, .42], [.3, .3, .34], [.56, .24, .26], [.76, .16, .2], [.88, .12, .16]].forEach(([y, l, t], j) => { const a = q > 0 ? y * G : -(y + l) * G, lean = j * -.22; m.box(n, -t / 2, a, -2 + lean, t, l * G, 2.05, K[j]); }); if (i > 1 && i < 14 && i % 2 === 0) for (const s of [-1, 1]) m.box(n, X(s, .2, .1), q * G * .42 - .3, -1.4, .1, .62, .62, sp); }); p = n; }
    /* 生えかけの後ろ足 */
    both(s => { chain(m, 'lg' + s, 'hd', [s * 1.2, -1, -1.4], [130, 0, s * -46], [[1.5, .75], [1.3, .55, 70, 0], [.8, .5, -60, 0]], [b2, b2, b2], j => [sway('rx', 5 + j * 4, 2.6, s + j)]); [-1, 0, 1].forEach(i => { m.bone('to' + s + i, 'lg' + s + '_2', 0, .6, 0, 0, 0, i * 34); m.box('to' + s + i, -.13, 0, -.13, .26, .9, .26, bl); }); });
  } });

/* 渦巻きの殻：口（前下）から後ろ、上、前へと巻き込みながら細くなる。rx の向きは mcZ のプラス側が前 */
function whorl(m, id, p, [cy, cz], R0, g, T, turns, M, skip) { const st = 9, N = Math.floor(turns * 360 / st); for (let i = 0; i < N; i++) { const th = i * st, r = R0 * Math.pow(g, -th / 360), a = -58 - th, t = T * r / R0, l = (r + t) * st * D2R + .35, S = Math.sin(a * D2R), C = Math.cos(a * D2R); if (skip && skip(i)) continue; const n = id + i, c = M(i); m.bone(n, p, 0, cy + S * r, cz + C * r, 90 - a); [[1, .46], [.9, .74], [.74, .9], [.46, 1]].forEach(([x, y], q) => m.box(n, -t * x, -t * y, -l / 2 + q * .01, t * 2 * x, t * 2 * y, l, c)); } }

/* ===== オウムガイ：殻が、燃えるような縞の大渦巻きになる ===== */
const NAUT = { root: 1.2, legs: null, lift: 7, parts: { 'main:shell': { s: [.42, .42, .42] }, body: { s: [1.05, 1.05, 1.05] } } };
const inflate = (M0, K) => { const m = Object.create(M0); m.bone = (n, p, x, y, z, ...r) => M0.bone(n, p, x * K, y * K, z * K, ...r); m.box = (b, x, y, z, w, h, d, t) => M0.box(b, x * K, y * K, z * K, w * K, h * K, d * K, t); return m; };
def({ id: 'nautilus', entities: ['nautilus'], models: ['nautilus', 'nautilus_armor'], ...NAUT,
  build(m, at, shed, only) {
    const r0 = Mat.lit('#8e2c1c', .15), r1 = Mat.lit('#b8442a', .15), r2 = Mat.lit('#d8693e', .15), c0 = Mat.lit('#e4cfa8', .15), c1 = Mat.lit('#f2e4c6', .15), c2 = Mat.lit('#fcf4e2', .15), pl = Mat.lit('#e8c49c', .15), p2 = Mat.lit('#b8442b', .15), T = ['#c88a72', '#dca68c', '#eec4a8', '#fbe2cc'].map(c => Mat.lit(c, .15)), ey = Mat.glow('#ffe48a'), pu = Mat.plain('#181014'), ed = Mat.lit('#8a5a4a', .15);
    /* 鞍か鎧を付けると、大きな渦巻きの代わりに、乗る人のじゃまにならない低い渦巻きが出る */
    const Z = ['#8e2c1d', '#b8442b', '#d8693f', '#e4cfa9', '#f2e4c7', '#fcf4e3'].map(c => Mat.lit(c, .15)); [r0, r1, r2, c0, c1, c2, pl, p2].forEach(x => shed.add(x)); Z.forEach(x => only.add(x));
    at('shell'); const M0 = m; m = inflate(M0, 1 / .42); m.bone('fr', 'shell', 0, 0, 0, 0, 180); whorl(m, 'lw', 'fr', [2.4, 0], 8.6, 2.7, 5.9, 2.2, i => [Z[0], Z[1], Z[2], Z[4], Z[5], Z[4]][i % 6]);
    whorl(m, 'wh', 'fr', [8.6, 0], 13, 2.7, 8.2, 2.5, i => i > 62 ? (i % 4 < 2 ? r1 : c0) : [r0, r1, r2, c1, c2, c1][i % 6]);
    /* 口のふち：真珠色 */
    m.bone('lp', 'fr', 0, 8.6 + Math.sin(-55 * D2R) * 13.2, Math.cos(-55 * D2R) * 13.2, 145); [[1.1, .5], [.98, .8], [.8, .98], [.5, 1.1]].forEach(([x, y], q) => { m.box('lp', -8.2 * x, -8.2 * y, -1.2 + q * .01, 16.4 * x, 16.4 * y, 1.6, q % 2 ? pl : c0); });
    /* 渦の目に真珠 */
    both(s => { m.bone('pe' + s, 'fr', s * 1.6, 8.4, 0); blob(m, 'pb' + s, 'pe' + s, [0, 0, 0], 1.3, [p2, p2, r2], null, s); });
    /* 縞の先が炎のように外へとがる */
    for (let i = 0; i < 9; i++) { const th = 40 + i * 25, r = 13 * Math.pow(2.7, -th / 360), t = 8.2 * r / 13, a = (-58 - th) * D2R, R = r + t * .92; for (const q of [-1, 0, 1]) chain(m, 'fl' + i + 'q' + (q + 1), 'fr', [q * t * .5, 8.6 + Math.sin(a) * R, Math.cos(a) * R], [90 - a / D2R - 52, 0, q * -16], [[2.6 - i * .12, 2.2 - i * .12], [2.4, 1.5, -8], [2, .8, -10], [1.2, .35, -10]], [r0, r1, r2, c1]); }
    /* 触手：口のまわりから何本も */
    m = M0; at('body'); m.bone('fb', 'body', 0, 0, 0, 0, 180); for (let i = 0; i < 18; i++) { const a = i * 20, S = Math.sin(a * D2R), C = Math.cos(a * D2R), k = 1 + (i % 3) * .28; chain(m, 'te' + i, 'fb', [S * 4, .4 + C * 3, 10], [90 - C * 26, 0, 0].map((v, j) => j === 1 ? S * 30 : v), [[3 * k, 1.7], [3 * k, 1.45, 8], [3 * k, 1.15, 10 + C * 8], [2.8 * k, .85, C * 14 + 6], [2.4 * k, .55, C * 18 - 4], [1.8 * k, .3, C * 20 - 8]], [T[0], T[0], T[1], T[2], T[3], T[3]], j => [sway('rx', 4 + j * 1.8, 1.7, i * .9 - j * .6), sway('rz', 4 + j * 1.8, 1.3, i * 1.7 - j * .6)]); }
    both(s => { m.bone('eo' + s, 'fb', s * 5.4, 1, 5); m.box('eo' + s, X(s, 0, 1), -2.2, -1.5, 1, 4.4, 3, ed); m.box('eo' + s, X(s, 0, 1), -1.5, -2.2, 1, 3, 4.4, ed); m.box('eo' + s, X(s, .5, 1), -1.5, -1.5, 1, 3, 3, ey); m.box('eo' + s, X(s, .9, 1), -1.1, -.45, 1, 2.2, .9, pu); });
  } });

/* ===== ゾンビオウムガイ：割れた殻のすき間から、青白い亡霊の触手があふれ出す ===== */
def({ id: 'zombie_nautilus', entities: ['zombie_nautilus'], models: ['zombie_nautilus', 'zombie_nautilus_coral'], ...NAUT,
  build(m, at, shed, only) {
    const s0 = Mat.lit('#2c4a48', .15), s1 = Mat.lit('#3e625c', .15), s2 = Mat.lit('#587e70', .15), s3 = Mat.lit('#86a48c', .15), s4 = Mat.lit('#b4c4a4', .15), G = ['#1a8a92', '#30c4c0', '#7af0dc', '#dcfff4'].map((c, i) => Mat.lit(c, .55 + i * .14)), bk = Mat.lit('#cfd0b4', .15), kp = Mat.lit('#3f6a34', .15), k2 = Mat.lit('#64923e', .15), ey = Mat.glow('#9affe6');
    const GM = ['#1a8a93', '#30c4c1', '#7af0dd', '#dcfff5'].map((c, i) => Mat.lit(c, .55 + i * .14)), GO = ['#1a8a94', '#30c4c2', '#7af0de', '#dcfff6'].map((c, i) => Mat.lit(c, .55 + i * .14)), ZS = ['#2c4a49', '#3e625d', '#587e71', '#86a48d'].map(c => Mat.lit(c, .15)), t0 = Mat.lit('#2c4a4a', .15), t1 = Mat.lit('#3e625e', .15), t2 = Mat.lit('#587e72', .15), t3 = Mat.lit('#86a48e', .15), t4 = Mat.lit('#b4c4a5', .15); [s0, s1, s2, s3, s4, bk, kp, k2, ...G].forEach(x => shed.add(x)); [...ZS, ...GO].forEach(x => only.add(x));
    at('shell'); const M0 = m; m = inflate(M0, 1 / .42); m.bone('fr', 'shell', 0, 0, 0, 0, 180); whorl(m, 'lw', 'fr', [2.4, 0], 8.6, 2.7, 5.9, 2.2, i => ZS[(i * 5 + (i >> 2)) % 4], i => i === 6 || i >= 12 && i < 15); whorl(m, 'lx', 'fr', [2.4, 0], 8.6, 2.7, 3.6, .6, i => GO[i % 2]); for (let j = 0; j < 6; j++) { m.bone('lo' + j, 'fr', (j - 2.5) * 1.5, -2 + (j % 2) * 2, -9); chain(m, 'lg' + j, 'lo' + j, [0, 0, 0], [-88 - (j % 3) * 14, 0, (j - 2.5) * -14], [[3.4, 1.8], [3.6, 1.5, 12], [3.4, 1.1, 14], [3, .7, -16], [2.2, .36, -20]], [GO[0], GO[1], GO[1], GO[2], GO[3]], q => [sway('rx', 4 + q * 2, 1.6, j - q * .7), sway('rz', 4 + q * 2, 1.2, j * 1.7 - q * .7)]); }
    /* 殻：大きな穴がいくつも開く。中は冷たく光る */
    const hole = i => i >= 11 && i <= 15 || i >= 24 && i <= 27 || i >= 38 && i <= 40 || i === 6; whorl(m, 'wh', 'fr', [8.6, 0], 13, 2.7, 8.2, 2.5, i => [s0, s1, s1, s2, s3, s1][(i * 5 + (i >> 2)) % 6], hole); whorl(m, 'wi', 'fr', [8.6, 0], 13, 2.7, 4.6, 1.3, i => G[i % 3 === 0 ? 1 : 0], i => i < 5 || i > 42);
    /* 割れ口のぎざぎざ */
    [[10.4, 1], [15.8, -1], [23.4, 1], [27.8, -1], [37.4, 1], [40.8, -1], [-1, -1]].forEach(([i, d], q) => { const th = i * 9, r = 13 * Math.pow(2.7, -th / 360), t = 8.2 * r / 13, a = -58 - th, n = 'cr' + q; m.bone(n, 'fr', 0, 8.6 + Math.sin(a * D2R) * r, Math.cos(a * D2R) * r, 90 - a); for (let j = 0; j < 11; j++) { const b = j * 360 / 11, S = Math.sin(b * D2R), C = Math.cos(b * D2R); chain(m, n + 'v' + j, n, [S * t * .88, C * t * .88, 0], [d * (q === 6 ? -70 : 74), 0, 0], [[t * (.3 + (j * 5 % 4) * .1), t * .42], [t * .3, t * .24, d * 8, (j % 3 - 1) * 10], [t * .16, t * .1]], [s2, s3, s4]); } });
    /* 亡霊の触手：割れ目から伸び、先は炎のように消える */
    const ghost = (n, p, pos, rot, k, ph, c = 0) => chain(m, n, p, pos, rot, [[4 * k, 2.2 * k], [4.2 * k, 2 * k, 14, c], [4 * k, 1.6 * k, 18, c * -1.4], [3.8 * k, 1.2 * k, -14, c * -1.6], [3.4 * k, .8 * k, -24, c], [2.6 * k, .45 * k, -26, c * 1.4], [1.6 * k, .2 * k, -20]], [G[0], G[0], G[1], G[1], G[2], G[2], G[3]], j => [sway('rx', 4 + j * 2, 1.6, ph - j * .7), sway('rz', 4 + j * 2, 1.2, ph * 1.7 - j * .7)]); [[13, 1], [25.5, .82], [39, .6]].forEach(([i, k], q) => { const th = i * 9, r = 13 * Math.pow(2.7, -th / 360), t = 5 * r / 13, a = -58 - th; for (let j = 0; j < 6 - q; j++) { const b = (j / (6 - q) - .42) * 210, S = Math.sin(b * D2R), C = Math.cos(b * D2R); m.bone('go' + q + j, 'fr', 0, 8.6 + Math.sin(a * D2R) * r, Math.cos(a * D2R) * r, 90 - a); ghost('gh' + q + j, 'go' + q + j, [S * t, C * t, (j % 2 - .5) * 2], [(j % 3 - 1) * 24, 0, -b * .62], k * (1 + (j % 3) * .16), q * 2 + j * 1.3, (j % 2 ? 1 : -1) * 9); } });
    /* 殻に付いたフジツボと、ちぎれた海藻 */
    [[1, 80], [4, 60], [8, 20], [18, 75], [20, -70], [30, 60], [3, -78], [9, -62], [17, -30], [31, -66]].forEach(([i, b], q) => { const th = i * 9, r = 13 * Math.pow(2.7, -th / 360), t = 8.2 * r / 13, a = -58 - th, n = 'fj' + q; m.bone(n, 'fr', 0, 8.6 + Math.sin(a * D2R) * r, Math.cos(a * D2R) * r, 90 - a); m.bone(n + 'x', n, Math.sin(b * D2R) * t * .94, Math.cos(b * D2R) * t * .94, 0, 0, 0, -b); [[0, 0, 1.5], [1.5, .8, 1.1], [-1.2, 1.2, 1.2]].forEach(([x, z, k], j) => { m.box(n + 'x', x - k, -.4, z - k, k * 2, k * .9, k * 2, s4); m.box(n + 'x', x - k * .72, k * .4, z - k * .72, k * 1.44, k * .8, k * 1.44, bk); m.box(n + 'x', x - k * .34, k * 1.05, z - k * .34, k * .68, k * .2, k * .68, s0); }); if (q % 2) strip(m, n + 'k', n + 'x', [0, 0, 1], [70, 0, 0], [[2.6, 1.3], [2.8, 1.5, 38], [2.6, 1.2, 34], [2.2, .8, 12], [1.6, .4]], .3, [kp, kp, k2, k2, k2], j => [sway('rx', 3 + j * 2, 1.5, q - j * .6)]); });
    /* 口の触手：半分は腐り、半分は亡霊 */
    m = M0; at('body'); m.bone('fb', 'body', 0, 0, 0, 0, 180); for (let i = 0; i < 15; i++) { const a = i * 24, S = Math.sin(a * D2R), C = Math.cos(a * D2R), k = 1 + (i % 3) * .26, g = i % 2; chain(m, 'te' + i, 'fb', [S * 4, .4 + C * 3, 10], [90 - C * 26, S * 30, 0], [[2.9 * k, 1.7], [2.9 * k, 1.4, 9], [2.8 * k, 1.1, 10 + C * 8], [2.6 * k, .8, C * 14 + 6], [2.2 * k, .5, C * 18 - 4], [1.6 * k, .26, C * 20 - 8]], g ? [GM[0], GM[0], GM[1], GM[1], GM[2], GM[3]] : [t0, t1, t2, t2, t3, t4], j => [sway('rx', 4 + j * 1.8, 1.4, i * .9 - j * .6), sway('rz', 4 + j * 1.8, 1.1, i * 1.7 - j * .6)]); } both(s => { m.box('fb', X(s, 5.1, .4), -.6, 3.4, .4, 3, 3, t0); m.box('fb', X(s, 5.3, .4), 0, 4, .4, 1.8, 1.8, ey); });
  } });

/* ===== サルファキューブ：体が、段々になった硫黄の温泉になる ===== */
def({ id: 'sulfur_cube', entities: ['sulfur_cube'], models: ['sulfur_cube'], root: 1.15, legs: null, lift: -2.2, parts: {},
  build(m, at) {
    const Y = ['#b88a1c', '#d8ac2a', '#eec844', '#f8df78', '#fff4bc'].map(c => Mat.lit(c, .15)), wt = Mat.lit('#36c4c0', .3), w2 = Mat.lit('#7ae8dc', .45), w3 = Mat.lit('#dcfff6', .6), st = Mat.lit('#f6f8f0', .3), s2 = Mat.lit('#e4e8dc', .2), or = Mat.lit('#d8742a', .15);
    at('cube');
    /* 一段：ふちの盛り上がった棚に、青い湯がたまる。形はそろえず、まわりへこぼれる */
    const oct = (b, x, z, a, d, y, h, mt, e = 0) => [[1, .5], [.88, .78], [.74, .9], [.48, 1]].forEach(([p, q], i) => m.box(b, x - a * p, y + i * .006 + e, z - d * q, a * 2 * p, h, d * 2 * q, mt));
    const shelf = (n, x, y, z, a, d, h, ry) => { m.bone(n, 'cube', x, y, z, 0, ry); oct(n, 0, 0, a * .9, d * .9, 0, h * .5, Y[0]); oct(n, 0, 0, a * .97, d * .97, h * .35, h * .35, Y[1]); oct(n, 0, 0, a, d, h * .62, h * .3, Y[2]); oct(n, 0, 0, a * .96, d * .96, h * .86, h * .16, Y[4]); oct(n, 0, 0, a * .84, d * .84, h * .9, h * .16, wt); oct(n, -a * .1, d * .06, a * .5, d * .5, h * .93, h * .16, w2); for (let i = 0; i < 9; i++) { const q = i * 40 + ry * 3, S = Math.sin(q * D2R), C = Math.cos(q * D2R), L = h * (.7 + (i * 5 % 4) * .34); m.bone(n + 'd' + i, n, S * a * .95, h * .8, C * d * .95, 0, q); m.box(n + 'd' + i, -a * .17, -L, -.5, a * .34, L + .1, .9, i % 3 ? Y[2] : Y[3]); m.box(n + 'd' + i, -a * .1, -L - h * .3, -.4, a * .2, h * .5, .7, i % 2 ? Y[1] : Y[2]); } };
    shelf('sa', 0, 8.6, -.6, 9.9, 9.6, 3, 0); shelf('sb', 1.6, 11.4, -2, 7.4, 6.8, 3, 24); shelf('sc', -.8, 14.2, -2.6, 5.2, 4.8, 3, -14); shelf('sd', .8, 17, -2.4, 3.3, 3, 2.6, 30);
    /* 横に張り出す小さな棚（顔の前は空ける） */
    [[-9.4, 2.4, -2, 3.4, 4.4, 2.4, 6], [9.6, 4, 1, 3, 3.8, 2.2, -10], [9.2, -2.6, -4, 3.6, 4.4, 2.6, 12], [-9.2, -4.2, 2.6, 3, 3.6, 2.2, -16], [-3, 1, -9.6, 4.6, 3.2, 2.6, 8], [4, -4.4, -9.4, 4.2, 3, 2.4, -8], [-6.6, -7.4, -7.4, 4, 3.8, 2.2, 30], [9, -8.2, 5.8, 3, 2.8, 1.8, 20], [-9.4, -8.6, 7, 2.6, 2.6, 1.6, 0]].forEach(([x, y, z, a, d, h, r], i) => shelf('se' + i, x, y, z, a, d, h, r));
    /* 棚から棚へ落ちる湯 */
    const fall = (n, x, y, z, ry, L, w) => { m.bone(n, 'cube', x, y, z, 0, ry); plate(m, n + 'p', n, [0, 0, 0], [96, 0, 0], [[1.4, w, .5], [L * .5, w * .92, .5, 78], [L * .5, w * .76, .5, 4]], [w2, wt, w2], j => [sway('sx', .05, 4, j)]); m.box(n + 'p_1', -w * .2, 0, .28, w * .16, L * .5, .1, w3); m.box(n + 'p_2', w * .1, 0, .28, w * .14, L * .5, .1, w3); m.box(n, -w * .6, -L - .2, .8, w * 1.2, .7, 1.6, w3); }; fall('fa', -4.4, 19.2, -1.6, -70, 2.6, 2); fall('fb', 5.6, 16.8, -1, 64, 3, 2.2); fall('fc', -5.6, 14, 1.8, -40, 3, 2.4); fall('fd', 9.4, 11.4, -1, 90, 5.4, 3); fall('fe', -9.4, 11.4, -2, -90, 7, 3.2); fall('ff', 0, 11.4, -9.6, 180, 8, 3.6);
    /* 硫黄の結晶 */
    [[-8.4, 11, 5.4, 12, 34, 5.6, 1.6], [-7.2, 11, 7, 30, 12, 4, 1.3], [8.6, 11, -6, -24, -30, 6, 1.7], [7.4, 11, -7.6, -44, -8, 4.4, 1.3], [9.8, 10.6, -4, -4, -58, 3.8, 1.2], [-5.4, 14, -6, -34, 24, 5, 1.5], [-9.4, 5, 5, 20, 70, 4, 1.3], [9.6, .6, 4.6, 16, -74, 3.6, 1.2], [-2, -1, -11, -80, 10, 4, 1.4], [-10.4, -7, -3, 0, 72, 3.8, 1.3]].forEach(([x, y, z, a, c, L, w], i) => shard(m, 'cy' + i, 'cube', [x, y, z], [a, 0, c], L, w, i % 2 ? [Y[2], Y[4]] : [or, Y[3]]));
    /* 湯けむり */
    [[.6, 21.6, -2.4, 2], [-.8, 24.4, -2.8, 2.5], [1.4, 27.6, -3.4, 2.1], [0, 30.4, -4, 1.4], [-6, 16.6, 3, 1.2], [-6.6, 18.8, 2.6, 1.5], [6.8, 17.8, -4, 1.3], [7.4, 20.4, -4.6, 1.6], [7, 23, -5.4, 1]].forEach(([x, y, z, r], i) => { m.bone('so' + i, 'cube', x, y, z, 0, i * 40); m.by['so' + i].an = [sway('y', .7, 1.2, i * -.9), sway('x', .5, .8, i * -.7)]; blob(m, 'sp' + i, 'so' + i, [0, 0, 0], r, [s2, st, st], null, i); });
  } });

/* ===== パーチド：背中で小さな太陽が燃え、体はひび割れた大地のように乾く ===== */
def({ id: 'parched', entities: ['parched'], models: ['parched'], root: 1.24, legs: ['right_leg', 12],
  parts: { head: { p: [0, .3, -.8], s: [1.12, 1.12, 1.12] }, body: { s: [1.2, 1, 1.25] }, right_arm: { p: [-.9, 0, 0], s: [1.3, 1.18, 1.3] }, left_arm: { p: [.9, 0, 0], s: [1.3, 1.18, 1.3] }, right_leg: { s: [1.25, 1, 1.25] }, left_leg: { s: [1.25, 1, 1.25] } },
  build(m, at) {
    const S = ['#d8420e', '#ff7a1a', '#ffae30', '#ffe07a', '#fffbd8'].map((c, i) => Mat.lit(c, .6 + i * .1)), e0 = Mat.lit('#7a5636', .15), e1 = Mat.lit('#9c7448', .15), e2 = Mat.lit('#c09a64', .15), e3 = Mat.lit('#dcbc88', .15), hot = Mat.lit('#ff8a24', .9), ey = Mat.glow('#ffd23a');
    /* 太陽：背中の後ろに浮かぶ。炎の筋が二重に、逆向きにめぐる */
    at('body'); m.bone('su', 'body', 0, 1.6, -7.4, -6); m.by.su.an = [sway('y', .4, 1.2)]; m.bone('co', 'su', 0, 0, 0); blob(m, 'cb', 'co', [0, 0, 0], 5, [S[1], S[2], S[3], S[3]], null, 0); m.bone('cx', 'co', 0, 0, 0, 90); blob(m, 'cc', 'cx', [0, 0, 0], 5.04, [S[2], S[3], S[3], S[4]], null, 1);
    [[16, 13.4, 3, 14, 0, 0], [16, 9.4, 2.7, -20, 11, -.8]].forEach(([N, L0, w, sp, off, z], r) => { m.bone('sr' + r, 'su', 0, 0, z); m.by['sr' + r].an = [spin('rz', sp)]; for (let i = 0; i < N; i++) { const L = L0 * (i % 2 ? .66 : 1), c = r ? -1 : 1; m.bone('sq' + r + i, 'sr' + r, 0, 0, 0, 0, 0, off + i * 360 / N); strip(m, 'sv' + r + i, 'sq' + r + i, [0, 4, 0], [0, 0, 0], [[L * .24, w], [L * .22, w * .84, 0, c * 13], [L * .2, w * .64, 0, c * 10], [L * .18, w * .42, 0, c * -20], [L * .16, w * .2, 0, c * -24]], .8 - r * .2, r ? [S[1], S[1], S[0], S[0], S[0]] : [S[3], S[2], S[1], S[1], S[0]], j => [sway('rz', 2 + j * 1.6, 2.4, i * 1.3 - j * .7)]); } });
    /* 紅炎：輪から飛び出す炎の弧 */
    [30, 150, 265].forEach((a, i) => { m.bone('pr' + i, 'sr0', 0, 0, .4, 0, 0, a); let p = 'pr' + i; for (let j = 0; j < 9; j++) { const n = 'pv' + i + j, w = 1.1 - Math.abs(j - 4) * .12; m.bone(n, p, 0, j ? 1.5 : 5, 0, 0, 0, j ? -27 : 20); m.box(n, -w / 2, 0, -w / 2, w, 1.7, w, j % 2 ? S[2] : S[1]); p = n; } });
    /* ひび割れた土の板：熱い光がすき間からもれ、ふちが反り返る */
    const tile = (n, p, pos, rot, w, h, k, ph) => { m.bone(n, p, ...pos, ...rot); m.by[n].an = [sway('rx', 1.6, 1.1, ph)]; m.box(n, -w * .42, -h * .5, -.5, w * .84, h, .5, hot); m.box(n, -w / 2, -h * .38, 0, w, h * .76, .6, [e1, e2, e0][k % 3]); m.box(n, -w * .36, -h / 2, .02, w * .72, h, .6, [e1, e2, e0][k % 3]); m.box(n, -w * .4, h * .3, .3, w * .8, h * .22, .7, e3); };
    [[-2.2, -1.6, 2.2, 3.6, 3], [1.8, -1.4, 2.2, 3.4, 2.6], [-.4, -4.4, 2.2, 3, 2.8], [2.6, -4.6, 2.1, 2.2, 2.4], [-2.9, -4.8, 2.1, 2, 2.4], [.4, -10.6, 2.1, 3.4, 2.2]].forEach(([x, y, z, w, h], i) => tile('tb' + i, 'body', [x, y, z], [(i % 3 - 1) * 6, x * 5, (i * 7 % 5 - 2) * 6], w, h, i, i)); both(s => { const a = side(s) + '_arm', l = side(s) + '_leg'; at(a); [[-.2, 2.8, 2.8, 0], [-3, 2, 2.4, 1], [-6, 2.2, 2.6, 2]].forEach(([y, w, h, k]) => { tile('ta' + s + k, a, [s * 1.4, y, 0], [0, s * 90, s * -4], w, h, k, k + s); tile('tf' + s + k, a, [0, y - .8, 1.4], [k * 4, 0, k * 8], w * .8, h * .8, k + 1, k); }); at(l); [[-2, 2.2, 2.6], [-5.4, 1.9, 2.4], [-8.8, 2.4, 2.4]].forEach(([y, w, h], k) => { tile('tl' + s + k, l, [0, y, 1.4], [k * 3, 0, (k - 1) * 8], w, h, k, k); tile('tm' + s + k, l, [s * 1.4, y - 1, 0], [0, s * 90, 0], w * .9, h * .8, k + 2, k + 3); }); });
    /* 頭：目に日ざしが宿り、額の土が割れる */
    at('head'); both(s => m.box('head', X(s, .9, 2.2), 2.9, 3.98, 2.2, 1.3, .2, ey)); [[-2.4, 7.4, 4, 3, 2, 0], [1, 7.7, 4, 3.4, 1.8, 1], [3.2, 6.8, 4, 1.6, 2, 2]].forEach(([x, y, z, w, h, k]) => tile('th' + k, 'head', [x, y, z], [-10, 0, (k - 1) * -8], w, h, k, k)); for (let i = 0; i < 9; i++) { const a = i * 137.5 * D2R, r = 1 + i * .36; shard(m, 'hs' + i, 'head', [Math.sin(a) * r, 7.6, Math.cos(a) * r - .4], [Math.cos(a) * r * 9 - 10, 0, Math.sin(a) * r * -9], 3.4 - (i % 3) * .7, 1.4, i % 2 ? [e1, e3] : [e0, e2]); }
    /* 足元に散る火の粉と、割れた地面 */
    at('root'); for (let i = 0; i < 9; i++) { const a = i * 40 + 12, r = 4 + (i * 5 % 4) * 1.5; m.bone('gd' + i, 'root', Math.sin(a * D2R) * r, -23.9, Math.cos(a * D2R) * r, Math.cos(a * D2R) * -12, a, 0); m.box('gd' + i, -1.5, 0, -1.2, 3, .6, 2.4, i % 2 ? e1 : e2); m.box('gd' + i, -1.3, -.2, -1.4, 2.6, .3, 2.8, hot); }
  } });

/* ===== ラクダ（ハスクが乗る方）：しぼんで裂けたこぶから、砂が滝のように流れ落ちる ===== */
def({ id: 'camel_husk', entities: ['camel_husk'], models: ['camel_husk'], root: 1.06, legs: ['right_front_leg', 23], parts: { hump: { s: [.6, .3, .6] } },
  build(m, at, shed) {
    const c = ['#8a6e42', '#a88856', '#c6a66e', '#dcc08a', '#f0dcae'], S = c.map(x => Mat.lit(x, .15)), Q = ['#8a6e43', '#a88857', '#c6a66f', '#dcc08b', '#f0dcaf'].map(x => Mat.lit(x, .15)), H = ['#33291f', '#44372a', '#5a4936', '#786248'].map(c => Mat.lit(c, .15)), b1 = Mat.soft('#b8a888'), b2 = Mat.soft('#dcd0b0'), L1 = Mat.cloth('#a89468', { torn: 3 }), ey = Mat.glow('#ffb63a'); [...Q, ...H].forEach(x => shed.add(x)); /* 高い砂山と裂けた皮は、鞍を付けると消える */
    at('body');
    /* 裂けたこぶ：しなびた皮が立ち上がり、てっぺんが破れて反り返る。中の砂が盛り上がって、すき間からあふれる */
    for (let r = 0; r < 2; r++) for (let i = 0; i < 10; i++) { const a = i * 36 + r * 18, T = Math.sin(a * D2R), C = Math.cos(a * D2R), k = 1 - r * .12 - (i * 7 % 3) * .06; m.bone('pt' + r + i, 'body', T * (6.6 - r * .8), 11.2, 10 + C * (8.4 - r * .8), 0, a); plate(m, 'pp' + r + i, 'pt' + r + i, [0, 0, 0], [-14, 0, 0], [[5 * k, 5.4, 1.4], [4.6 * k, 4.9, 1.2, -10], [3.4 * k, 4, 1, 16 + (i % 3) * 7], [2.4 * k, 2.8, .9, 46], [1.4, 1.5, .7, 40]], r ? [H[0], H[0], H[1], H[1], H[2]] : [H[0], H[1], H[1], H[2], H[3]], j => [sway('rx', .8 + j * .6, 1.2, i - j * .5)]); }
    for (let i = 0; i < 22; i++) { const t = i / 22, e = Math.pow(1 - t, .9), a = 5.6 * e + .4, d = 7.2 * e + .4, c = Q[Math.min(4, 1 + Math.floor(t * 3.4 + (i % 2) * .4))]; m.box('body', -a, 11.6 + i * .6, 10 - d * .55, a * 2, .64, d * 1.1, c); m.box('body', -a * .6, 11.61 + i * .6, 10 - d, a * 1.2, .64, d * 2, c); m.box('body', -a * .84, 11.605 + i * .6, 10 - d * .84, a * 1.68, .64, d * 1.68, c); }
    for (let i = 0; i < 10; i++) { const a = i * 36 + 9; m.bone('ov' + i, 'body', 0, 18.2 - (i % 3), 10, 0, a); plate(m, 'ow' + i, 'ov' + i, [0, 0, 3], [104, 0, 0], [[3.2, 2, .8], [3.4, 2.3, .8, 34], [3.4, 2.6, .7, 14], [2.6, 3, .6, -16]], [Q[4], Q[3], Q[2], Q[2 + i % 2]], j => [sway('sx', .05, 3, i + j)]); }
    const fw = Mat.flow('#c6a66e', '#f0dcae'), f1 = Mat.flow('#ecd6a6', '#fff4d2'), f2 = Mat.flow('#b8965c', '#ecd4a0'), f3 = Mat.flow('#a88856', '#dcc08a');
    /* 砂の滝：背のふちから、太い三本の流れになって落ちる。上でまとまり、下で広がって砂山につながる */
    const fall = (n, x, y, z, ry, w, ph) => { m.bone(n, 'body', x, y, z, 0, ry); for (const [q, o, k, dz] of [[0, 0, 1, 0], [1, -.42, .5, -.35], [2, .44, .46, -.5]]) { const v = n + 'v' + q; plate(m, v, n, [o * w, .1 - q * .1, -2.4], [82, 0, 0], [[2.6, w * 1.5 * k, 1], [2.4, w * 1.16 * k, 1.1, 26], [4, w * .84 * k, 1.2 + dz * .4, 34], [8, w * .66 * k, 1.2, 26], [9, w * .78 * k, 1.3, 8, o * 3], [8.6, w * 1.3 * k, 1.5, 3, o * 6]], [fw, fw, f2, f2, f2, f3], j => [sway('sx', .03, 3, ph + j + q)]); if (!q) for (let j = 2; j < 6; j++) for (const [e, h] of [[-.34, .7], [.08, 1], [.38, .5]]) m.box(v + '_' + j, e * w * .8 - .3, 0, .3, .6, [0, 0, 4, 8, 9, 8.6][j] * h, .75, f1); } for (let i = 0; i < 7; i++) { const g = n + 'g' + i; m.bone(g, n, ((i * 7 % 5) - 2) * w * .3, -4 - i * 3.6, 4.4 + (i % 3) * .8, i * 30, i * 50); m.by[g].an = [sway('y', 2.2, 3, i * 1.7 + ph)]; const k = .4 + (i % 3) * .14; m.box(g, -k / 2, -k / 2, -k / 2, k, k, k, S[3 + i % 2]); } };
    both(s => [[16.6, 2.6], [4.6, 3.4]].forEach(([z, w], i) => fall('fs' + s + i, s * 7, 12, z, s * 90, w, i + s))); fall('fb', 0, 11.8, -3.4, 180, 3.6, 5);
    for (let i = 0; i < 4; i++) { const t = i / 4; m.box('body', -7.2 + t * 1.6, 11.8 + i * .5, -3 + t * 2, 14.4 - t * 3.2, .54, 26 - t * 6, S[1 + i % 4]); }
    /* 足元にたまる砂 */
    at('root'); [[-11.6, 7.1, 4.4, 4.6, 3.6], [11.6, 7.1, 4.4, 4.6, 3.6], [-11.6, -4.9, 5, 5.2, 4.2], [11.6, -4.9, 5, 5.2, 4.2], [0, -17.4, 5.2, 4.6, 3.8]].forEach(([x, z, a, b, h], i) => { m.bone('gs' + i, 'root', x, -24, z, 0, i * 25); knoll(m, 'gs' + i, 0, 0, 0, a * 1.1, b * 1.1, h * .4, S[1], 2); knoll(m, 'gs' + i, 0, h * .35, 0, a * .74, b * .74, h * .4, S[2], 2); knoll(m, 'gs' + i, 0, h * .7, 0, a * .4, b * .4, h * .4, S[3], 2); });
    /* 首：ほどけた古い布と、こぼれる砂。目が光る */
    at('head'); for (let i = 0; i < 6; i++) { const y = 18.4 - i * 2.4; m.bone('nw' + i, 'head', 0, y, 11.4, (i % 2 ? 5 : -4), 0, (i % 3 - 1) * 6); m.box('nw' + i, -3.8, -.9, -3.9, 7.6, 1.8, 7.8, i % 2 ? b1 : b2); } [[-3.2, 16, 8.4, 7], [3.4, 13, 8.6, 9], [-3.4, 9, 9, 8], [3, 18, 8, 6]].forEach(([x, y, z, L], i) => strip(m, 'rg' + i, 'head', [x, y, z], [188, x * 4, 0], [[L * .36, 2], [L * .34, 1.8, 6], [L * .3, 1.2, 6]], .3, [b1, b2, L1], j => [sway('rx', 4 + j * 2, 1.5, i - j * .6)])); both(s => m.box('head', X(s, 2.5, .3), 18.6, 16.6, .3, 1.5, 1.7, ey));
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); for (let i = 0; i < 3; i++) { m.bone('lw' + q + i, l, 0, -9 - i * 4.4 - (q % 2) * 1.4, 0, 0, 0, (i % 2 ? 7 : -6)); m.box('lw' + q + i, -2.8, -.8, -2.8, 5.6, 1.6, 5.6, i % 2 ? b1 : b2); } });
  } });

/* 大きな耳：外は毛色、内は淡い。根元から先まで反りながら垂れる */
/* ===== ロバ：耳が体より大きく伸び、翼のように広がる ===== */
def({ id: 'donkey', entities: ['donkey'], models: ['donkey'], root: 1.1, legs: ['right_front_leg', 10],
  parts: { left_ear: { s: [.05, .05, .05] }, right_ear: { s: [.05, .05, .05] }, head_parts: { s: [1.08, 1.08, 1.08] }, mane: { s: [.6, 1, .6] }, tail: { s: [.6, .7, .6] } },
  build(m, at) {
    const f0 = Mat.lit('#4c4038', .15), f1 = Mat.lit('#6c5c50', .15), f2 = Mat.lit('#8a786a', .15), f3 = Mat.lit('#a8968a', .15), i1 = Mat.lit('#c89c8e', .15), i2 = Mat.lit('#e0bcae', .15), w1 = Mat.lit('#e4dccc', .15), w2 = Mat.lit('#fbf7ec', .15), dk = Mat.lit('#2e2622', .15);
    at('head_parts'); both(s => { const L = [3.4, 4, 4.8, 5, 4.8, 4, 3, 1.8], W = [3.4, 6, 8.4, 9.8, 9.8, 8.4, 6, 3.4], n = 'er' + s; plate(m, n, 'head_parts', [s * 1.7, 10, -3.4], [-10, s * 12, s * -20], L.map((l, i) => [l, W[i], 1.3 - i * .1, [0, 4, 4, 2, 6, 14, 22, 28][i], s * -[0, 2, 3, 4, 5, 6, 7, 8][i]]), [f1, f1, f1, f1, f1, f1, f0, f0], j => [sway('rz', s * (1.2 + j * .8), 1.4, j * -.5), sway('rx', 1.2 + j * .7, 1.1, s - j * .5)]);
      L.forEach((l, i) => { const w = W[i]; if (i < 7) { m.box(n + '_' + i, -w * .37, i ? 0 : 1.4, .5, w * .74, l - (i ? 0 : 1.4), .35, i1); m.box(n + '_' + i, -w * .24, i ? 0 : 2, .7, w * .48, l - (i ? 0 : 2), .3, i2); } });
      /* 根元の、やわらかい白い毛。耳の内側をふさふさと埋める */
      for (let i = 0; i < 2; i++) for (const q of [-1, 1]) plate(m, 'ef' + s + i + (q + 1), n + '_' + i, [q * W[i] * .22, .2, .7], [12, 0, q * -8], [[2, 1.5, .5], [1.8, 1.1, .4, -8], [1.2, .5, .3, -8]], [i2, i2, w1], k => [sway('rx', 1 + k, 1.7, i + q - k * .6)]); });
    /* 額と首：もじゃもじゃの毛が、耳の付け根から続く */
    for (let i = 0; i < 9; i++) for (const q of [-1, 0, 1]) plate(m, 'mn' + i + (q + 1), 'head_parts', [q * .9, 10.6 - i * 1.9, -5 - (i > 6 ? .4 : 0)], [-60 - i * 5, 0, q * -34], [[2.4, 2, 1.6], [2.4, 1.6, 1.3, -16], [2, .8, .8, -20]], i % 2 ? [f0, f1, f2] : [dk, f0, f1], j => [sway('rx', 2 + j * 1.6, 1.5, i - j * .6)]); for (let i = 0; i < 6; i++) plate(m, 'fr' + i, 'head_parts', [(i % 3 - 1) * 1.4, 11.2, -1.6 + (i > 2 ? 1.2 : 0)], [68 + (i > 2 ? 18 : 0), 0, (i % 3 - 1) * -22], [[2.2, 1.9, 1.3], [2.2, 1.4, 1, 28], [1.8, .7, .7, 26]], [f1, f2, f3], j => [sway('rx', 2 + j * 2, 1.6, i - j * .6)]); both(s => { for (let i = 0; i < 4; i++) plate(m, 'ck' + s + i, 'head_parts', [s * 3, 7.6 - i * .9, -1.6 - i * .9], [180 - 16, 0, s * 12], [[2.2, 1.7, 1.2], [2, 1.2, .9, 8], [1.6, .6, .6, 8]], [f1, f2, f2], j => [sway('rx', 3 + j * 2, 1.5, i - j * .6)]); });
    /* 胸・ひざ・尾の毛 */
    at('body'); for (let i = 0; i < 9; i++) plate(m, 'ch' + i, 'body', [(i % 3 - 1) * 2.8, 3.4 - Math.floor(i / 3) * 2.4, 16.8], [156 - Math.floor(i / 3) * 4, 0, (i % 3 - 1) * 10], [[2.8, 3, 1.4], [2.6, 2.3, 1.1, 10], [2, 1, .8, 10]], [f1, f2, f2], j => [sway('rx', 2 + j * 1.6, 1.5, i - j * .6)]); ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); const x = q % 2 ? 1 : -1, z = q < 2 ? -.1 : -1; for (let i = 0; i < 8; i++) { const a = i * 45, S = Math.sin(a * D2R), C = Math.cos(a * D2R); plate(m, 'lf' + q + i, l, [x + S * 2, -4.8 - (i % 2) * .8, z + C * 2], [180 - C * 14, 0, S * 14], [[2, 1.9, 1.3], [1.9, 1.7, 1.2, C * 4], [1.3, 1, .8]], [f1, f2, f3]); } });
    at('tail'); for (let i = 0; i < 11; i++) { const a = i * 137.5 * D2R; chain(m, 'tl' + i, 'tail', [Math.cos(a) * .8, -5 - (i % 4) * 1.4, -2 + Math.sin(a) * .8], [-164 + Math.sin(a) * 16, 0, Math.cos(a) * -16], [[2.8, 1.6], [2.8, 1.5, 8], [2.4, 1.1, 8], [1.8, .6, -8]], i % 2 ? [f0, dk, f0, f1] : [f1, f0, dk, dk], j => [sway('rx', 3 + j, 1.7, i - j * .7), sway('rz', 3 + j, 1.4, i * 2 - j * .7)]); }
  } });

/* ===== ラバ：岩のように巨大なひづめ。踏んだ地面が割れて浮き上がる ===== */
def({ id: 'mule', entities: ['mule'], models: ['mule'], root: 1.12, legs: ['right_front_leg', 10],
  parts: { head_parts: { s: [1.08, 1.08, 1.08] }, body: { s: [1.06, 1, 1] }, mane: { s: [.6, 1, .6] }, tail: { s: [.6, .8, .6] }, left_front_leg: { p: [2.6, 0, -.6], s: [1.55, 1, 1.55] }, right_front_leg: { p: [-2.6, 0, -.6], s: [1.55, 1, 1.55] }, left_hind_leg: { p: [2, 0, 1], s: [1.4, 1, 1.4] }, right_hind_leg: { p: [-2, 0, 1], s: [1.4, 1, 1.4] } },
  build(m, at) {
    const R = ['#4a4844', '#64615a', '#807c72', '#a09a8c', '#c0b8a4'].map(c => Mat.lit(c, .15)), ms = Mat.lit('#5c7a3a', .15), m2 = Mat.lit('#626e3c', .15), f0 = Mat.lit('#2c1a10', .15), f1 = Mat.lit('#46291a', .15), f2 = Mat.lit('#664028', .15), f3 = Mat.lit('#8a5e3c', .15), w1 = Mat.lit('#d8c4a0', .15), er = Mat.lit('#6e4e32', .15), gr = Mat.lit('#6a9a44', .15);
    /* ひづめ：角ばった岩が割れ目をはさんで組み合わさる。毛足が上からかぶさる */
    ['left_front_leg', 'right_front_leg', 'left_hind_leg', 'right_hind_leg'].forEach((l, q) => { at(l); const x = q % 2 ? 1 : -1, z = q < 2 ? -.1 : -1, k = q < 2 ? .84 : .8; m.bone('hf' + q, l, x, -10, z);
      [[0, 1.5, 4.1, 4.6, .5, 0], [1.4, 1.6, 3.9, 4.3, .4, 1], [2.9, 1.6, 3.5, 3.8, .25, 2], [4.4, 1.5, 3.1, 3.3, .1, 1], [5.8, 1.2, 2.7, 2.8, 0, 2]].forEach(([y, h, a, d, zz, c], i) => { [[1, .62], [.8, .86], [.56, 1]].forEach(([p, r], j) => m.box('hf' + q, -a * p * k, y + j * .008, zz - d * r * k, a * 2 * p * k, h, d * 2 * r * k, R[c + (i + j) % 2])); });
      /* 前の面に、縦に割れた岩の板が張りつく。蹄の丸みに沿わせる */
      [[-1.5, 4, 8, 3.8], [1.4, 4.1, -7, 4.4], [-3.6, 1.8, 6, 3.2], [3.6, 1.6, -6, 3.6], [-3.5, -1.6, 5, 3.4], [3.5, -1.8, -5, 3]].forEach(([X0, Z0, c, h], i) => { m.bone('ch' + q + i, 'hf' + q, X0 * k, 0, Z0 * k, Z0 > 3 ? -9 : 0, 0, X0 > 2 ? 9 : X0 < -2 ? -9 : c * .4); m.box('ch' + q + i, -1.1, 0, -.7, 2.2, h, 1.4, R[2 + i % 2]); m.box('ch' + q + i, -.8, h - .1, -.55, 1.6, .5, 1.1, R[4]); });
      m.box('hf' + q, -.3, 0, 4.3 * k, .6, 4, .9, R[0]); for (let i = 0; i < 10; i++) { const a = i * 36, S = Math.sin(a * D2R), C = Math.cos(a * D2R); plate(m, 'ft' + q + i, 'hf' + q, [S * 1.7, 8 + (i % 2) * .7, C * 1.7], [180 - C * 26, 0, S * 26], [[1.4, 1.6, 1.1], [1.4, 1.6, 1.1, C * -4, S * 4], [1.2, 1, .7, C * 4, S * -4]], i % 2 ? [f1, f2, f3] : [f0, f1, f3], j => [sway('rx', 1.5 + j, 1.5, i - j * .5)]); }
      /* 割れて浮く地面 */
      for (let i = 0; i < 5; i++) { const a = i * 72 + q * 25, S = Math.sin(a * D2R), C = Math.cos(a * D2R), r = 5.2 + (i % 2) * .8; if (S * x < -.3) continue; m.bone('gd' + q + i, 'hf' + q, S * r, .2 + (i * 3 % 4) * .5, C * r, C * -26, a * .4, S * 26); m.by['gd' + q + i].an = [sway('y', .3, 1.6, i * 1.7 + q)]; const w = 1.8 - (i % 3) * .3; m.box('gd' + q + i, -w / 2, -.7, -w * .4, w, .9, w * .8, er); m.box('gd' + q + i, -w * .52, .2, -w * .42, w * 1.04, .35, w * .84, i % 3 ? gr : m2); } });
    /* 岩が脚から肩へ育つ */
    /* たてがみ：太く短く逆立つ。先ほど土ぼこりの色 */
    at('head_parts'); for (let i = 0; i < 10; i++) for (const q of [-1, 0, 1]) plate(m, 'mn' + i + (q + 1), 'head_parts', [q * .8, 11.2 - i * 1.7, -4.8], [-40 - i * 5, 0, q * -20], [[2.6, 1.9, 1.7], [2.4 + Math.sin(i / 9 * 3.1) * 1.4, 1.5, 1.4, -8], [1.7, .8, .8, -10]], i % 2 ? [f0, f1, f3] : [f0, f2, w1], j => [sway('rx', 1.4 + j, 1.6, i - j * .5)]); for (let i = 0; i < 5; i++) plate(m, 'fr' + i, 'head_parts', [(i - 2) * .9, 11.2, -1.4], [58, 0, (i - 2) * -16], [[2, 1.6, 1.2], [2, 1.2, 1, 26], [1.4, .6, .6, 24]], [f0, f2, f3], j => [sway('rx', 2 + j * 2, 1.6, i - j * .6)]);
    at('tail'); for (let i = 0; i < 12; i++) { const a = i * 137.5 * D2R; chain(m, 'tl' + i, 'tail', [Math.cos(a) * .9, -2 - (i % 5) * 1.6, -2 + Math.sin(a) * .9], [-158 + Math.sin(a) * 18, 0, Math.cos(a) * -18], [[3.4, 1.9], [3.4, 1.8, 8], [3, 1.4, 8], [2.2, .7, -8]], i % 2 ? [f0, f1, f1, f2] : [f1, f0, f2, w1], j => [sway('rx', 3 + j, 1.7, i - j * .7), sway('rz', 3 + j, 1.4, i * 2 - j * .7)]); }
  } });

/* ===== イリュージョナー：砕けた鏡が体をめぐり、左右に青い分身が並ぶ ===== */
def({ id: 'illusioner', entities: ['illusioner'], models: ['illusioner'], root: 1.18, legs: ['right_leg', 12],
  parts: { head: { p: [0, -.4, -.4], s: [1.08, 1.08, 1.08] }, body: { s: [1.16, 1, 1.16] }, arms: { s: [1.12, 1.05, 1.12] }, right_arm: { p: [-.8, 0, 0], s: [1.15, 1.08, 1.15] }, left_arm: { p: [.8, 0, 0], s: [1.15, 1.08, 1.15] } },
  build(m, at) {
    const g0 = Mat.lit('#5a86c8', .3), g1 = Mat.lit('#8cb8ec', .4), g2 = Mat.lit('#c4e2fc', .6), g3 = Mat.lit('#ffffff', .9), fr = Mat.lit('#e0b64c', .3), c0 = Mat.lit('#1c2a5c', .15), c1 = Mat.lit('#2a3f86', .15), c2 = Mat.lit('#3f5cb0', .15), c3 = Mat.lit('#7494dc', .15), ey = Mat.glow('#b8e4ff'), V = ['#4a68ac', '#5876b8', '#34508e', '#4460a0'].map(c => Mat.lit(c, .15));
    /* 鏡のかけら：とがった板。斜めに光が走り、金の細いふちが付く */
    const mir = (n, p, pos, rot, L, w, ph, gold) => { m.bone(n, p, ...pos, ...rot); m.by[n].an = [sway('ry', 14, 1, ph), sway('y', .5, 1.3, ph)]; [[-.5, .16, .42], [-.36, .3, .82], [-.08, .24, 1], [.14, .2, .74], [.32, .16, .4]].forEach(([y, h, q], i) => { if (gold) m.box(n, -w * q / 2 - .22, y * L - .1, -.14, w * q + .44, h * L + .2, .28, fr); m.box(n, -w * q / 2, y * L, -.24, w * q, h * L + .02, .48, [g0, g1, g0, g1, g2][i]); }); m.bone(n + 's', n, 0, 0, 0, 0, 0, -34); m.box(n + 's', -w * .1, -L * .3, -.32, w * .2, L * .56, .64, g3); m.box(n + 's', w * .18, -L * .22, -.3, w * .08, L * .4, .6, g2); };
    /* 二重の輪になってめぐる */
    at('body'); [[10, 11.4, -12.5, 6.6, 3, 20, 0], [8, 6.6, 15.6, 3.8, 1.9, -32, 20]].forEach(([N, R, y, L, w, sp, off], r) => { m.bone('rg' + r, 'body', 0, y, 0, r ? 8 : -6, 0, r ? -8 : 6); m.bone('rs' + r, 'rg' + r, 0, 0, 0); m.by['rs' + r].an = [spin('ry', sp)]; for (let i = 0; i < N; i++) { const a = off + i * 360 / N; m.bone('ro' + r + i, 'rs' + r, Math.sin(a * D2R) * R, (i * 5 % 4 - 1.5) * (r ? .5 : 1.3), Math.cos(a * D2R) * R, 0, a); mir('mr' + r + i, 'ro' + r + i, [0, 0, 0], [(i % 3 - 1) * 12, 0, (i * 7 % 5 - 2) * 12], L * (.8 + (i % 3) * .16), w * (.85 + (i % 2) * .3), i * 1.4, i % 2 === 0); } });
    /* 背中：鏡の破片が翼のように並ぶ */
    both(s => [[18, 14, 14, 4.8], [42, 13.4, 12.4, 4.4], [66, 12.4, 10.6, 3.9], [92, 11, 8.8, 3.4], [118, 9.6, 7, 2.8]].forEach(([a, R, L, w], i) => { m.bone('wo' + s + i, 'body', 0, -2, -3.8 - i * .3, 0, 0, s * -a); m.by['wo' + s + i].an = [sway('rz', 2, 1.3, i * -.5)]; mir('wg' + s + i, 'wo' + s + i, [0, R, 0], [-8, s * -12, 0], L, w, i, true); }));
    /* 分身：同じ姿の青い影。足元ほど薄れて消える */
    at('root'); const fc = Mat.lit('#7c94c4', .15), sh = Mat.lit('#263c70', .15), tr = Mat.lit('#8cb0ec', .3); both(s => [[23, -17, .92, 0]].forEach(([x, z, k, f], q) => { const n = 'gh' + s + q; m.bone(n, 'root', s * x, -24, z, 0, s * -14); m.by[n].an = [sway('x', 1, .9, s + q * 2), sway('y', .8, 1.2, q * 2 + s)]; const A = V[f], hd = V[2 + f], b = (X0, Y0, Z0, w, h, d, mt) => m.box(n, X0 * k, Y0 * k, Z0 * k, w * k, h * k, d * k, mt);
      /* 頭巾の中の顔：眉、目、鼻、口 */
      b(-4, 24, -4, 8, 10, 8, fc); b(-4.6, 31.4, -4.6, 9.2, 3.2, 9.4, hd); b(-4.6, 23, -4.6, 9.2, 9, 5.4, hd); both(e => { b(X(e, 3.6, 1), 23.4, .6, 1, 8.6, 4, hd); b(X(e, .9, 2.2), 27.6, 3.95, 2.2, 1.2, .2, g3); }); b(-3.4, 29, 3.9, 6.8, .9, .3, sh); b(-1, 23.6, 3.8, 2, 4.2, 2.1, V[1]); b(-1.6, 24.8, 3.92, 3.2, .4, .2, sh); chain(m, n + 'h', n, [0, 33.6 * k, -2 * k], [-64, 0, 0], [[3.4 * k, 6 * k], [3.4 * k, 4.4 * k, -22], [3 * k, 2.8 * k, -24], [2.4 * k, 1.3 * k, -20]], [hd, V[2], hd, tr]);
      /* 上着：腕組みの影、前合わせ、帯 */
      b(-4.4, 12, -3.3, 8.8, 12, 6.6, A); b(-8, 14.8, 1, 16, 3.8, 4, A); both(e => { b(X(e, 4, 4), 16, -2, 4, 7.4, 5, A); b(X(e, 4.1, 4), 15.8, -2.1, 4, .8, 5.3, tr); b(X(e, 4, 4.2), 22.6, -2.3, 4.2, .9, 5.6, hd); }); b(-4, 14, .8, 8, .9, 4.4, sh); b(-3.6, 18.6, 3.4, 7.2, .7, .4, sh); b(-.5, 5, 3.4, 1, 9, .5, sh); b(-4.7, 11.6, -3.6, 9.4, 1.1, 7.2, tr);
      /* すそ：長さの違う布の先が、鏡のかけらになって消える */
      b(-4.8, 6, -3.6, 9.6, 6, 7.2, A); for (let i = 0; i < 12; i++) { const a = i * 30, S = Math.sin(a * D2R), C = Math.cos(a * D2R), t = 1 / Math.max(Math.abs(S) / 4.4, Math.abs(C) / 3.3), L = (3 + (i * 5 % 4) * .9) * k; m.bone(n + 's' + i, n, S * Math.min(t, 5) * k, 6.6 * k, C * Math.min(t, 4) * k, 172, a); m.box(n + 's' + i, -1.25 * k, 0, -.3, 2.5 * k, L, .6, i % 2 ? A : hd); shard(m, n + 'e' + i, n + 's' + i, [0, L - .3, 0], [0, 0, 0], 2.2 * k, 1.2 * k, [tr, g2]); } }));
    /* 頭巾：先が長く垂れる。目が光る */
    at('head'); both(s => { m.box('head', X(s, .9, 2.2), 3.1, 3.98, 2.2, 1.1, .2, ey); m.box('head', X(s, 4.05, .7), -.6, -4.4, .7, 10.4, 7.4, c1); }); m.box('head', -4.6, 9.4, -4.6, 9.2, 1.2, 9, c1); m.box('head', -4, 10.4, -4.2, 8, 1, 7.4, c2); m.box('head', -4.4, -.8, -4.8, 8.8, 10.6, 1, c1); { let p = 'head'; [[4, 7, -52], [4, 5.8, -18], [4, 4.6, -20], [3.8, 3.4, -22], [3.4, 2.3, -16], [2.8, 1.3, -8]].forEach(([L, w, r], i) => { const n = 'hd' + i; m.bone(n, p, 0, i ? [4, 4, 4, 3.8, 3.4][i - 1] - .5 : 7.8, i ? 0 : -2, r); m.by[n].an = [sway('rx', 1.4 + i, 1.4, i * -.6), sway('ry', 1.4 + i, 1.1, i * -.6)]; m.box(n, -w / 2, 0, -w * .42, w, L, w * .84, [c1, c2, c1, c2, c2, c3][i]); p = n; }); mir('ht', p, [0, 4, 0], [0, 0, 0], 4.6, 2.2, 0, true); }
    /* すそ：布が鏡の破片に変わっていく */
    at('body'); for (let i = 0; i < 14; i++) { const a = i * 360 / 14, S = Math.sin(a * D2R), C = Math.cos(a * D2R), q = 1 / Math.max(Math.abs(S) / 4, Math.abs(C) / 3); m.bone('so' + i, 'body', S * Math.min(4.6, q), -11.4, C * Math.min(3.8, q), 0, a); strip(m, 'sk' + i, 'so' + i, [0, 0, 0], [170 - (i % 2) * 5, 0, 0], [[3.2, 2.5], [3, 2.7, -8], [2.6, 2.5, -8]], .4, [c0, c1, c2], j => [sway('rx', 1.5 + j * 1.4, 1.5, i - j * .5)]); shard(m, 'sg' + i, 'sk' + i + '_2', [0, 2, 0], [0, 0, 0], 3 + (i % 3) * 1, 1.5, i % 2 ? [g1, g3] : [g0, g2]); }
  } });

/* ===== ジャイアント：肩と背中が山脈になり、森と滝と雲をまとって歩く ===== */
def({ id: 'giant', entities: ['giant'], models: ['giant'], root: 1.15, legs: ['right_leg', 12],
  parts: { head: { p: [0, 1, -2.4], r: [4, 0, 0], s: [.92, .92, .92] }, body: { r: [6, 0, 0], s: [1.5, 1, 1.6] }, right_arm: { p: [-3, 0, -.6], s: [1.75, 1.3, 1.75] }, left_arm: { p: [3, 0, -.6], s: [1.75, 1.3, 1.75] }, right_leg: { p: [-.8, 0, 0], s: [1.45, 1, 1.45] }, left_leg: { p: [.8, 0, 0], s: [1.45, 1, 1.45] } },
  build(m, at) {
    const G = ['#3e6a30', '#558a3c', '#74a84c'].map(c => Mat.lit(c, .15)), K = ['#56534e', '#6e6a62', '#8a857a', '#a8a296'].map(c => Mat.lit(c, .15)), S = Mat.lit('#f4f8fc', .15), S2 = Mat.lit('#d4e2f0', .15), T = Mat.lit('#4a3420', .15), F = ['#2a4f2a', '#38682f', '#4c8238'].map(c => Mat.lit(c, .15)), W = Mat.lit('#58b4e8', .3), W2 = Mat.lit('#e8f8ff', .5), er = Mat.lit('#5e452c', .15), cl = ['#d4dcea', '#eef2f8', '#ffffff'].map(c => Mat.lit(c, .15)), ey = Mat.glow('#ffb03a'), hs = Mat.lit('#b88a58', .15), rf = Mat.lit('#a8452e', .15), lw = Mat.glow('#ffe08a');
    /* 山：でこぼこの層を細かく積む。すそは森、中ほどは岩、頂は雪 */
    const peak = (n, p, x, y, z, a, b, h, N, sn, ry = 0) => { m.bone(n, p, x, y, z, 0, ry); for (let i = 0; i < N; i++) { const t = i / N, k = Math.pow(1 - t, 1.15) * .94 + .06, ox = Math.sin(t * 5 + a) * a * .1, oz = Math.cos(t * 4 + b) * b * .1, H = h / N + .03; for (let q = 0; q < 5; q++) { const w = q * 36 + i * 13, u = a * k * (.82 + ((q * 7 + i * 3) % 5) * .07), v = b * k * (.5 + ((q * 5 + i) % 4) * .06), c = n + 'v' + i + q; m.bone(c, n, ox, t * h, oz, 0, w); m.box(c, -u, q * .004, -v * .62, u * 2, H, v * 1.24, t > sn ? (q % 3 ? S : S2) : t > .3 ? K[(i + q * 2) % 4] : t > .18 ? K[(i + q) % 3] : G[(i + q) % 3]); } } };
    const tree = (n, p, x, y, z, k, rot = [0, 0, 0]) => { m.bone(n, p, x, y, z, ...rot); m.box(n, -.12 * k, -.2, -.12 * k, .24 * k, .8 * k, .24 * k, T); [[.4, .72], [.85, .56], [1.3, .4], [1.7, .22]].forEach(([Y, r], i) => { m.box(n, -r * k, Y * k, -r * .6 * k, r * 2 * k, .46 * k, r * 1.2 * k, F[i % 3]); m.box(n, -r * .6 * k, Y * k + .01, -r * k, r * 1.2 * k, .46 * k, r * 2 * k, F[i % 3]); }); };
    at('body');
    peak('pa', 'body', .4, -2.6, -2.6, 5.6, 4.6, 21, 18, .62); peak('pb', 'body', -4, -1.4, -2, 3.8, 3.4, 9.6, 10, .72, 20); peak('pc', 'body', 4.6, -1.2, -2, 3.6, 3.4, 8, 9, .74, -20); peak('pd', 'body', -1, -7, -3, 4, 2.8, 7, 7, 2); peak('pe', 'body', 2, -9, -2.4, 3.4, 2, 5, 5, 2);
    /* 滝：山の中腹から背へ落ちる */
    [[1.8, 5.4, -5.2, 1, 12], [-3.6, 2.6, -4.6, .7, 7]].forEach(([x, y, z, w, L], i) => { plate(m, 'wf' + i, 'body', [x, y, z + .8], [-96, 0, 0], [[1, w, .3], [L * .34, w * 1.1, .3, -66], [L * .34, w * 1.25, .3, -8], [L * .32, w * 1.4, .3, -4]], [W, W, W, W2], j => [sway('sx', .06, 3, j)]); for (let j = 1; j < 4; j++) m.box('wf' + i + '_' + j, -w * .2, 0, -.2, w * .24, L * .33, .4, W2); });
    /* 森 */
    for (let i = 0; i < 26; i++) { const a = i * 137.5 * D2R, r = .5 + (i % 5) * .13; tree('tr' + i, 'body', Math.sin(a) * 6.2 * r * 1.05, [-.6, -.4, .2, -1.2, -2][i % 5] - (Math.cos(a) > 0 ? 0 : 1.4), -3 + Math.cos(a) * 4 * r, .9 + (i % 3) * .24); }
    /* 山のふもとの小さな村 */
    [[-2.6, .2, .4, 20], [-1.2, .1, 1, -14], [2.8, .2, .6, 34]].forEach(([x, y, z, r], i) => { const n = 'hs' + i; m.bone(n, 'body', x, y, z, 0, r); m.box(n, -.5, -.6, -.45, 1, 1.4, .9, hs); m.box(n, -.66, .8, -.56, 1.32, .26, 1.12, rf); m.box(n, -.46, 1.06, -.56, .92, .24, 1.12, rf); m.box(n, -.22, 1.3, -.56, .44, .2, 1.12, rf); m.box(n, -.3, .1, .4, .24, .3, .12, lw); m.box(n, .1, .1, .4, .24, .3, .12, lw); });
    /* 雲：山の中腹をめぐる */
    m.bone('cr', 'body', 0, 11.6, -2.8); m.by.cr.an = [spin('ry', 6)]; [[0, 7.6, 0], [70, 8.4, 2], [140, 7.4, -1], [205, 8.8, 1.4], [285, 7.8, 3]].forEach(([a, R, y], i) => { m.bone('co' + i, 'cr', Math.sin(a * D2R) * R, y, Math.cos(a * D2R) * R, 0, a); [[0, 0, 1], [1.2, -.2, .76], [-1.2, -.16, .8], [2.1, -.34, .5], [-2.1, -.3, .52]].forEach(([x, Y, r], j) => blob(m, 'cb' + i + j, 'co' + i, [x, Y, 0], r, cl, null, i + j)); });
    /* 肩から腕：岩と草が腕へ続き、こぶしは岩になる */
    both(s => { const a = side(s) + '_arm', l = side(s) + '_leg', X0 = s; at(a); peak('sh' + s, a, X0 * 1.1, 1.2, 0, 2.5, 2.5, 3.6, 5, .8, s * 15); for (let i = 0; i < 6; i++) tree('at' + s + i, a, X0 * (1 + Math.sin(i * 2.4) * 1.5), 1.6 + (i % 2) * .5, Math.cos(i * 2.4) * 1.5, .7 + (i % 3) * .14, [Math.cos(i * 2.4) * 14, 0, Math.sin(i * 2.4) * -s * 10]); [[2.6, -1, .6, 1], [2.8, -3.4, -.6, .9], [2.6, -5.6, .6, .8], [-.8, -2.4, 1.6, .7], [1, -4.6, 1.8, .8]].forEach(([x, y, z, r], i) => { m.bone('ar' + s + i, a, X0 * x, y, z, i * 20, i * 30, i * 15); m.box('ar' + s + i, -r, -r * .7, -r * .6, r * 2, r * 1.4, r * 1.2, K[i % 3]); m.box('ar' + s + i, -r * .6, -r, -r * .8, r * 1.2, r * 1.9, r * 1.6, K[(i + 1) % 3]); m.box('ar' + s + i, -r * .7, r * .66, -r * .6, r * 1.4, r * .24, r * 1.2, G[i % 3]); });
      m.bone('fs' + s, a, X0 * 1, -9, 0); [[2.5, 1.6, 2.1], [2.1, 2, 2.3], [2.3, 1.8, 1.8]].forEach(([u, v, w], i) => m.box('fs' + s, -u, -v + .4, -w, u * 2, v * 2, w * 2, K[i])); for (let i = 0; i < 4; i++) m.box('fs' + s, -2 + i * 1.02, -1.9, 1.9, .9, 1.9, .9, K[3 - i % 2]); [[-1.5, -1.2, 1.1, .9, 1], [.6, -1.4, 1.2, .8, 3], [-1.4, .4, .9, 1.1, 2], [.9, .5, 1.3, 1, 0], [-.2, 1.4, .8, .6, 3], [2, -.3, .5, .8, 1]].forEach(([x, z, w, d, c], i) => { m.bone('fk' + s + i, 'fs' + s, x, -1.5, z, 0, i * 31); m.box('fk' + s + i, -w, -.7 - (i % 3) * .2, -d, w * 2, 1, d * 2, K[c]); }); for (let i = 0; i < 6; i++) { const L = 2 + (i * 3 % 4) * .7; strip(m, 'vn' + s + i, a, [X0 * (2.9 - i * .3), 1 - i * .5, (i % 3 - 1) * 1.6], [176, 0, X0 * 4], [[L, .4], [L, .36, 3], [L * .7, .26, 3]], .2, [G[0], G[1], G[2]], j => [sway('rx', 2 + j * 2, 1, i - j * .5)]); }
      at(l); [[-10.6, 2.8, 2.9, 1.4, 0], [-9.4, 2.5, 2.6, 1.2, 1], [-8.3, 2.3, 2.3, 1, 2]].forEach(([y, u, v, h, c]) => { m.box(l, -u, y - 1.38, -v * .7, u * 2, h + .1, v * 1.5, K[c]); m.box(l, -u * .74, y - 1.37, -v, u * 1.48, h + .1, v * 2.1, K[c + 1]); }); m.box(l, -2.2, -8.5, -2, 4.4, .4, 4.2, G[1]); for (let i = 0; i < 4; i++) tree('lt' + s + i, l, [1.8, -1.8, .6, -.6][i], -8.3, [1.4, 1, 1.9, -1.8][i], .6 + (i % 2) * .16); });
    /* 頭：苔むした眉と、低く燃える目。頭にも草木が生える */
    at('head'); both(s => { m.box('head', X(s, .9, 2.2), 3, 3.98, 2.2, 1.2, .2, ey); m.bone('bw' + s, 'head', s * 2, 4.7, 4, 6, 0, s * 9); m.box('bw' + s, -2.1, -.5, -.2, 4.2, 1.3, 1, K[1]); m.box('bw' + s, -1.8, .7, -.2, 3.6, .3, .9, G[1]); }); [[0, 7.9, -.4, 4.5, 4.4, .7, 1], [.2, 8.5, -.8, 3.7, 3.4, .6, 2]].forEach(([x, y, z, a, b, h, c]) => { m.box('head', x - a, y, z - b * .8, a * 2, h, b * 1.6, G[c]); m.box('head', x - a * .8, y + .01, z - b, a * 1.6, h, b * 2, G[c - 1]); }); for (let i = 0; i < 9; i++) { const a = i * 137.5 * D2R, r = 1 + i * .3; tree('ht' + i, 'head', Math.sin(a) * r, 8.8, -.8 + Math.cos(a) * r, .9 + (i % 3) * .26); } for (let i = 0; i < 9; i++) strip(m, 'hv' + i, 'head', [(i - 4) * .95, 8.2, 3.9 - (i % 2) * .3], [172, 0, 0], [[.8 + (i * 3 % 4) * .4, .8], [.9, .6, 4], [.6, .3, 4]], .24, [G[0], G[1], G[2]], j => [sway('rx', 2 + j * 2, 1, i - j * .5)]); for (let i = 0; i < 7; i++) strip(m, 'bd' + i, 'head', [(i - 3) * 1.05, .2, 3.9], [172, 0, (i - 3) * -3], [[1.6 + (i % 3) * .5, 1.1], [1.5, .8, -4], [1, .4, -4]], .4, [G[0], G[1], G[2]], j => [sway('rx', 2 + j * 1.4, 1, i - j * .5)]);
  } });

/* ===== エンダードラゴン：体から生えたなめらかな殻と宝玉、流れる帯。黒い体を見せ、機械の部品は使わない ===== */
def({ id: 'ender_dragon', entities: ['ender_dragon'], models: ['ender_dragon'], root: 1, legs: null, lift: 0,
  parts: { head: { s: [1.08, 1.08, 1.08] }, left_wing: { s: [1.06, 1.15, 1.06] }, right_wing: { s: [1.06, 1.15, 1.06] } },
  build(m, at, shed, only) {
    const sh = Mat.shell('#9a55ee', '#5a24b4'), sd = Mat.shell('#7a3ad2', '#431a90'), tp = Mat.shell('#4c2196', '#2a1060'), gm = Mat.gem('#ff5cf0'), ey = Mat.glow('#ff4df0'), cr = Mat.crystal('#c04cff'), claw = Mat.horn('#e6def2'), hs = Mat.shell('#8a48e0', '#6a30c4'), hd = Mat.shell('#b88cf0', '#8a50dc'), hp = Mat.shell('#efe4ff', '#c8a6f4'), cg = Mat.gem('#e04cff'), ve = Mat.glow('#c83cff'), au = Mat.flame('#ff9cff', '#8a1ee0');
    [sh, sd, tp, gm].forEach(x => shed.add(x)); [ve, au].forEach(x => only.add(x));
    const rib = ['#2c1d4a', '#4a2a86', '#7a35c4', '#b044ec', '#f07cff'].map((c, i) => i > 3 ? Mat.glow(c) : Mat.skin(c));
    /* 丸みのある殻：外へ行くほど小さい板を重ねる。a=厚みの軸 */
    const dome = (b, w, h, d, t, mt) => { m.box(b, -w / 2, -h / 2, -d / 2, w, h, t, mt); m.box(b, -w * .4, -h * .4, -d / 2 + t, w * .8, h * .8, t * .8, mt); m.box(b, -w * .27, -h * .27, -d / 2 + t * 1.8, w * .54, h * .54, t * .6, mt); };
    const jewel = (n, p, pos, rot, k) => { m.bone(n, p, ...pos, ...rot); m.bone(n + 'd', n, 0, 0, 0, 0, 0, 45); m.box(n + 'd', -k * .66, -k * .66, -.6, k * 1.32, k * 1.32, 1.4, tp); m.box(n + 'd', -k / 2, -k / 2, .2, k, k, 1.6, gm); m.box(n + 'd', -k * .3, -k * .3, 1.4, k * .6, k * .6, 1.1, gm); };
    /* 頭：ひたいを覆う面が、そのまま後ろへ流れる大角になる */
    at('head'); m.box('head', -8.8, 4.8, -6.4, 17.6, 3.8, 13.4, sh); m.box('head', -6.6, 8, -6, 13.2, 1.8, 10.4, sh); m.box('head', -5, 5.2, 7, 10, 2.8, 3.8, sh); m.box('head', -3, 3.6, 9, 6, 2.2, 7, sh); m.box('head', -1.8, 3.6, 16, 3.6, 1.5, 5, sh);
    jewel('hj', 'head', [0, 7.4, 9.6], [-32, 0, 0], 3.4);
    both(s => { m.box('head', X(s, 3, 5.4), 1.4, 7.4, 5.4, 3, 3.4, ey);
      chain(m, 'h' + s, 'head', [s * 5.6, 7.4, -2], [-62, 0, s * -24], [[7, 6.4], [7, 5.6, -8, s * 5], [7, 4.7, -4, s * 6], [7, 3.7, 12, s * 5], [6.4, 2.6, 18], [5.4, 1.4, 16]], [hs, hs, hs, hd, hp]);
      m.bone('ck' + s, 'head', s * 8.4, -1, 1, 0, s * 90); dome('ck' + s, 9, 8, 0, 1.3, sh); chain(m, 'c' + s, 'head', [s * 8.6, -1.6, -2], [-98, 0, s * -24], [[6, 4.6], [6, 3.4, 8, s * 6], [5.4, 1.8, 12]], [sh, sd, tp]); });
    at('jaw'); m.box('jaw', -4, -5.4, 4, 8, 2, 10, sh); chain(m, 'jn', 'jaw', [0, -4.6, 8], [150, 0, 0], [[3.6, 3], [3.4, 1.6, 14]], [sd, tp]);
    /* 首の付け根から背へ、大きくなって小さくなる背びれ */
    for (let i = 1; i < 5; i += 1) { at('neck' + i); chain(m, 'nf' + i, 'neck' + i, [0, 4.4, 1], [-54, 0, 0], [[4 + (4 - i) * .6, 3.4], [3.6 + (4 - i) * .5, 1.8, -12]], [sd, tp]); }
    at('body'); for (let i = 0; i < 5; i++) { const k = [1, 1.15, 1, .8, .6][i]; chain(m, 'bf' + i, 'body', [0, -2, 10 - i * 12], [-50, 0, 0], [[8 * k, 6 * k], [7 * k, 4.4 * k, -8], [6 * k, 2.2 * k, -10]], [sh, sd, tp]); }
    /* 胸：盾の形の殻と、大きな宝玉 */
    m.bone('bp', 'body', 0, -25, 0); [[14, 7, 21, 2.6], [7, 7, 23, 3.6], [0, 7, 20, 4], [-7, 6, 14.6, 3.6], [-13, 5, 9, 2.8], [-18, 4, 4.4, 2]].forEach(([z, d, w, t]) => { m.box('bp', -w / 2, -t, z, w, t + 1, d + .3, sh); }); m.box('bp', -6.4, -5.2, -4, 12.8, 2, 16, sh);
    jewel('cj', 'bp', [0, -5, 4], [90, 0, 0], 8); both(s => { chain(m, 'cl' + s, 'body', [s * 9.4, -22, 13], [68, 0, s * -58], [[7, 5], [6, 3.6, -22, s * 10], [5, 1.8, -20, s * 10]], [sh, sd, tp]); });
    /* 肩から流れる帯 */
    both(s => { for (let q = 0; q < 2; q++) { let p = 'body'; for (let i = 0; i < 5; i++) { const n = 'rb' + s + q + i, w = [4.4, 6, 6.4, 5, 2.8][i]; m.bone(n, p, i ? 0 : s * (6 + q * 5), i ? 0 : .6 - q, i ? -11.6 : 8 - q * 4, i ? [0, -7, 5, 9, 6][i] : 22 + q * 6, i ? 0 : s * (-12 - q * 17), 0); m.by[n].an = [sway('rx', 3 + i * 1.6, 1.3, q * 1.4 - i * .8 + s * .4), sway('ry', 2 + i, 1, q - i * .7)]; m.box(n, -w / 2, -.35, -12, w, .7, 12.4, rib[i]); p = n; } m.by['rb' + s + q + 0].ground = 16; } });
    /* 翼：縁へ向かって紫に染まる。手首に三日月の殻と爪 */
    both(s => { const a = side(s) + '_wing', b = a + '_tip', du = Mat.dusk('#1d1426', '#a93cf0', 2), dv = Mat.dusk('#1d1426', '#c44cff', 3); at(a); for (const y of [.4, -.4]) m.box(a, X(s, 1, 55), y, -57, 55, 0, 55, du); m.box(a, X(s, 38, 16), 2.4, -3.6, 16, 2.6, 7.2, sh); m.box(a, X(s, 43, 13), 4.8, -2.6, 13, 1.6, 5.2, sh);
      at(b); for (const y of [.4, -.4]) m.box(b, X(s, 0, 55), y, -57, 55, 0, 55, dv); m.box(b, X(s, -4, 9), -4.4, -4.6, 9, 9.2, 9.6, sh); m.box(b, X(s, 4, 13), -.6, -2.8, 13, 3.6, 5.8, sh); jewel('wj' + s, b, [s * .6, 4.6, 0], [-90, 0, 0], 4); chain(m, 'wc' + s, b, [0, 1, 4], [52, 0, s * 12], [[7, 4.4], [7, 3.2, -16], [6, 1.6, -18]], [hs, hd, hp]); chain(m, 'wt' + s, b, [s * 53, 0, 0], [0, 0, s * -84], [[6, 3], [6, 1.6, 0, s * -18]], [hd, hp]); });
    /* 腕：肩の丸い殻と、ひじへ流れるひれ */
    both(s => { const q = side(s), f = q + '_front_leg', ft = f + '_tip', ff = q + '_front_foot'; at(f); m.bone('pd' + s, f, s * 2.4, 2.6, 0, 0, 0, s * -16); [[15, 4.4, 15, 0], [13, 3.2, 13, 4.2], [9.4, 2.4, 9.4, 7.2]].forEach(([w, h, d, y]) => m.box('pd' + s, -w / 2, y - 2, -d / 2, w, h, d, sh)); m.box('pd' + s, X(s, 4.6, 3), -8, -5.6, 3, 7, 11.2, sh); m.box('pd' + s, X(s, 4.8, 2.4), -12, -3.4, 2.4, 5, 6.8, sd);
      chain(m, 'ps' + s, 'pd' + s, [s * 4, 6, -1], [-26, 0, s * -52], [[7, 6], [7, 4.4, -10, s * 12], [6.4, 2.8, -12, s * 14], [5, 1.4, -10, s * 10]], [sh, sd, sd, tp]); jewel('pj' + s, 'pd' + s, [s * .6, 1.4, 7.4], [0, s * 8, 0], 5);
      at(ft); m.box(ft, -4, -20, -4, 8, 13, 8, sh); m.box(ft, -3.2, -7.4, -3.4, 6.4, 3, 7.4, sd); chain(m, 'el' + s, ft, [s * 1.4, -11, -3.4], [-34, 0, s * -10], [[7, 4], [6.4, 2.8, 8], [5, 1.4, 10]], [sh, sd, tp]);
      at(ff); for (let i = -1; i < 2; i++) { m.box(ff, i * 2.8 - 1, -3.8, 10.6, 2, 2.8, 4, claw); m.box(ff, i * 2.8 - .6, -4, 14.4, 1.2, 1.8, 2.4, claw); } });
    /* 脚：ももの雫形の殻、ひざの角、すね当て */
    both(s => { const h = side(s) + '_hind_leg', ht = h + '_tip', hf = side(s) + '_hind_foot'; at(h); m.bone('th' + s, h, s * 8, -8, 0, 0, s * 90); [[17, 12, 2, 0], [14, 9, 1.8, 2], [8, 5, 1.4, 3.6]].forEach(([w, g, t, z]) => m.box('th' + s, -w / 2, -g / 2 + 2, z, w, g, t, sh)); m.box('th' + s, -5.6, -10, 0, 11.2, 7, 1.8, sh); m.box('th' + s, -3, -15, 0, 6, 6, 1.5, sd); jewel('tj' + s, 'th' + s, [0, 2, 4.4], [0, 0, 0], 3.6); chain(m, 'ts' + s, h, [s * 8, -1, -5], [-52, 0, s * -28], [[7, 4.6], [6.4, 3, -8], [5, 1.4, -8]], [sh, sd, tp]);
      at(ht); m.box(ht, -5, -24, -.4, 10, 17, 2.6, sh); m.box(ht, -3.4, -21, 2, 6.8, 12, 1.4, sh); m.box(ht, -5.6, -7.4, -.4, 11.2, 7, 4, sh); chain(m, 'kn' + s, ht, [0, -2.6, 2.4], [28, 0, 0], [[5.6, 4.4], [5, 2.2, -16]], [sd, tp]);
      at(hf); for (let i = -1; i < 2; i++) { m.box(hf, i * 6 - 1.8, -5.8, 18.6, 3.6, 4.6, 5, claw); m.box(hf, i * 6 - 1.1, -6, 23.4, 2.2, 3, 3, claw); } });
    /* 尾：なめらかな鞍形の殻が3つ、先に結晶の花 */
    [0, 3, 6].forEach((i, q) => { const n = 'tail' + i, k = [7, 6.4, 6][q]; at(n); m.box(n, -k, 1.4, -4.6, k * 2, 4.4, 9.2, sh); m.box(n, -k * .7, 5.6, -3.6, k * 1.4, 1.6, 7.2, sh); });
    for (const i of [1, 2, 4, 5, 7, 8, 9]) { at('tail' + i); chain(m, 'tf' + i, 'tail' + i, [0, 4.4, -1], [54, 0, 0], [[4, 2.8], [3.4, 1.4, 10]], [sd, tp]); }
    at('tail11'); m.bone('bl', 'tail11', 0, 0, 3, 0, 180); m.box('bl', -5.8, -5.8, -4, 11.6, 11.6, 6, hs); m.box('bl', -4.6, -4.6, -7, 9.2, 9.2, 4, hd); chain(m, 'ty', 'bl', [0, 0, -5], [-90, 0, 0], [[9, 7], [9, 5.6], [8, 3.8], [6, 1.8]], [cr, cr, cr, cg]); [[58, 0], [-58, 0], [0, 58], [0, -58]].forEach(([a, c], i) => chain(m, 'tz' + i, 'bl', [0, 0, -4], [-90 + a * .72, 0, c * .72], [[8, 4.6], [7, 3.2, a > 0 ? -12 : a < 0 ? 12 : 0, c > 0 ? -12 : c < 0 ? 12 : 0], [5, 1.5]], [hs, cr, cg]));
    /* 殻がはがれた後だけ出る：体を走る光の筋と、噴き出す気 */
    m.box('body', -3, -24.6, 2, 6, .8, 12, ve); m.box('body', -1, -24.6, -14, 2, .8, 17, ve); both(s => { m.box('body', X(s, 3, 5), -24.6, 9, 5, .8, 2, ve); m.box('body', X(s, 1, 6), -24.6, -2, 6, .8, 1.6, ve); m.box('body', X(s, 1, 5), -24.6, -9, 5, .8, 1.4, ve); m.box('body', X(s, 11.6, .8), -14, -20, .8, 1.6, 26, ve);
      const f = side(s) + '_front_leg', h = side(s) + '_hind_leg'; for (const z of [4]) { m.box(f, -1, -18, z - .2, 2, 16, .8, ve); m.box(h, -1.2, -24, 8, 2.4, 20, .6, ve); } m.box(h, X(s, 8, .6), -20, -1, .6, 15, 2, ve);
      m.bone('au' + s, 'body', s * 9, 0, 6, -34, 0, s * -30); m.by['au' + s].an = [sway('sy', .3, 9, s), sway('rx', 8, 5, s)]; m.box('au' + s, -5, 0, 0, 10, 20, 0, au); m.box('au' + s, 0, 0, -5, 0, 20, 10, au); });
    at('neck0'); for (const i of [0, 2, 4]) { m.bone('av' + i, 'neck' + i, 0, 4, 0, -50); m.by['av' + i].an = [sway('sy', .3, 10, i)]; m.box('av' + i, 0, 0, -4, 0, 11, 8, au); }
  } });
if (typeof module !== 'undefined') module.exports = { D };
