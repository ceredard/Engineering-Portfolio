/* =========================================================
   SITE INFO — edit this file to change your name, bio and links.
   Everything on the site that is "about you" comes from here.
   ========================================================= */
window.SITE = {
  name: "Christopher Redard",
  logo: "assets/img/logo.png",     // header logo: black on transparent (shown white in dark mode)
  initials: "CR",                  // fallback if there's no logo or photo
  role: "Mechanical Engineer",
  // Hero headline. Wrap words in <span class="accent">…</span> to color them.
  headline: "Christopher's Engineering Portfolio",
  tagline: "A collection of my personal projects, designs, tools, and scripts I've made over the years.",

  // About-me photos. 1 photo = still image; add more and it becomes a slider.
  // Each entry is a path, or { src, caption } to show a caption.
  photos: [
    "assets/img/about-1.jpg"
  ],
  resume: "",                      // e.g. "assets/files/resume.pdf" (leave "" to hide the button)
  email: "ceredard@gmail.com",                       // e.g. "you@example.com" (leave "" to hide)
  phone: "(603) 892-1091",
  location: "Salem, NH",                    // e.g. "Denver, CO"

  about: [
    "I'm a mechanical engineer well versed in CAD, FEA Tools, and rapid prototyping with exposure to both the medical & ocean engineering industries. In my free time, I enjoy identifying daily problems and designing creative solutions to solve them. My passion for tinkering stems from when I was younger working with legos, the creativity of digging through a bag of ",
    "I mentor a FIRST Robotics team and enjoy helping others learn about engineering and design. I also enjoy working on personal projects, which you can see below."
  ],

  skills: [
    "Onshape", "FeatureScript", "SolidWorks", "GD&T", "FEA",
    "3D Printing (FDM/SLA/SLS)", "Rapid Prototyping", "KiCad", "Arduino", "Raspberry Pi", "Python"
  ],

  // Leave a link as "" to hide it.
  links: {
    linkedin: "https://www.linkedin.com/in/christopher-redard",
    makerworld: "https://makerworld.com/en/%40REGroup",
    github: "https://github.com/ceredard"
  },

  // Small stats row under the hero. Use real numbers or delete entries.
  stats: [
    { value: "auto:projects", label: "Projects" },     // "auto:projects" counts entries in data/projects.js
    { value: "auto:resources", label: "Tools & scripts" },
    { value: "auto:since:2017", label: "Years designing" }  // counts years since 2017, updates itself each year
  ]
};
