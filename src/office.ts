import { drawEntrance } from "./entrance";
import { line, rect, shape, type Brush } from "./drawing";
import { slope, type Point } from "./isometric";

// In the venue plate the curb starts a full lane higher behind the bus
// than it ends at the stop. Keep the bus and trees in the original art.
const curb = 265;
const divider = 350;
const road = (x: number, lane: number): Point => [x, x * slope + lane];

function stopSign(c: Brush) {
  c.save();
  c.translate(...road(342, curb));
  shape(
    c,
    [
      [-6, -1],
      [0, -4],
      [7, 0],
      [1, 4],
    ],
    "#a79b95",
    "#312a3a",
  );
  line(c, [0, -49], [0, 0], "#172335", 5);
  line(c, [-1, -49], [-1, 0], "#9cafab", 2);
  // Face the waiting passengers. The symbol is legible at street scale.
  c.transform(1, -slope, 0, 1, 0, 0);
  c.translate(0, 5);
  rect(c, -12, -71, 24, 26, "#15283b");
  rect(c, -11, -70, 22, 24, "#f7ecd3");
  rect(c, -10, -69, 20, 22, "#116497");
  rect(c, -6, -65, 12, 14, "#fff4d2");
  rect(c, -7, -63, 14, 10, "#fff4d2");
  rect(c, -5, -62, 10, 6, "#163653");
  for (const x of [-5, 3]) {
    rect(c, x, -54, 2, 2, "#144365");
    rect(c, x, -51, 2, 2, "#fff4d2");
  }
  c.restore();
}

// The plate has two painted dividers and a stray dash behind the bus.
// Strip the old paint before adding any markings. Scan along the road so
// we also catch partial dashes between leaves without paving over the trees.
function clearLanePaint(c: Brush, paving: CanvasPattern) {
  const top = 294;
  const { width, height } = c.canvas;
  const { data } = c.getImageData(0, top, width, height - top);
  c.save();
  c.fillStyle = paving;
  for (let x = 0; x < width; x++) {
    const offset = Math.floor(x * slope);
    const start = offset + (x < 51 ? top : 342);
    const end = Math.min(height, offset + 414);
    for (let y = start; y < end; y++) {
      const i = ((y - top) * width + x) * 4;
      const r = data[i],
        g = data[i + 1],
        b = data[i + 2];
      // Road paint is pale and neutral. Sunlit foliage is yellow-green.
      if (
        r > 84 &&
        g > 84 &&
        b > 90 &&
        Math.max(r, g, b) - Math.min(r, g, b) < 52
      )
        c.fillRect(x, y, 1, 1);
    }
  }
  c.restore();
}

export function drawOffice(c: Brush) {
  c.save();
  // Continue the pavers by three tile repeats, stopping at the roofline.
  c.beginPath();
  c.moveTo(0, 196);
  c.lineTo(105, 252);
  c.lineTo(54, 278);
  c.lineTo(51, 299);
  c.lineTo(0, 274);
  c.clip();
  c.drawImage(c.canvas, 0, 80);
  c.restore();

  const asphalt = document.createElement("canvas");
  asphalt.width = asphalt.height = 24;
  asphalt.getContext("2d")!.drawImage(c.canvas, 409, 516, 24, 24, 0, 0, 24, 24);
  const paving = c.createPattern(asphalt, "repeat")!;

  clearLanePaint(c, paving);

  // The curb and edge stripe are interrupted only by the bus silhouette.
  for (const [start, end] of [
    [0, 51],
    [315, 800],
  ]) {
    c.save();
    c.beginPath();
    c.moveTo(...road(start, curb));
    c.lineTo(...road(end, curb));
    c.lineTo(...road(end, 301));
    c.lineTo(...road(start, 301));
    c.clip();
    c.fillStyle = paving;
    c.fillRect(0, 0, 800, 640);
    for (let x = -3; x < end; x += 25) {
      const a = road(x, curb),
        b = road(x + 25, curb);
      const d = road(x + 19, curb + 6),
        f = road(x - 6, curb + 6);
      shape(c, [a, b, d, f], "#e6d1c0", "#615456");
      shape(
        c,
        [f, d, road(x + 19, curb + 14), road(x - 6, curb + 14)],
        "#958181",
        "#362f3d",
      );
      line(c, f, d, "#ffead7", 1.25);
      line(c, road(x - 6, curb + 13), road(x + 19, curb + 13), "#574e59", 1.5);
    }
    line(c, road(start, 288), road(end, 288), "#d4bca8", 2.4);
    c.restore();
  }
  // Project the short ends of each dash on the receding axis as well.
  for (let x = 8; x < c.canvas.width; x += 54) {
    shape(
      c,
      [
        road(x - 2, divider + 2),
        road(x + 22, divider + 2),
        road(x + 26, divider - 2),
        road(x + 2, divider - 2),
      ],
      "#e0d2c8",
    );
  }
  stopSign(c);
  drawEntrance(c);
}

// Apply this only to pedestrians. The painted bus and stop stand closer
// to the camera than the entire length of the office footpath.
export function clipOfficeWalk(c: Brush) {
  const path = new Path2D(
    "M51 279L102 253L305 354L310 362L310 375L321 380V390L315 391V470H51Z M330 376L354 364V390L345 395V439H339V398L330 402Z",
  );
  path.rect(0, 0, c.canvas.width, c.canvas.height);
  c.clip(path, "evenodd");
}
