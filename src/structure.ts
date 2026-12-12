import { project, type Point } from "./isometric";
import { line, shape, type Brush } from "./drawing";

export type Projection = (u: number, v: number, h?: number) => Point;
export function origin(x: number, y: number): Projection {
  return (u, v, h = 0) => {
    const [dx, dy] = project(u, v, h);
    return [x + dx, y + dy];
  };
}

export function plane(
  p: Projection,
  u: number,
  v: number,
  w: number,
  d: number,
  z: number,
) {
  return [p(u, v, z), p(u + w, v, z), p(u + w, v + d, z), p(u, v + d, z)];
}

// Solid blocks on the street grid, with independent shading for the two
// vertical faces, a horizontal top and a sunlit edge.
export function block(
  c: Brush,
  p: Projection,
  u: number,
  v: number,
  w: number,
  d: number,
  bottom: number,
  top: number,
  colors: readonly [string, string, string],
  ink: string,
) {
  const [a, b, e] = plane(p, u, v, w, d, bottom);
  const cap = plane(p, u, v, w, d, top);
  shape(c, [a, b, cap[1], cap[0]], colors[0], ink);
  shape(c, [b, e, cap[2], cap[1]], colors[1], ink);
  shape(c, cap, colors[2], ink);
  line(c, cap[0], cap[1], "#ffffe885");
}
