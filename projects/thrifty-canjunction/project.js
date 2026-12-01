/* Thrifty CANjunction: paths are relative to this folder.
   Showcase only: no fabrication files (Gerbers/BOM/KiCad) are published, because this
   is a commercial product sold by The Thrifty Bot. */
Portfolio.addProject({
  id: "thrifty-canjunction",
  title: "Thrifty CANjunction",
  summary: "A compact, frame-mountable CAN bus junction board for FRC robots, with a push-button 120 Ω terminator and Molex SL, WAGO lever or solder-pad connections. I designed the PCB, and it's sold commercially by The Thrifty Bot.",
  date: "2026-01",
  category: "PCB Design",
  status: "Commercial product (REV 1.0)",
  role: "PCB designer (case by co-designer)",
  tags: ["KiCad", "PCB Design", "CAN Bus", "FRC", "DFM", "Product Development"],
  featured: true,
  cover: "images/cover-render.png",   // KiCad 3D render; swap for a product photo when available
  gallery: [],                         // real photos only
  specs: [
    ["Board", "15 × 55 mm, 2-layer, 1.6 mm FR-4"],
    ["Connectors", "Molex SL · WAGO lever locks · solder pads"],
    ["Termination", "120 Ω, toggled by push button"],
    ["Mounting", "3″ hole spacing, #10-32 clearance"],
    ["Variants", "SMD resistor (JLC-assembled) or through-hole resistor"],
    ["Sold by", "The Thrifty Bot (TTB-0308)"],
    ["Revisions", "Prototype → 0.2 → 0.3 → 1.0"],
    ["Design tools", "KiCad 8 (PCB), SolidWorks (case)"]
  ],
  links: [
    { label: "Buy on The Thrifty Bot", url: "https://www.thethriftybot.com/products/canjunction" }
  ],
  downloads: [],   // intentionally empty: commercial product, showcase only
  models: [
    { label: "REV 1.0 board (SMD resistor)", file: "files/canjunction-rev1.glb" },
    { label: "REV 1.0 board (through-hole resistor)", file: "files/canjunction-rev1-th.glb" }
    // Case configurations (Molex / WAGO / Solder) will be added from the SolidWorks STEP exports
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "PCB design", file: "docs/02-pcb-design.md" },
    { title: "Design evolution", file: "docs/03-evolution.md" }
  ]
});
