/* Dog Treat & Bag Holder: paths are relative to this folder. */
Portfolio.addProject({
  id: "dog-treat-bag-holder",
  title: "Dog Treat & Bag Holder",
  summary: "A leash accessory that carries both dog treats and a roll of waste bags. It's the second version of my original treat-only holder.",
  date: "2025-06",
  category: "Product Design",
  status: "Released (V2)",
  role: "Designer",
  tags: ["Onshape", "PLA", "Iteration", "Pets"],
  featured: false,
  cover: "images/cover.jpg",
  gallery: [
    { src: "images/cover.jpg", caption: "Clipped on with a 3D-printed S-latch" },
    { src: "images/photo-3.jpg", caption: "On the leash, ready for a walk" },
    { src: "images/photo-1.jpg", caption: "Final version (teal) next to a white prototype" },
    { src: "images/photo-2.jpg", caption: "Bag-roll window: pull a bag straight out" }
  ],
  specs: [
    ["Holds", "Treats (top) + waste-bag roll (bottom window)"],
    ["Mounting", "Any carabiner or latch"],
    ["Material", "PLA"],
    ["Filament", "≈ 107 g"],
    ["Print time", "≈ 5.5 h"],
    ["Print profile", "0.16 mm layer · 2 walls · 10% infill"]
  ],
  links: [
    { label: "MakerWorld (V2)", url: "https://makerworld.com/en/models/1508928-dog-treat-bag-holder" },
    { label: "MakerWorld (V1, treats only)", url: "https://makerworld.com/en/models/1480402-dog-treat-holder" }
  ],
  downloads: [
    { label: "Part 3", type: "STEP", file: "files/dog-holder-part-3.step", note: "Neutral CAD from Onshape" },
    { label: "Part 4", type: "STEP", file: "files/dog-holder-part-4.step", note: "Neutral CAD from Onshape" },
    { label: "Part 5", type: "STEP", file: "files/dog-holder-part-5.step", note: "Neutral CAD from Onshape" }
  ],
  // 3D viewer: the three STEP files shown together, with an explode slider
  models: [
    {
      label: "Assembly",
      parts: [
        { file: "files/dog-holder-part-3.step", color: "#1fb5bf" },
        { file: "files/dog-holder-part-4.step", color: "#1fb5bf" },
        { file: "files/dog-holder-part-5.step", color: "#1fb5bf" }
      ],
      explode: true
    }
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" }
  ]
});
