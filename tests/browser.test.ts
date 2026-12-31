import { build } from "esbuild";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium, expect, type Browser } from "@playwright/test";
import { serve } from "../site/serve.ts";
import type { Tour } from "../dist/index.js";
const server = serve();
let browser: Browser, url: string;
before(async () => {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (typeof address !== "object" || !address) throw Error();
  url = "http://127.0.0.1:" + address.port;
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
});
after(async () => {
  server.close();
  await browser?.close();
});
for (const framework of ["React", "Vue", "JavaScript"])
  for (const width of [320, 1280]) {
    test(framework + " keyboard / touch " + width, async () => {
      const p = await browser.newPage({
        viewport: { width, height: width === 320 ? 640 : 760 },
        hasTouch: true,
        reducedMotion: "reduce",
      });
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.setDefaultTimeout(3500);
      await p.goto(url);
      await p.getByRole("button", { name: framework, exact: true }).click();
      await p.uncheck("#click-route");
      const rtl = width === 320;
      if (rtl) await p.selectOption("#dir", "rtl");
      await p.selectOption("#side", "left");
      const trigger = p.locator("#play .start");
      await trigger.click();
      const root = p.locator("dialog");
      await expect(root).toBeVisible();
      await expect(root).toHaveAttribute("dir", rtl ? "rtl" : "ltr");
      await expect(p.locator(".spt-count")).toHaveText("1 / 3");
      await p.keyboard.press(rtl ? "ArrowLeft" : "ArrowRight");
      await expect(p.locator(".spt-count")).toHaveText("2 / 3");
      await p.locator(".spt-back").tap();
      await expect(p.locator(".spt-count")).toHaveText("1 / 3");
      for (let i = 1; i <= 3; i++) {
        const card = await p.locator(".spt-card").boundingBox();
        assert.ok(
          card &&
            card.x >= 0 &&
            card.x + card.width <= width &&
            card.y >= 0 &&
            card.y + card.height <= (rtl ? 640 : 760),
        );
        const spot = await p.locator(".spt-spot").boundingBox();
        const target = await p
          .locator(["#search", "#route", "#save"][i - 1]!)
          .boundingBox();
        assert.ok(
          spot &&
            target &&
            Math.abs(spot.x - target.x + 6) < 2 &&
            Math.abs(spot.y - target.y + 6) < 2,
        );
        await p.locator(".spt-next").tap();
      }
      await expect(root).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.click();
      await expect(root).toBeVisible();
      await p.keyboard.press("Escape");
      await expect(root).toHaveCount(0);
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      assert.deepEqual(errors, []);
      await p.close();
    });
  }
test("missing targets, cancellation, resume, replacement, safe text and cleanup", async () => {
  const p = await browser.newPage();
  await p.goto(url);
  const bundle = await build({
    entryPoints: ["dist/index.js"],
    format: "iife",
    globalName: "SpirketTour",
    bundle: true,
    write: false,
  });
  await p.addScriptTag({ content: bundle.outputFiles[0]!.text });
  const results = await p.evaluate(async () => {
    const { createTour } = (
      window as unknown as { SpirketTour: typeof import("../dist/index.js") }
    ).SpirketTour;
    const reasons: string[] = [];
    const end = (reason: string) => reasons.push(reason);
    const make = () =>
      createTour({
        storageKey: "example",
        steps: [
          { title: "<i>text</i>" },
          { title: "2", target: () => document.querySelector("#save") },
        ],
        onEnd: end,
      });
    const tour: Tour = make();
    await tour.start();
    if (document.querySelector("dialog i")) throw Error("Escaping");
    await tour.next();
    tour.stop();
    const again = make();
    await again.resume();
    const saved = again.index;
    await again.next();
    const done = await again.resume();
    const delay = createTour({
      steps: [{ title: "lazy", target: "#later" }],
      waitMs: 500,
      onEnd: end,
    });
    setTimeout(() => {
      const n = document.createElement("button");
      n.id = "later";
      document.body.append(n);
    }, 50);
    const lazy = await delay.start();
    const missing = createTour({
      steps: [{ title: "oops", target: "#absent" }],
      waitMs: 10,
      onEnd: end,
    });
    await missing.start();
    const blocked = createTour({
      steps: [{ title: "hang", before: () => new Promise<void>(() => {}) }],
      onEnd: end,
    });
    const task = blocked.start();
    blocked.destroy();
    return {
      saved,
      done,
      lazy,
      reasons,
      started: await task,
      count: document.querySelectorAll("dialog").length,
    };
  });
  assert.deepEqual(results, {
    saved: 1,
    done: false,
    lazy: true,
    reasons: ["dismiss", "finish", "destroy", "missing", "destroy"],
    started: false,
    count: 0,
  });
  await p.close();
});

for (const framework of ["React", "Vue"]) {
  test(
    framework + " mixed steps, target activation, cleanup and reset",
    async () => {
      const p = await browser.newPage({ hasTouch: true });
      p.setDefaultTimeout(3000);
      await p.goto(url);
      await p.getByRole("button", { name: framework, exact: true }).click();
      await p.check("#click-save");
      await expect(p.locator("#code")).toContainText("advanceOnClick");
      const run = p.locator("#play .start");
      await run.click();
      await p.locator(".spt-next").click();
      await expect(p.locator("#route")).toBeFocused();
      await p.keyboard.press("ArrowRight");
      await expect(p.locator(".spt-next")).toHaveCount(0);
      await p.locator("#route").tap();
      await expect(p.locator("#route")).toHaveAttribute(
        "aria-pressed",
        "false",
      );
      await expect(p.locator("#save")).toBeFocused();
      await p.keyboard.press("Enter");
      await expect(p.locator("dialog")).toHaveCount(0);
      await expect(p.locator("#save")).toHaveText("Saved");
      await expect(run).toBeFocused();
      await run.click();
      await p.locator(".spt-next").click();
      await p.locator(".spt-back").click();
      await expect(p.locator("dialog:modal")).toBeVisible();
      await p.locator(".spt-next").click();
      await p.keyboard.press("Escape");
      await expect(p.locator("dialog, [inert]")).toHaveCount(0);
      await p.click("#reset");
      await expect(p.locator("#click-save")).not.toBeChecked();
      await p.close();
    },
  );
}

for (const docs of ["/docs/", "/fa/docs/"])
  test("docs navigation and examples fit narrow screens " + docs, async () => {
    const p = await browser.newPage({ viewport: { width: 360, height: 720 } });
    await p.goto(url + docs);
    const links = await p
      .locator(".manual nav a")
      .evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
    assert.equal(links.length, 7);
    for (const link of links) {
      assert.equal((await p.goto(link))?.status(), 200);
      await expect(p.locator(".manual nav [aria-current]")).toHaveText(
        await p.locator("h1").innerText(),
      );
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        360,
      );
      assert.ok(!(await p.locator("main").innerText()).includes("undefined"));
    }
    await p.close();
  });

test("the Persian home page runs its own tour and links to its own guide", async () => {
  const p = await browser.newPage({ viewport: { width: 360, height: 720 } });
  await p.goto(url + "/fa/");
  assert.equal(
    await p.evaluate(() => document.documentElement.scrollWidth),
    360,
  );
  await p.locator(".start").first().click();
  const card = p.getByRole("dialog");
  await expect(card).toHaveAttribute("dir", "rtl");
  await expect(card).toContainText("مقصدت را پیدا کن");
  await p.keyboard.press("Escape");
  await p.locator("#save").click();
  await expect(p.locator("#save")).toHaveText("ذخیره شد");
  const links = await p
    .locator('a[href]:not([href^="https:"])')
    .evaluateAll((els) => els.map((e) => (e as HTMLAnchorElement).href));
  for (const link of new Set(links))
    assert.equal((await p.request.get(link)).status(), 200, link);
  await p.goto(url + "/fa/api/");
  await p.locator(".brand").click();
  await expect(p.locator("h1")).toContainText("راه را");
  await p.close();
});

test("nested clicks, target removal and existing inert state", async () => {
  const p = await browser.newPage();
  await p.goto(url);
  await p.setContent(
    '<button id="open" aria-describedby="hint"><span>Open</span></button><button inert id="other">Other</button>',
  );
  const bundle = await build({
    entryPoints: ["dist/index.js"],
    format: "iife",
    globalName: "SpirketTour",
    bundle: true,
    write: false,
  });
  await p.addScriptTag({ content: bundle.outputFiles[0]!.text });
  const state = await p.evaluate(async () => {
    const { createTour } = (
      window as unknown as { SpirketTour: typeof import("../dist/index.js") }
    ).SpirketTour;
    const btn = document.querySelector("button")!;
    const history: string[] = [];
    btn.onclick = (e) => {
      e.stopPropagation();
      history.push("action");
      btn.remove();
    };
    const t = createTour({
      steps: [
        { title: "Open", target: btn, advanceOnClick: true },
        { title: "Done" },
      ],
      onShow: (i) => history.push(String(i)),
    });
    await t.start();
    btn.querySelector("span")!.click();
    await new Promise((r) => setTimeout(r, 40));
    t.destroy();
    return [
      history,
      btn.getAttribute("aria-describedby"),
      document.querySelector("#other")!.hasAttribute("inert"),
    ];
  });
  assert.deepEqual(state, [["0", "action", "1"], "hint", true]);
  await p.close();
});

test("the spotlight glides, follows the target, idles and fades", async () => {
  const p = await browser.newPage({ viewport: { width: 900, height: 600 } });
  await p.goto(url);
  await p.setContent(
    '<!doctype html><body style="height:3000px;margin:0"><style>html{scrollbar-width:auto}button{position:absolute;left:40px}</style><button id="a" style="top:80px">A</button><button id="b" style="top:400px">B</button>',
  );
  const bundle = await build({
    entryPoints: ["dist/index.js"],
    format: "iife",
    globalName: "SpirketTour",
    bundle: true,
    write: false,
  });
  await p.addScriptTag({ content: bundle.outputFiles[0]!.text });
  await p.addStyleTag({ path: "src/style.css" });
  const seen = await p.evaluate(async () => {
    const { createTour } = (
      window as unknown as { SpirketTour: typeof import("../dist/index.js") }
    ).SpirketTour;
    let frames = 0;
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => {
      frames++;
      return raf(f);
    };
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const top = () =>
      Math.round(
        document.querySelector(".spt-spot")!.getBoundingClientRect().top,
      );
    const tour = createTour({
      steps: [
        { title: "A", target: "#a" },
        { title: "B", target: "#b" },
      ],
    });
    await tour.start();
    const first = top();
    const card = document.querySelector(".spt-card");
    await tour.next();
    const started = top();
    await wait(450);
    const settled = top();
    await wait(400);
    frames = 0;
    await wait(500);
    const idle = frames;
    document.querySelector<HTMLElement>("#b")!.style.top = "300px";
    await wait(250);
    const moved = top();
    const same = card === document.querySelector(".spt-card");
    const described = document.activeElement!.getAttribute("aria-describedby");
    tour.stop();
    const leaving = document.querySelector("dialog")!;
    const closed = !leaving.open && leaving.inert;
    await wait(350);
    return {
      first,
      glides: started < 200,
      settled,
      idle,
      moved,
      same,
      described: !!described,
      closed,
      left: document.querySelectorAll("dialog").length,
    };
  });
  assert.deepEqual(seen, {
    first: 74,
    glides: true,
    settled: 394,
    idle: 0,
    moved: 294,
    same: true,
    described: true,
    closed: true,
    left: 0,
  });
  await p.close();
});

test("steps with when are left out of Next, Back, the count and resume", async () => {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  await p.goto(url);
  const { outputFiles } = await build({
    entryPoints: ["dist/index.js"],
    bundle: true,
    format: "iife",
    globalName: "Kit",
    write: false,
  });
  await p.addScriptTag({ content: outputFiles[0]!.text });
  const result = await p.evaluate(async () => {
    const { createTour } = (window as unknown as { Kit: { createTour: typeof import("../dist/index.js").createTour } }).Kit;
    let admin = false;
    const seen: number[] = [];
    const only = { when: () => admin };
    const tour = createTour({
      storageKey: "when",
      steps: [
        { title: "Setup", ...only },
        { title: "Welcome" },
        { title: "Users", ...only },
        { title: "Save" },
        { title: "Billing", ...only },
      ],
      onShow: (i) => seen.push(i),
    });
    const text = (name: string) =>
      document.querySelector("dialog:not([data-leaving]) .spt-" + name)?.textContent;
    const out: unknown[] = [];
    await tour.start();
    out.push(text("count"), text("back"), text("next"));
    await tour.next();
    out.push(text("count"), text("next"));
    await tour.back();
    out.push(await tour.back(), tour.index);
    admin = true;
    await tour.next();
    out.push(text("count"));
    tour.stop();
    admin = false;
    // The saved step is hidden now, so the next one opens.
    await tour.resume();
    out.push(text("title"), await tour.next(), tour.active);
    const none = createTour({ steps: [{ title: "None", ...only }] });
    out.push(await none.start(), none.active);
    return { out, seen };
  });
  assert.deepEqual(result, {
    out: ["1 / 2", undefined, "Next", "2 / 2", "Finish", false, 1, "3 / 5", "Save", true, false, false, false],
    seen: [1, 3, 1, 2, 3],
  });
  await p.close();
});
test("a drag to the overlay, focus after the last click and targets in a modal", async () => {
  const p = await browser.newPage({ viewport: { width: 900, height: 600 } });
  await p.goto(url);
  await p.setContent(
    '<!doctype html><button id="run">Run</button><button id="add">Add</button><input id="name"><dialog id="form"><input id="first"><button id="save">Save</button></dialog>',
  );
  const bundle = await build({
    entryPoints: ["dist/index.js"],
    format: "iife",
    globalName: "SpirketTour",
    bundle: true,
    write: false,
  });
  await p.addScriptTag({ content: bundle.outputFiles[0]!.text });
  await p.addStyleTag({ path: "src/style.css" });
  const start = (target: string, advanceOnClick: boolean) =>
    p.evaluate(
      async ([target, advanceOnClick]) => {
        const { createTour } = (
          window as unknown as {
            SpirketTour: typeof import("../dist/index.js");
          }
        ).SpirketTour;
        await createTour({
          steps: [{ title: "Step", target, advanceOnClick }],
        }).start();
      },
      [target, advanceOnClick] as const,
    );
  const tour = p.locator("dialog.spt-root[open]");
  await p.focus("#run");
  await start("#add", false);
  await p.waitForTimeout(300);
  const title = (await p.locator(".spt-title").boundingBox())!;
  await p.mouse.move(title.x + 5, title.y + 5);
  await p.mouse.down();
  await p.mouse.move(title.x + 500, title.y + 5, { steps: 4 });
  await p.mouse.up();
  await expect(tour).toHaveCount(1);
  await p.mouse.click(800, 500);
  await expect(tour).toHaveCount(0);
  await expect(p.locator("#run")).toBeFocused();

  // The application moves the focus to a field, or opens a dialog that was inert.
  await p.evaluate(() => {
    document.querySelector<HTMLElement>("#add")!.onclick = () =>
      document.querySelector<HTMLElement>("#name")!.focus();
  });
  await start("#add", true);
  await p.click("#add");
  await expect(tour).toHaveCount(0);
  await expect(p.locator("#name")).toBeFocused();
  await p.evaluate(() => {
    document.querySelector<HTMLElement>("#add")!.onclick = () =>
      document.querySelector<HTMLDialogElement>("#form")!.showModal();
  });
  await start("#add", true);
  await p.click("#add");
  await expect(p.locator("dialog.spt-root")).toHaveCount(0);
  await expect(p.locator("#first")).toBeFocused();

  // The card of a target in a modal dialog is above that dialog.
  await start("#save", true);
  await p.locator(".spt-close").click();
  await expect(tour).toHaveCount(0);
  await expect(p.locator("#form")).toHaveAttribute("open", "");
  await p.close();
});
