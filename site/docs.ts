import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const base = "https://spirket.github.io/tour/";
const readme = readFileSync("README.md", "utf8");
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const blocks = readme
  .split("```")
  .filter((_, i) => i % 2)
  .map(
    (s) =>
      "<pre><code>" +
      escape(s.slice(s.indexOf("\n") + 1).trim()) +
      "</code></pre>",
  );
const prose = (from: string, to: string) =>
  readme
    .split(from)[1]!
    .split(to)[0]!
    .trim()
    .split("\n\n")
    .map(
      (p) =>
        "<p>" + escape(p).replace(/`([^`]+)`/g, "<code>$1</code>") + "</p>",
    )
    .join("");
const options = readme
  .split("\n")
  .filter((l) => l.startsWith("| ") && !l.startsWith("| Option"))
  .map((l) => {
    const [, key, value] = l.split("|");
    return "<dt>" + escape(key!) + "</dt><dd>" + escape(value!) + "</dd>";
  })
  .join("");
const pages = [
  [
    "docs",
    "Getting started",
    "Build your first guided product tour. Install the package and share a step definition across React, Vue and plain JavaScript.",
    blocks[0] +
      "<h2>Define the steps</h2><p>Create guide.ts next to your component. The first step introduces the task. The second waits for Save.</p>" +
      blocks[1],
  ],
  ...["React", "Vue", "JavaScript"].map((name, i) => [
    name.toLowerCase(),
    name,
    "Use the shared guide.ts from Getting started. " +
      (i === 2
        ? "Add buttons with IDs help and save to your page. Destroy the tour when leaving the view."
        : `Start a tour with the ${name} useTour ${i === 0 ? "hook" : "composable"} after mounting. The adapter captures the initial options and cleans up on unmount.`),
    blocks[i + 2] + "<h2>Shared guide.ts</h2>" + blocks[1],
  ]),
  [
    "interactive",
    "Interactive steps",
    "Mix guided explanations with real actions. In the playground, check Route and leave Search unchecked to try both behaviors.",
    blocks[1] +
      prose("### Interactive steps", "\n## ") +
      "<h2>Wait for new content</h2><p>If a click opens a menu, put the menu item in the next step. Tour waits for that target to appear. Use before for async preparation and honor its abort signal.</p><pre>{ target: '#members', title: 'Choose a member',\n  before: async signal =&gt; { await loadMembers(signal) } }</pre>",
  ],
  [
    "customization",
    "Theme and RTL",
    "Choose contrasting text and backgrounds. Set dir to rtl to reverse navigation shortcuts and supply translated labels, including the interaction hint.",
    blocks[5]!,
  ],
  [
    "api",
    "API reference",
    "Pass TourOptions to createTour or useTour. Each step can override placement and interaction.",
    "<dl>" +
      options +
      "</dl><h2>Methods and events</h2>" +
      prose("## Lifecycle and access", "### Interactive steps"),
  ],
] as const;
for (const [i, page] of pages.entries()) {
  const [slug, title, summary, content] = page;
  mkdirSync("site-dist/" + slug, { recursive: true });
  const nav = pages
    .map(
      ([route, label], j) =>
        (j === 0
          ? "<b>Installation</b>"
          : j === 1
            ? "<b>Frameworks</b>"
            : j === 4
              ? "<b>Guides</b>"
              : "") +
        '<a href="../' +
        route +
        '/" ' +
        (route === slug ? 'aria-current="page"' : "") +
        ">" +
        label +
        "</a>",
    )
    .join("");
  const next = pages[i + 1];
  writeFileSync(
    "site-dist/" + slug + "/index.html",
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} · Spirket Tour</title><link rel="canonical" href="${base}${slug}/"><meta name="description" content="${summary}"><link rel="icon" href="../mark.svg"><link rel="stylesheet" href="../page.css"></head>
<body><header><a class="brand" href="../"><img src="../mark.svg" width="34" alt="">Spirket Tour</a><nav><a href="../#play">Playground</a><a href="../docs/">Docs</a><a href="../api/">API</a><a href="https://www.npmjs.com/package/@spirket/tour">npm</a><a href="https://github.com/spirket/tour">GitHub</a></nav></header>
<main class="manual"><nav aria-label="Documentation">${nav}</nav><div><h1>${title}</h1><p>${summary}</p>${content}<a class="continue" href="../${next ? next[0] + "/" : "#play"}">${next?.[1] ?? "Open playground"} →</a></div></main></body></html>`,
  );
}
writeFileSync(
  "site-dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    ["", ...pages.map((p) => p[0] + "/")]
      .map((path) => "<url><loc>" + base + path + "</loc></url>")
      .join("") +
    "</urlset>",
);
