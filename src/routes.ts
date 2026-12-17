import { visitorLooks, type Pedestrian } from "./people";
import type { Game } from "./game";
import { origin } from "./structure";
import type { Point } from "./isometric";

// The corner kiosk stands on the north-west block. All map and route
// coordinates use the same two ground axes as the stall footprint.
export const corner = origin(400, 350);
export const streetPlan = {
  near: -74,
  far: -190,
  west: 136,
  east: 252,
  walk: -38,
  opposite: -220,
  turn: 96,
  across: 284,
  alley: -234,
  crossing: -130,
};
export const queueSpacing = 30;
const { walk, opposite, turn, across, alley, crossing } = streetPlan;

// Each branch starts on the near pavement. Reversing one gives an
// inbound journey without a second set of turn coordinates.
export const branches: Point[][] = [
  [[-410, walk]],
  [
    [turn, walk],
    [turn, 350],
  ],
  [
    [turn, walk],
    [across, walk],
    [across, 160],
  ],
  [
    [turn, walk],
    [turn, opposite],
    [across, opposite],
    [across, -480],
  ],
  [
    [crossing, walk],
    [crossing, opposite],
    [-225, opposite],
  ],
  [
    [alley, walk],
    [alley, 355],
    [-390, 355],
  ],
  [
    [turn, walk],
    [turn, opposite],
    [-228, opposite],
  ],
  [
    [turn, walk],
    [turn, -580],
  ],
];
// The western crossing is closed during roadworks. Traffic from the
// far sidewalk can still reach the stand via the main junction.
export const openBranches = branches.filter((path) => path[0][0] !== crossing);
const length = ([u, v]: Point, [x, y]: Point) => Math.hypot(x - u, y - v);
export function distance(path: Point[]) {
  let total = 0;
  for (let i = 1; i < path.length; i++) total += length(path[i - 1], path[i]);
  return total;
}

// Advance by ground distance. No easing/stopping at intermediate corners.
export function along(path: Point[], travel: number, reverse = false) {
  if (travel < 0) return;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i],
      span = length(a, b);
    if (travel > span || span === 0) {
      travel -= span;
      continue;
    }
    const du = b[0] - a[0],
      dv = b[1] - a[1],
      t = travel / span;
    const u = a[0] + t * du,
      v = a[1] + t * dv;
    const [x, y] = corner(u, v);
    // Render alley traffic behind the row of houses. The near end of
    // the side street runs in front of the last garden fence.
    const layer: "alley" | "street" | "front" =
      v > 12 && u < 0
        ? "alley"
        : v < opposite - 32 && u < streetPlan.west
          ? "front"
          : "street";
    return {
      x: Math.round(x),
      y: Math.round(y),
      left: reverse ? du + dv > 0 : du + dv < 0,
      away: reverse ? du - dv > 0 : du - dv < 0,
      layer,
    };
  }
}

export function journey(
  id: number,
  day: number,
  pickup: number,
  roadwork = false,
) {
  const paths = roadwork ? openBranches : branches;
  const index = (id * 3 + day) % paths.length;
  const incoming = paths[index];

  // Continue through the block. Keep opposing streams on their own half
  // of the footpath and within the 38-unit crossing stripes.
  const fromWest = incoming[0][0] < pickup;
  const exits = paths.filter((path) => path[0][0] < pickup !== fromWest);
  const outgoing = exits[(id + day) % exits.length];
  const lane = fromWest ? -8 : 8;
  const route = (points: Point[]): Point[] => [
    [pickup, walk + lane],
    ...points.map(([u, v]): Point => [u + lane, v + lane]),
  ];
  return {
    incoming: route(incoming),
    outgoing: route(outgoing),
    speed: 32 + ((id * 7 + day) % 9),
  };
}

// Residents also walk the far pavement while the player is planning.
const paths: Point[][] = [
  [...branches[0]].reverse().concat(branches[1]),
  [...branches[4]].reverse().concat(branches[2]),
  [...branches[5]].reverse().concat(branches[0]),
  [
    [-224, opposite],
    [across, opposite],
    [across, 160],
  ],
  [...branches[7]].reverse().concat(branches[0]),
];
const routes = paths
  .concat(paths.map((path) => path.slice().reverse()))
  .map((path, id) => {
    const lane = id < paths.length ? -8 : 8;
    const points = path.map(([u, v]): Point => [u + lane, v + lane]);
    return { points, dist: distance(points) };
  });
const neighborhoodCast: Pick<Pedestrian, "role" | "variant">[] = [
  { role: "office", variant: 0 },
  { role: "locals", variant: 1 },
  { role: "locals", variant: 2 },
  { role: "team", variant: 3 },
  { role: "locals", variant: 4 },
  { role: "locals", variant: 5 },
  { role: "locals", variant: 6 },
  { role: "locals", variant: 3 },
  { role: "office", variant: 3 },
  { role: "locals", variant: 0 },
];
export function residents(time: number, live = false, roadwork = false) {
  // During trading, keep background foot traffic on the far pavement.
  // Everybody approaching the stand is a visitor from the simulation.
  return (live ? [3, 8] : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    .map((id) => {
      if (roadwork && id % paths.length === 1) return;
      const { points, dist } = routes[id];
      const offset =
        (time * (1.25 + (id % 4) * 0.13) + (id * 191 + 87)) % (dist + 90);
      const pose = along(points, offset);
      if (!pose) return;
      return {
        ...pose,
        frame: Math.floor(offset / 9) % 4,
        ...neighborhoodCast[id],
        waiting: false,
        drink: !live && (id === 4 || id === 7),
      };
    })
    .filter((a) => a !== undefined);
}

type Pose = NonNullable<ReturnType<typeof along>>;
export type Neighbor = Pose & Pedestrian;

// Position is a pure function of logged arrivals and departures, so pausing,
// changing speed or reloading never consumes a second random sequence.
export function neighborhoodBuyers(
  g: Game,
  t: number,
  pickup: number,
  motion: boolean,
  reasons: Record<string, string>,
  roadwork = false,
) {
  const departed = new Map(
    g.events
      .filter((e) => ["sold", "left", "declined"].includes(e.type))
      .map((e) => [e.id, e]),
  );
  const joined = g.events.filter((e) => e.type === "joinedQueue");
  const actors: Neighbor[] = [];
  const cast = visitorLooks(g.day);
  for (const v of g.visitors) {
    const look = cast(v);
    const age = t - v.at;
    const exit = departed.get(v.id);
    const elapsed = exit ? t - exit.tick : 0;
    if (!motion && (age < 0 || elapsed > 2)) continue;
    const { incoming, outgoing, speed } = journey(
      v.id,
      g.day,
      pickup,
      roadwork,
    );
    const lane = incoming[0][1];
    const inLine = age >= 0 && (!exit || joined.some((e) => e.id === v.id));
    let pose: Pose | undefined;
    let waiting = false;
    let travel = age * speed;
    if (age < 0) pose = along(incoming, -travel, true);
    else if (inLine) {
      const moment = exit?.tick ?? t;
      let slot = 0;
      for (const e of joined) {
        if (e.tick > moment || e.id === v.id) break;
        const gone = departed.get(e.id);
        if (!gone || gone.tick > moment) slot++;
        else if (motion && gone.tick > v.at)
          slot += Math.max(0, 1 - (moment - gone.tick) / 1.1);
      }
      const u = pickup - queueSpacing * slot;
      if (exit && (elapsed > 0.45 || !motion)) {
        travel = Math.max(0, elapsed - 0.45) * speed;
        pose = along([[u, 0], [u, lane], ...outgoing.slice(1)], travel);
      } else {
        const approach: Point[] = [
          [pickup, lane],
          [u, lane],
          [u, 0],
        ];
        const span = distance(approach);
        travel = motion ? Math.min(span, age * speed) : span;
        pose = along(approach, travel);
        if (pose && travel >= span) {
          waiting = Number.isInteger(slot);
          if (!waiting) {
            pose.left = false;
            pose.away = false;
            travel = u;
          }
        }
      }
    } else pose = along(outgoing, travel);
    if (!pose || pose.x < -24 || pose.x > 824 || pose.y < 0 || pose.y > 706)
      continue;
    actors.push({
      ...pose,
      ...look,
      regular: v.regular !== undefined,
      waiting,
      atCounter: inLine && age >= 0.5 && elapsed < 1.35,
      drink: v.result === "sold",
      frame: motion ? Math.floor(Math.abs(travel) / 9) % 4 : 1,

      msg:
        !exit && v.regular !== undefined && waiting
          ? "Seperti biasa!"
          : exit && elapsed < 3 && v.result !== "pass"
            ? (v.reaction ?? reasons[exit.reason])
            : undefined,
    });
  }
  return actors;
}
