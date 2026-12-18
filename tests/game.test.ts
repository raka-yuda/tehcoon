import { test, expect, vi } from "vitest";
import { load, save } from "../src/save";
import { days } from "../src/content";
test("rain delays the whistle", () => expect(days[2].rush).toBe(150));
import { fresh, act, step, finish, quote, command } from "../src/game";
function forced(n: number) {
  const g = fresh();
  g.plan.pots = 2;
  g.auto = false;
  expect(quote(g)).toMatchObject({ unit: 975, spend: 29000, max: 20 });
  act(g, "open");
  for (const v of g.visitors) {
    v.roll = v.id < n ? 0 : 1;
    v.budget = 6000;
  }
  return g;
}
test("fixture and duplicate settlement", () => {
  const g = forced(16);
  finish(g);
  finish(g);
  expect(g.reports).toHaveLength(1);
  expect(g.reports[0]).toMatchObject({
    sold: 16,
    revenue: 80000,
    soldCost: 15600,
    waste: 2700,
    profit: 61700,
    cash: 151000,
    stockValue: 10700,
    assets: 161700,
    equity: 161700,
  });
  expect(g.stock).toEqual({ tea: 6, sugar: 14, ice: 0, cups: 4 });
});
test("last cup, simultaneous arrival and depleted ice", () => {
  const g = forced(36);
  g.visitors[0].at = 0;
  g.visitors[1].at = 0;
  step(g);
  expect(g.queue).toEqual([1]);
  finish(g);
  expect(g.reports[0].sold).toBe(20);
  expect(g.stock.cups).toBe(0);
  const h = fresh();
  h.plan.order.ice = 1;
  act(h, "open");
  finish(h);
  expect(h.reports[0].counts.ice).toBeGreaterThan(0);
});
test("zero sales", () => {
  const g = forced(0);
  finish(g);
  expect(g.reports[0].satisfaction).toBeNull();
});
test("invalid plans, zero sugar and duplicate commands", () => {
  const g = fresh();
  g.plan.order.sugar = 0;
  expect(act(g, "open")).toBe(false);
  g.plan.sugar = 0;
  expect(act(g, "open")).toBe(true);
  expect(command(g, { day: 0, tick: 0, id: 1, action: "brew" })).toBe(false);
  finish(g);
});
test("three days, settled visitors and nonnegative stock", () => {
  for (let i = 0; i < 100; i++) {
    const g = fresh(i);
    for (let day = 0; day < 3; day++) {
      expect(act(g, "open")).toBe(true);
      while (g.phase !== "report") {
        step(g);
        if (Math.min(...Object.values(g.stock)) < 0) throw Error("stock");
      }
      expect(Object.values(g.reports[day].counts).reduce((a, b) => a + b)).toBe(
        g.visitors.length,
      );
      act(g, "next");
    }
  }
});
test("compare strategies", () => {
  function run(seed: number, pots = 1, price = 5000, early = false) {
    const g = fresh(seed);
    g.plan.pots = pots;
    g.plan.price = price;
    act(g, "open");
    while (g.tick < 105) step(g);
    if (early) act(g, "brew");
    finish(g);
    return g.reports[0];
  }
  for (let i = 0; i < 500; i++) {
    const a = run(i),
      b = run(i, 1, 5000, true);
    if (b.sold > a.sold) {
      console.log(
        "early",
        i,
        a.sold,
        b.sold,
        a.counts.timeout,
        b.counts.timeout,
      );
      break;
    }
    if (i === 499) throw Error("no benefit");
  }
  const a = run(7),
    b = run(7, 1, 6500),
    c = run(7, 2, 6500);
  console.log("price", a.sold, b.sold, "surplus", b.profit, c.profit);
  expect(a.sold).toBeGreaterThan(b.sold);
  expect(b.profit).toBeGreaterThan(c.profit);
});
test("queued service protects the final ice on a hot day", () => {
  const g = fresh();
  g.day = 1;
  g.plan.order.ice = 0;
  g.stock.ice = 3;
  act(g, "open");
  g.tick = 59;
  g.visitors[0].at = 59;
  g.visitors[0].roll = 0;
  g.visitors[0].budget = 7000;
  step(g);
  step(g);
  expect(g.stock.ice).toBe(2);
  while (g.tick < 64) step(g);
  expect(g.visitors[0].result).toBe("sold");
  expect(g.stock.ice).toBe(0);
});
test("last legal pot completes at closing", () => {
  const g = fresh();
  act(g, "open");
  g.auto = false;
  for (const v of g.visitors) v.roll = 1;
  while (g.tick < 228) step(g);
  expect(act(g, "brew")).toBe(true);
  finish(g);
  expect(g.events.at(-2)).toMatchObject({ type: "brewReady", tick: 240 });
});

import { capacity, selectVenue, totalSold, servings } from "../src/game";
import { venueIds, venues } from "../src/content";

test("locked locations, duplicate equipment and overspending cannot commit", () => {
  const g = fresh();
  expect(selectVenue(g, "park")).toBe(false);
  g.plan.venue = "market";
  expect(act(g, "open")).toBe(false);
  g.plan.venue = "court";
  g.plan.buy = ["cooler", "cooler"];
  expect(act(g, "open")).toBe(false);
  g.plan.buy = ["kettle"];
  expect(quote(g).error).toBe("Uang kurang Rp14.000");
  expect(act(g, "open")).toBe(false);
  expect(g.owned).toEqual([]);
  expect(g.cash).toBe(100000);
});
test("staff improves service for one day and the cooler protects ice every hot day", () => {
  const g = fresh();
  g.plan.helper = true;
  g.plan.buy = ["cooler"];
  expect(quote(g)).toMatchObject({
    investment: 45000,
    wages: 25000,
    spend: 99000,
  });
  expect(act(g, "open")).toBe(true);
  expect(g.cash).toBe(1000);
  // Control demand so the fixed margin check isolates wages and equipment.
  for (const v of g.visitors) {
    v.budget = 6000;
    v.roll = 0;
  }
  expect(act(g, "open")).toBe(false);
  finish(g);
  expect(g.reports[0]).toMatchObject({
    sold: 20,
    investment: 45000,
    wages: 25000,
    profit: 52750,
  });
  act(g, "next");
  expect(g.plan.helper).toBe(false);
  g.plan.buy = ["cooler"];
  expect(act(g, "open")).toBe(false);
  g.plan.buy = [];
  g.plan.order.ice = 3;
  act(g, "open");
  finish(g);
  expect(g.reports[1].melt).toBe(3);
  expect(g.reports[1].wages).toBe(0);
});
test("14 days of progression, independent local popularity and balanced books", () => {
  const g = fresh();
  const reached = new Set();
  for (let day = 0; day < 15; day++) {
    for (const id of venueIds) {
      expect(selectVenue(g, id)).toBe(totalSold(g) >= venues[id].unlock);
      if (g.plan.venue === id) {
        const history = g.reports.findLast((r) => r.venue === id);
        expect(g.popularity).toBe(history?.popularity ?? 40);
      }
    }
    // Both the court and the neighborhood are available from day one.
    if (day === 0) expect(selectVenue(g, "court")).toBe(true);
    const venue = g.plan.venue;
    reached.add(venue);
    if (day === 1) g.plan.buy = ["cooler"];
    if (day === 2) g.plan.buy = ["kettle"];
    if (day === 6) g.plan.buy = ["dispenser"];
    g.plan.helper = venue === "office" || venue === "market";
    g.plan.pots = capacity(g) / 10;
    if (day >= 3)
      g.plan.order = {
        tea: 1,
        sugar: 1,
        ice: 5,
        cups: Math.max(0, Math.ceil((50 - g.stock.cups) / 20)),
      };
    const before = g.cash;
    const q = quote(g);
    expect(act(g, "open")).toBe(true);
    expect(selectVenue(g, "court")).toBe(false);
    expect(servings(g)).toBe(day >= 6 ? 30 : 20);
    expect(g.cash).toBe(before - q.spend);
    expect(g.visitors.length).toBeGreaterThan(0);
    expect(
      g.visitors.every((v, i) => v.id === i && v.at >= 0 && v.at < 240),
    ).toBe(true);
    finish(g);
    const report = g.reports[day];
    expect(report.rent).toBe(q.rent);
    expect(report.profit).toBe(
      report.revenue -
        report.waste -
        report.soldCost -
        report.rent -
        report.wages,
    );
    expect(report.assets).toBe(report.equity);
    expect(Object.values(report.counts).reduce((a, b) => a + b)).toBe(
      g.visitors.length,
    );
    if (day === 2) {
      act(g, "next");
      const trial = structuredClone(g);
      trial.plan.pots = 1;
      act(trial, "open");
      expect(act(trial, "brew")).toBe(true);
      expect(trial.readyAt).toBe(7);
    } else expect(act(g, "next")).toBe(true);
  }
  expect([...reached]).toEqual(venueIds);
  expect(totalSold(g)).toBeGreaterThan(200);
});

test("stall upgrades require a purchased cart, add storage and keep their value", () => {
  const g = fresh();
  g.plan.buy = ["kiosk"];
  expect(act(g, "open")).toBe(false);
  g.plan.buy = ["large"];
  expect(capacity(g)).toBe(30);
  g.plan.pots = 3;
  expect(act(g, "open")).toBe(true);
  expect(servings(g)).toBe(30);
  expect(g.cash).toBe(6000);
  finish(g);
  expect(g.reports[0].investment).toBe(65000);
  act(g, "next");
  while (g.cash < 360000 && g.day < 14) {
    expect(act(g, "open")).toBe(true);
    finish(g);
    act(g, "next");
  }
  expect(selectVenue(g, "park")).toBe(true);
  g.plan.buy = ["kiosk"];
  expect(capacity(g)).toBe(40);
  g.plan.buy.push("dispenser");
  expect(capacity(g)).toBe(50);
  g.plan.pots = 5;
  g.plan.order.tea = 1;
  g.plan.order.sugar = 1;
  expect(quote(g).investment).toBe(280000);
  expect(act(g, "open")).toBe(true);
  expect(servings(g)).toBe(50);
  finish(g);
  expect(g.reports.at(-1)!.assets).toBe(g.reports.at(-1)!.equity);
  act(g, "next");
  expect(capacity(g)).toBe(50);
  expect(quote(g).investment).toBe(0);
  g.plan.buy = ["kiosk"];
  expect(act(g, "open")).toBe(false);

  const skipped = fresh();
  Object.assign(skipped, { cash: g.cash + 300000 });
  skipped.plan.buy = ["large", "kiosk"];
  expect(act(skipped, "open")).toBe(false);
});

import {
  carts,
  courtPoint,
  footprint,
  gate,
  kiosk,
  pitch,
  project,
  railEnd,
  rearLeft,
  type Point,
} from "../src/isometric";

function delta(a: Point, b: Point) {
  return [b[0] - a[0], b[1] - a[1]];
}

test("cart upgrades expand the footprint while keeping the counter and roof heights", () => {
  for (const [cart, front, side] of [
    [carts[1], 100, 32],
    [carts[2], 148, 40],
  ] as const) {
    const { left, right, depth, eave, overhang: o } = cart;
    const [a, b, c] = footprint(left, right, depth);
    expect(delta(a, b)).toEqual([front, front / 2]);
    expect(delta(b, c)).toEqual([side, -side / 2]);
    expect(cart.counter).toBe(kiosk.counter);
    expect(delta(a, project(left, 0, eave))).toEqual([0, -92]);
    const edge = project(right + o, -o, eave);
    expect(delta(project(left - o, -o, eave), edge)).toEqual([
      front + 8,
      front / 2 + 4,
    ]);
    expect(delta(edge, project(right + o, depth + o, eave))).toEqual([
      side + 8,
      -side / 2 - 4,
    ]);
  }
});

test("goal, halfway line and straight sideline fence share the street grid", () => {
  const { width, halfway, goalWidth, goalHeight } = pitch;
  const near = (width - goalWidth) / 2,
    far = near + goalWidth;
  const post = courtPoint(0, near, goalHeight);
  expect(delta(courtPoint(0, near), post)).toEqual([0, -64]);
  expect(delta(post, courtPoint(0, far, goalHeight))).toEqual([80, -40]);
  expect(delta(courtPoint(halfway, 0), courtPoint(halfway, width))).toEqual([
    310, -155,
  ]);
  expect(delta(gate.left, gate.right)).toEqual([58, 29]);
  const fence = [rearLeft, gate.left, gate.right, railEnd];
  for (let i = 1; i < fence.length; i++) {
    const [x, y] = delta(fence[i - 1], fence[i]);
    expect(x).toBeGreaterThan(0);
    expect(y * 2).toBe(x);
  }
});

test("the kiosk front, return and posts follow the same 2:1 paving grid", () => {
  const { left, right, depth, counter, eave, overhang, ridge } = kiosk;
  const corners = footprint(left, right, depth);
  expect(corners).toEqual([
    [-112, -56],
    [64, 32],
    [128, 0],
    [-48, -88],
  ]);
  for (const z of [counter, eave]) {
    expect(footprint(left, right, depth, z)).toEqual(
      corners.map(([x, y]) => [x, y - z]),
    );
  }
  expect(project(16, 0)).toEqual([16, 8]);
  expect(project(0, 16)).toEqual([16, -8]);
  expect(project(0, 0, 62)).toEqual([0, -62]);
  expect(project(right + overhang, depth + overhang, eave)).toEqual([
    144, -102,
  ]);
  expect(project(left + depth / 2, depth / 2, ridge)).toEqual([-48, -202]);
});

import { fountain, rimDiamond } from "../src/fountain";

test("the fountain rims touch the midpoints of their projected squares", () => {
  const { x, y, rims } = fountain;
  for (const { radius, height } of rims) {
    const corners = rimDiamond(radius, height);
    for (let i = 0; i < 4; i++) {
      const [a, b] = corners[i],
        [c, d] = corners[(i + 1) % 4];
      expect(Math.abs(c - a)).toBeCloseTo(2 * Math.abs(d - b));
      const dx = (a + c) / 2 - x,
        dy = (b + d) / 2 - (y - height);
      // The midpoint lies on the circle in uncompressed coordinates,
      // and its radius is perpendicular to the edge there.
      expect(Math.hypot(dx, 2 * dy)).toBeCloseTo(radius);
      expect(dx * (c - a) + 4 * dy * (d - b)).toBeCloseTo(0);
    }
  }
});

import {
  along,
  branches,
  corner,
  distance,
  journey,
  neighborhoodBuyers,
  streetPlan,
} from "../src/routes";

test("Kampung arrivals stay on the 2:1 axes and only cross roads on the four zebra crossings", () => {
  const { walk, opposite, near, far, west, east, turn, crossing } = streetPlan;
  const crossings = new Set<number>();
  for (const pickup of [-48, 14, 50, 56]) {
    for (let id = 0; id < branches.length; id++) {
      const { incoming, outgoing } = journey(id, 0, pickup);
      expect(incoming[0]).toEqual(outgoing[0]);
      expect(
        (incoming[1][0] - pickup) * (outgoing[1][0] - pickup),
      ).toBeLessThan(0);
      for (const path of [incoming, outgoing]) {
        const { x, y } = along(path, distance(path))!;
        expect(x <= -24 || x >= 824 || y <= 0 || y >= 706).toBe(true);
        for (let i = 1; i < path.length; i++) {
          const [u, v] = path[i - 1],
            [a, b] = path[i];
          expect(u === a || v === b).toBe(true);
          if (Math.min(v, b) < near && Math.max(v, b) > far) {
            const stripe = [turn, crossing].find((k) => Math.abs(k - u) <= 19);
            expect(stripe).toBeDefined();
            crossings.add(stripe!);
          }
          if (Math.min(u, a) < east && Math.max(u, a) > west) {
            const stripe = [walk, opposite].find((k) => Math.abs(k - v) <= 19);
            expect(stripe).toBeDefined();
            crossings.add(stripe!);
          }
        }
      }
    }
  }
  expect(crossings).toEqual(new Set([turn, crossing, walk, opposite]));
  const bend: Point[] = [
    [0, 0],
    [20, 0],
    [20, 30],
  ];
  expect(along(bend, 19)).toMatchObject({ away: false, left: false });
  expect(along(bend, 21)).toMatchObject({
    x: 421,
    y: 360,
    away: true,
    left: false,
  });
  expect(along(bend, 21, true)).toMatchObject({ away: false, left: true });
  expect(along(bend, 51)).toBeUndefined();
});

test("Kampung walkers queue, collect only paid drinks and leave along the pavement", () => {
  for (const helper of [false, true]) {
    const g = fresh();
    expect(selectVenue(g, "kampung")).toBe(true);
    g.plan.helper = helper;
    expect(quote(g).rent).toBe(8000);
    expect(act(g, "open")).toBe(true);
    const rush = g.visitors.filter((v) => v.rush);
    expect(rush.length).toBeGreaterThan(0);
    expect(rush.every((v) => v.at >= 90 && v.at < 150)).toBe(true);
    // Isolate the handoff timeline from the seeded arrival times.
    g.visitors[0].at = 3;
    g.visitors[1].at = 10;
    g.visitors[0].budget = 6000;
    const pickup = helper ? 14 : -48;
    const [x, y] = corner(pickup, 0);
    g.visitors[0].roll = 0;
    g.visitors[1].roll = 1;
    const actors = () => neighborhoodBuyers(g, g.tick - 1, pickup, true, {});
    while (g.tick < 6) step(g);
    if (!helper)
      expect(actors()).toContainEqual(
        expect.objectContaining({ waiting: true, x, y, drink: false }),
      );
    while (g.tick < (helper ? 6 : 8)) step(g);
    expect(actors()).toContainEqual(
      expect.objectContaining({ waiting: true, x, y, drink: true }),
    );
    step(g);
    expect(actors().find((a) => a.drink)!.y).toBeGreaterThan(y);
    while (g.tick < 11) step(g);
    expect(g.visitors[1].result).toBe("pass");
    expect(actors().filter((a) => a.drink)).toHaveLength(1);
    expect(
      neighborhoodBuyers(structuredClone(g), g.tick - 1, pickup, true, {}),
    ).toEqual(actors());
  }
});

import { visitorLooks } from "../src/people";

test("recurring visitor groups rotate independently and keep their looks after reload", () => {
  const g = fresh();
  selectVenue(g, "kampung");
  act(g, "open");
  const looks = g.visitors.map(visitorLooks(g.day));
  expect(looks).toEqual(structuredClone(g).visitors.map(visitorLooks(g.day)));
  for (const [role, count] of [
    ["locals", 8],
    ["team", 4],
    ["office", 4],
  ] as const) {
    const variants = looks
      .filter((a) => a.role === role)
      .map((a) => a.variant % count);
    expect(new Set(variants).size).toBe(count);
  }
});

import { conditions, forecast, ratings, weatherAt } from "../src/city";
import { outlook, currentWeather } from "../src/game";

test("city forecasts generate variable arrivals, consistent replay and local loyalty", () => {
  const dayOne = new Set<number>();
  for (let s = 0; s < 25; s++) {
    const g = fresh(s);
    selectVenue(g, "kampung");
    const copy = structuredClone(g);
    for (const id of venueIds) outlook(g, id);
    act(g, "open");
    act(copy, "open");
    expect(g.visitors).toEqual(copy.visitors);
    dayOne.add(g.visitors.length);
  }
  expect(dayOne.size).toBeGreaterThan(5);
  const g = fresh();
  selectVenue(g, "kampung");
  act(g, "open");
  finish(g);
  expect(g.reports[0].regulars!.length).toBeGreaterThan(0);
  act(g, "next");
  const elsewhere = structuredClone(g);
  selectVenue(elsewhere, "court");
  act(elsewhere, "open");
  expect(elsewhere.visitors.some((v) => v.regular !== undefined)).toBe(false);
  const f = outlook(g);
  expect(f.scene).toBe("wedding");
  expect(quote(g).rent).toBe(15000);
  act(g, "open");
  const regulars = g.visitors.filter((v) => v.regular !== undefined);
  expect(regulars.length).toBeGreaterThan(0);
  for (const v of regulars)
    expect(g.reports[0].regulars).toContainEqual({
      player: v.player,
      office: v.office,
      variant: v.regular,
    });
  finish(g);
  expect(g.reports[1]).toMatchObject({
    rent: f.rent,
    returning: regulars.length,
  });
});

test("forecasts keep varying in endless play and match active conditions", () => {
  const scenes = new Set<string>();
  const traffic = new Set<number>();
  for (let day = 14; day < 120; day++) {
    for (const venue of venueIds) {
      const f = forecast(venue, day, 7);
      if (f.event) scenes.add(f.title);
      if (venue === "court") expect(f.rent).toBe(0);
      if (venue === "kampung") traffic.add(ratings(f)[0]);
      expect(
        ratings(f).every((n) => Number.isInteger(n) && n >= 1 && n <= 5),
      ).toBe(true);
      for (const peak of f.peaks) {
        expect(conditions(f, peak).flow).toBeGreaterThan(
          conditions(f, peak - 1).flow,
        );
        expect(peak + f.duration).toBeLessThanOrEqual(240);
      }
    }
  }
  expect(scenes.size).toBe(15);
  expect(traffic.size).toBeGreaterThan(2);
  const g = fresh();
  g.day = 4;
  expect(outlook(g).changes.map((c) => c.at)).toEqual([0, 90, 155]);
  expect([89, 90, 154, 155].map((t) => currentWeather(g, t).weather)).toEqual([
    "Cerah",
    "Hujan",
    "Hujan",
    "Cerah",
  ]);
  expect(weatherAt(4, 90, g.seed, true).weather).toBe("Panas");
});

test("roadwork routes avoid the closed crossing on entry and departure", () => {
  expect(forecast("kampung", 9, 7).scene).toBe("roadwork");
  for (let id = 0; id < 40; id++) {
    const routes = journey(id, 9, -48, true);
    for (const path of [routes.incoming, routes.outgoing]) {
      expect(path.some(([u]) => Math.abs(u - streetPlan.crossing) < 19)).toBe(
        false,
      );
    }
  }
});

test("old plans get city forecasts and paid shifts finish on their original terms", () => {
  const records = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => records.set(key, value),
  });
  try {
    const g = fresh();
    act(g, "open");
    finish(g);
    act(g, "next");
    selectVenue(g, "kampung");
    g.content = 1;
    delete g.reports[0].regulars;
    delete g.reports[0].returning;
    save(g);
    const plan = load();
    expect(plan.content).toBe(2);
    expect(quote(plan).rent).toBe(15000);

    act(g, "open");
    // A pre-forecast Kampung shift already had all 46 arrivals saved.
    g.visitors = Array.from({ length: 46 }, (_, id) => ({
      id,
      at: id * 5,
      player: false,
      rush: false,
      budget: 5500,
      roll: 0.5,
    }));
    for (let t = 0; t < 32; t++) step(g);
    save(g);
    const resumed = load();
    expect(resumed.content).toBe(1);
    expect(resumed.visitors).toEqual(g.visitors);
    expect(resumed.cash).toBe(g.cash);
    finish(resumed);
    finish(g);
    expect(resumed.reports).toEqual(g.reports);
    const report = resumed.reports[1];
    expect(report.rent).toBe(8000);
    expect(report.assets).toBe(report.equity);
    expect(report.counts.rival).toBe(0);
    act(resumed, "next");
    expect(resumed.content).toBe(2);
    expect(resumed.popularity).toBe(report.popularity);
  } finally {
    vi.unstubAllGlobals();
  }
});

test("great service builds popularity even on a busy shift with stockouts", () => {
  const g = forced(0);
  g.visitors = Array.from({ length: 46 }, (_, id) => ({
    id,
    at: id * 5,
    player: true,
    rush: false,
    budget: 6000,
    roll: 0,
  }));
  finish(g);
  const report = g.reports[0];
  expect(report.sold).toBe(20);
  expect(report.counts.ice + report.counts.cups).toBe(26);
  expect(report.satisfaction).toBe(100);
  expect(report.change).toBe(5);
});

test("one bad shift costs at most two popularity points and quiet days have no penalty", () => {
  const g = fresh();
  Object.assign(g.plan, { tea: 1, sugar: 5, ice: 3 });
  act(g, "open");
  g.visitors = Array.from({ length: 35 }, (_, id) => ({
    id,
    at: id * 5,
    player: false,
    rush: false,
    budget: 6000,
    roll: 0,
  }));
  finish(g);
  expect(g.reports[0].satisfaction).toBeLessThan(50);
  expect(g.reports[0].change).toBe(-2);

  const quiet = forced(0);
  finish(quiet);
  expect(quiet.reports[0].change).toBe(0);
});

test("a staffed stall with queue losses suggests a quieter location", () => {
  const g = fresh();
  g.plan.helper = true;
  g.plan.pots = 2;
  act(g, "open");
  g.visitors = Array.from({ length: 25 }, (_, id) => ({
    id,
    at: 10,
    player: true,
    rush: true,
    roll: 0,
    budget: 6000,
  }));
  finish(g);
  expect(g.reports[0].counts.full).toBeGreaterThan(0);
  expect(g.reports[0].advice).toContain("lokasi yang lebih sepi");
});

test("an upgraded staffed counter clears a rush faster and preserves an in-flight sale", () => {
  const cart = fresh();
  cart.plan.helper = true;
  cart.plan.pots = 2;
  act(cart, "open");
  cart.visitors = Array.from({ length: 20 }, (_, id) => ({
    id,
    at: 10 + id,
    player: true,
    rush: true,
    roll: 0,
    budget: 6000,
  }));
  const kiosk = structuredClone(cart);
  kiosk.owned = ["large", "kiosk"];
  // Compare counter throughput with the same arrivals and stock.
  while (cart.tick < 39) step(cart);
  while (kiosk.tick < 39) step(kiosk);
  expect(kiosk.events.filter((e) => e.type === "sold")).toHaveLength(20);
  expect(cart.events.filter((e) => e.type === "sold").length).toBeLessThan(20);
  expect(kiosk.visitors.filter((v) => v.result === "full")).toHaveLength(0);
  expect(cart.visitors.some((v) => v.result === "full")).toBe(true);

  const resumed = fresh();
  resumed.plan.helper = true;
  act(resumed, "open");
  resumed.owned = ["large", "kiosk"];
  resumed.visitors = [
    { id: 0, at: 0, player: true, rush: true, roll: 0, budget: 6000, start: 0 },
  ];
  resumed.serving = 0;
  resumed.tick = 2;
  step(resumed);
  expect(resumed.visitors[0].result).toBe("sold");
});
