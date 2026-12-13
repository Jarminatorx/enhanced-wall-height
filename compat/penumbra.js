// compat/penumbra.js — the only file that knows Penumbra's edge convention.
// Light-only edges carrying edge.heightBounds = { bottom, top } belong to
// Penumbra (the shared contract with Slow Doors); Enhanced Wall Height never
// touches them.

export function ownsEdge(edge) {
  return !!edge && edge.heightBounds !== undefined && edge.heightBounds !== null;
}
