import { build } from "esbuild";
import {
  readdirSync,
  unlinkSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";
mkdirSync("site-dist", { recursive: true });
for (const name of readdirSync("site-dist")) {
  if (/^(react|vue|chunk)-[A-Z0-9]+\.js$/.test(name))
    unlinkSync("site-dist/" + name);
}
const js = await build({
  entryPoints: ["dist/index.js"],
  minify: true,
  bundle: true,
  write: false,
  format: "esm",
});
const size = (gzipSync(js.outputFiles[0]!.contents).length / 1024).toFixed(1);
const { version } = JSON.parse(readFileSync("package.json", "utf8"));
mkdirSync("site-dist/fa", { recursive: true });
for (const [from, to] of [["index", ""], ["fa", "fa/"]])
  writeFileSync(
    "site-dist/" + to + "index.html",
    readFileSync("site/" + from + ".html", "utf8")
      .replace("{{size}}", size)
      .replace("{{version}}", version),
  );
for (const file of ["map.svg", "mark.svg", "page.css", "tour.png"])
  copyFileSync("site/" + file, "site-dist/" + file);
copyFileSync("dist/style.css", "site-dist/style.css");
execFileSync("npm", [
  "pack",
  "--ignore-scripts",
  "--silent",
  "--pack-destination",
  "site-dist",
]);
await build({
  entryPoints: ["site/main.ts"],
  format: "esm",
  splitting: true,
  outdir: "site-dist",
  bundle: true,
  minify: true,
  define: {
    "process.env.NODE_ENV": '"production"',
    __VUE_OPTIONS_API__: "false",
    __VUE_PROD_DEVTOOLS__: "false",
    __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: "false",
  },
});

await import("./docs.ts");
