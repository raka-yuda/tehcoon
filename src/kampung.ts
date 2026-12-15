import { type Brush, line, rect, shape } from "./drawing";
import { block, plane } from "./structure";
import {
  corner as p,
  streetPlan,
  branches,
  openBranches,
  queueSpacing,
} from "./routes";
import { type Point, slope } from "./isometric";

const { near, far, west, east, walk, opposite, turn, crossing, alley } =
  streetPlan;
const ink = "#332438";
const stone = ["#d49b77", "#99695a", "#ffe0ac"] as const;
const palettes = [
  ["#ec9a78", "#a4594c", "#148684", "#075166", "#7ad1ac"],
  ["#6ec6ad", "#287e78", "#c25531", "#873533", "#ffac55"],
  ["#ffd071", "#bf7750", "#397d9c", "#204460", "#87cbcd"],
  ["#e9b0cf", "#b26986", "#bf4e32", "#762937", "#ff9a40"],
];

function tile(
  c: Brush,
  u: number,
  v: number,
  w: number,
  d: number,
  color: string,
  edge?: string,
) {
  shape(c, plane(p, u, v, w, d, 0), color, edge);
}
function randomSource(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function paving(
  c: Brush,
  u: number,
  v: number,
  w: number,
  d: number,
  brick = false,
) {
  const rnd = randomSource(u * 30 + v);
  tile(c, u, v, w, d, "#a77c68");
  const colors = brick
    ? ["#da9364", "#df9f68", "#edaa77", "#e4a573"]
    : ["#ecc89d", "#f6d7b3", "#e8c1a2", "#f8d0a1", "#edc5a1"];
  const size = brick ? 12 : 20;
  for (let i = 0; i < w; i += size)
    for (let j = 0; j < d; j += size) {
      const a = Math.min(size, w - i),
        b = Math.min(size, d - j);
      const corners = plane(p, u + i, v + j, a, b, 0);
      shape(c, corners, colors[Math.floor(rnd() * colors.length)], "#98675f75");
      line(c, corners[0], corners[3], "#fff6c48c");
      line(c, corners[3], corners[2], "#ffe5bd99");
      for (let k = 0; k < 12; k++) {
        const [x, y] = p(u + i + a * rnd(), v + j + b * rnd());
        rect(
          c,
          Math.floor(x),
          Math.floor(y),
          1 + (k % 2),
          1,
          k % 3 ? "#8f555036" : "#fef2c992",
        );
      }
    }
}
function streets(c: Brush) {
  rect(c, 0, 0, 800, 640, "#82aa39");
  const rand = randomSource(23);
  for (let i = 0; i < 42000; i++) {
    rect(
      c,
      Math.floor(rand() * 800),
      Math.floor(rand() * 640),
      1 + Math.floor(rand() * 4),
      2,
      i % 3 ? "#38661d41" : "#ebdb3d77",
    );
  }
  // A continuous pair of roads. The bands at their edges are gutters.
  const asphalt = "#495067";
  tile(c, -560, far, 1100, near - far, asphalt);
  tile(c, west, -520, east - west, 1100, asphalt);
  for (let i = 0; i < 37000; i++) {
    const x = Math.floor(rand() * 800),
      y = Math.floor(rand() * 640);
    const u = (x - 400) / 2 + y - 350,
      v = (x - 400) / 2 - y + 350;
    if ((u > west && u < east) || (v > far && v < near))
      rect(c, x, y, 2, 1, i % 2 ? "#bec0ce27" : "#09183232");
  }
  for (const [a, b] of [
    [-505, west],
    [east, 520],
  ]) {
    for (const v of [near - 7, far]) {
      tile(c, a, v, b - a, 7, "#272d49");
      tile(c, a, v + 2, b - a, 2, "#727081");
    }
    for (let x = a + 7; x < b - 35; x += 56) {
      if ([turn, crossing].some((k) => Math.abs(k - x - 13) < 42)) continue;
      tile(c, x, (near + far) / 2 - 2, 27, 4, "#ffe8aa");
    }
  }
  for (const [a, b] of [
    [-500, far],
    [near, 425],
  ]) {
    for (const u of [west, east - 7]) {
      tile(c, u, a, 7, b - a, "#242d46");
      tile(c, u + 2, a, 2, b - a, "#727081");
    }
    for (let y = a + 5; y < b - 27; y += 56)
      if (Math.abs(y + 13 - walk) > 40 && Math.abs(y + 13 - opposite) > 40)
        tile(c, (west + east) / 2 - 2, y, 4, 27, "#ffe8aa");
  }
  for (const u of [crossing, turn])
    for (let j = 0; j < 7; j++) {
      tile(c, u - 19, far + 12 + 14 * j, 38, 8, "#f3e8d7", "#d9cebf");
    }
  for (const v of [walk, opposite])
    for (let j = 0; j < 7; j++) {
      tile(c, west + 12 + 14 * j, v - 19, 8, 38, "#f3e8d7", "#d9cebf");
    }
  for (const [u, v] of [
    [-35, -160],
    [159, 32],
    [225, -113],
  ]) {
    const [x, y] = p(u, v);
    for (const r of [12, 10, 8]) {
      c.beginPath();
      c.ellipse(x, y, r, r / 2, 0, 0, Math.PI * 2);
      c.fillStyle = r === 10 ? "#89909a" : "#2e3549";
      c.fill();
    }
    for (let i = -2; i <= 2; i++)
      line(c, p(u + i * 2 - 2, v - 4), p(u + i * 2 - 2, v + 4), "#62677b");
  }

  paving(c, -420, near, west + 420, 80);
  paving(c, west - 66, near + 80, 66, 360);
  paving(c, alley - 28, 6, 56, 375, true);
  paving(c, -440, 330, 180, 50, true);
  paving(c, -205, 6, 275, 112, true);
  paving(c, east, near, 68, 260);
  paving(c, -260, far - 62, west + 260, 62);
  paving(c, west - 66, -530, 66, far - 62 + 530);
  paving(c, east, -420, 68, 230);
  paving(c, east + 68, far - 62, 180, 62);
  // Curb joints follow the paving directions, including the returns.
  for (const [a, b] of [
    [-395, west],
    [east, 480],
  ]) {
    for (const v of [near, far - 4])
      for (let i = a; i < b; i += 22) {
        tile(c, i, v, Math.min(22, b - i), 4, "#ffdfac", "#855e54");
      }
  }
  for (const [a, b] of [
    [near, 410],
    [-520, far],
  ]) {
    for (const u of [west - 4, east])
      for (let j = a; j < b; j += 22) {
        tile(c, u, j, 4, Math.min(22, b - j), "#f7d7ac", "#805954");
      }
  }
}

function hedge(
  c: Brush,
  u: number,
  v: number,
  w: number,
  d: number,
  flowers = false,
) {
  const rnd = randomSource(u * 91 + v);
  tile(c, u + 2, v - 5, w + 5, d + 4, "#28263466");
  block(c, p, u, v, w, d, 0, 14, ["#42762d", "#215d31", "#a4c22a"], "#1f4326");
  for (let j = d - 1; j >= 0; j -= 2)
    for (let i = 0; i < w; i += 2) {
      const [a, b] = p(u + i, v + j, 13 + rnd() * 6);
      const x = Math.round(a),
        y = Math.round(b);
      rect(c, x - 1, y, 4, 6, rnd() > 0.4 ? "#529520" : "#35751d");
      rect(c, x, y, 3, 3, rnd() > 0.45 ? "#90bc24" : "#acc51f");
      rect(c, x, y - 1, 1, 1, "#edf656");
      if (flowers && rnd() < 0.13) {
        rect(c, x - 2, y - 2, 5, 3, "#c02136");
        rect(c, x - 1, y - 3, 3, 5, i % 4 ? "#ff5143" : "#ff8191");
        rect(c, x, y - 2, 1, 2, "#ffeb7e");
      }
    }
}

function tree(c: Brush, u: number, v: number, size: number, bloom = false) {
  const rnd = randomSource(u * 33 + v);
  const [x, y] = p(u, v);
  c.fillStyle = "#18233457";
  c.beginPath();
  c.ellipse(x + 13, y, size * 0.92, size * 0.43, 0, 0, Math.PI * 2);
  c.fill();
  const branch = (
    dx: number,
    dy: number,
    tx: number,
    ty: number,
    w: number,
  ) => {
    line(c, [x + dx, y - dy], [x + tx, y - ty], "#452a31", w + 2);
    line(c, [x + dx - 1, y - dy], [x + tx - 1, y - ty], "#824628", w - 1);
    line(c, [x + dx - w / 3, y - dy], [x + tx - w / 3, y - ty], "#d4883f", 1.3);
  };
  const split = Math.round(rnd() * 8) - 4;
  branch(0, 0, split, size * 0.78, 9);
  branch(split, size * 0.78, split * 1.5, size * 1.53, 6);
  branch(0, 0, -6, 1, 3);
  for (const k of [-1, 1]) {
    const sx = k * size * (0.33 + rnd() * 0.24),
      sy = size * (0.84 + rnd() * 0.28);
    branch(split, size * 0.73, sx, sy, 5);
    branch(sx, sy, k * size * 0.64, size * 1.6, 4);
  }
  const colors = bloom
    ? ["#72334a", "#b13e59", "#e8586e", "#ff9b90", "#ffdbab"]
    : ["#103e36", "#256528", "#609c22", "#96c42b", "#e0e951"];
  for (let n = 0; n < 18; n++) {
    const a = n * 2.4,
      r = size * (1 - n / 23);
    const px = x + Math.cos(a) * r * 0.78,
      py = y - size * 1.67 + Math.sin(a) * r * 0.51 - (n * size) / 39;
    const radius = size * (0.33 + rnd() * 0.25);
    for (let j = 0; j < 240; j++) {
      const angle = rnd() * 6.28,
        d = Math.sqrt(rnd());
      const dx = Math.sin(angle) * d,
        dy = Math.cos(angle) * d;
      const k = Math.max(
        0,
        Math.min(4, Math.floor(1.65 - dx - dy * 2 + rnd() * 1.5 - d)),
      );
      const fx = Math.round(px + dx * radius),
        fy = Math.round(py + dy * radius * 0.76);
      rect(c, fx - 2, fy, 5, 4, colors[k]);
      rect(c, fx, fy - 1, 2, 3, colors[Math.min(k + 1, 4)]);
    }
  }
}

function house(
  c: Brush,
  u: number,
  v: number,
  w: number,
  d: number,
  style: number,
) {
  const [wall, side, roof, shade, light] = palettes[style];
  const h = 92,
    rise = 38;
  tile(c, u + 5, v - 19, w + 22, d + 20, "#4123394a");
  block(c, p, u, v, w, d, 0, h, [wall, side, wall], ink);
  block(c, p, u, v, w, d, 0, 10, ["#906057", "#5c4147", "#ffc38a"], ink);
  // Paint each face in local coordinates, with identical window reveals.
  for (const right of [false, true]) {
    c.save();
    c.translate(...p(right ? u + w : u, v));
    c.transform(1, right ? -slope : slope, 0, 1, 0, 0);
    const length = right ? d : w;
    rect(c, 0, -h, length, 14, "#46193747");
    for (const x of [1, length - 6]) {
      rect(c, x, -h, 5, h - 10, right ? "#a17c69" : "#f9dda5");
      rect(c, x + 3, -h, 2, h - 10, "#73444a4d");
    }
    const openings = right
      ? [length * 0.26, length * 0.74]
      : [w * 0.18, w * 0.82];
    for (const center of openings) {
      const x = Math.round(center) - 12;
      rect(c, x - 3, -70, 30, 46, "#403246");
      rect(c, x - 2, -69, 28, 43, right ? "#cb9a79" : "#fff1bf");
      for (let i = 0; i < 2; i++) {
        const a = x + 12 * i;
        rect(c, a, -67, 11, 39, "#25395a");
        rect(c, a + 1, -66, 9, 10, "#ffda92");
        rect(c, a + 1, -54, 9, 24, right ? "#26728b" : "#3899af");
        shape(
          c,
          [
            [a + 1, -32],
            [a + 1, -41],
            [a + 10, -54],
            [a + 10, -45],
          ],
          "#93efefaa",
        );
      }
      rect(c, x - 4, -25, 32, 3, "#6a4036");
      rect(c, x - 4, -26, 32, 2, "#ffe3ac");
      if (!right && style !== 1) {
        rect(c, x - 2, -24, 28, 8, "#743532");
        rect(c, x - 1, -23, 26, 6, "#bf623c");
        for (let i = 0; i < 7; i++) {
          const z = -28 - ((i * 7 + style) % 4);
          rect(c, x - 2 + i * 4, z, 4, -23 - z, i % 2 ? "#6fac26" : "#3c701f");
          rect(c, x - 2 + i * 4, z - 1, 3, 3, i % 2 ? "#ff3c40" : "#fff4ce");
        }
      }
    }
    if (!right) {
      const a = w / 2 - 15;
      rect(c, a - 3, -77, 36, 77, ink);
      rect(c, a - 2, -76, 34, 74, "#ffebbe");
      rect(c, a, -74, 30, 74, "#663431");
      rect(c, a + 2, -71, 26, 70, "#a2512d");
      for (const dy of [-67, -32])
        for (const dx of [4, 16]) {
          rect(c, a + dx, dy, 10, 26, "#562e2a");
          rect(
            c,
            a + dx + 1,
            dy + 1,
            8,
            24,
            dy === -67 ? "#316577" : "#c87842",
          );
        }
      rect(c, a + 23, -39, 4, 6, "#ffda72");
      // Timber ventilation slats sit just below the eaves.
      rect(c, a - 2, -87, 34, 9, ink);
      for (let i = 0; i < 8; i++) rect(c, a + i * 4, -86, 2, 7, "#cd7e4f");
    }
    c.restore();
  }
  for (let j = 0; j < 2; j++)
    block(
      c,
      p,
      u + w / 2 - 20,
      -16 + v + j * 8,
      40,
      8,
      0,
      4 + j * 4,
      stone,
      ink,
    );
  // Hipped, ridged tile roof with vertical fascia and sloping tile courses.
  block(
    c,
    p,
    u - 8,
    v - 8,
    w + 16,
    d + 16,
    h - 4,
    h,
    ["#873d29", "#4c3032", "#9a5135"],
    ink,
  );
  const [a, b, e, f] = plane(p, u - 8, v - 8, w + 16, d + 16, h);
  const peak = p(u + w * 0.28, v + d / 2, h + rise),
    end = p(u + w * 0.72, v + d / 2, h + rise);
  const mix = (a: Point, b: Point, t: number): Point => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
  ];
  const roofFace = (
    a: Point,
    b: Point,
    topA: Point,
    topB: Point,
    tint: string,
  ) => {
    shape(c, [a, b, topB, topA], tint, ink);
    for (let j = 1; j < 10; j++) {
      const l = mix(a, topA, j / 10),
        r = mix(b, topB, j / 10);
      line(c, l, r, "#321b3766", 1.5);
      line(c, [l[0], l[1] - 1], [r[0], r[1] - 1], "#ffe7aa5c");
    }
    for (let i = 1; i < 22; i++)
      line(c, mix(a, b, i / 22), mix(topA, topB, i / 22), "#391d3544");
  };
  roofFace(f, e, peak, end, shade);
  roofFace(a, f, peak, peak, roof);
  roofFace(a, b, peak, end, roof);
  roofFace(b, e, end, end, shade);
  for (const [i, j] of [
    [a, peak],
    [b, end],
    [peak, end],
    [e, end],
  ]) {
    line(c, i, j, ink, 4);
    line(c, i, j, light, 2);
  }
}

function fence(c: Brush, u: number, v: number, w: number, side = false) {
  const at = (i: number, z: number) => (side ? p(u, v + i, z) : p(u + i, v, z));
  for (const h of [6, 17]) {
    line(c, at(0, h), at(w, h), "#693939", 5);
    line(c, at(0, h + 1), at(w, h + 1), "#ffdd96", 2);
  }
  for (let x = 0; x <= w; x += 8) {
    line(c, at(x, 0), at(x, 24), "#75413b", 5);
    line(c, at(x, 2), at(x, 24), "#ffebb5", 3);
  }
}

function flag(c: Brush, u: number, v: number) {
  const at = (h: number) => p(u, v, h);
  block(c, p, u - 6, v - 6, 12, 12, 0, 6, stone, ink);
  line(c, at(6), at(94), ink, 4);
  line(c, at(6), at(94), "#efe3bc", 2);
  const [x, y] = at(92);
  for (let i = 0; i < 2; i++)
    shape(
      c,
      [
        [x, y + 10 * i],
        [x + 12, y + 10 * i - 3],
        [x + 29, y + 10 * i + 1],
        [x + 29, y + 10 * i + 11],
        [x + 12, y + 10 * i + 7],
        [x, y + 10 * i + 10],
      ],
      i ? "#fff2d4" : "#ef3133",
      "#83243e",
    );
}

// Cache the architectural layers once. The foreground roof covers walkers
// on the far sidewalk, and the back alley passes behind the two houses.
export function neighborhood() {
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 640;
    return canvas.getContext("2d")!;
  };
  const ground = layer(),
    houses = layer(),
    front = layer();
  streets(ground);
  for (const [u, v] of [
    [-385, 270],
    [-328, 232],
    [-420, 155],
    [-200, 413],
    [-138, 374],
    [-38, 392],
    [70, 400],
  ])
    tree(ground, u, v, 50);
  paving(ground, -374, 6, 36, 46);
  house(ground, -424, 50, 136, 100, 0);
  hedge(ground, -326, 9, 54, 14, true);
  fence(ground, -414, 5, 38);
  tree(ground, -291, 60, 36);
  for (const [u, v, w, d, i] of [
    [-189, 179, 118, 102, 1],
    [-52, 182, 108, 116, 2],
  ]) {
    const mid = u + w / 2;
    paving(houses, mid - 18, 118, 36, v - 118);
    house(houses, u, v, w, d, i);
    hedge(houses, u, 123, w / 2 - 21, 16, true);
    hedge(houses, mid + 20, 123, w / 2 - 20, 16, true);
    fence(houses, u, 119, w / 2 - 20);
    fence(houses, mid + 21, 119, w / 2 - 21);
  }
  hedge(houses, 49, 125, 14, 159);
  tree(houses, 34, 150, 33, true);
  tree(houses, -64, 156, 33);
  flag(houses, 61, 94);
  hedge(houses, -203, 14, 14, 93, true);
  tree(houses, -190, 96, 42);
  // Corner gardens across both roads.
  hedge(front, 322, -71, 12, 145, true);
  hedge(front, 337, -70, 100, 12);
  tree(front, 355, -30, 49);
  hedge(front, 324, -345, 14, 82);
  tree(front, 356, -240, 45, true);
  hedge(front, -150, -270, 205, 14, true);
  tree(front, 34, -280, 37);
  tree(front, -94, -290, 43);
  house(front, -56, -417, 116, 118, 3);
  fence(front, 64, -417, 149, true);
  return { ground: ground.canvas, houses: houses.canvas, front: front.canvas };
}

// Draw the actual centre lines used by visitors and the cashier's queue.
export function drawRouteGuide(
  c: Brush,
  pickup: number,
  opacity: number,
  roadwork = false,
) {
  c.save();
  c.globalAlpha = opacity;
  c.lineJoin = "round";
  const routes = new Path2D();
  const turns = new Set<Point>();
  for (const path of roadwork ? openBranches : branches) {
    routes.moveTo(...p(pickup, walk));
    for (const point of path) {
      routes.lineTo(...p(...point));
      turns.add(point);
    }
  }
  const queue = new Path2D();
  queue.moveTo(...p(pickup, walk));
  queue.lineTo(...p(pickup, 0));
  queue.lineTo(...p(pickup - queueSpacing * 6, 0));
  for (const [path, color] of [
    [routes, "#70fffa"],
    [queue, "#ffe659"],
  ] as const) {
    c.strokeStyle = "#181535";
    c.lineWidth = 5;
    c.stroke(path);
    c.strokeStyle = color;
    c.lineWidth = 2.5;
    c.stroke(path);
  }
  for (const turn of turns) {
    const [x, y] = p(...turn);
    rect(c, x - 4, y - 4, 9, 9, ink);
    rect(c, x - 2, y - 2, 5, 5, "#f5ffec");
  }
  for (let i = 0; i <= 6; i++) {
    const [x, y] = p(pickup - i * queueSpacing, 0);
    rect(c, x - 4, y - 4, 9, 9, ink);
    rect(c, x - 3, y - 3, 7, 7, i ? "#ffe659" : "#ff794c");
  }
  c.restore();
}

// Both ends of the work site stand inside the kerbs. Raised rails and
// cones occupy the closed crossing, leaving the two pavements clear.
export function neighborhoodEvent(
  c: Brush,
  scene: "roadwork" | "wedding" | "stage",
) {
  if (scene === "roadwork") {
    const x = crossing;
    tile(c, x - 22, far + 12, 44, near - far - 24, "#3f3840", "#312339");
    tile(c, x - 17, far + 18, 34, near - far - 36, "#866453", ink);
    for (let i = 0; i < 60; i++) {
      const [a, b] = p(x - 15 + ((13 * i) % 30), far + 19 + ((31 * i) % 78));
      rect(c, a, b, 3 + (i % 4), 2, i % 3 ? "#594547" : "#c89568");
    }
    for (const v of [near - 10, far + 10]) {
      for (const u of [x - 20, x + 20]) {
        block(c, p, u - 2, v - 5, 4, 10, 0, 3, stone, ink);
        line(c, p(u, v, 3), p(u, v, 24), ink, 5);
        line(c, p(u, v, 3), p(u, v, 24), "#c18b56", 3);
      }
      block(
        c,
        p,
        x - 27,
        v - 2,
        54,
        3,
        12,
        24,
        ["#ffb441", "#874430", "#ffe592"],
        ink,
      );
      for (let i = -26; i < 21; i += 10)
        shape(
          c,
          [
            p(x + i, v - 2, 13),
            p(x + i + 5, v - 2, 13),
            p(x + i + 10, v - 2, 23),
            p(x + i + 5, v - 2, 23),
          ],
          ink,
        );
    }
    for (const u of [x - 34, x + 34])
      for (const v of [far + 25, far + 60, far + 91]) {
        block(
          c,
          p,
          u - 5,
          v - 5,
          10,
          10,
          0,
          2,
          ["#403445", "#261f36", "#665362"],
          ink,
        );
        const [a, b] = p(u, v, 3);
        shape(
          c,
          [
            [a - 6, b],
            [a - 1, b - 17],
            [a + 2, b - 17],
            [a + 6, b],
            [a, b + 2],
          ],
          "#ff6830",
          ink,
        );
        rect(c, a - 3, b - 10, 7, 4, "#fff3c9");
      }
    return;
  }
  // Strings of pennants follow the boundary of each house lot.
  const colors =
    scene === "wedding"
      ? ["#ffd174", "#fff5d9", "#ff7a94"]
      : ["#ef4845", "#ffe579", "#23d2c6", "#81c93f"];
  for (const [u, w] of [
    [-414, 119],
    [-189, 118],
    [-52, 108],
  ]) {
    const v = u === -414 ? 4 : 117;
    const at = (t: number) => p(u + t * w, v, 81 - 11 * 4 * t * (1 - t));
    for (const end of [0, 1]) {
      const bottom = p(u + end * w, v);
      line(c, bottom, at(end), ink, 4);
      line(c, bottom, at(end), "#ffd888", 2);
      const [x, y] = at(end);
      rect(c, x - 2, y - 3, 5, 5, "#fff9a7");
    }
    for (let i = 0; i < 10; i++) {
      const [x, y] = at((i + 0.5) / 10);
      const a = at(i / 10),
        b = at((i + 1) / 10);
      line(c, a, b, ink, 2);
      shape(c, [a, b, [x, y + 14]], colors[i % colors.length], "#612937");
    }
  }
}
