// Set aside, not lost: a main line with a siding that leaves it, passes a rack of cells with one
// held apart, and rejoins it; a pendulum swinging beside it.
export const seed = 505;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE, add, polar, spline }) {
  const yl = 540, ys = 432;
  const head = { size: 15, g: { ...FINE, op: 0.95, w: 1.6 } };

  // Construction: the siding's line carried past its ends, verticals at the switches.
  s.line([300, ys], [700, ys], { g: HARD });
  for (const x of [160, 840]) s.line([x, yl], [x, ys - 30], { g: HARD, overA: 0, overB: 8 });

  // Main line, running right.
  s.line([64, yl], [900, yl], { g: SOFT, over: 0 });
  for (const x of [110, 500, 884]) s.arrowhead([x, yl], [x - 10, yl], head);

  // The siding: off at A, alongside, back on at B.
  const sid = spline([[160, yl], [205, yl - 5], [262, 500], [318, 448], [372, ys], [500, ys], [628, ys], [682, 448], [738, 500], [795, yl - 5], [840, yl]], 16);
  s.path(sid, { g: SOFT });
  for (const t of [0.13, 0.87]) {
    const i = Math.round(t * (sid.length - 1));
    s.arrowhead(sid[i], sid[i - 3], head);
  }
  s.text('A', 160, yl + 38, { face: 'sans', size: 17, anchor: 'middle' });
  s.text('B', 840, yl + 38, { face: 'sans', size: 17, anchor: 'middle' });

  // The rack standing on the siding, one slot empty.
  const cw = 38, x0 = 374, top = ys - 64, bot = ys - 14;
  s.poly([[x0 - 6, top], [x0 + 5 * 44 + cw + 6, top], [x0 + 5 * 44 + cw + 6, bot], [x0 - 6, bot]], { g: SOFT });
  for (const x of [x0 + 8, x0 + 5 * 44 + cw - 8]) {
    s.line([x, bot], [x, ys], { g: SOFT, over: [0, 2] });
    s.line([x - 6, ys - 1], [x + 6, ys - 1], { g: FINE, over: 0 });
  }
  for (let i = 0; i < 6; i++) {
    const x = x0 + i * 44, cell = [[x, top + 6], [x + cw, top + 6], [x + cw, bot - 6], [x, bot - 6]];
    if (i === 3) { cell.forEach((p, k) => s.dashed(p, cell[(k + 1) % 4], { dash: 5, gap: 4 })); continue; }
    s.hatch(cell, { angle: 50, gap: 5, g: { ...FINE, op: 0.42 } });
    s.poly(cell, { g: FINE });
  }
  // The held cell, lifted out and set apart.
  const hx = x0 + 3 * 44, held = [[hx + 96, top - 112], [hx + 96 + cw, top - 112], [hx + 96 + cw, top - 74], [hx + 96, top - 74]];
  s.poly(held, { g: ACCENT, c: BLUE });
  s.dashed([hx + cw / 2, top + 12], [hx + 92, top - 70], { dash: 6, gap: 5, g: { ...FINE, op: 0.6 } });
  s.arrowhead([hx + 92, top - 70], [hx + cw / 2, top + 12], { size: 11 });

  // Pendulum, with its swing.
  const pv = [806, 128], L = 190, sw = 22;
  s.hatch([[772, 106], [840, 106], [840, 118], [772, 118]], { angle: 45, gap: 4 });
  s.line([768, 118], [844, 118], { g: SOFT, over: 0 });
  s.centre(pv, [pv[0], pv[1] + L + 30], { over: 4 });
  s.arc(pv, L, 90 - sw, 90 + sw, { g: { ...HARD, op: 0.55 } });
  for (const a of [90 - sw, 90 + sw]) s.line(polar(pv, L - 6, a), polar(pv, L + 6, a), { g: { ...FINE, op: 0.6 }, over: 0 });
  const bob = polar(pv, L, 90 - 16);
  s.line(pv, polar(pv, L - 14, 90 - 16), { g: SOFT, over: 0 });
  s.circle(bob, 14, { g: SOFT });
  s.hatch([...Array(24)].map((_, i) => polar(bob, 13, i * 15)), { angle: 45, gap: 4 });
  s.circle(pv, 4, { g: FINE });
  s.arc(pv, 70, 90 - 16, 90, { g: { ...FINE, op: 0.75 } });
  s.text('α', ...add(polar(pv, 120, 82), [0, 8]), { face: 'greek', size: 18, anchor: 'middle' });
  s.text('l', ...add(polar(pv, L * 0.55, 90 - 16), [16, 6]), { size: 20 });

  // Title, formula, note.
  s.text('Fig. V.', 66, 86, { face: 'script', size: 30 });
  s.text('T = 2π √(l / g)', 120, 626, { size: 20 });
  s.text('held apart, not lost', 120, 664, { face: 'script', size: 18 });
}
