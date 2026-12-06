// The pencil and render.mjs's checks, through the .svg output, which needs no browser.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { iso, pile } from "../skills/pencil-figure/scripts/pencil-kit.mjs";
import { run, scene, SKILL } from "./helpers.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pencil-kit-test-"));
let counter = 0;

after(() => fs.rmSync(dir, { recursive: true, force: true }));

function write(text) {
  const file = path.join(dir, `scene${counter++}.mjs`);
  fs.writeFileSync(file, text);
  return file;
}

async function render(text, ext = ".svg", env = {}) {
  const file = write(text);
  const out = path.join(dir, `out${counter++}${ext}`);
  const result = await run("render.mjs", [file, out], env);
  return { ...result, file, out };
}

const ON_A_LINE = scene('s.line([100, 300], [400, 300]); s.text("AB", 200, 306, { size: 20 });');
const TEMPLATE = fs.readFileSync(path.join(SKILL, "assets/template.mjs"), "utf8");
const SHARE_CARD = TEMPLATE.replace("// export const size", "export const size");

// the starter and every scene under examples/, so a new example is covered without touching this file
const BUNDLED = ["assets/template.mjs", ...fs.readdirSync(path.join(SKILL, "examples")).filter((f) => f.endsWith(".mjs")).sort().map((f) => `examples/${f}`)];

describe("the bundled scenes", () => {
  for (const file of BUNDLED) {
    test(`${file} draws with no collision, twice the same`, async () => {
      const outs = [];
      for (const n of [1, 2]) {
        const out = path.join(dir, `${path.basename(file, ".mjs")}-${n}.svg`);
        const r = await run("render.mjs", [path.join(SKILL, file), out]);
        assert.equal(r.status, 0, r.stderr);
        assert.match(r.stdout, /: 960x720 sheet, [\d,]+ bytes/);
        outs.push(fs.readFileSync(out));
      }
      assert.ok(outs[0].equals(outs[1]), "the two SVGs differ");
      assert.ok(outs[0].toString("utf8").startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 720" width="960" height="720">'));
    });
  }

  test("the starter fits a share card", async () => {
    const r = await render(SHARE_CARD);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /: 1200x630 sheet/);
  });
});

describe("labels", () => {
  test("a label on a line is named", async () => {
    const r = await render(ON_A_LINE);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /^render: .*labels collide\n {2}"AB" touches a line near /);
    assert.ok(!fs.existsSync(r.out), "nothing is written");
  });

  test("two labels that overlap", async () => {
    const r = await render(scene('s.text("AB", 200, 300, { size: 20 }); s.text("CD", 210, 305, { size: 20 });'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /"AB" touches "CD"/);
  });

  test("a label at the sheet edge", async () => {
    const r = await render(scene('s.text("edge", 940, 300, { size: 20 });'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /"edge" runs off the sheet/);
  });

  test("a label clear of everything", async () => {
    const r = await render(scene('s.text("ok", 200, 300, { size: 20 }); s.line([100, 400], [400, 400]);'));
    assert.equal(r.status, 0, r.stderr);
    assert.ok(fs.existsSync(r.out));
  });
});

describe("lettering and sheets", () => {
  test("lettering below the floor", async () => {
    const r = await render(scene('s.text("tiny", 200, 300, { size: 15 });'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /text "tiny" at 15 is below this sheet's floor of 16/);
    assert.match(r.stderr, new RegExp(`\\n {2}at .*${path.basename(r.file).replace(".", "\\.")}:\\d+:\\d+`), "the stack frame names the scene");
  });

  test("a wider sheet raises the floor", async () => {
    const r = await render(scene('s.text("card", 200, 300, { size: 18 });', { size: [1200, 630] }));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /at 18 is below this sheet's floor of 20/);
  });

  test("a wider sheet sizes the paper and the defaults", async () => {
    const r = await render(scene('s.dim([100, 300], [400, 300], { label: "n" }); s.text("card", 600, 300);', { size: [1200, 630] }));
    assert.equal(r.status, 0, r.stderr);
    assert.ok(fs.readFileSync(r.out, "utf8").includes('viewBox="0 0 1200 630" width="1200" height="630"'));
  });

  test("a sheet side out of range", async () => {
    const r = await render(scene("", { size: [400, 720] }));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /sheet sides must be whole numbers from 480 to 1440, got 400 by 720/);
  });

  test("a character the faces lack", async () => {
    const r = await render(scene('s.text("a→b", 200, 300, { size: 20 });'));
    assert.equal(r.status, 1);
    assert.match(r.stderr, /no glyph for "→" in italic/);
  });
});

describe("scenes it refuses", () => {
  test("a module that is not a scene", async () => {
    const r = await render('export const seed = "x";\n');
    assert.equal(r.status, 1);
    assert.match(r.stderr, /is not a scene:\n {2}seed must be a whole number.*\n {2}there is no default export function/);
  });

  test("a scene that does not parse", async () => {
    const r = await render("export default function (\n");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /did not load: /);
  });

  test("a scene that throws", async () => {
    const r = await render(scene("null.x;"));
    assert.equal(r.status, 1);
    assert.ok(r.stderr.startsWith("render: "), r.stderr);
    assert.ok(r.stderr.includes(path.basename(r.file)), r.stderr);
  });

  test("a scene with collisions writes no JPEG and starts no browser", async () => {
    const r = await render(ON_A_LINE, ".jpg", { CHROME: path.join(dir, "no-such-chrome") });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /labels collide/);
    assert.ok(!fs.existsSync(r.out));
  });

  test("a missing scene file", async () => {
    const r = await run("render.mjs", [path.join(dir, "missing.mjs"), path.join(dir, "x.svg")]);
    assert.equal(r.status, 1);
    assert.match(r.stderr, /cannot read .*missing\.mjs/);
  });

  test("a command line it cannot use exits 2 with the usage", async () => {
    for (const args of [[], ["a.mjs"], ["a.mjs", "b.jpg", "c"], ["a.mjs", "b.png"], ["a.mjs", "b.jpg", "--scale", "0"], ["a.mjs", "b.jpg", "--scale", "big"], ["a.mjs", "b.jpg", "--nope"]]) {
      const { status, stderr } = await run("render.mjs", args);
      assert.equal(status, 2, args.join(" "));
      assert.match(stderr, /usage: node render\.mjs SCENE\.mjs OUT\.jpg\|OUT\.svg/);
    }
  });
});

describe("pile", () => {
  const P = iso([0, 0], 10);
  const counts = (cells) => {
    const g = pile(P, cells);
    return [g.faces.top.length, g.faces.i.length, g.faces.j.length, g.outline.length, g.cells.length];
  };

  test("shows only what is visible", () => {
    assert.deepEqual(counts([[0, 0, 0]]), [1, 1, 1, 9, 0], "one cell");
    assert.deepEqual(counts([[0, 0, 0], [1, 0, 0]]), [2, 1, 2, 12, 2], "a row of two");
    const cube = [];
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) cube.push([i, j, k]);
    assert.deepEqual(counts(cube), [4, 4, 4, 18, 12], "a 2 by 2 by 2 cube");
    assert.deepEqual(counts([[0, 0, 0], [1, 1, 1]]), [1, 1, 1, 9, 0], "a cell hidden behind another");
  });
});
