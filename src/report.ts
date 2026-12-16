import { fresh, act, finish, quote } from "./game";
const g = fresh(Number(process.argv[2] ?? 7));
const plan = JSON.parse(process.argv[3] ?? "{}");
g.plan = { ...g.plan, ...plan, order: { ...g.plan.order, ...plan.order } };
if (!act(g, "open")) throw Error(quote(g).error);
finish(g);
console.log(g.reports[0]);
