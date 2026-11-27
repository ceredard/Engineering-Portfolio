/* MagSafe Phone Stand: paths are relative to this folder. */
Portfolio.addProject({
  id: "magsafe-phone-stand",
  title: "MagSafe Phone Stand",
  summary: "A pocketable phone stand that snaps onto any MagSafe iPhone. Its kickstand lever is printed in place, so it comes off the printer as one assembled part.",
  date: "2025-09",
  category: "Product Design",
  status: "Released",
  role: "Designer",
  tags: ["Onshape", "Print-in-Place", "Hinge", "PLA", "MagSafe"],
  featured: false,
  cover: "images/cover.jpg",
  gallery: [
    { src: "images/cover.jpg", caption: "Holding an iPhone in landscape" },
    { src: "images/photo-1.jpg", caption: "Mounted on the back of the phone, lever folded flat" },
    { src: "images/photo-2.jpg", caption: "Front face with the MagSafe magnet ring" },
    { src: "images/photo-3.jpg", caption: "Kickstand deployed" }
  ],
  specs: [
    ["Size", "92.7 × 61.0 × 6.7 mm"],
    ["Mechanism", "Print-in-place hinged kickstand"],
    ["Attachment", "MagSafe magnet sticker"],
    ["Tested with", "iPhone standard & Max sizes"],
    ["Material", "PLA"],
    ["Filament", "≈ 38 g"],
    ["Print time", "≈ 3.7 h"],
    ["Print profile", "0.08 mm layer · 5 walls · 25% infill, printed on edge"]
  ],
  links: [
    { label: "MakerWorld (print files)", url: "https://makerworld.com/en/models/1811007-phone-stand-magsafe-compatible" }
  ],
  downloads: [
    { label: "Bambu Studio project", type: "3MF", file: "files/magsafe-stand-bambu-project.3mf", note: "Ready to slice: published print settings included" },
    { label: "Print-in-place stand", type: "STL", file: "files/magsafe-stand-print-in-place.stl", note: "Both parts in print position (keep them together)" },
    { label: "Assembly", type: "STEP", file: "files/magsafe-stand-assembly.step", note: "Mount + lever, neutral CAD from Onshape" }
  ],
  models: [
    { label: "Assembly", file: "files/magsafe-stand-assembly.step", explode: true }
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "Build guide", file: "docs/02-build.md" }
  ]
});
