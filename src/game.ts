import { forecast, conditions, weatherAt, type Forecast } from "./city";
import { visitorLooks } from "./people";
import {
  cost,
  staffedQueueAdvice,
  venues,
  equipment,
  upgrades,
  wage,
  type Venue,
  type Upgrade,
  defaults,
  ingredients,
  order,
  packs,
  sizes,
  bundle,
  type Key,
  type Size,
  seed,
  type Stock,
} from "./content";
export type Plan = typeof defaults & {
  venue: Venue;
  helper: boolean;
  buy: Upgrade[];
  bulk?: Partial<Record<Key, { medium: number; large: number }>>;
};
export type Reason =
  | "pass"
  | "price"
  | "cups"
  | "ice"
  | "tea"
  | "full"
  | "timeout"
  | "sold"
  | "rival";
type Regular = { office: boolean; player: boolean; variant: number };
type Visitor = {
  regular?: number;
  id: number;
  at: number;
  player: boolean;
  office?: boolean;
  budget: number;
  roll: number;
  rush: boolean;
  start?: number;
  serviceDue?: number;
  result?: Reason;
  score?: number;
  reaction?: string;
};
type EventType =
  | "visitorArrived"
  | "declined"
  | "joinedQueue"
  | "brewStarted"
  | "brewReady"
  | "serviceStarted"
  | "sold"
  | "left"
  | "melted"
  | "dayClosed"
  | "purchase";
type Entry = {
  tick: number;
  type: EventType;
  id: number;
  reason: string;
  amount: number;
};
type Report = {
  regulars?: Regular[];
  returning?: number;
  venue: Venue;
  rent: number;
  wages: number;
  investment: number;
  popularity: number;
  sold: number;
  revenue: number;
  soldCost: number;
  waste: number;
  profit: number;
  cash: number;
  stockValue: number;
  assets: number;
  equity: number;
  satisfaction: number | null;
  change: number;
  peak: number;
  leftTea: number;
  leftIce: number;
  melt: number;
  first: number | undefined;
  counts: Record<Reason, number>;
  reactions: Record<string, number>;
  advice: string;
};
export type Game = {
  version: 2;
  owned: Upgrade[];
  content: 1 | 2;
  seed: number;
  day: number;
  phase: "plan" | "open" | "drain" | "report";
  tick: number;
  cash: number;
  stock: Stock;
  // Average purchase cost per unit, including stock carried from prior days.
  unitCosts?: Stock;
  popularity: number;
  plan: Plan;
  auto: boolean;
  last: number;
  visitors: Visitor[];
  queue: number[];
  serving: number | null;
  pots: number[];
  readyAt: number | null;
  events: Entry[];
  reports: Report[];
  peak: number;
};
export const startingCapital = 100000;
export function fresh(randomSeed = seed): Game {
  return {
    version: 2,
    owned: [],
    content: 2,
    seed: randomSeed,
    day: 0,
    phase: "plan",
    tick: 0,
    cash: startingCapital,
    stock: { tea: 0, sugar: 0, ice: 0, cups: 0 },
    popularity: 40,
    plan: {
      ...structuredClone(defaults),
      venue: "court",
      helper: false,
      buy: [],
    },
    auto: true,
    last: 0,
    visitors: [],
    queue: [],
    serving: null,
    pots: [],
    readyAt: null,
    events: [],
    reports: [],
    peak: 0,
  };
}
const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
export const value = (s: Stock, rates: Stock = cost) =>
  ingredients.reduce((sum, k) => sum + Math.round(s[k] * rates[k]), 0);

export function packCount(plan: Plan, key: Key, size: Size) {
  if (size === "small") return plan.order[key];
  return plan.bulk?.[key]?.[size] ?? 0;
}
export function validOrder(plan: Plan) {
  return ingredients.every((key) =>
    sizes.every((size) => {
      const count = packCount(plan, key, size);
      return Number.isSafeInteger(count) && count >= 0 && count <= 100000;
    }),
  );
}
export function adjustOrder(plan: Plan, key: Key, size: Size, delta: number) {
  const next = packCount(plan, key, size) + delta;
  if (next < 0 || next > 100000) return;
  if (size === "small") plan.order[key] = next;
  else {
    plan.bulk ??= {};
    const counts = (plan.bulk[key] ??= { medium: 0, large: 0 });
    counts[size] = next;
  }
}
export const names = {
  tea: "Teh",
  sugar: "Gula",
  ice: "Es batu",
  cups: "Gelas",
  price: "Harga jual",
  pots: "Seduhan awal",
};
export const money = (n: number) => "Rp" + n.toLocaleString("id-ID");
export const time = (tick: number) =>
  Math.floor(14 + tick / 60) + "." + String(tick % 60).padStart(2, "0");
export const limits = {
  tea: [1, 3],
  sugar: [0, 5],
  ice: [1, 3],
  price: [2000, 10000, 500],
  pots: [1, 2],
};
export const totalSold = (g: Game) =>
  g.reports.reduce((sum, r) => sum + r.sold, 0);
export const localReport = (g: Game, id: Venue) =>
  g.reports.findLast((r) => r.venue === id);
// The closing report includes the new popularity. Keep the opening
// forecast available while the receipt is displayed.
export function outlook(g: Game, id = g.plan.venue) {
  const previous = g.reports.findLast((r, i) => i < g.day && r.venue === id);
  return forecast(
    id,
    g.day,
    g.seed,
    previous?.popularity ?? 40,
    g.content === 1,
  );
}
export function currentWeather(g: Game, tick = g.tick) {
  return weatherAt(g.day, tick, g.seed, g.content === 1);
}
export function selectVenue(g: Game, id: Venue) {
  if (
    g.phase !== "plan" ||
    !Object.hasOwn(venues, id) ||
    totalSold(g) < venues[id].unlock
  )
    return false;
  g.plan.venue = id;
  g.popularity = localReport(g, id)?.popularity ?? 40;
  return true;
}
export const equipped = (g: Game, id: Upgrade) =>
  g.owned.includes(id) || g.plan.buy.includes(id);
export const stallLevel = (g: Game) =>
  equipped(g, "kiosk") ? 3 : equipped(g, "large") ? 2 : 1;
export const capacity = (g: Game) =>
  10 * (stallLevel(g) + 1 + Number(equipped(g, "dispenser")));
// The kiosk replaces a purchased large cart, one step per opening.
export const validStall = (g: Game) =>
  !equipped(g, "kiosk") || g.owned.includes("large");
export const duration = (g: Game) => (equipped(g, "kettle") ? 7 : 12);
export function serviceMinutes(g: Game, staffed = g.plan.helper) {
  const level = stallLevel(g);
  if (staffed) return level === 3 ? 1 : 2;
  return 5 - level;
}
export const equipmentValue = (list: Upgrade[]) =>
  list.reduce((sum, id) => sum + equipment[id].price, 0);
export function quote(g: Game) {
  const p = g.plan,
    stock = { ...g.stock };
  let error = "";
  for (const [key, [low, high, step = 1]] of Object.entries(limits)) {
    const n = p[key as keyof typeof limits];
    if (
      !Number.isInteger(n) ||
      n < low ||
      n > (key === "pots" ? capacity(g) / 10 : high) ||
      n % step
    )
      error = "Periksa resep dan harga";
  }
  if (!validOrder(p)) error = "Jumlah belanja tidak valid";
  const unitCosts = { ...cost };
  const purchases = { tea: 0, sugar: 0, ice: 0, cups: 0 };
  let supplies = 0;
  for (const key of ingredients) {
    for (const size of sizes) {
      const count = packCount(p, key, size);
      const pack = bundle(key, size);
      stock[key] += count * pack.quantity;
      purchases[key] += count * pack.price;
    }
    supplies += purchases[key];
    const carried = Math.round(g.stock[key] * (g.unitCosts ?? cost)[key]);
    if (stock[key]) unitCosts[key] = (carried + purchases[key]) / stock[key];
  }
  if (p.pots > capacity(g) / 10)
    error = "Kurangi seduhan awal atau tambah kapasitas di Alat";
  const venue = venues[p.venue];
  if (!venue || totalSold(g) < venue.unlock) error = "Lokasi belum terbuka";
  const valid =
    p.buy.every((id) => upgrades.includes(id) && !g.owned.includes(id)) &&
    new Set(p.buy).size === p.buy.length;
  if (!valid) error = "Peralatan tidak valid atau sudah dibeli";
  if (!validStall(g)) error = "Beli Gerobak Besar sebelum membuka kios";
  const rent = venue ? outlook(g).rent : 0;
  const wages = p.helper ? wage : 0;
  const investment = valid ? equipmentValue(p.buy) : 0;
  const savings = value(stock) - value(g.stock) - supplies;
  const spend = supplies + rent + wages + investment;
  if (spend > g.cash) error = "Uang kurang " + money(spend - g.cash);
  const need = {
    tea: p.tea * p.pots,
    sugar: p.sugar * p.pots,
    ice: p.ice,
    cups: 1,
  };
  const missing = ingredients
    .filter((k) => stock[k] < need[k])
    .map((k) => names[k] + " kurang " + (need[k] - stock[k]));
  if (!error) error = missing.join(", ");
  const possible = {
    tea: 10 * Math.floor(stock.tea / p.tea),
    sugar: p.sugar ? 10 * Math.floor(stock.sugar / p.sugar) : Infinity,
    ice: Math.floor(stock.ice / p.ice),
    cups: stock.cups,
  };
  const max = Math.min(...Object.values(possible));
  const bottleneck = ingredients
    .filter((k) => possible[k] === max)
    .map((k) => names[k])
    .join(" + ");
  const pot = p.tea * unitCosts.tea + p.sugar * unitCosts.sugar;
  let even: number | null = null;
  const openingValue = value(stock, unitCosts);
  if (!error) {
    for (let i = 1; i <= max; i++) {
      const pots = Math.max(p.pots, Math.ceil(i / 10));
      const remaining = value(
        {
          tea: stock.tea - pots * p.tea,
          sugar: stock.sugar - pots * p.sugar,
          ice: 0,
          cups: stock.cups - i,
        },
        unitCosts,
      );
      if (i * p.price >= openingValue - remaining + rent + wages) {
        even = i;
        break;
      }
    }
  }
  return {
    stock,
    error,
    spend,
    supplies,
    purchases,
    savings,
    unitCosts,
    rent,
    wages,
    investment,
    max,
    bottleneck,
    even,
    recover: Math.ceil(spend / p.price),
    unit: Math.round(pot / 10 + p.ice * unitCosts.ice + unitCosts.cups),
  };
}
function schedule(g: Game, city: Forecast) {
  // Roll two independent arrival opportunities per minute, plus the whole
  // part of high rates. Pre-roll for animated approaches and deterministic
  // reloads. There is no daily target to fill.
  let state =
    (g.seed + Math.imul(g.day + 1, 2654435761)) ^ venues[city.id].rent;
  function draw() {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  }
  const visitors: Visitor[] = [];
  const locals = localReport(g, city.id)?.regulars ?? [];
  const returns = locals
    .map((fan) => ({ fan, at: Math.floor(draw() * 230) + 5 }))
    .filter(() => draw() < 0.78);
  for (let at = 0; at < 240; at++) {
    const { flow, peak } = conditions(city, at);
    const rush = peak !== undefined;
    function arrive(fan?: Regular) {
      const id = visitors.length;
      const player =
        fan?.player ??
        (city.id === "court"
          ? rush || draw() < 0.3
          : city.id === "kampung"
            ? rush && !city.event && draw() < 0.75
            : city.id === "market" && draw() < 0.25);
      const office =
        fan?.office ??
        (city.id === "office" ||
          (!player &&
            (city.id === "market" || city.id === "kampung") &&
            draw() < 0.25));
      const center = office ? 7000 : player ? 6000 : 5000;
      visitors.push({
        id,
        at,
        player,
        office,
        rush,
        roll: draw(),
        budget: center + city.bonus + (Math.floor(draw() * 5) - 2) * 500,
        ...(fan ? { regular: fan.variant } : {}),
      });
    }
    for (const visit of returns) if (visit.at === at) arrive(visit.fan);
    const trials = Math.max(2, Math.ceil(flow * 2));
    for (let i = 0; i < trials; i++) if (draw() < flow / trials) arrive();
  }
  return visitors;
}

// Loyal customers have a stable appearance and taste. A venue keeps its
// own roster. Unhappy regulars can be lost to long waits or poor service.
function loyalty(g: Game) {
  const fans = [...(localReport(g, g.plan.venue)?.regulars ?? [])];
  const looks = visitorLooks(g.day);
  let happy = 0;
  for (const v of g.visitors) {
    const look = looks(v);
    const fan = {
      player: v.player,
      office: !!v.office,
      variant: look.variant % (look.role === "locals" ? 8 : 4),
    };
    const index = fans.findIndex(
      (f) =>
        f.player === fan.player &&
        f.office === fan.office &&
        f.variant === fan.variant,
    );
    if (v.regular !== undefined) {
      if (
        index >= 0 &&
        ((v.score ?? 100) < 60 || v.result === "timeout" || v.result === "full")
      )
        fans.splice(index, 1);
    } else if ((v.score ?? 0) >= 85 && ++happy % 6 === 0 && index < 0)
      fans.push(fan);
  }
  return fans;
}
function log(g: Game, type: EventType, id = -1, reason = "", amount = 0) {
  g.events.push({ tick: g.tick, type, id, reason, amount });
}
export const servings = (g: Game) => g.pots.reduce((a, b) => a + b, 0);
export function blocked(g: Game) {
  if (g.readyAt !== null) return "Sedang menyeduh";
  if (g.tick + duration(g) > 240 || g.phase !== "open") return "Waktu habis";
  if (servings(g) + 10 > capacity(g)) return "Dispenser penuh";
  if (g.stock.tea < g.plan.tea) return "Teh kurang";
  if (g.stock.sugar < g.plan.sugar) return "Gula kurang";
  return "";
}
function brew(g: Game, instant = false) {
  g.stock.tea -= g.plan.tea;
  g.stock.sugar -= g.plan.sugar;
  log(g, "brewStarted", -1, "", 10);
  if (instant) {
    g.pots.push(10);
    log(g, "brewReady", -1, "", 10);
  } else g.readyAt = g.tick + duration(g);
}
type Command = {
  day: number;
  tick: number;
  id: number;
  action: "open" | "brew" | "auto" | "next";
};
export function command(g: Game, c: Command) {
  if (c.day !== g.day || c.tick !== g.tick || c.id !== g.last + 1) return false;
  switch (c.action) {
    case "open": {
      if (g.phase !== "plan") return false;
      const q = quote(g);
      if (q.error) return false;
      selectVenue(g, g.plan.venue);
      g.owned.push(...g.plan.buy);
      g.plan.buy = [];
      g.cash -= q.spend;
      g.stock = q.stock;
      g.unitCosts = q.unitCosts;
      g.phase = "open";
      g.visitors = schedule(g, outlook(g));
      log(g, "purchase", -1, "Bahan", -q.supplies);
      if (q.rent) log(g, "purchase", -1, "Sewa", -q.rent);
      if (q.wages) log(g, "purchase", -1, "Upah", -q.wages);
      if (q.investment) log(g, "purchase", -1, "Alat", -q.investment);
      for (let i = 0; i < g.plan.pots; i++) brew(g, true);
      break;
    }
    case "brew":
      if (blocked(g)) return false;
      brew(g);
      break;
    case "auto":
      if (g.phase !== "open") return false;
      g.auto = !g.auto;
      break;
    case "next": {
      if (g.phase !== "report") return false;
      const plan = structuredClone(g.plan);
      plan.helper = false;
      delete plan.bulk;
      for (const k of ingredients)
        plan.order[k] = Math.max(
          0,
          Math.ceil(order[k] - g.stock[k] / packs[k]),
        );
      Object.assign(g, {
        ...fresh(g.seed),
        day: g.day + 1,
        cash: g.cash,
        stock: g.stock,
        unitCosts: g.unitCosts,
        owned: g.owned,
        popularity: g.popularity,
        reports: g.reports,
        plan,
        auto: g.auto,
      });
      break;
    }
    default:
      return false;
  }
  g.last = c.id;
  return true;
}
export function act(g: Game, action: Command["action"]) {
  return command(g, { day: g.day, tick: g.tick, id: g.last + 1, action });
}
function shortage(g: Game) {
  const reserved = Number(g.serving !== null);
  if (g.stock.cups <= reserved) return "cups";
  if (g.stock.ice < (reserved + 1) * g.plan.ice) return "ice";
  if (servings(g) <= reserved && g.readyAt === null) return "tea";
}
function leave(g: Game, v: Visitor, reason: Reason) {
  v.result = reason;
  log(
    g,
    reason === "pass" || reason === "price" || reason === "rival"
      ? "declined"
      : "left",
    v.id,
    reason,
  );
}
function sale(g: Game, v: Visitor) {
  const p = g.plan;
  g.stock.ice -= p.ice;
  g.stock.cups--;
  if (!--g.pots[0]) g.pots.shift();
  g.cash += p.price;
  g.serving = null;
  v.result = "sold";
  const penalties: [string, number][] = [
    ["Rasa teh", 15 * Math.abs(p.tea - (v.office ? 3 : 2))],
    [
      p.sugar > (v.office ? 1 : 2) ? "Kemanisan" : "Kurang manis",
      10 * Math.abs(p.sugar - (v.office ? 1 : v.player ? 3 : 2)),
    ],
    ["Takaran es", 12 * Math.abs(p.ice - 2 - currentWeather(g, v.at).ice)],
    ["Lama banget", 2 * Math.max(0, v.start! - v.at - 4)],
  ];
  v.score = Math.max(0, 100 - penalties.reduce((sum, x) => sum + x[1], 0));
  v.reaction =
    v.score >= 85 ? "Segar!" : penalties.sort((a, b) => b[1] - a[1])[0][0];
  log(g, "sold", v.id, v.reaction, p.price);
}
export function step(g: Game) {
  if (g.phase !== "open" && g.phase !== "drain") return;
  const t = g.tick,
    d = currentWeather(g, t);
  if (t >= 240) g.phase = "drain";
  if (g.readyAt === t) {
    g.pots.push(10);
    g.readyAt = null;
    log(g, "brewReady", -1, "", 10);
  }
  if (g.serving !== null) {
    const v = g.visitors[g.serving];
    const due = v.serviceDue ?? v.start! + (g.plan.helper ? 2 : 4);
    if (t >= due) sale(g, v);
  }
  if (d.ice === 1 && [60, 120, 180].includes(t)) {
    const lost = Math.min(
      equipped(g, "cooler") ? 1 : 2,
      g.stock.ice - (g.serving === null ? 0 : g.plan.ice),
    );
    g.stock.ice -= lost;
    log(g, "melted", -1, "", lost);
  }
  g.queue = g.queue.filter((id) => {
    const v = g.visitors[id];
    if (t - v.at < (v.office ? 8 : v.player ? 14 : 20)) return true;
    leave(g, v, "timeout");
    return false;
  });
  const city = outlook(g);
  for (const v of g.visitors) {
    if (v.at !== t || t >= 240) continue;
    log(g, "visitorArrived", v.id);
    const probability = clamp(
      g.content === 1
        ? 0.6 + (g.popularity - 40) * 0.004 + d.interest + (v.rush ? 0.2 : 0)
        : conditions(city, t).demand + (v.regular !== undefined ? 0.24 : 0),
      0.1,
      0.98,
    );
    const reason =
      v.roll >= probability
        ? "pass"
        : g.content === 2 &&
            v.regular === undefined &&
            v.roll >=
              probability - Math.min(probability / 2, city.rivals * 0.045)
          ? "rival"
          : v.budget < g.plan.price
            ? "price"
            : (shortage(g) ?? (g.queue.length >= 6 ? "full" : undefined));
    if (reason) leave(g, v, reason);
    else {
      g.queue.push(v.id);
      log(g, "joinedQueue", v.id);
    }
  }
  if (g.serving === null && g.queue.length && servings(g) && !shortage(g)) {
    g.serving = g.queue.shift()!;
    const visitor = g.visitors[g.serving];
    visitor.start = t;
    visitor.serviceDue = t + serviceMinutes(g);
    log(g, "serviceStarted", g.serving);
  }
  g.peak = Math.max(g.peak, g.queue.length);
  // Keep enough tea on hand to serve the current line while the next pot steeps.
  const brewThreshold =
    equipped(g, "kiosk") && g.queue.length
      ? Math.max(2, Math.ceil(duration(g) / serviceMinutes(g)))
      : 2;
  if (
    g.auto &&
    servings(g) <= brewThreshold &&
    !blocked(g) &&
    (g.queue.length || g.visitors.some((v) => v.at > t))
  )
    brew(g);
  if (g.phase === "drain") {
    const reason = shortage(g);
    if (reason)
      for (const id of g.queue.splice(0)) leave(g, g.visitors[id], reason);
    if (!g.queue.length && g.serving === null && g.readyAt === null) {
      close(g);
      return;
    }
  }
  if (t >= 300) throw Error("Pending transactions");
  g.tick++;
}
export function finish(g: Game) {
  while (g.phase === "open" || g.phase === "drain") step(g);
}
function close(g: Game) {
  const counts = {
    sold: 0,
    pass: 0,
    rival: 0,
    price: 0,
    full: 0,
    timeout: 0,
    tea: 0,
    cups: 0,
    ice: 0,
  };
  const reactions: Record<string, number> = {};
  let scores = 0;
  for (const v of g.visitors) {
    if (!v.result) throw Error("Missing visitor");
    counts[v.result]++;
    scores += v.score ?? 0;
    if (v.reaction) reactions[v.reaction] = (reactions[v.reaction] ?? 0) + 1;
  }
  const { sold, timeout, full, tea, ice, cups, price } = counts;
  const satisfaction = sold ? scores / sold : null;
  const initialPopularity = g.popularity;
  // A few reviews carry less weight. Judge setbacks against the share
  // of customers served or let down, so a bigger crowd can still be a good day.
  const quality = clamp(((satisfaction ?? 75) - 75) / 5, -3, 5);
  const reviewImpact = Math.round(quality * Math.min(1, sold / 8));
  const stockouts = tea + ice + cups;
  const waitLosses = timeout + full;
  const attempted = sold + stockouts + waitLosses;
  const serviceImpact = Math.min(
    2,
    Math.floor((3 * (waitLosses + stockouts / 2)) / (attempted + 6)),
  );
  const delta = clamp(reviewImpact - serviceImpact, -2, 5);
  g.popularity = clamp(g.popularity + delta, 0, 100);
  const change = g.popularity - initialPopularity;
  const leftTea = servings(g),
    leftIce = g.stock.ice,
    melt = g.events.reduce(
      (n, e) => n + (e.type === "melted" ? e.amount : 0),
      0,
    );
  const rates = g.unitCosts ?? cost;
  const dry = (g.plan.tea * rates.tea + g.plan.sugar * rates.sugar) / 10;
  const revenue = sold * g.plan.price;
  const venue = g.plan.venue;
  const paid = (reason: string) => {
    const purchase = g.events.find(
      (e) => e.type === "purchase" && e.reason === reason,
    );
    return purchase ? -purchase.amount : 0;
  };
  const rent = paid("Sewa");
  const wages = g.plan.helper ? wage : 0;
  const investment = paid("Alat");
  // Round inventory once per ingredient. Allocate the remaining rupiah
  // between waste and sales so fractional blended costs never drift.
  const pots = (sold + leftTea) / 10;
  const openingValue = value(
    {
      tea: g.stock.tea + pots * g.plan.tea,
      sugar: g.stock.sugar + pots * g.plan.sugar,
      ice: leftIce + melt + sold * g.plan.ice,
      cups: g.stock.cups + sold,
    },
    rates,
  );
  g.stock.ice = 0;
  g.pots = [];
  const stockValue = value(g.stock, rates);
  const consumed = openingValue - stockValue;
  const waste = sold
    ? Math.round(leftTea * dry + (leftIce + melt) * rates.ice)
    : consumed;
  const soldCost = consumed - waste;
  const profit = revenue - soldCost - waste - rent - wages,
    assets = g.cash + stockValue + equipmentValue(g.owned),
    equity =
      startingCapital + profit + g.reports.reduce((n, r) => n + r.profit, 0);
  if (assets !== equity) throw Error("Ledger mismatch");
  const first = g.events.find(
    (e) => e.type === "left" && ["tea", "ice", "cups"].includes(e.reason),
  )?.tick;
  const queueAdvice = g.plan.helper
    ? staffedQueueAdvice
    : "antrean panjang. Coba rekrut asisten.";
  const losses: [number, string][] = [
    [tea, "teh habis. Seduh lebih awal."],
    [ice, "es habis. Beli lebih banyak es."],
    [cups, "gelas habis. Tambah stok gelas."],
    [timeout + full, queueAdvice],
    [price, "harga terlalu tinggi. Coba turun Rp500."],
  ];
  const [n, why] = losses.sort((a, b) => b[0] - a[0])[0];
  const duringBrew = g.events.filter(
    (e) =>
      e.type === "left" &&
      e.reason === "timeout" &&
      g.events.some(
        (b) =>
          b.type === "brewStarted" &&
          b.tick > 0 &&
          b.tick < e.tick &&
          b.tick + duration(g) > e.tick,
      ),
  ).length;
  const advice =
    duringBrew > 0 && why === queueAdvice && duringBrew * 2 >= n
      ? duringBrew + " orang pergi saat teh diseduh. Seduh lebih awal."
      : n
        ? n + " orang batal karena " + why
        : leftTea
          ? leftTea + " porsi tersisa. Kurangi seduhan."
          : leftIce
            ? leftIce + " takar es tersisa. Cek belanja es."
            : "Pertahankan rencana hari ini.";
  g.reports.push({
    regulars: loyalty(g),
    returning: g.visitors.filter((v) => v.regular !== undefined).length,
    venue,
    rent,
    wages,
    investment,
    popularity: g.popularity,
    sold,
    revenue,
    soldCost,
    waste,
    profit,
    cash: g.cash,
    stockValue,
    assets,
    equity,
    satisfaction,
    change,
    peak: g.peak,
    leftTea,
    leftIce,
    melt,
    first,
    counts,
    reactions,
    advice,
  });
  g.phase = "report";
  log(g, "dayClosed", -1, "", profit);
}
