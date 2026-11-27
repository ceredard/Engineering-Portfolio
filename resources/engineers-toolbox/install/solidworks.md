## What you get

**HTML Viewer** is a SOLIDWORKS add-in that adds a tab to the **Task Pane** (the right-hand panel). It shows local HTML and PDF reference documents, including the Engineer's Toolbox, without leaving SOLIDWORKS.

- Embedded Microsoft Edge (WebView2) browser with modern HTML/CSS/JS and a built-in PDF viewer
- A document library built from folders you choose (`.html`, `.htm`, `.xhtml`, `.pdf`, including sub-folders)
- Bookmarks, a filter box, back/forward/reload, a home page, and an address bar
- Reopens on the last page you viewed

## Requirements

- Windows 10/11 and 64-bit SOLIDWORKS
- .NET Framework 4.8 (already on current Windows)
- [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/microsoft-edge/webview2/) (preinstalled on Windows 11 and up-to-date Windows 10)

## 1. Build the add-in

Download and unzip **SwHtmlViewer.zip** (above). Then use either option:

**Option A: with the .NET SDK** (6 or newer). Install it with `winget install Microsoft.DotNet.SDK.8` if needed, then open a new terminal and run:

```bat
build.bat
```

**Option B: no SDK needed.** This uses the C# compiler that ships with Windows:

```bat
build-nosdk.bat
```

If SOLIDWORKS isn't installed in `C:\Program Files\SOLIDWORKS Corp\SOLIDWORKS`, pass its folder: `build.bat -p:SolidWorksDir="D:\SOLIDWORKS"` or `build-nosdk.bat "D:\SOLIDWORKS"`.

The output goes to `bin\Release\`. Keep that folder together. You can move it somewhere permanent before registering.

## 2. Register it

1. **Close SOLIDWORKS.**
2. Right-click **`register.bat`** and choose **Run as administrator**.
   A warning about registering an unsigned assembly with `/codebase` is normal.
3. Start SOLIDWORKS. The **HTML Viewer** tab appears in the Task Pane. If it doesn't, tick **HTML Viewer** under **Tools › Add-Ins**.

## 3. Add the Engineer's Toolbox

1. Download **engineers-toolbox.html** (above) and save it somewhere permanent, e.g. `Documents\Engineering References\`.
2. In the HTML Viewer tab, click **`+` › Add folder to library…** and pick that folder.
   Or use **`+` › Open file…** to open just the toolbox.
3. *(Optional)* With the toolbox open, choose **`+` › Set home page** so it opens every time.
4. Bookmark it with **★**.

> **Tip:** Ctrl + mouse wheel zooms the page, which is handy on a narrow Task Pane.

## Viewer controls

| Control | What it does |
|---|---|
| `←` `→` `⟳` | Back, forward, reload |
| `⌂` | Home page |
| `☰` | Show / hide the library tree |
| `★` / `☆` | Bookmark / un-bookmark the current page |
| `+` | Add folder, open file, set home page, open in browser, rescan |
| Right-click an item | Open in browser, show in File Explorer, remove |

## Update or uninstall

- **Update:** close SOLIDWORKS, rebuild, and start SOLIDWORKS again. Re-run `register.bat` only if you moved the folder.
- **Uninstall:** close SOLIDWORKS and run **`unregister.bat`** as administrator.

## Troubleshooting

- **The tab doesn't appear:** check **Tools › Add-Ins** for "HTML Viewer". If it's missing, re-run `register.bat` as administrator and read its output.
- **"Could not load file or assembly" during registration:** SOLIDWORKS is installed somewhere else. Run `register.bat "D:\path\to\SOLIDWORKS"`.
- **The pane shows a "WebView2 Runtime" message:** install the Evergreen WebView2 Runtime, then restart SOLIDWORKS.
- **Reset everything:** delete `%APPDATA%\SwHtmlViewer\settings.json`.
