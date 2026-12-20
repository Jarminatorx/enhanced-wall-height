// Enhanced Wall Height — profile (script macro; select ONE token with vision first).
// Read-only: changes nothing in the scene or settings. Splits the time Enhanced
// Wall Height adds when a token's sight is rebuilt into its parts, on your
// scene and computer, and copies the table to the clipboard.
(async () => {
  const ID = "enhanced-wall-height";
  const api = game.modules.get(ID)?.api;
  const token = canvas.tokens.controlled[0];
  const source = token?.vision;
  if (!api || !source?.los) return ui.notifications.warn("Profile: select one token with vision (Enhanced Wall Height active).");
  const mod = p => import(foundry.utils.getRoute(`modules/${ID}/${p}`));
  const [S, L] = await Promise.all([mod("shadow-strips.js"), mod("lean.js")]);
  const Poly = CONFIG.Canvas.polygonBackends.sight;
  const Edge = foundry.canvas.geometry?.edges?.Edge ?? source.los.edges?.values().next().value?.constructor;
  const N = 20;
  const time = fn => { fn(); const t0 = performance.now(); for (let i = 0; i < N; i++) fn(); return (performance.now() - t0) / N; };
  const ms = v => `${v.toFixed(2)} ms`;
  const rows = [];
  const add = (what, t, note = "") => rows.push([what, typeof t === "number" ? ms(t) : t, note]);
  const sweep = () => Poly.create(source.los.origin, { ...source.los.config });

  // Count / time Foundry's crossing work done for EWH's pushed walls (restored after).
  const counts = { relinkAll: 0, relinkAllMs: 0, record: 0, recordMs: 0, rays: 0 };
  const origAll = Edge?.identifyEdgeIntersections, origRec = Edge?.prototype?.recordIntersections;
  const origTest = Poly.testCollision;
  const patch = () => {
    if (origAll) Edge.identifyEdgeIntersections = function (...a) { const t = performance.now(); try { return origAll.apply(this, a); } finally { counts.relinkAll++; counts.relinkAllMs += performance.now() - t; } };
    if (origRec) Edge.prototype.recordIntersections = function (...a) { const t = performance.now(); try { return origRec.apply(this, a); } finally { counts.record++; counts.recordMs += performance.now() - t; } };
    Poly.testCollision = function (...a) { counts.rays++; return origTest.apply(this, a); };
  };
  const unpatch = () => {
    if (origAll) Edge.identifyEdgeIntersections = origAll;
    if (origRec) Edge.prototype.recordIntersections = origRec;
    Poly.testCollision = origTest;
  };
  try {
    // 1. The sight sweep, with and without EWH (this client only).
    api.setBypass(true); const off = time(sweep);
    api.setBypass(false); const on = time(sweep);
    const poly = sweep();
    const edges = poly.edges?.size ?? 0;
    const pushed = [...(poly.edges ?? [])].filter(e => e?.ewhPushed).length;
    add("Sight sweep, Foundry + Wall Height", off, `${canvas.walls.placeables.length} walls in scene, ${edges} in this sweep`);
    add("Sight sweep, with EWH", on, `+${(on - off).toFixed(2)} ms; ${pushed} walls pushed (seen under)`);
    // 1a. Of that, Foundry re-working crossings for the pushed walls.
    for (const k in counts) counts[k] = 0;
    patch(); for (let i = 0; i < N; i++) sweep(); unpatch();
    add("  of which: re-working crossings", (counts.relinkAllMs + counts.recordMs) / N,
      `${(counts.relinkAll / N).toFixed(1)} full, ${Math.round(counts.record / N)} single per sweep`);

    // 2. Shadow strips: finding low walls, lean, cutting the vision.
    const info = (() => { S.measureStrips(source); return S.sourceInfo(source); })();
    const findWalls = time(() => { S.measureStrips(source, "low"); });   // includes a quick cut
    add("Strips: low walls found + cut (Low)", findWalls, info ? `${info.walls.length} low walls, ${info.overhead.length} raised` : "heights don't apply here");
    if (info) {
      const reach = L.leanReach(token);
      const lean = time(() => L.eyeLeanPoint(info.o, info.walls, reach));
      add("  of which: Lean point", lean, reach > 0 ? `${info.walls.length} walls blended` : "Lean off or no width");
      const quads = S.stripQuads(info, 0);
      const cut = time(() => S.cutPolygon(source.shape.points, quads, info.o));
      add("Strips: cutting the vision (High)", cut * 2, `${quads.length} strips × 2 shapes (sight + light), ${source.shape.points.length / 2} shape points`);
    }

    // 3. Hidden-token tests (every other token).
    const others = canvas.tokens.placeables.filter(t => t !== token);
    const vis = () => { for (const t of others) void t.isVisible; };
    for (const k in counts) counts[k] = 0;
    api.setBypass(true); const visOff = time(vis);
    api.setBypass(false);
    patch(); const visOn = time(vis); unpatch();
    add(`Token visibility, ${others.length} tokens`, visOn, `${visOff.toFixed(2)} ms without; ${Math.round(counts.rays / (N + 1))} sight rays each time`);

    // 3b. The whole rebuild Foundry does on select / move / door (all vision, all tokens).
    const full = () => { canvas.perception.update({ initializeVision: true, refreshVision: true }); canvas.perception.applyRenderFlags(); };
    api.setBypass(true); const fullOff = time(full);
    api.setBypass(false); const fullOn = time(full);
    add("WHOLE rebuild, as on select/move", fullOn, `${fullOff.toFixed(2)} ms without (+${(fullOn - fullOff).toFixed(2)})`);

    // 4. Redraw of the vision (strips cached) and Live wall points (window only).
    add("Vision redraw (cached strips)", time(() => canvas.visibility.refreshVisibility()));
    add("Live wall points", "0", "only works while a wall's window is open");
  } finally {
    unpatch();
    api.setBypass(false);
    canvas.perception.update({ refreshVision: true });
  }
  const sightRange = source.data?.radius ?? source.radius;
  const text = `EWH profile (v${game.modules.get(ID).version}), token "${token.name}", sight range ${Number.isFinite(sightRange) ? Math.round(sightRange) + " px" : "unlimited"}\n`
    + rows.map(r => r.join(" | ")).join("\n");
  console.log(text);
  try { await navigator.clipboard.writeText(text); ui.notifications.info("EWH profile copied to the clipboard."); } catch { ui.notifications.info("EWH profile: see the console (F12)."); }
  foundry.applications.api.DialogV2.prompt({ window: { title: "Enhanced Wall Height profile" }, position: { width: 640 },
    content: `<table>${rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table>` });
})();
