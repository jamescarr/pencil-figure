# pencil-figure

Hero images that look like a page of an engineer's notebook: graphite on cream squared paper, with construction lines, hatching, dimensions, a formula and one mark in blue pencil. You write a small JavaScript module that draws on a sheet. A dependency-free Node script draws it with a seeded pencil, refuses labels that collide or are too small, and writes a JPEG through headless Chrome. It is packaged as the Agent Skill `pencil-figure`, so a coding agent can pick a figure for your text, draw it and look at the result.

![Pencil sketch on squared notebook paper of an isometric block of square cells bound by a blue strap, with three loose cells arriving along a dashed centre line.](docs/group-commit.jpg)

That is [`examples/group-commit.mjs`](skills/pencil-figure/examples/group-commit.mjs), the hero of [Earning the 201](https://james-carr.org/posts/2026-12-03-earning-the-201-group-commit-in-ankusa/). The figure stands for batching and names nothing.

## Figures

The skill ships ten finished scenes. An agent reads the one whose idea is closest to yours.

| Scene | Idea | Figure |
| --- | --- | --- |
| [`edge.mjs`](skills/pencil-figure/examples/edge.mjs) | Most arrivals are refused at the boundary and one passes | A wall in section with one slanted slot; parallel rays stop at its face and one blue ray goes through; a detail circle enlarges the slot |
| [`group-commit.mjs`](skills/pencil-figure/examples/group-commit.mjs) | Many small things sealed as one batch | An isometric block of square cells one row short, three loose cells arriving, one blue strap; a plan view |
| [`dispatch.mjs`](skills/pencil-figure/examples/dispatch.mjs) | Stations served in turn; waits that double | A dividing wheel with twelve stations, a blue arm on one, one struck through; a spiral whose turns double |
| [`sinks.mjs`](skills/pencil-figure/examples/sinks.mjs) | One input, many identical outputs | A trunk into a manifold with seven identical ports; one socket enlarged in section, in blue |
| [`pen.mjs`](skills/pencil-figure/examples/pen.mjs) | Items set aside and later returned | A main line with a siding that leaves and rejoins it, a rack of cells with one lifted out in blue; a pendulum |
| [`claim-check.mjs`](skills/pencil-figure/examples/claim-check.mjs) | The large thing stays and a small copy travels | A pantograph: a large cube and its small blue copy joined by projection lines through one centre |
| [`compactor.mjs`](skills/pencil-figure/examples/compactor.mjs) | Many loose pieces pressed into one block | A screw press over a stack of plates; beside it the same plates as one blue block |
| [`intake-log.mjs`](skills/pencil-figure/examples/intake-log.mjs) | Two copies kept the same | Two drums either side of a mirror axis, a blue parallelogram linkage tracing the same curve on both |
| [`tenants.mjs`](skills/pencil-figure/examples/tenants.mjs) | Each member has its own level and its own limit | Five graduated vessels beside a scale; one filled to the brim and running over in blue |
| [`supervision-tree.mjs`](skills/pencil-figure/examples/supervision-tree.mjs) | One failed part is replaced and the rest is left alone | A tree laid out on arcs, one branch dashed with its replacement in blue; a plumb line |

![Pencil sketch on squared notebook paper of a hatched wall in section with one slanted slot: parallel rays stop at the wall and a single blue ray passes through the slot, with a detail circle enlarging the slot.](docs/edge.jpg)

Refusal at the boundary: every ray but one stops at the face.

![Pencil sketch on squared notebook paper of a dividing wheel with twelve stations, a blue arm resting on one station and another station struck through, beside a spiral whose turns double.](docs/dispatch.jpg)

Taking turns, with waits that double.

![Pencil sketch on squared notebook paper of a tree drawn as a construction, each rank of nodes on its own arc, one branch dashed and its replacement drawn beside it in blue, with a plumb line down the trunk.](docs/supervision-tree.jpg)

One failed branch replaced, the rest of the tree left as it was.

### The starter

![Pencil sketch on squared notebook paper of a stepped block of cells with one blue strap and a loose cell arriving](docs/template.jpg)

![Pencil sketch on squared notebook paper of a stepped block of cells with one blue strap and a loose cell arriving, on a 1200 by 630 sheet](docs/template-wide.jpg)

The same scene on the default sheet and as a share card, by uncommenting `size` in [`assets/template.mjs`](skills/pencil-figure/assets/template.mjs).

## Install

### Any agent (npx skills)

```sh
# into the current project; prompts for which agents to install for
npx skills add jamescarr/pencil-figure

# globally, for one agent
npx skills add jamescarr/pencil-figure -g -a claude-code -y
```

`-a` also takes `codex`, `cursor`, `opencode`, `gemini-cli`, `github-copilot`, and so on, and installs into that agent's skills directory (`~/.claude/skills/`, `~/.agents/skills/`, `~/.cursor/skills/`, ...).

### Claude Code plugin

```sh
claude plugin marketplace add jamescarr/pencil-figure
claude plugin install pencil-figure@jamescarr-pencil-figure
```

The skill is then `/pencil-figure:pencil-figure`.

### omp

```sh
git clone https://github.com/jamescarr/pencil-figure ~/src/pencil-figure
ln -s ~/src/pencil-figure/skills/pencil-figure ~/.omp/agent/skills/pencil-figure
```

For one project only, `npx skills add jamescarr/pencil-figure` puts it in `.agents/skills/`, which omp loads.

### Manual

Clone as above, then symlink or `cp -r` `skills/pencil-figure` into `~/.claude/skills/`, `~/.agents/skills/` (Codex and other `.agents` based agents), or a project's `.claude/skills/` or `.agents/skills/`.

## Requirements

- Node >= 22. Nothing to install: the scripts have no dependencies.
- Chrome, Chromium, Brave or Edge for a JPEG. `CHROME` overrides the lookup. An SVG needs no browser.
- No network access.

## Use

Ask your agent for a figure ("a pencil hero for this post"). It follows `SKILL.md`: finds the idea and an object that behaves the same way, writes the scene, renders it and looks at the result.

By hand:

```sh
cp skills/pencil-figure/assets/template.mjs my-figure.mjs
node skills/pencil-figure/scripts/render.mjs my-figure.mjs my-figure.jpg
node skills/pencil-figure/scripts/render.mjs my-figure.mjs my-figure.svg   # no Chrome
```

`render.mjs` prints `my-figure.jpg: 1440x1080 from a 960x720 sheet, N bytes` and exits 1, with the reason and nothing written, if:

- the module does not load, has no whole-number `seed`, or has no default export function;
- `size` is not two whole numbers from 480 to 1440;
- `draw` throws;
- lettering is smaller than the sheet's floor, the sheet width divided by 60, or uses a character the faces lack;
- a label touches a stroke or another label, or comes within 12 units of the sheet edge. Each one is named, with the place.

The default sheet is 960 by 720 and the JPEG is 1.5 times that, 1440 by 1080. `--scale` (0.5 to 4) gives more or fewer pixels. `export const size = [1200, 630]` in a scene gives a share card; sides run from 480 to 1440. The scene contract, the pencil grades and the rules for a figure are in [`SKILL.md`](skills/pencil-figure/SKILL.md).

## Develop

```sh
node --test
```

The kit tests need nothing. The render tests drive Chrome and skip without one. CI validates the skill with the Agent Skills reference validator:

```sh
uvx --from skills-ref==0.1.1 agentskills validate skills/pencil-figure
```

```
.claude-plugin/        plugin and marketplace manifests
docs/                  the images above, outside the skill folder so `npx skills add` does not copy them into every agent
                       (a Claude Code plugin install caches the whole repository, images included)
skills/pencil-figure/
  SKILL.md             the skill
  assets/              template.mjs, the starter scene; hershey.json, the lettering, and HERSHEY.txt
  examples/            ten finished scenes
  scripts/             render.mjs, pencil-kit.mjs and chrome.mjs
tests/
```

## Lettering

The lettering is traced from the Hershey fonts. `assets/hershey.json` holds three of them (Sans 1-stroke, Script 1-stroke and Greek 1-stroke), taken from version 2.0.0 of the [hersheytext](https://github.com/techninja/hersheytextjs) package, whose JSON font data is in the public domain.

The Hershey fonts were originally created by Dr. A. V. Hershey while working at the U. S. National Bureau of Standards.

The format of the font data was originally created by James Hurt, Cognition, Inc.

## License

MIT
