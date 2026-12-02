#!/usr/bin/env python3
"""Build the data for the PCB layer viewer (assets/js/layers.js) from KiCad boards.

The page never gets Gerbers: each layer is plotted to SVG by kicad-cli and
packed into one JSON per board ({w, h, outline, holes, layers{name: markup}}).

Usage:
  python3 tools/build-pcb-layers.py OUT_DIR NAME=path/to/board.kicad_pcb [NAME=...]
Example:
  python3 tools/build-pcb-layers.py projects/thrifty-canjunction/files/layers \\
      rev1=~/Documents/PCB/CANjunction-REV0-2/CANjunction-REV0-2.kicad_pcb
For an older revision, check it out first:  git show <commit>:<path> > /tmp/x.kicad_pcb
"""
import json, os, re, subprocess, sys, tempfile

KICAD = os.environ.get("KICAD_CLI", "/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli")
LAYERS = ["B.Silkscreen", "B.Mask", "B.Cu", "F.Cu", "F.Mask", "F.Silkscreen"]


def plot(board, layer, out):
    subprocess.run([KICAD, "pcb", "export", "svg", "--mode-single", "--layers", layer,
                    "--black-and-white", "--exclude-drawing-sheet", "--page-size-mode", "2",
                    "--check-zones", "-o", out, board], check=True, capture_output=True)
    with open(out) as f:
        return f.read()


def body(svg):
    """Drawing markup only, black → currentColor, white drill fills dropped (holes are a mask)."""
    s = svg.split("</desc>", 1)[1].rsplit("</svg>", 1)[0]
    s = re.sub(r'<g style="fill:#FFFFFF[^"]*">.*?</g>', "", s, flags=re.S)
    s = re.sub(r'<(path|circle|rect|polygon)[^>]*fill:#FFFFFF[^>]*/>', "", s, flags=re.S)
    s = s.replace("#000000", "currentColor")
    s = re.sub(r"(\d+\.\d{2})\d+", r"\1", s)          # 0.01 mm is plenty on screen
    return re.sub(r"\s+", " ", s).strip()


def build(board, tmp):
    edge = plot(board, "Edge.Cuts", os.path.join(tmp, "edge.svg"))
    groups = re.findall(r"<g\b[^>]*>(.*?)</g>", edge.split("</desc>", 1)[1], flags=re.S)
    outline = " ".join(re.findall(r'd="([^"]+)"', groups[0]))
    holes = re.sub(r"(\d+\.\d{2})\d+", r"\1", re.sub(r"\s+", " ", groups[1] if len(groups) > 1 else "")).strip()
    nums = [float(n) for n in re.findall(r"-?\d+\.?\d*", outline)]
    xs, ys = nums[0::2], nums[1::2]
    data = {"x": min(xs), "y": min(ys), "w": round(max(xs) - min(xs), 3), "h": round(max(ys) - min(ys), 3),
            "outline": re.sub(r"\s+", " ", outline).strip(), "holes": holes, "layers": {}}
    for layer in LAYERS:
        data["layers"][layer] = body(plot(board, layer, os.path.join(tmp, layer + ".svg")))
    return data


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    out_dir = sys.argv[1]
    os.makedirs(out_dir, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for arg in sys.argv[2:]:
            name, board = arg.split("=", 1)
            data = build(os.path.expanduser(board), tmp)
            path = os.path.join(out_dir, name + ".json")
            with open(path, "w") as f:
                json.dump(data, f, separators=(",", ":"))
            print(f"{path}: {data['w']} x {data['h']} mm, {os.path.getsize(path) // 1024} KB")


if __name__ == "__main__":
    main()
