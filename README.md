# Enhanced Wall Height

> **Replaced by Wall Profile. This is the final release.**
> Install [Wall Profile](https://github.com/Jarminatorx/wall-profile) with this Manifest URL:
>
> ```
> https://github.com/Jarminatorx/wall-profile/releases/latest/download/module.json
> ```
>
> Wall Profile replaces both Wall Height and Enhanced Wall Height, so disable both. It does not read their saved heights: walls load at full height until you set them again. Back up your world first.

Vision that respects wall heights the way real walls do, on top of [Wall Height](https://github.com/theripper93/wall-height). FoundryVTT V14.

## What it does

**Seeing under raised walls.** A wall whose bottom is above the floor blocks a token whose eye is inside the wall's height band (Wall Height's rule). Looking under it, the token now sees the floor beyond, out to where its line of sight under the wall meets the floor. That is further the closer the eye is to the wall's bottom: a wall 200 px away with its bottom at 10 ft, seen from an eye at 16 ft, uncovers the floor out to 200 × 16 / 6 ≈ 533 px. This is Foundry's real line of sight, so tokens over there are seen too.

- An eye below the wall's bottom or above its top: Wall Height's own result (it sees under or over).
- An eye exactly at the bottom: Wall Height's own result (the wall blocks).
- Floor: the level's base (see Floors).
- Only token sight. Movement, lights and sound stay as Wall Height has them.
- Proximity and Reverse Proximity sight walls follow the same rules wherever they block that token (Foundry's own threshold test); where they let it see through, nothing changes. Limited (glass) walls stay Wall Height's.
- Slow Doors' door walls: seeing under them is Slow Doors' own (in every state); strips and token hiding are still this module's, except for a door Penumbra Wall Murals shadows itself for that token.

**Shadow strips behind walls lower than the eye.** Looking over a low wall, the floor just behind it is hidden, out to where the line of sight over its top comes down to the floor: (eye − floor) / (eye − top) times the wall's distance. A 6 ft eye over a 3 ft wall loses the floor out to twice the wall's distance; from 50 ft up, a thin band. Over a raised partition seen from above, the floor shows under it, then the hidden band behind it.

- The strips are cut out of each token's vision as it's drawn: they look like Foundry's fog (dimmed if explored, dark if not) and aren't explored. Another token that sees that floor still sees it.
- Tokens are hidden when their whole height is behind a wall: in a strip unless their top (Wall Height's token height, which is also its eye) rises above the line of sight over the wall, and floating behind a raised wall unless they show under or over it. With Alternative Token Visibility active, which tokens are seen is left to it.

**Tokens over walls.** A token whose top rises above the line of sight over a wall is seen, and drawn above the fog of the strip it stands in: its own art (by its alpha) shows, never explored, the floor around it stays hidden. Tokens are fully seen or fully hidden.

**Floors.** The floor is the base elevation of the level the token's sight is on (the sweep's own level, not the level you're viewing; 0 without levels). Slow Doors follows the same rule. Heightmaps' terrain later.

**Wall heights from the canvas.** On the walls layer, hover a wall: Shift + wheel raises or lowers its Wall Top, Alt (Option) + wheel its Wall Bottom, one unit a notch. Hovering one of several selected walls changes them all. Wall Height's numbers follow at once, and the change is saved when the wheel stops.

**The wall's window.** With a wall's window open, the wall stays live on the canvas (drag its points, see its numbers), and each change in the window is saved as you make it.

## When it applies

Only where Wall Height applies heights: Wall Height active and the scene's Advanced Vision on (its default). Anywhere else, Foundry's own vision, untouched.

## Settings

- **Enhanced Wall Height** (world): on by default. Off: Wall Height's own vision.
- **Quality** (client): High (default), Medium, Low. Lower levels draw strips coarser (rougher edges, no slivers thinner than a few pixels) for slower computers; strips still update every time a token's sight changes, and nothing a player can make out changes.
- **Show Height Outlines** (client): Off, My tokens, or Every token (GM). Outlines shadow strips (orange) and the walls a token sees under (cyan). Every token works out vision for tokens that aren't seeing for you, just for this view, and draws theirs fainter.
- **Lean Over Low Walls** (world): on by default. Strips behind low walls (and token hiding) are worked out from the edge of the token nearest each wall, less **Lean Inset** (world, 0.5 ft), as if leaning over.
- **Lean Range** (world): 20 ft. The lean fades out by this distance from the wall.
- **Eye Height From Token Depth** (world): on. A token's eye height follows its Z size (Z 2: just under 10 ft), for every module that reads `losHeight`.
- **Scroll Wall Heights** (client): on by default. Shift / Alt + wheel over a wall changes its top / bottom.
- **Live Wall Points** (client): on by default. With a wall's configuration window open, the wall stays on the canvas, so its points can be dragged and Wall Height's numbers stay on it; the window's changes show once saved. Off: Foundry's preview copy (shows unsaved changes, no dragging), with Wall Height's numbers added to it.
- **Apply Wall Changes Immediately** (client): on by default. Each change in a wall's window is saved as it's made. Stands aside while Slow Doors' setting of the same name is on.
- **Debug Logging** (client).

## Works with

- **Wall Height** (recommended; without it nothing changes).
- **libWrapper** (recommended; needed to change line of sight).
- **Alternative Token Visibility** (not needed): if active, it decides which tokens are seen; this module then only shapes vision and fog.
- **Slow Doors**: its door pieces (open leaves, sliding panels) and lintels (the wall above or below a doorway while the door is open or moving) throw shadow strips like walls, worked out again every frame a door moves (`slowDoors.edgesChanged`). Reveal funnels and light-only copies stay Slow Doors' own, as do seeing under pieces and lintels and whether they block sight. Seeing under a door wall itself is left to Slow Doors when it reports that it manages that wall (`managesWall`), so doors look the same with or without this module.
- **Penumbra**: its light-only edges (`edge.heightBounds`) are left alone.
- **Heightmaps**: its terrain sight edges are left alone.

## API

`game.modules.get("enhanced-wall-height").api`:

- `heightsApply(scene?)`: whether Wall Height's heights apply in the scene.
- `pushFactor(eye, floor, h)`: k = (eye − floor) / (eye − h), or null.
- `sweepEye(polygon)`, `seeUnder(polygon)`: diagnostics on a sight polygon.
- `sourceInfo(visionSource)`: the low walls a token looks over (with their strips' push factors).
- `tokenHidden(visionSource, token, point)`: whether a token at a point is hidden behind a low wall.
- `measureStrips(visionSource, quality?)`: a token's strips worked out fresh, timed (benchmarks).
- `setBypass(on)`: this module off on this client only, nothing saved (benchmarks).

## How it works

Seeing under: a libWrapper WRAPPER on `ClockwiseSweepPolygon#_identifyEdges` (it always calls through). For a token's sight sweep, each wall Wall Height kept for that eye whose bottom is above the floor is swapped, in that sweep only, for its line pushed away from the token by k = (eye − floor) / (eye − bottom). The crossings with the sweep's other edges are worked out again on the sweep's own copies of the edges. Nothing is placed in `canvas.edges`, so a sweep that skipped this would look like plain Wall Height, never worse.

Strips: a WRAPPER on `CanvasVisibility#refreshVisibility`. While it runs, `vision.sight` and `vision.light.mask` draw each token's shape minus its strips instead of the whole shape (cut with Foundry's ClipperLib, in slices around the eye; cached per line of sight). Fog commits from those same graphics. Anything unexpected draws the shape as it was. Tokens: a WRAPPER on `DetectionMode#_testLOS` (not registered with Alternative Token Visibility active).

## Tests

`node test/run-all.mjs` (Foundry stubbed, plain Node). `node test/bench.mjs` for speed. In Foundry: `macros/test-scene.js` builds a small test scene, `macros/stress-scene.js` one with thousands of walls, and `macros/benchmark.js` times the module on the selected token (read-only).

## Installing

In Foundry VTT (v14), go to **Add-on Modules → Install Module**, paste this into **Manifest URL** and click **Install**:

```
https://github.com/Jarminatorx/enhanced-wall-height/releases/latest/download/module.json
```

## Licence

MIT. See [LICENSE](LICENSE).
