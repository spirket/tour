import { place, clamp } from "./place.js";
import type { Side } from "./place.js";
export type { Side };
export type Step = {
  target?: string | Element | (() => Element | null | undefined);
  title: string;
  body?: string;
  side?: Side;
  advanceOnClick?: boolean;
  /** Skip this step when it returns false. */
  when?: () => boolean;
  before?: (signal: AbortSignal) => void | Promise<void>;
};
export type EndReason =
  "finish" | "skip" | "dismiss" | "missing" | "error" | "destroy";
export type Labels = {
  back: string;
  next: string;
  finish: string;
  skip: string;
  close: string;
  interact?: string;
  progress: (step: number, total: number) => string;
};
export interface TourOptions {
  steps: readonly Step[];
  dir?: "ltr" | "rtl";
  labels?: Partial<Labels>;
  padding?: number;
  waitMs?: number;
  theme?: {
    accent?: string;
    background?: string;
    color?: string;
    overlay?: string;
    radius?: string;
  };
  storageKey?: string;
  onShow?: (index: number, step: Step) => void;
  onEnd?: (reason: EndReason, index: number) => void;
}
export interface Tour {
  start: (index?: number) => Promise<boolean>;
  resume: () => Promise<boolean>;
  goTo: (index: number) => Promise<boolean>;
  next: () => Promise<boolean>;
  back: () => Promise<boolean>;
  stop: () => void;
  destroy: () => void;
  readonly index: number;
  readonly active: boolean;
}
const base: Labels = {
  back: "Back",
  next: "Next",
  finish: "Finish",
  skip: "Skip",
  close: "Close tour",
  interact: "Click the highlighted element to continue.",
  progress: (i, n) => i + " / " + n,
};
let current: Tour | undefined, leaving: Element | undefined;
let uid = 0;
function node<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  name: string,
  text = "",
) {
  const e = document.createElement(tag);
  e.className = "spt-" + name;
  e.textContent = text;
  return e;
}
function find(target: Step["target"]) {
  const e =
    typeof target === "string"
      ? document.querySelector(target)
      : typeof target === "function"
        ? target()
        : target;
  // Only a connected element has a box.
  return e?.getClientRects().length &&
    getComputedStyle(e).visibility !== "hidden"
    ? e
    : null;
}
const quietly = (work: Promise<unknown>) => void work.catch(() => {});
function animate(
  e: Element,
  frames: PropertyIndexedKeyframes,
  duration = 260,
): Animation | undefined {
  if (!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    return e.animate?.(frames, {
      duration,
      easing: "cubic-bezier(.2,.8,.2,1)",
    });
}
async function resolve(step: Step, signal: AbortSignal, timeout: number) {
  if (step.before) await step.before(signal);
  if (signal.aborted || step.target === undefined) return null;
  const until = performance.now() + timeout;
  while (!signal.aborted) {
    const e = find(step.target);
    if (e || performance.now() >= until) return e;
    await new Promise((done) => setTimeout(done, 40));
  }
  return null;
}

export function createTour(options: TourOptions): Tour {
  const { steps, storageKey } = options;
  const labels = { ...base, ...options.labels };
  let index = -1,
    busy = false,
    frame = 0,
    controller: AbortController | undefined;
  let dialog: HTMLDialogElement | undefined,
    spot: HTMLElement,
    card: HTMLElement,
    from: DOMRect[] | undefined,
    goal: Element | null | undefined,
    focus: HTMLElement | null = null;
  const open = (i: number) => steps[i]?.when?.() !== false;
  function seek(i: number, by = 1) {
    while (!open(i)) i += by;
    return i;
  }
  // Storage can be off or full. The tour works without it.
  function saved(value?: string) {
    if (storageKey)
      try {
        if (!value) return localStorage.getItem(storageKey);
        localStorage.setItem(storageKey, value);
      } catch {}
  }
  function end(reason: EndReason) {
    if (current !== api) return;
    current = undefined;
    const last = index;
    controller?.abort();
    // Close first, so that the page works while the overlay fades.
    const old = (leaving = dialog),
      at = document.activeElement;
    // The click on the last target can have moved the focus, such as into a form it opened.
    const ours = at === goal || at === document.body || old?.contains(at);
    dialog = from = goal = undefined;
    if (old) {
      old.close();
      old.inert = true;
      old.dataset.leaving = "";
      const fade =
        reason !== "destroy" && animate(old, { opacity: [1, 0] }, 160);
      if (fade) fade.onfinish = () => old.remove();
      else old.remove();
    }
    index = -1;
    busy = false;
    if (ours) focus?.focus({ preventScroll: true });
    focus = null;
    if (reason === "finish") saved("done");
    options.onEnd?.(reason, last);
  }
  function mount() {
    leaving?.remove();
    const d = node("dialog", "root");
    // Hiding the scrollbar must not move the page.
    if (innerWidth > document.documentElement.clientWidth)
      d.dataset.gutter = "";
    d.dir = options.dir ?? "ltr";
    for (const [key, val] of Object.entries(options.theme ?? {}))
      if (val) d.style.setProperty("--spt-" + key, val);
    d.oncancel = () => end("dismiss");
    d.onkeydown = (e) => {
      if (
        !d.hasAttribute("data-interactive") &&
        !(e.altKey || e.ctrlKey || e.metaKey || e.repeat) &&
        /^Arrow(Right|Left)$/.test(e.key)
      ) {
        e.preventDefault();
        quietly(
          (e.key === "ArrowRight") === (d.dir === "ltr")
            ? api.next()
            : api.back(),
        );
      }
    };
    // A drag that ends on the overlay, such as selecting text, isn't a click on it.
    let outside: boolean;
    d.onpointerdown = (e) => {
      outside = e.target === d;
    };
    d.onclick = (e) => {
      if (outside && e.target === d) end("dismiss");
    };
    spot = node("div", "spot");
    card = node("section", "card");
    d.append(spot, card);
    return d;
  }
  function render(step: Step, target: Element | null) {
    const root = (dialog ??= mount());
    const signal = controller!.signal,
      capture = { signal, capture: true };
    const shown = [...steps.keys()].filter((i) => i === index || open(i)),
      count = shown.length,
      at = shown.indexOf(index) + 1;
    const title = node("h2", "title", step.title),
      body = node("p", "body", step.body);
    const top = node("div", "top"),
      foot = node("div", "foot");
    const number = node(
      "span",
      "count",
      labels.progress(at, count),
    );
    const progress = node("progress", "progress");
    progress.max = count;
    progress.value = at;
    progress.setAttribute("aria-hidden", "true");
    function button(name: string, text: string, action: () => void) {
      const b = node("button", name, text);
      b.type = "button";
      b.onclick = action;
      return b;
    }
    const close = button("close", "×", api.stop);
    close.setAttribute("aria-label", labels.close);
    const forward = button(
      "next",
      at === count ? labels.finish : labels.next,
      () => quietly(api.next()),
    );
    top.append(number, progress, close);
    if (count > 1)
      foot.append(button("skip", labels.skip, () => end("skip")));
    if (at > 1)
      foot.append(button("back", labels.back, () => quietly(api.back())));
    const interactive = (goal = step.advanceOnClick ? target : null);
    if (!interactive) foot.append(forward);
    else body.append(node("strong", "hint", labels.interact));
    title.id = "spt-title-" + ++uid;
    body.id = "spt-body-" + uid;
    root.setAttribute("aria-labelledby", title.id);
    root.setAttribute("aria-describedby", body.id);
    const inner = node("div", "inner");
    inner.append(top, title, body, foot);
    card.replaceChildren(inner);
    spot.hidden = !target;
    if (root.open && root.hasAttribute("data-interactive") !== !!interactive)
      root.close();
    root.toggleAttribute("data-interactive", !!interactive);
    if (!root.open) {
      // Only what is inside an open modal dialog can show above it.
      (interactive?.closest("dialog[open]") ?? document.body).append(root);
      interactive ? root.show() : root.showModal();
    }
    const pad = Math.max(0, options.padding ?? 6);
    let prev = "",
      quiet = 0,
      timer = 0;
    function position() {
      if (frame < 0 || signal.aborted || !root.open) return;
      frame = 0;
      const w = root.clientWidth,
        h = root.clientHeight;
      const size = { width: card.offsetWidth, height: card.offsetHeight };
      const r = target?.getBoundingClientRect();
      if (target?.getClientRects().length === 0) return end("missing");
      const hash = JSON.stringify([w, h, size, r]);
      if (prev !== hash) {
        prev = hash;
        quiet = 0;
        let x = (w - size.width) / 2,
          y = (h - size.height) / 2,
          side: Side | undefined,
          arrow = 0;
        if (r) {
          const left = clamp(r.left - pad, 0, w),
            top = clamp(r.top - pad, 0, h);
          const width = clamp(r.right + pad - left, 0, w - left),
            height = clamp(r.bottom + pad - top, 0, h - top);
          spot.style.cssText = `translate:${left}px ${top}px;width:${width}px;height:${height}px`;
          ({
            left: x,
            top: y,
            side,
            arrow,
          } = place({ left, top, width, height }, size, w, h, step.side));
        }
        // Whole pixels keep the text sharp.
        card.style.cssText = `translate:${Math.round(x)}px ${Math.round(y)}px;--spt-arrow:${arrow}px`;
        card.dataset.side = side ?? "";
      }
      // Follow each frame only while something moves, then look rarely.
      if (quiet++ < 12) frame = requestAnimationFrame(position);
      else timer = window.setTimeout(position, 100);
    }
    function wake() {
      quiet = 0;
      clearTimeout(timer);
      frame ||= requestAnimationFrame(position);
    }
    window.addEventListener("scroll", wake, capture);
    window.addEventListener("resize", wake, capture);
    // An older frame stops by itself, because its signal is aborted.
    frame = 0;
    for (const e of [spot, card])
      for (const a of e.getAnimations?.() ?? []) a.cancel();
    position();
    if (signal.aborted) return;
    if (from) {
      [spot, card].forEach((e, i) => {
        const a = from![i]!,
          b = e.getBoundingClientRect();
        if (a.width && b.width)
          animate(e, {
            transform: [
              `translate(${a.left - b.left}px,${a.top - b.top}px)`,
              "none",
            ],
            ...(i
              ? {}
              : {
                  width: [a.width + "px", b.width + "px"],
                  height: [a.height + "px", b.height + "px"],
                }),
          });
      });
      animate(inner, { opacity: [0, 1] });
      // Focus stays in the same dialog, so the button has to announce the step.
      forward.setAttribute("aria-describedby", title.id + " " + body.id);
    } else {
      animate(root, { opacity: [0, 1] }, 180);
    }
    if (!interactive) return forward.focus({ preventScroll: true });
    // Keep the actual target in its framework tree so native and delegated handlers run.
    const muted: Element[] = [];
    for (
      let branch: Element | null = interactive;
      branch && branch !== document.body;
      branch = branch.parentElement
    ) {
      for (const sibling of branch.parentElement?.children ?? []) {
        if (
          sibling !== branch &&
          sibling !== root &&
          !sibling.hasAttribute("inert")
        ) {
          sibling.setAttribute("inert", "");
          muted.push(sibling);
        }
      }
    }
    const desc = interactive.getAttribute("aria-describedby");
    interactive.setAttribute(
      "aria-describedby",
      [desc, title.id, body.id].filter(Boolean).join(" "),
    );
    const release = () => {
      for (const sibling of muted) sibling.removeAttribute("inert");
    };
    signal.addEventListener("abort", () => {
      release();
      if (desc === null) interactive.removeAttribute("aria-describedby");
      else interactive.setAttribute("aria-describedby", desc);
    });
    document.addEventListener(
      "keydown",
      (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          end("dismiss");
        }
      },
      capture,
    );
    let pending = false;
    document.addEventListener(
      "click",
      (e) => {
        const path = e.composedPath();
        if (path.includes(root)) return;
        if (!path.includes(interactive)) {
          e.preventDefault();
          e.stopImmediatePropagation();
          end("dismiss");
        } else if (!pending) {
          pending = true;
          // The application can open one of the inert parts now, and focus it.
          release();
          // A click can remove the target. That isn't a missing target.
          frame = -1;
          setTimeout(() => {
            if (!signal.aborted) quietly(api.next());
          }, 0);
        }
      },
      capture,
    );
    const own = interactive as HTMLElement;
    (own.tabIndex >= 0 ? own : close).focus({ preventScroll: true });
  }
  async function goTo(i: number) {
    if (typeof document === "undefined" || !document.body) return false;
    const step = steps[(i = seek(i))];
    if (!step) return false;
    if (current !== api) {
      current?.destroy();
      focus = document.activeElement as HTMLElement | null;
      current = api;
    }
    controller?.abort();
    if (dialog?.open) from = [spot, card].map((e) => e.getBoundingClientRect());
    if (dialog?.hasAttribute("data-interactive")) dialog.close();
    const request = (controller = new AbortController());
    busy = true;
    try {
      const target = await new Promise<Element | null>((done, fail) => {
        request.signal.addEventListener("abort", () => done(null));
        resolve(step, request.signal, options.waitMs ?? 2000).then(done, fail);
      });
      if (request.signal.aborted) return false;
      if (!target && (step.target !== undefined || step.advanceOnClick)) {
        end("missing");
        return false;
      }
      if (target) {
        const r = target.getBoundingClientRect();
        target.scrollIntoView({
          block:
            Math.min(
              r.top,
              r.left,
              innerHeight - r.bottom,
              innerWidth - r.right,
            ) < 12
              ? "center"
              : "nearest",
          inline: "nearest",
          behavior: "instant",
        });
      }
      index = i;
      render(step, target);
      if (request.signal.aborted) return false;
      busy = false;
      saved(String(i));
      options.onShow?.(i, step);
      return true;
    } catch (error) {
      if (request.signal.aborted) return false;
      end("error");
      throw error;
    }
  }
  const api: Tour = {
    get index() {
      return index;
    },
    get active() {
      return current === api;
    },
    start: (i = 0) => goTo(i),
    async resume() {
      const value = saved(),
        i = Number(value);
      if (value === "done") return false;
      return goTo(steps[i] ? i : 0);
    },
    goTo,
    async back() {
      const i = seek(index - 1, -1);
      return !busy && steps[i] ? goTo(i) : false;
    },
    async next() {
      if (busy || index < 0) return false;
      const i = seek(index + 1);
      if (steps[i]) return goTo(i);
      end("finish");
      return true;
    },
    stop: () => end("dismiss"),
    destroy: () => end("destroy"),
  };
  return api;
}
