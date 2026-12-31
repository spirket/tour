import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
const base = "https://spirket.github.io/tour/";
const spirket = "https://spirket.github.io";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const inline = (s: string) =>
  escape(s)
    .replace(/`([^`]+)`/g, '<code dir="ltr">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
// A heading, a list or a paragraph of a section.
const block = (s: string) =>
  s.startsWith("### ")
    ? "<h2>" + inline(s.slice(4)) + "</h2>"
    : s.startsWith("- ")
      ? "<ul>" + s.split("\n").map((l) => "<li>" + inline(l.slice(2)) + "</li>").join("") + "</ul>"
      : "<p>" + inline(s) + "</p>";

// What the pages say around the code and the text that come from the READMEs.
// Both files have the same code blocks in the same order.
const text = {
  en: {
    file: "README.md",
    installation: "Installation",
    frameworks: "Frameworks",
    frameworkTitle: "Build a guided product tour with {name}",
    guides: "Guides",
    documentation: "Documentation",
    playground: "Playground",
    docs: "Docs",
    api: "API",
    packages: "Packages",
    open: "Open playground",
    arrow: "→",
    options: "| Option",
    interactive: "### Interactive steps",
    lifecycle: "## Lifecycle and access",
    start: [
      "Getting started",
      "Build your first guided product tour. Install the package and share a step definition across React, Vue and plain JavaScript.",
      "Define the steps",
      "Create guide.ts next to your component. The first step introduces the task. The second waits for Save.",
    ],
    framework: [
      "Use the shared guide.ts from Getting started. ",
      "Start a tour with the {name} useTour {kind} after mounting. The adapter captures the initial options and cleans up on unmount.",
      "Add buttons with IDs help and save to your page. Destroy the tour when leaving the view.",
      "Shared guide.ts",
    ],
    steps: [
      "Interactive steps",
      "Mix guided explanations with real actions. In the playground, check Route and leave Search unchecked to try both behaviors.",
      "Wait for new content",
      "If a click opens a menu, put the menu item in the next step. Tour waits for that target to appear. Use before for async preparation and honor its abort signal.",
      "Choose a member",
    ],
    theme: [
      "Theme and RTL",
      "Choose contrasting text and backgrounds. Set dir to rtl to reverse navigation shortcuts and supply translated labels, including the interaction hint.",
    ],
    reference: [
      "API reference",
      "Pass TourOptions to createTour or useTour. Each step can override placement and interaction.",
      "Methods and events",
    ],
    migrate: ["Migrating from another tour library", "Migrate from driver.js or react-joyride"],
  },
  fa: {
    file: "README.fa.md",
    installation: "نصب",
    frameworks: "فریم‌ورک‌ها",
    frameworkTitle: "ساخت تور راهنمای محصول با {name}",
    guides: "راهنماها",
    documentation: "مستندات",
    playground: "آزمایشگاه",
    docs: "مستندات",
    api: "API",
    packages: "پکیج‌ها",
    open: "باز کردن آزمایشگاه",
    arrow: "←",
    options: "| گزینه",
    interactive: "### قدم‌های تعاملی",
    lifecycle: "## چرخه‌ی اجرا و دسترس‌پذیری",
    start: [
      "شروع کار",
      "اولین تور راهنمای خود را بسازید. پکیج را نصب کنید و یک تعریف مشترک از قدم‌ها را در React، Vue و جاوااسکریپت خالص به کار ببرید.",
      "تعریف قدم‌ها",
      "فایل guide.ts را کنار کامپوننت خود بسازید. قدم اول کار را معرفی می‌کند و قدم دوم منتظر می‌ماند تا کاربر دکمه‌ی «ذخیره» را بزند.",
    ],
    framework: [
      "از فایل مشترک guide.ts در صفحه‌ی «شروع کار» استفاده کنید. ",
      "تور را با useTour در {name} و بعد از mount شروع کنید. آداپتور گزینه‌ها را یک بار در شروع می‌خواند و هنگام unmount تور را پاک می‌کند.",
      "دو دکمه با شناسه‌های help و save به صفحه اضافه کنید و هنگام خروج از صفحه تور را پاک کنید.",
      "فایل مشترک guide.ts",
    ],
    steps: [
      "قدم‌های تعاملی",
      "توضیح را با کار واقعی کاربر ترکیب کنید. برای دیدن هر دو حالت، در آزمایشگاه گزینه‌ی Route را روشن و Search را خاموش بگذارید.",
      "انتظار برای محتوای جدید",
      "اگر کلیک کاربر منویی را باز می‌کند، گزینه‌ی داخل منو را در قدم بعدی بگذارید. تور منتظر می‌ماند تا آن المان ظاهر شود. برای آماده‌سازی غیرهم‌زمان از before استفاده کنید و لغو شدن signal را در نظر بگیرید.",
      "انتخاب عضو",
    ],
    theme: [
      "ظاهر و راست‌به‌چپ",
      "رنگ متن و پس‌زمینه را با کنتراست کافی انتخاب کنید. با مقدار rtl برای dir، کلیدهای چپ و راست هم برعکس می‌شوند. متن‌ها، از جمله راهنمای کلیک، را با labels به فارسی بنویسید.",
    ],
    reference: [
      "مرجع API",
      "گزینه‌ها (TourOptions) را به createTour یا useTour بدهید. هر قدم می‌تواند جای کارت و نوع تعامل خود را تعیین کند.",
      "متدها و رویدادها",
    ],
    migrate: ["مهاجرت از کتابخانه‌ی دیگر", "مهاجرت از driver.js یا react-joyride"],
  },
} as const;
const plain = (html: string) => html.replace(/<[^>]+>/g, "");
const languages = ["en", "fa"] as const;
const lists: string[] = [];
const unescape = (html: string) =>
  html.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&");
const paths: string[] = ["", "fa/"];

const frameworks = ["React", "Vue", "JavaScript"];
const metaFrameworks = ["Next.js", "Nuxt"];
for (const lang of languages) {
  const t = text[lang];
  const other = lang === "en" ? "fa" : "en";
  const readme = readFileSync(t.file, "utf8")
    .replace(/^<\/?div.*>\n/gm, "")
    .replaceAll("\n\n\n", "\n\n");
  const code = (s: string) =>
    '<pre dir="ltr"><code>' + escape(s) + "</code></pre>";
  const blocks = readme
    .split("```")
    .filter((_, i) => i % 2)
    .map((s) => code(s.slice(s.indexOf("\n") + 1).trim()));
  const prose = (from: string, to: string) => {
    const part = readme.split(from + "\n")[1];
    if (!part) throw new Error(t.file + " has no heading: " + from);
    return part
      .split(to)[0]!
      .trim()
      .split(/\n{2,}/)
      .map((p) => "<p>" + inline(p) + "</p>")
      .join("");
  };
  // The text of a section with its code. The first paragraph is the summary of the page.
  const section = (name: string) => {
    const part = readme.split(`\n## ${name}\n`)[1]?.split("\n## ")[0];
    if (!part) throw new Error(t.file + " has no heading: " + name);
    const all = part
      .split("```")
      .flatMap((s, i) =>
        i % 2
          ? [code(s.slice(s.indexOf("\n") + 1).trim())]
          : s.trim().split(/\n{2,}/).filter(Boolean).map(block),
      );
    return [all[0]!.slice(3, -4), all.slice(1).join("")] as const;
  };
  const options = readme
    .split("\n")
    .filter((l) => l.startsWith("| ") && !l.startsWith(t.options))
    .map((l) => {
      const [, key, value] = l.split("|");
      return "<dt>" + inline(key!) + "</dt><dd>" + inline(value!) + "</dd>";
    })
    .join("");
  const pages = [
    [
      "docs",
      t.start[0],
      t.start[1],
      blocks[0] + `<h2>${t.start[2]}</h2><p>${t.start[3]}</p>` + blocks[1],
    ],
    ...frameworks.map((name, i) => [
      name.toLowerCase(),
      name,
      t.framework[0] +
        t.framework[i === 2 ? 2 : 1]
          .replace("{name}", name)
          .replace("{kind}", i === 0 ? "hook" : "composable"),
      blocks[i + 2] + `<h2>${t.framework[3]}</h2>` + blocks[1],
    ]),
    ...metaFrameworks.map((name) => [
      name.toLowerCase().replace(".", ""),
      name,
      ...section(name),
    ]),
    [
      "interactive",
      t.steps[0],
      t.steps[1],
      blocks[1] +
        prose(t.interactive, "\n## ") +
        `<h2>${t.steps[2]}</h2><p>${t.steps[3]}</p>` +
        code(
          `{ target: '#members', title: '${t.steps[4]}',\n  before: async signal => { await loadMembers(signal) } }`,
        ),
    ],
    ["customization", t.theme[0], t.theme[1], blocks[5]!],
    [
      "api",
      t.reference[0],
      t.reference[1],
      "<dl>" +
        options +
        `</dl><h2>${t.reference[2]}</h2>` +
        prose(t.lifecycle, t.interactive),
    ],
    ["migrate", t.migrate[1], ...section(t.migrate[0])],
  ] as const;
  const folder = lang === "en" ? "" : "fa/";
  const up = lang === "en" ? "../" : "../../";
  const groups: Record<number, string> = {
    0: t.installation,
    1: t.frameworks,
    6: t.guides,
  };
  for (const [i, page] of pages.entries()) {
    const [slug, title, summary, content] = page;
    const pageTitle = title && [...frameworks, ...metaFrameworks].includes(title)
      ? t.frameworkTitle.replace("{name}", title)
      : title;
    paths.push(folder + slug + "/");
    lists.push(`- [${pageTitle}](${base}${folder}${slug}/): ${unescape(plain(summary!))}`);
    mkdirSync("site-dist/" + folder + slug, { recursive: true });
    const nav = pages
      .map(
        ([route, label], j) =>
          (groups[j] ? `<b>${groups[j]}</b>` : "") +
          `<a href="../${route}/"${route === slug ? ' aria-current="page"' : ""}>${label}</a>`,
      )
      .join("");
    const next = pages[i + 1];
    writeFileSync(
      "site-dist/" + folder + slug + "/index.html",
      `<!doctype html><html lang="${lang}" dir="${lang === "fa" ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${pageTitle} · Spirket Tour</title><link rel="canonical" href="${base}${folder}${slug}/">${languages
        .map(
          (l) =>
            `<link rel="alternate" hreflang="${l}" href="${base}${l === "en" ? "" : "fa/"}${slug}/">`,
        )
        .join(
          "",
        )}<link rel="alternate" hreflang="x-default" href="${base}${slug}/"><meta name="description" content="${plain(summary!)}"><meta property="og:type" content="article"><meta property="og:site_name" content="Spirket Tour"><meta property="og:title" content="${pageTitle} · Spirket Tour"><meta property="og:description" content="${plain(summary!)}"><meta property="og:url" content="${base}${folder}${slug}/"><meta property="og:image" content="${base}tour.png"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="${up}mark.svg"><link rel="stylesheet" href="${up}page.css"><script src="${spirket}/assets/packages-menu.js" defer></script></head>
<body><header><div class="names"><a class="by" href="${spirket}/${folder}">Spirket</a><a class="brand" href="../"><img src="${up}mark.svg" width="34" alt="">Tour</a></div><nav><a href="../#play">${t.playground}</a><a href="../docs/">${t.docs}</a><a href="../api/">${t.api}</a><a href="https://www.npmjs.com/package/@spirket/tour">npm</a><a href="https://github.com/spirket/tour">GitHub</a><spirket-packages lang="${lang}" current="tour"><a href="${spirket}/${folder}packages/">${t.packages}</a></spirket-packages><a lang="${other}" hreflang="${other}" href="${up}${other === "fa" ? "fa/" : ""}${slug}/">${other === "fa" ? "فارسی" : "English"}</a></nav></header>
<main class="manual"><nav aria-label="${t.documentation}">${nav}</nav><div><h1>${title}</h1><p>${summary}</p>${content}<a class="continue" href="${next ? "../" + next[0] + "/" : "../#play"}">${next?.[1] ?? t.open} ${t.arrow}</a></div></main></body></html>`,
    );
  }
}
writeFileSync(
  "site-dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((path) => "<url><loc>" + base + path + "</loc></url>").join("") +
    "</urlset>",
);

// llms.txt lists the pages for language models, as https://llmstxt.org describes.
const half = lists.length / 2;
writeFileSync(
  "site-dist/llms.txt",
  `# Spirket Tour

> Guided product tours for React, Vue and plain JavaScript. A step can wait for a click on the real control or for an element that loads later. Right-to-left text, keyboard control and no runtime dependencies. MIT license.

Install it with \`npm install @spirket/tour\`. React uses \`@spirket/tour/react\`, Vue uses \`@spirket/tour/vue\`, and all need \`@spirket/tour/style.css\`.

## The guide

- [The whole guide in one Markdown file](https://raw.githubusercontent.com/spirket/tour/main/README.md)
${lists.slice(0, half).join("\n")}

## The guide in Persian

${lists.slice(half).join("\n")}

## Source

- [Repository](https://github.com/spirket/tour)
- [npm](https://www.npmjs.com/package/@spirket/tour)
`,
);
