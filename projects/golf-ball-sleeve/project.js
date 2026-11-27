/* Golf Ball Sleeve: paths are relative to this folder. */
Portfolio.addProject({
  id: "golf-ball-sleeve",
  title: "Golf Ball Sleeve for Golf Bag",
  summary: "A clip-on holder that carries a full sleeve of three golf balls on the side of a golf bag. A flexible TPU front shell lets balls push in and pop out easily while still holding them firmly.",
  date: "2025-09",
  category: "Product Design",
  status: "Released",
  role: "Designer",
  tags: ["Onshape", "Multi-material", "TPU", "PLA", "Golf"],
  featured: true,
  cover: "images/cover.jpg",
  gallery: [
    { src: "images/cover.jpg", caption: "Clipped to my golf bag with a full sleeve of three balls" }
    // CAD renders live in the docs
  ],
  specs: [
    ["Capacity", "3 golf balls (1 sleeve)"],
    ["Size", "Ø58.4 × 172.1 mm"],
    ["Materials", "PLA holder + TPU outer shell"],
    ["Joining", "Adhesive bond"],
    ["Mounting", "Any carabiner"],
    ["Filament", "≈ 161 g"],
    ["Print time", "≈ 8.1 h (2 plates)"],
    ["Print profile", "0.16 mm layer · 2 walls · 15% infill"]
  ],
  links: [
    { label: "MakerWorld (print files)", url: "https://makerworld.com/en/models/1787852-golf-ball-sleeve-holder-for-golf-bag" }
  ],
  downloads: [
    { label: "Bambu Studio project", type: "3MF", file: "files/golf-sleeve-bambu-project.3mf", note: "Ready to slice: PLA + TPU plates, published settings" },
    { label: "Holder (PLA)", type: "STL", file: "files/golf-sleeve-holder.stl", note: "Print orientation, mm" },
    { label: "Outer shell (TPU)", type: "STL", file: "files/golf-sleeve-tpu-shell.stl", note: "Print orientation, mm" },
    { label: "Holder", type: "STEP", file: "files/golf-sleeve-holder.step", note: "Neutral CAD from Onshape" },
    { label: "Outer shell", type: "STEP", file: "files/golf-sleeve-tpu-shell.step", note: "Neutral CAD from Onshape" }
  ],
  // 3D viewer: both STEP files shown together, with an explode slider
  models: [
    {
      label: "Holder + TPU shell",
      parts: [
        { file: "files/golf-sleeve-holder.step", color: "#c8102e" },     // red PLA, as printed
        { file: "files/golf-sleeve-tpu-shell.step", color: "#eef0f2" }   // white TPU
      ],
      explode: true
    }
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "Build guide", file: "docs/02-build.md" }
  ]
});
