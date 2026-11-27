/* =========================================================
   PROJECT TEMPLATE: copy this whole folder to projects/<your-id>/
   and add "<your-id>" to data/projects.js.

   File paths below are RELATIVE TO THIS FOLDER, e.g. "cover.jpg",
   "files/part.stl", "docs/01-overview.md". Full https:// URLs work too
   (use those for big files hosted on GitHub Releases, Drive, etc.).

   Every field except id and title is optional. Delete what you don't
   need; that section disappears from the project page.
   ========================================================= */
Portfolio.addProject({
  id: "your-id",                       // must match the folder name
  title: "Project Title",
  summary: "One or two sentences: what it is and why it matters.",
  date: "2026-01",                     // "YYYY-MM" or "YYYY"
  category: "Mechanical Design",       // drives the filter chips on the Projects page
  status: "Complete",                  // "Complete", "In progress", "Prototype"…
  role: "Lead designer",
  tags: ["Onshape", "3D Printing"],
  featured: false,                     // true = shows in the home-page slider

  cover: "cover.jpg",                  // card + slider image (16:10 looks best)

  gallery: [
    { src: "images/photo-1.jpg", caption: "What this photo shows" }
  ],

  specs: [
    ["Material", "6061-T6"],
    ["Mass", "120 g"]
  ],

  links: [
    { label: "Onshape document", url: "https://cad.onshape.com/documents/..." },
    { label: "GitHub repo", url: "https://github.com/ceredard/..." }
  ],

  // type: "STL" | "STEP" | "CAD" | "PDF" | "ZIP" | anything
  downloads: [
    { label: "Part", type: "STL", file: "files/part.stl", note: "Print-ready, mm" },
    { label: "Part", type: "STEP", file: "files/part.step", note: "Neutral CAD" }
  ],

  // 3D viewer: .stl .glb .gltf .obj (not STEP). color is optional.
  models: [
    { label: "Part", file: "files/part.stl", color: "#ff8a1f" }
  ],

  // Markdown pages, shown in this order
  docs: [
    { title: "Overview", file: "docs/01-overview.md" }
  ]
});
