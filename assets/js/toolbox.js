/* Engineer's Toolbox page: hero, tool cards, CAD install box, live embed. */
(function () {
  const P = window.Portfolio;
  const T = window.TOOLBOX;
  const root = document.getElementById("toolbox");
  if (!T) { root.innerHTML = '<div class="container detail-head"><h1>Toolbox data missing</h1></div>'; return; }

  const esc = P.esc;
  const toolCount = T.groups.reduce((n, g) => n + g.tools.length, 0);
  const appName = T.app.split("/").pop();
  const statusLabel = (s) => (s === "ready" ? "Ready" : "WIP");

  root.innerHTML = `
    <section class="container detail-head">
      <a class="back-link" href="resources.html">${P.icons.arrowLeft}All resources</a>
      <div class="tags"><span class="chip chip-accent">Resource</span><span class="chip">${toolCount} tools</span></div>
      <h1>${esc(T.title)}</h1>
      <p class="lead">${esc(T.summary)}</p>
      <div class="detail-actions">
        <a class="btn btn-primary" href="${esc(T.app)}" target="_blank" rel="noopener">Open the toolbox ${P.icons.external}</a>
        <a class="btn" href="${esc(T.app)}" download="${esc(appName)}">${P.icons.download}Download (.html)</a>
        <a class="btn" href="#install">${P.icons.cube}Install in your CAD program</a>
      </div>
      <div class="hero-stats">${(T.highlights || []).map((h) =>
        `<div><div class="stat-num">${esc(h.value)}</div><div class="stat-label">${esc(h.label)}</div></div>`).join("")}</div>
    </section>

    <section class="container">
      <div class="browser-frame reveal">
        <div class="bf-bar"><span class="bf-dots"><i></i><i></i><i></i></span><span class="bf-url">${esc(appName)}</span></div>
        <img src="${esc(T.hero)}" alt="Engineer's Toolbox spur gear calculator">
      </div>
    </section>

    <nav class="subnav" aria-label="Sections"><div class="container">
      <a href="#tools" data-block="tools">What's inside</a>
      <a href="#install" data-block="install">Install in CAD</a>
      <a href="#live" data-block="live">Try it live</a>
    </div></nav>

    <div class="container">
      <section class="block" id="tools">
        <h2><span class="num">01</span>What's inside</h2>
        <div class="tags feature-list">${(T.features || []).map((f) => `<span class="chip">${esc(f)}</span>`).join("")}</div>
        ${T.groups.map((g) => `
          <div class="tool-group">
            <div class="tool-group-head"><span class="eyebrow">${esc(g.name)}</span><span class="tool-group-count">${g.tools.length} tools</span></div>
            <div class="grid tool-grid">
              ${g.tools.map((t) => `
                <a class="card reveal" href="${esc(T.app)}#${esc(t.panel)}" target="_blank" rel="noopener">
                  <div class="card-media"><img src="${esc(t.img)}" alt="${esc(t.name)} screenshot" loading="lazy"></div>
                  <div class="card-body">
                    <h3>${esc(t.name)}</h3>
                    <p>${esc(t.desc)}</p>
                    <span class="card-link">Open tool ${P.icons.external}</span>
                  </div>
                </a>`).join("")}
            </div>
          </div>`).join("")}
      </section>

      <section class="block" id="install">
        <h2><span class="num">02</span>Install in your CAD program</h2>
        <p class="block-intro">Keep the toolbox open right beside your model. Pick your CAD program for setup steps.</p>
        <div class="panel cad-box">
          <div class="cad-tabs" role="tablist" aria-label="CAD programs">
            ${T.cad.map((c, i) => `
              <button role="tab" id="cad-tab-${esc(c.id)}" aria-controls="cad-panel" aria-selected="${i === 0}" data-i="${i}">
                <span>${esc(c.name)}</span>
                <span class="status status-${esc(c.status)}">${statusLabel(c.status)}</span>
              </button>`).join("")}
          </div>
          <div class="cad-body" id="cad-panel" role="tabpanel"></div>
        </div>
      </section>

      <section class="block" id="live">
        <h2><span class="num">03</span>Try it live</h2>
        <p class="block-intro">This is the actual toolbox running in the page. Use the tabs across the top to switch tools.</p>
        <div class="live-frame" id="live-frame">
          <button class="btn btn-primary" id="live-load">Load the live toolbox</button>
        </div>
      </section>
    </div>`;

  /* ---------- CAD tabs ---------- */
  const tabs = [...root.querySelectorAll(".cad-tabs button")];
  const body = root.querySelector("#cad-panel");

  function showCad(i, updateHash) {
    const c = T.cad[i];
    tabs.forEach((t, k) => {
      t.setAttribute("aria-selected", k === i);
      t.tabIndex = k === i ? 0 : -1;
    });
    body.setAttribute("aria-labelledby", `cad-tab-${c.id}`);
    body.innerHTML = `
      <div class="cad-head">
        <h3>${esc(c.name)}</h3>
        <span class="status status-${esc(c.status)}">${c.status === "ready" ? "Ready" : "Work in progress"}</span>
      </div>
      ${c.summary ? `<p class="cad-summary">${esc(c.summary)}</p>` : ""}
      ${c.downloads && c.downloads.length ? `<div class="panel downloads cad-downloads">${c.downloads.map((d) => {
        const name = d.file.split("/").pop();
        return `<div class="dl-row">
          <span class="dl-type ${esc(String(d.type).toLowerCase())}">${esc(d.type)}</span>
          <div class="dl-info"><strong>${esc(d.label)}</strong><span>${esc(name)}</span></div>
          <a class="btn btn-sm" href="${esc(d.file)}" download="${esc(name)}">${P.icons.download}Download</a>
        </div>`;
      }).join("")}</div>` : ""}
      <article class="prose" id="cad-doc"></article>`;
    if (c.doc) P.renderMarkdown(c.doc, body.querySelector("#cad-doc"));
    if (updateHash) history.replaceState(null, "", `#install-${c.id}`);
  }

  tabs.forEach((t) => t.addEventListener("click", () => showCad(+t.dataset.i, true)));
  root.querySelector(".cad-tabs").addEventListener("keydown", (e) => {
    const cur = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
    let n = null;
    if (e.key === "ArrowRight") n = (cur + 1) % tabs.length;
    if (e.key === "ArrowLeft") n = (cur - 1 + tabs.length) % tabs.length;
    if (n !== null) { e.preventDefault(); showCad(n, true); tabs[n].focus(); }
  });

  // Deep link: toolbox.html#install-onshape opens that tab
  const m = location.hash.match(/^#install-(.+)$/);
  const start = m ? Math.max(0, T.cad.findIndex((c) => c.id === m[1])) : 0;
  showCad(start, false);
  if (m) setTimeout(() => document.getElementById("install").scrollIntoView(), 60);

  /* ---------- live embed (loads on demand: the toolbox is ~450 KB) ---------- */
  root.querySelector("#live-load").addEventListener("click", () => {
    const wrap = root.querySelector("#live-frame");
    wrap.innerHTML = `<iframe src="${esc(T.app)}" title="Engineer's Toolbox (live)"></iframe>`;
    wrap.classList.add("loaded");
  });

  /* ---------- subnav highlight ---------- */
  const links = [...root.querySelectorAll(".subnav a")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.dataset.block === e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    root.querySelectorAll(".block").forEach((b) => io.observe(b));
  }

  P.reveal();
})();
