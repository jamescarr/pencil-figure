---
name: pencil-figure
description: >-
  Use when a blog post, README, doc or share card needs a hero image that looks hand-drawn
  in pencil: one page of an engineer's notebook, graphite on cream squared paper, with
  construction lines, hatching, dimensions, a formula and one mark in blue pencil. The
  figure stands for an idea (batching as a strapped block of cells, fan-out as a manifold
  with identical ports) and does not diagram the system. A scene is a small JavaScript
  module; scripts/render.mjs draws it and writes a JPEG (Node and Chrome, no dependencies).
  Not for architecture diagrams with real component names, charts, color illustration,
  photos or animation.
license: MIT
compatibility: "needs node >= 22; a JPEG also needs Chrome, Chromium, Brave or Edge (CHROME overrides the lookup); no network access"
metadata:
  author: jamescarr
  version: "1.0.0"
---
# Pencil figure

A figure is one page of an engineer's notebook: graphite on cream squared paper, with construction lines, hatching, dimensions, a formula and one mark in blue pencil. It stands for the idea of the text it sits above and does not diagram it. A scene is a small JavaScript module. `scripts/render.mjs` draws it with a seeded pencil and writes a JPEG. Commit the JPEG next to the content that shows it: a build that only runs a static site generator will not render it.

`<skill-dir>` below is the directory this skill is installed in, for example `~/.claude/skills/pencil-figure`, `~/.omp/agent/skills/pencil-figure` or `.agents/skills/pencil-figure`, and `skills/pencil-figure` in the https://github.com/jamescarr/pencil-figure repo.

Read a finished scene before writing one: the example whose idea is closest to yours.

| Example | Idea | Figure | Read it for |
| --- | --- | --- | --- |
| `examples/edge.mjs` | Most arrivals are refused at the boundary and one passes | A wall in section with one slanted slot; parallel rays stop at its face and one blue ray goes through; a detail circle enlarges the slot | Section hatching, `clip` and `clipSeg` for a detail circle, break lines with `curve`, an angle with `arc` |
| `examples/group-commit.mjs` | Many small things sealed as one batch | An isometric block of square cells one row short, three loose cells arriving, one blue strap; a plan view | `iso` and `pile`, `tone` under hatching, three `dim`s, a small plan |
| `examples/dispatch.mjs` | Stations served in turn; waits that double | A dividing wheel with twelve stations, a blue arm on one, one struck through; a spiral whose turns double | Circles and ticks placed with `polar`, a ring hatched between two `circlePoly`s, a spiral as one long `path` |
| `examples/sinks.mjs` | One input, many identical outputs | A trunk into a manifold with seven identical ports; one socket enlarged in section, in blue | One profile repeated and mirrored, `dashed` hidden edges, a detail in section |
| `examples/pen.mjs` | Items set aside and later returned | A main line with a siding that leaves and rejoins it, a rack of cells with one lifted out in blue; a pendulum | `spline` for a smooth track, arrowheads along a path, a second instrument that balances the page |
| `examples/claim-check.mjs` | The large thing stays and a small copy travels | A pantograph: a large cube and its small blue copy joined by projection lines through one centre | Two `iso` projections at different scales, projection lines in the hard grade |
| `examples/compactor.mjs` | Many loose pieces pressed into one block | A screw press over a stack of plates; beside it the same plates as one blue block | Rectangles with `poly`, a screw thread as short paths, `s.rand` for uneven plates |
| `examples/intake-log.mjs` | Two copies kept the same | Two drums either side of a mirror axis, a blue parallelogram linkage tracing the same curve on both | Ellipses as paths, hidden back edges as broken strokes, symmetry about a `centre` line |
| `examples/tenants.mjs` | Each member has its own level and its own limit | Five graduated vessels beside a scale; one filled to the brim and running over in blue | A table of numbers driving repeated shapes, horizontal `hatch` as liquid, numbers on a scale |
| `examples/supervision-tree.mjs` | One failed part is replaced and the rest is left alone | A tree laid out on arcs, one branch dashed with its replacement in blue; a plumb line | Polar layout, node kinds from a small table, a dashed circle from short arcs |

## Files

| Path | What |
| --- | --- |
| `assets/template.mjs` | Starter scene: a block of cells, a loose cell, one blue strap, three dimensions, title, formula and note. Renders as it stands, on any sheet. |
| `examples/*.mjs` | Ten finished scenes, listed above. Each is about 0.3 MB as a JPEG. |
| `scripts/render.mjs` | Scene to JPEG or SVG. Refuses lettering that is too small and labels that collide. |
| `scripts/pencil-kit.mjs` | The pencil: paper, graded strokes, hatching, smudged tone, lettering, isometric cell piles. Read it for the options of a call. |
| `scripts/chrome.mjs`, `assets/hershey.json`, `assets/HERSHEY.txt` | Chrome over the DevTools pipe; the single-stroke Hershey faces the lettering is traced from, and their acknowledgement. No need to read them. |

```bash
node <skill-dir>/scripts/render.mjs SCENE.mjs OUT.jpg [--scale N]
node <skill-dir>/scripts/render.mjs SCENE.mjs OUT.svg
```

It exits 0 on success, 1 on failure with the reason on stderr, 2 on a bad command line. A failed run writes nothing. The `.svg` form needs no Chrome and is the same drawing, for checking that a scene draws without collisions.

## Workflow

1. **Find the idea.** Read the text the figure will sit above and write its claim in one sentence. Then pick an object that behaves the same way and that a nineteenth-century engineer could have drawn: a mechanism, a section through a part, a geometric construction. Batching is a block of cells with a strap round it. A limit per tenant is a row of vessels, each with its own mark. The figure need not mean anything exactly. It has to look as if it does.
2. **Plan the page.** One main figure fills about half the sheet. A second, smaller element balances it: a plan view, a detail circle, a second instrument. The figure number goes top left, the formula and the note in the emptiest corner. Decide which single element is drawn in blue: the part the idea turns on.
3. **Write the scene.** Copy `assets/template.mjs` next to the content, give it a new `seed`, replace the drawing and keep the rules below.
4. **Render and verify** (below), then embed.

## The scene contract

```js
export const seed = 202;              // a whole number; fixes every wobble, smudge and fox mark
export const size = [1200, 630];      // optional; 960 by 720 when absent
export default function draw(s, kit) { /* draw on the sheet s */ }
```

`s` is the sheet. `kit` is everything `scripts/pencil-kit.mjs` exports; destructure what you use in the parameter list, as the examples do. A scene imports nothing and writes nothing.

`render.mjs` stops, with the reason, when:

* the module does not load, has no whole-number `seed`, or has no default export function;
* `size` is not two whole numbers from 480 to 1440;
* `draw` throws;
* lettering is smaller than the sheet's floor, `s.minText`: the sheet width divided by 60, which is 16 units on the default sheet, about 12 px when the image is shown 750 px wide;
* text uses a character the faces lack;
* a label touches a stroke or another label, or comes within 12 units of the sheet edge. Each one is named, with the place.

## The pencil

Coordinates are sheet units with y down. Angles are degrees, clockwise from the positive x axis.

| Grade | For | Behavior |
| --- | --- | --- |
| `HARD` | Construction: axes, projection lines, arcs that locate things | Thin and pale; runs 16 to 44 units past both ends |
| `FINE` | Lines between cells, hatching, dashes, dimension and centre lines, arrows | Thin and mid-dark; barely overshoots |
| `SOFT` | Outlines of solids | Dark and gone over twice; corners cross |
| `ACCENT` with `c: BLUE` | The one blue mark | As `SOFT` but heavier, in blue pencil |

Vary a grade by spreading it: `{ ...FINE, op: 0.4 }` is lighter hatching.

| Call | Draws |
| --- | --- |
| `s.line(a, b, { g, over, overA, overB })` | A straight stroke that runs past both ends by the grade's overshoot; `over: 0` stops it at the points |
| `s.poly(pts, { g, closed })` | Each edge as its own stroke, so corners cross |
| `s.path(pts, { g })`, `s.curve(pts, { g })` | A freehand polyline; a smooth curve through the points |
| `s.arc(c, r, a0, a1, { g })`, `s.circle(c, r, { g })` | An arc; a circle that runs on past its start |
| `s.dashed(a, b, { dash, gap })`, `s.centre(a, b)` | A hidden edge; a dash-dot centre line |
| `s.hatch(polys, { angle, gap, g })` | Parallel strokes with ragged ends inside one polygon, or inside several treated as one region: an outer and an inner ring hatch the band between them |
| `s.tone(poly, { op })` | Smudged graphite under a face; hatch over it |
| `s.arrow(a, b)`, `s.arrowhead(tip, from)` | A shaft with a two-stroke head; the head alone |
| `s.dim(a, b, { off, label })` | Witness lines, a dimension line with heads, and its label; the sign of `off` picks the side |
| `s.dot(p)`, `s.cross(p)` | A point; a compass centre |
| `s.text(str, x, y, { face, size, anchor })` | Lettering traced by the pencil; `y` is the baseline, `size` the cap height, `anchor` is `start`, `middle` or `end` |
| `s.run([[str, face], ...], x, y, { size })` | One line in mixed faces |
| `s.rand(a, b)` | A seeded random number, for deliberate unevenness |

Faces: `script` for the figure number and the note, `italic` for quantities and formulas, `sans` for lettered points, `greek`. Greek letters are found from any face. Beyond ASCII there are `· − × ° ′ √ ≤` and nothing else.

Helpers in `kit`: `add`, `sub`, `mul`, `len`, `unit`, `lerp`, `perp` and `polar` on `[x, y]` points; `spline(pts)`; `circlePoly(c, r)`; `clip(polygon, convex)` and `clipSeg(a, b, convex)` for a detail circle. `iso(origin, cell)` gives a projection `P(i, j, k)`, and `pile(P, cells)` returns what is visible of a pile of unit cells: `outline`, the `cells` lines between coplanar faces, and `faces.top`, `faces.i`, `faces.j`.

## Rules for a figure

* **It stands for the idea and names nothing.** No component names, no boxes joined by arrows, no words from the text. Lettered points, quantities, one formula, a figure number and one short handwritten note.
* **Work in the order a draughtsman would.** Construction in `HARD` first, then `tone` and `hatch`, then `FINE` lines, then `SOFT` outlines, then the blue mark, then dimensions, then lettering. Later strokes sit on top of earlier ones.
* **Exactly one thing is blue.** It may take several strokes (a strap, a linkage, an outline), but it is one element, and it is the one the idea turns on.
* **Construction lines stay.** A figure with no axes, projection lines or centre lines looks traced.
* **Lettering on the default sheet:** `Fig. N.` in `script` at 30 with its baseline near (66, 86); the formula in `italic` at 20; the note in `script` at 18, 36 units under the formula; lettered points in `sans` at 17; quantities in `italic` at 20. On another sheet multiply these by `s.W / 960`, as the template does.
* **The formula is true of the drawing.** A block of n by m by h cells less one row says `n·m·h − n`.
* **One seed per figure**, different across a series, and not changed once the figure is accepted: a new seed moves every stroke.

## Sheets

The default sheet is 960 by 720 and the JPEG is 1.5 times that, 1440 by 1080. `export const size = [1200, 630]` gives a share card. Sides are whole numbers from 480 to 1440. A sheet unit is the same pencil and the same 24 unit squares on every sheet, so a wider sheet is a larger page, and the lettering floor rises with its width. For more pixels raise `--scale` (0.5 to 4) and leave the sheet alone. Place things from `s.W` and `s.H` when a scene has to work on more than one sheet.

## Verify

Run after the last edit, not between edits.

1. Render. Exit 0, and the summary line gives the pixel size and the bytes: about 0.3 MB for the default sheet.
2. Open the JPEG and look at it. Check: exactly one blue element; no hatching outside its shape; nothing cut by the sheet edge; outlines darker than cell lines and cell lines darker than construction; the formula matches the drawing; the page is balanced and not crowded into one corner.
3. Render again to a second file and compare the two: the bytes are identical.
4. Open the page that embeds the image at its real width: the smallest label is readable.

## Embed

* One image line where the hero goes, with alt text that says what is drawn: `![Pencil sketch on squared notebook paper of an isometric block of square cells bound by a blue strap, with three loose cells arriving along a dashed centre line.](images/hero.jpg)`
* Commit the scene and the JPEG together.

## Pitfalls

| Symptom | Cause | Fix |
| --- | --- | --- |
| `"A" touches a line near x,y` | A label sits on a stroke; hatching and construction lines count | Move the label. Do not pass `check: false` and do not shrink it. |
| `"A" runs off the sheet` | A label is within 12 units of the edge | Move it in |
| `is below this sheet's floor` | Lettering under `s.minText` | Raise the size; on a wide sheet multiply sizes by `s.W / 960` |
| `no glyph for` | A character outside ASCII, Greek and `· − × ° ′ √ ≤` | Reword, or build the mark from strokes |
| Hatching spills past a shape | `hatch` was given a different outline than the one drawn | Pass the shape's own polygon; for a band pass the outer and inner rings together |
| `clip` returns a wrong shape | The clipper is not convex | Clip to a `circlePoly` or another convex polygon |
| A loose cell and the pile do not hide each other | `pile` only works out hiding between cells at whole coordinates | Give the loose cell its own `iso` projection, as the template does |
| The picture is flat | Everything is in `SOFT` | Construction in `HARD`, inner lines in `FINE`, `tone` under the shaded faces |
| `no Chrome or Chromium found` | No browser for the JPEG | Set `CHROME`, or write the `.svg` to check the drawing |
| The bytes differ on another machine | Another Chrome version rasterizes the filters differently | Render the committed files on one machine |
