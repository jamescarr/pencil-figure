// Batching: a block of square cells one row short on top, three loose cells arriving along the
// row's centre line, and one strap round the lot.
export const seed = 202;

export default function draw(s, { iso, pile, HARD, FINE, SOFT, ACCENT, BLUE, add, lerp }) {
  const P = iso([462, 380], 42);
  const n = 5, m = 3, h = 3;

  const block = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let k = 0; k < h; k++) if (!(k === h - 1 && j === m - 1)) block.push([i, j, k]);
  const loose = [-2.6, -4.8, -7.0].map(i => [[i, m - 1, h - 1]]);

  // Construction first, so the outlines go over it.
  s.line(P(0, 0, h), P(n, 0, h), { g: HARD, overA: 8 });
  s.line(P(n, 0, 0), P(n, m, 0), { g: HARD });
  s.line(P(0, m, 0), P(n, m, 0), { g: HARD });
  s.line(P(n, m, 0), P(n, m, h + 1.2), { g: HARD, overA: 3, overB: 6 });
  s.line(P(0, 0, h), P(0, 0, 0), { g: HARD, overA: 6, overB: 14 });
  s.centre(P(-8.6, m - 0.5, h - 0.5), P(n + 0.4, m - 0.5, h - 0.5));
  s.arc(P(0, 0, h), 128, 140, 222, { g: HARD });
  s.cross(P(0, 0, h));

  function draw(cells, dark) {
    const g = pile(P, cells);
    for (const f of g.faces.i) s.tone(f, { op: dark ? 0.12 : 0.1 });
    s.hatch(g.faces.i, { angle: 62, gap: 4.2, phase: 1 });
    s.hatch(g.faces.j, { angle: 62, gap: 8.5, phase: 3, g: { ...FINE, op: 0.4 } });
    for (const [a, b] of g.cells) s.line(a, b, { g: FINE });
    for (const [a, b] of g.outline) s.line(a, b, { g: SOFT });
  }
  draw(block, true);
  loose.forEach(c => draw(c, false));

  // Motion along the centre line, below the cells.
  s.arrow(P(-6.2, m - 0.5, 0.9), P(-3.4, m - 0.5, 0.9), { g: FINE });

  // The strap: over the top, down the step, across the lower row, down the front.
  for (const a of [2.85, 3.3]) {
    s.path([P(a, 0, h), P(a, m - 1, h), P(a, m - 1, h - 1), P(a, m, h - 1), P(a, m, 0)].map((p, i, all) => (i === 0 ? lerp(p, all[1], -0.04) : i === all.length - 1 ? lerp(p, all[i - 1], -0.05) : p)), { g: ACCENT, c: BLUE });
  }

  s.dim(P(0, m, 0), P(n, m, 0), { off: 30, label: 'n' });
  s.dim(P(n, 0, 0), P(n, m, 0), { off: -30, label: 'm' });
  s.dim(P(n, 0, 0), P(n, 0, h), { off: 40, label: 'h' });

  // Lettered points.
  s.text('A', ...add(P(0, 0, h), [12, -22]), { face: 'sans', size: 17 });
  s.text('B', ...add(P(n, m, 0), [0, 42]), { face: 'sans', size: 17, anchor: 'middle' });
  s.text('D', ...add(P(n, 0, h), [12, -14]), { face: 'sans', size: 17 });
  s.text('c', ...add(P(-7.0, m - 0.5, h), [-6, -30]), { size: 20 });

  // Plan: n by m, the short row drawn dashed.
  const q = 20, o = [730, 440];
  const cell = (i, j) => [add(o, [i * q, j * q]), add(o, [(i + 1) * q, j * q]), add(o, [(i + 1) * q, (j + 1) * q]), add(o, [i * q, (j + 1) * q])];
  s.hatch(Array.from({ length: n }, (_, i) => cell(i, 0)).concat(Array.from({ length: n }, (_, i) => cell(i, 1))), { angle: 45, gap: 5, g: { ...FINE, op: 0.38 } });
  for (let j = 0; j <= m - 1; j++) s.line(add(o, [0, j * q]), add(o, [n * q, j * q]), { g: j === 0 ? SOFT : FINE });
  for (let i = 0; i <= n; i++) s.line(add(o, [i * q, 0]), add(o, [i * q, (m - 1) * q]), { g: i === 0 || i === n ? SOFT : FINE });
  s.line(add(o, [0, (m - 1) * q]), add(o, [n * q, (m - 1) * q]), { g: SOFT });
  s.dashed(add(o, [0, m * q]), add(o, [n * q, m * q]), { dash: 6, gap: 4 });
  for (let i = 0; i <= n; i++) s.dashed(add(o, [i * q, (m - 1) * q + 3]), add(o, [i * q, m * q]), { dash: 5, gap: 4 });
  s.text('plan', o[0] + (n * q) / 2, o[1] + m * q + 34, { face: 'script', size: 18, anchor: 'middle' });

  // Title, formula, note.
  s.text('Fig. II.', 66, 86, { face: 'script', size: 30 });
  s.run([['Σ', 'greek'], [' c = n·m·h − n', 'italic']], 612, 96, { size: 20 });
  s.text('one seal for the lot', 612, 132, { face: 'script', size: 18 });
}
