import { test } from "node:test";
import assert from "node:assert/strict";
import { createTour } from "../dist/index.js";
import { place } from "../dist/place.js";
test("SSR can import all entries without a DOM", async () => {
  await import("../dist/react.js");
  await import("../dist/vue.js");
  const tour = createTour({ steps: [{ title: "Welcome" }] });
  assert.equal(await tour.start(), false);
  assert.equal(tour.active, false);
  assert.equal(tour.index, -1);
  tour.destroy();
});
test("placement flips at edges, clamps the card and respects preferences", () => {
  const box = { left: 0, top: 0, width: 40, height: 30 },
    card = { width: 300, height: 180 };
  assert.equal(place(box, card, 500, 500, "top").side, "bottom");
  assert.equal(place(box, card, 500, 500, "right").side, "right");
  for (const left of [0, 100, 310])
    for (const top of [0, 150, 360]) {
      const result = place({ ...box, left, top }, card, 350, 400);
      assert.ok(result.left >= 12 && result.left + card.width <= 338);
      assert.ok(result.top >= 12 && result.top + card.height <= 388);
    }
});

test("the React entry names its exports, as a Next.js client boundary needs", async () => {
  const { readFileSync } = await import("node:fs");
  const file = readFileSync("dist/react.js", "utf8");
  assert.match(file, /^"use client";/);
  assert.doesNotMatch(file, /^export \*/m);
  const [root, react] = await Promise.all([import("../dist/index.js"), import("../dist/react.js")]);
  assert.deepEqual(Object.keys(react).sort(), [...Object.keys(root), "useTour"].sort());
});
