// Inventory atlas uses four columns with small variations in the row spacing.
const items = {
  tea: [0, 0],
  sugar: [1, 0],
  ice: [2, 0],
  cups: [3, 0],
  price: [0, 1],
  coins: [1, 1],
  pack: [2, 1],
  calculator: [3, 1],
  ledger: [0, 2],
  pots: [1, 2],
  cart: [2, 2],
  sun: [3, 2],
};
const business = {
  map: [0, 0],
  tools: [1, 0],
  staff: [2, 0],
  cooler: [0, 1],
  kettle: [1, 1],
  dispenser: [2, 1],
};
export function item(key: keyof typeof items | keyof typeof business) {
  if (key in business) {
    const [x, y] = business[key as keyof typeof business];
    return `<span aria-hidden="true" class="item business" style="background-position:${x * 50}% ${y * 100}%"></span>`;
  }

  const [x, y] = items[key as keyof typeof items];
  return `<span aria-hidden="true" class="item" style="background-position:${(x * 100) / 3}% ${[5, 50, 99][y]}%"></span>`;
}
const art = {
  sound: `......#......
.....##...#..
....#b#.#..#.
.###bb#..#..#
.#wwbb#..#..#
.#wwbb#..#..#
.#wwbb#..#..#
.###bb#..#..#
....#b#.#..#.
.....##...#..
......#......`,
  silent: `......#......
.....##......
....#b#......
.###bb#.#...#
.#wwbb#..#.#.
.#wwbb#...#..
.#wwbb#..#.#.
.###bb#.#...#
....#b#......
.....##......
......#......`,
  Flame: `......r......
.....rrr.....
....roor.....
..r.rooor....
..rroooyorr..
..rooyyyyor..
..royywyyor..
..roywwyyor..
...royyyor...
....rrrrr....`,
  CloudRain: `....#####....
...#wwwww#...
.##wwwwww##..
#wwwwwwwwwb#.
#bbbbbbbbbb#.
.##########..
...c..c..c...
..c..c..c....
...c..c..c...
..c..c..c....`,
  Clock3: `....#####....
..##wwwww##..
.#wwww#wwww#.
.#wwww#wwww#.
.#wwww#wwww#.
.#wwww####w#.
.#wwwwwwwww#.
.#wwwwwwwww#.
..##bbbbb##..
....#####....`,
  ScrollText: `..#########..
.#wwwwwwwwb#.
.#w######wb#.
.#wwwwwwwwb#.
.#w######wb#.
.#wwwwwwwwb#.
.#w####wwwb#.
.#wwwwwwwwb#.
.#bbbbbbbbb#.
..#########..`,
  ArrowRight: `......##.....
......###....
......####...
..#########..
..##########.
..#########..
......####...
......###....
......##.....`,
  Pause: `..###..###...
..###..###...
..###..###...
..###..###...
..###..###...
..###..###...
..###..###...
..###..###...`,
  Play: `...##........
...####......
...######....
...########..
...########..
...######....
...####......
...##........`,
  X: `..##.....##..
..###...###..
...###.###...
....#####....
.....###.....
....#####....
...###.###...
..###...###..
..##.....##..`,
};
const colors: Record<string, string> = {
  "#": "#43262a",
  w: "#fffff1",
  y: "#ffcf3d",
  o: "#de6e18",
  b: "#76aed3",
  c: "#91e8ff",
  r: "#db4030",
  l: "#acdc3a",
  g: "#519138",
};
const pixels = new Map<string, string>();
export function icon(k: keyof typeof art) {
  if (!pixels.has(k)) {
    const c = document.createElement("canvas");
    c.width = 13;
    c.height = 12;
    const ctx = c.getContext("2d")!;
    art[k].split("\n").forEach((row, y) =>
      [...row].forEach((s, x) => {
        if (colors[s]) {
          ctx.fillStyle = colors[s];
          ctx.fillRect(x, y, 1, 1);
        }
      }),
    );
    pixels.set(k, c.toDataURL());
  }
  return '<img class="icon" alt="" src="' + pixels.get(k) + '">';
}
