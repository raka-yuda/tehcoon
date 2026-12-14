import { line, shape, rect, type Brush } from "./drawing";
import { block, origin, plane } from "./structure";
import { slope } from "./isometric";

// The two walks meet at street level. One flight heads north-west, the
// other north-east. The bench and the upper garden share one elevation.
export const corner = origin(486, 249);
export const flight = { steps: 6, run: 6, rise: 5, width: 50 };
const { steps, run, rise, width } = flight;
const height = steps * rise;
const p = corner,
  ink = "#633c38";
const sand = ["#d79c70", "#9a6453", "#ffd99b"] as const;

function wall(c: Brush, u: number, v: number, length: number, side = false) {
  const w = side ? 8 : length,
    d = side ? length : 8;
  block(
    c,
    p,
    u,
    v,
    w,
    d,
    0,
    height - 4,
    ["#895849", "#563c3b", "#d19364"],
    ink,
  );
  c.save();
  c.translate(...p(side ? u + w : u, v));
  c.transform(1, side ? -slope : slope, 0, 1, 0, 0);
  c.beginPath();
  c.rect(0, -height + 4, length, height - 4);
  c.clip();
  const stones = side
    ? ["#574048", "#644745", "#4a363d", "#63494b"]
    : ["#955f48", "#7e5043", "#704639", "#835347"];
  for (let row = 0; row < 3; row++) {
    for (let j = -1; j < length / 16; j++) {
      const x = j * 16 + (row % 2) * 8,
        y = -height + 4 + 8 * row;
      rect(c, x, y, 16, 8, side ? "#ac7a60" : "#d09a76");
      rect(c, x + 1, y + 1, 15, 7, stones[(j * j + row * 3 + j * 3 + 7) % 4]);
      rect(c, x + 1, y + 1, 14, 1, "#3b293955");
      rect(c, x + 1, y + 7, 9, 1, "#ffd27929");
      rect(c, x + 4 + row * 2, y + 4, 2, 1, "#ffcfa31f");
    }
  }
  rect(c, 0, -height + 4, length, 3, "#35172877");
  rect(c, 0, -3, length, 3, "#321e2799");
  c.restore();
  block(c, p, u - 1, v - 1, w + 2, d + 2, height - 5, height, sand, ink);
  for (let i = 1; i < length; i++) {
    const n = (i * i * 7 + i * 39) % 41;
    const a = side ? u + (n % 8) : u + i,
      b = side ? v + i : v + (n % 8);
    const [x, y] = p(a, b, height);
    rect(c, x, y, (n % 3) + 1, 1, n % 2 ? "#fff5c56b" : "#ba765e4f");
  }
  for (let i = 16; i < length; i += 16) {
    const a = side ? u - 1 : u + i,
      b = side ? v + i : v - 1;
    line(
      c,
      p(a, b, height),
      p(side ? a + 10 : a, side ? b : b + 10, height),
      "#a168537f",
    );
  }
}

function pier(c: Brush, u: number, v: number, h = 44) {
  shape(c, plane(p, u - 7, v - 11, 22, 17, 0), "#4b242969");
  block(c, p, u - 8, v - 8, 16, 16, 0, 7, sand, ink);
  block(c, p, u - 7, v - 7, 14, 14, 7, h - 6, sand, ink);
  for (const z of [9, h - 10]) {
    line(c, p(u - 7, v - 7, z), p(u + 7, v - 7, z), ink);
    line(c, p(u + 7, v - 7, z), p(u + 7, v + 7, z), ink);
  }
  for (const a of [-4, 4]) {
    line(c, p(u + a, v - 7, 13), p(u + a, v - 7, h - 13), "#9d6045");
    line(c, p(u + 7, v + a, 13), p(u + 7, v + a, h - 13), "#744437");
  }
  for (let j = 0; j < 36; j++) {
    const [x, y] = p(u - 6 + ((j * 7) % 12), v - 7, 9 + ((j * 19) % (h - 18)));
    rect(c, x, y, 1, 1, j % 3 ? "#8137324a" : "#fff4d591");
  }
  const z = (h - 1) / 2;
  shape(
    c,
    [
      p(u, v - 7, z + 5),
      p(u + 3, v - 7, z),
      p(u, v - 7, z - 5),
      p(u - 3, v - 7, z),
    ],
    "#ffcf81",
    ink,
  );
  block(c, p, u - 9, v - 9, 18, 18, h - 6, h - 3, sand, ink);
  block(c, p, u - 10, v - 10, 20, 20, h - 3, h, sand, ink);
  shape(c, plane(p, u - 7, v - 7, 14, 14, h), "#f3bd7d", "#fff4be");
}

function stairs(c: Brush, u: number, v: number, side: boolean) {
  // Start at the landing and work down. Each riser hides the base
  // of the previous tread. Only the foot touches the lower paving.
  if (side) pave(c, u - 23, v, 23, width, height);
  for (let i = 0; i < steps; i++) {
    const x = side ? u + run * i : u,
      y = side ? v : v - run * (i + 1),
      top = height - i * rise;
    block(
      c,
      p,
      x,
      y,
      side ? run : width,
      side ? width : run,
      0,
      top,
      sand,
      ink,
    );
    const at = (offset: number, z: number) =>
      side ? p(x + run, y + offset, z) : p(x + offset, y, z);
    line(c, at(0, top), at(width, top), "#fff1b7", 1.4);
    for (let j = 2; j < width - 1; j += 2) {
      const shade = (j * 37 + i * 17) % 7;
      const [x, y] = at(j, top);
      rect(
        c,
        x,
        y - 1 - (shade % 3),
        1,
        1,
        shade % 2 ? "#a1513b57" : "#fffde494",
      );
    }
    line(c, at(0, top - 2), at(width, top - 2), "#6e3c3580");
    for (let k = 12; k < width; k += 13) {
      line(
        c,
        at(k, top),
        side ? p(x, y + k, top) : p(x + k, y + run, top),
        "#bf855c91",
      );
    }
  }
}

// Pave a rectangle in ground coordinates. The final row and column stop
// exactly on the boundary, including at the edges of a stair opening.
function pave(c: Brush, u: number, v: number, w: number, d: number, z: number) {
  const tiles =
    z === 0
      ? ["#d9a386", "#e1ad90", "#ebb993", "#dca886", "#e8b08c"]
      : ["#e9b686", "#f5c99c", "#eebe91", "#e7b48a", "#f2c396"];
  for (let i = 0; i < w; i += 10) {
    for (let j = 0; j < d; j += 10) {
      const a = Math.min(10, w - i),
        b = Math.min(10, d - j);
      const corners = plane(p, u + i, v + j, a, b, z);
      const n = ((i / 10) * 23 + (j / 10) * 17 + ((i * j) / 100) * 3) % 41;
      shape(c, corners, tiles[n % tiles.length], "#a96b527a");
      line(c, corners[0], corners[3], "#fff1bc4c");
      for (let k = 0; k < 12; k++) {
        const [x, y] = p(
          u + i + ((n + k * 3) % a),
          v + j + ((n * n + k * 7) % b),
          z,
        );
        rect(c, x, y, 1, 1, k % 3 ? "#aa624942" : "#fff6c654");
      }
    }
  }
}

// Project the full street-level junction before placing any stairs or
// retaining walls. Walk in along +v, then turn toward -u to go upstairs.
const gardenStart = 104;
const benchStart = 202;
const benchEdge = 112;
const lip = 7;
const foot = steps * run;
function junction(c: Brush) {
  const end = gardenStart + width + 6;
  pave(c, 0, -20, benchEdge, end + 20, 0);
  // Continue through the existing gap in the boulevard mosaic.
  line(c, p(0, -20), p(benchEdge, -20), "#894934", 2);
  line(c, p(0, -19), p(benchEdge, -19), "#ffda99");
  shape(
    c,
    plane(p, benchEdge - height - 7, lip + height, 9, end - height - lip, 0),
    "#4a2b2f44",
  );
  // Border the outside of the bend, leaving the boulevard end open.
  for (const u of [5, benchEdge - 6]) {
    line(c, p(u, -20), p(u, end - 4), "#a96349", 2);
    line(c, p(u + 2, -20), p(u + 2, end - 4), "#fff1b9");
  }
  line(c, p(0, end - 4), p(benchEdge, end - 4), "#965843", 2);
  shape(c, plane(p, 0, 0, 10, gardenStart, 0), "#69373245");
  shape(c, plane(p, 0, gardenStart - 5, foot + 5, width + 5, 0), "#67372864");
  shape(c, plane(p, foot, gardenStart, 2, width, 0), "#48243977");
}

// Both feet of each iron end frame sit on the raised paving. The space
// between the seat and the stairhead is a clear 39 units deep.
function seat(c: Brush) {
  const left = 155,
    right = 201,
    front = 82,
    rear = 98;
  const iron = "#14222a";
  const wood = ["#b84f24", "#73312b", "#ffb55a"] as const;
  const at = (u: number, v: number, z: number) => p(u, v, height + z);
  const frame = (u: number) => {
    for (const v of [front, rear]) {
      line(c, at(u, v, 0), at(u, v, v === rear ? 29 : 18), iron, 4);
      line(c, at(u - 1, v, 2), at(u - 1, v, 16), "#4a6963");
      line(c, at(u - 2, v, 0), at(u + 2, v, 0), iron, 2);
    }
    line(c, at(u, front, 18), at(u, rear, 18), iron, 4);
    line(c, at(u, front, 19), at(u, rear, 19), "#738778");
    line(c, at(u, front, 10), at(u, rear, 10), iron, 4);
  };
  shape(
    c,
    plane(p, left + 2, front - 5, right - left + 6, rear - front + 5, height),
    "#60383365",
  );
  frame(left);
  for (let j = 0; j < 4; j++) {
    const z = height + 14 + j * 4;
    block(c, p, left, rear - 1, right - left, 2, z, z + 3, wood, "#51222a");
    block(
      c,
      p,
      left,
      front + j * 4,
      right - left,
      4,
      height + 10,
      height + 12,
      wood,
      "#773225",
    );
  }
  frame(right);
}

// Each planted strip is rooted on the terrace. Draw the rear rows first
// so that stems can overlap within the bed, keeping the opening clear.
function flowerbed(c: Brush, u: number, v: number, w: number, d: number) {
  shape(c, plane(p, u + 2, v - 3, w, d, height), "#68462d87");
  shape(c, plane(p, u, v, w, d, height), "#394011");
  let seed = u * 127 + v;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let j = d - 2; j >= 0; j -= 2) {
    for (let i = 1; i < w; i += 2) {
      const [a, b] = p(u + i, v + j, height + 3 + random() * 5);
      const x = Math.round(a + random() * 3 - 1),
        y = Math.round(b);
      const leaf = ["#4f760d", "#788d0e", "#69880a", "#386221"][
        Math.floor(random() * 4)
      ];
      rect(c, x - 2, y, 5, 5, "#233916");
      rect(c, x - 3, y + 1, 6, 2, "#3f590b");
      rect(c, x - 2, y - 1, 4, 3, leaf);
      rect(c, x - 2, y - 1, 2, 1, "#c7be1e");
      rect(c, x + 1, y + 2, 1, 2, "#88a116");
      if (random() < 0.13) {
        rect(c, x - 2, y - 3, 5, 2, "#c2201e");
        rect(c, x - 1, y - 4, 3, 5, "#f83e2d");
        rect(c, x, y - 3, 1, 2, "#ffcb61");
      }
    }
  }
}

function benchDeck(c: Brush) {
  const back = 130;
  const landing = lip + foot;
  pave(c, benchStart, -20, width, lip + 20, 0);
  shape(c, plane(p, benchStart, lip - 4, width, 4, 0), "#602e2b65");
  // The three patches form a U around the stairwell. There is level
  // paving beyond the last tread all the way to the front of the seat.
  pave(c, benchEdge, landing, 180, back - landing, height);
  pave(c, benchEdge, lip, benchStart - benchEdge, foot, height);

  // Only the coping of the far retaining walls is visible from this side.
  block(c, p, benchEdge, back - 8, 110, 8, height, height + 5, sand, ink);
  block(c, p, benchEdge, lip, 8, back - lip, height, height + 5, sand, ink);
  for (let j = 16; j < back - lip; j += 16) {
    line(
      c,
      p(benchEdge, lip + j, height + 5),
      p(benchEdge + 8, lip + j, height + 5),
      "#af7960",
    );
  }

  flowerbed(c, benchEdge + 9, back - 24, 100, 16);
  flowerbed(c, benchEdge + 9, lip + 8, 18, back - 39);
  seat(c);
  flowerbed(c, benchEdge + 26, lip + 8, 52, 12);
  wall(c, benchEdge, lip, benchStart - benchEdge);
  wall(c, benchStart - 8, lip, foot, true);
  pier(c, benchEdge + 4, lip + 4);
  stairs(c, benchStart, landing, false);
  // The inner face on this side is hidden behind the paving.
  pave(c, benchStart + width, lip, 52, foot, height);
  block(c, p, benchStart + width, lip, 8, foot, height, height + 3, sand, ink);
  wall(c, benchStart + width, lip, 76);
  pier(c, benchStart + width + 8, lip + 4);
  pier(c, benchStart - 8, lip + 4);
}

export function drawTerraces(c: Brush, park: HTMLCanvasElement) {
  // Plant the disused tiled recess behind the new retaining wall.
  c.save();
  c.clip(
    new Path2D(
      "M156 69L196 60L222 63L278 39L328 75L381 106L385 132L369 148L320 168Z",
    ),
  );
  c.drawImage(park, -216, -401);
  c.restore();
  // Carry the hedge around the corner formerly occupied by a post.
  c.save();
  c.clip(
    new Path2D(
      "M452 196L455 182L466 178L480 181L491 179L502 193L490 215L457 211Z",
    ),
  );
  c.drawImage(park, 44, 24);
  c.restore();
  junction(c);
  shape(c, plane(p, -496, -4, 501, 6, 0), "#53263270");

  wall(c, -496, 0, 496);
  wall(c, -8, 0, gardenStart, true);
  wall(c, -8, gardenStart + width, 186, true);
  // The small palm at the crop grows in front of the garden wall.
  c.save();
  c.clip(new Path2D("M784 32L798 37L795 83L797 108L784 115L787 75Z"));
  c.drawImage(park, 0, 0);
  c.restore();
  for (let u = -400; u < 0; u += 100) pier(c, u, 4, 38);
  pier(c, -4, 4);
  pier(c, -4, gardenStart + width + 8, 58);
  stairs(c, 0, gardenStart, true);
  pier(c, -4, gardenStart - 8, 58);

  benchDeck(c);
}
