import type { Venue } from "./content";
import { rect, type Brush } from "./drawing";

// Screen-space patches of exposed stone or asphalt. Keep splashes off
// the baked scenery (notably the office bus, garden walls and market roofs).
type Pool = [number, number, number];
const pools: Record<Venue, Pool[]> = {
  kampung: [
    [84, 290, 30],
    [182, 418, 24],
    [390, 510, 34],
    [494, 528, 41],
    [655, 377, 39],
    [727, 598, 34],
    [361, 610, 29],
    [86, 241, 21],
    [590, 349, 19],
    [287, 356, 22],
  ],
  court: [
    [67, 230, 35],
    [226, 300, 24],
    [315, 391, 32],
    [418, 436, 23],
    [579, 540, 40],
    [728, 587, 24],
    [193, 329, 18],
  ],
  park: [
    [50, 108, 27],
    [175, 177, 19],
    [339, 263, 27],
    [482, 318, 33],
    [554, 326, 19],
    [669, 422, 35],
    [736, 479, 22],
    [552, 246, 22],
  ],
  office: [
    [56, 174, 24],
    [177, 208, 29],
    [297, 286, 31],
    [432, 365, 37],
    [541, 458, 24],
    [668, 545, 36],
    [401, 527, 41],
    [558, 613, 30],
    [25, 318, 13],
  ],
  market: [
    [68, 137, 26],
    [201, 207, 30],
    [313, 315, 32],
    [466, 347, 42],
    [532, 414, 19],
    [643, 496, 37],
    [741, 473, 18],
    [752, 572, 29],
  ],
};

// Deterministic particles use a separate seed from shop and customer rolls.
function particles(count: number) {
  let seed = 1181;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return Array.from({ length: count }, () => [rand(), rand(), rand(), rand()]);
}
const drops = particles(490);
const glints = particles(86);

function streak(
  c: Brush,
  x: number,
  y: number,
  len: number,
  slant: number,
  color: string,
  width = 1,
) {
  const steps = Math.max(1, Math.round(slant * len));
  for (let k = 0; k < steps; k++) {
    const dy = Math.floor((k * len) / steps);
    rect(
      c,
      x - k,
      y + dy,
      width,
      Math.floor(((k + 1) * len) / steps) - dy,
      color,
    );
  }
}

function impact(c: Brush, x: number, y: number, phase: number) {
  // A short crown, then an expanding ellipse with a 2:1 diameter.
  if (phase < 0.28) {
    const r = Math.round(phase * 18),
      h = Math.round(Math.sin(phase * 11) * 4);
    rect(c, x - 2, y, 5, 1, "#e7ffffde");
    rect(c, x - r, y - h, 2, 2, "#cbf6ffdf");
    rect(c, x + r, y - h - 1, 1, 2, "#f8ffff");
  }
  const radius = 1 + phase * 10;
  c.beginPath();
  c.ellipse(x, y, radius, radius / 2, 0, 0.32, 2.94);
  c.ellipse(x, y, radius, radius / 2, 0, 3.65, 5.86);
  c.strokeStyle = `rgba(220,251,255,${0.84 * (1 - phase)})`;
  c.stroke();
}

function reflections(c: Brush, venue: Venue) {
  const night = venue === "market";
  for (const [i, [x, y, size]] of pools[venue].entries()) {
    const depth = 4 + ((i * 7) % 8);
    // Broken edges and short bands of reflected sky or lantern light.
    for (let j = -depth; j <= depth; j++) {
      const width = Math.round(
        size *
          Math.sqrt(1 - (j * j) / (depth * depth + 1)) *
          (0.78 + glints[i + j + 12][0] * 0.32),
      );
      const left = x - width + Math.round(6 * glints[i + j + 17][1]) - 3;
      rect(c, left, y + j, 2 * width, 1, night ? "#40447971" : "#4375aa44");
      if (Math.abs(j) === depth - 1)
        rect(c, left, y + j, width, 1, "#c7eeff94");
    }
    for (const [a, b, d, e] of glints.slice(i * 5, i * 5 + 23)) {
      const x1 = x + Math.round((a - 0.5) * size * 1.5);
      rect(
        c,
        x1,
        y + Math.round((b - 0.5) * depth * 1.8),
        Math.round(1 + d * size * 0.32),
        1,
        night && e > 0.44 ? "#ffb568a8" : e > 0.68 ? "#d9faff96" : "#7ac9ff63",
      );
    }
  }
}

// Draw before people, cart and foreground so that puddles stay at foot level.
export function wetGround(c: Brush, venue: Venue, time: number) {
  c.save();
  if (venue === "kampung") {
    // Only the street and pavement under the shop may receive ground impacts.
    c.beginPath();
    c.moveTo(0, 173);
    c.lineTo(464, 405);
    c.lineTo(800, 237);
    c.lineTo(800, 640);
    c.lineTo(0, 640);
    c.closePath();
    c.clip();
  }
  reflections(c, venue);
  const patches = pools[venue];
  for (const [i, [a, b, d, e]] of glints.entries()) {
    const [cx, cy, size] = patches[i % patches.length];
    const dx = Math.round((a - 0.5) * size * (i < 20 ? 1.1 : 2.4));
    const x = cx + dx;
    const y =
      cy + Math.round((b - 0.5) * (i < 20 ? 9 : 42) + (i < 20 ? 0 : dx * 0.5));
    if (
      venue === "office" &&
      x < 330 &&
      y > x * 0.5 + 196 &&
      y < x * 0.5 + 340 &&
      x > 40
    )
      continue;
    const phase = (time * (0.48 + d * 0.44) + e) % 1;
    if (phase < 0.25) impact(c, x, y, phase * 4);
    if (phase > 0.91) {
      const height = Math.round((1 - phase) * 990);
      streak(
        c,
        x + Math.round(height * 0.2),
        y - height,
        Math.min(height, 9),
        0.2,
        "#d4faffb3",
      );
    }
  }
  c.restore();
}

export function rain(c: Brush, time: number) {
  const mist = c.createLinearGradient(0, 0, 0, 640);
  mist.addColorStop(0, "#43668865");
  mist.addColorStop(0.48, "#16326443");
  mist.addColorStop(1, "#0c244d58");
  c.fillStyle = mist;
  c.fillRect(0, 0, 800, 640);
  const wind =
    0.18 + Math.sin(time * 1.4) * 0.048 + Math.sin(time * 3.2) * 0.021;
  for (const [i, [a, b, d, e]] of drops.entries()) {
    const distant = i < 300;
    const length = Math.round((distant ? 5 : 10) + d * (distant ? 4 : 10));
    const speed = (distant ? 305 : 515) + d * 180;
    const y = Math.floor((b * 668 + time * speed) % 668) - 24;
    const x =
      Math.floor(
        (a * 860 + 860 - y * 0.18 + Math.sin(time * 1.4 + e) * 10) % 860,
      ) - 28;
    const tint = distant ? "#cce8ff6d" : e > 0.65 ? "#e1f8ffd4" : "#c5e8ffab";
    streak(c, x, y, length, wind, tint, i % 13 === 0 && !distant ? 2 : 1);
  }
}
