import {
  language,
  switchLanguage,
  t,
  advice,
  orderError,
  people,
} from "./language";
import {
  forecast,
  localStory,
  weatherAt,
  conditions,
  ratings,
  crowdLabels,
  weekdays,
  type Forecast,
} from "./city";
import "@fontsource/pixelify-sans/latin-700.css";
import "@fontsource/vt323/latin-400.css";
import "./style.css";
import { createDebugPanel } from "./debug";
import {
  act,
  outlook,
  currentWeather,
  capacity as dispenserCapacity,
  stallLevel,
  serviceMinutes,
  selectVenue,
  totalSold,
  localReport,
  step,
  finish,
  blocked,
  fresh,
  quote,
  names,
  limits,
  money as rupiah,
  startingCapital,
  packCount,
  adjustOrder,
  time,
  servings,
  type Game,
} from "./game";
import {
  venues,
  venueIds,
  wage,
  equipment,
  tools,
  campaignDays,
  type Venue,
  type Upgrade,
  ingredients,
  bundle,
  sizes,
  type Size,
  type Key,
} from "./content";
import { street, cartCanvas, reasons, previews, type View } from "./scene";
import { icon, item } from "./icons";
import { load, save, warning } from "./save";
import { sound, unlock } from "./audio";
document.documentElement.lang = language;
const root = document.querySelector("main")!;
const dialog = document.querySelector("dialog")!;
let g = load();
let muted = false,
  reportDay = -1,
  reportPage = "daily",
  graphGroup = "finance",
  graphDay = -1,
  speed = 1,
  elapsed = 0;
const view: View = {
  game: g,
  paused: true,
  motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
  fraction: 0,
};
try {
  muted = localStorage.getItem("teh-mute") === "true";
  const savedMotion = localStorage.getItem("teh-motion");
  if (savedMotion !== null) view.motion = savedMotion === "true";
} catch {}
const streetElement = document.getElementById("street")!;
const debug = createDebugPanel(streetElement);
street(view, debug);
const button = (
  id: string,
  label: string,
  body = label,
  style = "",
  disabled = false,
) =>
  `<button id="${id}" aria-label="${label}" class="${style}" ${disabled ? "disabled" : ""}>${body}</button>`;
const row = (label: string, value: string | number) =>
  `<div class="line"><span>${label}</span><strong>${value}</strong></div>`;
const current = () => currentWeather(g);
const live = () => g.phase === "open" || g.phase === "drain";
function money(amount: number) {
  return language === "en"
    ? "Rp" + amount.toLocaleString("en-US")
    : rupiah(amount);
}
function cups(count: number) {
  if (language === "id") return count + " gelas";
  return count + (count === 1 ? " cup" : " cups");
}
function venueTime(tick: number, id: Venue) {
  const clock = time(tick + (id === "market" ? 240 : 0));
  return language === "en" ? clock.replace(".", ":") : clock;
}
function header() {
  const stock = g.phase === "plan" ? quote(g).stock : g.stock;
  const count = g.phase === "plan" ? g.plan.pots * 10 : servings(g);
  return `<header>
    <div class="brand">${item("cart")}<span>Teh<span class="brand-accent">coon</span></span></div>
    <div class="inventory" aria-label="${g.phase === "plan" ? t("Stok setelah belanja") : t("Stok")}">
      ${ingredients.map((k) => `<span title="${t(names[k])}">${item(k)}${stock[k]}</span>`).join("")}
      <span title="${t("Teh siap")}">${item("pots")}${count}</span>
    </div>
    <div class="cash">${item("coins")}${money(g.cash)}</div>
    <time>${venueTime(g.tick, view.preview ?? g.plan.venue)}</time>
  </header>`;
}
const rentText = (n: number) => (n ? money(n) : t("Gratis"));
const dateLabel = (day: number) =>
  t(weekdays[day % 7]) + " · " + t("Hari") + " " + (day + 1);
function peakText(f: Forecast) {
  return f.peaks.length
    ? f.peaks.map((t) => venueTime(t, f.id)).join(" / ")
    : t("Sepanjang sore");
}
function bars(n: number) {
  return `<i class="blocks" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "lit" : ""}"></i>`).join("")}</i>`;
}
function forecastPanel(f: Forecast) {
  const values = ratings(f, live() ? g.tick : undefined);
  const previous = g.reports.findLast(
    (r, i) => i < g.day - 1 && r.venue === f.id,
  );
  const before = live()
    ? ratings(f)
    : g.day
      ? ratings(forecast(f.id, g.day - 1, g.seed, previous?.popularity))
      : values;
  const comparison = live() ? t("prakiraan hari ini") : t("kemarin");
  return `<div class="signals" aria-label="${live() ? t("Saat ini") : t("Prakiraan")}">${[
    t("Keramaian"),
    t("Daya beli"),
    t("Persaingan"),
    t("Minat teh"),
  ]
    .map((name, i) => {
      const n = values[i],
        diff = n - before[i];
      const label =
        name +
        " " +
        n +
        "/5 · " +
        (diff > 0 ? t("Naik") : diff < 0 ? t("Turun") : t("Tetap")) +
        " " +
        t("dibanding") +
        " " +
        comparison;
      return `<span title="${label}" aria-label="${label}">${name}${bars(n)}<i class="trend ${diff > 0 ? "up" : diff < 0 ? "down" : ""}" aria-hidden="true"></i></span>`;
    })
    .join("")}</div>`;
}
function locationPanel() {
  const id = view.preview ?? g.plan.venue;
  const f = outlook(g, id),
    history = localReport(g, id),
    score = history?.satisfaction;
  const day = current(),
    preview = id !== g.plan.venue;
  const sales = totalSold(g);
  const unlocked =
    g.phase === "report"
      ? venueIds.filter(
          (k) =>
            sales >= venues[k].unlock &&
            sales - g.reports.at(-1)!.sold < venues[k].unlock,
        )
      : [];
  const nextWeather = f.changes.find((c) => c.at > g.tick);
  const active = live() && conditions(f, g.tick).peak !== undefined;
  const headline = unlocked.length ? t("Lokasi baru") : t(f.title);
  const caption = unlocked.length
    ? unlocked.map((k) => venues[k].name).join(", ")
    : active
      ? t("Sedang ramai")
      : (f.peaks.length ? t("Puncak") + " " : "") + peakText(f);
  const tip = nextWeather
    ? t(nextWeather.sky.weather) +
      " " +
      t("mulai") +
      " " +
      venueTime(nextWeather.at, id)
    : day.ice > 0
      ? t("Es cepat mencair")
      : day.ice < 0
        ? t("Kurangi takaran es")
        : live()
          ? t("Kondisi saat ini")
          : t("Prakiraan hari ini");
  return `<aside>
 <div class="weather well">
 <div><b>${t(weekdays[g.day % 7])} · ${g.day + 1}</b><span>${day.ice === 0 ? item("sun") : icon(day.ice === 1 ? "Flame" : "CloudRain")}${t(day.weather)}</span></div>
 <div><b>${headline}</b><small>${caption}</small><small>${tip}</small></div>
 ${button("paper", t("Baca Kabar Kota"), `<i aria-hidden="true"></i>${t("Kabar Kota")}`, "edition")}
 </div>
 <div class="venue well">
 <div class="window">${preview ? `<b class="preview">${t("Pratinjau")}</b>` : ""}</div>
 <h2>${venues[id].name} <span>${money(g.plan.price)} / ${language === "en" ? "cup" : "gelas"}</span></h2>
 <p class="local-info">${t("Sewa")} ${rentText(f.rent)} · ${history?.regulars?.length ? `<span class="regularKey" aria-hidden="true">★</span> ` : ""}${history?.regulars?.length ?? 0} ${language === "en" && history?.regulars?.length === 1 ? "regular" : t("langganan")}</p>
 ${forecastPanel(f)}
 <div class="meters">${[
   [
     t("Popularitas"),
     history?.popularity ?? 40,
     t(
       "Pelanggan yang puas menaikkan popularitas. Antrean dan stok habis berpengaruh sesuai porsi pelanggan yang batal. Popularitas turun paling banyak 2 poin per hari.",
     ),
   ],
   [t("Kepuasan"), score == null ? null : Math.round(score)],
 ]
   .map(
     ([title, n, hint]) =>
       `<div${hint ? ` title="${hint}"` : ""}>${title} <strong>${n == null ? "—" : n + "%"}</strong><progress max="100" value="${n ?? 0}"></progress></div>`,
   )
   .join("")}</div>
 </div>
 </aside>`;
}

// Each edition uses the same dated forecasts as Sewa. Browsing another
// day never changes the current day, location or random sequence.
function paper(date: number) {
  const week = g.day - (g.day % 7);
  // Rotate the lead across districts independently of the player's stall.
  const first = date % venueIds.length;
  const districts = [...venueIds.slice(first), ...venueIds.slice(0, first)];
  const articles = districts.flatMap((id) => {
    const story = localStory(id, date, g.seed);
    return story ? [{ id, ...story }] : [];
  });
  const sunday = date % 7 >= 5 ? " · " + t("Akhir pekan") : "";
  const weather = forecast("court", date, g.seed)
    .changes.map((c) => t(c.sky.weather).toLowerCase())
    .join(", " + t("lalu") + " ");
  modal(`<article class="gazette">
 <div class="mast">${t("KABAR KOTA")}</div>
 <div class="issue"><b>${dateLabel(date)}${sunday}</b><span>${t("Edisi pekan")} ${Math.floor(date / 7) + 1}</span></div>
 <div class="week">${weekdays
   .map((day, i) => {
     const d = week + i,
       sky = weatherAt(d, 0, g.seed);
     return `<button id="edition-${d}" aria-pressed="${date === d}" ${d === g.day ? 'aria-current="date"' : ""}>${t(day).slice(0, 3)} ${d + 1}<small>${t(sky.weather)}</small></button>`;
   })
   .join("")}</div>
 <div class="articles">${articles
   .map(
     (article, i) => `<section class="story ${i ? "" : "lead"}">
   <img alt="" src="${previews[article.id]}">
   <div><strong>${venues[article.id].name}</strong>
   <h2>${t(article.headline)}</h2>
   <p>${t(article.text)}</p>
   </div></section>`,
   )
   .join("")}</div>
 <div class="footnote"><b>${t("Prakiraan cuaca")}</b> <span>${language === "en" ? weather[0].toUpperCase() + weather.slice(1) + " this afternoon" : "Sore ini " + weather}.</span></div>
 </article>`);
}
function businessSummary() {
  const q = quote(g);
  return `<div class="totals">${row(t("Dibayar saat buka"), money(q.spend))}${row(t("Sisa uang"), money(g.cash - q.spend))}</div>`;
}
function rentPanel() {
  const sold = totalSold(g);
  return `<h1>${t("Sewa Lokasi")} <span>${language === "en" ? cups(sold) + " sold" : cups(sold) + " terjual"}</span></h1>
 <div class="locations ${current().ice < 0 ? "wet" : ""} ${view.motion ? "moving" : ""}">${venueIds
   .map((id) => {
     const place = venues[id];
     const f = outlook(g, id),
       n = ratings(f)[0];
     const locked = sold < place.unlock;
     const selected = id === g.plan.venue;
     return `<button id="rent-${id}" class="location ${selected ? "selected" : ""}" aria-pressed="${selected}">
   <i class="rent-art"><img alt="" src="${previews[id]}"></i>
   <span>${place.name}<small class="outlook">${bars(n)}${t(crowdLabels[n - 1])}${f.event ? `<i class="news-star" title="${t("Ada berita")}" aria-label="${t("Ada berita")}">★</i>` : ""}</small></span>
   <span>${rentText(f.rent)}<small>${locked ? t("Buka:") + " " + place.unlock + " " + t("gelas") : selected ? t("Dipilih") : t("Pilih")}</small></span></button>`;
   })
   .join("")}</div>
 <p>${view.preview ? t("Terkunci. Jual") + " " + (venues[view.preview].unlock - sold) + " " + t("gelas lagi. Lokasi saat ini:") + " " + venues[g.plan.venue].name + "." : t("★ Ada acara lokal. Baca Kabar Kota untuk jadwal sepekan.")}</p>${businessSummary()}`;
}
function upgradePanel() {
  const level = stallLevel(g);
  const name = [t("Gerobak"), t(equipment.large.name), t(equipment.kiosk.name)][
    level - 1
  ];
  const next = g.owned.includes("large") ? "kiosk" : "large";
  const pending = g.plan.buy.includes(next);
  const target = equipment[next];
  const upgrade = g.owned.includes("kiosk")
    ? `<small>${t("Konter cepat dengan asisten")}</small>`
    : button(
        "buy-" + next,
        (pending ? t("Batal") + " " : t("Naik ke") + " ") + t(target.name),
        (pending ? t("Batal") : t(target.name)) + " · " + money(target.price),
        pending ? "selected" : "primary",
      );
  return `<div class="cart-review"><div class="cart-picture"></div><div>
  <h1>${name} <span>Lv. ${level}/3</span></h1>
  <small>${t("Muat")} ${cups(dispenserCapacity(g))} · ${cups(60 / serviceMinutes(g))} / ${t("jam")}${pending ? " · " + t("Dibayar saat buka") : level < 3 ? " · Upgrade +10" : ""}</small>
  ${upgrade}</div></div>
 ${tools
   .map((id) => {
     const data = equipment[id];
     const owned = g.owned.includes(id);
     const pending = g.plan.buy.includes(id);
     return `<div class="product">${item(id)}<div>${t(data.name)} <strong>${money(data.price)}</strong><small>${t(data.description)}</small></div>
   ${button("buy-" + id, (pending ? t("Batal") + " " : t("Beli") + " ") + t(data.name), owned ? t("Dimiliki") : pending ? t("Batal") : t("Beli"), pending ? "selected" : "", owned)}</div>`;
   })
   .join("")}${businessSummary()}`;
}
function minutesLabel(minutes: number) {
  if (language === "en") return minutes + " min";
  return minutes + " menit";
}
function staffPanel() {
  const solo = serviceMinutes(g, false);
  const staffed = serviceMinutes(g, true);
  return `<h1>${t("Staf Harian")}</h1>
 <div class="product">${item("staff")}<div>${t("Asisten kasir")}<small>${money(wage)} / ${t("hari")}</small></div>
 ${button("hire", t("Asisten kasir"), g.plan.helper ? t("Batal") : t("Rekrut"), g.plan.helper ? "selected" : "")}</div>
 <p>${t("Asisten membantu menyerahkan minuman dan menerima pembayaran. Kontrak berakhir saat tutup.")}</p>
 <div>${row(t("Pelayanan per gelas"), minutesLabel(solo) + " → " + minutesLabel(staffed))}${row(t("Maksimum per jam"), cups(60 / serviceMinutes(g)))}${row(t("Upah hari ini"), money(g.plan.helper ? wage : 0))}</div>
 ${businessSummary()}`;
}
const tabs = {
  rent: ["Sewa", "map"],
  upgrade: ["Alat", "tools"],
  staff: ["Staf", "staff"],
  recipe: ["Resep", "price"],
  price: ["Harga", "coins"],
  shop: ["Belanja", "pack"],
  info: ["Biaya", "calculator"],
  yesterday: ["Hasil", "ledger"],
} as const;
let tab: keyof typeof tabs = "recipe";
let supply: Key = "tea";
function shopping(q: ReturnType<typeof quote>) {
  const units = {
    tea: t("porsi"),
    sugar: t("takar"),
    ice: t("takar"),
    cups: t("buah"),
  };
  const tabs = ingredients
    .map(
      (key) =>
        `<button id="supply-${key}" aria-pressed="${key === supply}">${item(key)}${t(names[key])}<small>${g.stock[key]} → ${q.stock[key]}</small></button>`,
    )
    .join("");
  const rows = sizes
    .map((size, index) => {
      const pack = bundle(supply, size);
      const count = packCount(g.plan, supply, size);
      const suffix = supply + (size === "small" ? "" : "-" + size);
      const label = t(names[supply]) + " " + t(pack.label);
      return `<div class="packRow">
    <div class="packArt" aria-hidden="true">${item(supply).repeat(index + 1)}</div>
    <div>${t(pack.label)} · ${pack.quantity} ${units[supply]}
    <small>${money(pack.price)} ${pack.discount ? "<strong>−" + pack.discount + "%</strong>" : ""}</small></div>
    <div class="stepper">${button("less-" + suffix, t("Kurangi") + " " + label, "−", "adjust", count === 0)}<b>${count}</b>${button("more-" + suffix, t("Tambah") + " " + label, "+", "adjust", count >= 100000)}</div>
    </div>`;
    })
    .join("");
  return `<div class="supplies">
    <h1>${t("Belanja Bahan")}<span>${t("Stok awal → akhir belanja")}</span></h1>
    <div class="bookTabs">${tabs}</div>
    <div class="packList">${rows}</div>
    <div class="orderSummary">
    ${row(t("Total bahan"), money(q.supplies))}
    ${row(t("Hemat grosir"), money(q.savings))}
    ${row(t("Kapasitas"), cups(q.max))}
    ${row(t("Sisa uang"), money(g.cash - q.spend))}
    </div>
    <small>${supply === "ice" ? t("Sisa es dibuang saat tutup.") : t("Sisa bahan disimpan untuk besok.")} ${t("Pembatas")} · ${q.bottleneck.split(" + ").map(t).join(" + ")}</small>
  </div>`;
}
function control(k: keyof typeof limits) {
  const n = g.plan[k];
  const [min, max] = k === "pots" ? [1, dispenserCapacity(g) / 10] : limits[k];
  const text =
    k === "price" ? money(n) : k === "pots" ? cups(n * 10) : String(n);
  const hint = {
    tea: t("porsi per teko"),
    sugar: t("takar per teko"),
    ice: t("takar per gelas"),
    pots: t("10 gelas per teko"),
    price: t("per gelas"),
  }[k];
  return `<div class="control">${item(k === "price" ? "coins" : k)}
  <div>${t(names[k])}<small>${hint}</small></div>
  <div class="stepper">${button("less-" + k, t("Kurangi") + " " + t(names[k]), "−", "adjust", n <= min)}<b>${text}</b>${button("more-" + k, t("Tambah") + " " + t(names[k]), "+", "adjust", n >= max)}</div></div>`;
}
function planningContent() {
  const q = quote(g);
  const capacity =
    row(t("Kapasitas"), cups(q.max)) +
    row(t("Pembatas"), q.bottleneck.split(" + ").map(t).join(" + "));
  const margin =
    row(t("Modal per gelas"), money(q.unit)) +
    row(t("Margin per gelas"), money(g.plan.price - q.unit));
  switch (tab) {
    case "rent":
      return rentPanel();
    case "upgrade":
      return upgradePanel();
    case "staff":
      return staffPanel();
    case "recipe":
      return `<h1>${t("Resep Es Teh")}</h1>
      <div class="controls">${control("tea")}${control("sugar")}${control("ice")}${control("pots")}</div>
      <div class="totals">${margin + capacity}</div>`;
    case "shop":
      return shopping(q);
    case "price":
      return `<h1>${t("Harga Jual")}</h1><p>${t("Harga berlaku sampai lapak tutup. Harga yang terlalu tinggi bisa membuat pembeli pergi.")}</p>
      ${control("price")}${margin}<h2>${t("Target Penjualan")}</h2>${targets(q)}`;
    case "info":
      return `<h1>${t("Biaya Hari Ini")}</h1>${ingredients.map((k) => row(t(names[k]) + " · " + (q.stock[k] - g.stock[k]), money(q.purchases[k]))).join("")}
    ${row(t("Sewa"), money(q.rent))}${row(t("Upah"), money(q.wages))}${row(t("Alat baru"), money(q.investment))}${row(t("Total biaya"), money(q.spend))}${row(t("Sisa uang"), money(g.cash - q.spend))}${targets(q)}`;
    case "yesterday":
      return g.reports.length
        ? receipt()
        : `<h1>${t("Hasil Usaha")}</h1><p>${t("Laporan pertama tersedia setelah lapak tutup.")}</p>`;
  }
}
function targets(q: ReturnType<typeof quote>) {
  return (
    row(
      t("Uang kembali"),
      q.recover > q.max ? t("Tidak tercapai") : cups(q.recover),
    ) +
    row(
      t("Impas usaha"),
      q.even === null ? t("Tidak tercapai") : cups(q.even),
    ) +
    `<p>${t("Estimasi dengan seduhan minimum, termasuk es yang tersisa. Kapasitas dihitung sebelum es mencair.")}</p>`
  );
}
function actions(primary: string) {
  return `<div class="actions">${button("mute", t("Suara"), icon(muted ? "silent" : "sound"), "audio")}${g.phase === "plan" ? `<small>Total ${money(quote(g).spend)}</small>` : ""}${button("menu", "Menu", "Menu")}${primary}</div>`;
}
function planning() {
  const q = quote(g);
  return `<section class="pad">
    <nav>${Object.entries(tabs)
      .map(([key, [label, picture]]) =>
        button(
          key,
          t(label),
          item(picture) + t(label),
          key === tab ? "selected" : "",
        ),
      )
      .join("")}</nav>
    <div class="well pane">${planningContent()}${q.error ? '<small role="alert">' + orderError(q.error) + "</small>" : ""}</div>
    ${actions(button("open", t("Buka Lapak"), t("Buka Lapak") + " " + icon("ArrowRight"), "primary", !!q.error || !!view.preview))}
  </section>`;
}
function trading() {
  const f = outlook(g);
  const starts = f.peaks;
  const next = starts.find((t) => t > g.tick);
  const busy = starts.some((t) => g.tick >= t && g.tick < t + f.duration);
  const notice =
    g.phase === "drain"
      ? t("Melayani antrean")
      : busy
        ? g.plan.venue === "court"
          ? t("Peluit! Pemain keluar")
          : t("Jam ramai")
        : next
          ? language === "en"
            ? `Rush in ${next - g.tick} min`
            : `Ramai ${next - g.tick} menit lagi`
          : starts.length
            ? t("Jam ramai selesai")
            : t("Pengunjung sepanjang sore");
  const reason = t(blocked(g));
  const sold = g.events.filter((e) => e.type === "sold").length;
  const lost = g.events.filter(
    (e) => e.type === "left" || e.reason === "price" || e.reason === "rival",
  ).length;
  return `<section class="pad live">
    <div class="well performance"><h1>${t("Penjualan")} <span>${view.paused ? (language === "en" ? "Paused" : "Jeda") : speed + "×"}</span></h1>
    ${row(t("Terjual"), cups(sold))}${row(t("Pendapatan"), money(sold * g.plan.price))}
    ${row(t("Antrean"), people(g.queue.length))}${row(t("Pergi tanpa membeli"), people(lost))}</div>
    <div class="well pane"><h2>${t("Lapak Hari Ini")} <span>${(g.plan.helper ? t("Asisten") : t("Sendiri")) + " · " + minutesLabel(serviceMinutes(g))}</span></h2>
    ${row(language === "en" ? "Price per cup" : "Harga jual", money(g.plan.price))}
    <div class="line">${t("Resep")} <span class="mix">${item("tea")}${g.plan.tea}${item("sugar")}${g.plan.sugar}${item("ice")}${g.plan.ice}</span></div>
    <div class="notice">${icon("Clock3")}${notice}</div>
    <div class="brew">${item("pots")}<div>${language === "en" ? cups(servings(g)) + " left" : "Sisa " + cups(servings(g))}<progress max="${dispenserCapacity(g)}" value="${servings(g)}"></progress></div>
    ${button("brew", t("Seduh 10"), g.readyAt !== null ? t("Seduh") + " " + (g.readyAt - g.tick + 1) + " " + t("mnt") : reason || t("Seduh 10"), "primary", !!reason)}
    ${button("auto", t("Otomatis"), "Auto " + (g.auto ? "✓" : "×"), g.auto ? "selected" : "", g.phase === "drain")}</div>
    <footer>${button("pause", view.paused ? t("Lanjut") : t("Jeda"), icon(view.paused ? "Play" : "Pause"))}${[1, 2, 4].map((n) => button("speed" + n, n + "×", n + "×", n === speed ? "selected" : "")).join("")}${button("finish", t("Selesaikan"), t("Selesai"))}</footer>
    </div>${actions(button("log", t("Catatan"), icon("ScrollText") + " " + t("Catatan")))}
  </section>`;
}
type DailyReport = Game["reports"][number];
function resetReport() {
  reportDay = -1;
  reportPage = "daily";
  graphGroup = "finance";
  graphDay = -1;
}
const visitors = (r: DailyReport) =>
  Object.values(r.counts).reduce((sum, n) => sum + n, 0);
function customerDetails(r: DailyReport) {
  const total = visitors(r);
  return (
    '<div class="breakdown">' +
    row(t("Pejalan kaki"), total) +
    row(t("Berminat"), total - r.counts.pass) +
    row(t("Langganan kembali"), r.returning ?? 0) +
    Object.entries(r.counts)
      .map(([k, n]) => row(t(reasons[k] ?? "Terjual"), n))
      .join("") +
    row(t("Sisa teh / es"), r.leftTea + " / " + r.leftIce) +
    row(t("Es mencair"), r.melt) +
    row(t("Antrean terpanjang"), r.peak) +
    row(
      t("Stok habis"),
      r.first === undefined ? "—" : venueTime(r.first, r.venue),
    ) +
    '</div><div class="reactions">' +
    Object.entries(r.reactions)
      .map(([k, n]) => row(t(k), n))
      .join("") +
    "</div>"
  );
}
function overview(r: DailyReport) {
  const interested = visitors(r) - r.counts.pass;
  const missed = interested - r.sold;
  return `<div class="bookTotals">
    <div>${t("Terjual")}<strong>${cups(r.sold)}</strong></div>
    <div>${t("Omzet")}<strong>${money(r.revenue)}</strong></div>
    <div>${t("Laba usaha")}<strong class="${r.profit < 0 ? "loss" : ""}">${money(r.profit)}</strong></div>
  </div>
  ${row(t("Uang akhir"), money(r.cash))}
  ${row(t("Kepuasan"), r.satisfaction === null ? "—" : Math.round(r.satisfaction) + "%")}
  ${row(t("Popularitas"), r.popularity + "/100 (" + (r.change > 0 ? "+" : "") + r.change + ")")}
  <div class="conversion">
    ${row(t("Berminat"), people(interested))}
    ${
      interested
        ? `<div class="flowbar" aria-hidden="true"><i style="width:${(100 * r.sold) / interested}%"></i></div>
    <div class="flowLegend"><span>${r.sold} ${t("membeli")}</span><span>${missed} ${t("batal membeli")}</span></div>`
        : ""
    }
  </div>
  <p>${advice(r.advice)}</p>`;
}
function profitSheet(day: number) {
  const history = g.reports.slice(0, day + 1);
  const best = history.reduce((a, b) => (b.profit > a.profit ? b : a));
  const columns = [history[day], history[day - 1], best];
  function entry(
    label: string,
    value: (r: DailyReport) => number,
    total = false,
    percent = false,
  ) {
    return `<tr class="${total ? "subtotal" : ""}"><th>${label}</th>${columns
      .map((r) => {
        if (!r || (percent && !r.revenue)) return "<td>—</td>";
        const n = value(r);
        return `<td class="${n < 0 ? "loss" : ""}">${percent ? ((100 * n) / r.revenue).toFixed(1).replace(".", language === "en" ? "." : ",") + "%" : money(n)}</td>`;
      })
      .join("")}</tr>`;
  }
  const gross = (r: DailyReport) => r.revenue - r.soldCost - r.waste;
  return `<table class="profits"><thead><tr><th>${t("Laba rugi")}</th><th>${t("Hari")} ${day + 1}</th><th>${day ? t("Hari") + " " + day : t("Kemarin")}</th><th>${t("Terbaik")} · ${history.indexOf(best) + 1}</th></tr></thead>
    <tbody>${entry(t("Omzet"), (r) => r.revenue)}
    ${entry(t("Biaya bahan"), (r) => r.soldCost)}
    ${entry(t("Terbuang"), (r) => r.waste)}
    ${entry(t("Laba kotor"), gross, true)}
    ${entry(t("Margin kotor"), gross, false, true)}
    ${entry(t("Sewa"), (r) => r.rent)}
    ${entry(t("Upah"), (r) => r.wages)}
    ${entry(t("Total beban"), (r) => r.rent + r.wages, true)}
    ${entry(t("Laba usaha"), (r) => r.profit, true)}
    ${entry(t("Margin usaha"), (r) => r.profit, false, true)}</tbody></table>`;
}
function balanceSheet(r: DailyReport) {
  return `<h3>${t("Aset")}</h3>
    ${row(t("Kas"), money(r.cash))}
    ${row(t("Persediaan"), money(r.stockValue))}
    ${row(t("Lapak dan alat"), money(r.assets - r.cash - r.stockValue))}
    ${row(t("Total aset"), money(r.assets))}
    <h3>${t("Ekuitas")}</h3>
    ${row(t("Modal awal"), money(startingCapital))}
    ${row(t("Akumulasi laba rugi"), money(r.equity - startingCapital))}
    ${row(t("Total ekuitas"), money(r.equity))}
    <p>${t("Pembelian alat")} · ${money(r.investment)}</p>`;
}
function graphData(day: number) {
  const from = Math.max(0, day - 6);
  const reports = g.reports.slice(from, day + 1);
  const finance = graphGroup === "finance";
  const series = finance
    ? [
        {
          label: t("Omzet"),
          color: "#ffde77",
          values: reports.map((r) => r.revenue),
        },
        {
          label: t("Laba"),
          color: "#8eecb9",
          values: reports.map((r) => r.profit),
        },
      ]
    : [
        {
          label: t("Pejalan"),
          color: "#ffde77",
          values: reports.map(visitors),
        },
        {
          label: t("Gelas"),
          color: "#8eecb9",
          values: reports.map((r) => r.sold),
        },
      ];
  const values = series.flatMap((line) => line.values);
  const min = Math.min(0, ...values);
  const max = Math.max(0, ...values);
  const magnitude = Math.pow(
    10,
    Math.floor(Math.log10(Math.max(1, (max - min) / 4))),
  );
  const step =
    [1, 2, 5, 10].map((n) => n * magnitude).find((n) => n >= (max - min) / 4) ??
    1;
  const low = Math.floor(min / step) * step;
  const high = Math.max(step, Math.ceil(max / step) * step);
  const ticks = Array.from(
    { length: (high - low) / step + 1 },
    (_, i) => high - i * step,
  );
  const index =
    graphDay >= from && graphDay <= day ? graphDay - from : day - from;
  return {
    from,
    series,
    finance,
    low,
    high,
    ticks,
    index,
    count: reports.length,
  };
}
function graph(day: number) {
  const { from, series, finance, ticks, index, count } = graphData(day);
  const format = (n: number) => (finance ? money(n) : String(n));
  return `<div class="graphKeys" role="group" aria-label="${t("Grafik")}">
    <button id="metric-finance" aria-pressed="${finance}" class="${finance ? "selected" : ""}">${t("Keuangan")}</button>
    <button id="metric-customers" aria-pressed="${!finance}" class="${!finance ? "selected" : ""}">${t("Pelanggan")}</button>
  </div>
  <div class="chartLegend" aria-live="polite">
    <span>${t("Hari")} ${from + index + 1}</span>
    ${series.map((line) => `<span style="--series:${line.color}"><i aria-hidden="true"></i>${line.label} <strong>${format(line.values[index])}</strong></span>`).join("")}
  </div>
  <div class="historyPlot">
    <div class="chartAxis" aria-hidden="true">${ticks.map((n) => `<span>${format(n)}</span>`).join("")}</div>
    <div class="chartSurface">
      <canvas id="history-lines" width="680" height="330" aria-hidden="true"></canvas>
      <div class="chartTooltip" aria-hidden="true" hidden></div>
    </div>
    <div class="chartDays" style="--days:${count}">
      ${Array.from({ length: count }, (_, i) => {
        const number = from + i + 1;
        const summary = series
          .map((line) => line.label + " " + format(line.values[i]))
          .join(", ");
        return `<button id="plot-${number - 1}" aria-label="${t("Hari")} ${number}, ${summary}" aria-pressed="${i === index}" title="${summary}">${number}</button>`;
      }).join("")}
    </div>
  </div>`;
}
function drawGraph(canvas: HTMLCanvasElement, day: number) {
  const brush = canvas.getContext("2d");
  if (!brush) return;
  const { series, low, high, ticks, count, index, from, finance } =
    graphData(day);
  const { width, height } = canvas;
  const inset = 6;
  const x = (i: number) => (width * (i + 0.5)) / count;
  const y = (value: number) =>
    inset + ((height - inset * 2) * (high - value)) / (high - low);
  for (const tick of ticks) {
    brush.strokeStyle = tick === 0 ? "#87bda2" : "#2b604d";
    brush.lineWidth = tick === 0 ? 2 : 1;
    brush.beginPath();
    brush.moveTo(0, y(tick));
    brush.lineTo(width, y(tick));
    brush.stroke();
  }
  for (let i = 0; i < count; i++) {
    brush.strokeStyle = i === index ? "#5f9f7d" : "#2b604d";
    brush.lineWidth = i === index ? 2 : 1;
    brush.beginPath();
    brush.moveTo(x(i), inset);
    brush.lineTo(x(i), height - inset);
    brush.stroke();
  }
  for (const line of series) {
    brush.strokeStyle = line.color;
    brush.fillStyle = line.color;
    brush.lineWidth = 4;
    brush.lineJoin = "round";
    brush.beginPath();
    line.values.forEach((value, i) => {
      if (i === 0) brush.moveTo(x(i), y(value));
      else brush.lineTo(x(i), y(value));
    });
    brush.stroke();
    line.values.forEach((value, i) => {
      const size = i === index ? 12 : 8;
      brush.fillRect(x(i) - size / 2, y(value) - size / 2, size, size);
    });
  }
  const tooltip =
    canvas.parentElement!.querySelector<HTMLElement>(".chartTooltip")!;
  const points = series.flatMap((line) =>
    line.values.map((value, i) => ({
      x: x(i) / width,
      y: y(value) / height,
      day: from + i + 1,
      label: line.label,
      color: line.color,
      value: finance ? money(value) : String(value),
    })),
  );

  function hideTooltip() {
    tooltip.hidden = true;
    canvas.style.cursor = "";
  }
  canvas.addEventListener("pointermove", (event) => {
    if (event.pointerType === "touch") return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    const nearby = points
      .map((point) => ({
        point,
        distance: Math.hypot(
          left + point.x * width - event.clientX,
          top + point.y * height - event.clientY,
        ),
      }))
      .sort((a, b) => a.distance - b.distance);
    const hit = nearby[0];
    if (!hit || hit.distance > 12) {
      hideTooltip();
      return;
    }
    const anchor = hit.point;
    const overlapping = points.filter(
      (point) =>
        point.day === anchor.day && Math.abs(point.y - anchor.y) * height <= 6,
    );

    const heading = document.createElement("b");
    heading.textContent = t("Hari") + " " + anchor.day;
    tooltip.replaceChildren(heading);
    for (const point of overlapping) {
      const label = document.createElement("span");
      label.style.color = point.color;
      label.textContent = point.label + " " + point.value;
      tooltip.append(label);
    }
    tooltip.hidden = false;
    const gap = 9;
    const px = anchor.x * width;
    const py = anchor.y * height;
    tooltip.style.left =
      Math.max(
        0,
        Math.min(px - tooltip.offsetWidth / 2, width - tooltip.offsetWidth),
      ) + "px";
    tooltip.style.top =
      (py >= tooltip.offsetHeight + gap
        ? py - tooltip.offsetHeight - gap
        : py + gap) + "px";
    canvas.style.cursor = "crosshair";
  });
  canvas.addEventListener("pointerleave", hideTooltip);
  canvas.addEventListener("pointercancel", hideTooltip);
}
function receipt() {
  const day = reportDay < 0 ? g.reports.length - 1 : reportDay;
  const r = g.reports[day];
  const pages = [
    ["daily", t("Ringkas"), "cups"],
    ["detail", t("Rincian"), "staff"],
    ["trend", t("Grafik"), "calculator"],
    ["profit", t("Laba rugi"), "coins"],
    ["balance", t("Neraca"), "ledger"],
  ] as const;
  let body;
  switch (reportPage) {
    case "detail":
      body = customerDetails(r);
      break;
    case "profit":
      body = profitSheet(day);
      break;
    case "balance":
      body = balanceSheet(r);
      break;
    case "trend":
      body = graph(day);
      break;
    default:
      body = overview(r);
  }
  return `<div class="daybook">
    <div class="bookDate">${button("date-" + (day - 1), t("Hari sebelumnya"), "‹", "", day === 0)}
    <h1>${t("Hari")} ${day + 1} · ${venues[r.venue].name}</h1>
    ${button("date-" + (day + 1), t("Hari sesudahnya"), "›", "", day === g.reports.length - 1)}</div>
    <div class="bookTabs">${pages.map(([id, label, picture]) => `<button id="${id === "detail" ? id : "book-" + id}" aria-pressed="${reportPage === id}">${item(picture)}${label}</button>`).join("")}</div>
    <div class="bookPage">${body}</div></div>`;
}
function render() {
  const focus = document.activeElement?.id;
  root.innerHTML =
    header() +
    locationPanel() +
    (g.phase === "plan"
      ? planning()
      : live()
        ? trading()
        : `<section class="pad receipt"><div class="well pane">${receipt()}</div>${actions(button("next", g.day === campaignDays - 1 ? t("Lanjut bermain") : t("Hari berikutnya"), undefined, "primary"))}</section>`) +
    (warning ? "<mark>" + t(warning) + "</mark>" : "");
  const chart = root.querySelector<HTMLCanvasElement>("#history-lines");
  if (chart) drawGraph(chart, reportDay < 0 ? g.reports.length - 1 : reportDay);
  root.querySelector(".window")!.append(streetElement);
  cartCanvas.setAttribute("aria-label", t("Gerobak es teh dan peralatan"));
  root.querySelector(".cart-picture")?.append(cartCanvas);
  if (focus && !dialog.open)
    document.getElementById(focus)?.focus({ preventScroll: true });
}
function modal(html: string) {
  if (live()) {
    view.paused = true;
    save(g);
  }
  dialog.innerHTML =
    button("close", t("Tutup"), icon("X"), "square close") + html;
  if (!dialog.open) dialog.showModal();
}
function menu() {
  modal(
    `<h1>Tehcoon</h1>${button("resume", t("Lanjutkan"), undefined, "green")}${button("language", language === "id" ? "English" : "Bahasa Indonesia")}${button("menuSound", t("Suara"), muted ? t("Suara mati") : t("Suara aktif"))}${button("motion", t("Gerakan"), view.motion ? t("Gerakan penuh") : t("Gerakan minimal"))}${button("showDebug", "Debug", "Debug · D")}${button("export", t("Ekspor simpanan"))}${button("newBusiness", t("Usaha baru"))}`,
  );
}
function logbook() {
  const labels: Record<string, string> = {
    visitorArrived: t("Datang"),
    joinedQueue: t("Masuk antrean"),
    brewStarted: t("Mulai seduh"),
    brewReady: t("Teh siap"),
    sold: t("Terjual"),
    serviceStarted: t("Dilayani"),
    melted: t("Es mencair"),
    purchase: language === "en" ? "Purchase" : "Belanja",
    declined: t("Batal"),
    left: t("Pergi"),
  };
  modal(
    `<h1>${t("Catatan")}</h1>` +
      g.events
        .slice()
        .reverse()
        .map((e) =>
          row(
            venueTime(e.tick, g.plan.venue) +
              " " +
              labels[e.type] +
              (e.id >= 0 ? " #" + (e.id + 1) : ""),
            e.type === "purchase"
              ? t(e.reason) + " " + money(-e.amount)
              : t(reasons[e.reason] ?? e.reason) || e.amount,
          ),
        )
        .join(""),
  );
}
document.addEventListener("click", (event) => {
  const id = (event.target as Element).closest("button")?.id;
  if (!id) return;
  if (!muted) unlock();
  const [action, k, size = "small"] = id.split("-");
  if (action === "paper" || action === "edition") {
    if (action === "paper" && live() && !view.paused)
      dialog.addEventListener(
        "close",
        () => {
          view.paused = false;
          render();
        },
        { once: true },
      );
    paper(action === "paper" ? g.day : Number(k));
    return;
  }
  if (action in tabs || action === "reset") view.preview = undefined;
  switch (action) {
    case "rent":
      tab = "rent";
      view.preview =
        k && !selectVenue(g, k as Venue) ? (k as Venue) : undefined;
      break;
    case "hire":
      g.plan.helper = !g.plan.helper;
      break;
    case "buy": {
      const key = k as Upgrade;
      if (g.owned.includes(key)) break;
      if (g.plan.buy.includes(key)) {
        g.plan.buy = g.plan.buy.filter((id) => id !== key);
        g.plan.pots = Math.min(g.plan.pots, dispenserCapacity(g) / 10);
      } else g.plan.buy.push(key);
      break;
    }
    case "supply":
      supply = k as Key;
      break;
    case "more":
    case "less": {
      const delta = action === "more" ? 1 : -1;
      if (tab === "shop") adjustOrder(g.plan, k as Key, size as Size, delta);
      else {
        const key = k as keyof typeof limits;
        g.plan[key] += delta * (limits[key][2] ?? 1);
      }
      break;
    }
    case "staff":
    case "upgrade":
    case "shop":
    case "price":
    case "info":
    case "yesterday":
    case "recipe":
      tab = action;
      break;
    case "open":
      if (act(g, "open")) {
        resetReport();
        view.paused = false;
        elapsed = 0;
        speed = 1;
        if (!muted) sound([900, 1300]);
      }
      break;
    case "auto":
    case "brew":
      act(g, action);
      break;
    case "pause":
      view.paused = !view.paused;
      break;
    case "finish":
      finish(g);
      if (!muted) sound([660, 523, 392]);
      break;
    case "detail":
      reportPage = "detail";
      break;
    case "book":
      reportPage = k;
      break;
    case "date":
      reportDay = Number(k);
      graphDay = -1;
      break;
    case "metric":
      graphGroup = k;
      break;
    case "plot":
      graphDay = Number(k);
      break;
    case "next":
      act(g, "next");
      resetReport();
      tab = "recipe";
      break;
    case "log":
      logbook();
      break;
    case "showDebug":
      dialog.close();
      debug.open();
      return;
    case "menu":
      menu();
      break;
    case "language":
      switchLanguage();
      document.documentElement.lang = language;
      debug.translate();
      menu();
      document.getElementById("language")?.focus();
      render();
      return;
    case "motion":
      view.motion = !view.motion;
      try {
        localStorage.setItem("teh-motion", String(view.motion));
      } catch {}
      menu();
      break;
    case "menuSound":
    case "mute":
      muted = !muted;
      try {
        localStorage.setItem("teh-mute", String(muted));
      } catch {}
      if (dialog.open) menu();
      break;
    case "export": {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(g)]));
      a.download = "tehcoon.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 500);
      break;
    }
    case "newBusiness":
      modal(
        `<h1>${t("Mulai lagi?")}</h1><p>${t("Simpanan lama akan diganti.")}</p>` +
          button("reset", t("Mulai dari awal")),
      );
      break;
    case "reset":
      supply = "tea";
      g = fresh();
      view.game = g;
      resetReport();
      tab = "recipe";
      dialog.close();
      break;
    case "resume":
      view.paused = false;
      dialog.close();
      break;
    case "close":
      dialog.close();
      break;
    default:
      if (id.startsWith("speed")) speed = Number(id.slice(-1));
  }
  save(g);
  render();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && live()) {
    view.paused = true;
    save(g);
    render();
  }
});
let last = performance.now();
function frame(now: number) {
  if (!view.paused && live()) {
    elapsed += Math.min(500, now - last) * speed;
    while (elapsed >= 500 && live()) {
      elapsed -= 500;
      const length = g.events.length;
      step(g);
      if (!muted) {
        if (outlook(g).peaks.some((t) => g.tick === t - 15 || g.tick === t))
          sound([1568, 1760, 1760]);
        for (const e of g.events.slice(length)) {
          if (e.type === "sold") sound([988, 1318]);
          if (e.type === "serviceStarted") sound([1600, 1200, 300, 280, 260]);
          if (e.type === "dayClosed") sound([660, 523, 392]);
        }
      }
      if (g.tick % 10 === 0 || !live()) save(g);
      render();
    }
    view.fraction = elapsed / 500;
  }
  last = now;
  requestAnimationFrame(frame);
}
render();
if (live() || g.phase === "report" || g.last > 0) menu();
requestAnimationFrame(frame);
