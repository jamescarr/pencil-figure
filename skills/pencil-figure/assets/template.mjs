// Starter figure: a block of cells one row short on top, a loose cell arriving, and one strap
// round the block in blue. It renders as it stands. Replace the drawing and keep the order of
// work: construction, tone and hatching, fine lines, soft outlines, the blue mark, dimensions,
// lettering.
export const seed = 1;
// Another sheet: sides are whole numbers from 480 to 1440, for example a 1200 by 630 share card.
// export const size = [1200, 630];

export default function draw(s, { iso, pile, HARD, FINE, SOFT, ACCENT, BLUE, add }) {
  const k = s.W / 960; // lettering grows with the sheet width; nothing may go below s.minText
  const P = iso([s.W / 2 + 40, s.H / 2 + 10], 54);
  const n = 4, m = 2, h = 2;

  const block = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) for (let l = 0; l < h; l++) if (!(l === h - 1 && j === m - 1)) block.push([i, j, l]);

  // 1. Construction, in the hard grade, so everything else goes over it.
  s.line(P(0, 0, h), P(n, 0, h), { g: HARD, overA: 8 });
  s.line(P(n, 0, 0), P(n, m, 0), { g: HARD });
  s.line(P(0, m, 0), P(n, m, 0), { g: HARD });
  s.centre(P(-4.4, m - 0.5, h - 0.5), P(n + 0.4, m - 0.5, h - 0.5));
  s.cross(P(0, 0, h));

  // 2. Each solid: smudged tone, hatching, fine lines between cells, soft outlines last.
  const solid = (proj, cells) => {
    const g = pile(proj, cells);
    for (const f of g.faces.i) s.tone(f, { op: 0.12 });
    s.hatch(g.faces.i, { angle: 62, gap: 4.2, phase: 1 });
    s.hatch(g.faces.j, { angle: 62, gap: 8.5, phase: 3, g: { ...FINE, op: 0.4 } });
    for (const [a, b] of g.cells) s.line(a, b, { g: FINE });
    for (const [a, b] of g.outline) s.line(a, b, { g: SOFT });
  };
  solid(P, block);
  solid(iso(P(-3.2, m - 1, h - 1), P.cell), [[0, 0, 0]]);
  s.arrow(P(-3, m - 0.5, -0.4), P(-1, m - 0.5, -0.4), { g: FINE });

  // 3. The one blue mark: the part of the figure the idea turns on.
  const a = 2.5;
  s.path([P(a, 0, h), P(a, m - 1, h), P(a, m - 1, h - 1), P(a, m, h - 1), P(a, m, 0)], { g: ACCENT, c: BLUE });

  // 4. Dimensions and lettered points.
  s.dim(P(0, m, 0), P(n, m, 0), { off: 30, label: 'n' });
  s.dim(P(n, 0, 0), P(n, m, 0), { off: -30, label: 'm' });
  s.dim(P(n, 0, 0), P(n, 0, h), { off: 40, label: 'h' });
  s.text('A', ...add(P(0, 0, h), [12, -22]), { face: 'sans', size: 17 * k });
  s.text('B', ...add(P(n, m, 0), [0, 42 * k]), { face: 'sans', size: 17 * k, anchor: 'middle' });

  // 5. Title, formula, note.
  s.text('Fig. I.', 66, 86, { face: 'script', size: 30 * k });
  s.run([['Σ', 'greek'], [' c = n·m·h − n', 'italic']], s.W - 348 * k, 96, { size: 20 * k });
  s.text('one strap for the lot', s.W - 348 * k, 96 + 36 * k, { face: 'script', size: 18 * k });
}
