// One input, many identical outputs: one trunk into a manifold, out as seven identical ports, each
// ending in the same socket. One socket repeated at scale, in section.
export const seed = 404;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE, add, sub, mul, unit, circlePoly, clip, clipSeg }) {
  const ty = 370;
  const ys = Array.from({ length: 7 }, (_, i) => 220 + 50 * i);

  // Construction: verticals through the port roots and the flanges.
  s.line([420, ys[0] - 26], [420, ys[6] + 26], { g: HARD });
  s.line([630, ys[0] - 26], [630, ys[6] + 26], { g: HARD });

  // Trunk, with a break at the far end.
  s.centre([66, ty], [292, ty], { over: 0 });
  s.line([92, ty - 18], [292, ty - 18], { g: SOFT, overA: 0 });
  s.line([92, ty + 18], [292, ty + 18], { g: SOFT, overA: 0 });
  s.dashed([104, ty - 12], [288, ty - 12]);
  s.dashed([104, ty + 12], [288, ty + 12]);
  s.curve([[92, ty - 18], [84, ty - 9], [92, ty], [100, ty + 9], [92, ty + 18]], { g: FINE });
  s.poly([[292, ty - 30], [300, ty - 30], [300, ty + 30], [292, ty + 30]], { g: SOFT });

  // Manifold.
  const M = [[300, ty - 40], [420, 190], [420, 550], [300, ty + 40]];
  s.tone(M, { op: 0.09 });
  s.hatch(M, { angle: 60, gap: 7, g: { ...FINE, op: 0.36 } });
  s.poly(M, { g: SOFT });

  // Seven ports, one socket profile.
  const upperWall = (x0, y) => [[x0 - 30, y - 7], [x0, y - 7], [x0, y - 15], [x0 + 8, y - 15], [x0 + 8, y - 11], [x0 + 48, y - 11], [x0 + 48, y - 7], [x0 + 18, y - 7], [x0 + 18, y - 4], [x0 - 30, y - 4]];
  const mirror = (poly, y) => poly.map(([x, py]) => [x, 2 * y - py]);
  for (const y of ys) {
    s.centre([420, y], [690, y], { over: 6 });
    s.line([420, y - 7], [630, y - 7], { g: SOFT, over: [0, 2] });
    s.line([420, y + 7], [630, y + 7], { g: SOFT, over: [0, 2] });
    s.poly([[630, y - 15], [638, y - 15], [638, y + 15], [630, y + 15]], { g: SOFT });
    s.line([638, y - 11], [678, y - 11], { g: SOFT, over: [0, 2] });
    s.line([638, y + 11], [678, y + 11], { g: SOFT, over: [0, 2] });
    s.line([678, y - 11], [678, y + 11], { g: SOFT, over: [0, 2] });
    s.dashed([648, y - 7], [678, y - 7], { dash: 6, gap: 4 });
    s.dashed([648, y + 7], [678, y + 7], { dash: 6, gap: 4 });
  }

  // Port pitch.
  s.dim([682, ys[5]], [682, ys[6]], { off: -34, label: 'p' });

  // Detail E: the top socket, in section.
  const y0 = ys[0], Cs = [652, y0], D = [834, 150], R = 88, k = 2.7;
  const ring = circlePoly(D, R);
  const toD = p => add(D, mul(sub(p, Cs), k));
  s.circle(Cs, 31, { g: { ...FINE, op: 0.75 } });
  const u = unit(sub(D, Cs));
  s.line(add(Cs, mul(u, 32)), sub(D, mul(u, R + 2)), { g: { ...FINE, op: 0.6 }, over: 0 });
  const walls = [upperWall(630, y0), mirror(upperWall(630, y0), y0)];
  for (const w of walls) s.hatch(clip(w.map(toD), ring), { angle: 45, gap: 5.5 });
  for (const w of walls) {
    w.forEach((p, i) => {
      const c = clipSeg(toD(p), toD(w[(i + 1) % w.length]), ring);
      if (c && !(i === w.length - 1)) s.line(c[0], c[1], { g: ACCENT, c: BLUE, over: [0, 2] });
    });
  }
  const cl = clipSeg(toD([600, y0]), toD([700, y0]), ring);
  s.centre(cl[0], cl[1], { over: 0 });
  s.circle(D, R, { g: SOFT });
  s.text('E', 596, y0 - 28, { face: 'sans', size: 17 });

  s.text('A', 104, ty - 36, { face: 'sans', size: 17 });
  s.text('E', D[0] + 66, D[1] + 92, { face: 'sans', size: 17 });

  // Title, formula, note.
  s.text('Fig. IV.', 66, 86, { face: 'script', size: 30 });
  s.text('Q = 7 q', 612, 622, { size: 20 });
  s.text('every port the same', 612, 660, { face: 'script', size: 18 });
}
