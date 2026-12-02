# The web server

The web app is a single Flask file with two pages. Try the working copy in the **Web Server** section above.

## Clips

- Clips are **grouped by day**, newest first, with a thumbnail for each.
- Playing a clip shows **Older / Newer** buttons. You can also use the **arrow keys**, or **swipe** on a phone.
- **Seeking works** because the server supports HTTP Range requests, so the browser can jump to any point in a clip without downloading the whole file.
- Clips can be **downloaded**, deleted one at a time, or all deleted at once.
- Thumbnails are made on demand with **ffmpeg** (a frame 2 s in, or the first frame for very short clips). They're cached, and cleaned up once the clip they belong to is deleted by the storage limit.
- A clip that's **still being recorded** is hidden until it has gone 15 s without changing, so you never open a half-written file.

## Live view and settings

- The live view is a few frames per second of **MJPEG**. Frames are only produced while someone is watching: the web server marks that a viewer is connected, and the recorder only saves preview frames while that mark is recent. When nobody is watching, the Pi doesn't spend any time on previews.
- The settings form is **generated from the same settings definition** the recorder uses: image, exposure and colour, lens and framing, and recording. Adding a setting in one place adds it to the page too.
- Changes **save automatically** about 150 ms after you stop dragging a slider. Settings that need a camera restart are marked ↻.

## Security

The clips show everyone who comes to my door, so the app is locked down even though it only runs on my home network:

- **Password required.** The server won't start without a password set, and every page and file needs HTTP basic auth. The password is checked with a constant-time comparison (`hmac.compare_digest`).
- **No path tricks.** Clip names from the browser must exactly match `door_YYYYMMDD_HHMMSS.mp4` before they're turned into a file path, so a request can't reach any other file on the Pi.
- **Home network only.** It's plain HTTP, so it isn't exposed to the internet. For access away from home, a VPN (Tailscale or WireGuard) is the plan, not port forwarding.
