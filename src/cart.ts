import { carts, footprint, project as p, slope } from "./isometric";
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

// Both wheel rims are circles in a vertical plane on the customer side.
// Their bottom tangent is at ground height, independent of the cart length.
function wheel(c: Brush, u: number) {
  c.save();
  c.translate(...p(u, -3, 13));
  c.transform(1, slope, 0, 1, 0, 0);
  const rim = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r * 0.82, r, 0, 0, Math.PI * 2);
    c.fill();
  };
  rim(3, -3, 13, "#261b24");
  rim(0, 0, 13, "#171924");
  rim(0, 0, 12, "#544354");
  rim(0, 0, 10, "#211f2a");
  rim(0, 0, 8, "#123e41");
  for (let i = 0; i < 8; i++) {
    const t = (i * Math.PI) / 4;
    line(c, [0, 0], [7 * Math.cos(t), 8.5 * Math.sin(t)], "#969398", 1.35);
  }
  rim(0, 0, 4, ink);
  rim(0, 0, 2.6, "#b6a99a");
  rim(-0.6, -0.5, 1, "#fff2c4");
  c.restore();
}

function iceBin(c: Brush, left: number, counter: number) {
  const right = left + 15;
  const corner = (u: number, v: number, z: number) => p(u, v, counter + z);
  const a = corner(left, 2, 10),
    b = corner(right, 2, 10),
    d = corner(right, 13, 10),
    f = corner(left, 13, 10);
  shape(c, [a, b, corner(right, 2, 0), corner(left, 2, 0)], "#a6a4b8", ink);
  shape(c, [b, d, corner(right, 13, 0), corner(right, 2, 0)], "#585972", ink);
  shape(c, [a, b, d, f], "#526785", ink);
  for (const v of [10, 6])
    for (const u of [left + 3, left + 7, left + 12]) {
      const [x, y] = corner(u, v, 10);
      rect(c, x - 2, y - 2, 5, 4, "#b9e1f9");
      rect(c, x - 2, y - 2, 4, 2, "#fcfcff");
      rect(c, x + 2, y - 1, 1, 3, "#75a8d4");
    }
  line(c, a, b, "#f6f6ff", 1.8);
  line(c, b, d, "#bab8cc", 1.6);
  const scoop = corner(right - 7, 8, 12);
  const handle = corner(right - 5, 12, 23);
  line(c, scoop, handle, ink, 4);
  line(c, scoop, handle, "#e28b47", 2);
}

export function drawPushcart(
  c: Brush,
  cart: HTMLImageElement,
  level: 1 | 2,
  hasGear: boolean,
) {
  const { left, right, depth, counter, eave, overhang } = carts[level];
  const large = level === 2;
  const [a, b, d, f] = footprint(left, right, depth);
  shape(
    c,
    [a, b, [b[0] + 11, b[1] + 7], [d[0] + 11, d[1] + 7], d, f],
    "#281a3866",
  );
  const trim = large ? gold : "#64ddbe";
  // Cabinet and the two rear legs.
  for (const u of [left + 5, right - 4]) {
    line(c, p(u, depth - 3, 0), p(u, depth - 3, 18), dark, 5);
    line(c, p(u, depth - 3, 1), p(u, depth - 3, 18), "#168379", 2);
  }
  for (const side of [false, true]) {
    c.save();
    c.translate(...p(side ? right : left, 0));
    c.transform(1, side ? -slope : slope, 0, 1, 0, 0);
    const width = side ? depth : right - left;
    rect(c, 0, -counter, width, counter - 7, dark);
    rect(
      c,
      1,
      -counter + 2,
      width - 2,
      counter - 11,
      side ? "#086360" : "#138f84",
    );
    for (let i = 2; i < width - 2; i += 6)
      rect(c, i, -32, 1, 21, side ? "#104949" : "#0e776d");
    rect(c, 1, -31, width - 2, 1.6, trim);
    rect(c, 1, -11, width - 2, 1.6, trim);
    if (!side) {
      const mid = width / 2;
      rect(c, mid - 19, -29, 38, 17, dark);
      rect(c, mid - 18, -28, 36, 15, large ? "#086d67" : "#24bba9");
      rect(c, mid - 17, -27, 34, 1, trim);
      rect(c, mid - 17, -26, 1, 13, "#0d796e");
      rect(c, mid + 16, -26, 1, 13, "#6ed8b6");
      rect(c, mid - 17, -14, 34, 1, "#0a625f");
      if (large) {
        for (const sign of [1, -1]) {
          shape(
            c,
            [
              [mid, -20],
              [mid + sign * 13, -25],
              [mid + sign * 9, -20],
              [mid, -19],
            ],
            "#c8dc4e",
          );
        }
        rect(c, mid - 5, -22, 10, 4, cream);
        rect(c, mid - 2, -25, 4, 10, cream);
        rect(c, mid - 2, -22, 4, 4, gold);
      }
    }
    c.restore();
  }
  wheel(c, left + 18);
  wheel(c, right - 17);
  // A waist-high return on each side leaves an open standing bay.
  const seller = large ? -22 : -8;
  // The shaded inner wall and low shelf are visible past the seller.
  const l = seller - 15,
    r = seller + 15;
  c.save();
  c.beginPath();
  for (const [x, y] of footprint(l, r, depth, counter)) c.lineTo(x, y);
  c.clip();
  shape(
    c,
    [
      p(l, depth, counter),
      p(r, depth, counter),
      p(r, depth, 0),
      p(l, depth, 0),
    ],
    "#144e48",
    dark,
  );
  for (let u = l + 2; u < r; u += 5)
    line(c, p(u, depth, counter), p(u, depth, 0), "#093937");
  line(c, p(l, depth, counter), p(r, depth, counter), ink, 4);
  line(c, p(l, depth, counter), p(r, depth, counter), "#e09950", 2);
  shape(
    c,
    [p(l, 6, counter), p(l, depth, counter), p(l, depth, 0), p(l, 6, 0)],
    "#0d3337",
  );
  c.restore();
  for (const [u0, u1] of [
    [left, seller - 15],
    [seller + 15, right],
  ]) {
    shape(c, footprint(u0, u1, depth, counter), "#b77138", ink);
    for (let v = 5; v < depth - 2; v += 6)
      line(c, p(u0, v, counter), p(u1, v, counter), "#90512a");
    line(c, p(u0, depth, counter), p(u1, depth, counter), "#e6a15b", 1.3);
  }
  shape(c, footprint(left, right, 6, counter), "#da8d45", ink);
  function posts(v: number) {
    for (const u of [left + 2, right - 2]) {
      line(c, p(u, v, counter), p(u, v, eave), dark, 5);
      line(c, p(u - 1, v, counter), p(u - 1, v, eave), "#26b5a1", 1.5);
    }
  }
  posts(depth - 2);
  // Keep the bin behind the front post and clear of the optional equipment.
  c.save();
  if (hasGear) c.translate(...p(0, 14));
  iceBin(c, seller + 16, counter);
  c.restore();
  posts(2);
  // Push handle on the short return.
  for (const v of [4, depth - 4])
    line(c, p(right, v, 31), p(right + 12, v, 31), dark, 3);
  line(c, p(right + 12, 3, 31), p(right + 12, depth - 3, 31), ink, 5);
  line(c, p(right + 12, 3, 32), p(right + 12, depth - 3, 32), "#cf7839", 2);
  shape(c, footprint(left - 2, right + 2, -8, counter), "#dd934b", ink);
  line(c, p(left - 2, -8, counter - 2), p(right + 2, -8, counter - 2), ink, 3);
  line(
    c,
    p(left - 2, -8, counter - 1),
    p(right + 2, -8, counter - 1),
    "#f7c779",
  );
  // Warm highlights on the lip and the underside of the shelf.
  line(
    c,
    p(left - 2, -8, counter - 4),
    p(right + 2, -8, counter - 4),
    "#713119",
    1.8,
  );
  line(c, p(left - 2, 0, counter), p(right + 2, 0, counter), "#f4b66a", 1.1);
  vendor(c, cart, p(seller, -3, counter));
  teaSet(c, cart, p(left + 15, 1, counter), p(left + 36, -2, counter));

  const start = left - overhang,
    end = right + overhang;
  const w = (end - start) / (large ? 13 : 9);
  for (let n = 0; n < (large ? 13 : 9); n++) {
    const u = start + n * w;
    const orange = n % 2 === 0;
    const top = (s: number, z = 0) => p(s, -overhang, eave - z);
    const back = (s: number) => p(s, depth + overhang, eave);
    shape(
      c,
      [top(u), top(u + w), back(u + w), back(u)],
      orange ? "#ff7117" : "#ffe4ad",
      orange ? "#ef5a0c" : "#ffdda0",
    );
    line(c, top(u), top(u + w), orange ? "#ffaf43" : "#fff7d1", 1.4);
    shape(
      c,
      [
        top(u),
        top(u + w),
        top(u + w, 6),
        top(u + w - 2, 9),
        top(u + 2, 9),
        top(u, 6),
      ],
      orange ? "#d64c0b" : "#f2ba76",
      ink,
    );
  }
  for (let v = -overhang; v < depth + overhang; v += 8) {
    shape(
      c,
      [
        p(end, v, eave),
        p(end, v + 8, eave),
        p(end, v + 8, eave - 7),
        p(end, v + 4, eave - 9),
        p(end, v, eave - 7),
      ],
      (v + overhang) % 16 === 0 ? "#b33b12" : "#d89e59",
      ink,
    );
  }
  line(
    c,
    p(start, -overhang, eave),
    p(start, depth + overhang, eave),
    ink,
    1.5,
  );
  line(
    c,
    p(start, depth + overhang, eave),
    p(end, depth + overhang, eave),
    ink,
    1.5,
  );
  if (large) {
    c.save();
    c.translate(...p(-20, -4, eave - 1));
    c.transform(1, slope, 0, 1, 0, 0);
    for (const [size, color] of [
      [13, ink],
      [12, gold],
      [10, dark],
    ] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(0, 0, size * 0.85, size, 0, 0, Math.PI * 2);
      c.fill();
    }
    line(c, [1, -2], [4, -8], cream, 1.5);
    shape(
      c,
      [
        [-5, -4],
        [5, -4],
        [3, 6],
        [-3, 6],
      ],
      "#ff971b",
      cream,
    );
    rect(c, -3, -2, 2, 3, cream);
    c.restore();
  }
}
