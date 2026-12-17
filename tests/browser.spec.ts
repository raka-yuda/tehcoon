import { expect, test, type Page } from "@playwright/test";
async function snapshot(page: Page) {
  return page.evaluate(() =>
    JSON.parse(JSON.parse(localStorage.getItem("es-teh-tycoon")!).data),
  );
}
test("campaign and recovery", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: "test-results", size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();
  await page.goto("http://localhost:5173");
  await page.waitForSelector("canvas");
  await page.waitForTimeout(900);
  await page.screenshot({ path: "evidence/plan.png" });
  await page.click("#shop");
  await page.click("#supply-cups");
  await page.click("#less-cups");
  await expect(page.locator("#open")).toBeDisabled();
  await page.click("#more-cups");
  await page.click("#recipe");
  await page.click("#open");
  await page.click("#brew");
  await page.reload();
  await page.click("#resume");
  await page.click("#speed4");
  await page.waitForFunction(() =>
    document.querySelector("header")?.textContent?.includes("16.20"),
  );
  await page.screenshot({ path: "evidence/rush.png" });
  await page.waitForTimeout(2000);
  await page.click("#finish");
  const closed = await snapshot(page);
  await page.reload();
  await page.click("#resume");
  expect(await snapshot(page)).toEqual(closed);
  await page.waitForTimeout(500);
  await page.screenshot({ path: "evidence/close.png" });
  await page.setViewportSize({ width: 1024, height: 768 });
  for (const day of [1, 2]) {
    await page.click("#next");
    await page.click("#open");
    expect(
      await page
        .locator("footer")
        .evaluate((e) => e.scrollWidth <= e.clientWidth),
    ).toBeTruthy();
    await page.click("#finish");
    expect((await snapshot(page)).reports).toHaveLength(day + 1);
  }
  await context.close();
  await page.video()!.saveAs("evidence/gameplay.webm");
});
test("clock speeds", async ({ page }) => {
  await page.addInitScript(() => {
    const frames: FrameRequestCallback[] = [];
    window.requestAnimationFrame = (fn) => frames.push(fn);
    let now = 0;
    Object.assign(window, {
      advance() {
        if (!now) now = performance.now();
        now += 500;
        for (const fn of frames.splice(0)) fn(now);
      },
    });
  });
  await page.goto("/");
  let first;
  for (const speed of [4, 2, 1]) {
    await page.evaluate((speed) => {
      const click = (id: string) => document.getElementById(id)!.click();
      click("open");
      click("speed" + speed);
      for (let n = 0; n < 300 / speed && !document.getElementById("next"); n++)
        (window as any).advance();
    }, speed);
    const g = await snapshot(page);
    expect(g.phase).toBe("report");
    if (first) expect(g).toEqual(first);
    first = g;
    await page.evaluate(() => {
      document.getElementById("menu")!.click();
      document.getElementById("newBusiness")!.click();
      document.getElementById("reset")!.click();
    });
  }
});
test("planning tabs and isometric venue stay aligned", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  for (const [width, height] of [
    [1280, 720],
    [1024, 768],
  ]) {
    await page.setViewportSize({ width, height });
    for (const id of ["recipe", "shop", "info", "yesterday", "rent", "price"]) {
      await page.click("#" + id);
      const panel = await page.locator(".pane").boundingBox();
      const street = await page.locator(".window").boundingBox();
      expect(street!.width / street!.height).toBeCloseTo(1.25, 2);
      expect(panel!.x + panel!.width).toBeLessThan(street!.x);
      await expect(page.locator("#open")).toBeInViewport({ ratio: 1 });
    }
  }
  await page.click("#more-price");
  await expect(page.locator(".venue h2")).toContainText("Rp5.500");
  await page.click("#open");
  expect((await snapshot(page)).plan.price).toBe(5500);
});

test("preview, hire, upgrade, travel and reload a rented shift", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#rent");
  await page.click("#rent-market");
  await expect(page.locator(".venue h2")).toContainText("Pasar Malam");
  await expect(page.locator("#open")).toBeDisabled();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "evidence/rent.png" });
  await page.click("#staff");
  await page.click("#hire");
  await page.click("#upgrade");
  const cart = page.locator(".cart-picture canvas");
  await expect(cart).toBeInViewport({ ratio: 1 });
  // The cashier's apron is outside the cart, below the right handle.
  const hasCashier = () =>
    cart.evaluate((el: HTMLCanvasElement) => {
      const [red, green, blue, alpha] = el
        .getContext("2d")!
        .getImageData(316, 338, 1, 1).data;
      return alpha > 0 && green > red && green > blue;
    });
  await expect.poll(hasCashier).toBe(true);
  await page.click("#staff");
  await page.click("#hire");
  await page.click("#upgrade");
  await expect.poll(hasCashier).toBe(false);
  await page.click("#staff");
  await page.click("#hire");
  await page.click("#upgrade");
  await expect.poll(hasCashier).toBe(true);
  const preview = () =>
    cart.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const beforeCooler = await preview();
  await page.click("#buy-cooler");
  await expect.poll(async () => (await preview()) !== beforeCooler).toBe(true);
  await page.screenshot({ path: "evidence/upgrade.png" });
  await page.click("#open");
  expect((await snapshot(page)).cash).toBe(1000);
  await page.click("#finish");
  await page.click("#next");
  await page.click("#upgrade");
  await expect(page.locator("#buy-cooler")).toBeDisabled();
  for (let day = 1; day < 3; day++) {
    await page.click("#open");
    await page.click("#finish");
    await page.click("#next");
  }
  await page.click("#rent");
  await page.click("#rent-park");
  const listed = await page.locator("#rent-park span:last-child").innerText();
  await expect(page.locator("#open")).toBeEnabled();
  await page.click("#staff");
  await page.click("#hire");
  await page.click("#open");
  const opened = await snapshot(page);
  expect(opened.visitors.length).toBeGreaterThan(0);
  const paid = -opened.events.find(
    (e: { reason: string }) => e.reason === "Sewa",
  ).amount;
  expect(listed).toContain("Rp" + paid.toLocaleString("id-ID"));
  expect(opened.plan.venue).toBe("park");
  await page.reload();
  await page.click("#resume");
  expect((await snapshot(page)).cash).toBe(opened.cash);
  await page.click("#finish");
  expect((await snapshot(page)).reports[3]).toMatchObject({
    venue: "park",
    rent: paid,
    wages: 25000,
  });
});

// Alat and the street share this canvas. Compare the actual sprite pixels
// across Sewa previews, including locked locations, after Phaser updates.
async function checkStallAcrossVenues(page: Page) {
  const original = await page
    .locator(".cart-picture canvas")
    .evaluateHandle((canvas: HTMLCanvasElement) => ({
      canvas,
      pixels: canvas.toDataURL(),
    }));
  await page.click("#rent");
  for (const name of ["office", "park", "market", "kampung", "court"]) {
    await page.click("#rent-" + name);
    const unchanged = await original.evaluate(async ({ canvas, pixels }) => {
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
      return canvas.toDataURL() === pixels;
    });
    expect(unchanged, "Stall changed at " + name).toBe(true);
  }
  await original.dispose();
  await page.click("#upgrade");
}

test("preview, cancel, and save both stall expansions", async ({ page }) => {
  await page.goto("/");
  await page.click("#upgrade");
  const title = page.locator(".cart-review h1");
  const preview = page.locator(".cart-picture canvas");
  await expect(title).toContainText("Lv. 1/3");
  await expect(preview).toHaveAttribute("width", "400");
  await checkStallAcrossVenues(page);
  await page.click("#buy-large");
  await expect(title).toContainText("Gerobak Besar");
  await expect(preview).toHaveAttribute("width", "572");
  await checkStallAcrossVenues(page);
  await page.click("#recipe");
  await page.click("#more-pots");
  await page.click("#more-pots");
  await expect(page.locator("#more-pots")).toBeDisabled();
  await page.click("#upgrade");
  await page.click("#buy-large");
  await expect(title).toContainText("Lv. 1/3");
  await expect(page.locator("#open")).toBeEnabled();
  await page.click("#buy-large");
  await expect(preview).toHaveAttribute("width", "572");
  await page.screenshot({ path: "evidence/large-cart.png" });
  await page.click("#open");
  expect((await snapshot(page)).owned).toEqual(["large"]);
  for (let day = 0; day < 6; day++) {
    await page.click("#finish");
    await page.click("#next");
    if (day < 5) await page.click("#open");
  }
  await page.click("#upgrade");
  await page.click("#buy-kiosk");
  await expect(preview).toHaveAttribute("width", "704");
  await checkStallAcrossVenues(page);
  await expect(page.locator(".cart-review")).toContainText("Muat 40 gelas");
  await page.reload();
  await page.click("#resume");
  await page.click("#upgrade");
  await expect(title).toContainText("Kios Es Teh");
  await page.click("#open");
  const opened = await snapshot(page);
  expect(opened.owned).toEqual(["large", "kiosk"]);
  await page.reload();
  await page.click("#resume");
  expect((await snapshot(page)).cash).toBe(opened.cash);
  await page.click("#finish");
  await page.click("#next");
  await page.click("#upgrade");
  await expect(page.locator("#buy-kiosk")).toHaveCount(0);
  await expect(preview).toHaveAttribute("width", "704");
  await page.screenshot({ path: "evidence/kiosk.png" });
});

// Check the final street pixels independently of the projection helper.
// Sample the middle of each alternating stripe, away from the goal net.
test("the painted crossbar and midfield line both rise one pixel every two across", async ({
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page.locator("#street canvas").evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, 800, 640);
        const color = (x: number, y: number) => {
          const i = (y * 800 + x) * 4;
          const [r, g, b] = data.subarray(i, i + 3);
          if (r > 200 && g > 200 && b > 175) return "W";
          if (r > 180 && g < 110 && b < 90) return "R";
          return ".";
        };
        let bar = "",
          midfield = "";
        for (let i = 0; i < 9; i++) {
          bar += color(355 + 8 * i, 72 - 4 * i);
          midfield += color(720 + 8 * i, 312 - 4 * i);
        }
        return { bar, midfield };
      }),
    )
    .toEqual({ bar: "RWRWRWRWR", midfield: "WWWWWWWWW" });
});

test("the court rail continues past the cart without a recess", async ({
  page,
}) => {
  await page.goto("/");
  await expect
    .poll(() =>
      page.locator("#street canvas").evaluate((canvas: HTMLCanvasElement) => {
        const { data } = canvas.getContext("2d")!.getImageData(0, 0, 800, 640);
        // The canopy occludes the middle of the rail. Sample both visible ends,
        // including the area where the old return projected into the turf.
        return [466, 510, 530, 682, 692, 720, 780].every((x) => {
          const y = x / 2 + 34;
          const top = (y * 800 + x) * 4;
          const highlight = data[top + 1];
          const rail = top + 800 * 4 * 2;
          return (
            highlight > 95 &&
            data[top + 2] > 80 &&
            data[rail] < 50 &&
            data[rail + 1] < 70
          );
        });
      }),
    )
    .toBe(true);
});

test("inspect the office road and toggle the live grid without changing the campaign", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("teh-motion", "false"));
  await page.goto("/");
  await page.click("#rent");
  await page.click("#rent-office");
  const saved = await snapshot(page);
  const canvas = page.locator("#street canvas");
  // Curb stripe and lane divider have a common slope across the bus.
  await expect
    .poll(() =>
      canvas.evaluate((el: HTMLCanvasElement) => {
        const c = el.getContext("2d")!;
        const red = (x: number, lane: number) =>
          c.getImageData(x, x / 2 + lane, 1, 1).data[0];
        return (
          [10, 38, 378, 514, 670].every(
            (x) => red(x, 288) > 145 && red(x, 294) < 110,
          ) &&
          [20, 128, 290, 452].every((x) => red(x, 350) > 160) &&
          red(20, 304) < 110 &&
          red(120, 397) < 110
        );
      }),
    )
    .toBe(true);
  // Follow the 2:1 road across the whole canvas. The original artwork
  // contains a second broken row, partially obscured by the tree canopy.
  const paint = await canvas.evaluate((el: HTMLCanvasElement) => {
    const { width, height } = el;
    const { data } = el.getContext("2d")!.getImageData(0, 0, width, height);
    const runs: number[][] = [];
    for (let lane = 340; lane < 415; lane++) {
      if (Math.abs(lane - 350) <= 2 && lane !== 350) continue;
      let length = 0;
      for (let x = 0; x < width; x++) {
        const y = lane + Math.floor(x / 2);
        const i = (y * width + x) * 4;
        if (
          y < height &&
          data[i] > 140 &&
          data[i + 1] > 130 &&
          data[i + 2] > 130
        ) {
          length++;
        } else {
          // Ignore individual sunlit leaves.
          if (length >= 4) runs.push([lane, x - length, length]);
          length = 0;
        }
      }
    }
    return runs;
  });
  expect(paint).toEqual(
    Array.from({ length: 11 }, (_, i) => [350, 8 + 54 * i, 24]),
  );
  const pixels = () =>
    canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  const clean = await pixels();
  await page.click("#debug summary");
  await page.locator("#debug-grid").check();
  await expect.poll(pixels).not.toBe(clean);
  await page.locator("#debug-opacity").press("ArrowRight");
  await expect(page.locator("#debug-percent")).toHaveText("70%");
  await page.locator("#debug-bounds").uncheck();
  await page.locator("#debug-grid").uncheck();
  await expect.poll(pixels).toBe(clean);
  await page.locator("#debug-stall").uncheck();
  await page.locator("#debug-walkers").uncheck();
  await expect.poll(pixels).not.toBe(clean);
  await page.locator("#street").hover();
  await expect(page.locator("#debug-xy")).toHaveText(/X \d+\s+Y \d+/);
  await page.click("#debug-reset");
  await expect.poll(pixels).toBe(clean);
  await page.keyboard.press("Escape");
  await expect(page.locator("#debug-grid")).toBeHidden();
  expect(await snapshot(page)).toEqual(saved);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.click("#menu");
  await page.click("#showDebug");
  await expect(page.locator("#debug-grid")).toBeVisible();
  const panel = await page.locator("#debug").boundingBox();
  const street = await canvas.boundingBox();
  expect(panel!.x + panel!.width).toBeLessThan(street!.x);
  await page.keyboard.press("d");
  await expect(page.locator("#debug-grid")).toBeHidden();
  await page.goto("/?debug=1&grid=1");
  await expect(page.locator("#debug-grid")).toBeChecked();
  await expect(page.locator("#debug-grid")).toBeVisible();
});

test("park rims share a vertical axis with a separate diamond guide", async ({
  page,
}) => {
  await page.goto("/?debug=1");
  const guide = page.locator("#debug-fountain");
  await expect(guide).toBeHidden();
  await page.click("#rent");
  await page.click("#rent-park");
  await expect(guide).toBeVisible();
  const street = page.locator("#street canvas");
  // Sample a lit edge near the side and one close to the front of every
  // bowl, away from falling water. Do this before enabling the guides.
  await expect
    .poll(() =>
      street.evaluate((el: HTMLCanvasElement) => {
        const c = el.getContext("2d")!;
        return [
          [236, 447],
          [128, 408],
          [78, 355],
          [36, 308],
        ].every(([radius, center]) =>
          [0.34, 1.35].every((angle) => {
            const x = 150 + (radius - 2) * Math.cos(angle),
              y = center + ((radius - 2) * Math.sin(angle)) / 2;
            const [r, g, b] = c.getImageData(
              Math.floor(x),
              Math.floor(y),
              1,
              1,
            ).data;
            return r > 230 && g > 210 && b < 210;
          }),
        );
      }),
    )
    .toBe(true);
  await guide.check();
  await expect(page.locator("#debug-grid")).not.toBeChecked();
  await expect(page.locator("#debug-opacity")).toBeEnabled();
  const centers = () =>
    street.evaluate((el: HTMLCanvasElement) => {
      const c = el.getContext("2d")!;
      return [447, 408, 355, 308].every((y) =>
        c
          .getImageData(150, y, 1, 1)
          .data.slice(0, 3)
          .every((v) => v > 240),
      );
    });
  await expect.poll(centers).toBe(true);
  await page.click("#rent-office");
  await expect(guide).toBeHidden();
  await expect.poll(centers).toBe(false);
  await page.click("#rent-park");
  await expect.poll(centers).toBe(true);
  await page.click("#debug-reset");
  await expect(guide).not.toBeChecked();
  await expect.poll(centers).toBe(false);
});

test("office portico and both park flights follow the street grid", async ({
  page,
}) => {
  await page.goto("/?debug=1");
  await page.click("#rent");
  await page.uncheck("#debug-walkers");
  await page.uncheck("#debug-stall");
  const scene = page.locator("#street canvas");
  await page.click("#rent-office");
  await expect
    .poll(() =>
      scene.evaluate((el: HTMLCanvasElement) => {
        const c = el.getContext("2d")!;
        const rgb = (x: number, y: number) => c.getImageData(x, y, 1, 1).data;
        // Trace a line through the glass and a parallel one along the fascia.
        for (let i = 0; i < 6; i++) {
          const [r, , b] = rgb(371 + 29 * i, 118.5 + 14.5 * i);
          if (b - r < 80 || rgb(353 + 29 * i, 127.5 + 14.5 * i)[0] < 220)
            return false;
        }
        // Trace each steel stay from the lintel fixing to its roof shoe.
        for (const offset of [0, 116]) {
          for (let k = 0; k <= 32; k += 8) {
            const [r, g, b] = rgb(402 + offset - k, 100 + offset / 2 + k);
            if (g < 95 || g > 160 || b < r || b - r > 55) return false;
          }
        }
        // Both sides of the active doorway should be clear glass all
        // the way down to the kick plates, with no leaves or columns.
        for (const u of [82, 90, 126, 134]) {
          for (let h = 10; h < 80; h += 4) {
            const [r, g, b] = rgb(354 + u, 230 + u / 2 - h);
            if (b < r + 25 || b < g + 12) return false;
          }
        }
        // Compare each handle at the same height above the sill and each
        // front face at the same offset from its planter's foot.
        return (
          [102, 114].every(
            (u) => rgb(354 + u - 1, 230 + u / 2 - 32)[0] > 230,
          ) &&
          [0, 174].every((u) => {
            const [r, g, b] = rgb(344 + u, 245 + u / 2);
            return r > 70 && r < 100 && r < g && g < b;
          })
        );
      }),
    )
    .toBe(true);
  await page.click("#rent-park");
  await expect
    .poll(() =>
      scene.evaluate((el: HTMLCanvasElement) => {
        const c = el.getContext("2d")!;
        const rgb = (x: number, y: number) => c.getImageData(x, y, 1, 1).data;
        // At each step the run adds three screen pixels to the five-pixel drop.
        for (const [x, y, dx] of [
          [613, 158, 6],
          [748, 310, -6],
        ]) {
          for (let i = 0; i < 6; i++) {
            const top = rgb(x + i * dx, y + 8 * i);
            const face = rgb(x + i * dx, y + 8 * i + 4);
            if (top[1] < 196 || top[1] - face[1] < 35) return false;
          }
        }
        // Follow a band of paving through the turn at street level and
        // from the second landing to the seat. A correctly spaced flight
        // used to pass this test even when plants blocked its last step.
        const paved = (u: number, v: number, z = 0) => {
          const [r, g, b] = rgb(486 + u + v, 249 + (u - v) / 2 - z);
          return r > 120 && r > g && g > b;
        };
        for (const offset of [-8, 0, 8]) {
          for (let v = -16; v <= 140; v += 4)
            if (!paved(56 + offset, v)) return false;
          for (let u = 40; u <= 60; u += 4)
            if (!paved(u, 128 + offset)) return false;
          for (let v = -16; v <= 4; v += 4)
            if (!paved(226 + offset, v)) return false;
          for (let v = 46; v <= 70; v += 4)
            if (!paved(226 + offset, v, 30)) return false;
          for (let u = 170; u <= 226; u += 4)
            if (!paved(u, 60 + offset, 30)) return false;
        }
        // Palm, shrub and tree cross the outer path. Paving is still visible
        // immediately inside the tree crown.
        return (
          [
            [28, 590],
            [142, 603],
            [430, 505],
          ].every(([x, y]) => {
            const [r, g, b] = rgb(x, y);
            return g > 2 * b && g > r * 0.9;
          }) && rgb(407, 500)[0] > 195
        );
      }),
    )
    .toBe(true);
});

test("office floors keep the same columns, window count and sill slope", async ({
  page,
}) => {
  await page.goto("/?debug=1");
  await page.click("#rent");
  await page.uncheck("#debug-stall");
  await page.uncheck("#debug-walkers");
  await page.click("#rent-office");
  const street = page.locator("#street canvas");
  // Scan the actual rendered material along parallel grid lines. Each
  // aluminum divider has a bright strip between two dark edges.
  const survey = () =>
    street.evaluate((el: HTMLCanvasElement) => {
      const { width, height } = el;
      const rgba = el.getContext("2d")!.getImageData(0, 0, width, height).data;
      const at = (x: number, z: number) =>
        4 * (Math.floor(x / 2 + 53 - z) * width + x);
      const red = (x: number, z: number) => rgba[at(x, z)];
      const measurements = [];
      for (const [start, z] of [
        [114, 72],
        [234, 72],
        [594, 72],
        [354, 188],
        [354, 212],
        [474, 212],
        [594, 212],
        [594, 284],
        [594, 318],
        [714, 212],
        [714, 308],
      ]) {
        const frames = [];
        for (let i = 0; i < 96 && start + i + 1 < width; i++) {
          const x = start + i;
          if (red(x, z) > 90 && red(x - 1, z) < 55 && red(x + 1, z) < 35)
            frames.push(i);
        }
        measurements.push(frames);
      }
      const breaks = [];
      // The top of the sill must change from stone to glass at the
      // same elevation, including on opposite sides of the entrance.
      // Keep the sample inside the one-pixel outline at each pier.
      for (const start of [234, 354, 474, 594, 714]) {
        for (let x = start + 2; x < Math.min(width, start + 95); x++) {
          if (red(x, 170) < 170 || red(x, 174) > 140) breaks.push(x);
        }
      }
      return { measurements, breaks };
    });
  await expect.poll(survey).toEqual({
    measurements: Array.from({ length: 11 }, () => [1, 25, 49, 73]),
    breaks: [],
  });
});

test("Kampung Melati routes and buyers survive a rented shift reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#rent");
  await page.click("#rent-kampung");
  await expect(page.locator(".venue h2")).toContainText("Kampung Melati");
  await expect(page.locator("#open")).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("d");
  await expect(page.locator("#debug-routes")).toBeVisible();
  await page.locator("#debug-walkers").uncheck();
  const frame = () =>
    page.locator("#street canvas").evaluate(async (c: HTMLCanvasElement) => {
      await new Promise<void>((done) =>
        requestAnimationFrame(() => requestAnimationFrame(() => done())),
      );
      return c.toDataURL();
    });
  const clean = await frame();
  await page.locator("#debug-routes").check();
  await expect(page.locator("#debug-opacity")).toBeEnabled();
  expect((await frame()) !== clean).toBe(true);
  await page.click("#debug-reset");
  await expect(page.locator("#debug-routes")).not.toBeChecked();
  await page.keyboard.press("d");
  await page.click("#rent-court");
  await page.keyboard.press("d");
  await expect(page.locator("#debug-routes")).toBeHidden();
  await page.keyboard.press("d");
  await page.click("#rent-kampung");
  await page.click("#open");
  await page.click("#speed4");
  await expect(page.locator("header time")).toHaveText(/14\.2\d/);
  await page.click("#pause");
  const state = await snapshot(page);
  expect(state.visitors.length).toBeGreaterThan(0);
  expect(state.events.some((e: { type: string }) => e.type === "sold")).toBe(
    true,
  );
  const paused = await frame();
  await page.waitForTimeout(150);
  expect((await frame()) === paused).toBe(true);
  await page.reload();
  await page.click("#resume");
  expect((await snapshot(page)).plan.venue).toBe("kampung");
  await page.click("#finish");
  expect((await snapshot(page)).reports[0]).toMatchObject({
    venue: "kampung",
    rent: 8000,
  });
});

test("rain animates on rental previews independently of pedestrians, and freezes with pause or reduced motion", async ({
  page,
}) => {
  await page.goto("/");
  for (let i = 0; i < 2; i++) {
    await page.click("#open");
    await page.click("#finish");
    await page.click("#next");
  }
  await page.click("#rent");
  await page.click("#rent-kampung");
  await expect(page.locator(".weather")).toContainText("Hujan");
  const canvas = page.locator("#street canvas");
  const pixels = () =>
    canvas.evaluate(async (c: HTMLCanvasElement) => {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
      return c.toDataURL();
    });
  await page.keyboard.press("d");
  await page.uncheck("#debug-walkers");
  await page.keyboard.press("d");
  const animation = () =>
    page
      .locator("#rent-kampung .rent-art")
      .evaluate((el) => getComputedStyle(el, "::after").animationName);
  expect(await animation()).toBe("showers");
  for (const venue of ["office", "kampung"]) {
    await page.click("#rent-" + venue);
    const before = await pixels();
    await expect.poll(async () => (await pixels()) !== before).toBe(true);
    await expect(page.locator("header time")).toHaveText("14.00");
  }
  await page.click("#menu");
  await page.click("#motion");
  await page.click("#resume");
  expect(await animation()).toBe("none");
  const still = await pixels();
  await page.waitForTimeout(180);
  expect((await pixels()) === still).toBe(true);
  await page.click("#menu");
  await page.click("#motion");
  await page.click("#resume");
  await page.click("#open");
  const live = await pixels();
  await expect.poll(async () => (await pixels()) !== live).toBe(true);
  await page.click("#pause");
  const paused = await pixels();
  await page.waitForTimeout(200);
  expect((await pixels()) === paused).toBe(true);
});

test("Kabar Kota reports local events independently of the stall and keeps financial details in Sewa", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#rent");
  await page.click("#rent-kampung");
  const before = await snapshot(page);
  await expect(page.locator(".locations")).not.toContainText(
    /orang|Mudah|Sulit|Ahli|Sedang/,
  );
  await expect(page.locator(".signals .blocks")).toHaveCount(4);
  await page.click("#paper");
  await expect(page.locator(".week button")).toHaveCount(7);
  await page.click("#edition-1");
  await expect(page.locator(".lead")).toContainText("Hajatan warga");
  const issue = await page.locator(".articles").innerText();
  await expect(page.locator(".story")).toHaveCount(3);
  await expect(page.locator(".gazette")).not.toContainText(
    /Rp|Sewa|Siapkan|Puncak|Panah|[0-9]{2}\.[0-9]{2}/,
  );
  await page.click("#close");
  await page.click("#rent-court");
  await page.click("#paper");
  await page.click("#edition-1");
  expect(await page.locator(".articles").innerText()).toBe(issue);
  await page.click("#close");
  await page.click("#rent-kampung");
  expect(await snapshot(page)).toEqual(before);
  await page.click("#open");
  await page.click("#finish");
  await page.click("#detail");
  await expect(page.locator(".breakdown")).toContainText("Pilih lapak lain");
  await expect(page.locator("#next")).toBeInViewport({ ratio: 1 });
  await page.click("#next");
  await page.click("#rent");
  await expect(page.locator("#rent-kampung")).toContainText("Rp15.000");
  await expect(page.locator(".weather")).toContainText("Hajatan warga");
  const cash = (await snapshot(page)).cash;
  await page.click("#open");
  await page.click("#pause");
  const opened = await snapshot(page);
  expect(opened.cash).toBe(
    cash +
      opened.events
        .filter((e: { type: string }) => e.type === "purchase")
        .reduce((s: number, e: { amount: number }) => s + e.amount, 0),
  );
  await page.reload();
  await page.click("#resume");
  expect((await snapshot(page)).visitors).toEqual(opened.visitors);
  await page.click("#finish");
  expect((await snapshot(page)).reports[1].rent).toBe(15000);
});

test("mixed bundles survive reload and carry discounted stock into tomorrow", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#shop");
  await page.click("#supply-ice");
  await page.click("#less-ice");
  await page.click("#less-ice");
  await page.click("#more-ice-medium");
  await expect(page.locator("#supply-ice")).toContainText("0 → 60");
  await page.click("#supply-cups");
  await page.click("#more-cups-large");
  await expect(page.locator(".orderSummary")).toContainText("Rp55.800");
  await expect(page.locator(".orderSummary")).toContainText("Rp7.200");
  await page.reload();
  await page.click("#shop");
  await expect(page.locator("#supply-cups")).toContainText("0 → 120");
  await page.click("#open");
  await page.click("#pause");
  expect((await snapshot(page)).unitCosts).toMatchObject({
    cups: 250,
    ice: 180,
  });
  await page.reload();
  await page.click("#resume");
  await page.click("#finish");
  const closed = await snapshot(page);
  expect(closed.stock.ice).toBe(0);
  expect(closed.reports[0].assets).toBe(closed.reports[0].equity);
  expect(closed.reports[0].stockValue).toBe(
    closed.stock.tea * 1000 +
      closed.stock.sugar * 250 +
      closed.stock.cups * 250,
  );
  await page.click("#next");
  await page.click("#shop");
  await page.click("#supply-cups");
  await expect(page.locator("#less-cups-large")).toBeDisabled();
  await page.click("#more-cups-medium");
  await page.click("#open");
  await page.click("#finish");
  const second = (await snapshot(page)).reports[1];
  expect(second.assets).toBe(second.equity);
});

test("language follows the player across reloads and historical reports", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#menu");
  await page.click("#language");
  await page.click("#resume");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.click("#shop");
  await expect(page.locator(".supplies")).toContainText("Bulk savings");
  await page.click("#paper");
  await page.click("#edition-1");
  await expect(page.locator(".gazette")).toContainText("Wedding festivities");
  await page.click("#close");
  await page.click("#open");
  await page.click("#finish");
  await page.click("#detail");
  await expect(page.locator(".breakdown")).toContainText("Chose a rival");
  const before = await snapshot(page);
  await page.click("#menu");
  await page.click("#language");
  await page.click("#resume");
  await expect(page.locator(".breakdown")).toContainText("Pilih lapak lain");
  expect(await snapshot(page)).toEqual(before);
});

test("charts show seven completed days and let players inspect both series", async ({
  page,
}) => {
  await page.goto("/");
  await page.click("#price");
  for (let i = 0; i < 10; i++) await page.click("#more-price");
  for (let i = 0; i < 8; i++) {
    if (i === 1) {
      await page.click("#price");
      for (let press = 0; press < 10; press++) await page.click("#less-price");
    }
    await page.click("#open");
    await page.click("#finish");
    if (i === 0) {
      await page.click("#book-trend");
      const chart = page.locator("#history-lines");
      const { width, height } = (await chart.boundingBox())!;
      const y = (value: number) =>
        (height * (6 + (318 * (5000 - value)) / 20000)) / 330;
      await chart.hover({ position: { x: width / 2, y: y(0) } });
      await expect(page.locator(".chartTooltip")).toContainText("Omzet Rp0");
      await chart.hover({ position: { x: width / 2, y: y(-10750) } });
      await expect(page.locator(".chartTooltip")).toContainText(
        "Laba Rp-10.750",
      );
      await page.locator("#plot-0").hover();
      await expect(page.locator(".chartTooltip")).toBeHidden();
    }
    if (i < 7) await page.click("#next");
  }
  await page.click("#book-trend");
  await expect(page.locator(".chartDays button")).toHaveCount(7);
  await expect(page.locator("#plot-0")).toHaveCount(0);
  await expect(page.locator("#plot-7")).toHaveAttribute("aria-pressed", "true");
  await page.click("#date-6");
  await page.click("#plot-0");
  await expect(page.locator(".chartLegend")).toContainText("Rp-10.750");
  await page.click("#metric-customers");
  expect(await page.locator("#plot-0").getAttribute("aria-label")).toBe(
    "Hari 1, Pejalan 30, Gelas 0",
  );
  await expect(page.locator("#plot-0")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("#next")).toBeInViewport({ ratio: 1 });
});
