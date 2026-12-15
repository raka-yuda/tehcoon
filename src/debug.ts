import { t } from "./language";
import type { Venue } from "./content";
import { icon } from "./icons";

export function createDebugPanel(street: HTMLElement) {
  const params = new URLSearchParams(location.search);
  const settings = {
    grid: params.get("grid") === "1",
    opacity: 65,
    bounds: true,
    fountain: false,
    routes: false,
    rain: false,
    stall: true,
    walkers: true,
    revision: 0,
  };
  const panel = document.createElement("details");
  panel.id = "debug";
  panel.open = params.get("debug") === "1";
  const controls = [
    "grid",
    "bounds",
    "stall",
    "walkers",
    "fountain",
    "routes",
    "rain",
  ] as const;
  const toggle = (key: (typeof controls)[number], label: string) =>
    `<label><span data-label="${label}"></span><input id="debug-${key}" type="checkbox" role="switch" ${settings[key] ? "checked" : ""}></label>`;
  panel.innerHTML = `
    <summary aria-label="Debug" aria-keyshortcuts="D" title="Debug (D)">
      <i aria-hidden="true"></i>Debug <kbd>D</kbd><span>${icon("X")}</span>
    </summary>
    <div class="debug-body">
      <div class="debug-section">
        ${toggle("grid", "Grid isometrik")}
        <fieldset>
          <label><span data-label="Opasitas"></span> <output id="debug-percent" for="debug-opacity"></output>
            <input aria-label="Opasitas grid" id="debug-opacity" type="range" min="10" max="100" step="5" value="65">
          </label>
          ${toggle("bounds", "Batas lapak")}
        </fieldset>
        <div id="park-guide" hidden>${toggle("fountain", "Elips kolam")}</div>
        <div id="kampung-guide" hidden>${toggle("routes", "Rute warga")}</div>
      </div>
      <div class="debug-section">
        ${toggle("stall", "Lapak & staf")}
        ${toggle("walkers", "Pejalan kaki")}
        ${toggle("rain", "Simulasi hujan")}
      </div>
      <div class="debug-position">
        <small><span data-label="Kursor"></span> · 800 × 640 px</small>
        <output id="debug-xy">X —   Y —</output>
      </div>
      <button type="button" id="debug-reset" data-label="Atur ulang"></button>
    </div>`;
  document.body.append(panel);
  // Debug controls live outside the game UI, which is redrawn on every tick.
  panel.addEventListener("click", (event) => event.stopPropagation());
  const input = (name: string) =>
    panel.querySelector<HTMLInputElement>("#debug-" + name)!;
  const percent = panel.querySelector<HTMLOutputElement>("#debug-percent")!;
  const xy = panel.querySelector<HTMLOutputElement>("#debug-xy")!;
  const parkGuide = panel.querySelector<HTMLElement>("#park-guide")!;
  const kampungGuide = panel.querySelector<HTMLElement>("#kampung-guide")!;
  function apply() {
    for (const key of controls) settings[key] = input(key).checked;
    settings.opacity = input("opacity").valueAsNumber;
    percent.value = settings.opacity + "%";
    input("opacity").disabled =
      !settings.grid &&
      (parkGuide.hidden || !settings.fountain) &&
      (kampungGuide.hidden || !settings.routes);
    input("bounds").disabled = !settings.grid;
    settings.revision++;
  }
  panel.addEventListener("input", apply);
  panel.querySelector("#debug-reset")!.addEventListener("click", () => {
    for (const key of controls)
      input(key).checked = !["grid", "fountain", "routes", "rain"].includes(
        key,
      );
    input("opacity").value = "65";
    apply();
  });
  apply();

  street.addEventListener("pointermove", (event) => {
    if (!panel.open) return;
    const { left, top, width, height } = street.getBoundingClientRect();
    const x = Math.floor(((event.clientX - left) * 800) / width);
    const y = Math.floor(((event.clientY - top) * 640) / height);
    xy.value = `X ${x}   Y ${y}`;
  });
  const summary = panel.querySelector("summary")!;
  function open() {
    panel.open = true;
    summary.focus({ preventScroll: true });
  }
  document.addEventListener("keydown", (event) => {
    if (
      event.repeat ||
      event.ctrlKey ||
      event.altKey ||
      event.metaKey ||
      document.querySelector("dialog[open]")
    )
      return;
    if (event.key.toLowerCase() === "d") panel.open = !panel.open;
    if (event.key === "Escape" && panel.open) panel.open = false;
  });
  function showVenueGuides(venue: Venue) {
    parkGuide.hidden = venue !== "park";
    kampungGuide.hidden = venue !== "kampung";
    apply();
  }
  function translate() {
    panel.querySelectorAll<HTMLElement>("[data-label]").forEach((node) => {
      node.textContent = t(node.dataset.label!);
    });
    input("opacity").setAttribute("aria-label", t("Opasitas grid"));
    settings.revision++;
  }
  translate();
  return { settings, open, showVenueGuides, translate };
}
export type DebugPanel = ReturnType<typeof createDebugPanel>;
