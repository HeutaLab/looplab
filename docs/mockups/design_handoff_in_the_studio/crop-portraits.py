#!/usr/bin/env python3
"""Cut the Crew Map portrait tiles from the handoff's character crops.

The crops in assets/ are placeholder-quality extractions from concept sheets:
full-body long shots with panel borders, floor lines and bits of neighbouring
frames baked in. At the 46px the Crew Map draws them, four of the seven were
unreadable — a face nine pixels across, or a whole stage scene shrunk to a
smudge. CSS could not fix that: object-fit:cover crops, it does not zoom.

So each tile is a square cut around the head, chosen by looking at the result
at true tile size rather than by measuring the source. The rectangles below are
those decisions, kept here so the tiles can be regenerated — and so that when
clean transparent re-exports of the source art finally arrive, it is obvious
what framing they need to match.

    python3 crop-portraits.py            # writes ../../../src/art/*.jpg

Each entry is (source, output, x, y, size) in source pixels, square by
construction. JPEG, not PNG: these are opaque photographic-ish tiles, and the
app must ship offline, so 12KB beats 100KB seven times over.
"""

import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "assets")
OUT = os.path.abspath(os.path.join(HERE, "..", "..", "..", "src", "art"))

# 168px covers a 46px tile at 3x with a little room; going larger only costs
# bytes, because most of these squares are already upscaled from the source.
SIZE = 168
QUALITY = 86

TILES = [
    # Head fills the tile edge to edge — the art is drawn near full-bleed, so a
    # looser square would only shrink the face.
    ("reverb-main2.png", "reverb.jpg", 23, 0, 207),
    # Goggles and beak up top, cassettes across the chest. y=3 skips the pale
    # panel border baked into the source's first row.
    ("octave.png", "octave.jpg", 62, 3, 150),
    # Was a full-body long shot with a 14px head. This is head and shoulders;
    # the microphone survives as a half-shape at the left edge.
    ("sample-sam.png", "sample-sam.jpg", 20, 28, 108),
    # The worst of them: a 9px face inside a scene that also held a bar chart
    # with garbled axis labels. The keytar is gone, the hood and pink eye slits
    # are what read at 46px.
    ("synthia.png", "synthia.jpg", 24, 0, 84),
    # Profile, snout and the lit cyan earcup. The headphone band is flush with
    # the top because the source art itself cuts it there.
    ("cadence.png", "cadence.jpg", 79, 0, 107),
    # The cat only. The metronome sits far right in the source and could not
    # share a square with a legible face — so the row's name says "& BPM" and
    # the tile shows Echo.
    ("echo-bpm.png", "echo.jpg", 111, 3, 77),
    # Knob panel down to the grin; the legs, coil cable and a stray speaker
    # icon from the next frame are all outside the square.
    ("amp.png", "amp.jpg", 31, 3, 106),
]


def main():
    os.makedirs(OUT, exist_ok=True)
    for src, out, x, y, s in TILES:
        im = Image.open(os.path.join(SRC, src)).convert("RGB")
        if x + s > im.width or y + s > im.height:
            raise SystemExit(f"{src}: crop {x},{y},{s} falls outside {im.size}")
        tile = im.crop((x, y, x + s, y + s)).resize((SIZE, SIZE), Image.LANCZOS)
        path = os.path.join(OUT, out)
        tile.save(path, quality=QUALITY)
        print(f"{out:<16} {s}px of {src} -> {SIZE}px, {os.path.getsize(path) // 1024}KB")


if __name__ == "__main__":
    main()
