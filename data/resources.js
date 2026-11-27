/* =========================================================
   RESOURCES: FeatureScripts, Engineer's Toolbox tools, etc.

   RESOURCE_SECTIONS defines the groups shown on resources.html
   (in this order). Each resource belongs to one section by id.

   Resource fields are the same as projects (see data/projects.js),
   plus:
     section    which section it belongs to
     links      e.g. [{ label: "Open in Onshape", url: "..." }]
     docs       instructions, one Markdown page per step or topic
   ========================================================= */
window.RESOURCE_SECTIONS = [
  {
    id: "featurescripts",
    title: "Onshape FeatureScripts",
    intro: "Custom Onshape features I've written. Each one has instructions for adding it to your toolbar and using it.",
    icon: "code"
  },
  {
    id: "toolbox",
    title: "Engineer's Toolbox",
    intro: "A single-file reference and calculator app for everyday design work: fasteners, fits, GD&T, O-rings, materials, gears, belts and more. Runs in any browser, fully offline, and can sit inside your CAD program.",
    icon: "wrench",
    // A section with "feature" shows one big banner linking to its own page
    // instead of a grid of cards. Details live in data/toolbox.js.
    feature: {
      page: "toolbox.html",
      image: "resources/engineers-toolbox/images/gears.png",
      cta: "Explore the toolbox",
      countLabel: "15 tools",
      points: ["Fasteners", "Design", "Drives", "Utilities", "CAD integration"]
    }
  }
];

window.RESOURCES = [
  {
    id: "camera-transform",
    section: "featurescripts",
    title: "Camera Transform",
    summary: "Measures an FRC robot camera's X/Y/Z offset and yaw, pitch and roll straight from CAD, then hands the programming team a ready-to-paste WPILib Transform3d.",
    tags: ["FeatureScript", "Onshape", "FRC", "WPILib", "PhotonVision", "Limelight"],
    icon: "resources/camera-transform/images/icon.svg",   // logo: shown on the card and next to the page title
    cover: "",   // optional photo/screenshot for the card; if empty the icon is used
    // copy: true renders a "copy link to clipboard" button instead of opening the link
    links: [
      { label: "Open in Onshape", url: "https://cad.onshape.com/documents/86498b22e0abe5dcc115876a/w/b04e7fd1ccfd06f1b2fc7e80/e/0272e2690eddf984495efe2e" },
      { label: "Copy FeatureScript link", url: "https://cad.onshape.com/documents/86498b22e0abe5dcc115876a/w/b04e7fd1ccfd06f1b2fc7e80/e/0272e2690eddf984495efe2e", copy: true }
    ],
    // A YouTube link or a video file path
    // Video hidden for now: the 123 MB file is over GitHub's 100 MB limit, so it's excluded in .gitignore.
    // Re-enable once it's compressed (or swap in a YouTube link):
    // video: "resources/camera-transform/video/camera-transform-tutorial.mp4",
    videoTitle: "Tutorial: measuring a camera transform in Onshape",
    // gallery: [
    //   { src: "resources/camera-transform/images/feature-dialog.png", caption: "Feature dialog with debug lines" },
    //   { src: "resources/camera-transform/images/console.png", caption: "Notices console readout" }
    // ],
    downloads: [
      { label: "Camera Transform FeatureScript", type: "FS", file: "resources/camera-transform/CameraTransform.fs", note: "Source: paste into a Feature Studio" }
    ],
    docs: [
      { title: "Install", file: "resources/camera-transform/docs/01-install.md" },
      { title: "How to use", file: "resources/camera-transform/docs/02-how-to-use.md" },
      { title: "Output & WPILib", file: "resources/camera-transform/docs/03-output.md" },
      { title: "Frame conventions", file: "resources/camera-transform/docs/04-conventions.md" }
    ]
  }
];
