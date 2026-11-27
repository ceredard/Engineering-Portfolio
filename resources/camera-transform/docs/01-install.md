# Install

There are two ways to add Camera Transform to Onshape.

## Option A: add it from the public document (recommended)

1. Click **Copy FeatureScript link** at the top of this page.
2. Open any **Part Studio** in your robot document.
3. Click **Custom features** (the puzzle-piece icon at the right end of the toolbar).
4. **Paste the link** into the search box of the custom features dialog.
5. Select **Camera Transform** and click **Add**. It now appears on your toolbar.

To look at the source first, use **Open in Onshape**.

When a new version is published, Onshape shows an update badge on the feature. Click it to update.

## Option B: paste the source into your own Feature Studio

1. Download **CameraTransform.fs** from the downloads above.
2. In your Onshape document, click **+** (bottom-left) › **Create Feature Studio**.
3. **Keep the two auto-generated header lines** at the top:
   ```text
   FeatureScript xxxx;
   import(path : "onshape/std/common.fs", version : "xxxx.0");
   ```
4. Paste everything from the downloaded file **below those two lines**. You can drop the comment block at the top of the file.
5. Click **Commit**. Then, in a Part Studio, open **Custom features** and add **Camera Transform** from this document.

> **Tip:** Option B gives you a copy you can edit, but it won't receive updates automatically.
