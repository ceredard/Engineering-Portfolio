# Engineering Portfolio

A static portfolio site: plain HTML, CSS and JavaScript with no build step. It runs with VS Code Live Server locally and hosts free on GitHub Pages or Cloudflare Pages.

## Pages

| Page | File | What it shows |
|---|---|---|
| Home | `index.html` | Hero, featured-project slider, about me + links, latest projects, resources teaser |
| Projects | `projects.html` | Searchable, filterable library of all projects |
| Project detail | `project.html?id=…` | Gallery, 3D viewer, specs, downloads, multi-page docs |
| Resources | `resources.html` | FeatureScripts and Engineer's Toolbox, grouped by section |
| Resource detail | `resource.html?id=…` | Same layout as a project, with "Instructions" docs |

## Where to edit things

You almost never touch the HTML. Content lives in three data files:

- `data/site.js`: your name, bio, about-me photos (slider), resume, skills, LinkedIn / MakerWorld / GitHub links
- `data/projects.js`: the **master list** of project folders (controls which projects show)
- `projects/<id>/project.js`: everything about one project
- `data/resources.js`: resource sections and one entry per FeatureScript or tool

Colors and fonts are tokens at the top of `assets/css/style.css`. Change `--accent` to re-color the site.

## Adding a project

1. Copy `projects/_template/` to `projects/<your-id>/` and add whatever files you need:
   ```
   projects/my-robot-arm/
     cover.jpg            ← card + slider image (16:10 looks best)
     images/…             ← gallery images
     files/arm.stl        ← downloads + 3D viewer
     files/arm.step
     docs/01-overview.md  ← documentation pages
     docs/02-design.md
     project.js           ← all the project's details
   ```
2. Fill in `project.js`. Set `id` to the folder name. Paths are **relative to the project folder** (`"cover.jpg"`, `"files/arm.stl"`). Delete any field you don't need; that section disappears from the page.
3. Add `"my-robot-arm"` to `PROJECT_LIST` in `data/projects.js`. Remove a line there to hide a project without deleting it.
4. Set `featured: true` to put it in the home-page slider.

### 3D models
The viewer supports **STL, GLB/glTF and OBJ**. Browsers can't render STEP, so export an STL (or GLB, which keeps colors and assemblies) from Onshape for the viewer, and list the STEP under `downloads`.

### Large files
GitHub rejects files over 100 MB and complains above 50 MB. For big CAD packs, upload them as a **GitHub Release** asset (or to Google Drive / OneDrive) and put the full `https://…` URL in `downloads[].file`. Keep viewer models small: decimate STLs to a few MB.

### Docs
Docs are Markdown. Images in a doc use paths relative to the `.md` file, e.g. `![](../images/photo.jpg)`. Link to a specific doc page with `project.html?id=my-robot-arm#doc-2`.

## About-me photos
Put photos in `assets/img/` and list them under `photos` in `data/site.js`. Two or more become an auto-advancing slider. Portrait (4:5) crops look best.

## Previewing locally

Open this folder in VS Code and click **Go Live**. Docs and the 3D viewer need a server, so they won't work if you double-click the HTML file.

## Publishing (free)

### Option A: GitHub Pages (recommended)
1. Create a repo on GitHub named **`<username>.github.io`** (for you: `ceredard.github.io`). That gives the cleanest URL: `https://ceredard.github.io`.
2. Push this folder to it (or use GitHub Desktop → *Add existing repository* → *Publish*).
3. Repo → **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)` → Save.
4. Live in about a minute. Every push updates the site.

### Option B: Cloudflare Pages
Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git** → pick the repo. Framework preset: *None*, build command: empty, output directory: `/`. You get `https://<name>.pages.dev`, and it redeploys on every push.

### Custom domain (optional, ~$10/yr)
Both hosts support a custom domain like `yourname.dev` for free. You only pay for the domain itself.
