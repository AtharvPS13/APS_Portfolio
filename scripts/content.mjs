import { readFileSync } from "node:fs";
export const data = JSON.parse(
  readFileSync(
    new URL("../src/content/portfolio.json", import.meta.url),
    "utf8",
  ),
);
const { projects, rankings, honours, skills } = data;
export const sections = [
  ["profile", "Profile card", "About Atharv", "profile"],
  ["projects", "Project lab", "Three engineering projects", "prism"],
  ["skills", "Workbench", "Skills and tools", "review"],
  ["contests", "Contest hall", "Competitive programming", "badge0"],
  ["honours", "Honours board", "Results and milestones", "badge2"],
  ["contact", "Contact terminal", "Email and links", "logo"],
];
const quickId = (id) => (id === "contests" ? "competitive-programming" : id);
const img = (file, root = "") =>
  file === "profile"
    ? '<span class="portrait-icon" aria-hidden="true">AS</span>'
    : `<img class="icon" alt="" src="${root}art/${file}.png" width="24" height="24">`;
const tags = (xs) =>
  '<ul class="tags">' + xs.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
const contact = () =>
  `<p>For project discussions and opportunities, email me or find me on GitHub and LinkedIn.</p><div class="links"><a href="mailto:${data.email}">${data.email}</a><a href="${data.github}">GitHub</a><a href="${data.linkedin}">LinkedIn</a></div>`;
export function projectEntry(p) {
  return `<p class="lead">${p.summary}</p><h3>How it works</h3><p>${p.decision}</p><h3>Result</h3><p>${p.result}</p>${tags(p.stack)}<a class="solid" href="${p.url}">View repository</a>`;
}
function projectLinks(quick, root) {
  return projects
    .map(
      (p) =>
        `<a class="directory-row" ${quick ? "" : 'data-screen="' + p.id + '"'} href="${quick ? "#" : "quick/#"}${p.id}">${img(p.icon, root)}<span><strong>${p.name}</strong><small>${p.field}</small></span></a>`,
    )
    .join("");
}
export function directory() {
  return sections
    .map(
      ([id, label, hint, icon]) =>
        `<a class="directory-row" href="quick/#${quickId(id)}" data-screen="${id}">${img(icon)}<span><strong>${label}</strong><small>${hint}</small></span><i class="chev" aria-hidden="true"></i></a>`,
    )
    .join("");
}
function section(id, quick = false) {
  const root = quick ? "../" : "";
  switch (id) {
    case "profile":
      return `<p class="lead">${data.name}</p><p>${data.role}</p><p>${data.about}</p><p class="fact">${data.education}</p><a class="solid" href="${root}Atharv_Sonje.pdf">View résumé</a>`;
    case "projects":
      return projectLinks(quick, root);
    case "skills":
      return skills
        .map((s) => {
          const p = projects.find((x) => x.id === s.project);
          return `<div class="record"><h3>${s.name}</h3><p>${s.tools}</p><a ${quick ? "" : 'data-screen="' + p.id + '"'} href="${quick ? "#" : "quick/#"}${p.id}">${p.name}</a></div>`;
        })
        .join("");
    case "contests":
      return `<p class="lead">1,600+ problems solved</p><p>Ratings from my résumé.</p>${quick ? "" : '<div id="pin-preview" aria-live="polite"></div>'}<div class="ranks">${rankings
        .map((r, i) => {
          const inner = `${img("badge" + i, root)}<span><strong>${r.name}</strong><small>${r.rank}</small></span><b>${r.rating}</b>`;
          return quick
            ? `<div class="rank">${inner}</div>`
            : `<button class="rank" data-pin="${i}" aria-pressed="${i === 0}">${inner}</button>`;
        })
        .join("")}</div>`;
    case "honours":
      return honours
        .map(
          (h) =>
            `<div class="record"><h3>${h.title}</h3><p>${h.text}</p></div>`,
        )
        .join("");
    case "contact":
      return contact();
  }
}
export function templates() {
  return [
    ["menu", "Campus menu", directory()],
    ...sections.map(([id, label]) => [id, label, section(id)]),
    ...projects.map((p) => [p.id, p.name, projectEntry(p)]),
  ]
    .map(
      ([id, title, html]) =>
        `<template id="entry-${id}" data-title="${title}">${html}</template>`,
    )
    .join("");
}
export function quickBody() {
  return `<div class="quick-intro"><h1>${data.name}</h1><p class="lead">${data.role}</p><p>${data.intro}</p><div class="links"><a href="../Atharv_Sonje.pdf">Résumé</a><a href="${data.github}">GitHub</a><a href="mailto:${data.email}">Email</a></div></div>
<nav class="quick-index" aria-label="Portfolio sections">${[
    ["projects", "Projects"],
    ["competitive-programming", "Competitive programming"],
    ["skills", "Skills"],
    ["honours", "Honours"],
    ["profile", "About"],
    ["contact", "Contact"],
  ]
    .map(([id, label]) => `<a href="#${id}">${label}</a>`)
    .join("")}</nav>
<section id="projects"><h2>Projects</h2>${projects.map((p) => `<article id="${p.id}" class="quick-card"><div class="entry-heading">${img(p.icon, "../")}<h3>${p.name}</h3></div>${projectEntry(p).replaceAll("<h3>", "<h4>").replaceAll("</h3>", "</h4>")}</article>`).join("")}</section>
${[
  ["contests", "Competitive programming"],
  ["skills", "Skills"],
  ["honours", "Honours"],
  ["profile", "About"],
  ["contact", "Contact"],
]
  .map(
    ([id, label]) =>
      `<section id="${quickId(id)}"><h2>${label}</h2>${section(id, true)}</section>`,
  )
  .join("")}`;
}
export function projectCards() {
  return data.projects
    .map(
      (p) =>
        `<article class="project-card"><div class="card-top">${img(p.icon)}<span>${p.field}</span></div><h3><a data-screen="${p.id}" href="quick/#${p.id}">${p.name}</a></h3><p>${p.summary}</p><a class="code-link" href="${p.url}">GitHub repository</a></article>`,
    )
    .join("");
}
