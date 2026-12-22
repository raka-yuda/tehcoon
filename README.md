# Tehcoon

An Indonesian iced-tea management game with five venues, 14 days and optional endless play. Built with Vite, TypeScript, Phaser 3 and DOM controls. Requires Node 22.12+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Start with **Resep**, **Harga** and **Belanja**. The top bar previews the quantities after shopping. **Biaya** estimates cash recovery and operating break-even. **Buka Lapak** locks the plan. Watch the schedule and use **Seduh 10** before the whistle or leave auto-brewing on. **Selesai** simulates the remaining shift. Check **Rincian** on the receipt for missed sales. Use **Menu** for audio, reduced motion, save export or restart. Controls support Tab and Enter. The browser keeps one local campaign and one backup per origin. Reload a shift and select **Lanjutkan** to resume.

## AdSense on Vercel

1. In your Vercel project, open **Settings → Environment Variables** and add `ADSENSE_PUBLISHER_ID` to **Production**. Copy the full `ca-pub-` value from AdSense. The publisher ID is public and appears in the built HTML.
2. Deploy a new production build. Vite writes the `google-adsense-account` meta tag into the page head at build time. Deployments without the variable omit the tag.
3. In AdSense, open **Sites**, select your production domain, then choose **Meta tag** and click **Verify**. [Google AdSense site verification](https://support.google.com/adsense/answer/7584263?hl=en)

## Business progression

**Sewa** previews any venue. Pick an unlocked location before opening. Your choice carries over to the next morning and can be changed before paying. The price shown in Sewa is the rent you'll pay at opening.

| Location | Sales to unlock | Base rent | Usual pattern |
| --- | ---: | ---: | --- |
| Lapangan Sore | 0 | Always free | Players leave the court at the whistle |
| [Kampung Melati](evidence/kampung.png) | 0 | Rp8.000 | Groups return from practice around 15.30 |
| Taman Kota | 40 | Rp15.000 | Weekend outings bring larger crowds |
| Halte Kantor | 100 | Rp35.000 | Commuters spend more but wait only 8 minutes |
| Pasar Malam | 200 | Rp55.000 | Two evening waves and plenty of competition |

### Kabar Kota

Open [Kabar Kota](evidence/kabar-kota.png) beside the weather and choose any day of the current week. Each edition covers three local stories and the weather. The same headlines appear whichever venue you preview. Check Sewa for daily rent and peak times. During [roadworks](evidence/kampung-detour.png), residents avoid the closed crossing. The calendar continues after day 14.

In [Sewa](evidence/forecast.png), a star marks a local event. The four bars show foot traffic, spending power, competition and interest in tea. Arrows compare today's forecast with yesterday's. During a shift they compare current conditions with today's forecast. Crowd size varies minute by minute. Opening locks in the schedule, so reloading preserves everyone's arrival time.

Each venue remembers its own popularity, satisfaction and regulars. Happy customers can return on later visits with the same appearance and tastes. Long waits or poor service can cost you their loyalty. Check [Rincian](evidence/traffic-report.png) for actual foot traffic, returning customers and sales lost to rival vendors.

### Equipment and staff

Use **Alat** to preview the next stall on the map. Choose **Batal** to cancel before opening. **Buka Lapak** commits one upgrade at a time, which carries over to every venue.

| Level | Stall | Upgrade price | Brewed tea capacity |
| --- | --- | ---: | ---: |
| 1 | [Gerobak](evidence/cart.png) | Included | 20 cups |
| 2 | [Gerobak Besar](evidence/large-cart.png) | Rp65.000 | 30 cups |
| 3 | [Kios Es Teh](evidence/kiosk.png) | Rp160.000 | 40 cups |

The extra dispenser holds 10 more cups at any level. Set **Seduhan awal** in **Resep** to fill the extra space and order enough supplies under **Belanja**. The cooler, kettle and dispenser stay with you when you upgrade.

**Staf** hires a [cashier](evidence/staff-cart.png) for Rp25.000 for one shift and reduces service time from four minutes to two. Customers line up at the cashier's end of the cart while he's on duty. At [Taman Kota](evidence/staff-park.png) the cart sits beside the main avenue, across from the walkway around the fountain. Purchases and fees are committed once at opening. Stall upgrades and equipment count toward assets. Rent and wages reduce operating profit.

[Rental preview](evidence/rent.png) · [Equipment](evidence/upgrade.png)

## Inspect the scene

Press **D** or choose **Menu → Debug** to open the [side panel](evidence/debug.png). Wide screens also have a **Debug** tab on the right. **Esc** collapses it while leaving the current view in place. **Atur ulang** restores the normal view. Debug changes stay in the current page and do not affect saves or sales.

- **Grid isometrik** toggles the 2:1 grid. Adjust **Opasitas** for contrast and **Batas lapak** for the stall outline.
- **Simulasi hujan** lets you [preview rain in Sewa](evidence/rain-preview.png) on a dry day. It leaves the forecast, recipe preferences and sales unchanged. Rain animates on the planning screen, stops when you pause a shift and stays still in **Gerakan minimal**.
- In **Kampung Melati**, **Rute warga** shows [walking routes in cyan and the queue in yellow](evidence/kampung-routes.png). The orange marker follows the cashier when hired.
- In **Sewa → Taman Kota**, toggle **Elips kolam** to [inspect the fountain](evidence/fountain-debug.png). The [diamond overlay](evidence/fountain-guide.png) marks each tier's center and the points where its rim touches the projected square. It works with the street grid off.
- Hide **Lapak & staf** and **Pejalan kaki** to inspect the [office curb and bus stop](evidence/office-road.png). The latter controls walking and waiting customers, including their reactions. Painted scenery stays visible.
- Move the pointer over the scene to read coordinates in the 800 × 640 game canvas.

Open [debug with the grid on](http://localhost:5173/?debug=1&grid=1) to start with both enabled. The previous `?grid=1` link still works by itself.

## Checks

```sh
npm run build
npm test
npm run report -- 7 '{"price":6500,"pots":2}'
npx playwright install chromium
npm run browser
```

The CLI accepts a numeric seed and partial JSON plan. Seed 7 is the default. Playwright writes [planning](evidence/plan.png), [rush](evidence/rush.png), [receipt](evidence/close.png) and a [gameplay capture](evidence/gameplay.webm).

- Milestone 0 booted the court in Chromium and passed the first schedule test.
- Milestone 1 reconciled the 16-sale fixture to Rp61.700 profit, Rp151.000 cash and Rp161.700 assets and equity. The rules suite covers 100 campaigns.
- Milestones 2–3 use the same simulation for the animated shift and CLI. The tests compare brewing times, selling prices and waste across different plans.
- Milestone 4 checks all three days in Chromium, reload during brewing and on the receipt, and equivalent first-day snapshots at all three speeds. Desktop and landscape tablet are the intended layouts.
- City tests cover 15 local events, weather changes, detours and returning customers. Older saves in planning receive the new forecasts immediately. Already-open shifts keep their paid rent, original arrivals and weather through closing.

## Art and limits

Before generating or changing art, follow the [art guide](ART_GUIDE.md) and check both directions in the [isometric template](docs/isometric-template.svg).

[Compare all three stalls across the original four venues](evidence/stall-angles.png). The two carts, kiosk and [futsal court](evidence/court.png) share a 2:1 grid on the 800 × 640 street canvas. Upgrades expand the footprint while keeping the vendor and counter at the same scale. The renderer aligns the painted paving with both street directions and crops the outer edges to fill the frame. See the [grid overlay](evidence/court-grid.png) and [art guide](ART_GUIDE.md) for measurements.

At [Lapangan Sore](evidence/venue-court.png), spectators sit across the pitch and customers exit through the gate to reach the cart outside the fence. The street and [Alat preview](evidence/upgrade.png) show the same stall and equipment. The vendor, match, spectators and architecture are static pixel art. All five venues share [16 pedestrian designs](evidence/pedestrians.png). In a [rainy shift](evidence/rainy-shift.webm), customers carrying umbrellas fold them near the counter so the handoff stays visible. Sound effects are synthesized. Day-one through day-three saves from the first release migrate on load.
