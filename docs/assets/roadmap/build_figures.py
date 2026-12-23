#!/usr/bin/env python3
"""Build bilingual, editable roadmap figures using only the standard library."""

import argparse
import json
from html import escape
from pathlib import Path

HERE = Path(__file__).resolve().parent
CATALOG = json.loads((HERE.parents[1] / "roadmap.json").read_text())
BG, PANEL, LINE = "#0b141c", "#121f29", "#2b3d49"
INK, MUTED = "#edf4f2", "#b0c0c7"
MINT, BLUE, AMBER, PURPLE = "#9ce5c7", "#97c9ff", "#f0c489", "#c9b5f2"
FONT = "'Noto Sans','Noto Sans CJK SC',Arial,sans-serif"


class Figure:
    def __init__(self, name, height, lang, title, subtitle, description):
        self.name, self.height, self.lang = name, height, lang
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{height}" '
            f'viewBox="0 0 1200 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title><desc id="desc">{escape(description)}</desc>',
            '<defs><marker id="arrow" viewBox="0 0 12 12" refX="10" refY="6" '
            'markerWidth="8" markerHeight="8" orient="auto-start-reverse">'
            '<path d="M1 1L11 6L1 11" fill="none" stroke="#91a6b0" stroke-width="1.6"/>'
            '</marker><linearGradient id="steel" x2="1" y2="0"><stop stop-color="#577992"/>'
            '<stop offset=".47" stop-color="#eef8ff"/><stop offset=".5" stop-color="#bad6e9"/>'
            '<stop offset="1" stop-color="#527993"/></linearGradient></defs>',
            f'<g font-family="{FONT}">',
        ]
        self.rect(0, 0, 1200, height, BG, radius=20)
        self.text(40, 45, "EVERWORLD / " + self.tr("DESIGN ROADMAP", "技术路线"), 15, MINT, 650)
        self.text(1160, 45, self.tr("PRODUCT ROADMAP", "产品路线"), 14, MUTED, anchor="end")
        self.text(40, 100, title, 36, INK, 650, maxw=1120)
        self.text(40, 138, subtitle, 19, MUTED, maxw=1120)

    def tr(self, en, zh):
        return zh if self.lang == "zh" else en

    def add(self, value):
        self.parts.append(value)

    def rect(self, x, y, w, h, fill=PANEL, stroke=None, radius=14, dash=None):
        border = f' stroke="{stroke}" stroke-width="1.5"' if stroke else ""
        dashed = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}"{border}{dashed}/>')

    def text(self, x, y, value, size=22, color=INK, weight=400, anchor="start", maxw=None):
        limit = f' data-max-width="{maxw}"' if maxw is not None else ""
        self.add(
            f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" '
            f'fill="{color}" text-anchor="{anchor}"{limit}>{escape(value)}</text>'
        )

    def lines(self, x, y, values, size=20, color=MUTED, step=31, maxw=None):
        for i, value in enumerate(values):
            self.text(x, y + i * step, value, size, color, maxw=maxw)

    def path(self, d, color=LINE, width=2, fill="none", arrow=False, dash=None):
        end = ' marker-end="url(#arrow)"' if arrow else ""
        dashed = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(
            f'<path d="{d}" stroke="{color}" stroke-width="{width}" fill="{fill}" '
            f'stroke-linecap="round" stroke-linejoin="round"{end}{dashed}/>'
        )

    def circle(self, x, y, radius, fill, stroke=None):
        border = f' stroke="{stroke}" stroke-width="2"' if stroke else ""
        self.add(f'<circle cx="{x}" cy="{y}" r="{radius}" fill="{fill}"{border}/>')

    def pill(self, x, y, w, value, color=MINT):
        self.rect(x, y, w, 35, BG, color, radius=17)
        self.text(x + w / 2, y + 24, value, 17, color, 600, anchor="middle", maxw=w - 18)

    def footer(self, value):
        self.path(f"M40 {self.height-51}H1160", LINE, 1)
        self.text(40, self.height - 22, value, 16, MUTED, maxw=1120)

    def result(self):
        return "\n".join(self.parts) + "\n</g></svg>\n"


def cup(f, x, y, color, broken=False, scale=1):
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    if broken:
        for d in ["M-31 -10L-8 -18L-15 5Z", "M-5 -11L20 -7L8 11Z", "M-21 12L-1 8L-6 24Z", "M19 15L35 21L22 29Z"]:
            f.path(d, color, 1.5, color)
    else:
        f.path("M-25 -35Q0 -44 25 -35L20 13Q0 25 -20 13Z", color, 2, color)
        f.add('<ellipse cx="0" cy="-35" rx="25" ry="7" fill="#1d303c"/>')
        f.path("M25 -27C50 -30 48 5 23 4", color, 5)
    f.add("</g>")


def cuboid(f, x, y, scale=1):
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    f.path("M-29 -107L9 -124L37 -104L-1 -87Z", BLUE, 2, "#243c50")
    f.path("M-29 -107L-1 -87V116L-29 96Z", BLUE, 2, "#162c3b")
    f.path("M-1 -87L37 -104V96L-1 116Z", BLUE, 2, "#203b4e")
    f.path("M-29 -107V96L9 79V-124M9 79L37 96", "#5b8cae", 1.5, dash="5 5")
    f.circle(0, 56, 5, AMBER)
    f.path("M0 56H55M0 56V12", AMBER, 2, arrow=True)
    f.add("</g>")


def sword(f, x, y, scale=1):
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    f.path("M0 -129L22 -94L14 65H-14L-22 -94Z", "#adcfe6", 2, "url(#steel)")
    f.path("M0 -109V62", "#e9f6ff", 1.5)
    for cy in [-68, -28, 12]:
        f.path(f"M-5 {cy}L0 {cy-7}L5 {cy}L0 {cy+7}Z", AMBER, 1.5, "#ddb275")
    f.path("M-45 62Q0 52 45 62L48 74Q0 64 -48 74Z", AMBER, 2, "#9d7749")
    f.rect(-10, 71, 20, 58, "#253039", "#7794a5", radius=4)
    for cy in [79, 90, 101, 112, 123]:
        f.path(f"M-8 {cy}L8 {cy-4}", "#7193a7", 1.4)
    f.path("M-10 132L0 122L10 132L0 146Z", AMBER, 2, "#806643")
    f.add("</g>")


def agents(f, x, y, scale=1):
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    points = [(-66, -28), (65, -28), (-66, 53), (65, 53)]
    for px, py in points:
        f.path(f"M{px} {py}L0 12", "#47636e", 2)
    f.path("M-22 -1L0 -14L22 -1V25L0 38L-22 25ZM-22 -1L0 12L22 -1M0 12V38", MINT, 2, "#203d38")
    for i, (px, py) in enumerate(points):
        col = [MINT, BLUE, AMBER, PURPLE][i]
        f.circle(px, py, 22, BG, col)
        f.circle(px, py - 6, 5, col)
        f.path(f"M{px-10} {py+9}Q{px} {py-4} {px+10} {py+9}", col, 3)
    f.add("</g>")


def overview(lang):
    """An editorial roadmap: user experience first, technical enablers second."""
    overview_copy = CATALOG["overview"]
    tr = lambda en, zh: zh if lang == "zh" else en
    f = Figure(
        "roadmap", 896, lang,
        overview_copy["title"][lang], overview_copy["subtitle"][lang],
        overview_copy["description"][lang],
    )

    def window(x, title, color):
        # Native vector product scenes: readable silhouettes, no raster decoration.
        f.rect(x, 302, 310, 167, "#0b1720", LINE, radius=9)
        f.path(f"M{x} 332H{x+310}", LINE, 1)
        f.circle(x + 14, 317, 3, color)
        f.text(x + 26, 323, title, 13, MUTED, maxw=270)

    def studio(x):
        window(x, tr("SCENE DYNAMICS", "场景动态"), MINT)
        # A single evolving scene: attention, motion and environmental change.
        f.path(f"M{x+19} 430V350H{x+283}V430Z", "#385a61", 1.3)
        f.rect(x+37, 362, 47, 41, "#173649", "#48697a", radius=2)
        f.path(f"M{x+60} 363V402M{x+38} 382H{x+83}", "#48697a", 1)
        f.rect(x+241, 359, 29, 71, "#203540", "#73959e", radius=2)
        f.path(f"M{x+241} 359L{x+224} 373V433L{x+241} 430Z", BLUE, 1.3, "#294151")
        story_person(f, x+121, 419, MINT, True, .74)
        story_person(f, x+198, 419, BLUE, False, .62)
        f.path(f"M{x+152} 405Q{x+171} 400 {x+178} 405", MINT, 1.4, arrow=True)
        f.path(f"M{x+140} 371L{x+221} 379", MUTED, 1.1, dash="3 4")
        # An input marker drives a scene change rather than labeling entity types.
        f.path(f"M{x+282} 381Q{x+297} 393 {x+282} 405", AMBER, 1.4)
        f.text(x + 26, 458, tr("Input · response · continuation", "输入 · 响应 · 连续生成"), 13, MUTED, maxw=278)

    def city(x):
        window(x, tr("CONNECTED HARBOR", "连通的海港城"), BLUE)
        # A map-like drawing, with explicit dock / market / castle connections.
        f.path(f"M{x+16} 347H{x+53}L{x+76} 390L{x+45} 442H{x+16}Z", "#24556b", 1, "#112d3e")
        f.path(f"M{x+28} 366H{x+47}M{x+24} 386H{x+55}M{x+26} 412H{x+51}", "#43798c", 1.2)
        f.rect(x + 57, 402, 27, 17, "#7b8e8e", radius=2)
        f.path(f"M{x+70} 407L{x+151} 388L{x+246} 365", BLUE, 2)
        for bx, by in [(122, 365), (143, 399), (173, 368)]:
            f.rect(x + bx, by, 24, 20, "#264b5f", "#7295a5", radius=2)
            f.path(f"M{x+bx-3} {by}L{x+bx+12} {by-10}L{x+bx+27} {by}", BLUE, 1.3)
        for dx, h in [(230, 30), (251, 42), (272, 30)]:
            f.rect(x + dx, 389 - h, 13, h, "#476476", "#94b5c5", radius=1)
            f.path(f"M{x+dx-2} {389-h}L{x+dx+6} {379-h}L{x+dx+15} {389-h}", BLUE, 1.4)
        for bx, by in [(70, 407), (157, 387), (257, 365)]:
            f.circle(x + bx, by, 3.5, BLUE)
        for bx, by, label in [(52, 439, tr("Dock", "码头")), (125, 439, tr("Market", "集市")), (224, 421, tr("Castle", "城堡"))]:
            f.text(x + bx, by, label, 13, MUTED, maxw=77)
        f.text(x + 26, 458, tr("Plan · explore · edit locally", "整体规划 · 探索 · 局部修改"), 13, MUTED, maxw=278)

    def collaboration(x):
        window(x, tr("PLAYER + AUTONOMOUS AGENTS", "玩家 + 自主角色"), AMBER)
        # Three agents remain connected by shared space while one receives an interruption.
        f.path(f"M{x+46} 408L{x+151} 389L{x+250} 411M{x+46} 408L{x+250} 411", "#52616a", 1.3)
        for cx, cy, color in [(46, 400, AMBER), (151, 381, MINT), (250, 403, BLUE)]:
            f.circle(x + cx, cy, 15, "#172832", color)
            f.circle(x + cx, cy - 4, 4, color)
            f.path(f"M{x+cx-7} {cy+7}Q{x+cx} {cy-1} {x+cx+7} {cy+7}", color, 1.8)
        f.rect(x + 17, 346, 114, 29, "#3b3125", radius=5)
        f.text(x + 28, 367, tr("Change plan", "先去药店"), 13, AMBER, maxw=94)
        f.path(f"M{x+121} 361H{x+140}V365", AMBER, 1.5, arrow=True)
        f.path(f"M{x+265} 391H{x+284}V410", BLUE, 1.5, arrow=True)
        f.text(x + 26, 458, tr("Listen · decide · keep acting", "持续倾听 · 决策 · 自主行动"), 13, MUTED, maxw=278)

    for idx, stage in enumerate(CATALOG["stages"]):
        copy = stage["overview"]
        x, color = 40 + 380 * idx, [MINT, BLUE, AMBER][idx]
        f.path(f"M{x} 178H{x+360}", color, 2)
        f.text(x + 2, 213, copy["label"][lang], 20, color, 500, maxw=350)
        f.lines(x + 2, 247 if lang == "en" else 264, copy["titleLines"][lang], 25, INK, 29, maxw=352)
        f.text(x + 2, 308, copy["scope"][lang], 17, MUTED, maxw=350)
        f.add('<g transform="translate(0 30)">')
        [studio, city, collaboration][idx](x + 24)
        f.lines(x + 2, 507, copy["experience"][lang], 18, INK, 28, maxw=351)
        f.path(f"M{x} 559H{x+360}", LINE, 1)
        f.text(x + 2, 586, tr("TECHNICAL FOCUS", "技术重点"), 13, color, 500, maxw=351)
        f.lines(x + 2, 614, copy["technical"][lang], 18, MUTED, 28, maxw=351)
        f.add('</g>')

    f.add('<g transform="translate(0 30)">')
    f.text(40, 699, overview_copy["continuity"][lang], 20, INK, 500, maxw=1120)
    for idx, stage in enumerate(CATALOG["stages"]):
        x, color = 40 + 380 * idx, [MINT, BLUE, AMBER][idx]
        f.rect(x, 716, 350, 45, ["#152c28", "#172a3b", "#2b261f"][idx], radius=5)
        f.text(x + 15, 746, stage["overview"]["extension"][lang], 18, color, 500, maxw=319)
        if idx < 2:
            f.path(f"M{x+357} 739H{x+373}", MUTED, 1.5, arrow=True)
    f.text(40, 794, overview_copy["foundation"][lang], 17, MUTED, maxw=1120)
    f.add("</g>")
    f.footer(overview_copy["boundary"][lang])
    return f


def story_person(f, x, y, color=MINT, gesture=False, scale=1):
    """A human figure with a readable head, coat, feet and intentional gesture."""
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    f.circle(0, -59, 9, color)
    f.path("M-9 -45Q0 -50 10 -43L14 -14H-13Z", color, 1.5, color)
    f.path("M-8 -15L-12 12M8 -15L13 12", color, 6)
    if gesture:
        f.path("M-10 -39L-21 -19M10 -39L27 -26L42 -29", color, 5)
    else:
        f.path("M-10 -39L-18 -11M10 -39L18 -11", color, 5)
    f.add("</g>")


def story_dog(f, x, y, alert=True, scale=1):
    """Quadruped silhouette: muzzle, ear, four legs and raised/lowered tail."""
    color = AMBER
    f.add(f'<g transform="translate({x} {y}) scale({scale})">')
    f.path("M-31 -14Q-28 -27 -7 -25L13 -22L21 -40L36 -40L44 -31L52 -28L51 -19L35 -15L25 -7L-17 -7Z", color, 1, color)
    f.path("M23 -39L25 -51L34 -39Z" if alert else "M24 -39Q18 -32 25 -26L32 -37Z", color, 1, color)
    f.path("M-25 -10L-29 10M-13 -9L-12 10M16 -11L18 10M27 -12L30 10", color, 4)
    f.path("M-28 -19Q-47 -34 -40 -44" if alert else "M-28 -19Q-48 -20 -44 -8", color, 5)
    f.circle(35, -31, 1.7, BG)
    f.path("M23 -18L33 -15", MINT, 3)
    f.add("</g>")


def story_scene(f, x, y, width=488, opened=False):
    """Same cast and cabin; event-dependent posture and placement, not a new scene."""
    f.add(f'<g transform="translate({x} {y})">')
    f.path(f"M20 148H{width-18}M20 148V25H{width-18}V148", "#355660", 1.5)
    f.rect(40, 48, 60, 49, "#173649", "#48697a", radius=3)
    f.path("M70 49V96M41 72H99", "#48697a", 1)
    f.rect(width-111, 35, 70, 112, "#182c37", "#718a91", radius=2)
    if opened:
        f.path(f"M{width-111} 35L{width-140} 52V158L{width-111} 147Z", "#87999f", 1.5, "#2d4350")
        story_person(f, width-75, 131, BLUE, False, .82)
    else:
        f.path(f"M{width-111} 35V147", "#b8c7c7", 2)
        f.circle(width-53, 94, 3, AMBER)
        for offset in [0, 9]:
            f.path(f"M{width-28+offset} 61Q{width-17+offset} 77 {width-28+offset} 93", AMBER, 1.5)
    story_person(f, 165 if not opened else 242, 128, MINT, True, 1.05)
    story_dog(f, 250 if not opened else 323, 136, not opened, .86)
    # Gaze/attention is bound to the event source; the same cyan collar binds the dog.
    if not opened:
        f.path(f"M192 67L{width-123} 79", MUTED, 1.1, dash="3 5")
        f.path(f"M288 104L{width-122} 96", MUTED, 1.1, dash="3 5")
    else:
        f.path(f"M296 112H{width-130}", MINT, 1.3, arrow=True)
    f.add("</g>")


from model_figures import build_models

streaming, generative_objects, living_world = build_models(Figure, (BG, PANEL, LINE, INK, MUTED, MINT, BLUE, AMBER, PURPLE))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check committed SVGs without rewriting them.")
    args = parser.parse_args()
    from overview_model import build_overviews
    build_overviews(args.check)
    mismatches = []
    for lang in ["en", "zh"]:
        for build in [overview, streaming, generative_objects, living_world]:
            figure = build(lang)
            destination = HERE / f"{figure.name}-{lang}.svg"
            content = figure.result()
            if args.check:
                if not destination.exists() or destination.read_text() != content:
                    mismatches.append(destination.name)
            else:
                destination.write_text(content)
    if mismatches:
        raise SystemExit("Stale SVGs: " + ", ".join(mismatches))
    print("Checked 10 roadmap/model SVGs." if args.check else "Built 10 bilingual roadmap/model SVGs.")


if __name__ == "__main__":
    import sys
    from pathlib import Path
    if "--legacy" not in sys.argv:
        raise SystemExit("Current figures are reviewed GPT Image 2 images. Use docs/assets/product-visuals/publish.py. Pass --legacy only to deliberately overwrite them with historical vector drawings.")
    sys.argv.remove("--legacy")
    main()
