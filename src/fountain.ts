import { drawTerraces } from "./terrace";
import { type Brush, line, rect } from "./drawing";
import { project, slope, type Point } from "./isometric";

// Radii are measured horizontally in street pixels. The ground circle's
// projected square extends sqrt(2) times farther than the rim on each axis.
export const fountain = {
  x: 150,
  y: 463,
  path: 302,
  rims: [
    { radius: 236, height: 16, lip: 17 },
    { radius: 128, height: 55, lip: 12 },
    { radius: 78, height: 108, lip: 10 },
    { radius: 36, height: 155, lip: 8 },
  ],
};
const tau = Math.PI * 2;
const { x: cx, y: cy, rims } = fountain;
function point(r: number, h: number, angle: number): Point {
  return [cx + r * Math.cos(angle), cy - h + r * slope * Math.sin(angle)];
}
export function rimDiamond(radius: number, height: number): Point[] {
  const half = radius / Math.SQRT2;
  return [
    [half, half],
    [half, -half],
    [-half, -half],
    [-half, half],
  ].map(([u, v]) => {
    const [x, y] = project(u, v, height);
    return [cx + x, cy + y];
  });
}
export function drawFountainGuide(c: Brush, opacity: number) {
  c.save();
  c.globalAlpha = Math.min(1, opacity * 1.5);
  rect(c, 0, 0, c.canvas.width, c.canvas.height, "#001a323b");
  line(c, [cx, cy - 193], [cx, cy + 125], "#fff", 1.5);
  for (const { radius: r, height: h } of rims) {
    const diamond = rimDiamond(r, h);
    c.setLineDash([5, 3]);
    for (let i = 0; i < 4; i++) {
      const a = diamond[i],
        b = diamond[(i + 1) % 4];
      line(c, a, b, "#1c122c", 3.5);
      line(c, a, b, i % 2 ? "#00ffff" : "#ffb62e", 1.7);
    }
    c.setLineDash([]);
    arc(c, r, h, "#311446", 3);
    arc(c, r, h, "#fff695", 1.5);
    for (let i = 0; i < 4; i++) {
      const [x, y] = point(r, h, ((i + 0.5) * tau) / 4);
      rect(c, x - 3, y - 3, 6, 6, "#033138");
      rect(c, x - 2, y - 2, 4, 4, "#60ffff");
    }
  }
  // A smaller bowl's diamond can cross the center of the bowl below.
  for (const { height } of rims) {
    rect(c, cx - 3, cy - height - 3, 7, 7, "#033138");
    rect(c, cx - 2, cy - height - 2, 5, 5, "white");
  }
  c.restore();
}

function ellipse(c: Brush, r: number, h: number) {
  c.beginPath();
  c.ellipse(cx, cy - h, r, r * slope, 0, 0, tau);
}
function arc(
  c: Brush,
  r: number,
  h: number,
  color: string,
  width = 1,
  from = 0,
  to = tau,
) {
  c.beginPath();
  c.ellipse(cx, cy - h, r, r * slope, 0, from, to);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
  c.lineWidth = 1;
}

type Random = () => number;

// Carry the original park's planting over the two gaps left by the old
// footprint. Keep leaf clusters at native resolution and off the walking lane.
function garden(c: Brush) {
  const foliage = document.createElement("canvas");
  foliage.width = 800;
  foliage.height = 640;
  foliage.getContext("2d")!.drawImage(c.canvas, 0, 0);
  const bed = (path: string, dx: number, dy: number) => {
    c.save();
    c.clip(new Path2D(path));
    c.drawImage(foliage, dx, dy);
    c.restore();
  };
  bed(
    "M0 250L26 247L43 259L59 256L71 263L83 258L109 264L127 259L140 264L171 263L179 278L204 277L220 289L234 286L248 302L270 315L290 332L311 356L0 371Z",
    -379,
    -199,
  );
  bed(
    "M0 251L19 247L38 254L64 251L79 263L92 257L110 270L132 267L142 283L161 280L177 290L197 285L216 298L227 304L253 333L0 356Z",
    -370,
    -150,
  );
  bed(
    "M164 298L177 280L187 283L194 280L204 282L214 293L231 291L238 309L251 347H195Z",
    -261,
    -138,
  );
  bed("M0 556L295 552L294 599L265 619L270 637L252 640H0Z", -396, 61);
  bed("M104 583L260 581L270 607L245 625L255 640H91Z", -303, 151);
  bed("M0 556L149 564L142 618L157 640H0Z", -380, 161);
  return foliage;
}

// Curved courses of paving meet the diagonal entrance from the promenade.
function promenade(c: Brush, random: Random) {
  const outer = fountain.path;
  ellipse(c, outer, 0);
  c.fillStyle = "#b27757";
  c.fill();
  for (let radius = outer - 6; radius > 230; radius -= 12) {
    const n = Math.round(radius * 0.46);
    for (let i = 0; i < n; i++) {
      const start = ((i + (radius % 24) / 24) * tau) / n;
      const end = start + tau / n;
      c.beginPath();
      c.ellipse(cx, cy, radius + 6, (radius + 6) * slope, 0, start, end);
      c.ellipse(cx, cy, radius - 6, (radius - 6) * slope, 0, end, start, true);
      c.closePath();
      c.fillStyle = ["#f5c895", "#eab88a", "#eeb990", "#ffcea1", "#e4b082"][
        Math.floor(random() * 5)
      ];
      c.fill();
      line(
        c,
        point(radius - 6, 0, start),
        point(radius + 6, 0, start),
        "#9b664d99",
      );
    }
  }
  for (let i = 0; i < 4000; i++) {
    const [x, y] = point(232 + random() * 68, 0, random() * tau);
    rect(c, x, y, 2, 1, i % 2 ? "#fff8c263" : "#93472136");
  }
  for (const [r, color] of [
    [outer, "#603c34"],
    [outer - 3, "#fbe0ad"],
    [outer - 6, "#884d35"],
    [outer - 12, "#f7d9a2"],
    [outer - 15, "#91583a"],
  ] as const)
    arc(c, r, 0, color, 2, -0.68, tau - 0.89);
  arc(c, 244, 0, "#63332570", 10, 0, Math.PI);
}

// Stone profiles run from the foot upward. Each row is a horizontal
// section of a turned pedestal or bowl with lit fluting across the front.
function stone(c: Brush, profile: number[][], random: Random, flutes = 0) {
  const shades = [
    "#392637",
    "#5e3e3e",
    "#845143",
    "#ad6a42",
    "#c78b54",
    "#e8aa65",
    "#f6c881",
    "#ffe1a6",
    "#fff2ca",
  ];
  for (let i = 1; i < profile.length; i++) {
    const [bottom, base] = profile[i - 1],
      [h, r, tone] = profile[i];
    const steps = Math.ceil((Math.max(r, base) * Math.PI) / 2);
    for (let j = 0; j < steps; j++) {
      const a = (j * Math.PI) / steps,
        b = ((j + 1) * Math.PI) / steps;
      const light = 0.7 * Math.sin(a) - 1.6 * Math.cos(a);
      const carving = flutes ? Math.sin(a * flutes * 2) * 0.8 : 0;
      const shade = Math.max(
        0,
        Math.min(
          shades.length - 1,
          Math.round(tone + light + carving + random() * 0.7),
        ),
      );
      c.beginPath();
      for (const p of [
        point(base, bottom, a),
        point(base, bottom, b),
        point(r, h, b),
        point(r, h, a),
      ])
        c.lineTo(...p);
      c.closePath();
      c.fillStyle = c.strokeStyle = shades[shade];
      c.fill();
      c.stroke();
    }
    arc(c, r, h, tone < 3 ? "#4d302bbe" : "#ffe29eab", 1, 0, Math.PI);
  }
}

function coping(c: Brush, r: number, h: number, width: number, random: Random) {
  const inner = r - width;
  const n = Math.round((tau * r) / 18);
  const colors = ["#f9c17e", "#ffd894", "#e9a862", "#fbc785", "#edb570"];
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    c.beginPath();
    c.ellipse(cx, cy - h, r, r * slope, 0, a, b);
    c.ellipse(cx, cy - h, inner, inner * slope, 0, b, a, true);
    c.closePath();
    c.fillStyle = colors[Math.floor(random() * colors.length)];
    c.fill();
    line(c, point(inner, h, a), point(r, h, a), "#905034", 1.4);
    line(
      c,
      point(inner, h, a + 1.2 / r),
      point(r, h, a + 1.2 / r),
      "#fff6c9",
      1,
    );
  }
  arc(c, r, h, "#693623", 1.5);
  arc(c, r - 2, h, "#ffeeb1", 1.6);
  arc(c, inner + 2, h, "#f8e195", 1);
  arc(c, inner, h, "#92502e", 1.5);
  // Small beveled lozenges cut into the broad sandstone coping.
  if (r > 100) {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * tau) / n;
      const v = r - width / 2;
      const [x, y] = point(v, h, a);
      c.save();
      c.translate(x, y);
      c.scale(1, slope);
      c.rotate(a);
      const size = width * 0.22;
      for (const offset of [1, 0]) {
        c.beginPath();
        c.moveTo(-size, offset);
        c.lineTo(0, -size + offset);
        c.lineTo(size, offset);
        c.lineTo(0, size + offset);
        c.closePath();
        c.fillStyle = offset ? "#fff7bf" : "#b46b36";
        c.fill();
      }
      rect(c, -1, -1, 2, 2, "#f7be68");
      c.restore();
    }
  }
  for (let i = 0; i < r * 3; i++) {
    const [x, y] = point(inner + random() * width, h, random() * tau);
    rect(c, x, y, 1, 1, random() > 0.5 ? "#fff5cc" : "#994a2f6b");
  }
}

function water(c: Brush, r: number, h: number, random: Random) {
  c.save();
  ellipse(c, r, h);
  c.clip();
  const gradient = c.createLinearGradient(0, cy - h - r / 2, 0, cy - h + r / 2);
  gradient.addColorStop(0, "#082f4a");
  gradient.addColorStop(0.5, "#14658a");
  gradient.addColorStop(1, "#094267");
  c.fillStyle = gradient;
  c.fill();
  for (let i = 0; i < r * r * 0.15; i++) {
    const a = random() * tau,
      dist = Math.sqrt(random()) * r;
    const [x, y] = point(dist, h, a);
    const shine = x - cx + (y - cy + h) * 1.5;
    const glint =
      random() < (Math.abs(shine - 0.36 * r) < r * 0.32 ? 0.13 : 0.022);
    const tones = glint
      ? ["#e2984980", "#ffc25fbb", "#fff6cce6"]
      : ["#092f4a66", "#3985b280", "#94ccdfab"];
    const w = 2 + Math.floor(random() * 8);
    rect(c, Math.floor(x), Math.floor(y), w, 1.6, tones[0]);
    rect(c, Math.floor(x) - 1, Math.floor(y) - 1, w, 1, tones[1]);
    if (random() < 0.57)
      rect(c, Math.floor(x) + 1, Math.floor(y) - 2, w * 0.46, 1, tones[2]);
  }
  arc(c, r - 2, h, "#0829448c", 6, Math.PI, tau);
  c.restore();
}

// Draw the two side spills behind the stonework and the front spills over it.
function spill(c: Brush, index: number, side: boolean, random: Random) {
  const { radius: r, height: h } = rims[index];
  const drop = h - rims[index - 1].height;
  const count = [0, 12, 8, 6][index];
  for (let i = 0; i < (side ? 2 : count / 2 - 1); i++) {
    const a = side ? i * Math.PI : ((i + 1) * tau) / count;
    const [x, y] = point(r + 12, h - drop, a);
    for (let k = 1; k <= 3; k++) {
      c.beginPath();
      c.ellipse(x, y, 6 * k, 2 * k, 0, 0, tau);
      c.strokeStyle = k === 1 ? "#d8ffff" : "#8ddeff94";
      c.stroke();
    }
    for (let j = -2; j <= 2; j++) {
      const angle = a + (j * 3) / r;
      const [sx, sy] = point(r - (side ? 1 : 5), h, angle),
        [tx, ty] = point(r + 9 + random() * 6, h - drop, angle);
      c.beginPath();
      c.moveTo(sx, sy);
      c.quadraticCurveTo(tx, sy - 3, tx, ty);
      c.strokeStyle = "#92d9ff8c";
      c.lineWidth = 3;
      c.stroke();
      c.strokeStyle = j % 2 ? "#fbffffd9" : "#c4efffd9";
      c.lineWidth = 1;
      c.stroke();
      for (let k = 0; k < 4; k++) {
        const t = random();
        rect(
          c,
          tx + (sx - tx) * (1 - t) ** 2,
          sy + (ty - sy) * t * t,
          1,
          2 + random() * 3,
          "#f3fff9",
        );
      }
    }
    for (let k = 0; k < 36; k++) {
      rect(
        c,
        x + random() * 18 - 9,
        y + random() * 6 - 4,
        random() * 2 + 1,
        1.5,
        k % 3 ? "#e0faff" : "#70cbff",
      );
    }
  }
}

export function drawPark(c: Brush) {
  c.save();
  let seed = 53;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const park = garden(c);
  drawTerraces(c, park);
  promenade(c, random);
  for (const [i, { radius: r, height: h, lip }] of rims.entries()) {
    if (i) {
      spill(c, i, true, random);
      const base = rims[i - 1].height,
        neck = Math.round(r * 0.29);
      c.beginPath();
      c.ellipse(cx + 6, cy - base + 1, r * 0.77, r * 0.34, 0, 0, tau);
      c.fillStyle = "#06284299";
      c.fill();
      stone(
        c,
        [
          [base, neck + 9],
          [base + 3, neck + 9, 2],
          [base + 5, neck + 5, 5],
          [base + 8, neck, 2],
          [h - 23, neck - 3, 4],
          [h - 19, neck + 4, 3],
          [h - 16, neck + 6, 5],
        ],
        random,
        20,
      );
      stone(
        c,
        [
          [h - 18, neck + 5],
          [h - 16, r - 11, 1],
          [h - 14, r - 6, 3],
          [h - 11, r - 5, 1],
          [h - 6, r - 4, 3],
          [h - 4, r, 5],
          [h, r, 4],
        ],
        random,
        Math.round(r / 4),
      );
    } else {
      stone(
        c,
        [
          [0, r],
          [3, r, 1],
          [5, r - 3, 4],
          [11, r - 4, 3],
          [13, r, 5],
          [h, r, 3],
        ],
        random,
        65,
      );
    }
    water(c, r - lip + 1, h, random);
    coping(c, r, h, lip, random);
    arc(c, r - 1, h + 0.5, "#fff2a5", 1.3, 0.12, Math.PI - 0.12);
    if (i) spill(c, i, false, random);
  }
  const top = rims.at(-1)!.height;
  stone(
    c,
    [
      [top, 9],
      [top + 4, 9, 3],
      [top + 6, 5, 6],
      [top + 10, 4, 5],
    ],
    random,
    6,
  );
  for (let j = -4; j <= 4; j++) {
    c.beginPath();
    c.moveTo(cx, cy - top - 10);
    c.quadraticCurveTo(
      cx + j,
      cy - top - 65 + Math.abs(j) * 6,
      cx + j * 4,
      cy - top + 2,
    );
    c.strokeStyle = j % 2 ? "#ffffffdd" : "#90dcffbd";
    c.lineWidth = 1.5;
    c.stroke();
    for (let k = 0; k < 6; k++)
      rect(
        c,
        cx + j * 4 + random() * 5 - 2,
        cy - top + random() * 4 - 3,
        2,
        1,
        "#c2efff",
      );
  }
  c.restore();
  drawForeground(c, park);
}

// Only branches rooted on the near side of the pool cross the paving.
// Keep a solid interior, then pick out individual leaf tips in a narrow
// strip around the silhouette. This also excludes the baked-in stonework.
function drawForeground(c: Brush, park: HTMLCanvasElement) {
  const source = park.getContext("2d")!;
  function leaves(
    x: number,
    y: number,
    w: number,
    h: number,
    dx: number,
    dy: number,
    edge: (x: number, y: number) => number,
  ) {
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    const pixels = source.getImageData(x, y, w, h);
    const data = pixels.data;
    for (let i = 0; i < w * h; i++) {
      const depth = edge(i % w, Math.floor(i / w));
      const r = data[i * 4],
        g = data[i * 4 + 1],
        b = data[i * 4 + 2];
      if (
        depth < 0 ||
        (depth < 12 && (r > g * 1.15 || b > g * 0.68 || g < 108 - depth * 9))
      )
        data[i * 4 + 3] = 0;
    }
    layer.getContext("2d")!.putImageData(pixels, 0, 0);
    c.drawImage(layer, dx, dy);
  }
  leaves(0, 552, 89, 88, 0, 552, (x, y) => (y < 38 && x > 70 ? -1 : 9));
  // Continue the lower border with one of the park's existing crowns.
  leaves(440, 445, 202, 61, 62, 579, (x, y) => y - 6 - ((x - 96) / 17) ** 2);
  leaves(
    372,
    450,
    117,
    128,
    372,
    450,
    (x, y) => x - 87 + y * 0.76 + Math.sin(y * 0.15) * 4,
  );
}
