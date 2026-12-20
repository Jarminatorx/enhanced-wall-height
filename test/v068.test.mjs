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
done();
