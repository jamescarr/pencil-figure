// Compaction: a screw press bearing down on a stack of plates, and beside it the same plates as one
// dense block.
export const seed = 707;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE }) {
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const n = 8, t = 8, gap = 7, floor = 560;

  // Ground, carried out under the block.
  s.line([70, floor + 26], [880, floor + 26], { g: HARD });

  // Frame: base, two columns, crossbeam.
  const beam = [170, 210];
  s.hatch(rect(80, floor, 480, floor + 26), { angle: 45, gap: 6, g: { ...FINE, op: 0.4 } });
  s.poly(rect(80, floor, 480, floor + 26), { g: SOFT });
  for (const x of [104, 436]) {
    s.tone(rect(x, beam[1], x + 22, floor), { op: 0.08 });
    s.hatch(rect(x, beam[1], x + 22, floor), { angle: 70, gap: 6, g: { ...FINE, op: 0.4 } });
    s.poly(rect(x, beam[1], x + 22, floor), { g: SOFT });
  }
  s.poly(rect(84, beam[0], 476, beam[1]), { g: SOFT });
  s.hatch(rect(84, beam[0], 476, beam[1]), { angle: 70, gap: 9, g: { ...FINE, op: 0.32 } });

  // Platen bearing down on the plates.
  const stackTop = floor - n * t - (n - 1) * gap;
  const y1 = stackTop - 18;
  s.tone(rect(176, y1, 384, stackTop), { op: 0.12 });
  s.hatch(rect(176, y1, 384, stackTop), { angle: 45, gap: 4 });
  s.poly(rect(176, y1, 384, stackTop), { g: SOFT });
  for (let i = 0; i < n; i++) {
    const yb = floor - i * (t + gap), dx = s.rand(-5, 5);
    s.poly(rect(190 + dx, yb - t, 370 + dx, yb), { g: i % 2 ? FINE : SOFT });
  }
  for (const x of [210, 350]) s.arrow([x, y1 - 40], [x, y1 - 4], { g: FINE, size: 11 });

  // The screw, its thread a helix hidden where it passes the beam, and the capstan bar.
  const cx = 280, r = 18, pitch = 14, y0 = 142;
  s.centre([cx, 100], [cx, y1 + 10], { over: 0 });
  for (const [ya, yb] of [[y0, beam[0]], [beam[1], y1]]) {
    s.line([cx - r, ya], [cx - r, yb], { g: SOFT, over: [0, 2] });
    s.line([cx + r, ya], [cx + r, yb], { g: SOFT, over: [0, 2] });
  }
  for (let a = 0; a < (y1 - y0 - 8) / pitch * 360; a += 360) {
    const pts = [];
    for (let u = 0; u <= 180; u += 10) {
      const th = (a + u) * Math.PI / 180;
      pts.push([cx + r * Math.cos(th), y0 + 4 + pitch * (a + u) / 360 + 3.5 * Math.sin(th)]);
    }
    if (pts.every(p => p[1] < beam[0] - 2 || p[1] > beam[1] + 22)) s.path(pts, { g: FINE });
  }
  s.line([cx - 92, 124], [cx + 92, 124], { g: SOFT, over: 0 });
  s.line([cx - 92, 132], [cx + 92, 132], { g: SOFT, over: 0 });
  for (const x of [cx - 100, cx + 100]) s.circle([x, 128], 9, { g: SOFT });
  s.poly(rect(cx - 28, beam[1], cx + 28, beam[1] + 20), { g: FINE });

  // The same plates, pressed into one block.
  const bx0 = 590, bx1 = 770, btop = floor + 26 - n * t;
  for (let i = 1; i < n; i++) s.line([bx0, floor + 26 - i * t], [bx1, floor + 26 - i * t], { g: { ...FINE, op: 0.38 }, over: 0 });
  s.poly(rect(bx0, btop, bx1, floor + 26), { g: ACCENT, c: BLUE });
  s.arrow([500, 520], [566, 520], { g: FINE, size: 11 });

  // Heights.
  s.dim([190, floor], [190, stackTop], { off: -30, label: 'H', labelOff: 19 });
  s.dim([bx1, floor + 26], [bx1, btop], { off: 30, label: 'h', labelOff: 20 });

  // Title, formula, note.
  s.text('Fig. VII.', 66, 86, { face: 'script', size: 30 });
  s.run([['H − h = ', 'italic'], ['Σ', 'greek'], [' g', 'italic']], 590, 240, { size: 20 });
  s.text('the same leaves, pressed', 590, 278, { face: 'script', size: 18 });
}
