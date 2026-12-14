import { type Brush, line, shape, rect } from "./drawing";
import { slope } from "./isometric";
import { block, plane } from "./structure";

import {
  drawFacade,
  officePoint as p,
  lobbyWidth as bay,
  paneWidth,
  pitch,
  bayCenter,
} from "./facade";

const center = bay / 2;
const depth = 36,
  height = 138,
  bays = 6,
  span = 29;
const inset = (bay - bays * span) / 2;
const ink = "#172537";
const trim = ["#849ab4", "#445373", "#c3d9e7"] as const;
const doorWidth = 32,
  doorHeight = 82;

function lobby(c: Brush) {
  c.save();
  c.translate(...p(0, 0));
  c.transform(1, slope, 0, 1, 0, 0);
  c.beginPath();
  c.rect(0, -132, bay, 132);
  c.clip();
  rect(c, 0, -132, bay, 132, ink);
  const glass = c.createLinearGradient(0, -121, 0, 0);
  glass.addColorStop(0, "#041326");
  glass.addColorStop(0.44, "#0b3052");
  glass.addColorStop(0.82, "#195684");
  glass.addColorStop(1, "#26668a");
  c.fillStyle = glass;
  c.fillRect(0, -126, bay, 126);

  // Reflections span the fixed panes and stop at the metalwork.
  for (let x = -85; x < bay; x += 52) {
    for (const [shift, w] of [
      [0, 14],
      [19, 3],
    ]) {
      const a = x + shift;
      shape(
        c,
        [
          [a, 0],
          [a + w, 0],
          [a + w + 95, -126],
          [a + 95, -126],
        ],
        "#66b1ec23",
      );
    }
  }
  // A narrow frosted band distinguishes the sidelights from the doors.
  rect(c, 0, -42, bay, 3, "#9ac6d882");
  rect(c, 0, -37, bay, 1, "#beeaff70");
  rect(c, 0, -10, bay, 10, "#5e6270");
  rect(c, 0, -10, bay, 2, "#dcd2c0");
  rect(c, 0, -8, bay, 6, "#a29997");
  rect(c, 0, -124, bay, 39, "#0b112d67");
  for (let x = 0; x < bay; x += paneWidth) {
    rect(c, x, -126, 4, 126, ink);
    rect(c, x + 1, -126, 1, 125, "#9caec0");
    rect(c, x + 2, -126, 1, 125, "#53617b");
  }

  // Brushed metal reveal around the opening. The head fits between the
  // jambs, and both leaves close at the middle of the facade.
  const left = center - doorWidth,
    right = center + doorWidth;
  rect(
    c,
    left - 5,
    -doorHeight - 7,
    doorWidth * 2 + 10,
    doorHeight + 7,
    "#0a1525",
  );
  for (const x of [left - 4, right]) {
    rect(c, x, -doorHeight - 6, 4, doorHeight + 6, "#738ca0");
    rect(c, x, -doorHeight - 6, 1, doorHeight + 6, "#e6e6d5");
  }
  rect(c, left, -doorHeight - 6, doorWidth * 2, 5, "#61788e");
  rect(c, left, -doorHeight - 6, doorWidth * 2, 1, "#e3e4db");
  for (const x of [left, center]) {
    const w = doorWidth - 4;
    c.fillStyle = glass;
    c.fillRect(x + 2, -doorHeight + 2, w, doorHeight - 7);
    shape(
      c,
      [
        [x + 2, -23],
        [x + 2 + w, -65],
        [x + 2 + w, -53],
        [x + 2, -11],
      ],
      "#8fcbed35",
    );
    shape(
      c,
      [
        [x + 2, -45],
        [x + 2 + w, -77],
        [x + 2 + w, -74],
        [x + 2, -42],
      ],
      "#8fcbed27",
    );
    rect(c, x + 2, -5, w, 4, "#9ba6aa");
    rect(c, x + 2, -5, w, 1, "#f4e4c4");
    for (const jamb of [x, x + doorWidth - 2]) {
      rect(c, jamb, -doorHeight, 1, doorHeight, "#becfda");
      rect(c, jamb + 1, -doorHeight, 1, doorHeight, "#4f677c");
    }
    const hinge = x === left ? left : right - 3;
    for (const h of [12, 70]) rect(c, hinge, -h, 3, 5, "#ced6d4");
  }
  for (const x of [center - 6, center + 6]) {
    rect(c, x - 2, -46, 5, 24, "#091629");
    rect(c, x - 1, -45, 3, 21, "#ae7331");
    rect(c, x - 1, -45, 1, 21, "#fff2c7");
    for (const h of [45, 26]) rect(c, x - 1, -h, 3, 2, "#ffcf78");
  }
  c.restore();
}

function canopy(c: Brush) {
  // Steel ledger seated against the lintel. Each rafter ends at the
  // same fascia and both outer rafters have a tension stay.
  block(c, p, inset, -3, bays * span, 3, height - 9, height + 2, trim, ink);
  block(c, p, inset, -depth, bays * span, depth, height - 7, height, trim, ink);
  for (let i = 0; i < bays; i++) {
    const u = inset + i * span;
    const pane = plane(p, u + 1, -depth + 2, span - 2, depth - 4, height);
    const tint = c.createLinearGradient(...pane[0], ...pane[2]);
    tint.addColorStop(0, "#599ec4");
    tint.addColorStop(0.64, "#195384");
    tint.addColorStop(1, "#08244c");
    c.beginPath();
    for (const pt of pane) c.lineTo(...pt);
    c.closePath();
    c.fillStyle = tint;
    c.fill();
    c.strokeStyle = "#314161";
    c.stroke();
    for (const v of [-26, -21, -10])
      shape(
        c,
        plane(p, u + 2, v, span - 4, v === -21 ? 5 : 2, height),
        "#a4e1ff3d",
      );
    line(c, p(u + 1, -depth + 2, height), p(u + 1, -2, height), "#efffff", 1.5);
    line(c, p(u, -depth, height), p(u, -depth, height - 7), "#485874");
    line(
      c,
      p(u + 1, -depth, height - 1),
      p(u + 1, -depth, height - 6),
      "#c8d5df",
    );
  }
  const end = bay - inset;
  line(c, p(inset, -depth, height), p(end, -depth, height), "#effaff", 1.8);
  line(c, p(end, -depth, height), p(end, 0, height), "#a5c7dc", 2);
  for (const u of [inset + span, end - span]) {
    const base = p(u, -depth + 2, height + 2);
    const top = p(u, -2, 156);
    block(c, p, u - 3, -2, 6, 2, 151, 160, trim, ink);
    line(c, top, base, "#122236", 3.5);
    line(c, top, base, "#dbe9e8", 1.3);
    block(c, p, u - 2, -depth + 1, 4, 4, height, height + 3, trim, ink);
  }
}

function planter(c: Brush, u: number, leaves: HTMLCanvasElement) {
  const v = -31,
    size = 18;
  const pot = ["#525b6b", "#353d51", "#657383"] as const;
  shape(c, plane(p, u + 4, v - 3, size + 5, size + 1, 0), "#39233655");
  block(c, p, u, v, size, size, 0, 22, pot, ink);
  line(c, p(u + 1, v, 1), p(u + 1, v, 21), "#9baebb");
  line(c, p(u, v, 20), p(u + size, v, 20), "#222b3e");
  block(c, p, u - 1, v - 1, size + 2, size + 2, 21, 24, pot, ink);
  shape(c, plane(p, u + 1, v + 1, size - 2, size - 2, 24), "#272d21");
  const [x, y] = p(u + 9, v + 9, 24);
  c.drawImage(leaves, x - 22, y - 49, 44, 54);
}

// Extract the complete palm silhouette from the neighboring office window
// before placing it at both soil centers. No old pot or sill comes with it.
function palm(c: Brush) {
  const leaves = document.createElement("canvas");
  leaves.width = 54;
  leaves.height = 66;
  const t = leaves.getContext("2d")!;
  const pixels = c.getImageData(263, 111, 54, 66);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const [r, g, b] = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
    const x = (i / 4) % 54,
      y = Math.floor(i / 216);
    const crown = Math.hypot(x - 27, y - 27);
    const outside =
      y >= 49
        ? Math.abs(x - 27) > 8 + (y - 49) * 0.55
        : crown > 26 || g < (crown - 21) * 27;
    if (outside || b > g * 0.88 || r > g * 1.24) pixels.data[i + 3] = 0;
  }
  t.putImageData(pixels, 0, 0);
  return leaves;
}

// Keep the street trees in front of the new façade, without the
// original windows between the branches.
function trees(c: Brush) {
  const layer = document.createElement("canvas");
  layer.width = 136;
  layer.height = 116;
  const g = layer.getContext("2d")!;
  const pixels = c.getImageData(0, 0, 136, 94);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const [r, g, b] = [pixels.data[i], pixels.data[i + 1], pixels.data[i + 2]];
    const x = (i / 4) % 136,
      y = Math.floor(i / (136 * 4));
    if (
      b > g * 0.9 ||
      r > 1.18 * g ||
      (x >= 94 && (y > 50 || r > g || b > g * 0.75))
    )
      pixels.data[i + 3] = 0;
  }
  g.putImageData(pixels, 0, 0);
  g.save();
  g.clip(
    new Path2D(
      "M0 0H109L114 6L104 15L95 18L87 23L89 30L102 34L114 23L123 24L129 37L119 40L111 39L99 44L93 39L83 45L75 54L75 68L103 80L103 93L62 113L0 82L0 30L23 36L28 40L24 29L8 27L0 26Z",
    ),
  );
  g.drawImage(c.canvas, 0, 0);
  g.restore();
  return layer;
}

export function drawEntrance(c: Brush) {
  const leaves = palm(c);
  const garden = trees(c);
  drawFacade(c);
  for (const i of [-2, -1, 2, 3]) planter(c, i * pitch + bayCenter - 9, leaves);
  // The back foot of the tree bed sits on the paving clear of the first pier.
  shape(
    c,
    [
      [25, 113],
      [67, 92],
      [78, 97],
      [36, 118],
    ],
    "#3320394e",
  );
  c.drawImage(garden, -36, 0);
  const matWidth = 88,
    matDepth = 48;
  const edge = center - matWidth / 2;
  shape(c, plane(p, edge, -matDepth, matWidth, matDepth, 0), "#364654", ink);
  shape(
    c,
    plane(p, edge + 2, -matDepth + 2, matWidth - 4, matDepth - 4, 0),
    "#48586a",
    "#96a1a4",
  );
  for (let i = 4; i < matDepth - 2; i += 3) {
    line(c, p(edge + 3, -i), p(edge + matWidth - 3, -i), "#18283a75");
  }
  shape(c, plane(p, inset, -depth, bays * span, depth, 0), "#16203d39");
  lobby(c);
  canopy(c);
  for (const u of [inset, bay - inset]) planter(c, u - 9, leaves);
}
