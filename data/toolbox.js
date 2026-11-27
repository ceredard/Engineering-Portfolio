/* =========================================================
   ENGINEER'S TOOLBOX: content for toolbox.html

   - app:     the toolbox HTML file (opened, embedded and downloaded)
   - groups:  tool cards, grouped. "panel" is the toolbox tab id, so
              "Open tool" links go straight to it (engineers-toolbox.html#panel)
   - cad:     tabs in the "Install in your CAD program" box.
              status: "ready" or "wip". doc: Markdown instructions.
   ========================================================= */
const TB = "resources/engineers-toolbox/";

window.TOOLBOX = {
  title: "Engineer's Toolbox",
  summary:
    "A single-file reference and calculator app I built for everyday mechanical design work. Thread, drill and torque charts, fits, GD&T, O-ring grooves, materials, gear and belt calculators, a BOM builder and more, all in one HTML file that runs offline in any browser or inside your CAD program.",
  app: TB + "engineers-toolbox.html",
  hero: TB + "images/gears.png",
  highlights: [
    { value: "15", label: "Tools" },
    { value: "1", label: "HTML file" },
    { value: "0", label: "Installs needed" },
    { value: "100%", label: "Offline" }
  ],
  features: [
    "Global search across every table",
    "Dark mode and compact mode",
    "Imperial and metric throughout",
    "Add your own custom screws and taps",
    "BOM projects saved in your browser, with CSV export"
  ],

  groups: [
    {
      name: "Fasteners",
      tools: [
        { panel: "screws", name: "Screws", img: TB + "images/screws.png",
          desc: "Imperial (UNC/UNF) and metric machine screws: nominal diameter, TPI or pitch, socket and button head diameters, and typical lengths. Add your own custom sizes." },
        { panel: "taps", name: "Taps & tap drills", img: TB + "images/taps.png",
          desc: "Tap drill chart for UNC/UNF, metric and NPT pipe threads at about 75% thread engagement, with major and minor diameters and pitch." },
        { panel: "drills", name: "Drill bits", img: TB + "images/drills.png",
          desc: "Master drill chart of number, letter, fractional and metric bits sorted by diameter, in inches and millimeters." },
        { panel: "torque", name: "Torque specs", img: TB + "images/torque.png",
          desc: "Recommended clamp torque by thread size and grade or property class, dry and lubricated." }
      ]
    },
    {
      name: "Design",
      tools: [
        { panel: "tolerance", name: "Fits & tolerances", img: TB + "images/tolerance.png",
          desc: "Hole and shaft limits for a nominal size and fit class, based on ANSI/ASME B4.1 (inch) and ISO 286 (metric)." },
        { panel: "gdt", name: "GD&T symbols", img: TB + "images/gdt.png",
          desc: "All 14 ASME Y14.5-2018 characteristic symbols, filterable by category, with examples and application notes." },
        { panel: "oring", name: "O-ring grooves", img: TB + "images/oring.png",
          desc: "AS568 O-ring groove calculator for face seal, piston, rod and dovetail grooves: depth, width, gland fill and stretch, with section views." },
        { panel: "materials", name: "Materials", img: TB + "images/materials.png",
          desc: "Searchable table of density, yield and tensile strength, modulus, hardness and CTE for common steels, stainless steels, aluminum alloys and more." }
      ]
    },
    {
      name: "Drives",
      tools: [
        { panel: "geartrain", name: "Gear ratio", img: TB + "images/geartrain.png",
          desc: "Multi-stage gear train: overall ratio, output speed and torque with per-stage efficiency, and direction. Also finds tooth counts for a target ratio." },
        { panel: "gears", name: "Spur gears", img: TB + "images/gears.png",
          desc: "Spur gear pair geometry in diametral pitch or module: pitch, outside, root and base diameters, center distance, and a to-scale involute drawing." },
        { panel: "belts", name: "Belts", img: TB + "images/belts.png",
          desc: "Timing, V and flat belts: pitch length, nearest stock belt with its center distance, ratio, wrap angle and teeth in mesh, with a drawing." }
      ]
    },
    {
      name: "Utilities",
      tools: [
        { panel: "converter", name: "Unit converter", img: TB + "images/converter.png",
          desc: "Engineering units for torque, pressure and stress, force, length and temperature. Type in any field to convert." },
        { panel: "calc", name: "Calculator", img: TB + "images/calc.png",
          desc: "A quick calculator with a clickable history so you can reuse past results." },
        { panel: "graphcalc", name: "Graphing calculator", img: TB + "images/graphcalc.png",
          desc: "Plot up to four functions with adjustable ranges, using scientific function buttons." },
        { panel: "hardware", name: "BOM builder", img: TB + "images/hardware.png",
          desc: "Parts lists for multiple projects: quantities, stock on hand, prices and status, with CSV export. Saved in your browser." }
      ]
    }
  ],

  cad: [
    {
      id: "solidworks",
      name: "SOLIDWORKS",
      status: "ready",
      summary: "HTML Viewer add-in: a Task Pane tab that shows the toolbox, and any other HTML or PDF reference, right next to your model.",
      doc: TB + "install/solidworks.md",
      downloads: [
        { label: "SW HTML Viewer add-in (source + build scripts)", type: "ZIP", file: TB + "files/SwHtmlViewer.zip" },
        { label: "Engineer's Toolbox", type: "HTML", file: TB + "engineers-toolbox.html" }
      ]
    },
    {
      id: "onshape",
      name: "Onshape",
      status: "wip",
      summary: "Show the toolbox in an Onshape side panel.",
      doc: TB + "install/onshape.md"
    },
    {
      id: "fusion",
      name: "Fusion 360",
      status: "wip",
      summary: "A Fusion add-in palette that hosts the toolbox.",
      doc: TB + "install/fusion360.md"
    },
    {
      id: "inventor",
      name: "Inventor",
      status: "wip",
      summary: "A dockable Inventor window that hosts the toolbox.",
      doc: TB + "install/inventor.md"
    }
  ]
};
