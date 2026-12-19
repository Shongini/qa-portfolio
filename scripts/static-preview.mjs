import { URL } from "node:url";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = resolve("dist");
const base = process.env.VITE_BASE === "/" ? "/" : "/qa-portfolio/";
const types = new Map([
  [".pdf", "application/pdf"], [".ico", "image/x-icon"], [".xml", "application/xml; charset=utf-8"], [".txt", "text/plain; charset=utf-8"],
  [".html", "text/html; charset=utf-8"], [".css", "text/css"], [".js", "text/javascript"],
  [".woff2", "font/woff2"], [".woff", "font/woff"], [".svg", "image/svg+xml"], [".avif", "image/avif"], [".webp", "image/webp"], [".jpg", "image/jpeg"], [".png", "image/png"],
]);

createServer((request, response) => {
  void serve(request.url ?? "/", response).catch(() => {
    response.writeHead(500).end();
  });
}).listen(Number(process.env.PORTFOLIO_PREVIEW_PORT ?? 4182), "127.0.0.1");

async function serve(url, response) {
  const { pathname, search } = new URL(url, "http://localhost");
  if (pathname.startsWith(base)) {
    const relative = decodeURIComponent(pathname.slice(base.length));
    const file = resolve(root, relative, ...(pathname.endsWith("/") ? ["index.html"] : []));
    if (file.startsWith(root + sep)) {
      try {
        const content = await readFile(file);
        response.writeHead(200, { "Content-Type": types.get(extname(file)) ?? "application/octet-stream" }).end(content);
        return;
      } catch {
        if (!pathname.endsWith("/")) {
          try {
            await readFile(resolve(file, "index.html"));
            response.writeHead(308, { Location: pathname + "/" + search }).end();
            return;
          } catch {
            // Only existing directory entries redirect to the trailing-slash URL.
          }
        }
      }
    }
  }
  response.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }).end(await readFile(resolve(root, "404.html")));
}
