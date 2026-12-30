import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname } from "node:path";
const types: Record<string, string> = {
  ".xml": "application/xml",
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".tgz": "application/gzip",
};
export function serve() {
  return createServer(async (req, res) => {
    let name =
      new URL(req.url!, "http://localhost").pathname.slice(1) || "index.html";
    try {
      if (name.endsWith("/")) name += "index.html";
      if (
        !/^(?:[a-z-]+\/){0,2}[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(name) &&
        name !== "spirket-tour-0.1.0.tgz"
      )
        throw Error();
      const data = await readFile("site-dist/" + name);
      res.setHeader(
        "content-type",
        types[extname(name)] ?? "application/octet-stream",
      );
      res.end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
}
if (import.meta.main)
  serve().listen(4176, "0.0.0.0", () =>
    console.log("Tour preview at http://localhost:4176"),
  );
