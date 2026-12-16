// 0.6.6: walking along a straight run of low walls, the lean doesn't change.
import { ok, near, done } from "./stubs.mjs";
const L = await import("../lean.js");
canvas.dimensions = { size: 100, distance: 5 };
const walls = [[200, 550], [550, 950], [950, 1300]].map(([x0, x1]) => ({ a: { x: x0, y: 500 }, b: { x: x1, y: 500 } }));
const ys = [];
for (let x = 300; x <= 1200; x += 25) ys.push(L.eyeLeanPoint({ x, y: 620 }, walls, 40).y);
ok(Math.max(...ys) - Math.min(...ys) < 1e-9, "the same lean everywhere along the run (no dip at the corners)");
ok(ys[0] < 620 - 20, "and it leans toward the walls");
const xs = [];
for (let x = 300; x <= 1200; x += 25) xs.push(L.eyeLeanPoint({ x, y: 620 }, walls, 40).x - x);
ok(xs.every(d => Math.abs(d) < 1e-9), "straight toward them, never sideways");
// An L corner: the lean points between the two walls
const corner = [{ a: { x: 0, y: 100 }, b: { x: 400, y: 100 } }, { a: { x: 100, y: 0 }, b: { x: 100, y: 400 } }];
const p = L.eyeLeanPoint({ x: 180, y: 180 }, corner, 40);
ok(p.x < 180 && p.y < 180 && near(p.x, p.y), "into an L corner: toward both, evenly");
ok(near(L.eyeLeanPoint({ x: 0, y: 0 }, [{ a: { x: -500, y: -60 }, b: { x: 500, y: -60 } }, { a: { x: -500, y: 60 }, b: { x: 500, y: 60 } }], 40).y, 0), "between two walls: no lean");
done();
