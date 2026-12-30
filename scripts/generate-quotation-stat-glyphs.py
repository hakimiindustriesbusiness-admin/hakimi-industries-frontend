#!/usr/bin/env python3
"""Generate brand-themed quotation stat GIF icons (navy #011c38, gold #c9983c)."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parents[1] / "public" / "images" / "quotation-stats"
NAVY = (1, 28, 56)
GOLD = (201, 152, 60)
GOLD_SOFT = (228, 196, 140)
WHITE = (255, 255, 255)
SIZE = 128
FRAMES = 20
DURATION_MS = 80


def rounded_rect(
    draw: ImageDraw.ImageDraw,
    box: tuple[float, float, float, float],
    radius: float,
    **kwargs,
) -> None:
    draw.rounded_rectangle(box, radius=radius, **kwargs)


def draw_document(draw: ImageDraw.ImageDraw, ox: float, oy: float, scale: float = 1.0) -> None:
    w, h = 44 * scale, 56 * scale
    x1, y1 = ox, oy
    x2, y2 = ox + w, oy + h
    rounded_rect(draw, (x1, y1, x2, y2), 6 * scale, fill=WHITE, outline=NAVY, width=max(2, int(2.5 * scale)))
    lx1 = x1 + 8 * scale
    lx2 = x2 - 8 * scale
    for j, yy in enumerate((y1 + 14 * scale, y1 + 24 * scale, y1 + 34 * scale)):
        color = (*NAVY, 140 if j < 2 else 100)
        draw.line((lx1, yy, lx2, yy), fill=color, width=max(1, int(2 * scale)))


def draw_plane(draw: ImageDraw.ImageDraw, cx: float, cy: float, angle_deg: float, scale: float = 1.0) -> None:
    r = math.radians(angle_deg)
    cos_a, sin_a = math.cos(r), math.sin(r)

    def rot(x: float, y: float) -> tuple[float, float]:
        return (cx + x * cos_a - y * sin_a, cy + x * sin_a + y * cos_a)

    s = 11 * scale
    nose = rot(s * 1.2, 0)
    tail = rot(-s * 0.9, 0)
    wing_l = rot(-s * 0.1, -s * 0.75)
    wing_r = rot(-s * 0.1, s * 0.75)
    draw.polygon([nose, wing_l, tail, wing_r], fill=GOLD, outline=NAVY)


def pipeline_frame(index: int) -> Image.Image:
    img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    t = index / FRAMES
    travel = (math.sin(t * math.pi * 2) + 1) / 2
    path_y = 66.0
    plane_x = 70 + travel * 36
    plane_y = path_y - 2 - math.sin(t * math.pi * 2) * 5

    pulse = 0.35 + 0.15 * math.sin(t * math.pi * 2)
    glow_r = 34 + pulse * 4
    gx, gy = 46, 66
    for layer, mult in ((0.1, 1.28), (0.16, 1.05)):
        rounded_rect(
            draw,
            (gx - glow_r * mult, gy - glow_r * mult, gx + glow_r * mult, gy + glow_r * mult),
            glow_r,
            fill=(*GOLD, int(255 * layer)),
        )

    draw_document(draw, 24, 38, 1.0)

    for d in range(5):
        px = 72 + d * 9
        alpha = 200 if (index + d) % 5 < 3 else 80
        draw.ellipse((px, path_y, px + 3, path_y + 3), fill=(*GOLD, alpha))

    draw_plane(draw, plane_x, plane_y, -12 + travel * 8, 1.05)

    return img


def accepted_frame(index: int) -> Image.Image:
    img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    t = index / FRAMES
    cx, cy = SIZE / 2, SIZE / 2
    pulse = 1.0 + 0.06 * math.sin(t * math.pi * 2)
    outer_r = 42 * pulse

    for layer, mult, alpha in ((0.14, 1.35, 1.0), (0.22, 1.15, 1.0), (0.35, 1.0, 1.0)):
        r = outer_r * mult
        draw.ellipse(
            (cx - r, cy - r, cx + r, cy + r),
            fill=(*GOLD_SOFT, int(255 * layer * alpha)),
        )

    draw.ellipse(
        (cx - outer_r, cy - outer_r, cx + outer_r, cy + outer_r),
        fill=GOLD,
        outline=NAVY,
        width=3,
    )
    draw.ellipse(
        (cx - outer_r + 6, cy - outer_r + 6, cx + outer_r - 6, cy + outer_r - 6),
        outline=(*WHITE, 180),
        width=2,
    )

    # Check mark — won / accepted
    check_scale = 1.0 + 0.04 * math.sin(t * math.pi * 2 + math.pi / 2)
    s = 16 * check_scale
    p1 = (cx - s * 0.55, cy + s * 0.05)
    p2 = (cx - s * 0.05, cy + s * 0.55)
    p3 = (cx + s * 0.65, cy - s * 0.55)
    draw.line((p1, p2), fill=NAVY, width=5, joint="curve")
    draw.line((p2, p3), fill=NAVY, width=5, joint="curve")

    return img


def save_gif(name: str, frames: list[Image.Image]) -> None:
    path = OUT / f"{name}.gif"
    rgb_frames = [f.convert("P", palette=Image.Palette.ADAPTIVE, colors=64) for f in frames]
    rgb_frames[0].save(
        path,
        save_all=True,
        append_images=rgb_frames[1:],
        duration=DURATION_MS,
        loop=0,
        disposal=2,
        optimize=True,
    )
    print(f"Wrote {path} ({path.stat().st_size} bytes)")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    save_gif("pipeline", [pipeline_frame(i) for i in range(FRAMES)])
    save_gif("accepted", [accepted_frame(i) for i in range(FRAMES)])


if __name__ == "__main__":
    main()