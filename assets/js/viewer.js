/* 3D model viewer (three.js). Supports .step/.stp (via OpenCascade, WebAssembly),
   .stl, .glb/.gltf and .obj. Plain CAD-style viewport: neutral background,
   feature edges, a contact shadow, and an exploded view for assemblies. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { attachTools } from "./viewer-tools.js";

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
    <div class="viewer-bar">
      ${models.length > 1 ? (models.length <= 4
        ? `<div class="seg" role="group" aria-label="Choose model">${models.map((m, i) =>
            `<button type="button" data-model="${i}" class="${i === 0 ? "on" : ""}">${esc(m.label || m.file)}</button>`).join("")}</div>`
        : `<select class="select" aria-label="Choose model">${models.map((m, i) => `<option value="${i}">${esc(m.label || m.file)}</option>`).join("")}</select>`)
        : `<span class="viewer-title">${esc(models[0].label || "")}</span>`}
      <div class="viewer-actions">
        <button type="button" class="tbtn on" data-act="edges" aria-pressed="true">Edges</button>
        <button type="button" class="tbtn" data-act="home">Reset view</button>
        <button type="button" class="tbtn" data-act="full">Fullscreen</button>
      </div>
    </div>
    <div class="viewer-port">
      <canvas></canvas>
      <div class="viewer-status">Loading model…</div>
    </div>
    <div class="viewer-foot">
      <span class="viewer-dims"></span>
      <label class="viewer-explode" hidden>Explode
        <input type="range" min="0" max="100" value="0" aria-label="Explode assembly"></label>
      <span class="viewer-hint">Click a part to select it · Drag to rotate · Right-drag to pan · Scroll to zoom</span>
    </div>`;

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
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.localClippingEnabled = true;                    // section view

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 10000);
  scene.add(camera);
  // soft studio reflections plus one shadow-casting key light from above
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.9;
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5);
  camera.add(fill);                      // keeps the side facing you readable while orbiting
  let edgesOn = true;
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x1c2026, transparent: true, opacity: 0.55 });

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.1;

  let current = null, floor = null, home = null;
  const port = container.querySelector(".viewer-port");
  const dims = container.querySelector(".viewer-dims");
  container.tabIndex = -1;
  const tools = attachTools({
    container, port, canvas, camera, scene, edgeMat, esc,
    bar: container.querySelector(".viewer-bar"),
    setHint: (t) => { container.querySelector(".viewer-hint").textContent = t; }
  });

  function resize() {
    const w = port.clientWidth, h = port.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(port);
  resize();

  function dispose(obj) {
    obj.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) [].concat(o.material).forEach((m) => m.dispose());
    });
  }

  // CAD-style feature edges: only creases sharper than 25° are drawn, as children of
  // each mesh so they follow it in the exploded view.
  function addEdges(obj) {
    const meshes = [];
    obj.traverse((o) => { if (o.isMesh) meshes.push(o); });
    meshes.forEach((mesh) => {
      mesh.castShadow = true;
      const lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 25), edgeMat);
      lines.userData.edges = true;
      lines.visible = edgesOn;
      mesh.add(lines);
    });
  }
  function applyEdges() {
    if (current) current.traverse((o) => { if (o.userData.edges) o.visible = edgesOn; });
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
  //            "assembly" (STEP only) moves each top-level part of the assembly as one piece,
  //            so a detailed vendor board with hundreds of components comes out whole
  function setupExplode(obj, enabled, explodeBy = "mesh") {
    explodeParts = [];
    explodeInput.value = 0;
    const meshes = [];
    obj.traverse((o) => { if (o.isMesh) meshes.push(o); });

    const groups = new Map();
    meshes.forEach((mesh, i) => {
      const key = explodeBy === "name" ? mesh.name || ""
        : explodeBy === "assembly" && mesh.userData.part !== undefined ? mesh.userData.part : i;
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
  explodeInput.addEventListener("input", () => { applyExplode(); tools.onExplode(); });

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
    addEdges(obj);
    setupExplode(obj, opts.explode, opts.explodeBy);

    // a floor that only shows the model's shadow
    const r = size.length() / 2 || 50;
    if (floor) { scene.remove(floor); floor.geometry.dispose(); floor.material.dispose(); }
    floor = new THREE.Mesh(new THREE.PlaneGeometry(r * 12, r * 12), new THREE.ShadowMaterial({ opacity: 0.16 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    key.position.set(r * 0.6, r * 4, r * 0.9);
    key.target.position.set(0, 0, 0);
    const sc = key.shadow.camera;
    sc.left = sc.bottom = -r * 2.5; sc.right = sc.top = r * 2.5; sc.near = r * 0.5; sc.far = r * 8;
    sc.updateProjectionMatrix();
    fill.position.set(-1, 0.5, 1);

    // overall size, for formats that are in millimetres
    dims.textContent = opts.mm ? `${[size.x, size.z, size.y].map((v) => v.toFixed(1)).join(" × ")} mm` : "";

    // leave room for parts flying out when an exploded view is available
    const dist = (r / Math.sin((camera.fov * Math.PI) / 360)) * (explodeUI.hidden ? 1.05 : 1.45);
    const target = new THREE.Vector3(0, explodeUI.hidden ? size.y / 2 : Math.max(size.y / 2, r * 0.3), 0);
    const pos = new THREE.Vector3(0.75, 0.55, 0.9).normalize().multiplyScalar(dist).add(target);
    camera.near = dist / 200;
    camera.far = dist * 50;
    camera.updateProjectionMatrix();
    home = { pos, target };
    resetView();
    tools.setModel(obj, { mm: !!opts.mm, explodeBy: opts.explodeBy, r });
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
    const mat = () => new THREE.MeshStandardMaterial({ color: new THREE.Color(m.color || "#c4c9d0"), metalness: 0, roughness: 0.55 });
    const onProgress = (e) => { if (e.total) setStatus(`Loading model… ${Math.round((e.loaded / e.total) * 100)}%`); };
    const onError = (e) => setStatus(`Couldn't load ${file} (${e && e.message ? e.message : "file not found"}).`);

    if (ext === "stl") {
      new STLLoader().load(file, (geo) => {
        geo.computeVertexNormals();
        orientUp(geo, m.upAxis);
        const mesh = new THREE.Mesh(geo, mat());
        place(mesh, { mm: true });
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
      const first = group.children.length;
      addStepMeshes(group, result.meshes, m, sources[i].color);
      tagTopParts(result.root, group.children.slice(first), `${i}:`);
    }
    // partColors can also name a whole top-level part (what "Copy colours" gives for assemblies)
    if (m.partColors && m.explodeBy === "assembly") group.children.forEach((o) => {
      const c = m.partColors[o.userData.partName];
      if (c) [].concat(o.material).forEach((mt) => mt.color.setStyle(c, THREE.SRGBColorSpace));
    });
    place(group, { explode: m.explode !== false, explodeBy: m.explodeBy, mm: true });
  }

  // Label each mesh with the top-level assembly part it belongs to (below any
  // single-child wrapper nodes), for explodeBy: "assembly".
  function tagTopParts(root, meshes, prefix) {
    if (!root) return;
    let n = root;
    while (n.children && n.children.length === 1 && !(n.meshes || []).length) n = n.children[0];
    const mark = (node, key, name) => {
      (node.meshes || []).forEach((mi) => { if (meshes[mi]) Object.assign(meshes[mi].userData, { part: key, partName: name }); });
      (node.children || []).forEach((c) => mark(c, key, name));
    };
    (n.meshes || []).forEach((mi, k) => {
      if (meshes[mi]) Object.assign(meshes[mi].userData, { part: `${prefix}m${k}`, partName: meshes[mi].name });
    });
    (n.children || []).forEach((c, k) => mark(c, `${prefix}c${k}`, c.name || ""));
  }

  function addStepMeshes(group, meshes, m, sourceColor) {
    const fallback = new THREE.Color().setStyle(sourceColor || m.color || "#b9c2cf", THREE.SRGBColorSpace);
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
      const srgb = (c) => new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace);   // STEP colours are sRGB
      const color = named ? new THREE.Color().setStyle(m.partColors[pm.name || ""], THREE.SRGBColorSpace)
        : sourceColor ? fallback
        : pm.color ? srgb(pm.color) : fallback;
      const surface = (c) => new THREE.MeshStandardMaterial({ color: c, metalness: 0, roughness: 0.55 });
      let material = surface(color);
      // Face colours from the CAD (appearances set on individual faces): one material per colour,
      // with geometry groups covering each face's triangles. An override colour wins over them.
      const faces = pm.brep_faces || [];
      if (!named && !sourceColor && faces.some((f) => f.color)) {
        // Sort the triangles by colour so each colour is ONE contiguous group (one draw call).
        // A group per CAD face would mean tens of thousands of draw calls on detailed models.
        const base = pm.color ? pm.color.join() : "";
        const keyOf = (f) => (f.color && f.color.join() !== base ? f.color.join() : "");
        const buckets = new Map([["", []]]);
        faces.forEach((f) => {
          const k = keyOf(f);
          if (!buckets.has(k)) buckets.set(k, []);
          buckets.get(k).push(f);
        });
        if (buckets.size > 1) {
          const src = geo.index.array, out = new Uint32Array(src.length), list = [];
          const inFace = new Uint8Array(src.length / 3);
          faces.forEach((f) => inFace.fill(1, f.first, f.last + 1));
          let at = 0;
          for (const [k, fs] of buckets) {
            const start = at;
            fs.forEach((f) => {
              const a = f.first * 3, b = (f.last + 1) * 3;
              out.set(src.subarray(a, b), at); at += b - a;
            });
            // triangles not listed in any face keep the part colour
            if (k === "") for (let t = 0; t < inFace.length; t++) if (!inFace[t]) { out.set(src.subarray(t * 3, t * 3 + 3), at); at += 3; }
            if (at > start) {
              geo.addGroup(start, at - start, list.length);
              list.push(k === "" ? material : surface(srgb(fs[0].color)));
            }
          }
          geo.setIndex(new THREE.BufferAttribute(out.subarray(0, at), 1));
          material = list.length === 1 ? list[0] : list;
          if (list.length === 1) geo.clearGroups();
        }
      }
      const mesh = new THREE.Mesh(geo, material);
      mesh.name = pm.name || "";
      group.add(mesh);
    }
  }

  container.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const act = b.dataset.act;
    if (act === "home") resetView();
    if (act === "edges") { edgesOn = !edgesOn; applyEdges(); b.classList.toggle("on", edgesOn); b.setAttribute("aria-pressed", edgesOn); }
    if (act === "full") {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (container.requestFullscreen) container.requestFullscreen();
    }
  });
  const sel = container.querySelector("select");
  if (sel) sel.addEventListener("change", () => load(models[+sel.value]));
  container.querySelectorAll("[data-model]").forEach((b) => b.addEventListener("click", () => {
    container.querySelectorAll("[data-model]").forEach((o) => o.classList.toggle("on", o === b));
    load(models[+b.dataset.model]);
  }));

  // Only render while the viewer is on screen.
  let visible = true;
  new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(container);
  renderer.setAnimationLoop(() => {
    if (!visible) return;
    controls.update();
    tools.frame();
    renderer.render(scene, camera);
  });

  load(models[0]);
}
