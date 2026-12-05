(() => {
  const sections = Array.from(document.querySelectorAll("[data-projects]"));
  const cards = Array.from(document.querySelectorAll("[data-project]"));
  const allowed = new Set(cards.map((card) => card.dataset.project));
  const storageKey = "atharv-portfolio-stars";

  function readStars() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return new Set(
        Array.isArray(saved) ? saved.filter((id) => allowed.has(id)) : [],
      );
    } catch {
      return new Set();
    }
  }

  let stars = readStars();

  function update() {
    for (const section of sections) {
      const filter = section.querySelector("[data-star-filter]");
      const filtered = filter.getAttribute("aria-pressed") === "true";
      filter.querySelector("[data-star-count]").textContent = stars.size;
      section.querySelector("[data-star-empty]").hidden =
        !filtered || stars.size > 0;
      for (const card of section.querySelectorAll("[data-project]")) {
        const starred = stars.has(card.dataset.project);
        const button = card.querySelector("[data-star]");
        card.hidden = filtered && !starred;
        button.setAttribute("aria-pressed", String(starred));
        button.title = starred
          ? "Remove from starred projects"
          : "Save to starred projects";
      }
    }
  }

  for (const section of sections) {
    const filter = section.querySelector("[data-star-filter]");
    filter.hidden = false;
    filter.addEventListener("click", () => {
      const filtered = filter.getAttribute("aria-pressed") === "true";
      filter.setAttribute("aria-pressed", String(!filtered));
      update();
    });

    for (const button of section.querySelectorAll("[data-star]")) {
      button.hidden = false;
      button.addEventListener("click", () => {
        const id = button.dataset.star;
        const hadStar = stars.has(id);
        if (hadStar) stars.delete(id);
        else stars.add(id);
        try {
          localStorage.setItem(storageKey, JSON.stringify([...stars]));
        } catch {
          // Keep the current selection available when storage is blocked.
        }
        update();
        if (button.closest("[data-project]").hidden) filter.focus();
        const name = button
          .closest("[data-project]")
          .querySelector("h3").textContent;
        section.querySelector("[data-star-status]").textContent = hadStar
          ? name + " removed from starred projects."
          : name + " added to starred projects.";
      });
    }
  }

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      stars = readStars();
      update();
    }
  });

  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.matches("[data-project][hidden]")) {
      target
        .closest("[data-projects]")
        .querySelector("[data-star-filter]")
        .setAttribute("aria-pressed", "false");
      update();
      target.scrollIntoView();
    }
  });
  update();
})();
