/* Projects library: search, category filter, sort. */
window.Portfolio.ready.then(function () {
  const P = window.Portfolio;
  const all = window.PROJECTS || [];
  const $ = (id) => document.getElementById(id);

  const cats = ["All", ...new Set(all.map((p) => p.category).filter(Boolean))];
  let cat = P.param("category") && cats.includes(P.param("category")) ? P.param("category") : "All";

  $("filters").innerHTML = cats
    .map((c) => `<button class="filter-chip${c === cat ? " active" : ""}" data-cat="${P.esc(c)}">${P.esc(c)}</button>`)
    .join("");
  $("filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter-chip");
    if (!b) return;
    cat = b.dataset.cat;
    $("filters").querySelectorAll(".filter-chip").forEach((x) => x.classList.toggle("active", x === b));
    render();
  });
  $("q").addEventListener("input", render);
  $("sort").addEventListener("change", render);

  function render() {
    const q = $("q").value.trim().toLowerCase();
    const sort = $("sort").value;
    let list = all.filter((p) => cat === "All" || p.category === cat);
    if (q) {
      list = list.filter((p) =>
        [p.title, p.summary, p.category, p.status, ...(p.tags || []), ...(p.specs || []).flat()]
          .join(" ").toLowerCase().includes(q));
    }
    list.sort(sort === "az" ? (a, b) => a.title.localeCompare(b.title)
      : sort === "old" ? (a, b) => P.byDateDesc(b, a) : P.byDateDesc);

    $("count").textContent = `${list.length} project${list.length === 1 ? "" : "s"}`;
    $("grid").innerHTML = list.length
      ? list.map((p) => P.card(p, `project.html?id=${encodeURIComponent(p.id)}`)).join("")
      : `<div class="empty" style="grid-column:1/-1">No projects match that search.</div>`;
    P.reveal($("grid"));
  }
  render();
});
