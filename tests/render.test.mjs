// render.mjs to JPEG, end to end. These drive a real Chrome and are skipped without one; the CHROME
// checks need none.

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { jpegSize, run, SKILL } from "./helpers.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "pencil-render-test-"));
let counter = 0;

after(() => fs.rmSync(dir, { recursive: true, force: true }));

const TEMPLATE = path.join(SKILL, "assets/template.mjs");
const SHARE_CARD = path.join(dir, "share-card.mjs");
fs.writeFileSync(SHARE_CARD, fs.readFileSync(TEMPLATE, "utf8").replace("// export const size", "export const size"));

async function render(scenePath, extra = [], env = {}) {
  const out = path.join(dir, `out${counter++}.jpg`);
  const result = await run("render.mjs", [scenePath, out, ...extra], env);
  return { ...result, out };
}

/** A real figure, not a blank canvas: 100 KB to 1 MB. */
function assertFigure(file) {
  const size = fs.statSync(file).size;
  assert.ok(size > 100_000 && size < 1_000_000, `${size} bytes`);
}

// one render tells us whether there is a Chrome, and is the result the first test checks
const good = await render(TEMPLATE);
const hasChrome = !/no Chrome or Chromium found/.test(good.stderr);
const chrome = { skip: !hasChrome && "no Chrome or Chromium found" };

describe("a sheet to JPEG", chrome, () => {
  test("the starter renders to a 1440 by 1080 JPEG", () => {
    assert.equal(good.status, 0, good.stderr);
    assert.match(good.stdout, /: 1440x1080 from a 960x720 sheet, [\d,]+ bytes/);
    const jpg = fs.readFileSync(good.out);
    assert.deepEqual([...jpg.subarray(0, 3)], [0xff, 0xd8, 0xff]);
    assert.deepEqual(jpegSize(jpg), [1440, 1080]);
    assertFigure(good.out);
  });

  test("--scale 1 gives the sheet's own size", async () => {
    const r = await render(TEMPLATE, ["--scale", "1"]);
    assert.equal(r.status, 0, r.stderr);
    assert.deepEqual(jpegSize(fs.readFileSync(r.out)), [960, 720]);
  });

  test("a 1200 by 630 sheet renders at 1800 by 945", async () => {
    const r = await render(SHARE_CARD);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /: 1800x945 from a 1200x630 sheet/);
    assert.deepEqual(jpegSize(fs.readFileSync(r.out)), [1800, 945]);
  });

  test("rendering twice writes the same bytes", async () => {
    const r = await render(TEMPLATE);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(fs.readFileSync(r.out).equals(fs.readFileSync(good.out)), "the second render differs from the first");
  });
});

describe("finding Chrome", () => {
  test("a CHROME that does not exist, or is not Chrome, fails with a reason", async () => {
    let r = await render(TEMPLATE, [], { CHROME: path.join(dir, "no-such-chrome") });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /CHROME points at .*no-such-chrome, which does not exist/);
    assert.ok(!fs.existsSync(r.out));
    r = await render(TEMPLATE, [], { CHROME: "/usr/bin/false" });
    assert.equal(r.status, 1);
    assert.match(r.stderr, /render: chrome exited with code 1/);
    assert.ok(!fs.existsSync(r.out));
  });
});

// every scene under examples/, so a new example is covered without touching this file
const EXAMPLES = fs.readdirSync(path.join(SKILL, "examples")).filter((f) => f.endsWith(".mjs")).sort();

describe("the examples", { ...chrome, concurrency: 2 }, () => {
  for (const file of EXAMPLES) {
    test(`examples/${file} renders to a 1440 by 1080 JPEG`, async () => {
      const r = await render(path.join(SKILL, "examples", file));
      assert.equal(r.status, 0, r.stderr);
      assert.deepEqual(jpegSize(fs.readFileSync(r.out)), [1440, 1080]);
      assertFigure(r.out);
    });
  }
});
