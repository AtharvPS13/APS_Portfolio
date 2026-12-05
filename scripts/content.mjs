import { readFileSync } from "node:fs";

export const data = JSON.parse(
  readFileSync(
    new URL("../src/content/portfolio.json", import.meta.url),
    "utf8",
  ),
);
export const sections = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "projects", label: "Projects", icon: "grid" },
  { id: "skills", label: "Skills", icon: "code" },
  {
    id: "competitive-programming",
    label: "Competitive programming",
    icon: "chart",
  },
  { id: "honours", label: "Honours", icon: "award" },
  { id: "profile", label: "About", icon: "user" },
  { id: "experience", label: "Experience", icon: "briefcase" },
  { id: "contact", label: "Contact", icon: "mail" },
];
const symbols = {
  star: '<path d="m12 2 3 6.3 7 .9-5.1 5 1.3 7-6.2-3.4L5.8 21l1.3-6.8L2 9.2l7-.9z"/>',
  briefcase:
    '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18m-9 0v3"/>',
  home: '<path d="m3 10 9-7 9 7v11H3zM9 21v-7h6v7"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  code: '<path d="m8 6-6 6 6 6m8 0 6-6-6-6m-2-3-4 18"/>',
  chart: '<path d="M3 3v18h18M7 16v-4m5 4V8m5 8V5"/>',
  award: '<circle cx="12" cy="9" r="5"/><path d="m8 13-2 8 6-3 6 3-2-8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>',
  file: '<path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10zM13 3v7h7M8 14h8m-8 3h6"/>',
  link: '<path d="M9 5h10v10m0-10-14 14"/>',
  prism: '<path d="M2 13h5l3-7 4 13 3-6h5"/>',
  reviewpilot:
    '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="6" r="2"/><path d="M6 7v10m12-9a8 8 0 0 1-8 8H6"/>',
  "quick-flow":
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18m-12 0v10m3-6h5m-5 3h5"/>',
  "cf-recommender": '<path d="M4 20h16M7 17v-5m5 5V8m5 9V4"/>',
};
export const icon = (name) =>
  `<svg aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;

const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const text = (value) => escape(value);
const source = (href, label) =>
  `<a class="text-link" href="${escape(href)}">${label}</a>`;
const tags = (stack) =>
  `<ul class="tags" aria-label="Technology stack">${stack.map((item) => `<li>${text(item)}</li>`).join("")}</ul>`;

export function header(quick) {
  const home = quick ? "../" : "./";
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <a class="wordmark" href="${home}"><span class="monogram" aria-hidden="true">AS</span><span>${text(data.name)}</span></a>
    <div class="top-actions">
      ${quick ? "" : `<button type="button" class="search-trigger" aria-label="Search portfolio" data-open-search hidden>${icon("search")}<span>Search portfolio</span><kbd>Ctrl K</kbd></button>`}
      <a class="quick-link" href="${quick ? "../" : "quick/"}">${quick ? "Portfolio" : "Quick View"}</a>
      <a class="button primary resume" href="${home}Atharv_Sonje.pdf">${icon("file")} Résumé</a>
    </div>
  </header>`;
}

export function navigation(quick) {
  const list = sections.filter(({ id }) => id !== "overview" || !quick);
  return list
    .map(
      ({ id, label, icon: key }) =>
        `<a href="#${id}" ${id === "overview" ? 'aria-current="location"' : ""}>${icon(key)} <span>${label}</span></a>`,
    )
    .join("");
}

export function hero() {
  return `<section class="hero" id="overview">
    <div class="hero-copy">
      <p class="eyebrow">Computer Science · IIIT Jabalpur</p>
      <h1>Atharv <mark>Sonje</mark></h1>
      <p class="hero-intro">${text(data.intro)}</p>
      <div class="hero-links"><a class="button primary" href="#projects">Explore projects</a><a class="button" href="${escape(data.github)}">GitHub ${icon("link")}</a></div>
    </div>
    <div class="hero-visual" aria-hidden="true">
      <div class="visual-grid"></div>
      <div class="visual-window window-back">
        <div class="window-bar"><i></i><i></i><i></i><span>review.yml</span></div>
        <div class="code-preview"><p><b>1</b><span>name:</span> ReviewPilot</p><p><b>2</b><span>on:</span> pull_request</p><p><b>3</b><span>jobs:</span></p><p><b>4</b> &nbsp; review:</p></div>
      </div>
      <div class="visual-window window-front">
        <div class="window-bar"><i></i><i></i><i></i><span>Prism</span></div>
        <div class="window-body"><span class="visual-label">ROUND-TRIP LATENCY</span><span class="visual-value">RTT <small>ms</small></span>
        <div class="bars">${[24, 38, 28, 46, 33, 61, 44, 77, 53, 94, 69, 57, 78, 49].map((height) => `<i style="--height:${height}%"></i>`).join("")}</div></div>
      </div>
    </div>
  </section>`;
}

function projectCard(project, quick) {
  const copy = `<p>${text(project.decision)}</p><p>${text(project.result)}</p>`;
  return `<article class="project-card ${project.accent}" id="${project.id}" data-project="${project.id}">
      ${quick ? "" : `<div class="card-meta"><span class="project-icon">${icon(project.id)}</span><span>${text(project.field)}</span></div>`}
      <h3>${text(project.name)}</h3>
      ${project.alternateName ? `<p class="alternate-name">${text(project.alternateName)} · Team hackathon project</p>` : ""}
      <p>${text(project.summary)}</p>
      ${quick ? copy : ""}
      ${tags(project.stack)}
      <div class="card-actions">${source(project.url, "GitHub " + icon("link"))}
        <button type="button" class="star-button" data-star="${project.id}" aria-label="Star ${text(project.name)}" aria-pressed="false" hidden>${icon("star")}<span class="star-sparkle" aria-hidden="true"></span></button></div>
      ${quick ? "" : `<details><summary>Project details</summary>${copy}</details>`}
    </article>`;
}

export function projects(quick) {
  return `<section id="projects" class="section" data-projects>
    <div class="section-heading"><h2>${quick ? "Projects" : "Selected projects"}</h2><button class="star-filter" type="button" data-star-filter aria-pressed="false" title="Show projects saved in this browser" hidden>${icon("star")} Starred <span data-star-count>0</span></button></div>
    <div class="${quick ? "project-list" : "project-grid"}">${data.projects.map((project) => projectCard(project, quick)).join("")}</div>
    <p class="panel empty-stars" data-star-empty hidden>Star a project to save it here.</p>
    <p class="visually-hidden" data-star-status role="status"></p>
  </section>`;
}

export function background(quick) {
  const root = quick ? "../" : "./";
  return `<section id="skills" class="section"><div class="section-heading"><h2>Skills</h2></div>
    <div class="skill-grid">${data.skills.map((group) => `<div class="panel skill"><h3>${text(group.name)}</h3><p>${text(group.description)}</p>${tags(group.tools)}<a class="text-link" href="#${group.project}">${text(data.projects.find((p) => p.id === group.project).name)}</a></div>`).join("")}</div>
  </section>
  <section id="competitive-programming" class="section"><div class="section-heading"><h2>Competitive programming</h2></div>
    <div class="rank-panel panel"><table aria-label="Competitive programming ratings"><thead><tr><th scope="col">Platform</th><th scope="col">Rank</th><th scope="col">Rating</th></tr></thead><tbody>${data.rankings.map(({ name, rank, rating, logo }) => `<tr><th scope="row"><span class="platform-name"><img src="${root}platforms/${logo}" width="20" height="20" alt="">${text(name)}</span></th><td>${text(rank)}</td><td>${text(rating)}</td></tr>`).join("")}</tbody></table></div>
  </section>
  <section id="honours" class="section"><div class="section-heading"><h2>Honours</h2></div>
    <div class="honour-grid">${data.honours.map(({ title, text: description }) => `<div class="panel honour"><span class="project-icon">${icon("award")}</span><div><h3>${text(title)}</h3><p>${text(description)}</p></div></div>`).join("")}</div>
  </section>
  <section id="profile" class="section"><div class="section-heading"><h2>About</h2></div><div class="panel prose">${data.about.map((paragraph) => `<p>${text(paragraph)}</p>`).join("")}<p class="education">${text(data.education)}</p></div></section>
  <section id="experience" class="section"><div class="section-heading"><h2>Experience</h2></div>
    <div class="experience-list">${data.experience.map(({ role, organisation, period, highlights }) => `<article class="panel experience"><div><h3>${text(role)}</h3><p class="organisation">${text(organisation)}</p><ul>${highlights.map((highlight) => `<li>${text(highlight)}</li>`).join("")}</ul></div><p class="period">${text(period)}</p></article>`).join("")}</div>
  </section>
  <section id="contact" class="section"><div class="section-heading"><h2>Contact</h2></div><div class="panel contact-links">${source("mailto:" + data.email, icon("mail") + " " + text(data.email))}${source(data.github, "GitHub " + icon("link"))}${source(data.linkedin, "LinkedIn " + icon("link"))}</div></section>`;
}

export function footer() {
  return `<footer><span>${text(data.name)}</span></footer>`;
}
