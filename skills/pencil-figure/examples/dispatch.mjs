// Taking turns, with waits that double: a dividing wheel with twelve stations, one arm resting on a
// station, one station struck through, and beside it a spiral whose turns double.
export const seed = 303;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE, add, polar, circlePoly }) {
  const O = [330, 392];

  // Construction: a radial through every station.
  for (let a = 0; a < 360; a += 30) s.line(polar(O, 52, a - 90), polar(O, 196, a - 90), { g: HARD, overA: 0, over: [4, 12] });

  // The wheel.
  s.hatch([circlePoly(O, 44), circlePoly(O, 13)], { angle: 45, gap: 5 });
  s.circle(O, 190, { g: SOFT });
  s.circle(O, 176, { g: FINE });
  s.circle(O, 150, { g: FINE });
  s.circle(O, 44, { g: SOFT });
  s.circle(O, 13, { g: SOFT });
  s.cross(O, { size: 5 });
  for (let a = 0; a < 360; a += 6) {
    const long = a % 30 === 0;
    s.line(polar(O, 190, a - 90), polar(O, long ? 205 : 197, a - 90), { g: { ...FINE, op: long ? 0.8 : 0.55, w: 0.9 }, over: 0 });
  }
  const st = Array.from({ length: 12 }, (_, i) => polar(O, 163, i * 30 - 90));
  st.forEach(p => s.circle(p, 7.5, { g: FINE }));

  // One station struck through.
  const X = st[7];
  s.line(add(X, [-14, 11]), add(X, [14, -11]), { g: SOFT, over: 0 });
  s.line(add(X, [-14, -11]), add(X, [14, 11]), { g: SOFT, over: 0 });

  // The arm, on station 2.
  const aa = -30;
  s.line(polar(O, 24, aa - 90), polar(O, 151, aa - 2.2), { g: ACCENT, c: BLUE, over: [1, 4] });
  s.line(polar(O, 24, aa + 90), polar(O, 151, aa + 2.2), { g: ACCENT, c: BLUE, over: [1, 4] });
  s.circle(st[2], 12, { g: ACCENT, c: BLUE });

  // The pitch between two stations.
  s.arc(O, 224, aa, 0, { g: { ...FINE, op: 0.7 } });
  s.arrowhead(polar(O, 224, aa), polar(O, 224, aa + 6), { size: 9 });
  s.arrowhead(polar(O, 224, 0), polar(O, 224, -6), { size: 9 });
  s.text('30°', ...add(polar(O, 250, -15), [0, 10]), { size: 18, anchor: 'middle' });

  s.text('A', O[0], O[1] - 222, { face: 'sans', size: 17, anchor: 'middle' });
  s.text('B', ...add(polar(O, 226, 120), [0, 10]), { face: 'sans', size: 17, anchor: 'middle' });

  // The spiral: each turn twice the radius of the one before.
  const S = [748, 368];
  s.centre([S[0] - 150, S[1]], [S[0] + 150, S[1]], { over: 0 });
  s.centre([S[0], S[1] - 140], [S[0], S[1] + 140], { over: 0 });
  const turns = 4, r0 = 7;
  const sp = [];
  for (let a = 0; a <= turns * 360; a += 3) sp.push(polar(S, r0 * 2 ** (a / 360), a));
  s.path(sp, { g: SOFT });
  for (let k = 0; k <= turns; k++) {
    const x = S[0] + r0 * 2 ** k;
    s.line([x, S[1] - 6], [x, S[1] + 6], { g: { ...FINE, op: 0.75 }, over: 0 });
  }
  s.dim(S, [S[0] + r0 * 2 ** turns, S[1]], { off: 140, label: 'r' });

  // Title, formula, note.
  s.text('Fig. III.', 66, 86, { face: 'script', size: 30 });
  s.text('r(θ + 2π) = 2 r(θ)', 612, 610, { size: 20 });
  s.text('each station in its turn', 612, 648, { face: 'script', size: 18 });
}
