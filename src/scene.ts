import { t as translate } from "./language";
import { neighborhoodEvent, neighborhood, drawRouteGuide } from "./kampung";
import { residents, neighborhoodBuyers, type Neighbor } from "./routes";
import { pedestrianPainter, visitorLooks, type Pedestrian } from "./people";
import { wetGround, rain } from "./rain";
import type { DebugPanel } from "./debug";
import Phaser from "phaser";
import court from "../images/futsal-iso.png";

import {
  outlook,
  currentWeather,
  stallLevel,
  equipped,
  type Game,
} from "./game";
import { type Venue } from "./content";
import park from "../images/park-promenade.png";
import office from "../images/office-iso.png";
import market from "../images/market-iso.png";
import { drawCourt } from "./court";
import { drawOffice, clipOfficeWalk } from "./office";
import { drawPark, drawFountainGuide } from "./fountain";
import { drawPushcart } from "./cart";
import { drawKiosk } from "./kiosk";
import {
  slope,
  drawGuide,
  carts,
  kiosk,
  courtPoint,
  fenceLane,
} from "./isometric";
import cartSprite from "../images/gerobak.png";

import cashier from "../images/cashier.png";
import gear from "../images/business.png";
const plates = { court, park, office, market };
export const previews = { ...plates, kampung: "" };
export const reasons: Record<string, string> = {
  pass: "Lewat",
  rival: "Pilih lapak lain",
  price: "Kemahalan!",
  full: "Antre penuh",
  timeout: "Kelamaan!",
  ice: "Es habis",
  tea: "Teh habis",
  cups: "Gelas habis",
};
type Brush = CanvasRenderingContext2D;
const ink = "#392127";
function box(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) {
  c.fillStyle = ink;
  c.fillRect(x - 1, y - 1, w + 2, h + 2);
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
// The storefront, queues and paving share a single screen-space direction.
// Calibrate the background once on arrival. The stall itself never changes
// shape when travelling. All positions below are in the 800 x 640 game view.

const maps = {
  court: { paving: 0.37, receding: 0.5, pivot: 800 },
  park: { paving: 0.55, receding: 0.51, pivot: 0 },
  office: { paving: 0.49, receding: 0.49, pivot: 400 },
  market: { paving: 0.46, receding: 0.48, pivot: 400 },
};

function drawMap(
  c: Brush,
  image: HTMLImageElement,
  venue: keyof typeof plates,
) {
  const { paving, receding, pivot } = maps[venue];
  const { width, height } = c.canvas;
  // Solve for both paving directions, then fill the frame without empty corners.
  const ratio = (2 * slope) / (paving + receding);
  const tilt = slope - paving * ratio;
  const zoom = Math.max(1, (1 + (Math.abs(tilt) * width) / height) / ratio);
  const scaleY = ratio * zoom;
  c.save();
  c.imageSmoothingEnabled = true;
  c.imageSmoothingQuality = "high";
  c.translate(0, height / 2 - (tilt * width) / 2);
  c.transform(1, tilt, 0, 1, 0, 0);
  c.drawImage(
    image,
    pivot * (1 - zoom),
    (-height * scaleY) / 2,
    width * zoom,
    height * scaleY,
  );
  c.restore();
  if (venue === "court") drawCourt(c, image);
  if (venue === "office") drawOffice(c);
  if (venue === "park") drawPark(c);
}

type Layout = {
  counter: number;
  line: number;
  walkway: number;
};

function laneY(x: number, lane: number) {
  return Math.round(x * slope + lane);
}

type Level = ReturnType<typeof stallLevel>;
// Map units measured from the middle of the serving counter to the ground.
const stalls = {
  1: {
    width: 200,
    top: 166,
    bottom: 36,
    pickup: 62,
  },
  2: {
    width: 286,
    top: 198,
    bottom: 66,
    pickup: 98,
  },
  3: {
    width: 352,
    top: 224,
    bottom: 86,
    pickup: 104,
  },
};

// Share the cart and its current equipment between the street and Alat.
export const cartCanvas = document.createElement("canvas");

function drawCart(
  g: Game,
  sheet: HTMLImageElement,
  items: HTMLImageElement,
  assistant: HTMLImageElement,
) {
  const level = stallLevel(g);
  const stall = stalls[level];
  cartCanvas.width = stall.width * 2;
  cartCanvas.height = (stall.top + stall.bottom) * 2;
  const c = cartCanvas.getContext("2d")!;
  c.imageSmoothingQuality = "high";
  c.save();
  c.scale(2, 2);
  c.translate(stall.width / 2, stall.top);
  if (level === 3) drawKiosk(c, sheet);
  else
    drawPushcart(
      c,
      sheet,
      level,
      equipped(g, "kettle") || equipped(g, "dispenser"),
    );
  function drawGear(
    col: number,
    row: number,
    x: number,
    y: number,
    size: number,
  ) {
    c.drawImage(
      items,
      (items.width * col) / 3,
      (items.height * row) / 2,
      items.width / 3,
      items.height / 2,
      x,
      y,
      size,
      size,
    );
  }
  if (level === 1) {
    if (equipped(g, "cooler")) drawGear(0, 1, -98, -70, 36);
    if (equipped(g, "kettle")) drawGear(1, 1, 2, -42, 15);
    if (equipped(g, "dispenser")) drawGear(2, 1, 15, -47, 23);
  } else {
    const left = level === 2 ? -123 : -132;
    const bar = -kiosk.counter + 4;
    const shelf = level === 2 ? 5 : 10;
    if (equipped(g, "cooler")) drawGear(0, 1, left - 16, left * slope - 32, 36);
    if (equipped(g, "kettle"))
      drawGear(1, 1, shelf, bar + (shelf + 10) * slope - 22, 23);
    if (equipped(g, "dispenser"))
      drawGear(2, 1, shelf + 23, bar + (shelf + 36) * slope - 31, 32);
  }
  if (g.plan.helper) {
    // The cashier stands on the pavement at the pickup end of the cart.
    c.fillStyle = "#29162766";
    c.beginPath();
    const x = stall.pickup - 7;
    const y = level === 1 ? 29 : Math.round(x * slope + 9);
    c.ellipse(x, y, 16, 5, 0, 0, Math.PI * 2);
    c.fill();
    c.drawImage(assistant, x - 17, y - 66, 35, 70);
  }
  c.restore();
}
function customers(g: Game, t: number, layout: Layout, motion: boolean) {
  const actors = [];
  const departed = new Map(
    g.events
      .filter((e) => ["sold", "left", "declined"].includes(e.type))
      .map((e) => [e.id, e]),
  );
  const joined = g.events.filter((e) => e.type === "joinedQueue");
  // Allow space for the six waiting customers even in the shorter park lane.
  // When staffed, the head of the line moves to the cashier's outstretched cup.
  const pickup =
    layout.counter + (g.plan.helper ? stalls[stallLevel(g)].pickup : 0);
  const spacing = Math.min(39, Math.floor((pickup - 22) / 6));
  const entry = Math.max(20, pickup - 252);
  const cast = visitorLooks(g.day);
  for (const v of g.visitors) {
    const look = cast(v);
    const age = t - v.at;
    if (age < 0 && (!motion || age < -5)) continue;
    const exit = departed.get(v.id);
    const elapsed = exit ? t - exit.tick : 0;
    if (elapsed > 16 || (!motion && elapsed > 2)) continue;
    const inLine =
      age >= 0 && (!exit || v.result === "sold" || v.result === "timeout");
    const fromCourt = g.plan.venue === "court" && v.rush;
    const arrival = fromCourt ? 260 : entry;
    let x = entry + (age * (entry + 32)) / 5;
    let lane = layout.walkway;
    let waiting = false;
    if (inLine) {
      let slot = 0;
      const moment = exit?.tick ?? t;
      for (const e of joined) {
        if (e.tick > moment || e.id === v.id) break;
        const gone = departed.get(e.id);
        if (!gone || gone.tick > moment) slot++;
        else if (motion) slot += Math.max(0, 1 - (moment - gone.tick) / 1.1);
      }
      const approach = motion
        ? Math.min(1, age / (g.plan.helper ? 1.8 : 3.5))
        : 1;
      x = arrival + (pickup - spacing * slot - arrival) * approach;
      lane += (layout.line - lane) * approach;
      const leave = motion ? Math.max(0, elapsed - 0.4) : 0;
      if (exit) {
        // Step into the clear lane before walking past the stand.
        lane += (layout.walkway - lane) * Math.min(1, leave);
        x += Math.max(0, leave - 0.5) * 56;
      }
      waiting = !exit && approach === 1 && slot % 1 === 0;
    } else if (age >= 0) {
      x = arrival + (motion ? elapsed * 56 : 0);
    } else if (fromCourt) {
      // Walk through the open gate to the pavement before turning toward the cart.
      const progress = (age + 5) / 5;
      const [startX, startY] = courtPoint(209, -7);
      const startLane = startY - startX * slope;
      x = startX + (arrival - startX) * progress;
      lane = startLane + (layout.walkway - startLane) * progress;
    }
    if (x > 832) continue;
    const msg =
      !exit && v.regular !== undefined && waiting
        ? "Seperti biasa!"
        : exit && elapsed < 3 && v.result !== "pass"
          ? (v.reaction ?? reasons[exit.reason])
          : undefined;
    actors.push({
      x: Math.round(x),
      y: laneY(x, lane),
      left: fromCourt && age < 0,
      frame: motion ? Math.floor((age + 5) * 4) % 4 : 1,
      ...look,
      regular: v.regular !== undefined,
      away: false,
      waiting,
      atCounter: inLine && age >= 0.5 && elapsed < 1.35,
      drink: v.result === "sold",
      msg,
    });
  }
  return actors.sort((a, b) => a.y - b.y);
}

function reactions(
  c: Brush,
  actors: Pedestrian[],
  layout: Layout,
  level: Level,
  wet: boolean,
) {
  const right = layout.counter + stalls[level].pickup + 50;
  const left = layout.counter - [42, 75, 107][level - 1];
  const placed: { x: number; y: number; width: number }[] = [];
  const counterY = laneY(layout.counter, layout.line);
  c.font = "26px VT323, monospace";
  for (const actor of actors) {
    if (!actor.msg || placed.length >= 3) continue;
    const message = translate(actor.msg);
    const width = Math.ceil(c.measureText(message).width) + 20;
    let x = actor.x - Math.floor(width / 2);
    let y = actor.y - (actor.regular ? (wet ? 155 : 133) : 110);
    // Keep the serving window visible as the customer steps away.
    if (y < counterY + 24 + (level - 1) * 18 && x + width > left) {
      if (actor.x < layout.counter + 35) {
        x = left - width;
        y = Math.min(y, counterY - 131);
      } else {
        x = Math.max(x, right);
        // At the right edge keep wider bubbles above the cashier's cap.
        if (796 - width < right) y = Math.min(y, counterY - 98);
      }
    }
    x = Math.max(4, Math.min(796 - width, x));
    while (
      placed.some(
        (other) =>
          Math.abs(other.y - y) < 44 &&
          x < other.x + other.width + 4 &&
          other.x < x + width + 4,
      )
    )
      y -= 44;
    if (y < 4) continue;
    placed.push({ x, y, width });
    const tip = Math.max(x + 10, Math.min(x + width - 10, actor.x));
    box(c, x, y, width, 38, "#fff7d9");
    c.fillStyle = ink;
    c.beginPath();
    c.moveTo(tip - 6, y + 38);
    c.lineTo(tip + Math.max(-17, Math.min(17, actor.x - tip)), y + 50);
    c.lineTo(tip + 6, y + 38);
    c.fill();
    c.fillText(message, x + 10, y + 28);
  }
}

// Offsets keep the rear corners clear of the planters, gates and steps.
// Each pair is [counter x, queue lane] from the smallest to largest stall.
// Keep an 18px strip for the verge and clearance at the back of every stall.
// The queue is 14px down and 35px left of the stall's ground anchor.
function courtQueue(depth: number) {
  return Math.round(fenceLane + 18 + depth + 14 + 35 * slope);
}

const placements = {
  court: {
    walkway: 248,
    stands: [
      [566, courtQueue(carts[1].depth)],
      [562, courtQueue(carts[2].depth)],
      [551, courtQueue(kiosk.depth)],
    ],
  },
  kampung: {
    walkway: 188,
    stands: [
      [352, 150],
      [352, 150],
      [352, 150],
    ],
  },
  park: {
    walkway: 130,
    stands: [
      [255, 81],
      [283, 90],
      [308, 112],
    ],
  },
  office: {
    walkway: 210,
    stands: [
      [610, 166],
      [573, 174],
      [589, 198],
    ],
  },
  market: {
    walkway: 190,
    stands: [
      [585, 132],
      [559, 132],
      [533, 157],
    ],
  },
} as const satisfies Record<
  Venue,
  { walkway: number; stands: readonly [number, number][] }
>;

function venueLayout(venue: Venue, level: Level): Layout {
  const { walkway, stands } = placements[venue];
  const [counter, line] = stands[level - 1];
  return { counter, line, walkway };
}

export type View = {
  game: Game;
  preview?: Venue;
  paused: boolean;
  motion: boolean;
  fraction: number;
};
export function street(view: View, panel: DebugPanel) {
  const debug = panel.settings;
  let texture: Phaser.Textures.CanvasTexture;
  let last = "";
  let lastCart = "";
  let background: Phaser.Textures.CanvasTexture;
  let currentVenue: Venue | undefined;
  const district = neighborhood();
  const drawPerson = pedestrianPainter();
  let rainTime = 0;
  function paintMap(scene: Phaser.Scene, venue: Venue) {
    if (venue === "kampung")
      background.context.drawImage(district.ground, 0, 0);
    else
      drawMap(
        background.context,
        scene.textures.get(venue).getSourceImage() as HTMLImageElement,
        venue,
      );
    currentVenue = venue;
  }
  new Phaser.Game({
    type: Phaser.CANVAS,
    width: 800,
    height: 640,
    parent: "street",
    pixelArt: true,
    roundPixels: true,
    banner: false,
    backgroundColor: "#f3b376",
    scene: {
      preload() {
        for (const [name, url] of Object.entries(plates))
          this.load.image(name, url);
        this.load.image("gear", gear);
        this.load.image("cashier", cashier);
        this.load.image("cart", cartSprite);
      },
      create() {
        background = this.textures.createCanvas("map", 800, 640)!;
        // Use the completed scenes in Sewa, including each projected landmark.
        const thumbnail = document.createElement("canvas");
        thumbnail.width = 160;
        thumbnail.height = 128;
        for (const venue of ["kampung", "park", "office", "court"] as const) {
          paintMap(this, venue);
          if (venue === "kampung") {
            background.context.drawImage(district.houses, 0, 0);
            background.context.drawImage(district.front, 0, 0);
          }
          thumbnail
            .getContext("2d")!
            .drawImage(background.canvas, 0, 0, 160, 128);
          previews[venue] = thumbnail.toDataURL();
          const preview = document.querySelector<HTMLImageElement>(
            "#rent-" + venue + " img",
          );
          if (preview) preview.src = previews[venue];
        }
        this.add.image(0, 0, "map").setOrigin(0);
        texture = this.textures.createCanvas("actors", 800, 640)!;
        this.add.image(0, 0, "actors").setOrigin(0);
      },
      update(this: Phaser.Scene, now: number, delta: number) {
        const g = view.game,
          t = g.tick - 1 + (view.motion ? view.fraction : 0);
        const ambient =
          debug.walkers && view.motion && g.phase === "plan"
            ? Math.floor(now / 40)
            : 0;
        const venue = view.preview ?? g.plan.venue;
        const wet = currentWeather(g).ice < 0 || debug.rain;
        const trading = g.phase === "open" || g.phase === "drain";
        // The preview has no sales ticks. Weather advances independently
        // of the visitor layer and freezes with a paused shift.
        if (
          wet &&
          view.motion &&
          (g.phase === "plan" || (trading && !view.paused))
        )
          rainTime += Math.min(delta, 80);
        const rainFrame = Math.floor(rainTime / 40) / 25;
        const key = [
          venue,
          debug.revision,
          g.plan.helper,
          ...g.owned,
          ...g.plan.buy,
          ambient,
          rainFrame,
          g.phase,
          g.day,
          t,
          g.last,
          view.motion,
        ].join("/");
        if (last === key) return;
        last = key;
        if (currentVenue !== venue) {
          panel.showVenueGuides(venue);
          paintMap(this, venue);
        }
        const c = texture.context;
        c.clearRect(0, 0, 800, 640);
        if (wet) wetGround(c, venue, rainFrame);
        c.save();
        const level = stallLevel(g);
        const stall = stalls[level];
        const layout = venueLayout(venue, level);
        const cartKey = [g.plan.helper, ...g.owned, ...g.plan.buy].join("/");
        if (lastCart !== cartKey) {
          drawCart(
            g,
            this.textures.get("cart").getSourceImage() as HTMLImageElement,
            this.textures.get("gear").getSourceImage() as HTMLImageElement,
            this.textures.get("cashier").getSourceImage() as HTMLImageElement,
          );
          lastCart = cartKey;
        }
        const anchorX = layout.counter + 35;
        const anchorY = laneY(layout.counter, layout.line) - 14;
        const pickup =
          layout.counter + (g.plan.helper ? stall.pickup : 0) - 400;
        let actors: Pedestrian[] = [];
        let neighbors: Neighbor[] = [];
        const event = venue === "kampung" ? outlook(g, venue).scene : undefined;
        const closed = event === "roadwork";
        if (venue === "kampung") {
          if (debug.walkers) {
            if (g.phase === "plan")
              neighbors = residents(ambient, false, closed);
            if (trading) {
              neighbors = neighborhoodBuyers(
                g,
                t,
                pickup,
                view.motion,
                reasons,
                closed,
              );
              neighbors.push(
                ...residents(view.motion ? Math.max(0, t) * 12.5 : 0, true),
              );
            }
            neighbors.sort((a, b) => a.y - b.y);
            for (const a of neighbors)
              if (a.layer === "alley") drawPerson(c, a, wet);
          }
          c.drawImage(district.houses, 0, 0);
          if (event) neighborhoodEvent(c, event);
        }
        if (debug.stall)
          c.drawImage(
            cartCanvas,
            anchorX - stall.width / 2,
            anchorY - stall.top,
            cartCanvas.width / 2,
            cartCanvas.height / 2,
          );
        if (venue === "kampung") {
          for (const a of neighbors)
            if (a.layer === "street") drawPerson(c, a, wet);
          c.drawImage(district.front, 0, 0);
          for (const a of neighbors)
            if (a.layer === "front") drawPerson(c, a, wet);
          actors = neighbors;
        } else if (debug.walkers) {
          c.save();
          if (venue === "office") clipOfficeWalk(c);
          if (g.phase === "plan") {
            for (let i = 0; i < 4; i++) {
              const phase = (ambient + i * 115) % 460;
              const x = Math.round(-30 + (860 * phase) / 460);
              const role =
                venue === "office"
                  ? "office"
                  : venue === "court" && i % 2
                    ? "team"
                    : "locals";
              actors.push({
                x,
                y: laneY(x, layout.walkway - (i % 2) * 14),
                role,
                variant: i + g.day,
                left: false,
                away: false,
                waiting: false,
                drink: false,
                frame: view.motion ? Math.floor((ambient + i) / 3) % 4 : 1,
              });
            }
          } else if (trading) actors = customers(g, t, layout, view.motion);
          for (const actor of actors) drawPerson(c, actor, wet);
          c.restore();
        }
        if (wet) rain(c, rainFrame);
        reactions(c, actors, layout, level, wet);
        if (debug.grid)
          drawGuide(
            c,
            anchorX,
            anchorY,
            level,
            debug.opacity / 100,
            debug.bounds,
          );
        if (venue === "kampung" && debug.routes)
          drawRouteGuide(c, pickup, debug.opacity / 100, closed);
        if (venue === "park" && debug.fountain)
          drawFountainGuide(c, debug.opacity / 100);
        c.restore();
      },
    },
  });
}
