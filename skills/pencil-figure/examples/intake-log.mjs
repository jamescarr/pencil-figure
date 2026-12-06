// Two copies kept the same: two identical drums either side of a mirror axis, joined by a
// parallelogram linkage that traces the same curve on both.
export const seed = 808;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE }) {
  const ax = 480, R = 88, ry = 22, ytop = 214, ybot = 500;
  const trace = phi => 352 + 34 * Math.sin(2.4 * phi + 0.4) + 12 * Math.sin(5.3 * phi + 1.1);
  const rad = d => d * Math.PI / 180;

  // The mirror axis.
  s.centre([ax, 110], [ax, 640], { over: 0 });

  function drum(cx, side) {
    s.centre([cx, ytop - 70], [cx, ybot + 50], { over: 0 });
    s.poly([[cx - 10, ytop - 48], [cx + 10, ytop - 48], [cx + 10, ytop - 18], [cx - 10, ytop - 18]], { g: FINE });
    // Top ellipse, sides, bottom: front half drawn, back half hidden.
    const ell = (y, a0, a1) => Array.from({ length: 49 }, (_, i) => { const a = rad(a0 + ((a1 - a0) * i) / 48); return [cx + R * Math.cos(a), y + ry * Math.sin(a)]; });
    s.path(ell(ytop, 0, 362), { g: SOFT });
    s.line([cx - R, ytop], [cx - R, ybot], { g: SOFT, over: [0, 4] });
    s.line([cx + R, ytop], [cx + R, ybot], { g: SOFT, over: [0, 4] });
    s.path(ell(ybot, 0, 180), { g: SOFT });
    const back = ell(ybot, 180, 360);
    for (let i = 0; i + 4 < back.length; i += 6) s.path(back.slice(i, i + 4), { g: { ...FINE, op: 0.45 } });
    // Ruling round the drum, and the traced line (mirrored on the right drum).
    for (const y of [262, 448]) s.path(ell(y, 8, 172), { g: { ...HARD, op: 0.5 } });
    const pts = [];
    for (let d = -84; d <= 84; d += 3) pts.push([cx + R * Math.sin(rad(d)), trace(rad(side * d)) + ry * Math.cos(rad(d))]);
    s.path(pts, { g: SOFT });
    // Shade on the side away from the axis.
    const sx = cx - side * R;
    s.hatch([[sx, ytop + 4], [sx + side * 26, ytop + 10], [sx + side * 26, ybot + 6], [sx, ybot]], { angle: 80, gap: 4.5, g: { ...FINE, op: 0.45 } });
  }
  drum(ax - 220, 1);
  drum(ax + 220, -1);

  // The linkage: a parallelogram on the axis, an arm to each drum.
  const phi = 58, tipL = [ax - 220 + R * Math.sin(rad(phi)), trace(rad(phi)) + ry * Math.cos(rad(phi))];
  const tipR = [2 * ax - tipL[0], tipL[1]];
  const yu = tipL[1] - 96, yl = tipL[1] - 46, xa = ax - 84, xb = ax + 84;
  const link = { g: ACCENT, c: BLUE };
  s.line([xa, yu], [xb, yu], { ...link, over: [2, 5] });
  s.line([xa, yl], [xb, yl], { ...link, over: [2, 5] });
  s.line([xa, yu], [xa, yl], { ...link, over: 0 });
  s.line([xb, yu], [xb, yl], { ...link, over: 0 });
  s.line([xa, yl], tipL, { ...link, over: 0 });
  s.line([xb, yl], tipR, { ...link, over: 0 });
  for (const p of [[xa, yu], [xb, yu], [xa, yl], [xb, yl], [ax, yu], [ax, yl]]) s.circle(p, 4.5, { ...link, g: { ...FINE, op: 1 } });
  s.dot(tipL, { rad: 2.4 });
  s.dot(tipR, { rad: 2.4 });

  s.text('A', ax - 220 - 6, ytop - 62, { face: 'sans', size: 17, anchor: 'end' });
  s.run([['A′', 'sans']], ax + 220 + 8, ytop - 62, { size: 17 });

  // Title, formula, note.
  s.text('Fig. VIII.', 66, 86, { face: 'script', size: 30 });
  s.text('f(x) = f(−x)', 90, 610, { size: 20 });
  s.text('both write the same line', 90, 648, { face: 'script', size: 18 });
}
