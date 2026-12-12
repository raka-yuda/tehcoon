# Es Teh Tycoon art guide

Start each generation with the [construction sheet](docs/isometric-template.svg) or its [PNG version for image tools](docs/isometric-template.png). Use the [finished kiosk](evidence/kiosk-detail.png) for color and the [four-venue comparison](evidence/stall-angles.png) for scale. The room reference supplied with the project shows how the two floor directions continue through the furniture. The city references show how those directions continue across separate buildings, sidewalks and roads.

![Front, side and vertical construction lines](docs/isometric-template.svg)

## Draw the box first

The game uses a **2:1 pixel grid** with an elevated view of the front and right side. Coordinates increase to the right and down. Measure in the 800 × 640 street canvas before the UI scales it.

| Direction | Screen movement | What to check |
| --- | --- | --- |
| Along the front | 2 right, 1 down | Counter, plinth, horizontal sign edges, queue, curb |
| Toward the back | 2 right, 1 up | Right wall, side poster, short edges of a paving tile |
| Up | 0 across, 1 up | Posts, building corners, lantern cords |
| Pitched surface | Join the projected endpoints | Roof hips, pitched awning and stairs have a height change too |

1. Mark the front-left ground contact. Draw the front-right corner and the back-right corner. Close the diamond with equal opposite edges. Keep every parallel edge parallel all the way across the scene.
2. Raise all four posts vertically by the same height. Join the eaves and place the ridge over the center of the depth. Extend the roof equally beyond the walls. Leave the ground contacts in place.
3. Place the counter, vendor and equipment before decorating. Give the vendor headroom under the striped valance. The cashier stands with both shoes on the pavement. Keep the serving hand within reach of the queue.
4. Trace the shadow from the base or wheel contacts, then move its far edge down and right. Light comes from the upper left. Keep the right wall darker than the front.
5. Check the entire object against the grid. If the front fits and the side fails, rebuild the affected face. A whole-image shear that fixes the front also changes the side, wheels, and people.

Use [src/isometric.ts](src/isometric.ts) for the projection and [src/kiosk.ts](src/kiosk.ts) for an example. For front distance u, depth v and height h, the local point is (u + v, (u − v) / 2 − h). Add the stall origin only once. Keep fractional coordinates until rasterization.

## Scale and clearance

| Item | Target in logical street pixels |
| --- | --- |
| Ground tile | 32 wide × 16 high diamond |
| Standing customer or cashier | About 62 high, pivot between the soles |
| Counter | 36 above its own ground line |
| Starter cart | Front (+100, +50), side (+32, −16). Eave 92, canopy 148 across including overhang. |
| Large cart | Front (+148, +74), side (+40, −20). Eave 92, canopy 204 across including overhang. |
| Kiosk footprint | Front vector (+176, +88). Right side (+64, −32). Eave 102, ridge 146, roof overhang 8 per side. |
| Customer line | Up to six waiting plus one at pickup. Keep a separate walking lane. |

The kiosk's three visible ground corners are (−112, −56), (64, 32), (128, 0) relative to its origin. A side 64 pixels across must rise 32 pixels. A short rise makes the side appear pinched even if the front angle is correct. Check equal heights at the front and rear corners. Keep a rectangular poster parallel to its own wall.

## Check a venue against the stall

Compare [Lapangan Sore](evidence/court.png) with [the grid overlay](evidence/court-grid.png). Its compact pitch is scaled for gameplay. Use the same viewing angle for every structure even when compressing distances.

1. Place the near corner of the pitch at (232, 198). Follow the touchline down-right and the goal line up-right. The halfway line must run parallel to the goal line. Project circles and arcs point by point from the ground plane. A circle appears twice as wide as it is tall.
2. Check the crossbar from (347, 76.5) to (427, 36.5). It rises 40 over 80. Both posts drop 64 straight down to the goal line. Compare a standing adult at about 62 pixels with the crouching keeper and the players in stride.
3. Share the corner points between the fence, gate hinges and ground. The opening runs from (384, 302) to (442, 331). Follow a customer from inside the court through that gap in the [after-match rush](evidence/kiosk-rush.png).
4. Check the longest straight edge in the venue, then one perpendicular edge and one vertical. Repeat on the stall and on a nearby prop. Reject a background if its landmarks disagree with the grid even when the paving fits.
5. Trace each fence past the objects in front of it. At the court, the near rail stays straight from the right gatepost to the screen edge. Leave about 18 vertical pixels between the fence line and the back of every stall, including the grass and curb. Check the [footings and gate](evidence/court-fence-detail.png) against the painted fence by the flag. Each concrete base has a light top, a front face and a shaded side. Only hinged posts have bases at the gate.
6. Turn the grid off and inspect the [counter and cart](evidence/court-cart-detail.png) at street resolution before zooming in. The cup stacks should have separate rims, a shaded side and a tray. Use the shared tea set in [src/drawing.ts](src/drawing.ts) across upgrades. Check for pavement showing through the cabinet, posts cutting through props, or details that disappear when the preview shrinks.

### Construct a circle inside a projected square

Compare the [finished fountain](evidence/fountain.png) with its [diamond overlay](evidence/fountain-guide.png). In **Sewa → Taman Kota**, press **D** and turn on **Elips kolam**. This works independently of the street grid. Use the shared opacity slider to see the stonework underneath.

1. Start with a square on the ground plane. Project its four corners to form a diamond. Mark the midpoint of each edge. The ellipse touches each edge at its midpoint, with the same tangent as that edge. Its widest points sit inside the left and right corners of the diamond.
2. For horizontal screen radius R, the vertical radius is R / 2. The diamond extends R × √2 left and right from the center and R / √2 above and below it. Use the [fountain renderer](src/fountain.ts) as an example.
3. Stack the tiers on one vertical axis. Raise each center by its own height and draw the new ellipse around that point. Keep the ratio fixed as the bowls get smaller. Apply the same rule to the water surface, the inner and outer lips, the pedestal rings and the circular walkway.
4. Check the cyan points against the rim and the white centers against the vertical axis. Check the visible stone edge again with the overlay off. Each spill should leave the lip and land inside the water below.

| Taman Kota surface | Center in street pixels | Full width × height |
| --- | --- | --- |
| Surrounding walk | (150, 463) | 604 × 302 |
| Pool rim | (150, 447) | 472 × 236 |
| Lower bowl | (150, 408) | 256 × 128 |
| Middle bowl | (150, 355) | 156 × 78 |
| Upper bowl | (150, 308) | 72 × 36 |

The frame crops the left side of the walk and pool. The three raised bowls fit within the scene.

### Check ground contacts and changes in height

Use the [shared projection](src/structure.ts) to give connected structures a single origin. Set the foot of each object on its own supporting surface. For a raised platform, add the platform height to the local height of everything standing on it. Check the following examples with the stall and walkers hidden, then repeat with the kiosk visible.

- Check the [whole office façade](evidence/office-road.png) against the [street grid](evidence/office-facade-grid.png) before reviewing the entrance. Each standard bay repeats after 120 pixels right and 60 down. Four 24-pixel panes fill a 96-pixel opening. The column takes another 16 pixels for its face and 8 for its return. Use the same dividing lines on every floor. The lobby occupies two bays, with the middle column starting on the beam above it. The right edge of the canvas crops the last pane.
- In the [façade renderer](src/facade.ts), the wall meets the pavement at y = x / 2 + 53. Trace the second-floor sill along y = x / 2 − 119 and the upper window heads along y = x / 2 − 187 and y = x / 2 − 283. On the second floor the column fronts start at x = 330, 450, 570 and 690. Keep those x positions fixed as you go up. Check the stone joints as well as the window frames.
- At the [office entrance](evidence/office-entrance.png), follow the upper column down to the stone lintel spanning the two outer columns. Check the rear canopy rail against the lintel and trace both stays from their wall plates to the matching roof ribs. The six glass bays each advance 29 right and 14.5 down. The canopy projects 36 left and 18 down from the facade, at an elevation of 138.
- Check the [lobby in rain](evidence/office-rain.png). The two 32-unit doors meet at (462, 284) on the threshold. Center the mat there and leave the full width clear between the fixed side windows. Keep handles and hinges on the moving panels. Place the palms in front of the outer windows, with their trunks rooted 24 above the pavement. Check that the bases of the planters clear the mat and the kiosk.
- At the [park terrace](evidence/park-terrace.png), follow the wall around the corner at (486, 249). The top is 30 pixels above its foot. Both [staircases](evidence/park-stairs.png) have six runs of 6 and six rises of 5. Going down one step moves 6 across and 8 down on screen, including the 3 pixels from the ground projection. The two flights descend in opposite horizontal directions. Trace the landings into the paths and check for gaps underneath the risers.
- Test the whole route before adding a single plant. In [Taman Kota](evidence/park.png), follow the pavement from the boulevard, turn left at the foot of the garden flight, and continue to the winding path. On the bench side, trace the stairs to the raised paving and leave 39 units between the stairhead and the front of the seat. Check the center and both edges of the route. Trace the retaining wall around each raised area, including its return along the lower path. The [terrace renderer](src/terrace.ts) places stair treads, paving, bench feet and flowerbeds on the same grid.
- At the [front of the fountain](evidence/park-foreground.png), draw the walk before the nearest plants. Preserve the tips of the palm on the left, the central shrub and the right tree over the paving. Keep the far garden behind the pool. Verify the ellipse separately using the guide.
- During a shift, watch feet as pedestrians pass behind the office bus and sign. Leave enough clearance behind every stall for planter bases and the park wall. Check clearance at ground level even when a roof hides part of the background.

### Check lines hidden by vehicles

At [Halte Kantor](evidence/office-road.png), trace the curb from behind the bus to the visible section in front. Both ends must land on the same line. The curb starts at y = x / 2 + 265, the edge stripe at y = x / 2 + 288 and the lane divider at y = x / 2 + 350. Follow each stripe to the edge of the scene. Check for stray dashes near tires and between trees. Keep pavement behind the sign, with its pole anchored at the curb.

Use the [divider close-up](evidence/office-divider.png) to check the short edges too. The road has one dashed divider. Each dash runs 24 pixels right and 12 down. Leave a gap of 30 right and 15 down. Each short end steps 4 right and 2 up. Check the gaps between the tree crowns for any remaining paint from the underlying illustration.

## Reference prompt for new art

Attach the construction sheet and an approved in-game example. Replace the bracketed fields before generation.

> Original pixel art for Es Teh Tycoon, [asset and role], viewed from above with the front and right side visible. Use parallel projection. Long horizontal edges step two pixels right and one down. Short horizontal edges step two pixels right and one up. Posts are vertical. Match the supplied grid and [footprint, height and anchor]. Use a 62-pixel adult for scale. Warm afternoon light from upper left, shaded right face, dark outlines, crisp pixel clusters and readable silhouettes. Keep the palette of turquoise paint, orange and cream canvas, amber tea and warm wood. Keep [clear areas] unobstructed. Omit interface, grid, measurement labels, watermarks and unrelated characters.

- **New venue** — Use a clean 5:4 background. Draw the main pavement and at least one perpendicular path first. Leave an empty stall bay sized for the largest upgrade, its shadow, staff and through traffic. Trace every path to a destination. Check doors, gates, planters and the sightline from each bench.
- **Stall or prop** — Use transparent surroundings, open windows and no baked ground shadow. Keep upgrades on separate layers. Preserve the cart's pair of spoked wheels on the same long face. Keep the kiosk on a continuous plinth. For structures use projected faces and add generated details as separate elements.
- **Person or animation** — Use a complete body, separate from the interface portrait. Match head size, foot anchor and lighting across frames. Check both hands, cup ownership and the direction of travel.
- **Interface** — Use front-facing pixel icons, beveled controls and legible Indonesian text. Reserve the street grid for objects that stand in the world.

## Kampung Melati streets and buyers

The [neighborhood](src/kampung.ts) and [walking routes](src/routes.ts) share a ground origin at (400, 350). Project a point with `x = 400 + u + v` and `y = 350 + (u − v) / 2 − height`. Change `streetPlan` when moving a road or crossing. Keep the roof ridge, window sills, curb, queue and counter parallel to their corresponding ground edges.

In **Sewa → Kampung Melati**, press **D** and toggle **Rute warga**. Compare the [route guide](evidence/kampung-routes.png) with the [street grid](evidence/kampung-grid.png).

- Cyan marks path centers. Keep both lanes eight units either side of the center, inside the 38-unit crossing width. Change one ground coordinate per segment and place turns on pavement. Extend each endpoint until the entire sprite clears the canvas.
- The orange mark is the serving position. Six yellow marks follow it at 30-unit intervals. Inspect the line both with and without a cashier. Watch a [shift in progress](evidence/kampung-rush.webm) to check that a cup appears at the sale and follows the departing buyer.
- Check depth on both sides of the junction. A walker in the back alley disappears behind the houses. The foreground roof hides people on the far sidewalk, while people rounding its side pass in front of the garden fence.
- Check event props against the same ground grid. On seed 7, inspect the [wedding pennants](evidence/forecast.png) on day 2 and the [roadwork barriers](evidence/kampung-detour.png) on day 10. Check that the closed crossing carries no cyan route in either direction. Verify that the crossing reopens on an ordinary day.

## Pedestrians and rainy days

Use the [pedestrian sheet](evidence/pedestrians.png) to check silhouettes in both directions and in the queue. The [pedestrian renderer](src/people.ts) anchors each pose at the soles. Keep the far hand free for the umbrella and the near hand for a purchased drink. Check that shirt numbers read correctly on mirrored steps. Assign appearances from the complete arrival schedule so an off-screen customer keeps their identity when they return.

Press **D** and enable **Simulasi hujan** to inspect the [rainy preview](evidence/rain-preview.png). Place puddles on exposed ground in [rain.ts](src/rain.ts). Check that expanding rings have twice the width of their height. Keep reflections behind people and buildings. Rain streaks pass in front of the scene, beneath reactions and guides. Hide walkers to check that rain still moves during planning. Check **Gerakan minimal** for a still view and pause a [busy shift](evidence/rainy-shift.webm) to verify that both rain and pedestrians stop.

## Inspect before accepting

Run `npm run dev` and open [the grid view](http://localhost:5173/?debug=1&grid=1). Press **D** for the [debug panel](evidence/debug.png). Use **Grid isometrik** to switch the grid on and off without leaving the scene. Hide walkers and the stall to inspect the underlying map. Hover over the scene to measure coordinates. Use **Atur ulang** to restore normal play.

Use **Alat** to preview the next stall and **Sewa** to compare venues. Amber follows the front and cyan follows the side. White markers show the footprint and verticals for all three stalls. Compare the [office grid](evidence/kiosk-grid.png) with the [office render](evidence/kiosk-office.png).

- Inspect at 1× and zoom in. For straight structural lines allow one logical pixel of endpoint rounding. Compare a long front edge **and** a short return. A repeated sprite can repeat the same error everywhere.
- Check the left and right wheel contacts, rear corner, counter support, shadow, headroom, and both feet of the cashier. Verify the kettle and dispenser sit on the ledge and clear the posts.
- At 1280 × 720 and 1024 × 768, inspect all affected sizes with and without staff. Watch an active queue form and disperse. Keep the office entrance, fountain walk and futsal gate open.
- Run `npm test`, `npm run browser` and `npm run build`. The geometry tests cover projection and dimensions. The browser tests sample the painted crossbar, halfway line and top rail on either side of the canopy. They also check the office window count and floor alignment, travel and purchases. Review the actual visual result too.

The [carts](src/cart.ts), [kiosk](src/kiosk.ts) and [court](src/court.ts) use the shared projection. The vendor, players and surrounding scenery still use parts of the original illustrations. Calibrate the painted background in [src/scene.ts](src/scene.ts) and keep the people at a fixed scale across upgrades.
