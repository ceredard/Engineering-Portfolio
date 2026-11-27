/* Resources page: one section per RESOURCE_SECTIONS entry. */
(function () {
  const P = window.Portfolio;
  const sections = window.RESOURCE_SECTIONS || [];
  const resources = window.RESOURCES || [];
  const $ = (id) => document.getElementById(id);

  $("jump").innerHTML = sections
    .map((s) => `<a class="filter-chip" href="#${encodeURIComponent(s.id)}">${P.esc(s.title)}</a>`)
    .join("");

  $("sections").innerHTML = sections.map((s) => {
    const items = resources
      .filter((r) => r.section === s.id)
      .sort(P.byDateDesc)
      .map((r) => ({ ...r, sectionTitle: s.title }));
    // Sections with their own page show one big banner instead of cards
    if (s.feature) {
      const f = s.feature;
      return `
        <section class="res-section" id="${P.esc(s.id)}">
          <a class="feature-banner reveal" href="${P.esc(f.page)}">
            <div class="fb-body">
              <span class="eyebrow">${P.esc(f.countLabel || "Featured")}</span>
              <h3>${P.esc(s.title)}</h3>
              <p>${P.esc(s.intro || "")}</p>
              ${f.points ? `<div class="tags">${f.points.map((x) => `<span class="chip">${P.esc(x)}</span>`).join("")}</div>` : ""}
              <div><span class="btn btn-primary">${P.esc(f.cta || "Open")} ${P.icons.arrowRight}</span></div>
            </div>
            <div class="fb-media">${f.image ? `<img src="${P.esc(f.image)}" alt="${P.esc(s.title)} screenshot" loading="lazy">` : ""}</div>
          </a>
        </section>`;
    }
    return `
      <section class="res-section" id="${P.esc(s.id)}">
        <div class="res-section-head">
          <div>
            <span class="eyebrow">${items.length} ${items.length === 1 ? "item" : "items"}</span>
            <h2>${P.esc(s.title)}</h2>
            ${s.intro ? `<p>${P.esc(s.intro)}</p>` : ""}
          </div>
          ${s.link && s.link.url ? `<a class="btn" href="${P.esc(s.link.url)}" target="_blank" rel="noopener">${P.esc(s.link.label)} ${P.icons.external}</a>` : ""}
        </div>
        <div class="grid">
          ${items.length
            ? items.map((r) => P.card(r, `resource.html?id=${encodeURIComponent(r.id)}`)).join("")
            : `<div class="empty" style="grid-column:1/-1">Nothing here yet.</div>`}
        </div>
      </section>`;
  }).join("");

  P.reveal();
})();
