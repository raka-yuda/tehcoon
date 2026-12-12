import type { Point } from "./isometric";
export type Brush = CanvasRenderingContext2D;

export const ink = "#321e23",
  dark = "#073b3c",
  gold = "#ffbf50",
  cream = "#fff2bd";
export function shape(
  c: Brush,
  points: Point[],
  color: string,
  stroke?: string,
) {
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.closePath();
  c.fillStyle = color;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}
export function line(c: Brush, a: Point, b: Point, color: string, width = 1) {
  c.beginPath();
  c.moveTo(...a);
  c.lineTo(...b);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
  c.lineWidth = 1;
}
export function rect(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

export function vendor(c: Brush, cart: HTMLImageElement, point: Point) {
  c.save();
  c.translate(...point);
  c.scale(0.165, 0.165);
  c.translate(-849, -579);
  c.clip(
    new Path2D(
      "M763 562 L780 534 L795 486 L816 455 V380 L876 384 L898 408 L881 451 L917 476 L937 520 L925 553 L886 598 L854 593 L850 570 L814 559 L786 575 Z",
    ),
  );
  c.drawImage(cart, 0, 0);
  c.restore();
}

// Keep the lid, tap, nested rims and highlights from the original gerobak.
// Clip each prop separately so its base can sit on the new counter plane.
export function teaSet(
  c: Brush,
  cart: HTMLImageElement,
  jar: Point,
  cups: Point,
) {
  const prop = (
    point: Point,
    x: number,
    y: number,
    scale: number,
    outline: string,
  ) => {
    c.save();
    c.translate(...point);
    c.scale(scale, scale);
    c.translate(-x, -y);
    c.clip(new Path2D(outline));
    c.drawImage(cart, 0, 0);
    c.restore();
  };
  prop(
    jar,
    625,
    533,
    0.175,
    "M555 522V374L566 354L591 337L598 322L615 316L630 324L633 336L665 346L684 367L691 383V521L676 538L659 543L624 540L612 538L596 539L591 531L566 529Z",
  );
  prop(
    cups,
    730,
    559,
    0.195,
    "M678 550V532L693 522V460L698 450V430L706 418H728L741 425V447L760 450L768 461V479L771 485V522L780 528L783 543L745 573Z",
  );
}
