import { fresh, quote, validOrder, validStall, type Game } from "./game";
import { ingredients, venueIds, upgrades } from "./content";
const key = "es-teh-tycoon";
export let warning = "";
function decode(raw: string | null) {
  if (!raw) return;
  const record = JSON.parse(raw);
  if (record.check !== checksum(record.data)) throw Error();
  const data = JSON.parse(record.data);
  const g: Game = data;
  const rates = g.unitCosts;
  if (data.version === 1) {
    g.version = 2;
    g.owned = [];
    Object.assign(g.plan, { venue: "court", helper: false, buy: [] });
    let popularity = 40;
    for (const report of g.reports) {
      popularity += report.change;
      Object.assign(report, {
        venue: "court",
        rent: 0,
        wages: 0,
        investment: 0,
        popularity,
      });
    }
  }
  if (g.content === 1 && g.phase === "plan") g.content = 2;
  if (
    g.version !== 2 ||
    (g.content !== 1 && g.content !== 2) ||
    !Number.isSafeInteger(g.day) ||
    g.day < 0 ||
    !venueIds.includes(g.plan.venue) ||
    typeof g.plan.helper !== "boolean" ||
    !Array.isArray(g.owned) ||
    !Array.isArray(g.plan.buy) ||
    [...g.owned, ...g.plan.buy].some((id) => !upgrades.includes(id)) ||
    !validStall(g) ||
    !validOrder(g.plan) ||
    (rates !== undefined &&
      ingredients.some((k) => !Number.isFinite(rates[k]) || rates[k] <= 0)) ||
    new Set([...g.owned, ...g.plan.buy]).size !==
      g.owned.length + g.plan.buy.length ||
    (g.phase !== "plan" && g.plan.buy.length > 0) ||
    !["plan", "open", "drain", "report"].includes(g.phase) ||
    g.reports.length !== g.day + Number(g.phase === "report") ||
    !Number.isInteger(g.tick) ||
    g.tick < 0 ||
    g.tick > 300 ||
    ingredients.some(
      (k) => !Number.isSafeInteger(g.stock[k]) || g.stock[k] < 0,
    ) ||
    !Number.isSafeInteger(g.cash) ||
    !Array.isArray(g.events) ||
    !Array.isArray(g.queue) ||
    !Array.isArray(g.pots) ||
    !Array.isArray(g.visitors) ||
    (g.phase === "plan" && g.visitors.length !== 0) ||
    g.visitors.some(
      (v, i) =>
        v.id !== i || !Number.isInteger(v.at) || v.at < 0 || v.at >= 240,
    ) ||
    g.queue.some((id) => !g.visitors[id]) ||
    (g.serving !== null && !g.visitors[g.serving])
  )
    throw Error();
  quote(g);
  return g;
}
function checksum(data: string) {
  let code = 0;
  for (const char of data)
    code = (Math.imul(code, 31) + char.charCodeAt(0)) | 0;
  return code;
}
export function load() {
  for (const name of [key, key + ".bak"]) {
    try {
      const g = decode(localStorage.getItem(name));
      if (g) return g;
    } catch {
      warning = "Simpanan bermasalah. Mencoba cadangan.";
    }
  }
  return fresh();
}
export function save(g: Game) {
  try {
    const data = JSON.stringify(g);
    const previous = localStorage.getItem(key);
    if (previous) {
      try {
        decode(previous);
      } catch {
        localStorage.removeItem(key);
      }
      if (localStorage.getItem(key))
        localStorage.setItem(key + ".bak", previous);
    }
    localStorage.setItem(key, JSON.stringify({ data, check: checksum(data) }));
  } catch {
    warning = "Gagal menyimpan. Ekspor dari menu.";
  }
}
