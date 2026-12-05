import portfolio from "./content/portfolio.json";

const search = document.querySelector<HTMLDialogElement>("#portfolio-search")!;
const query = document.querySelector<HTMLInputElement>("#search-query")!;
const results = document.querySelector<HTMLUListElement>("#search-results")!;
const status = document.querySelector<HTMLElement>("#search-status")!;
const trigger =
  document.querySelector<HTMLButtonElement>("[data-open-search]")!;
const shortcut = trigger.querySelector("kbd")!;

shortcut.textContent = /Mac|iPhone|iPad/.test(navigator.platform)
  ? "⌘ K"
  : "Ctrl K";
trigger.hidden = false;

const entries = [
  ...portfolio.projects.map((project) => ({
    id: project.id,
    title: project.name,
    type: project.field,
    keywords: [project.alternateName, ...project.stack, project.summary].join(
      " ",
    ),
  })),
  ...Array.from(
    document.querySelectorAll<HTMLAnchorElement>(".sidebar nav a"),
  ).map((link) => ({
    id: link.hash.slice(1),
    title: link.textContent!.trim(),
    type: "Section",
    keywords: "",
  })),
];

function renderResults() {
  const terms = query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const matches = entries.filter(({ title, type, keywords }) => {
    const text = `${title} ${type} ${keywords}`.toLowerCase();
    return terms.every((term) => text.includes(term));
  });
  results.replaceChildren();
  status.textContent =
    matches.length === 1 ? "1 result" : `${matches.length} results`;

  for (const entry of matches) {
    const row = document.createElement("li");
    const link = document.createElement("a");
    const type = document.createElement("small");
    link.href = "#" + entry.id;
    type.textContent = entry.type;
    link.append(entry.title, type);
    row.append(link);
    results.append(row);

    link.addEventListener("click", () => {
      search.close();
      const target = document.getElementById(entry.id);
      if (target) {
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }
    });
  }

  if (!matches.length) {
    const empty = document.createElement("li");
    empty.className = "search-empty";
    empty.textContent = "No matching projects or sections.";
    results.append(empty);
  }
}

function openSearch() {
  if (search.open) return;
  query.value = "";
  renderResults();
  search.showModal();
  query.focus();
}

query.addEventListener("input", renderResults);
trigger.addEventListener("click", openSearch);
search.addEventListener("click", (event) => {
  if (event.target !== search) return;
  const bounds = search.getBoundingClientRect();
  if (
    event.clientX < bounds.left ||
    event.clientX > bounds.right ||
    event.clientY < bounds.top ||
    event.clientY > bounds.bottom
  )
    search.close();
});
document.addEventListener("keydown", (event) => {
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k")
    return;
  event.preventDefault();
  openSearch();
});
search.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    event.preventDefault();
    search.close();
    return;
  }
  const links = Array.from(results.querySelectorAll("a"));
  if (!links.length) return;
  if (event.key === "Enter" && document.activeElement === query) {
    event.preventDefault();
    links[0].click();
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const targets = [query, ...links];
    const delta = event.key === "ArrowDown" ? 1 : -1;
    const index = targets.findIndex(
      (target) => target === document.activeElement,
    );
    targets[(index + delta + targets.length) % targets.length].focus();
  }
});

function highlightSection() {
  const links = document.querySelectorAll<HTMLAnchorElement>(".sidebar nav a");
  const id = location.hash || "#overview";
  const context = document.querySelector(".page-context");
  for (const link of links) {
    const current =
      link.hash === id ||
      (link.hash === "#projects" &&
        portfolio.projects.some((project) => "#" + project.id === id));
    if (current) {
      link.setAttribute("aria-current", "location");
      if (context) context.textContent = link.textContent!.trim();
    } else {
      link.removeAttribute("aria-current");
    }
  }
}

window.addEventListener("hashchange", highlightSection);
highlightSection();
