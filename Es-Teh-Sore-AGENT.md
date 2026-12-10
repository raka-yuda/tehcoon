# Es Teh Tycoon | Implementation brief for the coding agent

Build a single-player Indonesian iced-tea cart management game. Start coding with milestone 0 and deliver milestones 1–4 as the first playable build. Work through the gates in order. Preserve the existing project, keep a runnable build after each milestone, and record commands, results and remaining issues. The later milestones define the full release.

## 1. What should it feel like?

The player watches the gate of a futsal court. A match ends. Players stream out, notice the price board and form a line. The vendor fills the last glass from the dispenser. Somebody leaves while a fresh pot steeps. At closing, the player can tell whether to brew earlier, charge more or buy a second dispenser. That moment is the first build's central test.

Use the supplied Es-Teh-Sore-v3.gif as the visual and staging reference if available. Preserve the turquoise cart, striped orange canopy, amber dispenser, smiling vendor, number 7 player, green court gate and late-afternoon light. Inspect Futsal-07.png before use. Treat a flattened GIF as a motion reference. A second customer must be able to walk up while the first is leaving.

The supplied management screenshots show financial reports, location costs, equipment, stock, weather, local popularity and satisfaction. The linked PC longplay preview shows recipe controls and unit cost. Playback could not be verified. All timings, numbers and rules below are proposed starting values. Use original art, names, text, interface and code. The handoff is self-contained even without the screenshots.

### Pixel-art direction

Before generating or changing art, follow the [art guide](ART_GUIDE.md) and check both directions in the [isometric template](docs/isometric-template.svg).

Keep **Es Teh Tycoon** visibly pixelated throughout play, from the street and animated characters to the supply icons, buttons and closing receipt.

- **Scale and readability.** Study the [Lemonade Tycoon street and controls](<images/Screenshot 2026-12-15 at 10.01.21.png>) for how small sprites, distinct silhouettes and compact controls make a busy scene easy to read. Give Es Teh Tycoon its own artwork and interface.
- **Street and motion.** Follow the [futsal scene](<images/Es teh laris di lapangan futsal-1.png>) for the elevated three-quarter view, warm pavement, deep shadows and bright cart colors. Use the [handoff GIF](images/Es-Teh-Sore-v3.gif) for poses and timing. Animate in discrete frames so the cup, hands and direction of travel stay clear.
- **Interface.** Follow the [planning mockup](<images/Persiapan Lapak Es Teh Sore-2.png>) for cream paper, dark outlines, teal controls and illustrated ingredients. Use stepped corners and crisp highlights. Keep Indonesian labels and rupiah figures readable at both target sizes.
- **Rendering check.** Draw sprites and scenery on a consistent pixel grid. Enable Phaser pixelArt and roundPixels, use nearest-neighbor scaling and prefer whole-number zoom. At 1280×720 and 1024×768, check moving feet and cart edges for blur or shimmer. Confirm the last serving, price and customer reactions are easy to spot during the rush.

## 2. One afternoon

1. **Morning.** Show cash, today's weather, venue fee and a handwritten court schedule. Example — “Two teams finish at 16.00. Expect a rush.” Let the player compare yesterday's result without leaving the cart.
2. **Prepare.** Pick recipe, price, supply packs and opening brew quantity. Preview cash remaining, cost per serving at full yield, cups possible, limiting ingredient and break-even sales. All changes are reversible until opening.
3. **Open.** Commit purchases and fees once. The vendor serves automatically. The player controls brewing, speed and pause. Keep the price and recipe fixed for the afternoon so the result is interpretable.
4. **React.** Before the whistle, show “Match ends in 15 minutes” and remaining servings. Offer Brew 10. Starting early risks leftover tea. Starting late risks lost sales. Include automatic brewing so a player can simply watch.
5. **Close.** Stop arrivals, finish the line, discard perishables, reconcile the books and show the biggest avoidable loss. Give one actionable suggestion supported by the event log.
6. **Tomorrow.** Carry cash, dry stock, reputation and owned equipment forward. Remember recipe and price. Recalculate suggested purchases against actual stock. Save before showing the next forecast.

## 3. First playable specification

One venue, one drink, three consecutive days with a replay option. Use Indonesian labels and rupiah formatting via id-ID, with strings centralized. Initially target desktop browsers and landscape tablets. These are defaults where the repository has no product requirements.

### First shift

Start with Rp100,000, no supplies, local popularity 40/100 and no satisfaction history. Use a clear day, free court-side pitch and a Rp5,000 price. Prefill the order below. No forced tutorial. Highlight the first brew and the whistle once.

| Supply | Units per pack | Pack cost | Initial packs | Unit cost |
|---|---:|---:|---:|---:|
| Tea portions | 10 | Rp10,000 | 1 | Rp1,000 |
| Sugar scoops | 20 | Rp5,000 | 1 | Rp250 |
| Ice scoops | 20 | Rp4,000 | 2 | Rp200 |
| Cups with lids | 20 | Rp6,000 | 1 | Rp300 |

Each pot yields 10 servings. Choose 1–3 tea portions and 0–5 sugar scoops per pot, then 1–3 ice scoops per sale. Default 2/3/2. Water is included. Price ranges from Rp2,000 to Rp10,000 in Rp500 steps. Opening brew is 1 or 2 pots, ready at opening. A dispenser holds 20 servings. Reserve room for an entire pot before brewing. No concurrent brews initially.

- Deduct tea and sugar at brew start. Deduct the cup and ice only at handoff. Record the sale and cash in that same transaction. Never bill someone who leaves.
- Maximum possible sales before melting = minimum of cups, floor(ice / ice per cup), and 10 × whole pots possible from dry supplies. Ignore the sugar constraint when sugar is zero. Show the bottleneck, including ties.
- Disable opening if the order exceeds cash, cannot fund the opening brew or cannot serve a single cup. Show the exact shortfall. Never silently change quantities.
- Display full-yield unit cost = pot cost / 10 + ice cost per cup + cup cost. Default Rp975. Distinguish cash recovery (ceil of today's cash outlay / price) from profitability. For operating break-even, scan possible sales counts using minimum pots needed including opening pots, fixed fees and total expiring ice cost. Label this an estimate assuming no extra brews. Show unattainable when appropriate.

### Simulation clock and service

Use integer ticks. One tick represents one game minute and takes 0.5 seconds at 1×. Open 14.00 through 17.59. The shift lasts two real minutes plus queue drain. Offer pause, 1×, 2×, 4× and finish shift. Finish runs the identical engine with the current automation setting. Pause on hidden tab. Never use graphics frame rate to decide a sale.

- Day 1 has 24 evenly spaced walkers at ticks 0,10,…,230 and 12 players at 120,122,…,142. Day 2 is hot with the same schedule. Day 3 is rainy with the rush at 150. Show the changed schedule in advance. In the first build, 70% of walkers are neighbors and 30% are players.
- A pot takes 12 ticks. Auto-brew defaults on. When ready stock falls to 2 or below, start a pot if there is demand in line or more arrivals scheduled and at least 12 ticks remain. Manual brew can start earlier. Show progress and disable with a reason when busy, full, too late or short of supplies. A pot started by tick 228 may complete at 240.
- Serve one guest every 4 ticks. Maximum line is six waiting plus one in service. Guests in service no longer time out. Waiters leave when their patience expires. Reserve cup, ice and tea when service starts, release reservations on handoff. Never spend reserved stock on melting.
- Each tick processes commands, completed brews and sales, weather losses, expired waits, new decisions by stable ID, then next service and automation. At 240 stop arrivals and new brews. Finish pending brews and service. Dismiss waiters immediately when no remaining supply can serve them. End once no work remains. Cap at tick 300 and assert no pending transactions.
- Weather changes interest and preferred ice. Melt 2 unreserved ice scoops at ticks 60, 120 and 180 on hot days. Record actual loss. Discard all remaining brewed tea and ice at close. Dry tea, sugar and cups persist.

### Who buys and why

Generate the day's visitors once from a saved seed, day and venue. Give each an independent budget, interest roll and archetype before the shift. Keep random draws stable when testing another price. Visual randomness uses a separate generator.

| Guest | Budget center | Patience in ticks | Preferred tea / sugar / ice |
|---|---:|---:|---|
| Player | Rp6,000 | 14 | 2 / 3 / 2 |
| Neighbor | Rp5,000 | 20 | 2 / 2 / 2 |
| Office worker, later | Rp7,000 | 8 | 3 / 1 / 2 |

Draw budget offset uniformly from −1,000, −500, 0, 500, 1,000. Interest probability = clamp(0.60 + (popularity − 40) × 0.004 + weather + rush, 0.10, 0.98). Weather adds 0.12 hot, 0 clear, −0.18 rain. Rush adds 0.20 for scheduled team exits only.

Resolve once in order. Uninterested guests pass. Over-budget guests decline. Interested, affordable guests facing exhausted supplies leave with the specific shortage. A pending pot counts as future supply. A full queue causes a walkaway. Others join. Every visitor must end in exactly one category.

After handoff, score from 100. Subtract 15 per tea step away from preference, 10 per sugar step, 12 per ice step and 2 per waiting tick beyond 4. Cap between 0 and 100. Ideal ice increases by 1 in heat and drops by 1 in rain. Show the largest penalty as a reaction, or a happy sip if score ≥85. A guest can only comment on taste after drinking.

Daily satisfaction = mean score among buyers. Display a dash if none. Update local popularity once at close by clamp(round((satisfaction − 75)/5) − floor((timeouts + full line + stockouts)/4), −6, 5), then bound to 0–100. Without buyers use zero for the taste term. Keep the history per venue.

## 4. Screens and art tasks

- **Title.** Continue, new business, sound and reset confirmation. Take first-time players straight to a ready-to-open cart with a short goal.
- **Planning.** Keep the actual street visible. Put the schedule on the court noticeboard, the price on the cart and purchasing in a folding order pad. Group recipe and supplies together so every change updates capacity and margin immediately. Keep the opening action visible.
- **Live.** Cart left, gate upper right, waiting spots diagonally toward the lower right, departure along the foreground. Reserve the upper edge for weather, time and cash. Put the brew action, remaining servings and speed controls along the bottom. Keep the center clear. Show tiny reactions anchored to people. Limit simultaneous bubbles to three and preserve the full history in a log.
- **Close.** A paper receipt leads with cups sold, operating profit and cash. A second view shows the visitor funnel, leftovers, peak queue, first shortage time and feedback counts. Compare with yesterday. Example copy when supported by data — “4 orang pergi saat teh diseduh. Coba seduh sebelum peluit.”
- **Later.** Venue selection on a neighborhood map. Equipment purchases at the cart. A ledger with daily, seven-day and lifetime totals, plus a balance sheet. Keep each view reachable from planning.
- **Art production order.** Clean background plate without actors, separate gate, cart rear, vendor, cart front, dispenser fill states, cups, customer sprites and shadows. Author idle, walk, wait, pour, exchange, sip, disappointed exit and happy exit. Use foot pivots and depth sorting. Align vendor wrist, cup and customer hand at a shared socket. Switch cup ownership once at handoff. Never bake UI text into the background.
- **Sound.** Whistle before the rush, ice clink, pouring, payment and closing ambience. Unlock audio on input, provide mute and reduced motion, and pair every sound cue with a visible event. Support keyboard, pointer and touch. Test at 1280×720 and 1024×768 with 44 px touch targets. Preserve readable text at small sizes.

## 5. Accounting contract and test fixture

Use integer rupiah. Keep cash flow separate from earnings. A purchase moves cash into stock. Brewing moves dry ingredients into prepared stock. Selling consumes inventory. Write off only unused perishables, without charging the player twice. Track ingredient cost by pot in FIFO order. Equipment is an asset carried at cost for this game. No loans, taxes, depreciation or resale in v1.

| Measure | Calculation |
|---|---|
| Revenue | Sum of successful handoffs × price for the shift |
| Gross profit | Revenue less cost of ingredients and packaging actually sold |
| Operating profit | Gross profit less waste, rent, wages and promotion |
| Closing cash | Opening cash + revenue − supplies bought − fees − equipment bought |
| Closing assets | Cash + remaining stock at cost + owned equipment at cost |
| Equity | Starting capital + cumulative operating profit |

**Required deterministic fixture.** Buy the default Rp29,000 order. Open with two pots, disable automation and force 16 completed sales on a clear day. No fees. Revenue Rp80,000. Sold cost Rp15,600. Waste = four servings × Rp275 plus eight ice scoops × Rp200 = Rp2,700. Profit Rp61,700. Cash Rp151,000. Remaining stock = six tea portions, fourteen sugar scoops and four cups worth Rp10,700. Assets and equity both Rp161,700. This is a scripted accounting test, not a promised outcome for normal play.

## 6. Engineering plan

Respect any existing engine and project instructions. For an empty repository use Vite, strict TypeScript, Phaser 3 for the street scene, DOM/CSS for controls, Vitest for rules and Playwright for browser flows. No backend or login required. Keep simulation runnable in Node without a browser.

| Module | Responsibility |
|---|---|
| src/core/model | Campaign, DayPlan, Shift, Visitor, Pot, LedgerEntry, DayReport, command and event types |
| src/core/sim | validatePlan, quoteOrder, openDay, step, finishDay, closeDay, nextDay |
| src/core/economy | Immutable transactions, reservations, stock valuation and reconciliation |
| src/content | Versioned venue, visitor, upgrade, recipe, weather and schedule tables |
| src/scene | Paths, actor pools, animations, sound and event playback |
| src/ui | Planning pad, HUD, receipt, ledger, help and accessible controls |
| src/save | Schema validation, migrations, last good save and recovery |
| tests | Fixed scenarios, seed sweeps, browser flows and visual evidence |

Use a single state machine from planning to trading, draining, report and next planning. Pause is a clock flag. Commands carry day, tick and unique ID. Reject stale, invalid or duplicate actions. Emit visitorArrived, declined, joinedQueue, brewStarted, brewReady, serviceStarted, sold, left, melted and dayClosed with entity IDs, tick, reason and relevant amounts. Rendering consumes events and cannot award money. If behind, skip decorative animation and rebuild positions from state.

Persist schema version, content version, seed, day, phase, cash, inventory, equipment, venue history, plan, pending timers, visitors, reservations, ledger and last processed command. Save after opening, each manual action, every 10 ticks, pause and closing. Save the full snapshot as one record, retain a backup, validate before loading and resume paused. No offline simulation. Prevent double settlement on refresh. Warn if storage fails and allow save export.

## 7. Build order and gates

### 0 — Inspect and scaffold

Read repository instructions and package scripts. Inventory usable art and identify flattened references. Document stack and missing assets. Start the app, add test commands, define the content file and seed. Gate — one bootable scene and one passing headless test.

### 1 — Simulate a day before drawing it

Implement the quote, purchase, brew, queue, sale, loss, close and next-day functions. Create a CLI that prints a report for a given seed and plan. Gate — pass the exact ledger fixture, zero sugar, invalid order, last cup, exhausted ice, simultaneous arrivals, duplicate close, zero sales and no-negative-stock tests.

### 2 — Make one afternoon playable

Build the planning pad, simple original cart and gate, visible walkers, queue and handoff, brew controls, time controls and receipt. Use temporary sprites where necessary. Gate — a player can see the rush, spot a missed sale, explain why it happened and try again. No fake counters or scripted earnings.

### 3 — Make choices matter

Add the three weather days, schedule variations, customer feedback, recommendation logic and local popularity. Compare identical seeds with different plans. Gate — demonstrate one case where early brewing prevents walkaways, another where surplus tea loses money, and another where higher prices lower conversion. Include the actual numbers.

### 4 — First playable handoff

Add save recovery, original art pass, reduced motion, audio and responsive layout. Run a browser test from a fresh game through day three, including reload during brewing and on the receipt. Compare the final state at every speed using the same tick inputs. Deliver run instructions, test output, screenshots of planning/rush/close and a short gameplay capture if supported. Clearly label temporary art. This is the first review build.

### 5 — Business progression

Expand to a 14-day neighborhood challenge with optional endless continuation. Suggested target is Rp700,000 in assets and 75 satisfaction averaged over the final three days with sales each day. Show partial results and personal bests. If no viable plan exists even at the free court with minimum packs, offer replay from the previous morning or restart. Avoid forced purchases.

| Venue | Opens | Daily fee | Traffic and decision |
|---|---|---:|---|
| Lapangan Sore | Day 1 | Free | 24 walkers and 12 players, predictable whistle |
| Taman Kota | 40 cumulative sales | Rp15,000 | 48 neighbors spread evenly, double walkers on weekends |
| Halte Kantor | 100 cumulative sales | Rp35,000 | 52 office workers, half in the final hour, short waits |
| Pasar Malam | 200 cumulative sales | Rp55,000 | 80 mixed visitors in two waves, high throughput needed |

Use one active cart. Each venue has its own popularity, schedule and backdrop. Preview the fee and expected crowd before booking. Fees apply only on opening. Keep the court viable.

- Insulated box, Rp45,000. Reduce hot-day melt to one scoop per interval.
- Fast kettle, Rp85,000. Reduce brew time from 12 to 7 ticks.
- Spare dispenser, Rp120,000. Raise capacity to 30 and allow three opening pots.
- Counter helper, Rp25,000 per day. Reduce service from 4 ticks to 2.
- Neighborhood promotion, Rp12,000 per day. Add eight walkers at evenly distributed times, with ordinary purchase decisions.

Show each permanent purchase on the cart. Explain effects before buying. Allow only one of each. Add a second week with announced events such as a tournament with two scheduled team exits. Gate — every upgrade changes a measured outcome, repeated purchases are prevented, and traveling preserves inventory without transferring popularity.

### 6 — Balance and release

Implement the expanded ledger, save migrations, tutorial skip, settings, sound mix and performance pass. Simulate at least 500 seeds per strategy across the campaign. Compare cautious stocking, maximum stocking, premium pricing, automatic brewing and schedule-aware brewing. Record median profit, failure rate, waste, missed sales, unlock day and target completion. Tune one variable at a time. Treat all prices and targets as hypotheses.

Gate — every visitor accounted for, assets equal equity, no duplicate handoffs, no stranded queues or soft locks, and identical simulation outcomes at every speed. Verify reachability of all venues and the campaign goal with a recorded command sequence. Test with a new player who can identify a useful change after the first receipt. Defer multiple carts, additional drinks, online rankings and monetization until this loop is enjoyable.

## 8. First instruction to the agent

Read this entire file and inspect the repository. Implement milestones 0–4 now. Keep the scope to one futsal court and one iced tea. Make the whistle, line, brew timing and receipt work together before expanding the shop. Run the tests, fix failures and provide the playable build with exact launch commands, evidence and a list of remaining limitations. If original artwork is unavailable, use clearly labeled temporary actors and keep the simulation moving. Do not stop at a written plan.
