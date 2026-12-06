// A limit for each: a row of graduated vessels, each with its own level and its own limit line, one
// at the brim, and a scale down the side.
export const seed = 909;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE }) {
  const floor = 560, unitH = 20;

  // Ground.
  s.line([150, floor], [860, floor], { g: HARD });

  // The scale.
  const sx = 112;
  s.poly([[sx, floor], [sx + 12, floor], [sx + 12, floor - 15 * unitH], [sx, floor - 15 * unitH]], { g: SOFT });
  for (let i = 0; i <= 15; i++) {
    const y = floor - i * unitH, long = i % 5 === 0;
    s.line([sx + 12, y], [sx + (long ? -4 : 4), y], { g: { ...FINE, op: long ? 0.8 : 0.6, w: 0.9 }, over: 0 });
    if (long) s.text(String(i), sx - 12, y + 8, { face: 'italic', size: 16, anchor: 'end' });
  }

  // The vessels: centre, width, height, level, limit (in scale units).
  const vs = [
    [236, 70, 11.5, 5.2, 8.5],
    [362, 92, 10, 3.6, 7],
    [484, 60, 13, 7.4, 11],
    [610, 100, 9, 9, 9],
    [744, 80, 11, 4.4, 6],
  ];
  vs.forEach(([cx, w, h, level, limit], n) => {
    const x0 = cx - w / 2, x1 = cx + w / 2, top = floor - h * unitH, yl = floor - level * unitH, ym = floor - limit * unitH;
    const brim = level >= h;
    // Liquid.
    if (!brim) s.hatch([[x0 + 3, yl], [x1 - 3, yl], [x1 - 3, floor - 4], [x0 + 3, floor - 4]], { angle: 0, gap: 6, ragged: 1.4, g: { ...FINE, op: 0.4 } });
    else s.hatch([[x0 + 3, yl + 2], [x1 - 3, yl + 2], [x1 - 3, floor - 4], [x0 + 3, floor - 4]], { angle: 0, gap: 6, ragged: 1.4, g: { ...FINE, op: 0.4 } });
    // Walls with a lip, and a rounded foot.
    s.path([[x0 - 7, top - 5], [x0, top], [x0, floor - 8], [x0 + 3, floor - 2], [x0 + 9, floor]], { g: SOFT });
    s.path([[x1 + 7, top - 5], [x1, top], [x1, floor - 8], [x1 - 3, floor - 2], [x1 - 9, floor]], { g: SOFT });
    s.line([x0 + 9, floor], [x1 - 9, floor], { g: SOFT, over: 0 });
    // Graduations on the left wall.
    for (let i = 1; i < h; i++) s.line([x0, floor - i * unitH], [x0 + (i % 5 ? 7 : 13), floor - i * unitH], { g: { ...FINE, op: 0.6, w: 0.9 }, over: 0 });
    // Level and limit.
    if (brim) {
      s.path([[x0 - 2, top - 1], [cx - w / 4, top - 6], [cx + w / 4, top - 6], [x1 + 2, top - 1], [x1 + 9, top + 6], [x1 + 8, top + 40], [x1 + 10, top + 74]], { g: ACCENT, c: BLUE });
    } else {
      s.line([x0 + 2, yl], [x1 - 2, yl], { g: SOFT, over: 0 });
      s.dashed([x0 - 14, ym], [x1 + 14, ym], { dash: 7, gap: 5, g: { ...FINE, op: 0.75 } });
    }
    s.text('ABCDE'[n], cx, floor + 36, { face: 'sans', size: 17, anchor: 'middle' });
  });

  // Title, formula, note.
  s.text('Fig. IX.', 66, 86, { face: 'script', size: 30 });
  s.text('h ≤ L', 600, 110, { size: 20 });
  s.text('each to its own mark', 600, 148, { face: 'script', size: 18 });
}
