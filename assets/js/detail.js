/* Detail page for one project or resource (project.html?id=… / resource.html?id=…).
   Sections appear only when the item has data for them. */
const P = window.Portfolio;
const S = window.SITE || {};
await P.ready;   // wait for the per-project files to load
const kind = document.body.dataset.kind === "resource" ? "resource" : "project";
const list = kind === "resource" ? window.RESOURCES || [] : window.PROJECTS || [];
const sections = window.RESOURCE_SECTIONS || [];
const root = document.getElementById("detail");
const id = P.param("id");
const item = list.find((x) => x.id === id);
const back = kind === "resource"
  ? { href: "resources.html", label: "All resources" }
  : { href: "projects.html", label: "All projects" };

if (!item) {
  root.innerHTML = `
    <div class="container detail-head">
      <a class="back-link" href="${back.href}">${P.icons.arrowLeft}${back.label}</a>
      <h1>Not found</h1>
      <p class="lead">There's no ${kind} with the id <code>${P.esc(id || "(none)")}</code>. Check the link or the <code>id</code> in the data file.</p>
    </div>`;
} else {
  render();
}

function render() {
  document.title = `${item.title}${S.name ? " | " + S.name : ""}`;
  const groupLabel = kind === "resource"
    ? (sections.find((s) => s.id === item.section) || {}).title || "Resource"
    : item.category || "Project";

  const has = (k) => Array.isArray(item[k]) && item[k].length > 0;
  const blocks = [];
  if (item.video) blocks.push(["video", kind === "resource" ? "Tutorial video" : "Video"]);
  if (has("gallery")) blocks.push(["gallery", "Gallery"]);
  if (has("models")) blocks.push(["model", "3D Model"]);
  if (has("layers")) blocks.push(["layers", "PCB Layers"]);
  if (item.demo) blocks.push(["demo", item.demo.label || "Live demo"]);
  if (has("specs")) blocks.push(["specs", "Specifications"]);
  if (has("docs")) blocks.push(["docs", kind === "resource" ? "Instructions" : "Documentation"]);
  if (has("downloads")) blocks.push(["downloads", "Downloads"]);   // downloads always last

  const meta = [
    item.date && ["Date", P.fmtDate(item.date)],
    item.status && ["Status", item.status],
    item.role && ["Role", item.role]
  ].filter(Boolean);

  const actions = [
    ...(item.links || []).map((l) => l.copy
      ? `<button class="btn" type="button" data-copy="${P.esc(l.url)}">${P.icons.copy}<span>${P.esc(l.label)}</span></button>`
      : `<a class="btn" href="${P.esc(l.url)}" target="_blank" rel="noopener">${P.esc(l.label)} ${P.icons.external}</a>`),
    item.video ? `<a class="btn" href="#video">${P.icons.play}Watch the tutorial</a>` : "",
    has("downloads") ? `<a class="btn btn-primary" href="#downloads">${P.icons.download}Downloads</a>` : "",
    has("docs") ? `<a class="btn" href="#docs">${P.icons.file}${kind === "resource" ? "Instructions" : "Read the docs"}</a>` : ""
  ].join("");

  const num = (i) => `<span class="num">${String(i + 1).padStart(2, "0")}</span>`;

  root.innerHTML = `
    <section class="container detail-head">
      <a class="back-link" href="${back.href}">${P.icons.arrowLeft}${back.label}</a>
      <div class="tags"><span class="chip chip-accent">${P.esc(groupLabel)}</span></div>
      ${item.icon
        ? `<div class="detail-title"><span class="icon-tile"><img src="${P.esc(item.icon)}" alt="${P.esc(item.title)} logo"></span><h1>${P.esc(item.title)}</h1></div>`
        : `<h1>${P.esc(item.title)}</h1>`}
      ${item.summary ? `<p class="lead">${P.esc(item.summary)}</p>` : ""}
      ${meta.length ? `<div class="detail-meta">${meta.map(([k, v]) => `<span>${k}: <strong>${P.esc(v)}</strong></span>`).join("")}</div>` : ""}
      ${item.tags && item.tags.length ? `<div class="tags" style="margin-top:16px">${item.tags.map((t) => `<span class="chip">${P.esc(t)}</span>`).join("")}</div>` : ""}
      ${actions ? `<div class="detail-actions">${actions}</div>` : ""}
    </section>

    ${blocks.length > 1 ? `
    <nav class="subnav" aria-label="Sections"><div class="container">
      ${blocks.map(([bid, t]) => `<a href="#${bid}" data-block="${bid}">${t}</a>`).join("")}
    </div></nav>` : ""}

    <div class="container">
      ${blocks.map(([bid, t], i) => `
        <section class="block" id="${bid}">
          <h2>${num(i)}${t}</h2>
          <div id="${bid}-body"></div>
        </section>`).join("")}
    </div>`;

  root.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copyLink(b)));
  if (item.video) renderVideo(document.getElementById("video-body"));
  if (has("gallery")) renderGallery(document.getElementById("gallery-body"));
  if (item.demo) renderDemo(document.getElementById("demo-body"));
  if (has("models")) renderModel(document.getElementById("model-body"));
  if (has("layers")) renderLayers(document.getElementById("layers-body"));
  if (has("specs")) renderSpecs(document.getElementById("specs-body"));
  if (has("downloads")) renderDownloads(document.getElementById("downloads-body"));
  if (has("docs")) renderDocs(document.getElementById("docs-body"));
  trackSubnav();
}

// "Copy link" buttons: copy to clipboard, with a fallback for older browsers
async function copyLink(btn) {
  const text = btn.dataset.copy;
  const label = btn.querySelector("span");
  const original = label.textContent;
  let ok = false;
  try { await navigator.clipboard.writeText(text); ok = true; }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { ok = document.execCommand("copy"); } catch {}
    ta.remove();
  }
  label.textContent = ok ? "Link copied ✓" : "Copy failed: use Open in Onshape";
  btn.classList.toggle("copied", ok);
  setTimeout(() => { label.textContent = original; btn.classList.remove("copied"); }, 2000);
}

// Video: a YouTube link or a video file (mp4/webm)
function renderVideo(el) {
  const v = item.video;
  const yt = String(v).match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{6,})/);
  const title = item.videoTitle || `${item.title} video`;
  if (yt) {
    el.innerHTML = `<div class="video-frame"><iframe src="https://www.youtube-nocookie.com/embed/${yt[1]}" title="${P.esc(title)}" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe></div>`;
    return;
  }
  const speeds = [0.75, 1, 1.25, 1.5, 2];
  el.innerHTML = `
    <div class="panel video-player">
      <div class="video-frame"><video src="${P.esc(v)}" controls playsinline preload="metadata"></video></div>
      <div class="video-bar">
        <div class="video-title"><strong>${P.esc(title)}</strong><span class="video-meta"></span></div>
        <div class="video-speeds" role="group" aria-label="Playback speed">
          ${speeds.map((s) => `<button type="button" data-speed="${s}" class="${s === 1 ? "on" : ""}">${s}×</button>`).join("")}
        </div>
      </div>
    </div>`;
  const video = el.querySelector("video");
  const meta = el.querySelector(".video-meta");
  video.addEventListener("loadedmetadata", () => {
    const t = Math.round(video.duration);
    if (isFinite(t)) meta.textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    // match the player to the recording's shape (screen captures often aren't 16:9)
    if (video.videoWidth && video.videoHeight)
      el.querySelector(".video-frame").style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
  });
  video.addEventListener("error", () => {
    el.querySelector(".video-frame").innerHTML =
      `<div class="viewer-status" style="position:static;height:100%">Couldn't load the video. Check the path in the data file.</div>`;
  });
  el.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => {
    video.playbackRate = +b.dataset.speed;
    el.querySelectorAll("[data-speed]").forEach((o) => o.classList.toggle("on", o === b));
  }));
}

// An interactive page from the project folder (e.g. a copy of a web app), shown in a frame
function renderDemo(el) {
  const d = item.demo;
  el.innerHTML = `
    <div class="demo">
      <div class="viewer-bar"><span class="viewer-title">${P.esc(d.title || d.label || "Demo")}</span>
        <a class="tbtn" href="${P.esc(d.file)}" target="_blank" rel="noopener">Open in new tab</a></div>
      <iframe src="${P.esc(d.file)}" title="${P.esc(d.title || d.label || item.title + " demo")}" loading="lazy"
        style="height:${Number(d.height) || 620}px"></iframe>
    </div>
    ${d.note ? `<p class="gallery-caption">${P.esc(d.note)}</p>` : ""}`;
}

function renderGallery(el) {
  const g = item.gallery;
  el.innerHTML = `
    <div class="gallery-main"><img id="g-img" src="${P.esc(g[0].src)}" alt="${P.esc(g[0].caption || item.title)}"></div>
    <p class="gallery-caption" id="g-cap">${P.esc(g[0].caption || "")}</p>
    ${g.length > 1 ? `<div class="gallery-thumbs">${g.map((x, i) =>
      `<button class="${i === 0 ? "active" : ""}" data-i="${i}" aria-label="Image ${i + 1}"><img src="${P.esc(x.src)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}`;
  el.querySelectorAll(".gallery-thumbs button").forEach((b) =>
    b.addEventListener("click", () => {
      const x = g[+b.dataset.i];
      el.querySelector("#g-img").src = x.src;
      el.querySelector("#g-img").alt = x.caption || item.title;
      el.querySelector("#g-cap").textContent = x.caption || "";
      el.querySelectorAll(".gallery-thumbs button").forEach((o) => o.classList.toggle("active", o === b));
    }));
}

function renderModel(el) {
  el.innerHTML = `<div class="viewer" id="viewer"><div class="viewer-port"><div class="viewer-status">3D viewer loads when you scroll here…</div></div></div>`;
  const box = el.querySelector("#viewer");
  const start = async () => {
    box.querySelector(".viewer-status").textContent = "Loading 3D viewer…";
    try {
      const { createViewer } = await import("./viewer.js");
      createViewer(box, item.models);
    } catch (err) {
      box.innerHTML = `<div class="viewer-port"><div class="viewer-status">Couldn't start the 3D viewer (${P.esc(err.message)}).</div></div>`;
    }
  };
  // Only download three.js once the viewer is near the screen.
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: "300px" });
    io.observe(box);
  } else start();
}

// PCB layer viewer (per-layer plots from KiCad), loaded when scrolled near
function renderLayers(el) {
  el.innerHTML = `<div class="pcbv"><div class="viewer-status" style="position:static;padding:40px">Layer viewer loads when you scroll here…</div></div>`;
  const box = el.querySelector(".pcbv");
  const start = async () => {
    try {
      const { createLayerViewer } = await import("./layers.js");
      createLayerViewer(box, item.layers);
    } catch (err) {
      box.innerHTML = `<div class="viewer-status" style="position:static;padding:40px">Couldn't start the layer viewer (${P.esc(err.message)}).</div>`;
    }
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); start(); }
    }, { rootMargin: "300px" });
    io.observe(box);
  } else start();
}

function renderSpecs(el) {
  el.innerHTML = `<dl class="specs">${item.specs
    .map(([k, v]) => `<div class="spec"><dt>${P.esc(k)}</dt><dd>${P.esc(v)}</dd></div>`).join("")}</dl>`;
}

function renderDownloads(el) {
  el.innerHTML = `<div class="panel downloads">${item.downloads.map((d) => {
    const ext = P.isExternal(d.file);
    const type = String(d.type || d.file.split(".").pop() || "FILE").toUpperCase();
    const fileName = d.file.split("/").pop().split("?")[0];
    return `
      <div class="dl-row">
        <span class="dl-type ${P.esc(type.toLowerCase())}">${P.esc(type)}</span>
        <div class="dl-info"><strong>${P.esc(d.label || fileName)}</strong><span>${P.esc(d.note || fileName)}</span></div>
        <a class="btn btn-sm" href="${P.esc(d.file)}" ${ext ? 'target="_blank" rel="noopener"' : `download="${P.esc(fileName)}"`}>${P.icons.download}Download</a>
      </div>`;
  }).join("")}</div>`;
}

function renderDocs(el) {
  const docs = item.docs;
  el.innerHTML = `
    <div class="panel docs">
      ${docs.length > 1 ? `<nav class="docs-nav" aria-label="Documents">
        <div class="docs-nav-title">Contents</div>
        ${docs.map((d, i) => `<button data-i="${i}"><span class="n">${String(i + 1).padStart(2, "0")}</span>${P.esc(d.title)}</button>`).join("")}
      </nav>` : ""}
      <div class="docs-body">
        <article class="prose" id="doc-content"></article>
        <div class="docs-pager" id="doc-pager"></div>
      </div>
    </div>`;
  if (docs.length === 1) el.querySelector(".docs").style.gridTemplateColumns = "1fr";

  const content = el.querySelector("#doc-content");
  const pager = el.querySelector("#doc-pager");
  const btns = [...el.querySelectorAll(".docs-nav button")];

  const open = (i, scroll) => {
    btns.forEach((b, k) => b.classList.toggle("active", k === i));
    P.renderMarkdown(docs[i].file, content);
    history.replaceState(null, "", `${location.pathname}${location.search}#doc-${i + 1}`);
    pager.innerHTML = `
      <span>${i > 0 ? `<button class="btn btn-sm" data-go="${i - 1}">${P.icons.arrowLeft}${P.esc(docs[i - 1].title)}</button>` : ""}</span>
      <span>${i < docs.length - 1 ? `<button class="btn btn-sm" data-go="${i + 1}">${P.esc(docs[i + 1].title)}${P.icons.arrowRight}</button>` : ""}</span>`;
    pager.style.display = docs.length > 1 ? "" : "none";
    if (scroll) document.getElementById("docs").scrollIntoView({ behavior: "smooth" });
  };
  btns.forEach((b) => b.addEventListener("click", () => open(+b.dataset.i, true)));
  pager.addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (b) open(+b.dataset.go, true);
  });

  const m = location.hash.match(/^#doc-(\d+)$/);
  const initial = m ? Math.min(docs.length - 1, Math.max(0, +m[1] - 1)) : 0;
  open(initial, false);
  if (m) setTimeout(() => document.getElementById("docs").scrollIntoView(), 50);
}

function trackSubnav() {
  const links = [...document.querySelectorAll(".subnav a")];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.dataset.block === e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll(".block").forEach((b) => io.observe(b));
}
