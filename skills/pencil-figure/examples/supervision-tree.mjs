// Replacing one failed part: a tree drawn as a construction, each rank on its own arc, one branch
// dashed with its replacement beside it, a plumb line down the trunk.
export const seed = 1010;

export default function draw(s, { HARD, FINE, SOFT, ACCENT, BLUE, add, sub, mul, unit, polar }) {
  const R = [480, 130], radii = [0, 150, 290, 420];
  const at = (rank, a) => polar(R, radii[rank], a);

  // Construction: one arc per rank, the plumb line, and the bob.
  for (let k = 1; k <= 3; k++) s.arc(R, radii[k], 24, 156, { g: HARD });
  s.line(R, [R[0], 606], { g: { ...FINE, op: 0.55 }, overA: 0, overB: 0 });
  s.path([[R[0], 606], [R[0] - 9, 622], [R[0] - 6, 636], [R[0], 642], [R[0] + 6, 636], [R[0] + 9, 622], [R[0], 606]], { g: SOFT });
  s.hatch([[R[0], 610], [R[0] - 7, 623], [R[0] - 4, 634], [R[0], 638], [R[0] + 4, 634], [R[0] + 7, 623]], { angle: 45, gap: 3.5 });
  for (let k = 1; k <= 3; k++) s.text(String(k), ...add(polar(R, radii[k], 158), [-14, 8]), { size: 18, anchor: 'end' });

  // The tree: [rank, angle, parent index, kind], kind 0 solid, 1 failed, 2 replacement.
  const nodes = [[0, 90, -1, 0]];
  const addNode = (rank, a, parent, kind = 0) => nodes.push([rank, a, parent, kind]) - 1;
  const n1 = addNode(1, 50, 0), n2 = addNode(1, 90, 0), n3 = addNode(1, 130, 0);
  const kids = [[n1, 36, 0, [31, 41]], [n1, 52, 1, [48, 55]], [n1, 64, 2, [60, 68]], [n2, 80, 0, [76, 84]], [n2, 100, 0, [96, 104]], [n3, 124, 0, [119, 128]], [n3, 142, 0, [138, 147]]];
  for (const [p, a, kind, leaves] of kids) {
    const c = addNode(2, a, p, kind);
    for (const l of leaves) addNode(3, l, c, kind);
  }
  const pos = ([rank, a]) => (rank === 0 ? R : at(rank, a));
  const size = rank => [14, 9, 8, 6][rank];
  for (const node of nodes) {
    const [rank, , parent, kind] = node;
    if (parent < 0) continue;
    const p = pos(nodes[parent]), q = pos(node), u = unit(sub(q, p));
    const a = add(p, mul(u, size(nodes[parent][0]) + 3)), b = sub(q, mul(u, size(rank) + 3));
    if (kind === 1) s.dashed(a, b, { dash: 8, gap: 6, g: { ...FINE, op: 0.75 } });
    else if (kind === 2) s.line(a, b, { g: ACCENT, c: BLUE, over: [0, 3] });
    else s.line(a, b, { g: SOFT, over: [0, 3] });
  }
  for (const [rank, a, , kind] of nodes) {
    const c = pos([rank, a]), r = size(rank);
    if (kind === 1) for (let d = 0; d < 360; d += 60) s.arc(c, r, d, d + 34, { g: { ...FINE, op: 0.9, w: 1.3 } });
    else if (kind === 2) s.circle(c, r, { g: ACCENT, c: BLUE });
    else s.circle(c, r, { g: SOFT });
  }
  s.circle(R, 19, { g: FINE });
  s.cross(R, { size: 5 });

  // Title, formula, note.
  s.text('Fig. X.', 66, 86, { face: 'script', size: 30 });
  s.text('r = k · ρ', 512, 612, { size: 20 });
  s.text('redraw the branch, not the tree', 512, 650, { face: 'script', size: 18 });
}
