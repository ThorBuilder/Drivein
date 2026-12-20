"""SVG artwork for Linen Hour: logo mark, item illustrations, schematics, charts."""
import math

INK = "#2E2925"
MUTED = "#7A6E63"
LINE = "#CDBFAE"
PAPER = "#FBF8F3"
OAT = "#EDE3D3"
CLAY = "#B5694A"
HONEY = "#CF9F4E"
SAGE = "#8C9A80"
DUSK = "#8E6670"
CREAM = "#F4EDE1"

THROW_COLS = {"A": ("Cream", "#F1E9DC"), "B": ("Oat", "#DCCBB0"),
              "C": ("Honey", "#D3A452"), "D": ("Clay", "#B5694A"),
              "E": ("Dusk", "#7E5A66")}


def shade(hexcol, f):
    """f<1 darkens, f>1 lightens toward white."""
    h = hexcol.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) for i in (0, 2, 4))
    if f <= 1:
        r, g, b = (int(c * f) for c in (r, g, b))
    else:
        t = f - 1
        r, g, b = (int(c + (255 - c) * t) for c in (r, g, b))
    return f"#{r:02x}{g:02x}{b:02x}"


# ------------------------------------------------------------------ textures
def defs_textures(uid, base):
    d = shade(base, 0.86)
    l = shade(base, 1.18)
    return f"""
  <pattern id="linen-{uid}" width="8" height="6" patternUnits="userSpaceOnUse">
    <rect width="8" height="6" fill="{base}"/>
    <path d="M0.8 1.6 H3.6 M4.8 4.6 H7.6" stroke="{d}" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M0.8 0.7 H3.6 M4.8 3.7 H7.6" stroke="{l}" stroke-width="0.6" stroke-linecap="round" opacity="0.8"/>
  </pattern>
  <pattern id="rib-{uid}" width="4.5" height="6" patternUnits="userSpaceOnUse">
    <rect width="4.5" height="6" fill="{shade(base, 0.97)}"/>
    <path d="M1 0 V6" stroke="{d}" stroke-width="1.4"/>
    <path d="M2.6 0 V6" stroke="{l}" stroke-width="0.6"/>
  </pattern>
  <pattern id="ribh-{uid}" width="6" height="4.5" patternUnits="userSpaceOnUse">
    <rect width="6" height="4.5" fill="{shade(base, 0.97)}"/>
    <path d="M0 1 H6" stroke="{d}" stroke-width="1.4"/>
    <path d="M0 2.6 H6" stroke="{l}" stroke-width="0.6"/>
  </pattern>
  <pattern id="sc-{uid}" width="7" height="6" patternUnits="userSpaceOnUse">
    <rect width="7" height="6" fill="{base}"/>
    <path d="M1 3 l2.5 -1.6 l2.5 1.6" fill="none" stroke="{d}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
  </pattern>
  <pattern id="griddle-{uid}" width="8" height="7" patternUnits="userSpaceOnUse">
    <rect width="8" height="7" fill="{base}"/>
    <circle cx="2" cy="2" r="1.35" fill="{d}"/>
    <path d="M6 0.6 V3.4" stroke="{d}" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="6" cy="5.5" r="1.35" fill="{d}"/>
    <path d="M2 4.1 V6.9" stroke="{d}" stroke-width="1.3" stroke-linecap="round"/>
  </pattern>"""


# ------------------------------------------------------------------ logo
def logo_mark(size=48, color=INK, accent=CLAY):
    ticks = []
    for k in range(12):
        a = math.radians(k * 30)
        r1, r2 = (15.5, 21) if k % 3 == 0 else (17.5, 21)
        x1, y1 = 24 + r1 * math.sin(a), 24 - r1 * math.cos(a)
        x2, y2 = 24 + r2 * math.sin(a), 24 - r2 * math.cos(a)
        w = 2.2 if k % 3 == 0 else 1.6
        ticks.append(f'<line x1="{x1:.2f}" y1="{y1:.2f}" x2="{x2:.2f}" y2="{y2:.2f}" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>')
    # hands: short hand to ~10 o'clock, long hand to 12 ending in a crochet hook
    hands = (f'<path d="M24 24 L16.2 19.6" stroke="{color}" stroke-width="2.2" stroke-linecap="round"/>'
             f'<path d="M24 24 V10.2 q0 -2.6 2.3 -2.6 q1.9 0 1.9 1.9" fill="none" stroke="{accent}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<circle cx="24" cy="24" r="2" fill="{color}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="{size}" height="{size}">'
            + "".join(ticks) + hands + "</svg>")


# ------------------------------------------------------------------ illustrations
def cardigan(base="#E6D7BF", uid="card", w=400):
    inside = shade(base, 0.82)
    edge = shade(base, 0.72)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 360" width="{w}">
<defs>{defs_textures(uid, base)}
  <filter id="soft-{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="6" stdDeviation="7" flood-color="#5b4a3a" flood-opacity="0.18"/></filter>
</defs>
<g filter="url(#soft-{uid})">
  <path d="M121 58 L44 236 L82 252 L121 146 Z" fill="url(#linen-{uid})" stroke="{edge}" stroke-width="1.2"/>
  <path d="M279 58 L356 236 L318 252 L279 146 Z" fill="url(#linen-{uid})" stroke="{edge}" stroke-width="1.2"/>
  <path d="M120 58 H280 V318 H120 Z" fill="url(#linen-{uid})" stroke="{edge}" stroke-width="1.2"/>
</g>
<path d="M52.6 216.4 L44 236 L82 252 L88.9 233.4 Z" fill="url(#rib-{uid})" stroke="{edge}" stroke-width="1.1" transform=""/>
<path d="M347.4 216.4 L356 236 L318 252 L311.1 233.4 Z" fill="url(#rib-{uid})" stroke="{edge}" stroke-width="1.1"/>
<rect x="120" y="292" width="160" height="26" fill="url(#rib-{uid})" stroke="{edge}" stroke-width="1.1"/>
<path d="M173 58 H227 L200 156 Z" fill="{inside}"/>
<path d="M190 318 V160 L163 58 H173 L200 156 V318 Z" fill="url(#ribh-{uid})" stroke="{edge}" stroke-width="1.1"/>
<path d="M210 318 V160 L237 58 H227 L200 156 V318 Z" fill="url(#ribh-{uid})" stroke="{edge}" stroke-width="1.1"/>
<path d="M120 58 V146 M280 58 V146" stroke="{edge}" stroke-width="1" stroke-dasharray="2 3"/>
<path d="M200 160 V318" stroke="{edge}" stroke-width="1.2"/>
</svg>"""


def bucket_hat(base=SAGE, uid="hat", w=400):
    top = shade(base, 1.12)
    dark = shade(base, 0.8)
    # crown ellipse (cy 92, rx 64, ry 15); side base (cy 168, rx 84, ry 21);
    # brim outer (cy 214, rx 148, ry 36)
    def lerp(a, b, t):
        return a + (b - a) * t
    rows_side = "".join(
        f'<path d="M{lerp(116, 136, t):.1f} {lerp(168, 92, t):.1f} A{lerp(84, 64, t):.1f} {lerp(21, 15, t):.1f} 0 0 0 {lerp(284, 264, t):.1f} {lerp(168, 92, t):.1f}" fill="none" stroke="{dark}" stroke-width="0.9" opacity="0.55"/>'
        for t in [k / 13 for k in range(1, 13)])
    rows_brim = "".join(
        f'<ellipse cx="200" cy="{lerp(168, 214, t):.1f}" rx="{lerp(84, 148, t):.1f}" ry="{lerp(21, 36, t):.1f}" fill="none" stroke="{dark}" stroke-width="0.9" opacity="0.5"/>'
        for t in [k / 11 for k in range(1, 11)])
    crown_rows = "".join(
        f'<ellipse cx="200" cy="92" rx="{64 * t:.1f}" ry="{15 * t:.1f}" fill="none" stroke="{dark}" stroke-width="0.8" opacity="0.45"/>'
        for t in [k / 7 for k in range(1, 7)])
    side = "M116 168 L136 92 A64 15 0 0 1 264 92 L284 168 A84 21 0 0 1 116 168 Z"
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 30 400 240" width="{w}">
<defs>
  <clipPath id="brim-{uid}"><ellipse cx="200" cy="214" rx="148" ry="36"/></clipPath>
  <clipPath id="side-{uid}"><path d="{side}"/></clipPath>
  <filter id="soft-{uid}" x="-10%" y="-10%" width="120%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#3c4a36" flood-opacity="0.22"/></filter>
</defs>
<g filter="url(#soft-{uid})">
  <ellipse cx="200" cy="217" rx="148" ry="36" fill="{dark}"/>
  <ellipse cx="200" cy="214" rx="148" ry="36" fill="{base}"/>
</g>
<g clip-path="url(#brim-{uid})">{rows_brim}
  <ellipse cx="200" cy="168" rx="92" ry="26" fill="{dark}" opacity="0.18"/></g>
<path d="{side}" fill="{base}"/>
<g clip-path="url(#side-{uid})">{rows_side}
  <rect x="110" y="70" width="44" height="110" fill="{dark}" opacity="0.10"/>
  <rect x="246" y="70" width="44" height="110" fill="{dark}" opacity="0.16"/>
</g>
<ellipse cx="200" cy="92" rx="64" ry="15" fill="{top}"/>
{crown_rows}
<ellipse cx="200" cy="92" rx="64" ry="15" fill="none" stroke="{dark}" stroke-width="2.4"/>
<path d="M116 168 A84 21 0 0 0 284 168" fill="none" stroke="{dark}" stroke-width="1.6"/>
<path d="M52 214 A148 36 0 0 0 348 214" fill="none" stroke="{dark}" stroke-width="2.6"/>
</svg>"""


def market_bag(base="#EFE6D6", uid="bag", w=400):
    dark = shade(base, 0.78)
    interior = "#CBB79A"
    body = "M128 168 C104 230 92 322 124 378 L276 378 C308 322 296 230 272 168 Z"
    lines = []
    for k in range(-14, 22):
        x0 = 40 + k * 20
        lines.append(f'<path d="M{x0} 160 l 60 230" stroke="{base}" stroke-width="3.2" fill="none"/>')
        lines.append(f'<path d="M{x0 + 60} 160 l -60 230" stroke="{base}" stroke-width="3.2" fill="none"/>')
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410" width="{w}">
<defs>{defs_textures(uid, base)}
  <clipPath id="body-{uid}"><path d="{body}"/></clipPath>
  <filter id="soft-{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="7" stdDeviation="8" flood-color="#5b4a3a" flood-opacity="0.2"/></filter>
</defs>
<path d="M150 150 C150 40 250 40 250 150" fill="none" stroke="{dark}" stroke-width="15" stroke-linecap="round"/>
<path d="M150 150 C150 40 250 40 250 150" fill="none" stroke="{shade(base, 0.9)}" stroke-width="10" stroke-linecap="round"/>
<g filter="url(#soft-{uid})"><path d="{body}" fill="{interior}"/></g>
<g clip-path="url(#body-{uid})">
  <circle cx="172" cy="300" r="34" fill="{HONEY}"/><circle cx="160" cy="290" r="8" fill="#e3bd6d"/>
  <circle cx="236" cy="318" r="30" fill="#D8B24F"/>
  <path d="M206 250 C230 200 270 210 268 262 C250 300 214 296 206 250 Z" fill="{SAGE}"/>
  <path d="M150 238 C176 214 214 226 210 262 C196 282 160 280 150 238 Z" fill="#9FAE8F"/>
  <rect x="80" y="170" width="240" height="210" fill="#000" opacity="0.08"/>
  {''.join(lines)}
  <rect x="80" y="352" width="240" height="40" fill="url(#sc-{uid})"/>
  <path d="M80 352 H320" stroke="{dark}" stroke-width="1.4"/>
</g>
<path d="{body}" fill="none" stroke="{dark}" stroke-width="1.4"/>
<rect x="124" y="146" width="152" height="26" rx="6" fill="url(#linen-{uid})" stroke="{dark}" stroke-width="1.3"/>
<path d="M140 150 C140 30 260 30 260 150" fill="none" stroke="{dark}" stroke-width="17" stroke-linecap="round"/>
<path d="M140 150 C140 30 260 30 260 150" fill="none" stroke="{base}" stroke-width="12" stroke-linecap="round"/>
<path d="M140 150 C140 30 260 30 260 150" fill="none" stroke="{dark}" stroke-width="1" stroke-dasharray="3 3" opacity="0.6"/>
</svg>"""


def throw(seq, uid="throw", w=400):
    total = sum(n for _, n in seq)
    x0, x1, y0, y1 = 64, 336, 96, 318
    h = y1 - y0
    bands = []
    y = y0
    for c, n in seq:
        hh = h * n / total
        bands.append(f'<rect x="{x0}" y="{y:.2f}" width="{x1 - x0}" height="{hh + 0.4:.2f}" fill="{THROW_COLS[c][1]}"/>')
        y += hh
    fold = []
    yf = 64
    fh = (y0 - yf)
    acc = 0
    for c, n in reversed(seq[-6:]):
        acc += n
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 360" width="{w}">
<defs>
  <pattern id="tex-{uid}" width="8" height="6" patternUnits="userSpaceOnUse">
    <path d="M0.8 1.6 H3.6 M4.8 4.6 H7.6" stroke="#000" stroke-opacity="0.13" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M0.8 0.7 H3.6 M4.8 3.7 H7.6" stroke="#fff" stroke-opacity="0.25" stroke-width="0.6" stroke-linecap="round"/>
  </pattern>
  <clipPath id="clip-{uid}"><path d="M{x0} {y0} H{x1} V{y1 - 40} L{x1 - 40} {y1} H{x0} Z"/></clipPath>
  <filter id="soft-{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="9" flood-color="#5b4a3a" flood-opacity="0.22"/></filter>
</defs>
<g filter="url(#soft-{uid})"><path d="M{x0} {y0} H{x1} V{y1 - 40} L{x1 - 40} {y1} H{x0} Z" fill="#fff"/></g>
<g clip-path="url(#clip-{uid})">{''.join(bands)}<rect x="{x0}" y="{y0}" width="{x1 - x0}" height="{h}" fill="url(#tex-{uid})"/></g>
<path d="M{x0} {y0} H{x1} V{y1 - 40} L{x1 - 40} {y1} H{x0} Z" fill="none" stroke="{THROW_COLS['D'][1]}" stroke-width="5" stroke-linejoin="round"/>
<path d="M{x1} {y1 - 40} L{x1 - 40} {y1} L{x1 - 46} {y1 - 46} Z" fill="{THROW_COLS['A'][1]}" stroke="{THROW_COLS['D'][1]}" stroke-width="4" stroke-linejoin="round"/>
<path d="M{x1} {y1 - 40} L{x1 - 40} {y1} L{x1 - 46} {y1 - 46} Z" fill="url(#tex-{uid})"/>
<path d="M{x0 - 6} {y0 - 22} C{x0 + 40} {y0 - 34} {x1 - 40} {y0 - 34} {x1 + 6} {y0 - 22} L{x1} {y0 + 4} H{x0} Z" fill="{THROW_COLS['A'][1]}" stroke="{THROW_COLS['D'][1]}" stroke-width="5" stroke-linejoin="round"/>
<path d="M{x0 - 6} {y0 - 22} C{x0 + 40} {y0 - 34} {x1 - 40} {y0 - 34} {x1 + 6} {y0 - 22} L{x1} {y0 + 4} H{x0} Z" fill="url(#tex-{uid})"/>
<path d="M{x0} {y0 + 4} H{x1}" stroke="#000" stroke-opacity="0.12" stroke-width="6"/>
</svg>"""


def cushion(base=DUSK, stripe=CREAM, uid="cush", w=400):
    shape = "M66 72 Q200 94 334 72 Q312 200 334 330 Q200 308 66 330 Q88 200 66 72 Z"
    dark = shade(base, 0.78)
    st = "".join(
        f'<path d="M50 {y} Q200 {y + 8} 350 {y}" stroke="{stripe}" stroke-width="7" fill="none"/>'
        for y in (206, 222, 238))
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 380" width="{w}">
<defs>{defs_textures(uid, base)}
  <pattern id="gtex-{uid}" width="8" height="7" patternUnits="userSpaceOnUse">
    <circle cx="2" cy="2" r="1.35" fill="#000" fill-opacity="0.16"/>
    <path d="M6 0.6 V3.4" stroke="#000" stroke-opacity="0.16" stroke-width="1.3" stroke-linecap="round"/>
    <circle cx="6" cy="5.5" r="1.35" fill="#000" fill-opacity="0.16"/>
    <path d="M2 4.1 V6.9" stroke="#000" stroke-opacity="0.16" stroke-width="1.3" stroke-linecap="round"/>
  </pattern>
  <radialGradient id="puff-{uid}" cx="45%" cy="40%" r="70%">
    <stop offset="0" stop-color="#fff" stop-opacity="0.18"/><stop offset="0.7" stop-color="#fff" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.18"/></radialGradient>
  <clipPath id="c-{uid}"><path d="{shape}"/></clipPath>
  <filter id="soft-{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="9" stdDeviation="9" flood-color="#3a2930" flood-opacity="0.25"/></filter>
</defs>
<g filter="url(#soft-{uid})"><path d="{shape}" fill="{base}"/></g>
<g clip-path="url(#c-{uid})">{st}<rect x="40" y="40" width="320" height="320" fill="url(#gtex-{uid})"/>
<rect x="40" y="40" width="320" height="320" fill="url(#puff-{uid})"/></g>
<path d="{shape}" fill="none" stroke="{stripe}" stroke-width="6" stroke-linejoin="round"/>
<path d="{shape}" fill="none" stroke="{dark}" stroke-width="1" stroke-dasharray="2 3" stroke-linejoin="round" opacity="0.7"/>
</svg>"""


# ------------------------------------------------------------------ schematics
def _dim(x1, y1, x2, y2, label, off=0, side="h", color=CLAY):
    """dimension line with end ticks and a lettered badge."""
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    if side == "h":
        t = f'M{x1} {y1 - 4} V{y1 + 4} M{x2} {y2 - 4} V{y2 + 4}'
    else:
        t = f'M{x1 - 4} {y1} H{x1 + 4} M{x2 - 4} {y2} H{x2 + 4}'
    return (f'<path d="M{x1} {y1} L{x2} {y2} {t}" stroke="{color}" stroke-width="1.1" fill="none"/>'
            f'<circle cx="{mx}" cy="{my}" r="8.5" fill="{PAPER}" stroke="{color}" stroke-width="1.1"/>'
            f'<text x="{mx}" y="{my + 3.4}" text-anchor="middle" font-family="Jost" font-size="9.5" font-weight="600" fill="{color}">{label}</text>')


def _lbl(x, y, txt, size=10, anchor="middle", color=INK, weight=500, italic=False):
    st = ' font-style="italic"' if italic else ""
    fam = "Cormorant Garamond" if italic else "Jost"
    return f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-family="{fam}" font-size="{size}" font-weight="{weight}" fill="{color}"{st}>{txt}</text>'


def schematic_cardigan(w=640):
    s = INK
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 330" width="{w}">']
    # BACK 40..240 x 40..280
    out.append(f'<rect x="40" y="40" width="200" height="240" fill="{OAT}" stroke="{s}" stroke-width="1.3"/>')
    out.append(f'<rect x="40" y="258" width="200" height="22" fill="none" stroke="{s}" stroke-width="0.8" stroke-dasharray="3 2"/>')
    out.append(f'<path d="M106 40 H174" stroke="{PAPER}" stroke-width="2.4"/><path d="M106 40 H174" stroke="{s}" stroke-width="1" stroke-dasharray="2 3"/>')
    out.append(_dim(40, 20, 106, 20, "F") + _dim(106, 20, 174, 20, "E"))
    out.append(_dim(40, 300, 240, 300, "B"))
    out.append(_dim(256, 40, 256, 280, "D", side="v"))
    out.append(f'<path d="M34 112 H46" stroke="{CLAY}" stroke-width="2"/>')
    out.append(_dim(22, 40, 22, 112, "G", side="v"))
    out.append(_lbl(140, 160, "Back", 15, italic=True, weight=500))
    out.append(_lbl(140, 274, "rib", 8, color=MUTED, weight=400))
    # FRONT 300..390
    out.append(f'<rect x="300" y="40" width="92" height="240" fill="{OAT}" stroke="{s}" stroke-width="1.3"/>')
    out.append(f'<rect x="300" y="258" width="92" height="22" fill="none" stroke="{s}" stroke-width="0.8" stroke-dasharray="3 2"/>')
    out.append(f'<path d="M366 40 H392" stroke="{PAPER}" stroke-width="2.4"/><path d="M366 40 H392" stroke="{s}" stroke-width="1" stroke-dasharray="2 3"/>')
    out.append(_dim(300, 300, 392, 300, "C"))
    out.append(_dim(300, 20, 366, 20, "F"))
    out.append(_lbl(346, 160, "Front", 15, italic=True))
    out.append(_lbl(346, 174, "make 2", 8, color=MUTED, weight=400))
    # SLEEVE trapezoid 440..620, top 440-620 at y 40, bottom cuff 488-572 at y 280
    out.append(f'<path d="M440 40 H620 L574 280 H486 Z" fill="{OAT}" stroke="{s}" stroke-width="1.3"/>')
    out.append(f'<path d="M490 258 H570" stroke="{s}" stroke-width="0.8" stroke-dasharray="3 2"/>')
    out.append(_dim(440, 20, 620, 20, "H"))
    out.append(_dim(486, 300, 574, 300, "I"))
    out.append(_dim(632, 40, 632, 280, "J", side="v"))
    out.append(_lbl(530, 160, "Sleeve", 15, italic=True))
    out.append(_lbl(530, 174, "make 2", 8, color=MUTED, weight=400))
    out.append(_lbl(140, 326, "Unseamed sections (E, and the inner part of each front) form the neckline.", 8.5, color=MUTED, weight=400))
    out.append("</svg>")
    return "".join(out)


def schematic_hat(w=520):
    s = INK
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 250" width="{w}">
<path d="M60 190 L152 150 L166 60 H354 L368 150 L460 190" fill="none" stroke="{s}" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M60 190 L152 150 L166 60 H354 L368 150 L460 190 L452 196 L366 160 H154 L68 196 Z" fill="{OAT}" stroke="{s}" stroke-width="1.2" stroke-linejoin="round"/>
<path d="M166 60 H354" stroke="{s}" stroke-width="2.6"/>
{_dim(166, 36, 354, 36, "A")}
{_dim(390, 60, 390, 150, "B", side="v")}
{_lbl(404, 104, "", 9)}
{_dim(368, 168, 460, 206, "C")}
{_lbl(260, 112, "Sides", 15, italic=True)}
{_lbl(260, 50, "crown ridge (sc blo)", 8, color=MUTED, weight=400)}
{_lbl(260, 236, "Brim flares gently downward. Hat circumference (D) is measured around the base of the sides.", 8.5, color=MUTED, weight=400)}
</svg>"""


def schematic_bag(w=440):
    s = INK
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 330" width="{w}">
<path d="M150 110 C150 20 290 20 290 110" fill="none" stroke="{s}" stroke-width="1.3"/>
<path d="M162 110 C162 36 278 36 278 110" fill="none" stroke="{s}" stroke-width="1.3"/>
<path d="M120 110 H320 V128 H120 Z" fill="{OAT}" stroke="{s}" stroke-width="1.3"/>
<path d="M120 128 C108 200 108 260 128 290 H312 C332 260 332 200 320 128" fill="{PAPER}" stroke="{s}" stroke-width="1.3"/>
<path d="M126 276 H314" stroke="{s}" stroke-width="0.9" stroke-dasharray="3 2"/>
<ellipse cx="220" cy="296" rx="92" ry="14" fill="{OAT}" stroke="{s}" stroke-width="1.2"/>
{_dim(128, 318, 312, 318, "A")}
{_dim(350, 110, 350, 290, "B", side="v")}
{_dim(380, 32, 380, 110, "C", side="v")}
{_dim(162, 140, 278, 140, "D")}
{_lbl(220, 210, "mesh", 15, italic=True)}
{_lbl(220, 124, "linen-stitch band", 8, color=MUTED, weight=400)}
{_lbl(220, 288, "sc base", 8, color=MUTED, weight=400)}
</svg>"""


def stripe_chart(seq, title, w=150, h=470):
    total = sum(n for _, n in seq)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h + 40}" width="{w}">']
    out.append(_lbl(w / 2, 14, title, 10, weight=600))
    y = 28
    x0, bw = 10, 46
    run = 0
    for c, n in seq:
        hh = h * n / total
        out.append(f'<rect x="{x0}" y="{y:.2f}" width="{bw}" height="{hh:.2f}" fill="{THROW_COLS[c][1]}" stroke="#fff" stroke-width="0.4"/>')
        y += hh
    out.append(f'<rect x="{x0}" y="28" width="{bw}" height="{h}" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    out.append(_lbl(x0 + bw + 8, 34, "top", 8, anchor="start", color=MUTED, weight=400))
    out.append(_lbl(x0 + bw + 8, 28 + h, "Row 1", 8, anchor="start", color=MUTED, weight=400))
    out.append("</svg>")
    return "".join(out)


def schematic_cushion(r, w=620):
    s = INK
    fl, fr = r["flap_rows"], r["front_rows"]
    tot = r["rows"]
    W = 540
    a = 40 + W * fl / tot
    b = a + W * fr / tot
    stripes = []
    y0 = a
    for c, n in r["front_seq"]:
        hh = W * n / tot
        if c == "CC":
            stripes.append(f'<rect x="{y0:.1f}" y="40" width="{hh:.1f}" height="110" fill="{CREAM}" stroke="{MUTED}" stroke-width="0.5"/>')
        y0 += hh
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 300" width="{w}">
<rect x="40" y="40" width="{W}" height="110" fill="{shade(DUSK, 1.55)}" stroke="{s}" stroke-width="1.3"/>
{''.join(stripes)}
<path d="M{a:.1f} 30 V160 M{b:.1f} 30 V160" stroke="{CLAY}" stroke-width="1.2" stroke-dasharray="4 3"/>
{_lbl((40 + a) / 2, 100, "Flap 1", 14, italic=True)}
{_lbl(a + (b - a) * 0.8, 100, "Front", 14, italic=True)}
{_lbl((b + 580) / 2, 100, "Flap 2", 14, italic=True)}
{_lbl(a, 24, "fold", 8, color=CLAY, weight=500)}{_lbl(b, 24, "fold", 8, color=CLAY, weight=500)}
{_dim(40, 176, a, 176, "B")}{_dim(a, 176, b, 176, "C")}{_dim(b, 176, 580, 176, "B")}
{_dim(596, 40, 596, 150, "A", side="v")}
{_lbl(40, 200, "Row 1", 8, anchor="start", color=MUTED, weight=400)}{_lbl(580, 200, "last row", 8, anchor="end", color=MUTED, weight=400)}
<g transform="translate(150 218)">
  <rect x="0" y="0" width="70" height="62" fill="{shade(DUSK, 1.55)}" stroke="{s}" stroke-width="1"/>
  {_lbl(35, 36, "1", 12, weight=600)}
  <path d="M84 31 h26 m-6 -5 l6 5 l-6 5" stroke="{s}" stroke-width="1" fill="none"/>
  <rect x="126" y="0" width="70" height="62" fill="{shade(DUSK, 1.55)}" stroke="{s}" stroke-width="1"/>
  <rect x="126" y="0" width="70" height="34" fill="{shade(DUSK, 1.35)}" stroke="{s}" stroke-width="1"/>
  {_lbl(161, 22, "2", 12, weight=600)}
  <path d="M210 31 h26 m-6 -5 l6 5 l-6 5" stroke="{s}" stroke-width="1" fill="none"/>
  <rect x="252" y="0" width="70" height="62" fill="{shade(DUSK, 1.55)}" stroke="{s}" stroke-width="1"/>
  <rect x="252" y="0" width="70" height="34" fill="{shade(DUSK, 1.35)}" stroke="{s}" stroke-width="1"/>
  <rect x="252" y="25" width="70" height="37" fill="{shade(DUSK, 1.2)}" stroke="{s}" stroke-width="1"/>
  {_lbl(287, 48, "3", 12, weight=600)}
</g>
</svg>"""


# ------------------------------------------------------------------ stitch charts
def _sym_ch(x, y):
    return f'<ellipse cx="{x}" cy="{y}" rx="5.2" ry="2.8" fill="none" stroke="{INK}" stroke-width="1.1"/>'


def _sym_sc(x, y):
    return f'<path d="M{x - 4.5} {y} H{x + 4.5} M{x} {y - 4.5} V{y + 4.5}" stroke="{INK}" stroke-width="1.4" stroke-linecap="round"/>'


def _sym_dc(x, y):
    return (f'<path d="M{x} {y + 9} V{y - 9} M{x - 4} {y - 9} H{x + 4} M{x - 3.5} {y + 2} L{x + 3.5} {y - 2}" '
            f'stroke="{INK}" stroke-width="1.3" stroke-linecap="round"/>')


def chart_linen(n=11, rows=4, w=430):
    """Rows: 1 off foundation chain (worked R->L), then B, A, B alternately."""
    step, rh = 26, 30
    W = 70 + n * step + 50
    H = 40 + (rows + 1) * rh
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{w}">']
    base_y = H - 24
    # foundation ch (n+1)
    for i in range(n + 1):
        out.append(_sym_ch(60 + i * step, base_y))
    # row 1: sc in 2nd ch from hook (rightmost is ch #1 = turning) ; RS worked R->L
    seq = ["sc"] + ["ch", "sc"] * ((n - 1) // 2)
    rows_seq = [seq]
    from calc import linen_row_A, linen_row_B
    cur = seq
    for r in range(2, rows + 1):
        cur = list(reversed(cur))
        cur = linen_row_A(cur) if r % 2 else linen_row_B(cur)
        rows_seq.append(cur)
    for r, row in enumerate(rows_seq, start=1):
        y = base_y - r * rh
        # odd rows R->L: position 0 at right. even rows L->R.
        for i, s in enumerate(row):
            col = (n - 1 - i) if r % 2 == 1 else i
            x = 60 + col * step
            out.append(_sym_sc(x, y) if s == "sc" else _sym_ch(x, y))
        # turning ch-1 at start of row 2+: at the edge where the row begins
        if r >= 2:
            tx = 60 + (n - 1) * step + step if r % 2 == 1 else 60 - step
            out.append(_sym_ch(tx, y))
            out.append(_lbl(tx + (16 if r % 2 == 1 else -16), y + 3.5, f"{r}", 10, weight=600, color=CLAY,
                            anchor="start" if r % 2 == 1 else "end"))
        else:
            out.append(_lbl(60 + n * step + 4, y + 3.5, "1", 10, weight=600, color=CLAY, anchor="start"))
    out.append(_lbl(60 + n * step + 4, base_y + 3.5, "ch", 8, anchor="start", color=MUTED, weight=400))
    out.append("</svg>")
    return "".join(out)


def chart_griddle(n=10, rows=4, w=400):
    step, rh = 26, 30
    W = 60 + n * step + 50
    H = 40 + (rows + 1) * rh
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{w}">']
    base_y = H - 24
    for i in range(n + 1):
        out.append(_sym_ch(50 + i * step, base_y))
    row = ["sc", "dc"] * (n // 2)
    for r in range(1, rows + 1):
        if r > 1:
            row = ["sc" if p == "dc" else "dc" for p in reversed(row)]
        y = base_y - r * rh
        for i, s in enumerate(row):
            col = (n - 1 - i) if r % 2 == 1 else i
            x = 50 + col * step
            out.append(_sym_sc(x, y) if s == "sc" else _sym_dc(x, y))
        side_x = 50 + n * step + 2 if r % 2 == 1 else 50 - step
        if r > 1:
            out.append(_sym_ch(side_x + (0 if r % 2 == 0 else 0), y))
        out.append(_lbl(side_x + (14 if r % 2 == 1 else -14), y + 3.5, f"{r}", 10, weight=600, color=CLAY,
                        anchor="start" if r % 2 == 1 else "end"))
    out.append("</svg>")
    return "".join(out)


def chart_key(items):
    out = ['<div class="key">']
    for sym, name in items:
        svg = {"ch": _sym_ch(14, 12), "sc": _sym_sc(14, 12), "dc": _sym_dc(14, 12)}[sym]
        out.append(f'<span><svg viewBox="0 0 28 24" width="28" height="24">{svg}</svg>{name}</span>')
    out.append("</div>")
    return "".join(out)


ILLUSTRATIONS = {
    "cardigan": cardigan, "hat": bucket_hat, "bag": market_bag,
    "cushion": cushion,
}


# ------------------------------------------------------------------ technique diagrams
YARN = "#EADFCB"


def _yarn(d, w=7):
    """a strand of yarn: ink outline under a cream core."""
    return (f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{w + 2.2}" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<path d="{d}" fill="none" stroke="{YARN}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>')


def _arrow(d, color=CLAY):
    return (f'<path d="{d}" fill="none" stroke="{color}" stroke-width="2.2" stroke-linecap="round" marker-end="url(#ah)"/>')


_ARROW_DEF = (f'<defs><marker id="ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">'
              f'<path d="M0 0 L10 5 L0 10 z" fill="{CLAY}"/></marker></defs>')


def diagram_chsp(w=300):
    """Where the ch-1 space is: sc posts with a chain between them."""
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 170" width="{w}">', _ARROW_DEF]
    parts.append(f'<rect x="20" y="118" width="280" height="22" rx="4" fill="{OAT}"/>')
    parts.append(_lbl(160, 158, "row below", 8.5, color=MUTED, weight=400))
    for x in (70, 250):  # sc posts
        parts.append(_yarn(f"M{x - 9} 118 L{x - 5} 82 M{x + 9} 118 L{x + 5} 82"))
        parts.append(_yarn(f"M{x - 14} 76 C{x - 14} 66 {x + 14} 66 {x + 14} 76 C{x + 14} 84 {x - 14} 84 {x - 14} 76"))
    # chain between the sc tops
    parts.append(_yarn("M86 76 C110 64 210 64 234 76"))
    parts.append(_yarn("M120 70 C140 58 180 58 200 70 C180 82 140 82 120 70", 6))
    # the space
    parts.append(f'<ellipse cx="160" cy="100" rx="38" ry="13" fill="{CLAY}" opacity="0.18"/>')
    parts.append(_arrow("M214 20 C200 40 176 70 166 94"))
    parts.append(_lbl(70, 48, "sc", 10, weight=600))
    parts.append(_lbl(250, 48, "sc", 10, weight=600))
    parts.append(_lbl(160, 50, "ch-1", 10, weight=600))
    parts.append(_lbl(194, 14, "your hook goes under", 8.5, anchor="start", color=CLAY, weight=500))
    parts.append(_lbl(194, 25, "the chain, into the space", 8.5, anchor="start", color=CLAY, weight=500))
    parts.append("</svg>")
    return "".join(parts)


def diagram_blo(w=300):
    """Top of a row seen from above: front loops and back loops."""
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 170" width="{w}">', _ARROW_DEF]
    for i in range(4):
        x = 20 + i * 52
        parts.append(_yarn(f"M{x} 98 L{x + 46} 86", 6))   # front loop (nearer you)
        parts.append(_yarn(f"M{x} 74 L{x + 46} 86", 6))   # back loop (further away)
    parts.append(f'<circle cx="95" cy="80" r="9" fill="{CLAY}" opacity="0.2"/>')
    parts.append(_arrow("M104 24 C100 44 97 58 95 74"))
    parts.append(_lbl(112, 18, "back loop only:", 8.5, anchor="start", color=CLAY, weight=600))
    parts.append(_lbl(112, 29, "hook under this strand only", 8.5, anchor="start", color=CLAY, weight=500))
    parts.append(_lbl(236, 76, "back loop", 9, anchor="start", weight=600))
    parts.append(_lbl(236, 87, "(further from you)", 8, anchor="start", color=MUTED, weight=400))
    parts.append(_lbl(236, 106, "front loop", 9, anchor="start", weight=600))
    parts.append(_lbl(236, 117, "(nearer to you)", 8, anchor="start", color=MUTED, weight=400))
    parts.append(f'<path d="M30 140 H290" stroke="{MUTED}" stroke-width="1" stroke-dasharray="3 3"/>')
    parts.append(_lbl(160, 158, "you are here (the edge nearest you)", 8.5, color=MUTED, weight=400))
    parts.append("</svg>")
    return "".join(parts)


def diagram_row_ends(w=300):
    """Rib worked sideways; sts picked up along its long edge."""
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 170" width="{w}">', _ARROW_DEF]
    parts.append(f'<rect x="30" y="80" width="260" height="56" rx="3" fill="url(#rib-rd)" stroke="{INK}" stroke-width="1.2"/>')
    parts.insert(1, f"<defs>{defs_textures('rd', '#E6D7BF')}</defs>")
    for i in range(10):
        x = 43 + i * 26
        parts.append(f'<circle cx="{x}" cy="80" r="4.2" fill="{YARN}" stroke="{INK}" stroke-width="1.2"/>')
        parts.append(_sym_sc(x, 62))
    parts.append(_arrow("M200 18 C186 34 178 54 175 74"))
    parts.append(_lbl(206, 20, "1 sc into the end", 8.5, anchor="start", color=CLAY, weight=500))
    parts.append(_lbl(206, 31, "of each rib row", 8.5, anchor="start", color=CLAY, weight=500))
    parts.append(_lbl(160, 156, "the rib, turned on its side: each ridge is one row", 8.5, color=MUTED, weight=400))
    parts.append("</svg>")
    return "".join(parts)
