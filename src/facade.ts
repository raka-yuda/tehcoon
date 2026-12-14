import { type Brush, line, rect, shape } from "./drawing";
import { slope } from "./isometric";
import { origin, plane } from "./structure";

// All courses and floor openings are measured on the same vertical plane.
// One pitch includes the visible front and return of the next pier.
export const officePoint = origin(354, 230);
const p = officePoint;
const panes = 4,
  pane = 24,
  pierFace = 16,
  reveal = 8;
const opening = panes * pane;
const pier = pierFace + reveal;
export const pitch = opening + pier;
const firstFloor = 168,
  floorHeight = 96;
export const lobbyWidth = 2 * pitch - pier;
export const paneWidth = pane;

export const bayCenter = opening / 2;
const ink = "#12273d";
const stone = ["#e5d1bc", "#eddac7", "#e8d5c2", "#e3cdb9"];

// Each window strip is drawn face-on, then projected once. This keeps the
// sill and head continuous even when the upper floors leave the viewport.
function windows(c: Brush, u: number, z: number, h: number) {
  c.save();
  c.translate(...p(u, 0, z));
  c.transform(1, slope, 0, 1, 0, 0);
  c.beginPath();
  c.rect(0, -h, opening, h);
  c.clip();
  const glass = c.createLinearGradient(0, -h, 0, 0);
  glass.addColorStop(0, "#071831");
  glass.addColorStop(0.28, "#0a2a4c");
  glass.addColorStop(0.78, "#165188");
  glass.addColorStop(1, "#3477a2");
  c.fillStyle = glass;
  c.fillRect(0, -h, opening, h);

  // The light changes between panes, but the reflection crosses the whole bay.
  const index = u / pitch;
  for (let i = 0; i < panes; i++) {
    rect(
      c,
      i * pane,
      -h,
      pane,
      h,
      ["#245b9533", "#0e153b26", "#03437433", "#08122d45"][(index + i + 4) % 4],
    );
  }
  const offset = (index * 13 + z * 3) % 42;
  for (let x = -114 + offset; x < opening; x += 67) {
    for (const [shift, w] of [
      [0, 17],
      [22, 3],
      [29, 6],
    ]) {
      const a = x + shift;
      shape(
        c,
        [
          [a, 0],
          [a + w, 0],
          [a + w + h * 0.82, -h],
          [a + h * 0.82, -h],
        ],
        "#80cdff29",
      );
    }
  }
  // A low reflection of the opposite block breaks up the long glass
  // runs without introducing any extra window divisions.
  for (let x = 0; x < opening; x += 12) {
    const n = ((x / 12) * 7 + index * 11 + z + 37) % 17;
    const top = 6 + n + (z === 10 ? 11 : 0);
    rect(c, x, -top, 12, top, "#08264435");
    rect(c, x + 3, -top - 3, 5, 3, "#08264425");
    for (let y = top - 3; y > 3; y -= 6) rect(c, x + 3, -y, 4, 2, "#9bd6ff18");
  }
  rect(c, 0, -h, opening, 9, "#050e2759");
  shape(
    c,
    [
      [0, -h],
      [opening, -h],
      [opening, -h + 12],
      [0, -h + 24],
    ],
    "#0624484a",
  );
  if (z === 0) {
    rect(c, 0, -94, opening, 4, ink);
    rect(c, 0, -91, opening, 1, "#60839e");
    rect(c, 0, -42, opening, 3, "#9ac6d882");
    rect(c, 0, -37, opening, 1, "#beeaff70");
  }
  for (let i = 0; i < panes; i++) {
    const x = i * pane;
    rect(c, x, -h, 3, h, ink);
    rect(c, x + 1, -h, 1, h, "#6786a2");
    rect(c, x + 3, -h, 2, h, "#01183e52");
    rect(c, x + pane - 1, -h, 1, h, "#93c1dd77");
  }
  rect(c, 0, -3, opening, 3, "#172d47");
  rect(c, 0, -2, opening, 1, "#8db0cb");
  c.restore();
}

// The lintel carries across the two entrance bays. Higher floors use
// a shallower blue-grey band, with joints at the same pane boundaries.
function course(c: Brush, z: number, h: number, warm: boolean) {
  c.save();
  c.translate(...p(0, 0, z));
  c.transform(1, slope, 0, 1, 0, 0);
  const left = -3 * pitch;
  const length = 7 * pitch;
  rect(c, left, -h, length, h, warm ? "#937b72" : "#374963");
  for (let x = left; x < left + length; x += pane) {
    const i = (x - left) / pane;
    rect(
      c,
      x + 1,
      -h + 1,
      pane - 1,
      h - 2,
      warm ? stone[i % 4] : ["#8497b4", "#788fab", "#7c92ae", "#8d9eb8"][i % 4],
    );
    rect(c, x + 1, -h + 1, 1, h - 3, warm ? "#ffeedc" : "#b0bfd5");
    for (let j = 0; j < 34; j++) {
      rect(
        c,
        x + 2 + ((j * 11 + i) % 21),
        -h + 2 + ((j * j + 5 * i) % (h - 4)),
        1,
        1,
        j % 2 ? "#47334620" : "#fff2df45",
      );
    }
  }
  rect(c, left, -h, length, 1, "#453644");
  rect(c, left, -h + 1, length, 2, warm ? "#ffead4" : "#b8d1e5");
  rect(c, left, -h + 3, length, 1, "#43324655");
  rect(c, left, -2, length, 2, "#392a4255");
  c.restore();
}

function column(c: Brush, u: number, base: number) {
  // u is the rightmost wall contact. The return is always eight deep.
  const x = u - pierFace,
    top = 528;
  if (!base) {
    shape(
      c,
      plane(p, x + 2, -reveal - 4, pierFace + 5, reveal + 4, 0),
      "#34273958",
    );
  }
  const front = (z: number) => p(x, -reveal, z);
  const corner = (z: number) => p(u, -reveal, z);
  const back = (z: number) => p(u, 0, z);
  shape(
    c,
    [front(base), corner(base), corner(top), front(top)],
    "#e6d2c0",
    "#584c51",
  );
  shape(
    c,
    [corner(base), back(base), back(top), corner(top)],
    "#8c8181",
    "#423949",
  );
  line(c, front(base), front(top), "#fff1db");
  line(c, corner(base), corner(top), "#796968");
  for (let z = Math.floor(base / 24) * 24 + 24; z < top; z += 24) {
    line(c, front(z), corner(z), "#ac9184");
    line(c, front(z - 1), corner(z - 1), "#f4e0d1");
    line(c, corner(z), back(z), "#5e5460");
  }
  // Flecks in the polished sandstone.
  for (let j = 0; j < top - base; j++) {
    const [sx, sy] = p(x + 1 + ((j * 37 + j * j * 3) % 14), -reveal, base + j);
    rect(c, sx, Math.floor(sy), 1, 1, j % 3 ? "#9b70563b" : "#fff5db84");
  }
  if (base === 0) {
    shape(
      c,
      [front(0), corner(0), corner(23), front(23)],
      "#43495b",
      "#282839",
    );
    shape(c, [corner(0), back(0), back(23), corner(23)], "#30354a", "#282839");
    line(c, front(23), corner(23), "#908680");
  }
}

export function drawFacade(c: Brush) {
  // Replace the painted wall and its uneven feet with one stretch of the
  // adjacent pavement. The source starts beyond every original planter.
  c.save();
  const left = -3 * pitch,
    right = 4 * pitch;
  c.beginPath();
  // Only the old doormat extends past the planter line. Keep this
  // deeper patch clear of the bus stop sign in the source paving.
  for (const pt of [
    p(left, 0),
    p(right + 64, 0),
    p(right + 64, -44),
    p(lobbyWidth + 44, -44),
    p(lobbyWidth + 62, -62),
    p(68, -62),
    p(50, -44),
    p(left, -44),
  ])
    c.lineTo(...pt);
  c.clip();
  c.drawImage(c.canvas, 0, -80);
  c.restore();
  c.save();
  c.translate(...p(0, 0));
  c.transform(1, slope, 0, 1, 0, 0);
  rect(c, left, -528, right - left, 528, "#203147");
  rect(c, left, -10, right - left, 10, "#aaa19b");
  rect(c, left, -10, right - left, 2, "#e6d3bf");
  c.restore();
  course(c, 132, firstFloor - 132, true);
  for (let z = firstFloor; z < 480; z += floorHeight)
    course(c, z + 72, 24, false);
  for (let i = -3; i <= 3; i++) {
    const u = i * pitch;
    if (i !== 0 && i !== 1) windows(c, u, 10, 122);
    for (let z = firstFloor; z < 480; z += floorHeight) windows(c, u, z, 72);
  }
  // A continuous projecting sill carries the center pier over the lobby.
  // Behind it the window bottoms are on one uninterrupted grid line.
  const sill = firstFloor + 4;
  shape(
    c,
    plane(p, left, -reveal, right - left, reveal, sill),
    "#f1ddca",
    "#796767",
  );
  for (let x = left; x < right; x += pane) {
    line(c, p(x, -reveal, sill), p(x, 0, sill), "#c4a895");
  }
  line(c, p(left, -reveal, sill), p(right, -reveal, sill), "#fff3db");
  line(
    c,
    p(left, -reveal, sill - 2),
    p(right, -reveal, sill - 2),
    "#997d73",
    2,
  );
  for (let i = -3; i <= 3; i++) {
    column(c, i * pitch, i === 1 ? sill : 0);
  }
}
