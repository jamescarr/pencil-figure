// Refusal at the boundary: a wall in section with one slanted slot. A set of parallel rays arrives;
// all but one stop at the face, and the one in line with the slot passes.
export const seed = 101;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE, add, sub, mul, lerp, unit, perp, polar, circlePoly, clip, clipSeg }) {
  const deg = 20, d = [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)], nrm = perp(d);
  const xl = 500, xr = 548, top = 150, bot = 600;
  const C = [524, 372], half = 5.5;
  const atX = (p, x) => [x, p[1] + (x - p[0]) * Math.tan(deg * Math.PI / 180)];
  const upper = sub(C, mul(nrm, half)), lower = add(C, mul(nrm, half));
  const wallA = [[xl, top], [xr, top], atX(upper, xr), atX(upper, xl)];
  const wallB = [atX(lower, xl), atX(lower, xr), [xr, bot], [xl, bot]];
  const entry = atX(C, xl), exit = atX(C, xr);

  // Wavefront and rays.
  const W0 = [212, 300];
  const ys = [-4, -3, -2, -1, 0, 1, 2].map(k => entry[1] + 44 * k);
  const starts = ys.map(y => { const E = [xl, y], t = (E[0] - W0[0]) * d[0] + (E[1] - W0[1]) * d[1]; return sub(E, mul(d, t)); });
  s.line(starts[0], starts[starts.length - 1], { g: HARD });
  starts.forEach((p, i) => {
    s.line(sub(p, mul(nrm, 5)), add(p, mul(nrm, 5)), { g: { ...FINE, op: 0.5 }, over: 0 });
    if (ys[i] !== entry[1]) s.arrow(p, [xl - 1.5, ys[i]], { g: FINE });
  });

  // Normal through the slot, and the angle on the far side.
  s.centre([xl - 40, exit[1]], [xr + 190, exit[1]], { over: 0 });
  s.arc(exit, 100, 0, deg, { g: { ...FINE, op: 0.75 } });
  s.text('θ', ...polar(exit, 134, 10), { face: 'greek', size: 20, anchor: 'middle' });

  // The wall: section hatching, faces, break lines.
  s.hatch([wallA, wallB], { angle: -45, gap: 6.5 });
  s.tone(wallB.map(p => add(p, [0, 0])), { op: 0.07 });
  for (const [a, b] of [[[xl, top], atX(upper, xl)], [atX(lower, xl), [xl, bot]], [[xr, top], atX(upper, xr)], [atX(lower, xr), [xr, bot]]]) s.line(a, b, { g: SOFT, over: [0, 3] });
  s.line(atX(upper, xl), atX(upper, xr), { g: SOFT, over: [0, 2] });
  s.line(atX(lower, xl), atX(lower, xr), { g: SOFT, over: [0, 2] });
  for (const y of [top, bot]) s.curve([[xl - 8, y + 2], [xl + 10, y - 4], [xl + 24, y + 1], [xr - 8, y + 5], [xr + 8, y - 1]], { g: FINE });

  // The ray that passes, in blue, to P.
  const P = add(exit, mul(d, 212));
  s.path([starts[4], entry, exit, P], { g: ACCENT, c: BLUE });
  s.arrowhead(P, exit, { size: 11 });
  s.dot(add(P, mul(d, 8)), { rad: 2.6 });
  s.text('P', ...add(P, [10, 34]), { face: 'sans', size: 17 });

  // Thickness.
  s.dim([xl, top - 6], [xr, top - 6], { off: -30, label: 't' });

  // Detail E: the slot enlarged.
  const D = [792, 206], R = 92, k = 2.6;
  const ring = circlePoly(D, R);
  const toD = p => add(D, mul(sub(p, C), k));
  s.circle(C, 30, { g: { ...FINE, op: 0.75 } });
  s.text('E', 562, 326, { face: 'sans', size: 17 });
  const u = unit(sub(D, C));
  s.line(add(C, mul(u, 31)), sub(D, mul(u, R + 2)), { g: { ...FINE, op: 0.6 }, over: 0 });
  for (const wall of [wallA, wallB]) s.hatch(clip(wall.map(toD), ring), { angle: -45, gap: 6.5 });
  const big = (a, b, g) => { const c = clipSeg(toD(a), toD(b), ring); if (c) s.line(c[0], c[1], { g, over: [0, 2] }); };
  big([xl, top], [xl, bot], SOFT);
  big([xr, top], [xr, bot], SOFT);
  big(atX(upper, xl), atX(upper, xr), SOFT);
  big(atX(lower, xl), atX(lower, xr), SOFT);
  const cl = clipSeg(toD(sub(C, mul(d, 60))), toD(add(C, mul(d, 60))), ring);
  s.centre(cl[0], cl[1], { over: 0 });
  s.circle(D, R, { g: SOFT });
  s.text('E', D[0] + 74, D[1] + 96, { face: 'sans', size: 17 });
  // Slot width, taken out along the slot to clear the circle.
  const ea = sub(toD(upper), mul(d, 112)), eb = sub(toD(lower), mul(d, 112));
  for (const p of [toD(upper), toD(lower)]) s.line(sub(p, mul(d, R + 4)), sub(p, mul(d, 122)), { g: { ...FINE, op: 0.42, w: 0.85 }, over: 0 });
  s.line(ea, eb, { g: { ...FINE, op: 0.62 }, over: 0 });
  s.arrowhead(ea, eb, { size: 8 });
  s.arrowhead(eb, ea, { size: 8 });
  s.text('a', ...add(lerp(ea, eb, 0.5), [-26, 2]), { size: 20, anchor: 'middle' });

  // Title, formula, note.
  s.text('Fig. I.', 66, 86, { face: 'script', size: 30 });
  s.run([['δθ', 'greek'], [' = a·cos ', 'italic'], ['θ', 'greek'], [' / t', 'italic']], 620, 600, { size: 20 });
  s.text('the rest stop at the face', 620, 638, { face: 'script', size: 18 });
}
