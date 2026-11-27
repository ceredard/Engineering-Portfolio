/* 3D model viewer (three.js). Supports .stl, .glb, .gltf, .obj.
   STEP files can't be displayed in a browser directly: export an STL
   (or GLB for colors/assemblies) from Onshape for the viewer, and offer
   the STEP as a download. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";

const I = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
  wire: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M3 7l18 10M21 7L3 17M12 2v20"/></svg>',
  spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>',
  full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
};

// The viewer is Y-up. upAxis says which axis is "up" in the source file:
// "z" (default, most CAD), "y", "x", "-x", "-y", "-z".
function orientUp(geo, up = "z") {
  const r = Math.PI / 2;
  switch (up) {
    case "y": break;
    case "-y": geo.rotateX(Math.PI); break;
    case "x": geo.rotateZ(r); break;
    case "-x": geo.rotateZ(-r); break;
    case "-z": geo.rotateX(r); break;
    default: geo.rotateX(-r);                                  // "z"
  }
}

// OpenCascade STEP reader, loaded once per page on first use
const OCCT_BASE = "https://cdn.jsdelivr.net/npm/occt-import-js@0.0.23/dist/";
let occtPromise = null;
function getOcct() {
  if (!occtPromise) {
    occtPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = OCCT_BASE + "occt-import-js.js";
      s.onload = () => window.occtimportjs({ locateFile: (name) => OCCT_BASE + name }).then(resolve, reject);
      s.onerror = () => reject(new Error("couldn't load the CAD engine"));
      document.head.appendChild(s);
    }).catch((e) => { occtPromise = null; throw e; });
  }
  return occtPromise;
}

export function createViewer(container, models) {
  const esc = window.Portfolio.esc;
  container.innerHTML = `
    <canvas></canvas>
    <div class="viewer-status">Loading model…</div>
    <div class="viewer-toolbar">
      <div class="group">${models.length > 1
        ? `<select class="select" aria-label="Choose model">${models.map((m, i) => `<option value="${i}">${esc(m.label || m.file)}</option>`).join("")}</select>`
        : ""}</div>
      <div class="group">
        <button class="icon-btn" data-act="home" title="Reset view" aria-label="Reset view">${I.home}</button>
        <button class="icon-btn" data-act="wire" title="Wireframe" aria-label="Toggle wireframe">${I.wire}</button>
        <button class="icon-btn" data-act="spin" title="Auto-rotate" aria-label="Toggle auto-rotate">${I.spin}</button>
        <button class="icon-btn" data-act="full" title="Fullscreen" aria-label="Fullscreen">${I.full}</button>
      </div>
    </div>
    <label class="viewer-explode" hidden>
      <span>Explode</span>
      <input type="range" min="0" max="100" value="0" aria-label="Explode assembly">
    </label>
    <div class="viewer-hint">Drag: rotate · Right-drag: pan · Scroll: zoom</div>`;

  const canvas = container.querySelector("canvas");
  const status = container.querySelector(".viewer-status");
  const setStatus = (t) => { status.textContent = t || ""; status.style.display = t ? "" : "none"; };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    setStatus("Your browser doesn't support WebGL, so the 3D preview can't be shown. Use the downloads instead.");
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10000);
  scene.add(camera);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x556070, 1.4));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(1, 1.5, 1.2);
  camera.add(key);                      // light follows the camera, like a CAD viewport

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.autoRotateSpeed = 1.5;

  let current = null, grid = null, wire = false, home = null;

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  resize();

  function dispose(obj) {
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach((m) => m.dispose());
    });
  }

  function applyWire() {
    if (!current) return;
    current.traverse((o) => { if (o.isMesh) [].concat(o.material).forEach((m) => (m.wireframe = wire)); });
  }

  /* ---------- exploded view ----------
     Each part slides out from the assembly center (horizontally), and smaller
     parts (pins, inserts) also lift up, so nested parts come out of their
     pockets instead of stacking on top of the big parts. */
  const explodeUI = container.querySelector(".viewer-explode");
  const explodeInput = explodeUI.querySelector("input");
  let explodeParts = [];

  // explodeBy: "mesh" (default) moves every solid on its own;
  //            "name" moves solids that share a part name together (e.g. a vendor servo made of many bodies)
  function setupExplode(obj, enabled, explodeBy = "mesh") {
    explodeParts = [];
    explodeInput.value = 0;
    const meshes = [];
    obj.traverse((o) => { if (o.isMesh) meshes.push(o); });

    const groups = new Map();
    meshes.forEach((mesh, i) => {
      const key = explodeBy === "name" ? mesh.name || "" : i;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(mesh);
    });
    explodeUI.hidden = !(enabled && groups.size > 1);
    if (explodeUI.hidden) return;

    const all = new THREE.Box3();
    const info = [...groups.values()].map((list) => {
      const b = new THREE.Box3();
      list.forEach((mesh) => { mesh.geometry.computeBoundingBox(); b.union(mesh.geometry.boundingBox); });
      all.union(b);
      return { list, center: b.getCenter(new THREE.Vector3()), size: b.getSize(new THREE.Vector3()).length() };
    });
    const C = all.getCenter(new THREE.Vector3());
    const S = all.getSize(new THREE.Vector3());
    const reach = Math.max(S.x, S.z) * 0.35;                 // horizontal travel at 100%
    const lift = Math.max(S.x, S.y, S.z) * 0.45;             // vertical travel for the smallest parts
    const maxSize = Math.max(...info.map((i) => i.size));
    info.forEach(({ list, center, size }) => {
      const dir = new THREE.Vector3(center.x - C.x, 0, center.z - C.z);
      if (dir.lengthSq() > 1e-9) dir.normalize();
      const small = 1 - size / maxSize;                      // 0 for the biggest part, → 1 for tiny ones
      const offset = dir.multiplyScalar(reach).add(new THREE.Vector3(0, lift * Math.min(1, small * 1.4), 0));
      list.forEach((mesh) => explodeParts.push({ mesh, base: mesh.position.clone(), offset }));
    });
  }

  function applyExplode() {
    const t = explodeInput.value / 100;
    const e = t * t * (3 - 2 * t);                            // ease in/out
    explodeParts.forEach(({ mesh, base, offset }) => mesh.position.copy(base).addScaledVector(offset, e));
  }
  explodeInput.addEventListener("input", applyExplode);

  function place(obj, opts = {}) {
    // Center the model on the grid and sit it on the floor.
    const wrap = new THREE.Group();
    wrap.add(obj);
    wrap.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(wrap);
    const size = box.getSize(new THREE.Vector3());
    const c = box.getCenter(new THREE.Vector3());
    obj.position.x -= c.x;
    obj.position.y -= box.min.y;
    obj.position.z -= c.z;

    if (current) { scene.remove(current); dispose(current); }
    current = wrap;
    scene.add(wrap);
    applyWire();
    setupExplode(obj, opts.explode, opts.explodeBy);

    if (grid) { scene.remove(grid); grid.geometry.dispose(); grid.material.dispose(); }
    const span = Math.max(size.x, size.z) * 2.5 || 100;
    const step = Math.pow(10, Math.floor(Math.log10(span / 10)));
    const gsize = Math.ceil(span / step) * step;
    grid = new THREE.GridHelper(gsize, Math.round(gsize / step), 0x8a96a8, 0x8a96a8);
    grid.material.transparent = true;
    grid.material.opacity = 0.25;
    scene.add(grid);

    const r = size.length() / 2 || 50;
    // leave room for parts flying out when an exploded view is available
    const dist = (r / Math.sin((camera.fov * Math.PI) / 360)) * (explodeUI.hidden ? 1.05 : 1.45);
    const target = new THREE.Vector3(0, explodeUI.hidden ? size.y / 2 : Math.max(size.y / 2, r * 0.3), 0);
    const pos = new THREE.Vector3(0.75, 0.55, 0.9).normalize().multiplyScalar(dist).add(target);
    camera.near = dist / 200;
    camera.far = dist * 50;
    camera.updateProjectionMatrix();
    home = { pos, target };
    resetView();
    setStatus("");
  }

  function resetView() {
    if (!home) return;
    camera.position.copy(home.pos);
    controls.target.copy(home.target);
    controls.update();
  }

  function load(m) {
    if (location.protocol === "file:") {
      setStatus("The 3D viewer needs the site to be served over http. Use Go Live in VS Code.");
      return;
    }
    setStatus("Loading model…");
    // A model is either one file, or { parts: [{ file, color }] } — several STEP files shown together
    const file = m.file || (m.parts && m.parts[0] && m.parts[0].file) || "";
    const ext = file.split("?")[0].split(".").pop().toLowerCase();
    const mat = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(m.color || "#b9c2cf"), metalness: 0.15, roughness: 0.5 });
    const onProgress = (e) => { if (e.total) setStatus(`Loading model… ${Math.round((e.loaded / e.total) * 100)}%`); };
    const onError = (e) => setStatus(`Couldn't load ${file} (${e && e.message ? e.message : "file not found"}).`);

    if (ext === "stl") {
      new STLLoader().load(file, (geo) => {
        geo.computeVertexNormals();
        orientUp(geo, m.upAxis);
        const mesh = new THREE.Mesh(geo, mat());
        place(mesh);
      }, onProgress, onError);
    } else if (ext === "glb" || ext === "gltf") {
      new GLTFLoader().load(file, (g) => place(g.scene), onProgress, onError);
    } else if (ext === "obj") {
      new OBJLoader().load(file, (obj) => {
        obj.traverse((o) => { if (o.isMesh) o.material = mat(); });
        if (m.upAxis === "z") obj.rotation.x = -Math.PI / 2;
        place(obj);
      }, onProgress, onError);
    } else if (ext === "step" || ext === "stp") {
      loadStep(m).catch((e) => setStatus(`Couldn't load ${file} (${e.message}).`));
    } else {
      setStatus(`.${ext} files can't be previewed. Use STEP, STL, GLB or OBJ.`);
    }
  }

  /* ---------- STEP via OpenCascade (occt-import-js, WebAssembly) ----------
     The ~7.6 MB engine is only downloaded the first time a STEP model is shown. */
  async function loadStep(m) {
    setStatus("Loading CAD engine…");
    const occt = await getOcct();
    const sources = m.parts && m.parts.length ? m.parts : [{ file: m.file, color: m.color }];
    setStatus(`Downloading STEP file${sources.length > 1 ? "s" : ""}…`);
    const bufs = await Promise.all(sources.map(async (s) => {
      const res = await fetch(s.file);
      if (!res.ok) throw new Error(`${s.file.split("/").pop()}: ${res.status} ${res.statusText}`);
      return new Uint8Array(await res.arrayBuffer());
    }));
    setStatus("Tessellating CAD model…");
    await new Promise((r) => setTimeout(r, 30));            // let the status paint first

    const group = new THREE.Group();
    for (let i = 0; i < sources.length; i++) {
      const result = occt.ReadStepFile(bufs[i], { linearUnit: "millimeter", linearDeflectionType: "bounding_box_ratio", linearDeflection: 0.001, angularDeflection: 0.5 });
      if (!result.success || !result.meshes.length) throw new Error(`no geometry in ${sources[i].file.split("/").pop()}`);
      addStepMeshes(group, result.meshes, m, sources[i].color);
    }
    place(group, { explode: m.explode !== false, explodeBy: m.explodeBy });
  }

  function addStepMeshes(group, meshes, m, sourceColor) {
    const fallback = new THREE.Color(sourceColor || m.color || "#b9c2cf");
    for (const pm of meshes) {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pm.attributes.position.array, 3));
      if (pm.attributes.normal) geo.setAttribute("normal", new THREE.Float32BufferAttribute(pm.attributes.normal.array, 3));
      geo.setIndex(Array.from(pm.index.array));
      if (!pm.attributes.normal) geo.computeVertexNormals();
      orientUp(geo, m.upAxis);
      // color priority: partColors[name] → the file's own color in "parts" → the STEP's color → default
      // (partColors[""] colors the pieces the STEP left unnamed, e.g. vendor models)
      const named = m.partColors && Object.prototype.hasOwnProperty.call(m.partColors, pm.name || "");
      const color = named ? new THREE.Color(m.partColors[pm.name || ""])
        : sourceColor ? fallback
        : pm.color ? new THREE.Color(pm.color[0], pm.color[1], pm.color[2]) : fallback;
      const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, metalness: 0.15, roughness: 0.5 }));
      mesh.name = pm.name || "";
      group.add(mesh);
    }
  }

  container.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "home") resetView();
    if (act === "wire") { wire = !wire; applyWire(); b.classList.toggle("on", wire); }
    if (act === "spin") { controls.autoRotate = !controls.autoRotate; b.classList.toggle("on", controls.autoRotate); }
    if (act === "full") {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (container.requestFullscreen) container.requestFullscreen();
    }
  });
  const sel = container.querySelector("select");
  if (sel) sel.addEventListener("change", () => load(models[+sel.value]));

  // Only render while the viewer is on screen.
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(container);
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    controls.update();
    renderer.render(scene, camera);
  });

  load(models[0]);
}
