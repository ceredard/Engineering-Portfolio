/* Peephole Camera: paths are relative to this folder. */
Portfolio.addProject({
  id: "peephole-cam",
  title: "Peephole Camera",
  summary: "A Raspberry Pi camera that sits in my front door's peephole, records a clip whenever someone comes to the door, and serves the clips, a live view, and the camera settings from a password-protected web app on my home network.",
  date: "2026-10",
  category: "Embedded Systems",
  status: "In use",
  role: "Hardware, software & enclosure",
  tags: ["Raspberry Pi", "Python", "Flask", "picamera2", "Computer Vision", "systemd", "ffmpeg"],
  featured: true,
  cover: "images/cover.jpg",
  coverPosition: "center 48%",         // portrait photo: keep the case in the card crop
  gallery: [
    { src: "images/cover.jpg", caption: "Mounted on the inside of the front door over the peephole, with the cable run along the hinge side" }
  ],
  specs: [
    ["Computer", "Raspberry Pi 3B"],
    ["Camera", "Raspberry Pi Camera Module 3 (manual focus)"],
    ["Motion detection", "320 × 240 luma, 5 checks per second"],
    ["Clips", "H.264 MP4, 720p default (up to 1080p), 30 s"],
    ["Storage", "Oldest clips deleted past an 8 GB cap"],
    ["Web app", "Flask, HTTP basic auth, port 8080"],
    ["Runs as", "Two systemd services (recorder + web)"],
    ["Code", "≈ 870 lines of Python"]
  ],
  links: [
    { label: "Code on GitHub", url: "https://github.com/ceredard/peephole-cam" }
  ],
  // Interactive copy of the web app with placeholder clips (the real one runs on the Pi)
  demo: {
    label: "Web Server",
    file: "demo/index.html",
    note: "A working copy of the Pi's web app, with placeholder clips in place of real footage. Browse by day, step through clips with the arrow keys, delete clips, and adjust the camera settings on the Live tab."
  },
  models: [
    // 829 solids (detailed Pi 3 model), so explode by top-level part rather than by solid
    { label: "Peephole camera assembly", file: "files/peephole-camera.step", explodeBy: "assembly" }
  ],
  docs: [
    { title: "Overview", file: "docs/01-overview.md" },
    { title: "The web server", file: "docs/02-web-server.md" }
  ]
});
