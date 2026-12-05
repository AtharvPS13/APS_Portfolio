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
  graphite: '<circle cx="5" cy="14" r="3"/><circle cx="16" cy="5" r="3"/><circle cx="19" cy="19" r="3"/><path d="m7 12 7-5m3 1 1.5 8M8 15l8 3"/>',
  "atharvps13-portfolio": '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M2 9h20M8 9v11"/>',
  "password-generator": '<circle cx="7" cy="9" r="4"/><path d="m10 12 9 9 3-3-2-2-2 2-2-2 2-2"/>',
  github: '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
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
const tags = (stack, label = "Technology stack") =>
  `<ul class="tags" aria-label="${label}">${stack.map((item) => `<li>${text(item)}</li>`).join("")}</ul>`;

export function header(quick) {
  const home = quick ? "../" : "./";
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="topbar">
    <a class="wordmark" href="${home}"><span class="monogram" aria-hidden="true"><i></i><i></i><i></i></span><span>${text(data.name)}</span></a>
    <div class="top-actions"><span class="page-context">${quick ? "Quick View" : "Overview"}</span>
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
      <div class="hero-links"><a class="button primary" href="#projects">Explore projects</a><a class="button" href="${escape(data.github)}">${icon("github")} GitHub</a></div>
    </div>
    <nav class="project-index" aria-label="Jump to a project">
      <div class="index-head">${icon("grid")} Projects</div>
      ${data.projects.map((project) => `<a href="#${project.id}" class="${project.accent}"><span class="project-icon">${icon(project.id)}</span><span>${text(project.name)}</span>${icon("arrow")}</a>`).join("")}
    </nav>
  </section>`;
}

// Small, decorative diagrams mirror each project's domain.
const previews = {
  prism: `<div class="mini-window monitor"><div class="mini-title"><i></i><i></i><i></i><span>Prism</span></div><div class="plot"><small>RTT · ms</small><svg viewBox="0 0 260 44" preserveAspectRatio="none"><path d="M0 33h23l6-8 7 8h16l5-4 5 4h18l7-18 8 18h19l6-6 8 6h15l8-26 8 26h15l7-10 7 10h18l6-5 6 5h24l5-8 6 8h11"/></svg></div></div>`,
  reviewpilot: `<div class="mini-window diff"><div class="mini-title"><i></i><i></i><i></i><span>review.yml</span></div><div class="diff-lines"><i></i><i></i><i></i></div><b class="review-check">✓</b></div>`,
  "quick-flow": `<div class="folders"><i></i><i></i><div class="folder-face">${icon("quick-flow")}</div></div>`,
  "cf-recommender": `<div class="mini-window recs"><div class="mini-title"><i></i><i></i><i></i><span>Codeforces</span></div><div class="histogram">${[22, 40, 29, 57, 48, 76, 63, 92].map((h) => `<i style="--height:${h}%"></i>`).join("")}</div></div>`,
};

function repoStar(project) {
  return `<a class="repo-star" href="${escape(project.url)}" target="_blank" rel="noopener noreferrer" aria-label="Star ${text(project.name)} on GitHub">${icon("github")} Star on GitHub ${icon("star")}</a>`;
}

function projectCard(project, quick) {
  const copy = `<p>${text(project.decision)}</p><p>${text(project.result)}</p>`;
  return `<article class="project-card ${project.accent}" id="${project.id}">
    ${quick ? "" : `<div class="card-meta">${icon(project.id)} ${text(project.field)}</div>
      <div class="project-preview" aria-hidden="true">${previews[project.id] ?? icon("code")}</div>`}
    <div class="card-body">
      <h3>${text(project.name)}</h3>
      ${project.alternateName ? `<p class="alternate-name">${text(project.alternateName)} · Team hackathon project</p>` : ""}
      <p>${text(project.summary)}</p>
      ${quick ? copy : ""}
      ${tags(project.stack)}
      ${quick ? "" : `<details><summary>Project details</summary>${copy}</details>`}
      <div class="card-actions">${repoStar(project)}</div>
    </div>
  </article>`;
}

export function projects(quick) {
  const selected = data.projects.filter((project) => project.selected);
  const others = data.projects.filter((project) => !project.selected);
  const rows = others.map((project) => `<article class="other-project ${project.accent}" id="${project.id}">
    <span class="project-icon">${icon(project.id)}</span>
    <div><h3>${text(project.name)}</h3><p>${text(project.summary)}</p></div>
    ${repoStar(project)}
  </article>`).join("");
  return `<section id="projects" class="section">
    <div class="section-heading"><h2>${quick ? "Projects" : "Selected projects"}</h2></div>
    <div class="${quick ? "project-list" : "project-grid"}">${selected.map((project) => projectCard(project, quick)).join("")}</div>
  </section>
  <section id="more-projects" class="section"><div class="section-heading"><h2>More projects</h2></div><div class="other-projects">${rows}</div></section>`;
}

export function background(quick) {
  const root = quick ? "../" : "./";
  return `<section id="skills" class="section"><div class="section-heading"><h2>Skills</h2></div>
    <div class="skill-grid">${data.skills.map((group) => `<div class="panel skill"><h3>${text(group.name)}</h3>${tags(group.tools, "Skills")}</div>`).join("")}</div>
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
