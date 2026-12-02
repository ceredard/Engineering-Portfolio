/* Tools for the 3D viewer: select parts (hide / transparent / isolate / recolour),
   measure point to point, and a section plane with filled cut faces.
   viewer.js creates this once per viewer and calls setModel / onExplode / frame. */
import * as THREE from "three";

// Section axes in CAD terms (Z up) → viewer axes (Y up)
const AXES = { X: new THREE.Vector3(1, 0, 0), Y: new THREE.Vector3(0, 0, -1), Z: new THREE.Vector3(0, 1, 0) };
const HIGHLIGHT = new THREE.Color(0x3b82f6);
const GHOST_OPACITY = 0.18;
const SNAP_PX = 10;                      // measure snaps to a mesh vertex this close on screen

export function attachTools(v) {
  const { container, port, bar, canvas, camera, scene, edgeMat, esc } = v;
  const mats = (o) => [].concat(o.material);

  /* ---------- UI ---------- */
  const toolUI = document.createElement("div");
  toolUI.className = "viewer-tools";
  toolUI.innerHTML = `
    <div class="seg" role="group" aria-label="Mouse tool">
      <button type="button" data-tool="select" class="on" title="Click a part to hide it, make it transparent or recolour it">Select</button>
      <button type="button" data-tool="measure" title="Click two points to measure between them">Measure</button>
    </div>
    <button type="button" class="tbtn" data-section aria-pressed="false">Section</button>`;
  bar.insertBefore(toolUI, bar.querySelector(".viewer-actions"));

  const sub = document.createElement("div");
  sub.className = "viewer-sub";
  sub.hidden = true;
  sub.innerHTML = `
    <div class="vs-section" hidden>
      <span class="vs-label">Section</span>
      <div class="seg" role="group" aria-label="Section plane">
        <button type="button" data-axis="X">X</button><button type="button" data-axis="Y">Y</button><button type="button" data-axis="Z" class="on">Z</button>
      </div>
      <input type="range" min="0" max="100" step="0.5" value="50" aria-label="Section position">
      <button type="button" class="tbtn" data-flip>Flip</button>
    </div>
    <div class="vs-measure" hidden><span class="vs-label">Measure</span><span class="vs-readout">Click a point on the model.</span>
      <button type="button" class="tbtn" data-mclear hidden>Clear</button></div>
    <div class="vs-parts" hidden>
      <button type="button" class="tbtn" data-showall>Show all parts</button>
      <button type="button" class="tbtn" data-copycolors hidden>Copy colours</button>
      <button type="button" class="tbtn" data-resetcolors hidden>Reset colours</button>
    </div>`;
  port.after(sub);

  const card = document.createElement("div");
  card.className = "viewer-card";
  card.hidden = true;
  card.innerHTML = `
    <div class="vc-head"><strong class="vc-name"></strong><button type="button" class="vc-x" aria-label="Deselect">×</button></div>
    <div class="vc-row">
      <button type="button" class="tbtn" data-part="hide">Hide</button>
      <button type="button" class="tbtn" data-part="ghost">Transparent</button>
      <button type="button" class="tbtn" data-part="isolate">Isolate</button>
      <label class="vc-color" title="Change colour"><input type="color" aria-label="Part colour"></label>
    </div>`;
  const mLabel = document.createElement("div");
  mLabel.className = "viewer-mlabel";
  mLabel.hidden = true;
  port.append(card, mLabel);

  const el = (s) => sub.querySelector(s);
  const secUI = el(".vs-section"), measUI = el(".vs-measure"), partsUI = el(".vs-parts");
  const readout = el(".vs-readout");
  const syncSub = () => { sub.hidden = secUI.hidden && measUI.hidden && partsUI.hidden; };

  /* ---------- model state ---------- */
  let model = null, meshes = [], units = "", r = 1;
  let tool = "select";
  const groups = new Map();              // selection key → { name, meshes }
  let selected = null;
  const ghosted = new Set(), recoloured = new Map();

  function setModel(obj, opts) {
    deselect(); clearMeasure();
    model = obj; units = opts.mm ? "mm" : ""; r = opts.r || 1;
    meshes = []; groups.clear(); ghosted.clear(); recoloured.clear();
    const seen = new Set();
    obj.traverse((o) => {
      if (!o.isMesh || o.userData.cap) return;
      // give every mesh its own materials so changing one part never changes another
      o.material = Array.isArray(o.material)
        ? o.material.map((m) => (seen.has(m) ? m.clone() : (seen.add(m), m)))
        : seen.has(o.material) ? o.material.clone() : (seen.add(o.material), o.material);
      o.userData.baseColors = mats(o).map((m) => m.color.clone());
      meshes.push(o);
      const key = opts.explodeBy === "assembly" && o.userData.part !== undefined ? o.userData.part
        : opts.explodeBy === "name" ? `n:${o.name}` : o.uuid;
      const name = (opts.explodeBy === "assembly" && o.userData.partName) || o.name || "Unnamed part";
      if (!groups.has(key)) groups.set(key, { name, meshes: [] });
      groups.get(key).meshes.push(o);
      o.userData.sel = key;
    });
    caps = null;
    clipState = undefined;
    applySection();
    updatePartsBar();
  }

  /* ---------- picking ---------- */
  const ray = new THREE.Raycaster();
  function pick(e, { forMeasure = false } = {}) {
    if (!model) return null;
    const rect = canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hits = ray.intersectObjects(meshes, false);
    return hits.find((h) => {
      const o = h.object;
      if (!o.visible) return false;
      if (forMeasure && ghosted.has(o.userData.sel)) return false;
      return !section.on || plane.distanceToPoint(h.point) >= -1e-6;
    }) || null;
  }

  let down = null;
  canvas.addEventListener("pointerdown", (e) => {
    container.focus({ preventScroll: true });             // so Esc reaches the viewer
    if (e.button === 0) down = { x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    down = null;
    if (moved > 5) return;                                   // that was an orbit drag, not a click
    if (tool === "measure") measureClick(e);
    else { const h = pick(e); h ? select(h.object.userData.sel) : deselect(); }
  });
  container.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { deselect(); clearMeasure(); }
  });

  /* ---------- selection ---------- */
  function setHighlight(key, on) {
    const g = groups.get(key);
    if (!g) return;
    g.meshes.forEach((o) => mats(o).forEach((m) => {
      if (!m.emissive) return;
      m.emissive.copy(on ? HIGHLIGHT : new THREE.Color(0));
      m.emissiveIntensity = on ? 0.35 : 1;
    }));
  }
  function select(key) {
    if (selected) setHighlight(selected, false);
    selected = key;
    setHighlight(key, true);
    const g = groups.get(key);
    card.querySelector(".vc-name").textContent = g.name;
    card.querySelector('[data-part="ghost"]').classList.toggle("on", ghosted.has(key));
    card.querySelector("input[type=color]").value = "#" + mats(g.meshes[0])[0].color.getHexString(THREE.SRGBColorSpace);
    card.hidden = false;
  }
  function deselect() {
    if (selected) setHighlight(selected, false);
    selected = null;
    card.hidden = true;
  }
  function setGhost(key, on) {
    on ? ghosted.add(key) : ghosted.delete(key);
    groups.get(key).meshes.forEach((o) => mats(o).forEach((m) => {
      m.transparent = on; m.opacity = on ? GHOST_OPACITY : 1; m.depthWrite = !on; m.needsUpdate = true;
    }));
  }
  function showAll() {
    meshes.forEach((o) => { o.visible = true; });
    [...ghosted].forEach((k) => setGhost(k, false));
    updatePartsBar();
    if (selected) select(selected);
  }
  function updatePartsBar() {
    const hidden = meshes.some((o) => !o.visible) || ghosted.size > 0;
    el("[data-showall]").hidden = !hidden;
    el("[data-copycolors]").hidden = el("[data-resetcolors]").hidden = recoloured.size === 0;
    partsUI.hidden = !hidden && recoloured.size === 0;
    syncSub();
  }

  card.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !selected) return;
    const g = groups.get(selected);
    if (b.classList.contains("vc-x")) deselect();
    else if (b.dataset.part === "hide") { g.meshes.forEach((o) => { o.visible = false; }); deselect(); }
    else if (b.dataset.part === "ghost") { setGhost(selected, !ghosted.has(selected)); b.classList.toggle("on", ghosted.has(selected)); }
    else if (b.dataset.part === "isolate") {
      meshes.forEach((o) => { o.visible = o.userData.sel === selected; });
      if (ghosted.has(selected)) setGhost(selected, false);
      select(selected);
    }
    updatePartsBar();
  });
  card.querySelector("input[type=color]").addEventListener("input", (e) => {
    if (!selected) return;
    const g = groups.get(selected);
    const c = new THREE.Color().setStyle(e.target.value, THREE.SRGBColorSpace);
    g.meshes.forEach((o) => mats(o).forEach((m) => m.color.copy(c)));
    recoloured.set(g.name, e.target.value);
    updatePartsBar();
  });

  sub.addEventListener("click", async (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.hasAttribute("data-showall")) showAll();
    if (b.hasAttribute("data-resetcolors")) {
      meshes.forEach((o) => mats(o).forEach((m, i) => m.color.copy(o.userData.baseColors[i])));
      recoloured.clear(); updatePartsBar();
      if (selected) select(selected);
    }
    if (b.hasAttribute("data-copycolors")) {
      // paste into the model's entry in project.js to keep these colours
      const text = `partColors: ${JSON.stringify(Object.fromEntries(recoloured), null, 2)}`;
      let ok = false;
      try { await navigator.clipboard.writeText(text); ok = true; } catch {}
      b.textContent = ok ? "Copied ✓" : "Copy failed";
      setTimeout(() => { b.textContent = "Copy colours"; }, 1800);
    }
    if (b.hasAttribute("data-mclear")) clearMeasure();
    if (b.dataset.axis) {
      section.axis = b.dataset.axis;
      sub.querySelectorAll("[data-axis]").forEach((o) => o.classList.toggle("on", o === b));
      applySection();
    }
    if (b.hasAttribute("data-flip")) { section.flip = !section.flip; b.classList.toggle("on", section.flip); applySection(); }
  });

  /* ---------- measure ---------- */
  const mGroup = new THREE.Group();
  mGroup.renderOrder = 10;
  scene.add(mGroup);
  const dotMat = new THREE.MeshBasicMaterial({ color: 0xf97316, depthTest: false });
  const lineMat = new THREE.LineBasicMaterial({ color: 0xf97316, depthTest: false });
  const dotGeo = new THREE.SphereGeometry(1, 16, 12);
  let pts = [];

  function snap(h, e) {
    // snap to the nearest corner of the clicked triangle if it's within a few pixels
    const o = h.object, pos = o.geometry.attributes.position, rect = canvas.getBoundingClientRect();
    let best = h.point.clone(), bestPx = SNAP_PX;
    [h.face.a, h.face.b, h.face.c].forEach((i) => {
      const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      const s = p.clone().project(camera);
      const px = Math.hypot((s.x + 1) / 2 * rect.width - (e.clientX - rect.left), (1 - s.y) / 2 * rect.height - (e.clientY - rect.top));
      if (px < bestPx) { bestPx = px; best = p; }
    });
    return best;
  }
  function measureClick(e) {
    const h = pick(e, { forMeasure: true });
    if (!h) return;
    if (pts.length === 2) clearMeasure();
    const p = snap(h, e);
    pts.push(p);
    const dot = new THREE.Mesh(dotGeo, dotMat);
    dot.position.copy(p);
    dot.renderOrder = 10;
    mGroup.add(dot);
    if (pts.length === 2) {
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lineMat);
      line.renderOrder = 10;
      mGroup.add(line);
      const d = pts[1].clone().sub(pts[0]);
      const u = units ? ` ${units}` : "";
      const f = (n) => Math.abs(n).toFixed(2);
      mLabel.textContent = `${d.length().toFixed(2)}${u}`;
      mLabel.hidden = false;
      readout.textContent = `${d.length().toFixed(2)}${u}  ·  ΔX ${f(d.x)}  ΔY ${f(d.z)}  ΔZ ${f(d.y)}`;
    } else readout.textContent = "Click a second point.";
    el("[data-mclear]").hidden = false;
  }
  function clearMeasure() {
    pts = [];
    mGroup.children.slice().forEach((c) => { mGroup.remove(c); if (c.isLine) c.geometry.dispose(); });
    mLabel.hidden = true;
    readout.textContent = "Click a point on the model.";
    el("[data-mclear]").hidden = true;
  }

  /* ---------- section ---------- */
  const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  const section = { on: false, axis: "Z", flip: false };
  const slider = sub.querySelector(".vs-section input");
  let caps = null;

  // Cut faces: each part's back faces drawn flat in a darker shade of the part,
  // so a closed solid looks filled where the plane cuts it.
  function buildCaps() {
    caps = [];
    meshes.forEach((o) => {
      const base = mats(o)[0].color.clone().multiplyScalar(0.55);
      const cap = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: base, side: THREE.BackSide, clippingPlanes: [plane] }));
      cap.userData.cap = true;
      cap.raycast = () => {};
      o.add(cap);
      caps.push(cap);
    });
  }
  let clipState = null;                  // which model/on-state the materials were last set up for
  function applySection() {
    const state = section.on ? model : null;
    if (clipState !== state || (section.on && !caps)) {
      const planes = section.on ? [plane] : null;
      meshes.forEach((o) => mats(o).forEach((m) => { m.clippingPlanes = planes; m.needsUpdate = true; }));
      edgeMat.clippingPlanes = planes;
      edgeMat.needsUpdate = true;
      clipState = state;
    }
    if (section.on && !caps && meshes.length) buildCaps();
    if (caps) caps.forEach((c) => { c.visible = section.on; });
    if (!section.on || !model) return;
    const n = AXES[section.axis];
    const box = new THREE.Box3();
    meshes.forEach((o) => { if (o.visible) box.expandByObject(o); });
    let lo = Infinity, hi = -Infinity;
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) {
      const d = n.x * x + n.y * y + n.z * z; lo = Math.min(lo, d); hi = Math.max(hi, d);
    }
    const d = lo + (hi - lo) * (slider.value / 100);
    // keep the side below the plane (n·p ≤ d); flip keeps the other side
    if (section.flip) plane.set(n.clone(), -d); else plane.set(n.clone().negate(), d);
  }
  slider.addEventListener("input", applySection);
  toolUI.querySelector("[data-section]").addEventListener("click", (e) => {
    section.on = !section.on;
    e.currentTarget.classList.toggle("on", section.on);
    e.currentTarget.setAttribute("aria-pressed", section.on);
    secUI.hidden = !section.on;
    syncSub();
    applySection();
  });

  /* ---------- tool switching ---------- */
  toolUI.querySelectorAll("[data-tool]").forEach((b) => b.addEventListener("click", () => {
    tool = b.dataset.tool;
    toolUI.querySelectorAll("[data-tool]").forEach((o) => o.classList.toggle("on", o === b));
    port.classList.toggle("measuring", tool === "measure");
    measUI.hidden = tool !== "measure";
    if (tool === "measure") deselect(); else clearMeasure();
    syncSub();
    v.setHint(tool === "measure"
      ? "Click two points to measure · Corners snap · Drag to rotate"
      : "Click a part to select it · Drag to rotate · Right-drag to pan · Scroll to zoom");
  }));

  /* ---------- per frame: keep markers a constant size on screen, place the label ---------- */
  const tmp = new THREE.Vector3();
  function frame() {
    if (!pts.length) return;
    mGroup.children.forEach((c) => {
      if (c.isMesh) c.scale.setScalar(c.position.distanceTo(camera.position) * 0.006);
    });
    if (pts.length === 2) {
      tmp.copy(pts[0]).add(pts[1]).multiplyScalar(0.5).project(camera);
      mLabel.style.left = `${(tmp.x + 1) / 2 * port.clientWidth}px`;
      mLabel.style.top = `${(1 - tmp.y) / 2 * port.clientHeight}px`;
    }
  }

  return {
    setModel,
    onExplode() { clearMeasure(); if (section.on) applySection(); },
    frame
  };
}
