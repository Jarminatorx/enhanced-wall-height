// 0.6.8: wall heights remembered per wall, read again when its flags change.
import { wall, ok, done } from "./stubs.mjs";
const B = await import("../wall-bounds.js");
const w = wall("W", 0, 12);
const doc = w.document ?? w;
const a = B.getWallBounds(w);
ok(B.getWallBounds(w) === a, "the same wall twice: remembered, not read again");
doc.flags["wall-height"].top = 20;
ok(B.getWallBounds(w).top === 20, "after its height changes: the new height");
B.forgetWallBounds();
ok(B.getWallBounds(w).top === 20, "after forgetting: read again, same answer");

// A rebuilt line of sight with nothing changed reuses the strips; a move or a wall change doesn't.
const { createRequire } = await import("node:module");
globalThis.ClipperLib = createRequire(import.meta.url)("clipper-lib");
const { Token, wallEdge } = await import("./stubs.mjs");
const S = await import("../shadow-strips.js");
canvas.dimensions = { size: 100, distance: 5 };
const token = Object.assign(new Token(19.5, 0), { id: "t", w: 100, h: 100 });
const low = wallEdge(wall("L", 0, 12), 200, 500, 800, 500);
const level = { id: "L1", elevation: { base: 0 }, edges: { getEdges: () => new Set([low]) } };
const info = x => S.sourceInfo({ object: token, los: { origin: { x, y: 620 }, getBounds: () => ({ x: -3000, y: -3000, width: 6000, height: 6000 }), level, edges: new Set(), config: {} }, shape: { points: [] }, light: { points: [] } });
const first = info(500);
ok(first && info(500) === first, "same place, new line of sight: strips reused");
ok(info(510) !== first, "moved: worked out again");
const here = info(510);
S.wallsChanged();
ok(info(510) !== here, "a wall changed: worked out again");
done();
