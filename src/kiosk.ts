import { footprint, kiosk, project as p, slope, type Point } from "./isometric";

import {
  type Brush,
  ink,
  dark,
  gold,
  cream,
  shape,
  line,
  rect,
  vendor,
  teaSet,
} from "./drawing";
const { left, right, depth, counter, eave, ridge, overhang } = kiosk;
// Painted panels on the elevation. Heights run upward from the plinth.
function panel(c: Brush, x: number, w: number) {
  rect(c, x, -31, w, 26, "#08716b");
  for (let j = 1; j < w - 2; j += 5) {
    rect(c, x + j, -30, 4, 24, "#15958a");
    rect(c, x + j, -30, 1, 24, "#32b5a1");
  }
  for (const [offset, tone] of [
    [4, ink],
    [5, gold],
    [6, dark],
  ] as const) {
    rect(c, x + offset, -31 + offset, w - 2 * offset, 26 - 2 * offset, tone);
  }
  const m = x + w / 2;
  for (const dx of [-1, 1]) {
    shape(
      c,
      [
        [m, -18],
        [m + dx * 10, -22],
        [m + dx * 7, -18],
        [m, -16],
      ],
      "#a9bf40",
    );
  }
  for (const [a, b] of [
    [0, -3],
    [-3, 0],
    [3, 0],
    [0, 3],
  ])
    rect(c, m - 1.5 + a, -19.5 + b, 3, 3, cream);
  rect(c, m - 1.5, -19.5, 3, 3, gold);
}

function post(c: Brush, x: number) {
  rect(c, x - 3, -eave, 7, eave - 5, dark);
  rect(c, x - 2, -eave, 4, eave - 6, "#078074");
  rect(c, x - 2, -eave, 1, eave - 6, "#4ad7b5");
  for (const h of [11, counter + 4, 75]) {
    rect(c, x - 4, -h, 9, 5, ink);
    rect(c, x - 3, -h, 7, 4, "#cd7323");
    rect(c, x - 3, -h, 6, 2, gold);
  }
}
function walls(c: Brush) {
  c.save();
  c.transform(1, slope, 0, 1, 0, 0);
  const span = right - left;
  rect(c, left, -eave, span, eave, ink);
  rect(c, left, -eave, span, eave - counter, "#442523");
  for (let j = left; j < right; j += 6) rect(c, j, -74, 5, 40, "#593124");
  for (const h of [44, 59]) {
    rect(c, left, -h, span, 4, ink);
    rect(c, left, -h, span, 1.5, "#cc7434");
    for (let i = 0; i < 16; i++) {
      const x = left + 4 + i * 11;
      rect(
        c,
        x,
        -h - 9,
        8,
        9,
        ["#98612a", "#804132", "#b87530", "#587368"][i % 4],
      );
      rect(c, x + 1, -h - 7, 2, 5, "#fec574");
      rect(c, x, -h - 10, 8, 2, "#d49652");
    }
  }
  rect(c, left, -6, span, 5, "#653329");
  rect(c, left, -6, span, 1, "#b86030");
  for (const [x, w] of [
    [left, 56],
    [-56, 64],
    [8, 56],
  ])
    panel(c, x, w);
  for (const x of [left, -56, 8, right - 3]) post(c, x);
  c.restore();

  // Right wall has its own receding basis. Both walls start at the same corner.
  c.save();
  c.translate(...p(right, 0));
  c.transform(1, -slope, 0, 1, 0, 0);
  rect(c, 0, -eave, depth, eave, ink);
  rect(c, 1, -eave, depth - 2, eave - 5, "#073d40");
  for (let i = 2; i < depth - 2; i += 5) {
    rect(c, i, -eave, 4, eave - 7, "#096162");
    rect(c, i, -eave, 1, eave - 7, "#117469");
  }
  rect(c, 1, -6, depth - 2, 5, "#482422");
  rect(c, 1, -7, depth - 2, 1, "#b2612c");
  rect(c, 0, -21, depth, 2, "#b78642");
  post(c, 3);
  post(c, depth - 4);
  // Framed iced tea poster.
  c.translate(0, -5);
  rect(c, 13, -70, 38, 45, ink);
  rect(c, 14, -69, 36, 43, gold);
  rect(c, 16, -67, 32, 39, "#f7d293");
  rect(c, 17, -67, 31, 37, "#fff0c2");
  line(c, [32, -52], [38, -64], dark, 2);
  shape(
    c,
    [
      [21, -56],
      [43, -56],
      [39, -34],
      [25, -34],
    ],
    "#c45c1b",
    ink,
  );
  rect(c, 24, -53, 16, 7, "#f8a523");
  rect(c, 25, -52, 4, 4, cream);
  rect(c, 31, -51, 3, 3, cream);
  rect(c, 26, -45, 2, 7, "#ffac33");
  rect(c, 21, -57, 22, 2, "#fff");
  shape(
    c,
    [
      [38, -34],
      [41, -41],
      [47, -43],
      [44, -36],
    ],
    "#568628",
    dark,
  );
  c.restore();
}

function roof(c: Brush) {
  const a = left - overhang,
    b = right + overhang;
  const d = depth + overhang,
    m = depth / 2;
  const pitch = (ridge - eave) / (m + overhang);
  const l = p(a, -overhang, eave),
    r = p(b, -overhang, eave);
  const back = p(b, d, eave),
    far = p(a, d, eave);
  const start = p(left + m, m, ridge),
    end = p(right - m, m, ridge);
  // Overhanging roof boards share one plane with the window frames.
  for (const [from, to] of [
    [l, r],
    [r, back],
  ]) {
    line(c, [from[0], from[1] + 3], [to[0], to[1] + 3], ink, 7);
    line(c, [from[0], from[1] + 4], [to[0], to[1] + 4], gold, 1.5);
  }
  shape(c, [l, far, start], "#b84418", ink);
  shape(c, [far, back, end, start], "#df6222", ink);
  // Each course follows the hip from the eave to the ridge.
  for (const side of [false, true]) {
    const corners = side ? [r, back, end] : [l, r, end, start];
    c.save();
    shape(c, corners, side ? "#8a301f" : "#c64918", ink);
    c.clip();
    const tile = (u: number, v: number) =>
      side
        ? p(b - v, u, eave + v * pitch)
        : p(u, v - overhang, eave + v * pitch);
    for (let v = m + overhang - 4; v >= 0; v -= 4) {
      for (let u = side ? -8 : a; u < (side ? d : b); u += 8) {
        const clay = side
          ? ["#bd401e", "#b83819", "#cf4a1a"]
          : ["#ee6616", "#e65717", "#ff7b1d"];
        const tone = clay[Math.abs(u / 8 + v / 4) % 3];
        shape(
          c,
          [tile(u, v), tile(u + 8, v), tile(u + 8, v + 4), tile(u, v + 4)],
          tone,
        );
        line(c, tile(u, v), tile(u + 8, v), "#83331b", 1.3);
        line(c, tile(u, v), tile(u, v + 4), "#91311a", 1.4);
        line(
          c,
          tile(u + 2, v),
          tile(u + 2, v + 4),
          side ? "#e66526" : "#ffac38",
          1.6,
        );
      }
    }
    c.restore();
  }
  for (const [from, to] of [
    [l, start],
    [far, start],
    [start, end],
    [end, r],
    [end, back],
  ]) {
    line(c, from, to, ink, 5);
    line(c, from, to, "#a94216", 3.4);
    line(c, [from[0], from[1] - 1], [to[0], to[1] - 1], "#ffae32", 1.3);
  }
  for (const [x, y] of [start, end]) {
    shape(
      c,
      [
        [x - 5, y],
        [x, y - 11],
        [x + 5, y],
        [x, y + 2],
      ],
      "#df7418",
      ink,
    );
    rect(c, x - 1, y - 7, 2, 6, cream);
  }
}

function awning(c: Brush) {
  c.save();
  c.translate(0, 84 - eave);
  c.transform(1, slope, 0, 1, 0, 0);
  for (let x = left - 8; x < right - 8; x += 8) {
    const orange = (x - left + 8) % 16 === 0;
    shape(
      c,
      [
        [x + 8, -79],
        [x + 16, -79],
        [x + 8, -64],
        [x, -64],
      ],
      orange ? "#ff821c" : "#fff1c5",
    );
    shape(
      c,
      [
        [x, -64],
        [x + 8, -64],
        [x + 8, -60],
        [x + 6, -58],
        [x + 2, -58],
        [x, -60],
      ],
      orange ? "#d34411" : "#e3ab69",
      ink,
    );
  }
  // A tiny hand-lettered sign keeps the same pixel shapes without a loaded font.
  rect(c, -69, -91, 76, 22, ink);
  rect(c, -68, -90, 74, 20, gold);
  rect(c, -66, -88, 70, 16, dark);
  const letters = [
    "111100111100111",
    "111100111001111",
    "000000000000000",
    "111010010010010",
    "111100111100111",
    "101101111101101",
  ];
  letters.forEach((glyph, i) => {
    for (let j = 0; j < 15; j++)
      if (glyph[j] === "1")
        rect(
          c,
          -54 + 8 * i + 2 * (j % 3),
          -85 + 2 * Math.floor(j / 3),
          2,
          2,
          cream,
        );
  });
  for (const x of [-61, -2]) rect(c, x, -81, 3, 3, gold);
  c.restore();
}

export function drawKiosk(c: Brush, cart: HTMLImageElement) {
  // Contact and cast shadows begin at the plinth.
  const base = footprint(left, right, depth);
  const [a, b, d] = base;
  shape(
    c,
    [
      a,
      b,
      d,
      [d[0] + 11, d[1] + 8],
      [b[0] + 11, b[1] + 8],
      [a[0] + 11, a[1] + 8],
    ],
    "#24152f66",
  );
  walls(c);
  // The ledge projects toward the queue and stops at the side post.
  const ledge = footprint(left, right, -8, counter);
  shape(
    c,
    [ledge[3], ledge[2], p(right, -8, counter - 3), p(left, -8, counter - 3)],
    "#73331a",
    ink,
  );
  shape(c, ledge, "#eda055", ink);
  line(c, ledge[3], ledge[2], "#ffce79", 1.4);

  // Draw people and round containers as upright sprites on the counter.
  vendor(c, cart, p(-22, -3, counter));
  teaSet(c, cart, p(left + 21, -4, counter), p(-63, -4, counter));
  for (const x of [-61, 4]) {
    const [u, v] = p(x, 0, 68);
    const glow = c.createRadialGradient(u, v, 1, u, v, 19);
    glow.addColorStop(0, "#ffdc47a0");
    glow.addColorStop(1, "#ff960000");
    c.fillStyle = glow;
    c.fillRect(u - 20, v - 20, 40, 40);
    line(c, [u, v - 14], [u, v - 4], ink, 2);
    shape(
      c,
      [
        [u - 2, v - 6],
        [u + 2, v - 6],
        [u + 6, v],
        [u + 5, v + 4],
        [u - 5, v + 4],
        [u - 6, v],
      ],
      "#ff931c",
      ink,
    );
    rect(c, u - 3, v - 2, 6, 5, cream);
    rect(c, u - 6, v + 1, 12, 1, "#dc641b");
  }
  roof(c);
  awning(c);
}
