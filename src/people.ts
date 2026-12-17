import { line, rect, shape, type Brush } from "./drawing";
import type { Point } from "./isometric";

type Palette = readonly [string, string, string];
const ink = "#201724",
  cream = "#fff4d8";
const hair: Palette = ["#1f1926", "#352a33", "#54434a"];
const denim: Palette = ["#21253c", "#374975", "#5e79a0"];
const black: Palette = ["#18192c", "#303044", "#52546b"];
const red: Palette = ["#8a1632", "#db2840", "#ff6754"];
const gold: Palette = ["#ae541f", "#f69a1d", "#ffe353"];
const ocean: Palette = ["#153967", "#2675bd", "#69c9ef"];
const jade: Palette = ["#0a4646", "#128682", "#5ee1bc"];
const ivory: Palette = ["#938697", "#e6dfe5", "#fffde9"];
const lilac: Palette = ["#593467", "#a861a0", "#ffacce"];
const green: Palette = ["#2c512c", "#65a533", "#b6da4a"];
const skin: Palette[] = [
  ["#8d4834", "#df9162", "#ffc488"],
  ["#683227", "#b96742", "#ed9c62"],
  ["#ac5941", "#f0a678", "#ffd79d"],
  ["#552b2c", "#884830", "#c4764e"],
];
type Look = {
  head:
    | "quiff"
    | "scarf"
    | "grey"
    | "bun"
    | "curly"
    | "cap"
    | "ponytail"
    | "peci"
    | "bob"
    | "hood";
  outfit:
    | "shirt"
    | "tunic"
    | "batik"
    | "jacket"
    | "kit"
    | "stripes"
    | "overalls"
    | "dress"
    | "hoodie";
  top: Palette;
  bottom: Palette;
  skin: number;
  height: number;
  width: number;
  accent: Palette;
  bag?: "pack" | "satchel";
  glasses?: boolean;
};

// Keep roles recognizable while allowing different builds within each group.
const office: Look[] = [
  {
    head: "quiff",
    outfit: "shirt",
    top: ["#5572a0", "#95b4ec", "#e8f1ff"],
    bottom: black,
    skin: 0,
    height: 63,
    width: 1,
    accent: red,
    glasses: true,
  },
  {
    head: "scarf",
    outfit: "tunic",
    top: jade,
    bottom: black,
    skin: 1,
    height: 59,
    width: 1,
    accent: ivory,
    bag: "satchel",
  },
  {
    head: "grey",
    outfit: "batik",
    top: gold,
    bottom: black,
    skin: 1,
    height: 61,
    width: 1.14,
    accent: hair,
    glasses: true,
  },
  {
    head: "bun",
    outfit: "jacket",
    top: denim,
    bottom: black,
    skin: 2,
    height: 64,
    width: 0.92,
    accent: red,
    bag: "satchel",
  },
];
const team: Look[] = [
  {
    head: "quiff",
    outfit: "kit",
    top: red,
    bottom: ivory,
    skin: 0,
    height: 61,
    width: 1,
    accent: ivory,
  },
  {
    head: "curly",
    outfit: "kit",
    top: ocean,
    bottom: denim,
    skin: 3,
    height: 65,
    width: 1.06,
    accent: gold,
  },
  {
    head: "ponytail",
    outfit: "kit",
    top: jade,
    bottom: black,
    skin: 2,
    height: 58,
    width: 0.93,
    accent: ivory,
  },
  {
    head: "cap",
    outfit: "jacket",
    top: green,
    bottom: denim,
    skin: 1,
    height: 60,
    width: 1.08,
    accent: black,
    bag: "pack",
  },
];
const locals: Look[] = [
  {
    head: "cap",
    outfit: "stripes",
    top: ivory,
    bottom: denim,
    skin: 0,
    height: 51,
    width: 0.94,
    accent: red,
    bag: "pack",
  },
  {
    head: "ponytail",
    outfit: "overalls",
    top: gold,
    bottom: denim,
    skin: 1,
    height: 60,
    width: 0.96,
    accent: red,
  },
  {
    head: "peci",
    outfit: "batik",
    top: jade,
    bottom: black,
    skin: 1,
    height: 64,
    width: 1.12,
    accent: gold,
  },
  {
    head: "scarf",
    outfit: "tunic",
    top: lilac,
    bottom: denim,
    skin: 2,
    height: 57,
    width: 1.08,
    accent: ["#742d48", "#c24461", "#ff8881"],
  },
  {
    head: "bob",
    outfit: "dress",
    top: red,
    bottom: red,
    skin: 0,
    height: 62,
    width: 0.93,
    accent: ivory,
    bag: "satchel",
  },
  {
    head: "hood",
    outfit: "hoodie",
    top: gold,
    bottom: denim,
    skin: 3,
    height: 57,
    width: 1.06,
    accent: gold,
  },
  {
    head: "curly",
    outfit: "stripes",
    top: ocean,
    bottom: black,
    skin: 3,
    height: 63,
    width: 1.04,
    accent: ivory,
    glasses: true,
  },
  {
    head: "grey",
    outfit: "jacket",
    top: lilac,
    bottom: black,
    skin: 0,
    height: 58,
    width: 1.03,
    accent: jade,
    bag: "pack",
  },
];

const cast = { office, team, locals };
type Role = keyof typeof cast;
export function visitorLooks(day: number) {
  // Walk the complete visitor schedule in order, including off-screen
  // arrivals. A recurring group (e.g. every fourth visitor) rotates through
  // its own cast without borrowing the game's random generator.
  const next = { office: day, team: day, locals: day };
  return (visitor: { office?: boolean; player: boolean; regular?: number }) => {
    const role: Role = visitor.office
      ? "office"
      : visitor.player
        ? "team"
        : "locals";
    return { role, variant: visitor.regular ?? next[role]++ };
  };
}

export type Pedestrian = {
  x: number;
  y: number;
  left: boolean;
  away: boolean;
  frame: number;
  waiting: boolean;
  drink: boolean;
  role: Role;
  variant: number;
  atCounter?: boolean;
  regular?: boolean;
  msg?: string;
};

function oval(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  border = false,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fillStyle = color;
  c.fill();
  if (border) {
    c.strokeStyle = ink;
    c.lineWidth = 1.4;
    c.stroke();
    c.lineWidth = 1;
  }
}
function head(c: Brush, l: Look, back: boolean, step: number) {
  const { head, accent } = l,
    face = skin[l.skin];
  const scarf = head === "scarf" || head === "hood";
  const locks = scarf ? accent : head === "grey" ? ivory : hair;
  const bob = head === "bob";
  if (scarf) {
    shape(
      c,
      [
        [-10, -3],
        [9, -3],
        [12, 10],
        [3, 16],
        [-12, 11],
      ],
      locks[0],
      ink,
    );
    shape(
      c,
      [
        [-9, 0],
        [6, 4],
        [9, 10],
        [1, 14],
        [-11, 9],
      ],
      locks[1],
    );
    line(c, [-8, 7], [1, 12], locks[2], 1.4);
  }
  if (bob) oval(c, 0, 1, 11, 11, hair[0], true);
  if (head === "ponytail") {
    oval(c, -10, -6, 5, 5, hair[1], true);
    shape(
      c,
      [
        [-14, -6],
        [-17, 4 + step],
        [-19, 8 + step],
        [-12, 6],
        [-8, -4],
      ],
      hair[1],
      ink,
    );
    rect(c, -10, -8, 3, 7, accent[1]);
  }
  if (head === "bun") {
    oval(c, -6, -9, 5, 5, hair[1], true);
    line(c, [-8, -6], [-3, -9], accent[2], 2);
  }
  const radius = scarf || head === "curly" ? 10.5 : 9;
  oval(c, 0, -1, radius, 9.7, locks[0], true);
  oval(c, -1, -3, radius - 1, 7.4, locks[1]);
  oval(c, -3, -6, 5, 2.6, locks[2]);
  if (!scarf && head !== "cap") {
    for (const i of [-6, -3, 0, 3]) line(c, [i, -7], [i - 3, -4], locks[1]);
    if (head === "quiff") {
      shape(
        c,
        [
          [-9, -3],
          [-11, -7],
          [-6, -7],
          [-7, -11],
          [2, -9],
          [6, -10],
          [5, -6],
        ],
        hair[1],
        ink,
      );
      line(c, [-7, -6], [3, -7], hair[2], 2);
    }
  }
  if (!back) {
    // Cheek, ear and fringe in a three-quarter view.
    shape(
      c,
      [
        [-5, 1],
        [1, 0],
        [7, -4],
        [9, 0],
        [9, 6],
        [5, 10],
        [0, 9],
        [-5, 5],
      ],
      face[1],
      ink,
    );
    shape(
      c,
      [
        [-4, 2],
        [2, 1],
        [7, -2],
        [6, 6],
        [2, 8],
        [-2, 6],
      ],
      face[2],
    );
    if (!scarf) oval(c, -4, 4, 2, 2.5, face[1], true);
    if (l.glasses) {
      rect(c, -2, 2, 11, 1, ink);
      for (const x of [1, 7]) {
        oval(c, x, 3, 2.4, 2.1, "#f7c897", true);
        rect(c, x, 2, 1, 2, ink);
      }
    } else {
      rect(c, 1, 3, 2, 2, ink);
      rect(c, 7, 2, 1.5, 2, ink);
    }
    if (head === "peci" || (head === "grey" && l.glasses))
      rect(c, 2, 6, 6, 2, head === "grey" ? cream : hair[0]);
    else rect(c, 4, 7, 2, 1, face[0]);
  } else if (!scarf && !bob) oval(c, 8, 3, 1.7, 2.4, face[1], true);
  if (head === "curly") {
    for (const [x, y] of [
      [-8, -1],
      [-8, -6],
      [-5, -9],
      [0, -9],
      [5, -8],
      [8, -6],
      [3, -4],
      [-3, -4],
    ]) {
      oval(c, x, y, 4, 3.8, hair[0]);
      oval(c, x - 1, y - 1, 2.5, 2, hair[1]);
    }
  } else if (head === "cap") {
    oval(c, 0, -5, 10, 7, accent[1], true);
    oval(c, -3, -7, 5, 3, accent[2]);
    shape(
      c,
      [
        [-3, -2],
        [9, -6],
        [15, -4],
        [13, -2],
        [2, 0],
      ],
      accent[0],
      ink,
    );
    rect(c, 3, -9, 3, 3, cream);
  } else if (head === "peci") {
    shape(
      c,
      [
        [-9, 0],
        [-10, -9],
        [7, -12],
        [9, -4],
        [4, -1],
      ],
      black[0],
      ink,
    );
    oval(c, -1, -10, 8.5, 2.6, black[1], true);
    line(c, [-8, -2], [2, -3], black[2]);
  }
}

function umbrella(c: Brush, colors: Palette) {
  // The crown is above the handle, with a dark underside and a scalloped rim.
  oval(c, 0, 0, 27, 10, colors[0], true);
  const ribs: Point[] = [
    [-28, 0],
    [-22, 6],
    [-9, 10],
    [6, 11],
    [20, 7],
    [28, 0],
  ];
  for (let i = 1; i < ribs.length; i++) {
    const [x, y] = ribs[i - 1],
      [a, b] = ribs[i];
    c.beginPath();
    c.moveTo(0, -16);
    c.quadraticCurveTo(x * 0.89, -15, x, y);
    c.quadraticCurveTo((x + a) / 2, (y + b) / 2 - 4, a, b);
    c.quadraticCurveTo(a * 0.89, -15, 0, -16);
    c.fillStyle = colors[[0, 2, 1, 1, 0, 0][i]];
    c.fill();
    c.strokeStyle = colors[0];
    c.stroke();
    line(c, [x + 1, y - 2], [(x + a) / 2, (y + b) / 2 - 4], "#ffefc68a");
    line(c, [0, -16], [x * 0.55, -10], "#fff4be46");
    rect(c, x - 1, y, 2, 2, ink);
  }
  line(c, [-2, -15], [-13, -10], "#fff6d77d", 2);
  rect(c, -1, -19, 3, 5, ink);
  rect(c, 0, -18, 1, 2, cream);
}

// Articulated shoulders, knees and shoes share a pivot between the soles.
// The far arm takes the umbrella. The near arm stays free for the drink.
function pose(
  c: Brush,
  l: Look,
  back: boolean,
  frame: number,
  drink: boolean,
  cover: "none" | "open" | "folded",
  mirroredNumber: boolean,
) {
  const { top, bottom, outfit, accent } = l,
    face = skin[l.skin];
  const raining = cover !== "none";
  const kit = outfit === "kit",
    dress = outfit === "dress";
  const stride = [1, 0, -1, 0, 0][frame],
    lift = [0, -1, 0, 1, 0][frame];
  const near = back ? 1 : -1;
  const bounce = frame === 4 ? 0 : Math.abs(stride);
  const hip = -24 + bounce;
  c.lineCap = "round";
  c.lineJoin = "round";
  function segment(points: Point[], width: number, palette: Palette) {
    for (const [size, color, dx] of [
      [width + 2, ink, 0],
      [width, palette[0], 0],
      [width - 1.5, palette[1], -0.5],
      [1, palette[2], -width / 3],
    ] as const) {
      c.beginPath();
      for (const [x, y] of points) c.lineTo(x + dx, y);
      c.strokeStyle = color;
      c.lineWidth = size;
      c.stroke();
    }
    c.lineWidth = 1;
  }
  function leg(side: number) {
    const phase = side * near * stride;
    const up = side * near * lift > 0;
    const foot = side * 3 + phase * 7 - (up ? 3 : 0);
    const heel =
      -3 -
      (up
        ? 5
        : phase !== 0
          ? (back ? phase > 0 : phase < 0)
            ? 5
            : 0
          : frame === 4 && side !== near
            ? 2
            : 0);
    const knee: Point = [
      side * 3 + phase * 3 + (up ? 4 : 1),
      hip + 10 - (up ? 2 : 0),
    ];
    const thigh: Point = [side * 3, hip];
    segment([thigh, knee, [foot, heel]], 5.7, kit || dress ? face : bottom);
    if (kit) {
      segment([thigh, knee], 7, bottom);
      line(c, [foot, heel - 4], [foot, heel], cream, 5);
    }
    const shoe =
      kit || l.bag === "pack" || outfit === "overalls" ? ivory : black;
    const sy = heel + (back ? -1 : 0);
    line(c, [foot, heel], [foot + 4, sy], ink, 6);
    line(c, [foot, heel], [foot + 4, sy], shoe[1], 3.5);
    rect(c, foot + 1, sy - 1, 3, 1, shoe[2]);
  }
  leg(-near);
  leg(near);
  c.translate(0, bounce);
  const handle: Point = [-near * 14, -36];
  const cup: Point = [near * 12 + 2, -29];
  function arm(side: number) {
    const close = side === near;
    const swing = -side * near * stride;
    const shoulder: Point = [side * 7, -40 + (close ? 1 : -1)];
    const elbow: Point = [side * 9 + swing * 3 - 1, -32 + (close ? 1 : -2)];
    const hand: Point =
      close && drink
        ? cup
        : !close && raining
          ? handle
          : [
              side * 9 + swing * 6 + 1,
              -24 +
                (close ? 0 : -3) +
                (back ? -swing : swing) * 2 -
                Math.abs(swing) * 2,
            ];
    const long = ["jacket", "tunic", "hoodie"].includes(outfit);
    segment([shoulder, elbow, hand], 4.4, long ? top : face);
    segment([shoulder, elbow], 6.2, top);
    if (!long)
      line(
        c,
        [elbow[0] - 2, elbow[1] - 1],
        [elbow[0] + 2, elbow[1]],
        top[0],
        2,
      );
    if (kit)
      line(
        c,
        [elbow[0] - 2, elbow[1] - 1],
        [elbow[0] + 2, elbow[1]],
        cream,
        1.7,
      );
    oval(c, ...hand, 2.6, 2.7, face[1], true);
    rect(c, hand[0] - 1, hand[1] - 1, 2, 2, face[2]);
  }
  const canopy =
    l.head === "ponytail"
      ? jade
      : l.head === "cap"
        ? ocean
        : accent === black || accent === hair || outfit === "shirt"
          ? gold
          : accent;
  if (cover === "folded") {
    const [x, y] = handle;
    line(c, [x, y - 2], [x, y + 29], ink, 2);
    shape(
      c,
      [
        [x - 3, y + 5],
        [x + 3, y + 5],
        [x, y + 27],
      ],
      canopy[1],
      ink,
    );
    rect(c, x - 2, y + 11, 4, 2, canopy[0]);
  } else if (cover === "open") {
    line(c, handle, [-near * 7, -71], ink, 2.5);
    line(c, handle, [-near * 7, -71], ivory[1]);
  }
  arm(-near);
  const hem = outfit === "tunic" ? -15 : dress ? -10 : -24,
    w = dress ? 13 : outfit === "tunic" ? 11 : 9;
  shape(
    c,
    [
      [-9, -40],
      [-5, -45],
      [5, -45],
      [9, -40],
      [8, -31],
      [w, hem - 2],
      [1, hem],
      [-w, hem - 2],
    ],
    top[0],
    ink,
  );
  shape(
    c,
    [
      [-8, -40],
      [-4, -44],
      [5, -43],
      [6, -32],
      [w - 3, hem - 3],
      [0, hem - 1],
      [-w + 1, hem - 3],
    ],
    top[1],
  );
  line(c, [-6, -40], [-4, -31], top[2], 2);
  line(c, [-6, hem - 4], [2, hem - 2], top[0]);
  line(c, [3, hem - 4], [w - 2, hem - 5], top[2]);
  line(c, [-3, -38], [-4, -33], top[2]);
  const middle = back ? -3 : 3;
  if (outfit === "stripes" || dress) {
    for (let y = -39; y < hem - 1; y += 5)
      line(c, [-7, y - 1], [7, y], accent[1], 2);
  } else if (outfit === "batik") {
    for (let x = -6; x < 8; x += 5)
      for (let y = -40; y < -25; y += 6) {
        const h = y + (x % 3);
        shape(
          c,
          [
            [x, h - 3],
            [x + 2, h],
            [x, h + 3],
            [x - 2, h],
          ],
          top[0],
        );
        rect(c, x - 1, h - 1, 2, 2, cream);
      }
  } else if (outfit === "kit") {
    if (back) {
      // Keep the shirt number readable even on mirrored leftward steps.
      const number =
        top === red
          ? [7, 1, 2, 2, 2]
          : top === ocean
            ? [5, 5, 7, 1, 1]
            : [7, 5, 7, 1, 7];
      number.forEach((bits, y) => {
        for (let x = 0; x < 3; x++)
          if (bits & (4 >> x))
            rect(
              c,
              -4 + (mirroredNumber ? 2 - x : x) * 2,
              -40 + y * 2,
              2,
              2,
              cream,
            );
      });
    } else rect(c, -3, -38, 4, 4, accent[2]);
    line(c, [-8, -40], [-5, -43], cream, 2);
  } else if (outfit === "overalls") {
    rect(c, -8, -33, 16, 9, denim[1]);
    for (const x of [-5, 6]) line(c, [x, -42], [x, -31], denim[1], 3);
    rect(c, -2, -32, 6, 4, denim[2]);
  } else if (!back && (outfit === "shirt" || outfit === "jacket")) {
    shape(
      c,
      [
        [-4, -43],
        [6, -43],
        [middle, -31],
      ],
      cream,
    );
    line(c, [middle, -41], [middle, -28], accent[0], 2);
    rect(c, 0, -41, 5, 3, accent[1]);
  } else if (outfit === "hoodie") {
    shape(
      c,
      [
        [-4, -31],
        [4, -31],
        [7, -26],
        [-6, -26],
      ],
      top[0],
    );
    rect(c, 0, -42, 1, 7, cream);
    rect(c, 4, -42, 1, 5, cream);
  }
  if (l.bag === "satchel") {
    line(c, [7, -41], [-6, -25], "#572d32", 2.5);
    rect(c, -11, -28, 12, 10, ink);
    rect(c, -10, -27, 10, 8, "#a15432");
    rect(c, -10, -27, 10, 4, "#dd8944");
    rect(c, -6, -24, 3, 3, gold[2]);
  }
  if (l.bag === "pack") {
    for (const x of [-6, 6]) line(c, [x, -42], [x, -32], ink, 2);
    const x = back ? -10 : -14,
      w = back ? 15 : 8;
    rect(c, x, -41, w, 17, ink);
    rect(c, x + 1, -40, w - 2, 14, accent[1]);
    rect(c, x + 1, -33, w - 2, 6, accent[0]);
    rect(c, x + 2, -33, w - 4, 1, cream);
  }
  arm(near);
  c.save();
  c.translate(1, -51);
  head(c, l, back, stride);
  c.restore();
  if (drink) {
    const x = cup[0] + (back ? 1 : -7),
      y = cup[1] - 4;
    rect(c, x + 4, y - 4, 2, 6, ink);
    rect(c, x, y, 8, 10, ink);
    rect(c, x + 1, y + 1, 6, 8, "#e97217");
    rect(c, x - 1, y, 10, 2, cream);
    rect(c, x + 2, y + 3, 2, 4, "#fff599");
  }
  if (cover === "open") {
    c.translate(0, -71);
    umbrella(c, canopy);
  }
}

// Keep the marker upright and draw it with the pedestrian's depth layer.
function regularStar(c: Brush, x: number, y: number) {
  const pixels = [
    "....#....",
    "...#o#...",
    "...#o#...",
    "###ooo###",
    "#ooooooo#",
    ".#ooooo#.",
    "..#ooo#..",
    "..#o#o#..",
    "..##.##..",
  ];
  for (const [row, colors] of pixels.entries())
    for (const [column, color] of [...colors].entries()) {
      if (color !== ".")
        rect(
          c,
          x + column * 2 - 9,
          y + row * 2,
          2,
          2,
          color === "#" ? "#442841" : "#fff096",
        );
    }
}
export function pedestrianPainter() {
  const cache = new Map<string, HTMLCanvasElement>();
  return (c: Brush, a: Pedestrian, rain: boolean) => {
    const pool = cast[a.role];
    const index = a.variant % pool.length,
      l = pool[index];
    const back = a.away || a.waiting;
    const frame = a.waiting ? 4 : a.frame;
    const carriesUmbrella =
      rain &&
      l.head !== "hood" &&
      (a.variant + (a.role === "team" ? 1 : 0)) % 3 !== 2;
    const cover = !carriesUmbrella ? "none" : a.atCounter ? "folded" : "open";
    const mirroredNumber = back && a.left && l.outfit === "kit";
    const key = [
      a.role,
      index,
      back,
      frame,
      a.drink,
      cover,
      mirroredNumber,
    ].join("/");
    let sprite = cache.get(key);
    if (!sprite) {
      sprite = document.createElement("canvas");
      sprite.width = 72;
      sprite.height = 104;
      const ctx = sprite.getContext("2d")!;
      ctx.translate(36, 100);
      ctx.scale(l.width, l.height / 62);
      pose(ctx, l, back, frame, a.drink, cover, mirroredNumber);
      cache.set(key, sprite);
    }
    c.save();
    c.translate(a.x, a.y);
    oval(c, 2, -1, 14 * l.width, 4.5, "#17132563");
    if (a.left) c.scale(-1, 1);
    if (rain) {
      // Broken, foreshortened reflection anchored at the feet.
      for (let i = 0; i < 12; i++) {
        c.globalAlpha = (12 - i) * 0.019;
        c.drawImage(
          sprite,
          0,
          96 - i * 4,
          72,
          4,
          -36 + (i % 3),
          1 + i * 2,
          72,
          1,
        );
      }
      c.globalAlpha = 1;
    }
    c.drawImage(sprite, -36, -100);
    c.restore();
    if (a.regular) {
      const clearance = cover === "open" ? (93 * l.height) / 62 : l.height + 5;
      regularStar(c, Math.round(a.x), Math.round(a.y - clearance - 21));
    }
  };
}
