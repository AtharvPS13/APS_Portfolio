// Create an offline edition of the production build. It can be opened via file://.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { resolve, extname, dirname } from "node:path";

const dist = resolve("dist");
const read = (path) => readFileSync(resolve(dist, path), "utf8");
const mime = {
  ".png": "image/png",
  ".woff": "font/woff",
  ".tmj": "application/json",
  ".pdf": "application/pdf",
};
const dataURL = (path) =>
  "data:" +
  mime[extname(path)] +
  ";base64," +
  readFileSync(resolve(dist, path)).toString("base64");
const world = read("index.html"),
  quick = read("quick/index.html");
const script = world.match(/<script[^>]*src="([^"]+\.js)"[^>]*><\/script>/)[1];
const sheet = world.match(/<link[^>]*href="([^"]+\.css)"[^>]*>/)[1];
const css = read(sheet).replace(
  /url\(\.\.\/art\/field\.woff\)/g,
  "url(" + dataURL("art/field.woff") + ")",
);
const body = (html) => html.match(/<body[^>]*>([\s\S]*)<\/body>/)[1];
const inlineImages = (html) =>
  html.replace(
    /src="(?:\.\.\/)?(art\/[\w-]+\.png)"/g,
    (_, path) => 'src="' + dataURL(path) + '"',
  );
const resume = dataURL("Atharv_Sonje.pdf");
const resumeLinks = (html) =>
  html.replace(
    /href="(?:\.\.\/)?Atharv_Sonje\.pdf"/g,
    'href="#offline-resume" data-resume',
  );
const gameBody = resumeLinks(inlineImages(body(world)))
  .replaceAll('href="quick/"', 'href="#q-home"')
  .replaceAll('href="quick/#', 'href="#q-')
  .replaceAll('href="./"', 'href="#campus"');
const quickBody = resumeLinks(inlineImages(body(quick)))
  .replace(/id="([^"]+)"/g, 'id="q-$1"')
  .replace(/href="#(?!offline-resume)([^"]+)"/g, 'href="#q-$1"')
  .replaceAll('href="../"', 'href="#campus"')
  .replaceAll('href="./"', 'href="#q-home"');
const files = [
  "art/courtyard-tiles.png",
  "art/lab-tiles.png",
  "art/actors.png",
  "art/guide.png",
  "maps/courtyard.tmj",
  "maps/lab.tmj",
  ...["badge0", "badge1", "badge2", "badge3", "prism", "review", "cf"].map(
    (n) => "art/" + n + ".png",
  ),
];
const manifest = Object.fromEntries(files.map((path) => [path, dataURL(path)]));
const glue = `
const world=document.querySelector('#offline-world');
const quick=document.querySelector('#offline-quick');
const pdf=document.querySelector('#offline-resume a').href;
function resumeLinks(root){
  root.querySelectorAll('[data-resume]').forEach(a=>{a.href=pdf;a.download='Atharv_Sonje.pdf';});
}
resumeLinks(document);
document.querySelectorAll('template').forEach(t=>resumeLinks(t.content));
function switchView(){
  const id=location.hash.slice(1);
  const reading=id.startsWith('q-') || id==='offline-resume';
  const dialog=document.querySelector('dialog[open]');
  if(reading && dialog)dialog.close();
  world.hidden=reading;quick.hidden=!reading;
  document.title=reading?'Atharv Sonje · Quick View':'Atharv Sonje · Computing Lab';
  requestAnimationFrame(()=>{
    if(reading && id!=='q-home')document.getElementById(id)?.scrollIntoView();
    else window.scrollTo(0,0);
  });
}
addEventListener('hashchange',switchView);switchView();`;
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Atharv Sonje · Computing Lab</title><style>${css}\n[hidden]{display:none!important}</style></head>
<body><div id="offline-world" hidden>${gameBody}</div><div id="offline-quick">${quickBody}<div class="container" id="offline-resume"><a download="Atharv_Sonje.pdf" href="${resume}">Download résumé PDF</a></div></div><script>window.campusAssets=${JSON.stringify(manifest)};</script><script>${glue}</script><script type="module">${read(script).replaceAll("</script", "<\\/script")}</script></body></html>`;
const out = resolve(process.argv[2] || "dist/Atharv-Computing-Lab.html");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log("Saved", out);
