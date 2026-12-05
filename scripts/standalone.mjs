// Package the static portfolio and recruiter view into a file that opens offline.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, extname, resolve } from "node:path";

const dist = resolve("dist");
const read = (path) => readFileSync(resolve(dist, path), "utf8");
const origin = "https://portfolio.invalid";
const mime = {
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

function embed(path) {
  return (
    "data:" +
    mime[extname(path).toLowerCase()] +
    ";base64," +
    readFileSync(resolve(dist, path)).toString("base64")
  );
}

function localURL(href, from) {
  const url = new URL(href, origin + "/" + from);
  return url.origin === origin ? url : null;
}

function inlineAsset(href, from) {
  if (href.startsWith("#")) return href;
  const url = localURL(href, from);
  if (!url) return href;
  const path = decodeURIComponent(url.pathname.slice(1));
  return mime[extname(path).toLowerCase()] && existsSync(resolve(dist, path))
    ? embed(path) + url.hash
    : href;
}

const pages = [
  { page: "index.html", view: "offline-portfolio", prefix: "" },
  { page: "quick/index.html", view: "offline-quick", prefix: "q-" },
].map((page) => ({ ...page, html: read(page.page) }));
const [portfolio, quick] = pages;

const stylesheetPaths = new Set();
for (const { page, html } of pages) {
  for (const link of html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/gi)) {
    const href = link[0].match(/\bhref="([^"]+)"/)?.[1];
    const url = href && localURL(href, page);
    if (url) stylesheetPaths.add(url.pathname.slice(1));
  }
}
const css = [...stylesheetPaths]
  .map((path) =>
    read(path).replace(
      /url\(\s*(?:"([^"]*)"|'([^']*)'|([^)'"]+))\s*\)/g,
      (_, double, single, unquoted) =>
        "url(" +
        JSON.stringify(
          inlineAsset((double ?? single ?? unquoted).trim(), path),
        ) +
        ")",
    ),
  )
  .join("\n");

const idReferences =
  /\s(aria-(?:activedescendant|controls|describedby|details|errormessage|flowto|labelledby|owns)|for|headers|list)="([^"]+)"/g;

function linkAttributes(href, source) {
  const url = localURL(href, source.page);
  if (!url) return ' href="' + href + '"';
  if (url.pathname === "/Atharv_Sonje.pdf") {
    return ' href="#offline-resume" data-offline-resume';
  }
  const page = pages.find(
    (entry) =>
      url.pathname === "/" + entry.page ||
      url.pathname === "/" + entry.page.replace("index.html", ""),
  );
  if (!page) return ' href="' + href + '"';
  const target = url.hash ? page.prefix + url.hash.slice(1) : page.view;
  return ' href="#' + target + '"';
}

function inlineBody(page) {
  const body = page.html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1];
  if (!body) throw Error("No page body in " + page.page);
  return body
    .replace(/<script\b[^>]*><\/script>/gi, "")
    .replace(/<[a-z][^>]*>/gi, (tag) =>
      tag
        .replace(/\sid="([^"]+)"/g, (_, id) => ' id="' + page.prefix + id + '"')
        .replace(
          idReferences,
          (_, name, ids) =>
            " " +
            name +
            '="' +
            ids
              .split(/\s+/)
              .map((id) => page.prefix + id)
              .join(" ") +
            '"',
        )
        .replace(/\shref="([^"]+)"/g, (_, href) => linkAttributes(href, page))
        .replace(
          /\s(src|poster)="([^"]+)"/g,
          (_, attr, href) =>
            " " + attr + '="' + inlineAsset(href, page.page) + '"',
        ),
    );
}

const fontLicensePath = resolve(dist, "fonts/bricolage-OFL.txt");
const fontLicense = existsSync(fontLicensePath)
  ? "<!-- Bricolage Grotesque font license\n" +
    readFileSync(fontLicensePath, "utf8").replaceAll("-->", "-- >") +
    "\n-->"
  : "";
const viewCSS = `
#offline-portfolio, #offline-resume, [data-open-search] { display: none !important; }
#offline-portfolio:target, #offline-portfolio:has(:target), #offline-resume:target { display: block !important; }
#offline-portfolio:target ~ #offline-quick, #offline-portfolio:has(:target) ~ #offline-quick,
body:has(#offline-resume:target) #offline-quick { display: none !important; }
#offline-resume { padding: 3rem 1.5rem; max-width: 36rem; margin-inline: auto; }
#offline-resume p { margin-block: 1rem; }
`;
const glue = `
const pdf = document.getElementById("offline-pdf").href;
for (const link of document.querySelectorAll("[data-offline-resume]")) {
  link.href = pdf;
  link.download = "Atharv_Sonje.pdf";
}
`;

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atharv Sonje · Offline portfolio</title>
  ${fontLicense}
  <style>${css}\n${viewCSS}</style>
</head>
<body>
  <div id="${portfolio.view}">${inlineBody(portfolio)}</div>
  <div id="${quick.view}">${inlineBody(quick)}</div>
  <section id="offline-resume">
    <h1>Atharv Sonje’s résumé</h1>
    <p><a id="offline-pdf" href="${embed("Atharv_Sonje.pdf")}" download="Atharv_Sonje.pdf">Download résumé PDF</a></p>
    <p><a href="#offline-quick">Return to Quick View</a></p>
  </section>
  <script>${glue}
${read("favourites.js")}</script>
</body>
</html>
`;

const output = resolve(process.argv[2] || "dist/Atharv-Computing-Lab.html");
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, html);
console.log("Saved", output);
