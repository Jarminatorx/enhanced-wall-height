// 0.6.4: the lean's fade on the API, for Wall Murals.
import { ok, near, done, settings } from "./stubs.mjs";
const L = await import("../lean.js");
canvas.dimensions = { size: 100, distance: 5 };   // 20 px a foot; range 20 ft = 400 px
const src = { los: { origin: { x: 0, y: 0 } } };
const at = y => L.leanShare(src, { x: -500, y }, { x: 500, y });
ok(near(at(0.001), 1, 1e-3) && near(at(200), 0.5) && at(400) === 0 && at(800) === 0, "1 at the wall, 0.5 at 10 ft, 0 from 20 ft");
settings.lean = false; ok(at(10) === 0, "Lean off: 0"); delete settings.lean;
settings.leanRange = 0; ok(at(800) === 1, "range 0 (no fade): 1"); delete settings.leanRange;
ok(L.leanShare({}, { x: 0, y: 0 }, { x: 1, y: 0 }) === 0, "no source position: 0");
const s = L.leanSettings();
ok(s.on === true && s.inset === 0.5 && s.range === 20, "settings: on, inset 0.5, range 20");
done();
