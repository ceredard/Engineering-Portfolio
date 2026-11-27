/* IKEA ALEX Drawer Riser: paths are relative to this folder. */
Portfolio.addProject({
  id: "alex-drawer-riser",
  title: "IKEA ALEX Drawer Riser for P1/X1/P2/X2D/P3 Series Printers",
  summary: "A four-piece, dowel-pinned frame that screws to the top of IKEA ALEX drawers and holds a Bambu Lab P1/X1-class printer securely, without giving up the printer's vibration-compensation feet.",
  date: "2025-09",
  category: "3D Printer Accessories",
  status: "Released",
  role: "Designer",
  tags: ["Onshape", "PLA", "FDM", "Dowel Pins", "Bambu Lab"],
  featured: true,
  cover: "images/installed-p1s.jpg",
  coverPosition: "50% 72%",          // keep the riser in frame when the photo is cropped on cards
  gallery: [
    { src: "images/installed-p1s.jpg", caption: "Installed: Bambu Lab P1S + AMS on the riser, on top of IKEA ALEX drawers" },
    { src: "images/riser-with-x1c-cad.webp", caption: "CAD: riser frame and corner inserts fitted under an X1 Carbon + AMS" }
    // Assembly-step renders live in the Build guide doc
  ],
  specs: [
    ["Printed parts", "4 numbered frame pieces + 4 optional corner inserts"],
    ["Frame piece", "199.7 × 200.4 × 38.1 mm"],
    ["Corner insert", "64.5 × 64.5 × 25.4 mm"],
    ["Hardware", "8 × Ø5 × 30 mm dowel pins, 16 × 1¼″ wood screws"],
    ["Material", "PLA"],
    ["Filament", "≈ 650 g"],
    ["Print time", "≈ 12.3 h (5 plates)"],
    ["Print profile", "0.2 mm layer · 2 walls · 18% infill"],
    ["Fits", "P1P, P1S, X1, X1C, X1E, P2S, X2D, P3C"],
    ["License", "Standard Digital File License (personal, non-commercial)"]
  ],
  links: [
    { label: "MakerWorld (print files)", url: "https://makerworld.com/en/models/1819947-alex-drawer-riser-for-p1-x1-printers" },
    { label: "Dowel pins (Bambu Lab store)", url: "https://us.store.bambulab.com/products/d5-stainless-steel-dowel-pin" }
  ],
  downloads: [
    { label: "Bambu Studio project (all plates)", type: "3MF", file: "files/alex-riser-bambu-project.3mf", note: "Ready to slice: 5 plates, print settings included" },
    { label: "Assembly guide", type: "PDF", file: "files/alex-riser-assembly-guide.pdf", note: "Parts list and 5-step assembly" },
    { label: "Frame piece 1", type: "STL", file: "files/alex-riser-part-1.stl", note: "Print orientation, mm" },
    { label: "Frame piece 2", type: "STL", file: "files/alex-riser-part-2.stl", note: "Print orientation, mm" },
    { label: "Frame piece 3", type: "STL", file: "files/alex-riser-part-3.stl", note: "Print orientation, mm" },
    { label: "Frame piece 4", type: "STL", file: "files/alex-riser-part-4.stl", note: "Print orientation, mm" },
    { label: "Corner insert (optional, print 4)", type: "STL", file: "files/alex-riser-corner-insert.stl", note: "Print orientation, mm" },
    { label: "Full assembly", type: "STEP", file: "files/alex-riser-assembly.step", note: "All 16 parts, neutral CAD from Onshape" }
  ],
  // 3D viewer: the STEP assembly, with an explode slider
  models: [
    { label: "Full assembly", file: "files/alex-riser-assembly.step", explode: true, upAxis: "y" }   // this Onshape assembly is Y-up
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "Build guide", file: "docs/02-build.md" }
  ]
});
