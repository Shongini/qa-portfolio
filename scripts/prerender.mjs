import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, join, posix } from "node:path";
import { documents } from "../.cache/prerender/prerender.js";

const template = await readFile("dist/index.html", "utf8");
const assets = await readdir("dist/assets");
for (const { path, html, base, lang } of documents(template)) {
  const fonts = assets.filter((asset) =>
    /^(manrope|inter)-latin(-ext)?-(700|500)-normal-.*\.woff2$/.test(asset)
    && (lang === "pl" || !asset.includes("-ext-")),
  );
  const preloads = fonts.map((font) =>
    `<link rel="preload" href="${posix.join(base, "assets", font)}" as="font" type="font/woff2" crossorigin>`,
  ).join("");
  const target = join("dist", path);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html.replace("</head>", () => `${preloads}</head>`));
  console.log(`Rendered ${target}`);
}
