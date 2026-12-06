// The large thing stays and a small copy travels: a pantograph. A large cube and its small copy,
// joined by projection lines through one centre; similar triangles and their ratio.
export const seed = 606;

export default function draw(s, { iso, pile, HARD, FINE, SOFT, ACCENT, BLUE, add, sub, mul, unit, lerp, perp }) {
  const O = [860, 560], k = 1 / 4;
  const L0 = [300, 330], S0 = add(O, mul(sub(L0, O), k));
  const PL = iso(L0, 150), PS = iso(S0, 150 * k);
  const corners = [[0, 0, 1], [0, 1, 0], [1, 1, 0]];

  // Projection lines from the centre through the outermost corners.
  for (const c of corners) s.line(O, PL(...c), { g: HARD, overA: 0 });
  const A = PL(1, 0, 1), B = PL(1, 0, 0), a = PS(1, 0, 1), b = PS(1, 0, 0);
  s.line(O, A, { g: { ...FINE, op: 0.6 }, overA: 0, overB: 26 });
  s.line(O, B, { g: { ...FINE, op: 0.6 }, overA: 0, overB: 26 });
  s.cross(O);
  for (const r of [Math.hypot(...sub(a, O)), Math.hypot(...sub(A, O))]) s.arc(O, r, 206, 224, { g: HARD });

  // The large cube.
  const big = pile(PL, [[0, 0, 0]]);
  s.tone(big.faces.i[0], { op: 0.12, blur: 8 });
  s.hatch(big.faces.i, { angle: 62, gap: 4.6 });
  s.hatch(big.faces.j, { angle: 62, gap: 9, g: { ...FINE, op: 0.38 } });
  for (const [p, q] of big.outline) s.line(p, q, { g: SOFT });

  // The pantograph: O to J to the tracer at A, and the short bar from M to the pencil at a.
  const J = sub(lerp(O, A, 0.5), mul(unit(perp(sub(O, A))), 150));
  const M = add(O, mul(sub(J, O), k));
  s.line(O, J, { g: SOFT, over: 0 });
  s.line(J, A, { g: SOFT, over: 0 });
  s.line(M, a, { g: SOFT, over: 0 });
  for (const p of [J, M]) s.circle(p, 5, { g: FINE });
  s.circle(O, 6, { g: SOFT });

  // The copy.
  const small = pile(PS, [[0, 0, 0]]);
  for (const [p, q] of small.outline) s.line(p, q, { g: ACCENT, c: BLUE, over: [1, 4] });

  s.text('A', ...add(A, [-6, -24]), { face: 'sans', size: 17 });
  s.text('B', ...add(B, [16, -9]), { face: 'sans', size: 17 });
  s.text('a', ...add(a, [-2, -26]), { size: 20 });
  s.text('b', ...add(b, [-12, 52]), { size: 20 });
  s.text('O', ...add(O, [14, 30]), { face: 'sans', size: 17 });
  s.text('J', ...add(J, [10, -12]), { face: 'sans', size: 17 });

  // Title, formula, note.
  s.text('Fig. VI.', 66, 86, { face: 'script', size: 30 });
  s.text('Oa : OA = ab : AB = 1 : 4', 80, 622, { size: 20 });
  s.text('the copy travels, the block stays', 80, 660, { face: 'script', size: 18 });
}
