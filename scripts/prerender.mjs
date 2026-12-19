import { mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { dirname, join, posix, relative, sep } from "node:path";
import { approvedPublicAssets, missingReleaseAssets, releaseAssets, renderSite } from "../.cache/prerender/prerender.js";

const args = process.argv.slice(2);
if (args.length > 1 || (args.length === 1 && args[0] !== "--release")) throw new Error("Use npm run build or npm run build:release");
const mode = args[0] === "--release" ? "release" : "review";
if (mode === "release") {
  const available = new Set((await Promise.all(releaseAssets.map(async (asset) => {
    try { return (await stat(join("dist", asset))).size > 0 ? asset : null; }
    catch { return null; }
  }))).filter(Boolean));
  const missing = missingReleaseAssets(available);
  if (missing.length) throw new Error(`Release blocked: missing approved assets: ${missing.join(", ")}`);
}
const template = await readFile("dist/index.html", "utf8");
const assets = await readdir("dist/assets");
const site = renderSite(template, process.env.SITE_URL, mode);
for (const { path, html, base, lang } of site.documents) {
  const fonts = assets.filter((asset) =>
    /^(manrope-latin(-ext)?-700|inter-latin(-ext)?-(400|500)|jetbrains-mono-latin(-ext)?-500)-normal-.*\.woff2$/.test(asset)
    && (lang === "pl" || !asset.includes("-ext-")),
  );
  const preloads = fonts.map((font) =>
    `<link rel="preload" href="${posix.join(base, "assets", font)}" as="font" type="font/woff2" crossorigin>`,
  ).join("");
  const portrait = path === "index.html" || path === "pl/index.html"
    ? `<link rel="preload" as="image" fetchpriority="high" type="image/avif" imagesrcset="${base}portraits/dawid-600.avif 600w, ${base}portraits/dawid-1200.avif 1200w" imagesizes="(min-width: 1280px) 490px, (min-width: 768px) 40vw, (min-width: 400px) 360px, calc(100vw - 40px)">`
    : "";
  const target = join("dist", path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html.replace("</head>", () => `${preloads}${portrait}</head>`));
  console.log(`Rendered ${target}`);
}
await writeFile("dist/robots.txt", site.robots);
if (site.sitemap) await writeFile("dist/sitemap.xml", site.sitemap);
else await rm("dist/sitemap.xml", { force: true });
const allowed = new Set([...approvedPublicAssets, ...site.documents.map(({ path }) => path), "robots.txt", ...(site.sitemap ? ["sitemap.xml"] : [])]);
// Only the portfolio project scope on a shared Pages origin can be retired here.
if (site.documents[0].base === "/qa-portfolio/") {
  await writeFile("dist/sw.js", await readFile("scripts/retire-legacy-worker.js"));
  allowed.add("sw.js");
}
for (const entry of await readdir("dist", { recursive: true, withFileTypes: true })) {
  if (entry.isDirectory()) continue;
  const path = relative("dist", join(entry.parentPath, entry.name)).split(sep).join("/");
  if (entry.isSymbolicLink() || (!allowed.has(path) && !/^assets\/[\w.-]+\.(js|css|woff2?)$/.test(path))) {
    throw new Error(`Unexpected production artifact: ${path}`);
  }
}
console.log(`Built ${mode} artifact`);
