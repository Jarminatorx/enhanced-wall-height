// 0.6.7: a wall with no strip of ours (a mural, glass) still counts for the lean.
import { createRequire } from "node:module";
import { Token, wall, wallEdge, ok, near, done } from "./stubs.mjs";
globalThis.ClipperLib = createRequire(import.meta.url)("clipper-lib");
const S = await import("../shadow-strips.js");
canvas.dimensions = { size: 100, distance: 5 };
const token = Object.assign(new Token(19.5, 0), { id: "t", w: 100, h: 100 });
function lean(edges, x) {
  const los = { origin: { x, y: 620 }, getBounds: () => ({ x: -3000, y: -3000, width: 6000, height: 6000 }), level: { id: `L${Math.random()}`, elevation: { base: 0 } }, edges: new Set(), config: {} };
  los.level.edges = { getEdges: () => new Set(edges) };
  return S.sourceInfo({ object: token, los, shape: { points: [] }, light: { points: [] }, hasActiveLayer: true }).lean.y;
}
const left = wallEdge(wall("L", 0, 12), 200, 500, 550, 500), right = wallEdge(wall("R", 0, 12), 950, 500, 1300, 500);
const mural = wallEdge(wall("M", 1, 11), 550, 500, 950, 500, { sight: 0, move: 20 });   // Murals sets sight None
const ys = [];
for (let x = 300; x <= 1200; x += 50) ys.push(lean([left, mural, right], x));
ok(Math.max(...ys) - Math.min(...ys) < 1e-6, "a mural (sight None) in a run of plain walls: the lean stays the same all along");
const gap = [];
for (let x = 300; x <= 1200; x += 50) gap.push(lean([left, right], x));
ok(Math.max(...gap) - Math.min(...gap) > 1, "(with a real gap there, it does change)");
const ghost = wallEdge(wall("G", 0, 12), 550, 500, 950, 500, { sight: 0, move: 0 });
ok(near(lean([left, ghost, right], 750), lean([left, right], 750)), "a wall that stops nothing doesn't count");
done();
