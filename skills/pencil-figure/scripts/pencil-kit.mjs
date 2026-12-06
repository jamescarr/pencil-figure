// The pencil for notebook figures.
//
// `sheet(seed, { width, height })` returns a drawing surface on a sheet of cream squared paper,
// 960 by 720 unless sized. Every
// mark is a filled ribbon whose centre line wanders and whose width follows a pressure noise,
// tapering at both ends; all marks sit in one group under a hand-shake displacement and a
// paper-tooth mask, multiplied onto the paper. Lettering is traced from the Hershey
// single-stroke fonts by the same pencil. A seeded PRNG makes every export identical.
import fs from 'node:fs';

// Sans, Script and Greek single-stroke Hershey faces; see assets/HERSHEY.txt.
const HERSHEY = JSON.parse(fs.readFileSync(new URL('../assets/hershey.json', import.meta.url), 'utf8'));

export const GRAPHITE = '#34343a';
export const BLUE = '#2256b3';

// Pencil grades. w: width in sheet units, op: opacity, wander: centre-line drift,
// passes: soft strokes go over twice, over: overshoot past each end [min, max].
export const HARD = { w: 0.85, op: 0.44, wander: 0.35, passes: 1, over: [16, 44], taper: 10 };
export const FINE = { w: 1.1, op: 0.7, wander: 0.45, passes: 1, over: [1, 5], taper: 7 };
export const SOFT = { w: 2.1, op: 0.9, wander: 0.7, passes: 2, over: [3, 9], taper: 7 };
// The one blue-pencil mark on each page.
export const ACCENT = { w: 2.5, op: 1, wander: 0.7, passes: 2, over: [3, 9], taper: 7 };
const LETTER = { w: 1.3, op: 0.88, wander: 0.08, passes: 1, over: [0, 0], taper: 1.4, step: 0.7 };

// ---- numbers ---------------------------------------------------------------------------------

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function noise1(r) {
  const g = Array.from({ length: 256 }, () => r() * 2 - 1);
  return x => {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const a = g[i & 255], b = g[(i + 1) & 255];
    return a + (b - a) * u;
  };
}

export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, k) => [a[0] * k, a[1] * k];
export const len = a => Math.hypot(a[0], a[1]);
export const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const perp = a => [-a[1], a[0]];
export const polar = (c, r, deg) => [c[0] + r * Math.cos(deg * Math.PI / 180), c[1] + r * Math.sin(deg * Math.PI / 180)];
const f1 = v => (Math.round(v * 10) / 10).toString();
const smooth = t => t * t * (3 - 2 * t);

function polyLength(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += len(sub(pts[i], pts[i - 1]));
  return L;
}

// Points every `step` units along a polyline, ends included.
function resample(pts, step) {
  const L = polyLength(pts);
  const n = Math.max(2, Math.ceil(L / step) + 1);
  const out = [];
  let seg = 1, acc = 0, segLen = len(sub(pts[1], pts[0]));
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1);
    while (seg < pts.length - 1 && s > acc + segLen) { acc += segLen; seg++; segLen = len(sub(pts[seg], pts[seg - 1])); }
    out.push(lerp(pts[seg - 1], pts[seg], segLen ? Math.min(1, (s - acc) / segLen) : 0));
  }
  return { pts: out, L };
}

// Catmull-Rom through the points.
export function spline(pts, per = 14) {
  if (pts.length < 3) return pts;
  const out = [];
  const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(d => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * t3)));
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// Split a polyline where it turns sharper than `deg`, so a ribbon never folds over itself.
function splitCorners(pts, deg = 65) {
  const parts = [[pts[0]]];
  for (let i = 1; i < pts.length; i++) {
    parts[parts.length - 1].push(pts[i]);
    if (i < pts.length - 1) {
      const a = unit(sub(pts[i], pts[i - 1])), b = unit(sub(pts[i + 1], pts[i]));
      const turn = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180 / Math.PI;
      if (turn > deg) parts.push([pts[i]]);
    }
  }
  return parts.filter(p => p.length > 1 && polyLength(p) > 0.3);
}

const cross2 = (u, v) => u[0] * v[1] - u[1] * v[0];
const area = poly => poly.reduce((s, p, i) => s + cross2(p, poly[(i + 1) % poly.length]), 0) / 2;

// Regular polygon standing in for a circle, for clipping.
export const circlePoly = (c, r, n = 96) => Array.from({ length: n }, (_, i) => polar(c, r, (360 * i) / n));

// `subject` clipped to the convex polygon `clipper` (Sutherland-Hodgman).
export function clip(subject, clipper) {
  const sgn = Math.sign(area(clipper));
  const inside = (p, a, b) => sgn * cross2(sub(b, a), sub(p, a)) >= 0;
  let out = subject;
  for (let i = 0; i < clipper.length && out.length; i++) {
    const a = clipper[i], b = clipper[(i + 1) % clipper.length];
    const inp = out;
    out = [];
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j], q = inp[(j + 1) % inp.length];
      const pin = inside(p, a, b), qin = inside(q, a, b);
      if (pin) out.push(p);
      if (pin !== qin) {
        const e = sub(b, a), d = sub(q, p);
        out.push(add(p, mul(d, cross2(e, sub(a, p)) / cross2(e, d))));
      }
    }
  }
  return out;
}

// The part of segment a-b inside the convex polygon, or null (Cyrus-Beck).
export function clipSeg(a, b, convex) {
  const sgn = Math.sign(area(convex)), d = sub(b, a);
  let t0 = 0, t1 = 1;
  for (let i = 0; i < convex.length; i++) {
    const p = convex[i], e = sub(convex[(i + 1) % convex.length], p);
    const num = sgn * cross2(e, sub(a, p)), den = sgn * cross2(e, d);
    if (den === 0) { if (num < 0) return null; continue; }
    const t = -num / den;
    if (den > 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
    if (t0 > t1) return null;
  }
  return [lerp(a, b, t0), lerp(a, b, t1)];
}

function segHitsBox(a, b, [x0, y0, x1, y1]) {
  const inside = p => p[0] >= x0 && p[0] <= x1 && p[1] >= y0 && p[1] <= y1;
  if (inside(a) || inside(b)) return true;
  const cross = (p, q, r, s) => {
    const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
    if (!d) return false;
    const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d;
    const u = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d;
    return t >= 0 && t <= 1 && u >= 0 && u <= 1;
  };
  const c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  return c.some((p, i) => cross(a, b, p, c[(i + 1) % 4]));
}

// ---- lettering -------------------------------------------------------------------------------

// Faces: cursive for the figure number and the note, slanted single-stroke draughtsman's
// lettering for quantities, upright for points. Greek letters come from the Greek face.
const FACES = { script: ['scripts', 0], italic: ['futural', 0.21], sans: ['futural', 0], greek: ['greek', 0] };
const GREEK = 'ΑAΒBΓGΔDΕEΖZΗHΘQΙIΚKΛLΜMΝNΞXΟOΠPΡRΣSΤTΥUΦFΧCΨYΩWαaβbγgδdεeζzηhθqιiκkλlμmνnξxοoπpρrσsτtυuφfχcψyωw';
const GREEK_KEY = Object.fromEntries(Array.from({ length: GREEK.length / 2 }, (_, i) => [GREEK[2 * i], GREEK[2 * i + 1]]));
// Glyphs the ASCII fonts lack, in Hershey units (cap top y=1, baseline y=22).
const EXTRA = {
  '·': { strokes: [[[5, 13.4], [6.4, 12], [5, 10.6], [3.6, 12], [5, 13.4]]], adv: 10 },
  '−': { strokes: [[[4, 12], [22, 12]]], adv: 26 },
  '×': { strokes: [[[5, 7], [17, 19]], [[17, 7], [5, 19]]], adv: 22 },
  '°': { strokes: [[[6, 1], [8, 2], [9, 4], [8, 6], [6, 7], [4, 6], [3, 4], [4, 2], [6, 1]]], adv: 12 },
  '′': { strokes: [[[6, 1], [4, 8]]], adv: 8 },
  '√': { strokes: [[[2, 13], [5, 11], [10, 22], [17, -1], [21, -1]]], adv: 20 },
  '≤': { strokes: [[[20, 3], [4, 11], [20, 19]], [[4, 23], [20, 23]]], adv: 24 },
};

function parseGlyph(d) {
  return d.split('M').filter(Boolean).map(sp => sp.replace('L', ' ').trim().split(/\s+/).map(p => p.split(',').map(Number)));
}

const glyphCache = new Map();
function glyph(face, ch) {
  const key = face + ch;
  if (glyphCache.has(key)) return glyphCache.get(key);
  const [font0, slant] = FACES[face];
  let g;
  if (ch === ' ') g = { strokes: [], adv: 12 };
  else if (EXTRA[ch]) g = EXTRA[ch];
  else {
    let font = font0, c = ch;
    if (GREEK_KEY[ch]) { font = 'greek'; c = GREEK_KEY[ch]; }
    const data = HERSHEY[font].chars[c.charCodeAt(0) - 33];
    if (!data) throw new Error(`no glyph for ${JSON.stringify(ch)} in ${face}`);
    g = { strokes: parseGlyph(data.d), adv: 2 * Number(data.o) };
  }
  g = { ...g, slant };
  glyphCache.set(key, g);
  return g;
}

// ---- isometric cell piles --------------------------------------------------------------------

// `iso(origin, cell)` maps cell coordinates (i, j, k) to the sheet: i runs down to the right,
// j down to the left, k up. The viewer looks along -(1, 1, 1).
export function iso(origin, cell) {
  const cx = Math.cos(Math.PI / 6) * cell, sy = Math.sin(Math.PI / 6) * cell;
  const P = (i, j, k = 0) => [origin[0] + (i - j) * cx, origin[1] + (i + j) * sy - k * cell];
  P.cell = cell;
  return P;
}

// Visible geometry of a pile of unit cells [[i, j, k], …] under projection P.
// Returns screen segments split into `outline` (silhouette and creases) and `cells` (lines
// between coplanar faces), and the visible faces by orientation: `top`, `i` (+i side), `j` (+j side).
export function pile(P, cells) {
  const has = new Set(cells.map(c => c.join(',')));
  const occ = (i, j, k) => has.has(`${i},${j},${k}`);
  const hidden = q => {
    for (let t = 0.02; t < 64; t += 0.05) {
      const x = q[0] + t, y = q[1] + t, z = q[2] + t;
      if (occ(Math.floor(x), Math.floor(y), Math.floor(z))) return true;
    }
    return false;
  };
  const faces = { top: [], i: [], j: [] };
  const edges = new Map();
  const addEdge = (a, b, o) => {
    const k = [a.join(), b.join()].sort().join('|');
    if (!edges.has(k)) edges.set(k, { a, b, o: [] });
    edges.get(k).o.push(o);
  };
  for (const [i, j, k] of cells) {
    const quads = [];
    if (!occ(i, j, k + 1)) quads.push(['top', [[i, j, k + 1], [i + 1, j, k + 1], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]]]);
    if (!occ(i + 1, j, k)) quads.push(['i', [[i + 1, j, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i + 1, j, k + 1]]]);
    if (!occ(i, j + 1, k)) quads.push(['j', [[i, j + 1, k], [i + 1, j + 1, k], [i + 1, j + 1, k + 1], [i, j + 1, k + 1]]]);
    for (const [o, q] of quads) {
      const mid = q.reduce((m, p) => m.map((v, d) => v + p[d] / 4), [0, 0, 0]);
      if (hidden(mid)) continue;
      faces[o].push(q.map(p => P(...p)));
      q.forEach((p, n) => addEdge(p, q[(n + 1) % 4], o));
    }
  }
  const outline = [], lines = [];
  for (const { a, b, o } of edges.values()) {
    const m = a.map((v, d) => (v + b[d]) / 2);
    if (hidden(m)) continue;
    (o.length === 2 && o[0] === o[1] ? lines : outline).push([P(...a), P(...b)]);
  }
  return { outline, cells: lines, faces };
}

// ---- the sheet -------------------------------------------------------------------------------

// Sides are whole sheet units from 480 to 1440. Lettering may not be smaller than `minText`,
// the sheet width over 60: 16 units on the default sheet, about 12px when the image is shown
// 750px wide.
export function sheet(seed, { width = 960, height = 720 } = {}) {
  const side = v => Number.isInteger(v) && v >= 480 && v <= 1440;
  if (!side(width) || !side(height)) throw new Error(`sheet sides must be whole numbers from 480 to 1440, got ${width} by ${height}`);
  const W = width, H = height;
  const minText = Math.ceil(W / 60);
  const r = rng(seed);
  const nz = noise1(rng(seed * 7 + 3));
  const rand = (a, b) => a + (b - a) * r();
  const marks = [];
  const trace = [];
  const labels = [];

  // One ribbon along a polyline.
  function ribbon(pts, g, c, { taperStart = true, taperEnd = true, op = 1 } = {}) {
    const { pts: s, L } = resample(pts, g.step ?? 2);
    if (L < 0.4) return;
    const o1 = rand(0, 900), o2 = rand(0, 900);
    const bow = (r() - 0.5) * 2 * Math.min(2.6, L * 0.007);
    const tl = Math.min(g.taper ?? 7, L * 0.32);
    const left = [], right = [];
    for (let i = 0; i < s.length; i++) {
      const d = (L * i) / (s.length - 1);
      const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)];
      const n = perp(unit(sub(b, a)));
      const off = g.wander * (0.8 * nz(d / 38 + o1) + 0.35 * nz(d / 8 + o1 * 1.7)) + bow * Math.sin(Math.PI * d / L);
      let w = g.w * (0.8 + 0.32 * nz(d / 24 + o2));
      if (taperStart && d < tl) w *= 0.28 + 0.72 * smooth(d / tl);
      if (taperEnd && L - d < tl) w *= 0.28 + 0.72 * smooth((L - d) / tl);
      const p = add(s[i], mul(n, off));
      left.push(add(p, mul(n, w / 2)));
      right.push(sub(p, mul(n, w / 2)));
    }
    const ring = left.concat(right.reverse());
    const opacity = Math.min(1, g.op * op * (0.88 + 0.24 * r()));
    marks.push(`<path d="M${ring.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}Z" fill="${c}" fill-opacity="${opacity.toFixed(2)}"/>`);
  }

  // A pencil stroke: corners split, soft grades gone over twice.
  function stroke(pts, { g = SOFT, c = GRAPHITE, op = 1, label = true } = {}) {
    if (label) trace.push(pts);
    for (const part of splitCorners(pts)) {
      const first = part[0] === pts[0], last = part[part.length - 1] === pts[pts.length - 1];
      ribbon(part, g, c, { taperStart: first, taperEnd: last, op });
      for (let k = 1; k < g.passes; k++) {
        const j = () => [rand(-1.2, 1.2), rand(-1.2, 1.2)];
        const again = part.map((p, i) => add(p, i === 0 || i === part.length - 1 ? add(j(), mul(unit(sub(part[i === 0 ? 1 : i - 1], p)), rand(-3, 2))) : mul(j(), 0.6)));
        ribbon(again, { ...g, w: g.w * 0.8 }, c, { taperStart: first, taperEnd: last, op: op * 0.55 });
      }
    }
  }

  const overshoot = (g, over) => {
    const o = over ?? g.over;
    return Array.isArray(o) ? rand(o[0], o[1]) : o;
  };

  const s = {
    W,
    H,
    minText,
    rand,

    // Straight stroke a→b, running past both ends by the grade's overshoot.
    line(a, b, { g = SOFT, c = GRAPHITE, over, overA, overB, op } = {}) {
      const u = unit(sub(b, a));
      const ea = overA ?? overshoot(g, over), eb = overB ?? overshoot(g, over);
      stroke([sub(a, mul(u, ea)), add(b, mul(u, eb))], { g, c, op });
    },

    // Each edge drawn on its own, so corners cross.
    poly(pts, { closed = true, ...o } = {}) {
      const n = closed ? pts.length : pts.length - 1;
      for (let i = 0; i < n; i++) s.line(pts[i], pts[(i + 1) % pts.length], o);
    },

    dashed(a, b, { g = FINE, c = GRAPHITE, dash = 9, gap = 6, op } = {}) {
      const L = len(sub(b, a)), u = unit(sub(b, a));
      for (let t = 0; t < L; t += dash + gap) {
        const d = Math.min(L - t, dash * rand(0.8, 1.2));
        stroke([add(a, mul(u, t)), add(a, mul(u, t + d))], { g: { ...g, taper: 2 }, c, op });
      }
    },

    // Dash-dot centre line.
    centre(a, b, { g = { ...FINE, op: 0.5 }, c = GRAPHITE, over = 14 } = {}) {
      const u = unit(sub(b, a));
      a = sub(a, mul(u, over)); b = add(b, mul(u, over));
      const L = len(sub(b, a));
      for (let t = 0; t < L;) {
        const d = Math.min(L - t, rand(17, 21));
        stroke([add(a, mul(u, t)), add(a, mul(u, t + d))], { g: { ...g, taper: 3 }, c });
        t += d + 4.5;
        if (t < L - 2) stroke([add(a, mul(u, t)), add(a, mul(u, t + 1.6))], { g: { ...g, taper: 0.6 }, c });
        t += 6;
      }
    },

    // Arc of radius r about c from a0 to a1 degrees (clockwise on the sheet).
    arc(c0, rad, a0, a1, { g = SOFT, c = GRAPHITE, op, wobble = 0.01 } = {}) {
      const n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * Math.PI / 180 * rad / 3));
      const k = rand(0, 99);
      const pts = Array.from({ length: n + 1 }, (_, i) => {
        const a = a0 + ((a1 - a0) * i) / n;
        return polar(c0, rad * (1 + wobble * nz(a / 40 + k)), a);
      });
      stroke(pts, { g, c, op });
    },

    // Full circle, starting anywhere and running on past the start.
    circle(c0, rad, { g = SOFT, c = GRAPHITE, op, overrun } = {}) {
      const a0 = rand(0, 360);
      s.arc(c0, rad, a0, a0 + 360 + (overrun ?? rand(8, 24)), { g, c, op });
    },

    curve(pts, { g = SOFT, c = GRAPHITE, op } = {}) {
      stroke(spline(pts), { g, c, op });
    },

    // Freehand polyline, no smoothing.
    path(pts, { g = SOFT, c = GRAPHITE, op } = {}) {
      stroke(pts, { g, c, op });
    },

    // Parallel strokes clipped to one or more polygons (treated as one region), ragged ends.
    hatch(polys, { angle = 45, gap = 5, g = { ...FINE, op: 0.5 }, c = GRAPHITE, ragged = 0.9, phase = 0 } = {}) {
      if (typeof polys[0][0] === 'number') polys = [polys];
      const d = [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)];
      const n = perp(d);
      const dot = (p, v) => p[0] * v[0] + p[1] * v[1];
      const all = polys.flat();
      const t0 = Math.min(...all.map(p => dot(p, n))), t1 = Math.max(...all.map(p => dot(p, n)));
      for (let t = Math.ceil((t0 - phase) / gap) * gap + phase; t < t1; t += gap) {
        const tt = t + rand(-0.18, 0.18) * gap;
        const xs = [];
        for (const poly of polys) {
          for (let i = 0; i < poly.length; i++) {
            const a = poly[i], b = poly[(i + 1) % poly.length];
            const da = dot(a, n) - tt, db = dot(b, n) - tt;
            if ((da < 0) !== (db < 0)) {
              const p = lerp(a, b, da / (da - db));
              xs.push(dot(p, d));
            }
          }
        }
        xs.sort((x, y) => x - y);
        const segs = [];
        for (let i = 0; i + 1 < xs.length; i += 2) {
          const last = segs[segs.length - 1];
          if (last && xs[i] - last[1] < 0.6) last[1] = xs[i + 1];
          else segs.push([xs[i], xs[i + 1]]);
        }
        for (let [a, b] of segs) {
          a += rand(-0.35, 1) * ragged * gap;
          b -= rand(-0.35, 1) * ragged * gap;
          if (b - a < 2.5) continue;
          const tilt = rand(-0.5, 0.5);
          const p = add(mul(n, tt), mul(d, a)), q = add(mul(n, tt + tilt), mul(d, b));
          stroke([p, q], { g: { ...g, taper: 3, passes: 1 }, c, label: false });
          trace.push([p, q]);
        }
      }
    },

    // Smudged graphite under a face.
    tone(poly, { op = 0.13, blur = 4, c = GRAPHITE } = {}) {
      marks.push(`<path d="M${poly.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}Z" fill="${c}" fill-opacity="${op}" filter="url(#smudge${blur > 6 ? 'w' : ''})"/>`);
    },

    // Small solid point.
    dot(p, { rad = 2.2, c = GRAPHITE, op = 0.85 } = {}) {
      const pts = Array.from({ length: 9 }, (_, i) => polar(p, rad * rand(0.75, 1.15), i * 40 + rand(-8, 8)));
      marks.push(`<path d="M${pts.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z" fill="${c}" fill-opacity="${op}"/>`);
      trace.push([sub(p, [rad, 0]), add(p, [rad, 0])]);
    },

    // Small cross marking a compass centre.
    cross(p, { size = 6, g = { ...FINE, op: 0.6 }, c = GRAPHITE } = {}) {
      s.line([p[0] - size, p[1]], [p[0] + size, p[1]], { g, c, over: 0 });
      s.line([p[0], p[1] - size], [p[0], p[1] + size], { g, c, over: 0 });
    },

    // Two short strokes back from the tip. `from` is any point behind the tip on the shaft.
    arrowhead(tip, from, { size = 10, spread = 17, g = { ...FINE, op: 0.8 }, c = GRAPHITE } = {}) {
      const u = unit(sub(from, tip));
      const ang = Math.atan2(u[1], u[0]) * 180 / Math.PI;
      for (const sgn of [-1, 1]) {
        const end = polar(tip, size * rand(0.9, 1.1), ang + sgn * spread * rand(0.85, 1.15));
        stroke([end, tip], { g: { ...g, taper: 3 }, c });
      }
    },

    arrow(a, b, { g = FINE, c = GRAPHITE, size, op } = {}) {
      s.line(a, b, { g, c, overA: overshoot(g), overB: 0, op });
      s.arrowhead(b, a, { size, c, g: { ...g, op: Math.min(1, g.op * 1.15) } });
    },

    // Dimension: witness lines out from a and b, a line between them with arrowheads, a label.
    dim(a, b, { off = 26, label, face = 'italic', size = Math.round(minText * 1.25), c = GRAPHITE, labelOff, labelAt = 0.5 } = {}) {
      const u = unit(sub(b, a)), n = mul(perp(u), Math.sign(off) || 1), o = Math.abs(off);
      const wit = { ...FINE, op: 0.42, w: 0.85 };
      for (const p of [a, b]) s.line(add(p, mul(n, 4)), add(p, mul(n, o + 7)), { g: wit, c, over: 0 });
      const pa = add(a, mul(n, o)), pb = add(b, mul(n, o));
      s.line(pa, pb, { g: { ...FINE, op: 0.62 }, c, over: 0 });
      s.arrowhead(pa, pb, { size: 9, c });
      s.arrowhead(pb, pa, { size: 9, c });
      if (label) {
        const m = add(lerp(pa, pb, labelAt), mul(n, labelOff ?? size * 0.75 + 4));
        s.text(label, m[0], m[1] + size / 2, { face, size, anchor: 'middle', c });
      }
    },

    // Lettering. `parts` is [[text, face], …]; y is the baseline; size is the cap height.
    run(parts, x, y, { size = Math.ceil(minText * 1.125), anchor = 'start', angle = 0, c = GRAPHITE, slant = 0, check = true } = {}) {
      if (size < minText) throw new Error(`text "${parts.map(p => p[0]).join('')}" at ${size} is below this sheet's floor of ${minText}`);
      const k = size / 21;
      const glyphs = [];
      let adv = 0;
      for (const [str, face] of parts) {
        for (const ch of str) {
          const gl = glyph(face, ch);
          glyphs.push({ gl, x: adv });
          adv += gl.adv * k;
        }
      }
      const x0 = anchor === 'middle' ? -adv / 2 : anchor === 'end' ? -adv : 0;
      const ca = Math.cos(angle * Math.PI / 180), sa = Math.sin(angle * Math.PI / 180);
      const place = p => [x + p[0] * ca - p[1] * sa, y + p[0] * sa + p[1] * ca];
      const box = [Infinity, Infinity, -Infinity, -Infinity];
      for (const { gl, x: gx } of glyphs) {
        const dy = rand(-0.45, 0.45), rot = rand(-1.6, 1.6) * Math.PI / 180, sc = rand(0.97, 1.03);
        const cx = gx + (gl.adv * k) / 2, cy = -size / 2;
        for (const st of gl.strokes) {
          const pts = st.map(([hx, hy]) => {
            let px = x0 + gx + hx * k * sc + (22 - hy) * k * (slant + gl.slant), py = (hy - 22) * k * sc + dy;
            const rx = px - x0 - cx, ry = py - cy;
            px = x0 + cx + rx * Math.cos(rot) - ry * Math.sin(rot);
            py = cy + rx * Math.sin(rot) + ry * Math.cos(rot);
            const q = place([px, py]);
            box[0] = Math.min(box[0], q[0]); box[1] = Math.min(box[1], q[1]);
            box[2] = Math.max(box[2], q[0]); box[3] = Math.max(box[3], q[1]);
            return q;
          });
          stroke(pts, { g: LETTER, c, label: false });
        }
      }
      if (check) labels.push({ text: parts.map(p => p[0]).join(''), box });
      return box;
    },

    text(str, x, y, { face = 'italic', ...o } = {}) {
      return s.run([[str, face]], x, y, o);
    },

    // Labels that touch a stroke or another label, as messages.
    collisions() {
      const out = [];
      const pad = b => [b[0] - 2.5, b[1] - 2.5, b[2] + 2.5, b[3] + 2.5];
      labels.forEach((l, i) => {
        const b = pad(l.box);
        if (b[0] < 12 || b[1] < 12 || b[2] > W - 12 || b[3] > H - 12) out.push(`"${l.text}" runs off the sheet`);
        for (const t of trace) {
          for (let k = 1; k < t.length; k++) if (segHitsBox(t[k - 1], t[k], b)) { out.push(`"${l.text}" touches a line near ${f1(t[k][0])},${f1(t[k][1])}`); break; }
        }
        labels.slice(i + 1).forEach(m => {
          const c = m.box;
          if (b[0] < c[2] && b[2] > c[0] && b[1] < c[3] && b[3] > c[1]) out.push(`"${l.text}" touches "${m.text}"`);
        });
      });
      return [...new Set(out)];
    },

    svg() {
      const pr = rng(seed * 13 + 5);
      const pi = (a, b) => Math.floor(a + (b - a) * pr());
      const area = (W * H) / (960 * 720);
      const foxing = Array.from({ length: Math.max(2, Math.round(6 * area)) }, () => {
        const edge = pr() < 0.7;
        const x = edge ? (pr() < 0.5 ? pi(20, 160) : pi(W - 160, W - 20)) : pi(40, W - 40);
        const y = edge ? pi(20, H - 20) : (pr() < 0.5 ? pi(20, 120) : pi(H - 120, H - 20));
        return `<circle cx="${x}" cy="${y}" r="${pi(2, 9)}" fill="url(#fox)" opacity="${(0.35 + pr() * 0.45).toFixed(2)}"/>`;
      }).join('');
      const specks = Array.from({ length: Math.round(14 * area) }, () => `<circle cx="${pi(10, W - 10)}" cy="${pi(10, H - 10)}" r="${(0.4 + pr() * 0.7).toFixed(1)}" fill="#6b5a44" opacity="${(0.18 + pr() * 0.3).toFixed(2)}"/>`).join('');
      const fibres = Array.from({ length: Math.round(40 * area) }, () => {
        const p = [pi(0, W), pi(0, H)], a = pr() * 360, l = 4 + pr() * 10;
        const q = polar(p, l, a), m = polar(lerp(p, q, 0.5), 1.5 * (pr() - 0.5), a + 90);
        return `<path d="M${f1(p[0])} ${f1(p[1])}Q${f1(m[0])} ${f1(m[1])} ${f1(q[0])} ${f1(q[1])}" stroke="#7a6a52" stroke-width=".35" opacity="${(0.12 + pr() * 0.16).toFixed(2)}" fill="none"/>`;
      }).join('');
      const sd = n => (seed * 31 + n) % 997;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>
<pattern id="quad" width="24" height="24" patternUnits="userSpaceOnUse" x="12" y="6"><path d="M0 0.3H24M0.3 0V24" stroke="#7f9bb8" stroke-width=".7" fill="none"/></pattern>
<radialGradient id="vig" cx="50%" cy="48%" r="72%"><stop offset=".55" stop-color="#7a5a30" stop-opacity="0"/><stop offset=".85" stop-color="#7a5a30" stop-opacity=".13"/><stop offset="1" stop-color="#6a4a22" stop-opacity=".32"/></radialGradient>
<linearGradient id="tone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".35"/><stop offset=".6" stop-color="#fffaf0" stop-opacity="0"/><stop offset="1" stop-color="#8a6a3a" stop-opacity=".1"/></linearGradient>
<radialGradient id="fox"><stop offset="0" stop-color="#9a6a3a" stop-opacity=".55"/><stop offset=".6" stop-color="#a87a48" stop-opacity=".28"/><stop offset="1" stop-color="#b08050" stop-opacity="0"/></radialGradient>
<filter id="mottle" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".006 .009" numOctaves="4" seed="${sd(1)}"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .33  0 0 0 0 .2  1.1 0 0 0 -.42"/></filter>
<filter id="grain" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${sd(2)}"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .3  0 0 0 0 .24  1.6 0 0 0 -.78"/></filter>
<filter id="print" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="2" seed="${sd(3)}" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -1.8 0 0 0 1.55" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
<filter id="pencil" x="0" y="0" width="${W}" height="${H}" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".013" numOctaves="2" seed="${sd(4)}" result="w"/><feDisplacementMap in="SourceGraphic" in2="w" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="${sd(5)}" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.3 0 0 0 1.9" result="m"/><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="2" seed="${sd(8)}" result="v"/><feColorMatrix in="v" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.2 0 0 0 -.6" result="p"/><feComposite in="m" in2="p" operator="arithmetic" k1=".55" k2=".62" result="mp"/><feComposite in="d" in2="mp" operator="in"/></filter>
<filter id="smudge" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${sd(6)}" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.3" result="m"/><feComposite in="b" in2="m" operator="in"/></filter>
<filter id="smudgew" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".025" numOctaves="2" seed="${sd(7)}" result="t"/><feColorMatrix in="t" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.6 0 0 0 -.3" result="m"/><feComposite in="b" in2="m" operator="in"/></filter>
</defs>
<rect width="${W}" height="${H}" fill="#f2e9d3"/>
<rect width="${W}" height="${H}" filter="url(#mottle)" opacity=".4"/>
<rect width="${W}" height="${H}" fill="url(#quad)" filter="url(#print)" opacity=".34"/>
<rect width="${W}" height="${H}" filter="url(#grain)" opacity=".35"/>
<g>${fibres}</g>
<rect width="${W}" height="${H}" fill="url(#tone)"/>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
<g>${foxing}${specks}</g>
<g filter="url(#pencil)" style="mix-blend-mode:multiply">
${marks.join('\n')}
</g>
</svg>
`;
    },
  };
  return s;
}
