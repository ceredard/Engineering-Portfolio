/* Rack & Pinion PC Power Button: paths are relative to this folder. */
Portfolio.addProject({
  id: "pc-power-button",
  title: "Rack and Pinion PC On/Off Button",
  summary: "A servo-driven rack-and-pinion button pusher, controlled by an Arduino Nano behind a smart plug, that lets me turn my PC on remotely from my phone.",
  date: "2025-05",
  category: "Electromechanical",
  status: "Released",
  role: "Mechanical, electronics & code",
  tags: ["SolidWorks", "Arduino", "Servo", "Rack & Pinion", "Smart Home", "PLA"],
  featured: true,
  cover: "images/cover.jpg",
  gallery: [
    { src: "images/cover.jpg", caption: "Printed actuator: servo plate, 18T pinion and rack" },
    { src: "images/photo-1.jpg", caption: "Rack and pinion at full travel" },
    { src: "images/photo-2.jpg", caption: "Wired to an Arduino Nano for testing" }
    // CAD render and wiring diagram live in the docs
  ],
  specs: [
    ["Mechanism", "Rack and pinion"],
    ["Gearing", "16 DP · 20° PA · 0.25″ face width"],
    ["Pinion", "18 teeth"],
    ["Rack", "6″ long"],
    ["Actuator", "Standard hobby servo"],
    ["Controller", "Arduino Nano (signal on D9)"],
    ["Trigger", "Wi-Fi smart plug (Kasa)"],
    ["Mounting", "Removable Command strips"],
    ["Filament", "≈ 38 g PLA"],
    ["Print time", "≈ 2.4 h"],
    ["Print profile", "0.16 mm layer · 3 walls · 20% infill · tree supports"]
  ],
  links: [
    { label: "MakerWorld (print files)", url: "https://makerworld.com/en/models/1377890-pc-on-off-switch-using-kasa-smart-plug" },
    { label: "Arduino code", url: "https://app.arduino.cc/sketches/6ba4b641-95fc-4c54-9829-3b2b476961f4" }
  ],
  downloads: [
    { label: "Actuator assembly", type: "STEP", file: "files/pc-button-actuator-assembly.step", note: "Servo plate, pinion, rack + servo, from SolidWorks" },
    { label: "Servo plate", type: "STL", file: "files/pc-button-servo-plate.stl", note: "Printed part" },
    { label: "Pinion gear (18T)", type: "STL", file: "files/pc-button-pinion-gear.stl", note: "Printed part" },
    { label: "Rack", type: "STL", file: "files/pc-button-rack.stl", note: "Printed part" },
    { label: "Arduino sketch", type: "INO", file: "files/pc-power-button.ino", note: "Press-once-on-power-up logic, servo on pin 9" }
  ],
  // 3D viewer: in this SolidWorks STEP the rack runs along X, with "up" toward −X.
  // The servo's bodies are unnamed in the STEP, so "" colors them and explodeBy:"name" keeps them together.
  models: [
    { label: "Actuator assembly", file: "files/pc-button-actuator-assembly.step", upAxis: "-x",
      explode: true, explodeBy: "name", color: "#ff5c7a", partColors: { "": "#1d1f24" } }
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "How it works", file: "docs/02-how-it-works.md" },
    { title: "Build guide", file: "docs/03-build.md" }
  ]
});
