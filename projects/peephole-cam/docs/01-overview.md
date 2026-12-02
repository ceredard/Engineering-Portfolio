# Overview

I wanted to know who comes to my front door without buying a cloud doorbell that uploads everything to someone else's server. So I put a Raspberry Pi camera behind the door's peephole. It watches the hallway, records a short clip when something moves, and keeps everything on the Pi.

## How it works

Two programs run on the Pi as **systemd services**, so they start on boot and restart if they crash:

| Service | Job |
|---|---|
| `motion_record.py` | The only program that touches the camera. Watches for motion and records clips. |
| `web_server.py` | A Flask web app for watching clips, viewing the camera live and changing its settings. It never opens the camera itself. |

They share one folder on the SD card. The recorder writes clips into a folder for each day. The web server reads those clips and leaves the camera to the recorder: to change a setting it writes a `settings.json` file, which the recorder picks up and applies.

## Motion detection

Detecting motion on full HD frames would be far too slow for a Pi 3B. Instead the camera runs two streams at once:

- a **320 × 240** stream used only for motion detection
- the **full-resolution** stream that gets recorded

Five times a second, the recorder takes the brightness (Y) channel of the small frame. It's just the first 76,800 bytes of the YUV buffer, so no colour conversion is needed. It then measures how different that frame is from the previous one (mean squared difference). If the difference passes a threshold, it records a **30-second H.264 clip** and waits a few seconds before it can be triggered again.

The threshold can be changed from the web app. Raise it if hallway lights or shadows set it off, and lower it if people walking up aren't being caught. Any change to the picture made on purpose (zoom, focus, exposure) resets the comparison, so adjusting the camera doesn't trigger a recording.

## Running unattended

- **Storage limit:** after every clip, the oldest clips are deleted until the folder is under a size cap (8 GB by default), so the SD card never fills up.
- **Settings apply as soon as possible:** brightness, focus, zoom and exposure change straight away, even mid-clip. Resolution and flip need the camera restarted, so they wait until the current clip finishes.
- **Settings are checked:** every setting has a range and default defined in one place (`camera_settings.py`). The web form and the recorder both use that definition, and any value out of range is clamped before it's saved.
- **Logs:** rotating log files and `journalctl` show every time motion was detected and every clip recorded.

## Focus

The Camera Module 3 has autofocus, but in a peephole autofocus hunts back and forth, so I lock the lens to a fixed focus position. Focus, zoom and pan are sliders in the web app, and I set them by watching the live view.
