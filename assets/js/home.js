/* Home page: hero, featured slider, about, recent projects, resources teaser. */
window.Portfolio.ready.then(function () {
  const P = window.Portfolio, S = window.SITE || {};
  const projects = (window.PROJECTS || []).slice().sort(P.byDateDesc);
  const resources = window.RESOURCES || [];
  const sections = window.RESOURCE_SECTIONS || [];
  const $ = (id) => document.getElementById(id);

  if (S.name) document.title = `${S.name} | Engineering Portfolio`;

  /* ---------- hero ---------- */
  $("hero-role").textContent = S.role || "Engineer";
  $("hero-headline").innerHTML = S.headline || P.esc(S.name);   // headline may contain <span class="accent">
  $("hero-tagline").textContent = S.tagline || "";
  $("hero-actions").innerHTML = `
    <a class="btn btn-primary" href="projects.html">${P.icons.grid}View projects</a>
    ${S.resume ? `<a class="btn" href="${P.esc(S.resume)}" target="_blank">${P.icons.file}Resume</a>` : ""}
    <a class="btn" href="#about">About me</a>`;

  const statValue = (v) => {
    if (v === "auto:projects") return projects.length;
    if (v === "auto:resources") return resources.length;
    const since = String(v).match(/^auto:since:(\d{4})$/);
    if (since) return `${new Date().getFullYear() - +since[1]}+`;
    return v;
  };
  $("hero-stats").innerHTML = (S.stats || [])
    .map((s) => `<div><div class="stat-num">${P.esc(statValue(s.value))}</div><div class="stat-label">${P.esc(s.label)}</div></div>`)
    .join("");

  /* ---------- featured slider ---------- */
  const featured = projects.filter((p) => p.featured);
  const slider = $("slider");
  if (!featured.length) {
    $("featured").hidden = true;
  } else {
    slider.innerHTML = `
      <div class="slider-progress" id="slider-progress"></div>
      <div class="slider-track" id="slider-track">
        ${featured.map((p, i) => `
          <article class="slide" aria-roledescription="slide" aria-label="${i + 1} of ${featured.length}">
            <a class="slide-media" href="project.html?id=${encodeURIComponent(p.id)}" tabindex="-1">${P.cover(p, i === 0)}</a>
            <div class="slide-body">
              <span class="slide-index">${String(i + 1).padStart(2, "0")} / ${String(featured.length).padStart(2, "0")}</span>
              <div class="tags"><span class="chip chip-accent">${P.esc(p.category || "Project")}</span>${p.status ? `<span class="chip">${P.esc(p.status)}</span>` : ""}</div>
              <h3>${P.esc(p.title)}</h3>
              <p>${P.esc(p.summary || "")}</p>
              <div><a class="btn btn-primary" href="project.html?id=${encodeURIComponent(p.id)}">View project ${P.icons.arrowRight}</a></div>
            </div>
          </article>`).join("")}
      </div>
      ${featured.length > 1 ? `
      <div class="slider-controls">
        <div class="slider-dots">${featured.map((_, i) => `<button class="slider-dot" aria-label="Go to slide ${i + 1}" data-i="${i}"></button>`).join("")}</div>
        <button class="icon-btn" id="prev" aria-label="Previous slide">${P.icons.arrowLeft}</button>
        <button class="icon-btn" id="next" aria-label="Next slide">${P.icons.arrowRight}</button>
      </div>` : ""}`;

    if (featured.length > 1) {
      const track = $("slider-track"), bar = $("slider-progress");
      const dots = [...slider.querySelectorAll(".slider-dot")];
      const DURATION = 7000;
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let i = 0, timer = null, start = 0, paused = false, raf = 0;

      const go = (n) => {
        i = (n + featured.length) % featured.length;
        track.style.transform = `translateX(-${i * 100}%)`;
        dots.forEach((d, k) => d.classList.toggle("active", k === i));
        bar.style.width = "0%";
        start = performance.now();
      };
      const tick = (t) => {
        if (!paused && !reduce) {
          const f = Math.min(1, (t - start) / DURATION);
          bar.style.width = f * 100 + "%";
          if (f >= 1) go(i + 1);
        } else {
          start = t - (parseFloat(bar.style.width) || 0) / 100 * DURATION;
        }
        raf = requestAnimationFrame(tick);
      };
      $("prev").onclick = () => go(i - 1);
      $("next").onclick = () => go(i + 1);
      dots.forEach((d) => (d.onclick = () => go(+d.dataset.i)));
      slider.addEventListener("mouseenter", () => (paused = true));
      slider.addEventListener("mouseleave", () => (paused = false));
      slider.addEventListener("focusin", () => (paused = true));
      slider.addEventListener("focusout", () => (paused = false));
      document.addEventListener("visibilitychange", () => (paused = document.hidden));

      // swipe
      let x0 = null;
      slider.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; paused = true; }, { passive: true });
      slider.addEventListener("touchend", (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        x0 = null; paused = false;
      });
      slider.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") go(i - 1);
        if (e.key === "ArrowRight") go(i + 1);
      });

      go(0);
      if (reduce) bar.style.display = "none";
      raf = requestAnimationFrame(tick);
    }
  }

  /* ---------- about ---------- */
  renderPhotos($("about-photo"));
  $("about-text").innerHTML = `
    <span class="eyebrow">About me</span>
    <h2>Hi, I'm ${P.esc(S.name || "")}.</h2>
    ${(S.about || []).map((p) => `<p>${P.esc(p)}</p>`).join("")}
    ${S.skills && S.skills.length ? `<div class="skill-list">${S.skills.map((s) => `<span class="chip">${P.esc(s)}</span>`).join("")}</div>` : ""}
    <div class="link-row">${P.socialButtons("btn")}${S.resume ? `<a class="btn btn-primary" href="${P.esc(S.resume)}" target="_blank">${P.icons.file}Resume</a>` : ""}</div>`;

  /* ---------- about-me photo slider ---------- */
  function renderPhotos(box) {
    const photos = (S.photos && S.photos.length ? S.photos : S.photo ? [S.photo] : [])
      .map((p) => (typeof p === "string" ? { src: p } : p));
    if (!photos.length) {
      box.innerHTML = `<div class="cover-fallback"><span>${P.esc(S.initials || P.initials(S.name))}</span></div>`;
      return;
    }
    box.innerHTML = `
      <div class="photo-track">${photos.map((p, i) =>
        `<figure class="photo${i === 0 ? " active" : ""}">
           <img src="${P.esc(p.src)}" alt="${P.esc(p.caption || S.name || "Photo")}" ${i ? 'loading="lazy"' : ""}>
           ${p.caption ? `<figcaption class="photo-caption">${P.esc(p.caption)}</figcaption>` : ""}
         </figure>`).join("")}
      </div>
      ${photos.length > 1 ? `
        <button class="photo-nav prev" aria-label="Previous photo">${P.icons.arrowLeft}</button>
        <button class="photo-nav next" aria-label="Next photo">${P.icons.arrowRight}</button>
        <div class="photo-dots">${photos.map((_, i) => `<button aria-label="Photo ${i + 1}" data-i="${i}"${i === 0 ? ' class="active"' : ""}></button>`).join("")}</div>` : ""}`;
    if (photos.length < 2) return;

    const figs = [...box.querySelectorAll(".photo")];
    const dots = [...box.querySelectorAll(".photo-dots button")];
    let i = 0, timer = null;
    const go = (n) => {
      i = (n + figs.length) % figs.length;
      figs.forEach((f, k) => f.classList.toggle("active", k === i));
      dots.forEach((d, k) => d.classList.toggle("active", k === i));
    };
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const play = () => { if (!reduce) { clearInterval(timer); timer = setInterval(() => go(i + 1), 5000); } };
    const stop = () => clearInterval(timer);
    box.querySelector(".prev").onclick = () => { go(i - 1); play(); };
    box.querySelector(".next").onclick = () => { go(i + 1); play(); };
    dots.forEach((d) => (d.onclick = () => { go(+d.dataset.i); play(); }));
    box.addEventListener("mouseenter", stop);
    box.addEventListener("mouseleave", play);
    let x0 = null;
    box.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
    box.addEventListener("touchend", (e) => {
      if (x0 !== null) {
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
      }
      x0 = null; play();
    });
    play();
  }

  /* ---------- recent ---------- */
  $("recent").innerHTML = projects
    .slice(0, 3)
    .map((p) => P.card(p, `project.html?id=${encodeURIComponent(p.id)}`))
    .join("");

  /* ---------- resources teaser ---------- */
  $("resource-tiles").innerHTML = sections
    .map((s) => {
      const n = resources.filter((r) => r.section === s.id).length;
      const href = s.feature && s.feature.page ? s.feature.page : `resources.html#${encodeURIComponent(s.id)}`;
      const countText = s.feature && s.feature.countLabel ? s.feature.countLabel : `${n} ${n === 1 ? "item" : "items"}`;
      return `
        <a class="tile reveal" href="${P.esc(href)}">
          <div class="tile-icon">${P.icons[s.icon] || P.icons.wrench}</div>
          <h3>${P.esc(s.title)}</h3>
          <p>${P.esc(s.intro || "")}</p>
          <span class="more">${P.esc(countText)} ${P.icons.arrowRight.replace("<svg", '<svg width="16" height="16"')}</span>
        </a>`;
    })
    .join("");

  P.reveal();
});
