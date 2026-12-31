import { createTour, type TourOptions, type Side } from "../dist/index.js";
const el = (id: string) => document.getElementById(id)!;
const field = (id: string) => (el(id) as HTMLInputElement).value;
let framework = "React";
// The Persian home page has the same demo.
const fa = document.documentElement.lang === "fa";
const t = (english: string, persian: string) => (fa ? persian : english);
const map = document.querySelector<HTMLElement>(".map")!;
map.insertAdjacentHTML(
  "afterbegin",
  '<svg aria-hidden="true" class="path" viewBox="0 0 100 100" preserveAspectRatio="none"><path id="line" stroke="white" fill="none" stroke-width="2.8" stroke-linejoin="round"/><path id="blue" stroke="#2856ca" fill="none" stroke-width="1.45" stroke-linejoin="round"/><circle cx="24" cy="65" r="2" fill="#2856ca" stroke="white" stroke-width=".7"/></svg>',
);
const path = document.querySelector<SVGElement>(".path")!;
function select(i: number) {
  el("place").textContent = i
    ? t("Botanic Gardens", "باغ گیاه‌شناسی")
    : t("Harbor Museum", "موزه‌ی بندر");
  el("distance").textContent = i
    ? t("7 min walk · 520 m", "۷ دقیقه پیاده · ۵۲۰ متر")
    : t("12 min walk · 900 m", "۱۲ دقیقه پیاده · ۹۰۰ متر");
  el("pin").style.left = i ? "34%" : "68%";
  el("pin").style.top = i ? "54%" : "48%";
  for (const id of ["line", "blue"])
    el(id).setAttribute(
      "d",
      i ? "M24 65 21 59 34 54" : "M24 65 39 57 43 65 59 57 56 50 66 44 68 48",
    );
  el("places").hidden = true;
  el("search").setAttribute("aria-expanded", "false");
  refresh();
}
const saved = new Set<string>();
function refresh() {
  const on = saved.has(el("place").innerText);
  el("save").innerText = on ? t("Saved", "ذخیره شد") : t("Save", "ذخیره");
  el("save").setAttribute("aria-pressed", String(on));
}
let timer = 0;
function notify(message: string) {
  const out = document.querySelector("output")!;
  out.textContent = message;
  clearTimeout(timer);
  timer = window.setTimeout(() => (out.textContent = ""), 2600);
}
select(0);
el("search").onclick = () => {
  el("places").hidden = !el("places").hidden;
  el("search").setAttribute("aria-expanded", String(!el("places").hidden));
};
el("places")
  .querySelectorAll("button")
  .forEach((b, i) => (b.onclick = () => select(i)));
el("pin").onclick = () => notify(el("place").innerText);
el("route").onclick = () => {
  const visible = path.style.display === "none";
  path.style.display = visible ? "" : "none";
  el("route").setAttribute("aria-pressed", String(visible));
};
el("save").onclick = () => {
  const name = el("place").innerText;
  if (saved.has(name)) saved.delete(name);
  else saved.add(name);
  refresh();
};
function config(): TourOptions {
  const rtl = field("dir") === "rtl";
  const side = field("side") as Side;
  return {
    dir: rtl ? "rtl" : "ltr",
    padding: Number(field("pad")),
    theme: { accent: field("color") },
    ...(rtl
      ? {
          labels: {
            back: "قبلی",
            next: "بعدی",
            finish: "پایان",
            skip: "رد کردن",
            close: "بستن",
            interact: "برای ادامه روی بخش مشخص‌شده بزن.",
          },
        }
      : {}),
    steps: [
      {
        target: "#search",
        title: rtl ? "مقصدت را پیدا کن" : "Find your destination",
        body: rtl
          ? "موزه یا باغ گیاه‌شناسی را از فهرست انتخاب کن."
          : "Open the list to choose the museum or the gardens.",
      },
      {
        target: "#route",
        title: rtl ? "مسیر پیاده‌روی" : "Follow the blue line",
        body: rtl
          ? "با این دکمه مسیر را روی نقشه ببین یا پنهان کن."
          : "Use this button to show or hide your walking route.",
      },
      {
        target: "#save",
        title: rtl ? "ذخیره برای بعد" : "Keep it for later",
        body: rtl
          ? "مقصدت را ذخیره کن."
          : "Save this stop. Choose Saved again to remove it.",
      },
    ].map((step) => ({
      ...step,
      side: side || undefined,
      advanceOnClick: (el("click-" + step.target.slice(1)) as HTMLInputElement)
        .checked,
    })),
  };
}
function update() {
  const plain = framework === "JavaScript",
    vue = framework === "Vue";
  const entry = plain ? "" : "/" + framework.toLowerCase();
  const method = plain ? "createTour" : "useTour";
  el("code").textContent =
    "import { " +
    method +
    " } from '@spirket/tour" +
    entry +
    "'\nimport '@spirket/tour/style.css'\n\n" +
    (plain ? "" : vue ? "// In setup()\n" : "// Inside your component\n") +
    "const tour = " +
    method +
    "(" +
    JSON.stringify(config(), null, 2) +
    ")\n\n" +
    (plain
      ? "tour.start()"
      : vue
        ? '// <button @click="tour.start()">Start</button>'
        : "// <button onClick={() => tour.start()}>Start</button>");
}
let cleanup: (() => void) | undefined;
async function start() {
  cleanup?.();
  el("places").hidden = true;
  el("search").setAttribute("aria-expanded", "false");
  const opts = config();
  opts.onEnd = (r) => {
    if (r === "finish")
      notify(opts.dir === "rtl" ? "راهنما تمام شد" : "Tour complete");
  };
  if (framework === "React")
    cleanup = (await import("./react.js")).launch(opts);
  else if (framework === "Vue")
    cleanup = (await import("./vue.js")).launch(opts);
  else {
    const t = createTour(opts);
    cleanup = t.destroy;
    await t.start();
  }
}
document
  .querySelectorAll<HTMLButtonElement>(".start")
  .forEach((b) => (b.onclick = start));
for (const group of [".picker", "#managers"]) {
  const buttons = document.querySelectorAll<HTMLButtonElement>(
    group + " button",
  );
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        buttons.forEach((item) =>
          item.setAttribute("aria-pressed", String(item === b)),
        );
        if (group === ".picker") {
          framework = b.innerText;
          update();
        } else {
          const pm = b.innerText.toLowerCase();
          el("command").innerText =
            pm + (pm === "npm" ? " install" : " add") + " @spirket/tour";
        }
      }),
  );
}
el("play").oninput = update;
el("reset").onclick = () => {
  document
    .querySelectorAll<HTMLSelectElement>("#play select")
    .forEach((s) => (s.selectedIndex = 0));
  document
    .querySelectorAll<HTMLInputElement>("#play input")
    .forEach((s) =>
      s.type === "checkbox"
        ? (s.checked = s.defaultChecked)
        : (s.value = s.defaultValue),
    );
  document.querySelector<HTMLButtonElement>(".picker button")!.click();
};
el("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(el("code").textContent!);
    el("copy").innerText = t("Copied", "کپی شد");
  } catch {
    const range = document.createRange();
    range.selectNodeContents(el("code"));
    window.getSelection()?.removeAllRanges();
    window.getSelection()?.addRange(range);
    el("copy").innerText = t("Selected", "انتخاب شد");
  }
  setTimeout(() => (el("copy").innerText = t("Copy", "کپی")), 1500);
};
update();
