// 0.6.10: crossing a wall, the lean point moves smoothly (no jump to the other side).
import { ok, done } from "./stubs.mjs";
const L = await import("../lean.js");
canvas.dimensions = { size: 100, distance: 5 };
const walls = [{ a: { x: 0, y: 500 }, b: { x: 1000, y: 500 } }, { a: { x: 0, y: 580 }, b: { x: 1000, y: 580 } }];
let prev = null, jump = 0;
for (let y = 440; y <= 640; y += 1) {
  const p = L.eyeLeanPoint({ x: 500, y }, walls, 45);
  if (prev) jump = Math.max(jump, Math.hypot(p.x - prev.x, p.y - prev.y));
  prev = p;
}
ok(jump < 3, `walking across two walls 1 px at a time, the lean point never jumps (largest step ${jump.toFixed(2)} px)`);
const far = L.eyeLeanPoint({ x: 500, y: 400 }, walls, 45), before = 437.96875;
ok(Math.abs(far.y - before) < 1e-6, "away from the walls the lean is the same as before");
done();
