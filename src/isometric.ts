// Logical pixels in the 800 × 640 street. See ART_GUIDE.md.
export const slope = 1 / 2;
export type Point = [number, number];
export function project(front: number, depth: number, height = 0): Point {
  return [front + depth, (front - depth) * slope - height];
}

export const kiosk = {
  left: -112,
  right: 64,
  depth: 64,
  counter: 36,
  eave: 102,
  ridge: 146,
  overhang: 8,
} as const;

export const carts = {
  1: { left: -64, right: 36, depth: 32, counter: 36, eave: 92, overhang: 4 },
  2: { left: -92, right: 56, depth: 40, counter: 36, eave: 92, overhang: 4 },
};
export type Level = 1 | 2 | 3;

export function footprint(
  left: number,
  right: number,
  depth: number,
  height = 0,
) {
  return [
    project(left, 0, height),
    project(right, 0, height),
    project(right, depth, height),
    project(left, depth, height),
  ];
}

// Optional art inspection overlay controlled by the debug panel.
export function drawGuide(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  level: Level,
  opacity: number,
  bounds: boolean,
) {
  c.save();
  c.translate(x, y);
  const edge = (a: Point, b: Point, color: string, weight = 1) => {
    c.strokeStyle = color;
    c.lineWidth = weight;
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
  };
  const front = "#ffb330",
    side = "#53ffff",
    up = "#fff";
  for (let n = -1200; n <= 1200; n += 16) {
    c.globalAlpha = opacity * (n % 64 === 0 ? 0.85 : 0.31);
    edge(project(-1200, n), project(1200, n), front);
    edge(project(n, -1200), project(n, 1200), side);
  }
  c.globalAlpha = Math.min(1, opacity * 1.6);
  if (bounds) {
    const { left, right, depth, eave } = level === 3 ? kiosk : carts[level];
    const ground = footprint(left, right, depth);
    const top = footprint(left, right, depth, eave);
    for (const plane of [ground, top]) {
      edge(plane[0], plane[1], front, 2);
      edge(plane[1], plane[2], side, 2);
    }
    for (const i of [0, 1, 2]) edge(ground[i], top[i], up);
    for (const [u, v] of ground.slice(0, 3)) {
      c.fillStyle = up;
      c.fillRect(u - 2, v - 2, 5, 5);
    }
  }
  c.restore();
}

// The near touchline, goal and center markings all use the street axes.
export const pitch = {
  origin: [232, 198] as Point,
  width: 310,
  halfway: 358,
  goalWidth: 80,
  goalHeight: 64,
  netDepth: 22,
};
export function courtPoint(along: number, across: number, z = 0): Point {
  const [x, y] = project(along, across, z);
  return [pitch.origin[0] + x, pitch.origin[1] + y];
}

// All segments terminate at shared pivots. The opening faces the queue.
export const rearLeft = courtPoint(-32, -28);
export const gate = { left: courtPoint(180, -28), right: courtPoint(238, -28) };
// The fence is a single run behind the stall, independent of stall size.
export const railEnd = courtPoint(602, -28);
export const fenceLane = gate.right[1] - gate.right[0] * slope;
