/* Shared code for every page: header, footer, theme toggle, helpers. */
(function () {
  const S = window.SITE || {};
  const P = (window.Portfolio = {});

  /* ---------- helpers ---------- */
  P.esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  P.param = (k) => new URLSearchParams(location.search).get(k);

  P.fmtDate = (d) => {
    if (!d) return "";
    const [y, m] = String(d).split("-");
    if (!m) return y;
    return new Date(+y, +m - 1).toLocaleString("en-US", { month: "short", year: "numeric" });
  };

  P.byDateDesc = (a, b) => String(b.date || "").localeCompare(String(a.date || ""));

  P.initials = (t) =>
    String(t || "?")
      .replace(/^example:\s*/i, "")
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join("");

  // true for links to other websites (opens in a new tab instead of downloading)
  P.isExternal = (url) => {
    try {
      const u = new URL(url, location.href);
      return /^https?:$/.test(u.protocol) && u.origin !== location.origin;
    } catch { return false; }
  };

  /* ---------- per-project files ----------
     data/projects.js lists folder names in PROJECT_LIST. Each folder's
     project.js calls Portfolio.addProject({...}). Paths inside it are
     resolved relative to that folder. P.ready resolves once all are in. */
  const loadedProjects = [];
  const resolveFrom = (base, p) =>
    !p || /^([a-z][a-z0-9+.-]*:|\/|#)/i.test(p) ? p : new URL(p, base).href;

  P.addProject = (data) => {
    const src = (document.currentScript && document.currentScript.src) || location.href;
    const r = (p) => resolveFrom(src, p);
    const d = { ...data };
    if (!d.id) d.id = (src.match(/projects\/([^/]+)\/project\.js/) || [])[1];
    d.cover = r(d.cover);
    if (d.demo) d.demo = { ...d.demo, file: r(d.demo.file) };
    if (d.gallery) d.gallery = d.gallery.map((g) => ({ ...g, src: r(g.src) }));
    ["downloads", "models", "layers", "docs"].forEach((k) => {
      if (d[k]) d[k] = d[k].map((x) => ({
        ...x,
        file: r(x.file),
        ...(x.parts ? { parts: x.parts.map((p) => ({ ...p, file: r(p.file) })) } : {})
      }));
    });
    loadedProjects.push(d);
  };

  P.ready = (function () {
    const ids = window.PROJECT_LIST;
    if (!Array.isArray(ids)) return Promise.resolve();
    return Promise.all(ids.map((id) => new Promise((done) => {
      const s = document.createElement("script");
      s.src = `projects/${encodeURIComponent(id)}/project.js`;
      s.onload = done;
      s.onerror = () => { console.warn(`Portfolio: couldn't load projects/${id}/project.js. Check the folder name in data/projects.js.`); done(); };
      document.head.appendChild(s);
    }))).then(() => {
      window.PROJECTS = loadedProjects.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    });
  })();

  P.icons = {
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrowLeft: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 18l-6-6 6-6"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 10l6 6 6-6M4 20h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.79-1.7-2.79-1.7 0-1.96 1.33-1.96 2.7V21h-4z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
    cube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    code: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16"/></svg>',
    wrench: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 13a7 7 0 0 1-8.6 1.6L6 21l-3-3 6.4-6.4A7 7 0 0 1 11 3z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>'
  };

  /* cover image or blueprint fallback tile */
  // cover image → icon/logo on a blueprint tile → initials on a blueprint tile
  P.cover = (item, eager) =>
    item.cover
      ? `<img src="${P.esc(item.cover)}" alt="${P.esc(item.title)}" ${item.coverPosition ? `style="object-position:${P.esc(item.coverPosition)}"` : ""} ${eager ? "" : 'loading="lazy"'}>`
      : item.icon
        ? `<div class="cover-fallback"><span class="icon-tile"><img src="${P.esc(item.icon)}" alt="${P.esc(item.title)} logo"></span></div>`
        : `<div class="cover-fallback"><span>${P.esc(P.initials(item.title))}</span></div>`;

  /* project / resource card */
  P.card = (item, href) => {
    const badges = [];
    if (item.models && item.models.length) badges.push("3D");
    if (item.downloads && item.downloads.length) badges.push("CAD");
    if (item.docs && item.docs.length) badges.push("DOCS");
    return `
      <a class="card reveal" href="${href}">
        <div class="card-media">
          ${P.cover(item)}
          ${badges.length ? `<div class="card-badges">${badges.map((b) => `<span class="badge">${b}</span>`).join("")}</div>` : ""}
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span class="chip chip-accent">${P.esc(item.category || item.sectionTitle || "Project")}</span>
            <span>${P.esc(P.fmtDate(item.date))}</span>
          </div>
          <h3>${P.esc(item.title)}</h3>
          <p>${P.esc(item.summary || "")}</p>
          ${item.tags && item.tags.length ? `<div class="tags">${item.tags.map((t) => `<span class="chip">${P.esc(t)}</span>`).join("")}</div>` : ""}
        </div>
      </a>`;
  };

  P.socialButtons = (cls = "btn") => {
    const L = S.links || {};
    const out = [];
    if (L.linkedin) out.push(`<a class="${cls}" href="${P.esc(L.linkedin)}" target="_blank" rel="noopener">${P.icons.linkedin}LinkedIn</a>`);
    if (L.github) out.push(`<a class="${cls}" href="${P.esc(L.github)}" target="_blank" rel="noopener">${P.icons.github}GitHub</a>`);
    if (L.makerworld) out.push(`<a class="${cls}" href="${P.esc(L.makerworld)}" target="_blank" rel="noopener">${P.icons.cube}MakerWorld</a>`);
    if (S.email) out.push(`<a class="${cls}" href="mailto:${P.esc(S.email)}">${P.icons.mail}Email</a>`);
    return out.join("");
  };

  /* reveal-on-scroll for elements with .reveal (call after rendering) */
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -40px 0px" })
    : null;
  P.reveal = (root = document) => {
    root.querySelectorAll(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  };

  /* ---------- theme ---------- */
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} }
  };
  const saved = store.get("theme");
  if (saved === "light" || saved === "dark") document.documentElement.dataset.theme = saved;
  const currentTheme = () =>
    document.documentElement.dataset.theme ||
    (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");

  /* ---------- header & footer ---------- */
  const page = document.body.dataset.page;
  const navItem = (href, label, key) =>
    `<a href="${href}" class="${page === key ? "active" : ""}">${label}</a>`;

  const header = document.getElementById("site-header");
  if (header) {
    header.outerHTML = `
      <header class="site-header">
        <div class="container nav">
          <a class="brand" href="index.html">${S.logo
            ? `<img class="brand-logo" src="${P.esc(S.logo)}" alt="Redard Engineering Group logo">`
            : `<span class="brand-mark">${P.esc(S.initials || P.initials(S.name))}</span>`}<span>${P.esc(S.name || "Portfolio")}</span></a>
          <nav class="nav-links" id="nav-links" aria-label="Main">
            ${navItem("index.html", "Home", "home")}
            ${navItem("projects.html", "Projects", "projects")}
            ${navItem("resources.html", "Resources", "resources")}
            ${navItem("index.html#about", "About", "about")}
          </nav>
          <div class="nav-actions">
            <button class="icon-btn" id="theme-toggle" aria-label="Toggle light/dark theme"></button>
            <button class="icon-btn menu-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false">${P.icons.menu}</button>
          </div>
        </div>
      </header>`;

    const tbtn = document.getElementById("theme-toggle");
    const paint = () => (tbtn.innerHTML = currentTheme() === "dark" ? P.icons.sun : P.icons.moon);
    paint();
    tbtn.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      document.documentElement.dataset.theme = next;
      store.set("theme", next);
      paint();
      window.dispatchEvent(new CustomEvent("themechange", { detail: next }));
    });

    const mbtn = document.getElementById("menu-btn");
    const links = document.getElementById("nav-links");
    mbtn.addEventListener("click", () => {
      const open = links.classList.toggle("open");
      mbtn.setAttribute("aria-expanded", open);
    });
    links.addEventListener("click", (e) => { if (e.target.tagName === "A") links.classList.remove("open"); });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.outerHTML = `
      <footer class="site-footer">
        <div class="container footer-inner">
          <div class="footer-cta">
            <h3>Let's build something.</h3>
            <p>${P.esc(S.role || "")}${S.location ? " · " + P.esc(S.location) : ""}</p>
          </div>
          <div class="footer-links">${P.socialButtons("btn btn-sm")}${S.resume ? `<a class="btn btn-sm btn-primary" href="${P.esc(S.resume)}" target="_blank">${P.icons.file}Resume</a>` : ""}</div>
        </div>
        <div class="container footer-bottom">
          <span>© ${new Date().getFullYear()} ${P.esc(S.name || "")}</span>
          <span><a href="projects.html">Projects</a> · <a href="resources.html">Resources</a></span>
        </div>
      </footer>`;
  }

  /* ---------- Markdown docs ---------- */
  // Renders a .md file into el. Relative image/link paths inside the
  // Markdown are resolved relative to the .md file's own folder.
  P.renderMarkdown = async (file, el) => {
    el.innerHTML = '<p style="color:var(--muted)">Loading…</p>';
    if (location.protocol === "file:") {
      el.innerHTML = `<div class="notice">Docs load when the site is served over http. Open the folder in VS Code and click <strong>Go Live</strong> instead of double-clicking the HTML file.</div>`;
      return;
    }
    try {
      const res = await fetch(file);
      if (!res.ok) throw new Error(res.status + " " + res.statusText);
      const md = await res.text();
      el.innerHTML = window.marked ? window.marked.parse(md) : `<pre>${P.esc(md)}</pre>`;
      const base = new URL(file, location.href);
      el.querySelectorAll("img[src]").forEach((img) => {
        img.src = new URL(img.getAttribute("src"), base).href;
        img.loading = "lazy";
      });
      el.querySelectorAll("a[href]").forEach((a) => {
        const h = a.getAttribute("href");
        if (h.startsWith("#") || h.startsWith("mailto:")) return;
        if (P.isExternal(h)) { a.target = "_blank"; a.rel = "noopener"; return; }
        a.href = new URL(h, base).href;
      });
    } catch (err) {
      el.innerHTML = `<div class="notice">Couldn't load <code>${P.esc(file)}</code> (${P.esc(err.message)}). Check the path in the data file.</div>`;
    }
  };
})();
