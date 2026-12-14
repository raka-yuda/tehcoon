import {
  courtPoint as at,
  pitch,
  gate,
  railEnd,
  rearLeft,
  type Point,
} from "./isometric";
import { type Brush, line, shape, rect } from "./drawing";

const { width, halfway, goalWidth, goalHeight, netDepth } = pitch;
const center = width / 2,
  near = center - goalWidth / 2,
  far = center + goalWidth / 2;
const paint = "#fffce5";

function turf(c: Brush) {
  // A seeded turf tile is generated only when the court loads.
  const tile = document.createElement("canvas");
  tile.width = tile.height = 96;
  const t = tile.getContext("2d")!;
  let seed = 741;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const greens = [
    "#3d801d",
    "#488a20",
    "#52941d",
    "#61a120",
    "#7caf23",
    "#356f23",
  ];
  rect(t, 0, 0, 96, 96, "#528e22");
  for (let i = 0; i < 13000; i++)
    rect(
      t,
      Math.floor(random() * 96),
      Math.floor(random() * 96),
      1,
      1 + (i % 3 === 0 ? 1 : 0),
      greens[Math.floor(random() * 6)],
    );
  c.save();
  c.beginPath();
  for (const point of [
    rearLeft,
    at(-32, width + 28),
    at(640, width + 28),
    at(640, -28),
    railEnd,
  ])
    c.lineTo(point[0], point[1]);
  c.closePath();
  c.clip();
  c.fillStyle = c.createPattern(tile, "repeat")!;
  c.fillRect(0, 0, 800, 640);
  for (let u = 0; u < 640; u += 96)
    shape(
      c,
      [at(u, -30), at(u, width + 30), at(u + 48, width + 30), at(u + 48, -30)],
      "#bded4924",
    );
  line(c, at(-22, -28), at(-22, width + 28), "#12381f55", 20);
  c.restore();
}

// Curves are sampled in court coordinates before projection, so the center
// circle, arc and straight lines all share the same foreshortening.
function markings(c: Brush) {
  const stripe = (a: Point, b: Point) => line(c, a, b, paint, 2.3);
  function arc(u: number, v: number, r: number, start: number, end: number) {
    c.beginPath();
    for (let i = 0; i <= 96; i++) {
      const t = start + ((end - start) * i) / 96;
      c.lineTo(...at(u + r * Math.cos(t), v + r * Math.sin(t)));
    }
    c.strokeStyle = paint;
    c.lineWidth = 2.3;
    c.stroke();
    c.lineWidth = 1;
  }
  for (const v of [0, width]) stripe(at(0, v), at(600, v));
  for (const u of [0, halfway]) stripe(at(u, 0), at(u, width));
  const radius = 96;
  arc(0, near, radius, -Math.PI / 2, 0);
  arc(0, far, radius, 0, Math.PI / 2);
  stripe(at(radius, near), at(radius, far));
  arc(halfway, center, 51, 0, Math.PI * 2);
  for (const u of [radius, halfway]) {
    c.beginPath();
    c.ellipse(...at(u, center), 4, 2, 0, 0, 2 * Math.PI);
    c.fillStyle = paint;
    c.fill();
  }
}

function goal(c: Brush) {
  const net = "#edf4e9b5";
  const rear = -netDepth,
    h = goalHeight;
  shape(
    c,
    [at(rear, near), at(0, near), at(0, far), at(rear, far)],
    "#12332188",
  );
  for (let v = near; v <= far; v += 4) {
    line(c, at(rear, v), at(rear, v, h), net, 0.8);
    line(c, at(rear, v, h), at(0, v, h), net, 0.8);
  }
  for (let z = 0; z <= h; z += 4) {
    line(c, at(rear, near, z), at(rear, far, z), net, 0.8);
    for (const v of [near, far]) line(c, at(rear, v, z), at(0, v, z), net, 0.8);
  }
  for (let u = rear; u <= 0; u += 4) {
    line(c, at(u, near, h), at(u, far, h), net, 0.8);
    for (const v of [near, far]) line(c, at(u, v, 0), at(u, v, h), net, 0.8);
  }
  for (const v of [near, far]) {
    line(c, at(rear, v), at(rear, v, h), paint, 1.6);
    for (const z of [0, h]) line(c, at(rear, v, z), at(0, v, z), paint, 1.6);
    line(c, at(0, v), at(0, v, h), "#354632", 5);
    line(c, at(0, v), at(0, v, h), paint, 3.5);
    for (let z = 6; z < h; z += 16)
      line(c, at(0, v, z), at(0, v, z + 8), "#e54124", 3.5);
  }
  line(c, at(0, near, h), at(0, far, h), paint, 4);
  for (let v = near + 4; v < far; v += 16)
    line(c, at(0, v, h), at(0, v + 8, h), "#e54124", 4);
}

// Posts have a beveled concrete shoe with a diamond top. The gate leaves
// hang from the two end posts and have no footings of their own.
function post(c: Brush, [x, y]: Point, h: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  shape(
    c,
    [
      [-5, 0],
      [0, 3],
      [9, 3],
      [5, -1],
    ],
    "#32192e50",
  );
  shape(
    c,
    [
      [-5, -10],
      [0, -7.5],
      [0, 3],
      [-5, 0],
    ],
    "#c6ad98",
    "#513f3d",
  );
  shape(
    c,
    [
      [0, -7.5],
      [5, -10],
      [5, 0],
      [0, 3],
    ],
    "#766662",
    "#493d38",
  );
  shape(
    c,
    [
      [-5, -10],
      [0, -12.5],
      [5, -10],
      [0, -7.5],
    ],
    "#efdfca",
  );
  line(c, [-4, -9], [-4, -1], "#fce4c9");
  line(c, [1, -7], [1, 2], "#a99180");
  rect(c, -2, -h, 4, h - 9, "#072326");
  rect(c, -1, -h + 1, 2, h - 12, "#14604f");
  rect(c, -1, -h + 1, 1, h - 12, "#619d78");
  for (const z of [h - 2, 14]) {
    rect(c, -2, -z, 4, 3, "#092927");
    rect(c, -1, -z, 2, 1, "#aec2a2");
  }
  rect(c, -2, -h - 2, 4, 2, "#152625");
  rect(c, -1, -h - 2, 2, 1, "#daecd5");
  c.restore();
}

// A narrow strip of grass meets the existing stone edging along the path.
function verge(c: Brush, a: Point, b: Point) {
  c.save();
  c.translate(...a);
  c.transform(1, 0.5, 0, 1, 0, 0);
  const w = b[0] - a[0];
  rect(c, 0, -4, w, 11, "#403423");
  rect(c, 0, 0, w, 6, "#626219");
  let seed = a[0];
  for (let i = 0; i < w; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const h = 2 + (seed % 7);
    rect(
      c,
      i,
      5 - h,
      1,
      h,
      ["#74711e", "#a39926", "#475913", "#87801c", "#beb434"][(seed >>> 8) % 5],
    );
    if (seed % 3 === 0) rect(c, i, 5 - h, 1, 2, "#d0c93d");
  }
  rect(c, 0, 5, w, 6, "#765744");
  rect(c, 0, 5, w, 3, "#ffdfc0");
  rect(c, 0, 8, w, 1, "#cd9e79");
  for (let i = 4; i < w; i += 21) line(c, [i, 10], [i + 3, 5], "#885b4166");
  c.restore();
}

function fence(
  c: Brush,
  a: Point,
  b: Point,
  h: number,
  count: number,
  kind: "mesh" | "screen" | "gate" = "mesh",
) {
  const span = b[0] - a[0];
  const slope = (b[1] - a[1]) / span;
  const bottom = kind === "gate" ? -5 : -10;
  if (kind === "mesh") verge(c, a, b);
  c.save();
  c.translate(...a);
  c.transform(1, slope, 0, 1, 0, 0);
  rect(c, 0, -h, span, h + bottom, kind === "screen" ? "#165149" : "#06362735");
  if (kind === "screen") {
    for (let i = 0; i < span; i += 7) rect(c, i, -h, 3, h, "#255c4c");
    rect(c, 0, -h + 9, span, 4, "#edb832");
    rect(c, 0, -h + 15, span, 2, "#62b8a2");
    rect(c, 0, -18, span, 18, "#103f3b");
  }
  // Clip a diamond weave to the panel but keep both wire directions
  // equally steep on screen, just like the mesh beside the flag.
  c.save();
  c.beginPath();
  c.rect(0, -h, span, h + bottom);
  c.clip();
  c.transform(1, -slope, 0, 1, 0, 0);
  const top = Math.min(0, b[1] - a[1]) - h;
  const height = h + Math.abs(b[1] - a[1]);
  for (const dir of [-1, 1]) {
    for (let i = -height; i < span + height; i += 6) {
      const x = i + Math.floor(height * 0.72) * dir;
      line(c, [i, top], [x, top + height], "#051e1daa", 1.1);
      line(
        c,
        [i + 0.8, top],
        [x + 0.8, top + height],
        dir === 1 ? "#cfe5c969" : "#64997777",
        0.8,
      );
    }
  }
  c.restore();
  if (kind === "screen") {
    c.fillStyle = "#e4eed1";
    c.font = "bold 9px monospace";
    c.fillText("LAPANGAN", 57, -46);
    c.fillStyle = "#ffd074";
    c.font = "bold 15px monospace";
    c.fillText("SORE", 60, -30);
  }
  for (const y of [-h, bottom - 1]) {
    rect(c, 0, y, span, 3, "#051e1e");
    rect(c, 0, y, span, 1, "#68977c");
  }
  if (kind === "gate") {
    rect(c, span - 3, -h, 3, h + bottom + 2, "#091b1b");
    rect(c, span - 2, -h, 1, h + bottom, "#5c8a75");
    rect(c, span - 5, -h / 2, 4, 2, "#ccc7aa");
  }
  c.restore();
  if (kind !== "gate") {
    for (let i = 1; i < count; i++)
      post(
        c,
        [a[0] + (span * i) / count, a[1] + (span * slope * i) / count],
        h,
      );
  }
}

// Source-space outlines isolate the five poses from the original court plate.
// A shared scale preserves their proportions independently of the map camera.
const players = [
  {
    foot: [703, 267],
    position: [20, 152],
    outline:
      "M669 267L680 243L673 240L679 218L697 204L703 189L720 192L722 204L718 207L734 232L731 242L722 239L721 256L731 261L730 267H714L710 248L700 239L679 270Z",
  },
  {
    foot: [1039, 369],
    position: [218, 166],
    outline:
      "M1015 284L1033 280L1040 295L1058 304L1065 327L1058 330L1049 312L1048 328L1066 351L1079 354L1076 372L1069 370L1067 363L1049 355L1034 344L1036 364L1016 365L1017 360L1026 356L1021 335L1029 326L1026 317L1010 330L1004 325L1025 306Z",
  },
  {
    foot: [1140, 344],
    position: [218, 246],
    outline:
      "M1107 263L1125 261L1130 275L1149 282L1159 301L1153 305L1143 292L1141 307L1161 325L1174 328L1172 346L1166 345L1163 335L1131 319L1131 342L1112 344L1111 338L1122 334L1116 313L1125 305L1123 300L1106 304L1103 297L1119 286L1110 280Z",
  },
  {
    foot: [896, 462],
    position: [227, 48],
    outline:
      "M861 466V448L874 443L883 422L897 394L884 401L874 423L869 418L875 398L898 390L899 378L914 376L919 392L915 397L920 414L928 415L927 422L909 421L913 456L917 459L898 462L900 433L890 450L869 458L868 466Z",
  },
  {
    foot: [1164, 488],
    position: [308, 115],
    outline:
      "M1128 403L1147 401L1155 418L1171 424L1178 442L1172 446L1163 433L1160 452L1182 473L1191 474L1191 492L1184 491L1180 483L1154 467L1156 482L1138 486L1140 478L1147 475L1139 456L1146 445L1127 446L1124 438L1142 422L1131 416Z",
  },
] as const;
function team(c: Brush, image: HTMLImageElement) {
  for (const actor of players) {
    const [x, y] = at(actor.position[0], actor.position[1]);
    c.save();
    c.translate(x, y);
    c.fillStyle = "#12311980";
    c.beginPath();
    c.ellipse(3, -1, 20, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.scale(0.65, 0.65);
    c.translate(-actor.foot[0], -actor.foot[1]);
    c.clip(new Path2D(actor.outline));
    c.drawImage(image, 0, 0);
    c.restore();
  }
  const [x, y] = at(190, 166);
  c.drawImage(image, 984, 348, 23, 26, x - 7, y - 10, 14, 16);
}

export function drawCourt(c: Brush, image: HTMLImageElement) {
  c.save();
  turf(c);
  fence(c, rearLeft, at(-32, width + 28), 84, 7, "screen");
  markings(c);
  goal(c);
  team(c, image);
  // Paved threshold and two gate leaves hinged inward.
  // Continue the paving beneath the right jamb to cover the old painted hinge.
  shape(c, [at(234, -50), at(255, -50), at(255, -28), at(234, -28)], "#e2a881");
  for (const v of [-47, -36]) line(c, at(235, v), at(255, v), "#bc8c68", 1.2);
  line(c, at(249, -50), at(249, -28), "#bf8c6d", 1);
  shape(c, [at(180, -50), at(238, -50), at(238, -5), at(180, -5)], "#bd8c68");
  for (let u = 180; u <= 238; u += 7)
    line(c, at(u, -50), at(u, -5), "#805040", 0.7);
  for (let v = -50; v <= -4; v += 6)
    line(c, at(180, v), at(238, v), "#edc397", 1.3);

  fence(c, gate.left, at(180, 1), 76, 1, "gate");
  fence(c, gate.right, at(238, 1), 76, 1, "gate");
  fence(c, rearLeft, gate.left, 76, 4);
  fence(c, gate.right, railEnd, 76, 7);
  post(c, rearLeft, 84);
  post(c, gate.left, 76);
  post(c, gate.right, 76);
  c.restore();
}
