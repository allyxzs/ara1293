#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Mirrors the real queue-board UI: dark magenta background, kanban
columns Today / Week ahead / Reviews with task cards, stat tiles and
the 14-day load strip. Deterministic: fixed fictional demo values
(the same numbers ./bin/ara1293 demo prints), no randomness.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

BG = (22, 5, 16)
PANEL = (56, 14, 44)
CARD = (34, 8, 28)
LINE = (91, 30, 73)
MAG = (232, 121, 249)
MAG2 = (192, 38, 211)
PINK = (251, 113, 133)
AMBER = (251, 191, 36)
GREEN = (74, 222, 128)
TEXT = (250, 232, 255)
MUTED = (201, 139, 176)

STATS = [("17", "Scheduled tasks"), ("285", "Minutes of load"),
         ("1", "Overdue → today"), ("4", "Reviews to answer")]
TODAY = [
    ("Answer Google reviews", "google · 15 min · priority 5", MAG, None),
    ("Holiday pre-order promo", "whatsapp · 30 min · priority 5", AMBER, "OVERDUE"),
    ("Story: fresh bread at 7am", "instagram · 10 min · priority 4", MAG2, None),
]
WEEK = [
    ("Sat · 2026-12-19 · 20 min", None),
    ("Post weekend menu", "instagram · 20 min · priority 5"),
    ("Mon · 2026-12-21 · 40 min", None),
    ("Photo of the new croissant", "facebook · 25 min · priority 3"),
    ("Thu · 2026-12-24 · 70 min", None),
    ("Neighborhood tasting event", "google · 45 min · priority 4"),
]
REVIEWS = [
    ("Diego Rocha  *", "Negative · Apologize & offer to fix", PINK),
    ("Carla Mendes  ***", "Neutral · Thank & ask", AMBER),
    ("Bruno Lima  ****", "Positive · Thank & invite back", GREEN),
    ("Ana Souza  *****", "Positive · Thank & invite back", GREEN),
]
# Minutes per day, 2026-12-18..31, exactly as the demo computes.
LOAD = [55, 20, 10, 40, 10, 0, 70, 0, 30, 15, 10, 0, 25, 0]


def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for n in names:
        if Path(n).exists():
            return ImageFont.truetype(n, size)
    return ImageFont.load_default()


def rounded(d, box, r, **kw):
    # int coords: PIL's rounded_rectangle breaks on float boxes when
    # the radius approaches half the (short) side.
    d.rounded_rectangle([int(v) for v in box], radius=int(r), **kw)


def card(d, x, y, w, title, meta, accent, badge=None):
    rounded(d, [x, y, x + w, y + 62], 14, fill=CARD, outline=LINE, width=2)
    d.rectangle([x, y + 8, x + 6, y + 54], fill=accent)
    d.text((x + 16, y + 9), title, font=font(16, True), fill=TEXT)
    d.text((x + 16, y + 34), meta, font=font(13), fill=MUTED)
    if badge:
        tw = int(d.textlength(badge, font=font(11, True))) + 16
        rounded(d, [x + w - tw - 10, y + 9, x + w - 10, y + 31], 11, fill=AMBER)
        d.text((x + w - tw - 2, y + 13), badge, font=font(11, True), fill=(28, 10, 2))
    return y + 72


def draw_frame(w=1280, h=860, highlight=0, grow=1.0):
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([w - 560, -280, w + 180, 320], fill=(74, 14, 61, 90))
    d.ellipse([-280, 320, 340, 800], fill=(51, 9, 42, 80))
    # megaphone mark
    rounded(d, [48, 38, 116, 106], 20, fill=(232, 121, 249, 60), outline=MAG, width=3)
    d.polygon([(64, 66), (96, 52), (96, 92), (64, 78)], fill=MAG)
    d.rectangle([58, 64, 66, 80], fill=MAG2)
    for r in (14, 22):
        d.arc([92 - r, 72 - r, 92 + r, 72 + r], -50, 50, fill=PINK, width=3)
    d.text((134, 40), "ARA 1293 · Local Marketing Assistant", font=font(37, True), fill=TEXT)
    d.text((136, 90), "Queue board for posts, promos and review replies — 14 days ahead",
           font=font(18), fill=MUTED)
    # language pills
    x = w - 250
    rounded(d, [x, 44, x + 202, 88], 22, fill=PANEL, outline=LINE, width=2)
    for i, lab in enumerate(["EN", "PT", "ES"]):
        bx = x + 8 + i * 64
        if i == 0:
            rounded(d, [bx, 50, bx + 58, 82], 16, fill=MAG)
            d.text((bx + 16, 57), lab, font=font(17, True), fill=(43, 6, 32))
        else:
            d.text((bx + 16, 57), lab, font=font(17, True), fill=MUTED)
    # stats
    sw = (w - 96 - 3 * 16) // 4
    for i, (v, k) in enumerate(STATS):
        x = 48 + i * (sw + 16)
        rounded(d, [x, 132, x + sw, 222], 20, fill=PANEL, outline=LINE, width=2)
        d.text((x + 20, 148), v, font=font(36, True), fill=MAG)
        d.text((x + 20, 196), k, font=font(15), fill=MUTED)
    d.text((48, 236), "Sunrise Bakery · 2026-12-18 → 2026-12-31", font=font(15), fill=MUTED)
    # kanban columns
    cw = (w - 96 - 2 * 16) // 3
    cols = [("Today", "3"), ("Week ahead", "14"), ("Reviews", "4")]
    for i, (name, count) in enumerate(cols):
        x = 48 + i * (cw + 16)
        outline = MAG if highlight == i + 1 else LINE
        rounded(d, [x, 266, x + cw, 646], 22, fill=PANEL, outline=outline,
                width=3 if highlight == i + 1 else 2)
        d.text((x + 18, 282), name, font=font(20, True), fill=TEXT)
        tw = int(d.textlength(name, font=font(20, True)))
        rounded(d, [x + 26 + tw, 282, x + 62 + tw, 308], 13, fill=MAG2)
        d.text((x + 38 + tw, 285), count, font=font(14, True), fill=(255, 255, 255))
    # today column
    x = 48
    d.text((x + 18, 320), "Friday · 2026-12-18 · 55 min", font=font(13), fill=MUTED)
    y = 346
    for title, meta, accent, badge in TODAY:
        y = card(d, x + 14, y, cw - 28, title, meta, accent, badge)
    d.text((x + 18, y + 6), "Automation rules", font=font(15, True), fill=TEXT)
    d.text((x + 18, y + 32), "· Answer negative reviews first", font=font(13), fill=MUTED)
    d.text((x + 18, y + 54), "· Clear overdue tasks today", font=font(13), fill=MUTED)
    # week column
    x = 48 + cw + 16
    y = 320
    for title, meta in WEEK:
        if meta is None:
            d.text((x + 18, y), title, font=font(13), fill=MUTED)
            y += 26
        else:
            y = card(d, x + 14, y, cw - 28, title, meta, MAG2)
    # reviews column
    x = 48 + 2 * (cw + 16)
    d.text((x + 18, 320), "5 · 4 unanswered · average rating 3.6", font=font(13), fill=MUTED)
    y = 346
    for title, meta, accent in REVIEWS:
        y = card(d, x + 14, y, cw - 28, title, meta, accent)
    # load strip
    d.text((48, 666), "Load per day — 14 days (minutes)", font=font(17, True), fill=TEXT)
    base_y, max_h = 800, 86
    slot = (w - 96) / 14
    for i, v in enumerate(LOAD):
        bx = 48 + i * slot + 8
        bh = max(3, v / 70 * max_h * grow)
        rounded(d, [bx, base_y - bh, bx + slot - 16, base_y], min(6, bh / 2),
                fill=(245, 208, 254) if i == 0 else MAG2)
        if i == 0:
            d.ellipse([bx + slot / 2 - 13, base_y - bh - 16, bx + slot / 2 - 4, base_y - bh - 7],
                      fill=AMBER)
        d.text((bx + 2, base_y - bh - 22), str(v), font=font(12, True), fill=TEXT)
        d.text((bx, base_y + 8), f"12-{18 + i:02d}", font=font(11), fill=MUTED)
    d.text((48, 830), "Local only · 127.0.0.1:12930 · fictional demo business · drafts only — you review and send",
           font=font(14), fill=MUTED)
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    draw_frame().save(ASSETS / "print.png")
    frames = []
    for i in range(24):  # ~2.4 s loop: columns light up, load bars grow
        frames.append(
            draw_frame(highlight=(i // 6) % 4, grow=min(1.0, (i + 1) / 10))
            .resize((768, 516)).convert("P", palette=Image.ADAPTIVE, colors=128))
    frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:],
                   duration=100, loop=0)
    print("wrote", ASSETS / "print.png", "and", ASSETS / "demo.gif")


if __name__ == "__main__":
    main()
