/* Finds a place for the name of a room on the plan where it covers the least furniture and no swinging door.
   labelSpot: The middle of the best place for a label of the given size inside one of the free rectangles of
   a room.
   cost: The distance counts a little, so that the name stays in the middle of an empty room; a small room is
   a last choice for an L-shaped one. */
export interface Box { x: number; y: number; w: number; h: number }

const overlap = (a: Box, b: Box) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

export function labelSpot(spaces: Box[], size: { w: number; h: number }, things: Box[], doors: Box[]): [x: number, y: number] {
  let best: { cost: number; spot: [number, number] } | undefined;
  for (const space of spaces) {
    const [cx, cy] = [space.x + space.w / 2, space.y + space.h / 2];
    const [rx, ry] = [Math.max(0, (space.w - size.w) / 2 - 0.2), Math.max(0, (space.h - size.h) / 2 - 0.2)];
    for (let i = -8; i <= 8; i += 1) for (let j = -8; j <= 8; j += 1) {
      const [x, y] = [cx + (rx * i) / 8, cy + (ry * j) / 8];
      const label = { x: x - size.w / 2, y: y - size.h / 2, ...size };
      const covered = (list: Box[], weight: number) => list.reduce((sum, box) => sum + overlap(label, box) * weight, 0);
      const cost = covered(things, 3) + covered(doors, 5) + Math.hypot(x - cx, y - cy) * 0.08 + Math.max(0, size.w - space.w) * 4 + Math.max(0, size.h - space.h) * 4;
      if (!best || cost < best.cost - 1e-9) best = { cost, spot: [x, y] };
    }
  }
  return best!.spot;
}
