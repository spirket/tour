import { build } from "esbuild";
import { gzipSync } from "node:zlib";
for (const file of ["index.js", "react.js", "vue.js", "style.css"]) {
  const { outputFiles } = await build({
    entryPoints: ["dist/" + file],
    bundle: true,
    external: ["react", "vue"],
    minify: true,
    format: "esm",
    write: false,
  });
  const bytes = gzipSync(outputFiles[0]!.contents).length;
  console.log(file, bytes, "bytes gzip");
  if (bytes > (file.endsWith("css") ? 1500 : 3500))
    throw Error(file + " exceeds budget");
}
