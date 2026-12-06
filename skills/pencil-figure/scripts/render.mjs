// Draws a pencil figure scene and writes it as a JPEG, or as the SVG it is drawn from.
//
//     node render.mjs SCENE.mjs OUT.jpg [--scale N]
//     node render.mjs SCENE.mjs OUT.svg
//
// A scene is an ES module (see assets/template.mjs):
//
//     export const seed = 202;               a whole number; fixes every wobble, so a re-run is identical
//     export const size = [1200, 630];       optional sheet size; 960 by 720 when absent
//     export default function draw(s, kit)   draws on the sheet `s` with the grades and helpers in `kit`
//
// The run stops, with the reason on stderr and nothing written, if the scene does not load, is
// not a scene, throws, draws lettering below the sheet's floor, or leaves a label touching a
// stroke, another label or the sheet edge.
//
// The JPEG is the SVG drawn as an image onto a CPU canvas in headless Chrome, at --scale times the
// sheet (1.5 by default, from 0.5 to 4), quality 0.9. A page screenshot alternates between two
// rasterizations of the filters, and the canvas does not, so a re-run writes the same bytes. It is
// a JPEG because the paper grain is noise in every pixel: about 3 MB as a PNG, about 0.3 MB so.
// An .svg needs no Chrome. Chrome is found through $CHROME, then the usual app paths and PATH names.
// Exit codes: 0 written, 1 failed, 2 usage.
//
// Stdlib only (Node >= 22).

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { evaluateInChrome, Failure, findChrome } from "./chrome.mjs";
import * as kit from "./pencil-kit.mjs";

const USAGE = "usage: node render.mjs SCENE.mjs OUT.jpg|OUT.svg [--scale N]\n";
const JPEG_URL = "data:image/jpeg;base64,";
const JPEG_QUALITY = 0.9;

const show = (value) => (value === undefined ? "undefined" : JSON.stringify(value));
const count = (n) => n.toLocaleString("en-US");

/** Imports the scene, draws it and returns the sheet; throws a Failure for anything wrong with it. */
async function draw(scenePath) {
  if (!fs.existsSync(scenePath)) throw new Failure(`cannot read ${scenePath}`);
  const url = pathToFileURL(fs.realpathSync(scenePath)).href; // the real path is the one Node puts in stack traces
  let scene;
  try {
    scene = await import(url);
  } catch (err) {
    throw new Failure(`${scenePath} did not load: ${err.message}`);
  }
  const bad = [];
  if (!Number.isInteger(scene.seed) || scene.seed < 0 || scene.seed > 0xffffffff) bad.push(`seed must be a whole number from 0 to 4294967295, got ${show(scene.seed)}`);
  if (scene.size !== undefined && !(Array.isArray(scene.size) && scene.size.length === 2)) bad.push(`size must be [width, height], got ${show(scene.size)}`);
  if (typeof scene.default !== "function") bad.push("there is no default export function draw(s, kit)");
  if (bad.length) throw new Failure(`${scenePath} is not a scene:\n  ${bad.join("\n  ")}`);
  let sheet;
  try {
    const [width, height] = scene.size ?? [960, 720];
    sheet = kit.sheet(scene.seed, { width, height });
    await scene.default(sheet, kit);
  } catch (err) {
    const at = String(err.stack ?? "").split("\n").find((line) => line.includes(url));
    throw new Failure(`${scenePath}: ${err.message}${at ? `\n  ${at.trim()}` : ""}`);
  }
  const hits = sheet.collisions();
  if (hits.length) throw new Failure(`${scenePath}: labels collide\n  ${hits.join("\n  ")}`);
  return sheet;
}

/** The sheet's SVG as a JPEG of `scale` times its size. */
async function rasterize(svg, W, H, scale) {
  const w = Math.round(W * scale);
  const h = Math.round(H * scale);
  const sized = svg.replace(`width="${W}" height="${H}"`, `width="${w}" height="${h}"`); // the first match is the root element
  const page = `(async ({ svg, w, h, quality }) => {
    const img = new Image();
    img.src = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    await img.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    canvas.getContext("2d", { willReadFrequently: true }).drawImage(img, 0, 0, w, h);
    return canvas.toDataURL("image/jpeg", quality);
  })(${JSON.stringify({ svg: sized, w, h, quality: JPEG_QUALITY })})`;
  const url = await evaluateInChrome(findChrome(), page);
  if (typeof url !== "string" || !url.startsWith(JPEG_URL)) throw new Failure("chrome did not return a JPEG");
  return { jpg: Buffer.from(url.slice(JPEG_URL.length), "base64"), w, h };
}

async function main() {
  let values;
  let positionals;
  try {
    ({ values, positionals } = parseArgs({
      args: process.argv.slice(2),
      allowPositionals: true,
      options: { scale: { type: "string" }, help: { type: "boolean", short: "h" } },
    }));
  } catch (err) {
    process.stderr.write(`${err.message}\n${USAGE}`);
    process.exit(2);
  }
  if (values.help) {
    process.stdout.write(USAGE);
    return;
  }
  const scale = values.scale === undefined ? 1.5 : Number(values.scale);
  const ext = positionals.length === 2 ? path.extname(positionals[1]).toLowerCase() : "";
  if (positionals.length !== 2 || !(scale >= 0.5 && scale <= 4) || ![".jpg", ".jpeg", ".svg"].includes(ext)) {
    process.stderr.write(USAGE);
    process.exit(2);
  }
  const [scenePath, outPath] = positionals;

  try {
    const sheet = await draw(scenePath);
    const svg = sheet.svg();
    if (ext === ".svg") {
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      fs.writeFileSync(outPath, svg);
      process.stdout.write(`${outPath}: ${sheet.W}x${sheet.H} sheet, ${count(Buffer.byteLength(svg))} bytes\n`);
    } else {
      const { jpg, w, h } = await rasterize(svg, sheet.W, sheet.H, scale);
      fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
      fs.writeFileSync(outPath, jpg);
      process.stdout.write(`${outPath}: ${w}x${h} from a ${sheet.W}x${sheet.H} sheet, ${count(jpg.length)} bytes\n`);
    }
  } catch (err) {
    if (!(err instanceof Failure)) throw err;
    process.stderr.write(`render: ${err.message}\n`);
    process.exit(1);
  }
}

await main();
