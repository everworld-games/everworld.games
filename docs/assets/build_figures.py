#!/usr/bin/env python3
"""Build the editable, self-contained SVG figures used by the project guide.

Run from any directory: python docs/assets/build_figures.py
Raster previews: see docs/assets/README.md. No model or network is used.
"""
from html import escape
from pathlib import Path
import math
import re


HERE = Path(__file__).resolve().parent
INK = "#183B40"
MUTED = "#586C70"
PAPER = "#F7F6F2"
LINE = "#D9E0DC"
BLUE = "#426F9C"
BLUE_BG = "#EAF0F6"
PURPLE = "#79609A"
PURPLE_BG = "#F0EBF5"
TEAL = "#237D77"
TEAL_BG = "#E6F1ED"
ORANGE = "#BD633E"
ORANGE_BG = "#F8EBE2"
FONT = "DejaVu Sans,Arial,sans-serif"
MONO = "DejaVu Sans Mono,Consolas,monospace"


class Figure:
    def __init__(self, name, height, title, description, background=PAPER):
        self.name, self.height = name, height
        self.parts = [
            f'<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="{height}" '
            f'viewBox="0 0 1200 {height}" role="img" aria-labelledby="title desc">',
            f'<title id="title">{escape(title)}</title><desc id="desc">{escape(description)}</desc>',
        ]
        self.rect(0, 0, 1200, height, background, radius=0)

    def add(self, content):
        self.parts.append(content)

    def rect(self, x, y, width, height, fill="white", stroke=None, radius=14, sw=1.5):
        border = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
        self.add(f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" fill="{fill}"{border}/>')

    def text(self, x, y, content, size=22, color=INK, weight=400, anchor="start", mono=False, spacing=None):
        letter = f' letter-spacing="{spacing}"' if spacing is not None else ""
        self.add(f'<text x="{x}" y="{y}" font-family="{MONO if mono else FONT}" '
                 f'font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" '
                 f'fill="{color}"{letter}>{escape(content)}</text>')

    def lines(self, x, y, content, size=20, color=MUTED, step=29, weight=400):
        for i, line in enumerate(content):
            self.text(x, y + i * step, line, size, color, weight)

    def path(self, d, color=LINE, width=2, fill="none", arrow=False, dash=None, opacity=1):
        dashed = f' stroke-dasharray="{dash}"' if dash else ""
        self.add(f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{width}" '
                 f'stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"{dashed}/>')
        if arrow:
            # Explicit arrow geometry also works in rasterizers without SVG markers.
            current, previous = (0., 0.), (0., 0.)
            for command, arguments in re.findall(r'([MLHVC])([^MLHVC]*)', d):
                values = [float(n) for n in re.findall(r'-?\d+(?:\.\d+)?', arguments)]
                previous = current
                if command in ('M', 'L'):
                    current = tuple(values[-2:])
                elif command == 'H':
                    current = (values[-1], current[1])
                elif command == 'V':
                    current = (current[0], values[-1])
                elif command == 'C':
                    previous, current = tuple(values[-4:-2]), tuple(values[-2:])
            angle = math.atan2(current[1]-previous[1], current[0]-previous[0])
            x, y = current
            back_x, back_y = x-9*math.cos(angle), y-9*math.sin(angle)
            dx, dy = 4*math.sin(angle), -4*math.cos(angle)
            self.path(f'M{back_x+dx:.2f} {back_y+dy:.2f} L{x} {y} L{back_x-dx:.2f} {back_y-dy:.2f}', color, width)

    def arrow(self, x1, y1, x2, y2, color=MUTED, dash=None):
        self.path(f'M{x1} {y1} L{x2} {y2}', color, 2.2, arrow=True, dash=dash)

    def circle(self, x, y, radius, fill, stroke=None):
        self.add(f'<circle cx="{x}" cy="{y}" r="{radius}" fill="{fill}"'
                 + (f' stroke="{stroke}" stroke-width="1.5"' if stroke else '') + '/>')

    def pill(self, x, y, width, label, color=TEAL, fill=TEAL_BG, size=16):
        self.rect(x, y, width, 32, fill, radius=16)
        self.text(x + width / 2, y + 22, label, size, color, 500, "middle")

    def heading(self, number, label, title, subtitle):
        self.text(48, 45, f'{number} / {label}', 15, TEAL, 600, spacing=2)
        self.text(1152, 45, 'EVERWORLD 1.0', 15, MUTED, 500, 'end', spacing=2)
        self.text(48, 103, title, 39, INK, 600)
        self.text(48, 141, subtitle, 19, MUTED)

    def footer(self, left, right='looped-mot-r1 · fusion / cache v2'):
        y = self.height - 45
        self.path(f'M48 {y} H1152', LINE, 1)
        self.text(48, y + 27, left, 14, MUTED)
        self.text(1152, y + 27, right, 14, MUTED, anchor='end')

    def save(self):
        (HERE / f'{self.name}.svg').write_text('\n'.join(self.parts) + '\n</svg>\n')


def room(f, cx, cy, scale=1, broken=False):
    """A schematic scene, deliberately distinct from generated media."""
    f.add(f'<g transform="translate({cx} {cy}) scale({scale})">')
    f.path('M-142 0 L0 -74 L142 0 L0 74 Z', '#55776F', 1.3, '#193E40')
    f.path('M-142 0 L-142 -88 L0 -162 L0 -74', '#55776F', 1.3, '#214847')
    f.path('M0 -74 L0 -162 L142 -88 L142 0', '#55776F', 1.3, '#183A3E')
    for z in (-70, 0, 70):
        f.path(f'M{z-71} {37-z/2} L{z+71} {-37-z/2}', '#42635E', 0.8)
    f.path('M-105 -110 L-105 -43 M-69 -128 L-69 -62 M38 -143 L38 -58 M78 -121 L78 -37', '#3A5B55', 0.9)
    if broken:
        for d in ['M-58 -17 l22 5 l-15 18 Z', 'M-29 -23 l15 11 l-23 9 Z', 'M-45 16 l19 -8 l-7 17 Z', 'M-13 -2 l13 7 l-8 8 Z']:
            f.path(d, '#E79B76', 1.2, '#CB7958')
    else:
        f.path('M-59 -46 Q-43 -54 -27 -46 L-30 -13 Q-43 -5 -56 -13 Z', '#EDAB8C', 1.5, '#CC7E5B')
        f.add('<ellipse cx="-43" cy="-46" rx="16" ry="5" fill="#F1C4A5"/>')
        f.path('M-27 -39 C-10 -43 -11 -18 -29 -21', '#EDAB8C', 4)
    f.path('M36 -79 Q51 -87 66 -79 L63 -48 Q51 -40 39 -48 Z', '#9BC1DC', 1.5, '#5288A3')
    f.add('<ellipse cx="51" cy="-79" rx="15" ry="5" fill="#B2D2E1"/>')
    f.path('M66 -73 C82 -76 81 -52 65 -55', '#9BC1DC', 4)
    f.add('</g>')


def cover():
    f = Figure('everworld', 520, 'EverWorld 1.0 — A world that remembers.',
               'Research preview of persistent audiovisual world modeling. Two schematic rooms show '
               'an intact red cup and its fragments, with the blue cup preserved. This is a visual concept, not model output.', '#102D32')
    for x in range(0, 1201, 48):
        f.path(f'M{x} 0 V520', '#214448', .5, opacity=.45)
    for y in range(0, 521, 48):
        f.path(f'M0 {y} H1200', '#214448', .5, opacity=.45)
    f.path('M746 111 C873 4 1190 70 1168 292 C1154 430 941 495 784 379', '#41665F', 1.4, dash='4 8')
    f.text(58, 52, 'PERSISTENT AUDIOVISUAL WORLD MODELING', 14, '#B9D6CD', 500, spacing=2)
    f.text(54, 164, 'EverWorld', 86, '#FAF8F0', 600)
    f.pill(565, 131, 92, '1.0', '#102D32', '#DBA17C', 24)
    f.text(58, 233, 'A world that remembers.', 35, '#F1DFCD', 400)
    f.lines(60, 294, ['Understand the instruction. Change the scene.',
                       'Return to the consequences.'], 21, '#B9D6CD', 33)
    f.path('M60 377 H641', '#45625F', 1)
    f.text(60, 415, 'STATE-AWARE MEMORY', 14, '#E8BE9D', 500, spacing=1.1)
    f.text(60, 446, 'LOOPED MoT  /  NATIVE AUDIO + VIDEO', 14, '#B9D6CD', 500, spacing=1.1)
    room(f, 885, 211, .84)
    room(f, 967, 386, .84, broken=True)
    f.pill(990, 57, 122, 'state v0', '#B9D6CD', '#274A48', 16)
    f.pill(1040, 382, 112, 'state v1', '#E8BE9D', '#4E4336', 16)
    f.path('M798 225 C746 251 757 333 826 356', '#B9D6CD', 2, arrow=True)
    f.text(769, 289, 'edit', 15, '#B9D6CD', anchor='middle')
    wave = []
    for i in range(153):
        x = 815 + 1.65*i
        y = 462 + math.sin(i*.40) * (4 + 6*math.sin(i*.09)**2)
        wave.append(f'{"M" if i == 0 else "L"}{x:.2f} {y:.2f}')
    f.path(' '.join(wave), '#80AEA0', 1.5)
    f.text(60, 490, 'PROJECT OVERVIEW', 12, '#90B0A5', 500, spacing=2)
    f.text(1150, 495, 'SCHEMATIC SCENES · NOT GENERATED MEDIA', 10, '#90B0A5', anchor='end', spacing=.6)
    f.save()


def architecture():
    f = Figure('architecture', 1110, 'EverWorld: end-to-end audiovisual architecture',
               'A frozen context supplies four conditioning routes: semantic and state banks, spatial media and clean '
               'history, sound context, and numeric controls. Native H3 G generates audiovisual flow; decoding, evidence '
               'checks and a clean forward precede an atomic media and state commit for the next chunk.')
    f.heading('01', 'SYSTEM ARCHITECTURE', 'One world. Four conditioning paths.',
              'Follow a finite AV chunk from legal inputs to the next committed world state.')
    for x, color, label in [(48, BLUE, 'Native H3'), (248, PURPLE, 'Trainable modules'), (555, TEAL, 'State / runtime'), (850, ORANGE, 'Numeric control')]:
        f.circle(x + 6, 181, 5, color)
        f.text(x + 22, 187, label, 17, MUTED)
    f.rect(48, 219, 1104, 86, INK, radius=14)
    f.text(70, 252, 'FROZEN CONTEXT SNAPSHOT', 15, '#B9D6CD', 600, spacing=1.5)
    f.text(70, 282, 'Legal command + references   ·   WorldState version   ·   target PTS   ·   camera / action', 20, '#FAF8F0')
    xs = [48, 330, 612, 894]
    colors = [PURPLE, BLUE, TEAL, ORANGE]
    bgs = [PURPLE_BG, BLUE_BG, TEAL_BG, ORANGE_BG]
    headings = [('01', 'Semantics + state'), ('02', 'Appearance + space'), ('03', 'Sound context'), ('04', 'Numeric control')]
    for x, color, bg, (num, label) in zip(xs, colors, bgs, headings):
        f.arrow(x + 129, 305, x + 129, 350, color)
        f.rect(x, 355, 258, 249, bg, stroke=LINE)
        f.text(x + 20, 387, num, 15, color, 600, mono=True)
        f.text(x + 20, 420, label, 19, INK, 600)
    f.lines(68, 458, ['H3 U: 50 layers, d=5120', 'U taps + StateEncoder', 'Role/time → resampler', 'B₀ ≤ 256 × 512', 'Looped bank → final K/V'], 17, MUTED, 28)
    f.lines(350, 458, ['State-valid RGB warp', 'Native media VAE', 'Patch metadata adapter', 'Legal visual references', 'Committed clean history'], 17, MUTED, 28)
    f.lines(632, 458, ['Identity audio → codec', 'Active persistent sources', 'Unconsumed event PTS', 'Source / event metadata', '→ finite MoT bank slots'], 17, MUTED, 28)
    f.lines(914, 458, ['Camera / action + dt', 'Explicit units + validity', 'Width-256 encoding', 'FiLM at 10 G ports', 'Camera: video rows only'], 17, MUTED, 28)
    labels = ['final bank K/V', 'media + history', 'audio latents', 'FiLM increments']
    for x, color, label in zip(xs, colors, labels):
        f.arrow(x + 129, 605, x + 129, 666, color)
        f.rect(x + 30, 622, 198, 25, PAPER, radius=0)
        f.text(x + 129, 640, label, 16, color, anchor='middle')
    f.rect(48, 673, 1104, 187, BLUE_BG, stroke='#C5D4E3')
    f.text(72, 712, 'Native H3 G', 29, BLUE, 600)
    f.text(325, 711, '50 layers · hidden 5376 · 56 heads × 128', 20, INK)
    f.text(72, 743, 'Joint AV flow generation · each G layer executes once per denoising forward', 19, MUTED)
    for i, port in enumerate(range(5, 51, 5)):
        x = 72 + i * 107
        active = port in (25, 50)
        f.rect(x, 767, 91, 37, PURPLE if active else '#DCE7F0', radius=7)
        f.text(x + 45.5, 792, f'L{port:02}', 18, 'white' if active else BLUE, 600, 'middle', mono=True)
    f.text(72, 835, '10 MoT ports · one joint softmax / target query', 17, BLUE)
    f.text(1128, 835, 'LoopProfile start: L25 / L50, R=2', 17, PURPLE, anchor='end')
    f.pill(757, 691, 370, 'Native U50 → projection + refiner retained', BLUE, '#DCE7F0', 14)
    f.arrow(214, 860, 214, 906, BLUE)
    for x, width, title, body, color, bg in [
        (48, 333, 'Decode owned AV', ['Stateful video / audio codecs', 'Only the new media interval'], BLUE, BLUE_BG),
        (422, 333, 'Validate + clean encode', ['Evidence-supported deltas', 'Fresh final-latent clean K/V'], PURPLE, PURPLE_BG),
        (796, 356, 'Atomic media + state commit', ['WorldState v → v+1', 'Bounded history · next chunk'], TEAL, TEAL_BG),
    ]:
        f.rect(x, 910, width, 110, bg, stroke=LINE)
        f.text(x + 19, 943, title, 19, color, 600)
        f.lines(x + 19, 973, body, 17, MUTED, 25)
    f.arrow(382, 964, 418, 964, MUTED)
    f.arrow(756, 964, 792, 964, MUTED)
    f.path('M1153 966 H1175 V263 H1154', TEAL, 2, arrow=True)
    f.text(48, 1045, 'Semantic refresh, denoising NFE, bank rounds R and media commits run on different clocks.', 18, MUTED)
    f.footer('Design + implementation map. Capability gains require trained AV evaluation.')
    f.save()


def ports():
    f = Figure('model-ports', 1075, 'EverWorld: native U / MoT / G layer connections',
               'Ten ports connect matching U and G layers 5 through 50. Each port has a two-layer width-512 resampler '
               'and at most 256 bank tokens. LoopProfile enables readout and shared bank refinement at ports 25 and 50 '
               'with two rounds. The native U50 projection and two-layer refiner path is preserved.')
    f.heading('02', 'LAYER MAP', 'Where understanding meets generation.',
              'Layer numbers are one-based. Each tap is taken after the corresponding U layer.')
    for x, width, title, subtitle, bg, color in [
        (48, 269, 'Understanding · U', '50 layers / d=5120', BLUE_BG, BLUE),
        (401, 398, 'RoleTimeMoT', '≤256 bank tokens / d=512', PURPLE_BG, PURPLE),
        (883, 269, 'Generation · G', '50 layers / d=5376', BLUE_BG, BLUE),
    ]:
        f.rect(x, 185, width, 99, bg, stroke=LINE)
        f.text(x + width / 2, 227, title, 23, color, 600, 'middle')
        f.text(x + width / 2, 258, subtitle, 18, MUTED, anchor='middle')
    f.text(48, 317, 'Refresh on instructions / observations', 14, MUTED)
    f.text(401, 317, 'Legal state tokens also enter each resampler', 14, MUTED)
    f.text(883, 317, 'Execute at every denoising step', 14, MUTED)
    for i, port in enumerate(range(5, 51, 5)):
        y = 341 + i * 52
        active = port in (25, 50)
        color = PURPLE if active else BLUE
        f.rect(48, y, 269, 39, BLUE_BG, radius=7)
        f.text(69, y + 26, f'U{port:02}', 18, BLUE, 600, mono=True)
        f.text(132, y + 26, 'completed hidden', 16, MUTED)
        f.arrow(322, y + 19, 394, y + 19, color)
        f.rect(401, y, 398, 39, PURPLE if active else '#EEEAF1', radius=7)
        label = 'B₀ → shared cell × 2 → final K/V' if active else 'B₀ → final K/V'
        f.text(600, y + 26, label, 18, 'white' if active else PURPLE, 500, 'middle')
        f.arrow(805, y + 19, 876, y + 19, color)
        f.rect(883, y, 269, 39, BLUE_BG, radius=7)
        f.text(902, y + 26, f'G{port:02}', 18, BLUE, 600, mono=True)
        f.text(968, y + 26, 'joint attn → FFN', 16, MUTED)
        if active:
            f.path(f'M882 {y+34} H806', PURPLE, 1.6, arrow=True, dash='3 4')
            f.text(840, y + 49, 'D', 12, PURPLE, 600, 'middle', mono=True)
    f.rect(48, 894, 1104, 65, INK)
    f.text(69, 921, 'NATIVE U50 EXIT', 13, '#B9D6CD', 600, spacing=1.1)
    f.text(69, 947, 'U50 → condition_proj (5120 → 5376) → 2-layer refiner → native G condition tokens', 19, '#FAF8F0')
    f.lines(48, 992, ['Solid arrows: U-derived conditions → final bank K/V. Dashed D: read-only, pre-attention G summary.',
                       'G layers between ports retain their native operations. Numeric FiLM uses the same 10 port locations.'], 17, MUTED, 26)
    f.footer('Initial LoopProfile configuration: refinement at ports 25 and 50.')
    f.save()


def looped():
    f = Figure('looped-mot', 1120, 'EverWorld: inside one Looped MoT port',
               'A fixed base bank B0 and a read-only summary D feed a shared bank cell with self-attention, '
               'cross-attention to B0 and D, and an FFN. Only bank tokens recur. R=0 bypasses readout and refinement. '
               'Final bank K/V participates in one joint softmax with legal native, history and current keys.')
    f.heading('03', 'CORE ALGORITHM', 'Refine the condition. Keep G on its path.',
              'A small shared cell updates the bank; world state and the current G representation stay fixed.')
    for x, width, label in [(48, 316, 'Initial ports: L25 / L50'), (388, 316, 'Initial rounds: R=2'), (728, 424, 'Fixed capacity: B ≤ 256 × 512')]:
        f.rect(x, 177, width, 49, PURPLE_BG, radius=9)
        f.text(x + width/2, 208, label, 19, PURPLE, 500, 'middle')
    f.path('M204 327 V270 H1002 V326', BLUE, 2, arrow=True)
    f.rect(542, 253, 320, 33, PAPER, radius=0)
    f.text(702, 276, 'R=0: use B₀ directly', 18, BLUE, 500, 'middle')
    f.rect(48, 329, 312, 123, PURPLE_BG, stroke=LINE)
    f.text(69, 366, 'Base bank B₀', 25, PURPLE, 600)
    f.lines(69, 400, ['U tap + legal state / evidence', '2-layer typed resampler'], 18, MUTED, 28)
    f.rect(48, 487, 312, 142, BLUE_BG, stroke=LINE)
    f.text(69, 525, 'Read-only summary D', 23, BLUE, 600)
    f.lines(69, 558, ['Current legal G_pre AV rows', 'Pool once: ≤64 × 512', 'Video 48 + audio 16 slots'], 17, MUTED, 26)
    f.rect(414, 329, 378, 300, PURPLE_BG, stroke='#CDBDDC', sw=2)
    f.text(438, 367, 'Shared bank cell', 25, PURPLE, 600)
    f.text(438, 395, 'Width 512 · 8 heads · FFN 2048', 17, MUTED)
    for y, label in [(421, 'Pre-norm self-attention'), (481, 'Cross-attention to [B₀ ; D]'), (541, 'Pre-norm feed-forward')]:
        f.rect(438, y, 330, 45, 'white', stroke='#DACDE4', radius=8)
        f.text(455, y + 29, label, 18, PURPLE, 500)
    f.text(438, 613, 'Gated residuals · σᵥ, σₐ + round index', 16, MUTED)
    f.arrow(361, 373, 408, 373, PURPLE)
    f.arrow(361, 543, 408, 543, BLUE)
    f.path('M791 475 H816 V662 H391 V414 H410', PURPLE, 2.2, arrow=True)
    f.rect(487, 646, 247, 32, PAPER, radius=0)
    f.text(610, 669, 'Only Bᵣ recurs × R', 19, PURPLE, 600, 'middle')
    f.arrow(793, 368, 860, 368, PURPLE)
    f.text(828, 352, 'B_R', 17, PURPLE, 600, 'middle')
    f.rect(868, 329, 284, 143, PURPLE_BG, stroke=LINE)
    f.text(890, 367, 'Project once', 25, PURPLE, 600)
    f.lines(890, 402, ['Final bank → K_bank, V_bank', '56 heads × 128', '≤256 slots at every R'], 17, MUTED, 26)
    f.rect(868, 502, 284, 127, TEAL_BG, stroke=LINE)
    f.text(888, 534, 'Fixed across all R rounds', 18, TEAL, 600)
    f.lines(888, 565, ['B₀, D, state version, control,', 'noise levels and visibility.', 'No media or state commit.'], 16, MUTED, 24)
    f.lines(48, 674, ['Read-only describes data flow.', 'Gradients can pass through D.'], 16, MUTED, 25)
    f.rect(48, 753, 243, 72, BLUE_BG, stroke=LINE, radius=9)
    f.text(169.5, 783, 'Current G query', 20, BLUE, 600, 'middle')
    f.text(169.5, 809, 'Q_G', 18, BLUE, anchor='middle', mono=True)
    f.rect(330, 753, 469, 72, BLUE_BG, stroke=LINE, radius=9)
    f.text(564.5, 783, 'Other legal K/V', 20, BLUE, 600, 'middle')
    f.text(564.5, 809, 'native condition · clean history · current AV', 16, MUTED, anchor='middle')
    f.path('M1010 472 V483 H1173 V843 H1010 V870', PURPLE, 2.2, arrow=True)
    f.rect(905, 768, 210, 32, PAPER, radius=0)
    f.text(1010, 791, 'Final bank K/V', 18, PURPLE, 500, 'middle')
    f.arrow(169, 826, 169, 870, BLUE)
    f.arrow(565, 826, 565, 870, BLUE)
    f.rect(48, 879, 1104, 109, INK)
    f.text(600, 917, 'One joint softmax over all legal keys', 29, '#FAF8F0', 500, 'middle')
    f.text(600, 953, 'softmax( Q_G · K_allᵀ / √128 + visibility_mask ) · V_all', 21, '#B9D6CD', anchor='middle')
    f.arrow(600, 989, 600, 1026, INK)
    f.text(600, 1055, 'Native G residual + FFN → next layer. Loop depth R is separate from denoising NFE.', 19, INK, 500, 'middle')
    f.footer('Dynamic D / Bᵣ belong to this forward and its legal target queries; they are not persistent memory.')
    f.save()


def memory():
    f = Figure('state-memory', 1050, 'EverWorld: state-aware memory becomes generation conditions',
               'One committed world-state snapshot yields typed semantic state tokens, state-valid target-view RGB '
               'warps, and sound context. A conceptual red-cup revisit illustrates object lineage, rejection of stale '
               'intact geometry, and one-shot sound deduplication while a persistent water source remains active.')
    f.heading('04', 'STATE-AWARE MEMORY', 'Memory must change what comes next.',
              'Three readers share one branch, state version, validity interval and evidence-availability time.')
    f.rect(48, 185, 1104, 133, INK)
    f.text(73, 224, 'WorldState', 30, '#FAF8F0', 600)
    f.text(311, 224, 'Committed, versioned evidence', 20, '#B9D6CD')
    f.pill(922, 203, 202, 'ContextSnapshot v', '#B9D6CD', '#2C514E', 16)
    for x, w, label in [(73, 149, 'Static chunks'), (235, 140, 'Entity IDs'), (388, 137, 'Events'), (538, 174, 'Audio sources'), (725, 146, 'Evidence'), (884, 241, 'Media commits / PTS')]:
        f.rect(x, 250, w, 39, '#2B4B4A', radius=7)
        f.text(x + w/2, 276, label, 17, '#DAE8DF', anchor='middle')
    cards = [
        (48, PURPLE_BG, PURPLE, '01 / SYMBOLIC STATE', 'StateEncoder',
         ['Entities · event phases · lineage', 'Validity + uncertainty masks', '512-wide typed state tokens', '→ RoleTimeMoT bank'],
         'Semantic and event constraints'),
        (428, BLUE_BG, BLUE, '02 / SPATIAL APPEARANCE', 'Spatial readout',
         ['Branch / version / time filter', 'Project + check occlusion', 'RGB warp + patch metadata', '→ native VAE + adapter'],
         'High-frequency visual detail'),
        (808, TEAL_BG, TEAL, '03 / SOUND', 'SoundContext',
         ['Active sources + identity refs', 'Subtract committed event PTS', 'Audio reference → native codec', 'Metadata → finite bank slots'],
         'Continuous and one-shot audio'),
    ]
    for x, bg, color, kicker, title, body, outcome in cards:
        f.arrow(x + 172, 319, x + 172, 375, color)
        f.rect(x, 381, 344, 263, bg, stroke=LINE)
        f.text(x + 20, 414, kicker, 13, color, 600, spacing=.7)
        f.text(x + 20, 454, title, 28, color, 600)
        f.lines(x + 20, 492, body, 17, MUTED, 29)
        f.path(f'M{x+20} 601 H{x+324}', '#CBD7D2', 1)
        f.text(x + 20, 625, outcome, 17, color, 500)
    f.text(48, 706, 'THE REVISIT TEST', 15, TEAL, 600, spacing=1.5)
    f.text(48, 743, 'Break the red cup. Leave. Return after the recent context expires.', 25, INK, 500)
    for x, color, heading, body in [
        (48, PURPLE, 'Keep the consequence', ['cup_17 → fragments', 'Parent / fragment lineage remains.', 'The blue cup is preserved.']),
        (428, BLUE, 'Reject stale appearance', ['Old intact-cup warp: invalid', 'Read the current shape and pose.', 'Uncovered pixels stay unknown.']),
        (808, TEAL, 'Continue the right sound', ['Crash: consumed; water: active', 'A revisit does not replay the crash.', 'Off-screen water keeps its state.']),
    ]:
        f.rect(x, 773, 344, 162, 'white', stroke=LINE)
        f.rect(x, 773, 344, 5, color, radius=0)
        f.text(x + 20, 815, heading, 22, color, 600)
        f.lines(x + 20, 852, body, 17, MUTED, 28)
    f.text(48, 977, 'Expected AV behavior: verify the generated frames and waveform, as well as the state ledger.', 19, MUTED)
    f.footer('Candidate plans remain separate; evidence-supported commits create the next authoritative version.')
    f.save()


def runtime():
    f = Figure('streaming-runtime', 980, 'EverWorld: chunk execution, commits and recovery boundaries',
               'Each chunk locks a snapshot, samples candidate AV, decodes and checks evidence, recomputes clean '
               'history, then commits media and supported state changes. A schematic timeline distinguishes '
               'presented, media-committed, dependency-frozen and generated cursors. New controls affect only unfrozen work.')
    f.heading('05', 'STREAMING RUNTIME', 'Generate in chunks. Commit with evidence.',
              'A media commit owns a finite time interval; a long event can remain executing across many chunks.')
    steps = [
        ('01', 'Lock snapshot', ['State, controls,', 'evidence and profile'], TEAL, TEAL_BG),
        ('02', 'Sample AV', ['NFE G forwards', 'R rounds / loop port'], PURPLE, PURPLE_BG),
        ('03', 'Decode + check', ['Stateful codecs', 'Postcondition evidence'], BLUE, BLUE_BG),
        ('04', 'Clean forward', ['Final clean latents', 'Fresh legal D / Bᵣ'], PURPLE, PURPLE_BG),
        ('05', 'Atomic commit', ['Owned PTS + delta', 'History + event cursors'], TEAL, TEAL_BG),
    ]
    for i, (num, title, body, color, bg) in enumerate(steps):
        x = 48 + i*226
        f.rect(x, 192, 200, 163, bg, stroke=LINE)
        f.text(x + 16, 224, num, 15, color, 600, mono=True)
        f.text(x + 16, 261, title, 19, color, 600)
        f.lines(x + 16, 297, body, 15, MUTED, 25)
        if i < 4:
            f.arrow(x + 202, 273, x + 222, 273, MUTED)
    f.text(48, 408, 'FOUR CURSORS, FOUR DIFFERENT PROMISES', 15, TEAL, 600, spacing=1.1)
    f.text(48, 441, 'Schematic PTS ordering — decoder lookahead freezes more than the displayed interval.', 19, MUTED)
    base, xmax = 320, 1125
    for i, (name, end, color, caption) in enumerate([
        ('presented', 633, TEAL, 'Already shown'),
        ('media-committed', 776, TEAL, 'Durably committed'),
        ('dependency-frozen', 920, BLUE, 'Includes decoder lookahead'),
        ('generated', 1125, PURPLE, 'May still contain candidates'),
    ]):
        y = 482 + i*60
        f.text(48, y + 24, name, 18, INK, 500, mono=True)
        f.rect(base, y + 4, xmax-base, 24, '#E3E7E2', radius=6)
        f.rect(base, y + 4, end-base, 24, color, radius=6)
        f.circle(end, y + 16, 5, PAPER, color)
        f.text(end-8, y-6, caption, 14, color, anchor='end')
    f.path('M920 453 V714', ORANGE, 1.6, dash='5 6')
    f.arrow(923, 720, 1125, 720, ORANGE)
    f.text(1125, 750, 'New control can affect unfrozen work', 17, ORANGE, anchor='end')
    f.rect(48, 787, 534, 115, TEAL_BG, stroke=LINE)
    f.text(68, 822, 'An instruction is a request', 22, TEAL, 600)
    f.lines(68, 855, ['requested → planned → executing', 'completed requires event-specific postcondition evidence'], 16, MUTED, 26)
    f.rect(608, 787, 544, 115, BLUE_BG, stroke=LINE)
    f.text(628, 822, 'Restore committed state', 22, BLUE, 600)
    f.lines(628, 855, ['Fingerprint + branch + cursors + clean latents + codec + RNG', 'Rebuild bounded caches; deduplicate output sequence IDs.'], 16, MUTED, 26)
    f.footer('Frozen history never reads later commands or a denoising-step dynamic bank.')
    f.save()


if __name__ == '__main__':
    import sys
    from pathlib import Path
    if "--legacy" not in sys.argv:
        raise SystemExit("Current figures are reviewed GPT Image 2 images. Use docs/assets/product-visuals/publish.py. Pass --legacy only to deliberately overwrite them with historical vector drawings.")
    sys.argv.remove("--legacy")
    for build in (cover, architecture, ports, looped, memory, runtime):
        build()
    print('Built 6 editable SVG figures in', HERE)
