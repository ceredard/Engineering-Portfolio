/* PCB layer viewer. Shows a board layer by layer from the JSON made by
   tools/build-pcb-layers.py (per-layer SVG plots from KiCad, not Gerbers).
   Layers can be switched on/off, viewed from the bottom, and spread apart in 3D. */

const LAYERS = [   // bottom of the stack first (as seen from the top)
  { id: "B.Silkscreen", name: "Bottom silkscreen", kind: "silk" },
  { id: "B.Mask", name: "Bottom solder mask", kind: "mask" },
  { id: "B.Cu", name: "Bottom copper", kind: "cu" },
  { id: "core", name: "FR-4 core (1.6 mm)", kind: "core" },
  { id: "F.Cu", name: "Top copper", kind: "cu" },
  { id: "F.Mask", name: "Top solder mask", kind: "mask" },
  { id: "F.Silkscreen", name: "Top silkscreen", kind: "silk" }
];
const COLOR = { silk: "#f3f3ee", mask: "rgba(16, 104, 58, 0.78)", cu: "#d89a45", core: "#cdb67a" };
let uid = 0;

export function createLayerViewer(container, boards) {
  const esc = window.Portfolio.esc;
  const p = `pcb${++uid}`;
  const cache = {};
  const state = { board: 0, bottom: false, explode: 0, off: new Set() };

  container.innerHTML = `
    <div class="pcbv-toolbar">
      ${boards.length > 1 ? `<select class="select" aria-label="Choose board">${boards.map((b, i) =>
        `<option value="${i}">${esc(b.label)}</option>`).join("")}</select>` : "<span></span>"}
      <div class="seg" role="group" aria-label="Side">
        <button type="button" data-side="top" class="on">Top</button>
        <button type="button" data-side="bottom">Bottom</button>
      </div>
    </div>
    <div class="pcbv-stage"><div class="pcbv-stack"></div><div class="viewer-status">Loading layers…</div></div>
    <div class="pcbv-foot">
      <div class="pcbv-legend">${LAYERS.slice().reverse().map((l) => `
        <label data-layer="${l.id}"><input type="checkbox" checked>
          <i style="background:${COLOR[l.kind]}"></i>${l.name}</label>`).join("")}
      </div>
      <label class="pcbv-explode"><span>Explode</span><input type="range" min="0" max="100" value="0" aria-label="Spread layers apart"></label>
    </div>
    <p class="pcbv-note"></p>`;

  const stage = container.querySelector(".pcbv-stage");
  const stack = container.querySelector(".pcbv-stack");
  const status = container.querySelector(".viewer-status");
  const note = container.querySelector(".pcbv-note");

  async function load(i) {
    if (!cache[i]) {
      const res = await fetch(boards[i].file);
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      cache[i] = await res.json();
    }
    return cache[i];
  }

  // One <svg> per layer, rotated so the long board lies horizontally.
  function draw(d) {
    const pad = 0.6, W = d.w, H = d.h;
    const rot = `translate(${-d.y} ${d.x + W}) rotate(-90)`;
    const vb = `${-pad} ${-pad} ${H + 2 * pad} ${W + 2 * pad}`;
    const holes = `<mask id="${p}-h" maskUnits="userSpaceOnUse" x="-999" y="-999" width="9999" height="9999">
        <rect x="-999" y="-999" width="9999" height="9999" fill="#fff"/><g fill="#000" stroke="none">${d.holes}</g></mask>`;
    const svg = (l, defs, inner) => `<svg class="pcbv-layer" data-layer="${l.id}" viewBox="${vb}" style="color:${COLOR[l.kind]}"
        aria-hidden="true"><defs>${defs}</defs><g transform="${rot}"><g mask="url(#${p}-${l.id}-h)">${inner}</g></g></svg>`;
    const holeMask = (l) => holes.replace(`id="${p}-h"`, `id="${p}-${l.id}-h"`);

    const maxH = Math.max(...boards.map((b, i) => (cache[i] ? cache[i].h : 0)), H);
    stack.style.width = `${(H / maxH) * 92}%`;          // same mm scale across revisions
    stack.style.aspectRatio = `${H + 2 * pad} / ${W + 2 * pad}`;
    stack.innerHTML = LAYERS.map((l) => {
      if (l.kind === "core") return svg(l, holeMask(l), `<path d="${d.outline}" fill="currentColor"/>`);
      const art = d.layers[l.id] || "";
      if (l.kind === "mask") {                          // plotted mask = openings, so punch them out of a coat
        const open = `<mask id="${p}-${l.id}-o" maskUnits="userSpaceOnUse" x="-999" y="-999" width="9999" height="9999">
            <path d="${d.outline}" fill="#fff"/><g style="color:#000">${art}</g></mask>`;
        return svg(l, holeMask(l) + open, `<path d="${d.outline}" fill="currentColor" mask="url(#${p}-${l.id}-o)"/>`);
      }
      return svg(l, holeMask(l), art);
    }).join("");
    update();
  }

  function update() {
    const t = state.explode / 100;
    const order = state.bottom ? LAYERS.slice().reverse() : LAYERS;
    // 3D stacking follows depth, so every layer keeps a small Z gap even when flat;
    // the bottom view reverses the order and mirrors the art (scaleY on the layers, not the stack).
    stack.style.transform = `rotateX(${52 * t}deg) rotateZ(${-22 * t}deg) scale(${1 - 0.22 * t})`;
    stack.querySelectorAll(".pcbv-layer").forEach((el) => {
      const i = order.findIndex((l) => l.id === el.dataset.layer);
      el.style.transform = `translateZ(${(i - 3) * (0.5 + 34 * t)}px)${state.bottom ? " scaleY(-1)" : ""}`;
      el.classList.toggle("off", state.off.has(el.dataset.layer));
    });
    container.classList.toggle("exploded", t > 0);
  }

  async function show(i) {
    state.board = i;
    status.style.display = "";
    status.textContent = "Loading layers…";
    try {
      const d = await load(i);
      if (state.board !== i) return;
      draw(d);
      status.style.display = "none";
      const b = boards[i];
      note.textContent = `${b.note ? b.note + " · " : ""}${d.w} × ${d.h} mm`;
    } catch (e) {
      status.textContent = `Couldn't load ${boards[i].file.split("/").pop()} (${e.message}).`;
    }
  }

  const sel = container.querySelector("select");
  if (sel) sel.addEventListener("change", () => show(+sel.value));
  container.querySelectorAll("[data-side]").forEach((b) => b.addEventListener("click", () => {
    state.bottom = b.dataset.side === "bottom";
    container.querySelectorAll("[data-side]").forEach((o) => o.classList.toggle("on", o === b));
    update();
  }));
  container.querySelector(".pcbv-explode input").addEventListener("input", (e) => {
    state.explode = +e.target.value;
    update();
  });
  container.querySelectorAll(".pcbv-legend label").forEach((lab) => {
    const id = lab.dataset.layer;
    lab.querySelector("input").addEventListener("change", (e) => {
      e.target.checked ? state.off.delete(id) : state.off.add(id);
      update();
    });
    // hovering a layer name picks it out of the stack
    const focus = (on) => stack.querySelectorAll(".pcbv-layer").forEach((el) =>
      el.classList.toggle("dim", on && el.dataset.layer !== id));
    lab.addEventListener("mouseenter", () => focus(true));
    lab.addEventListener("mouseleave", () => focus(false));
  });

  // preload every board so the scale is shared, then show the newest one
  Promise.allSettled(boards.map((_, i) => load(i))).then(() => show(boards.length - 1));
  if (sel) sel.value = String(boards.length - 1);
}
