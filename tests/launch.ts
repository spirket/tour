import { chromium, firefox, webkit } from "@playwright/test";
/** The browser of the tests: chromium, firefox or webkit in BROWSER. */
export const engine = process.env.BROWSER ?? "chromium";
export const launch = () =>
  engine === "firefox"
    ? firefox.launch()
    : engine === "webkit"
      ? webkit.launch()
      : chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
