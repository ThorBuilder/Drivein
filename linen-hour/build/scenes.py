"""Painted-style still-life scenes for the covers, shop images and thumbnails.

Each scene is an SVG on a 1120 x 1180 canvas, rendered to a JPEG at 2x by
render_all(). Light always comes from the upper left, like a morning window.
The pieces are drawn from the patterns' own shapes and stitches.
"""
import hashlib, math, os, subprocess
from art import shade, THROW_COLS, CLAY, HONEY, SAGE, DUSK, INK

W, H = 1120, 1180
HERE = os.path.dirname(os.path.abspath(__file__))
OUTDIR = os.path.join(HERE, "scenes")


# ------------------------------------------------------------------ shared pieces
def common_defs():
    return """
  <filter id="blur4" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1720" height="1780"><feGaussianBlur stdDeviation="4"/></filter>
  <filter id="blur10" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1720" height="1780"><feGaussianBlur stdDeviation="10"/></filter>
  <filter id="blur18" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1720" height="1780"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="blur30" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1720" height="1780"><feGaussianBlur stdDeviation="30"/></filter>
  <filter id="grain" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="11" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <filter id="mottle" x="0" y="0" width="100%" height="100%" filterUnits="userSpaceOnUse">
    <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.006" numOctaves="4" seed="4"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <filter id="fibre" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.5 0.12" numOctaves="2" seed="2"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>"""


def finish():
    """paper grain and paint mottling over the whole picture."""
    return f"""
<rect width="{W}" height="{H}" filter="url(#mottle)" opacity="0.16" style="mix-blend-mode:soft-light"/>
<rect width="{W}" height="{H}" filter="url(#grain)" opacity="0.22" style="mix-blend-mode:soft-light"/>"""


def wall(col, floor_y, floor_col, kind="boards"):
    """wall with soft top-left light, a skirting board and a floor."""
    lite, dark = shade(col, 1.18), shade(col, 0.9)
    floor = f"""
<rect y="{floor_y}" width="{W}" height="{H - floor_y}" fill="url(#floorg)"/>"""
    if kind == "boards":
        ys, y, step = [], floor_y + 30, 26
        while y < H:
            ys.append(y)
            step *= 1.35
            y += step
        floor += "".join(f'<path d="M0 {y:.0f} H{W}" stroke="{shade(floor_col, 0.82)}" stroke-width="2" opacity="0.55"/>' for y in ys)
    return f"""
<defs>
  <linearGradient id="wallg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="{lite}"/><stop offset="0.55" stop-color="{col}"/><stop offset="1" stop-color="{dark}"/></linearGradient>
  <linearGradient id="floorg" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="{shade(floor_col, 0.86)}"/><stop offset="0.25" stop-color="{floor_col}"/><stop offset="1" stop-color="{shade(floor_col, 1.06)}"/></linearGradient>
</defs>
<rect width="{W}" height="{floor_y}" fill="url(#wallg)"/>
{floor}
<rect y="{floor_y - 22}" width="{W}" height="22" fill="{shade(col, 1.12)}"/>
<rect y="{floor_y - 22}" width="{W}" height="3" fill="#fff" opacity="0.35"/>
<rect y="{floor_y}" width="{W}" height="10" fill="#000" opacity="0.08" filter="url(#blur4)"/>"""


def window_light(x0=120, y0=-40, opacity=0.34):
    """two slanted panes of morning sun on the wall."""
    panes = []
    for dx in (0, 205):
        x = x0 + dx
        panes.append(f"M{x} {y0} L{x + 170} {y0} L{x + 470} {y0 + 620} L{x + 300} {y0 + 620} Z")
    d = " ".join(panes)
    return f'<path d="{d}" fill="#FFF8EA" opacity="{opacity}" filter="url(#blur18)" style="mix-blend-mode:screen"/>'


def ground_shadow(cx, cy, rx, ry, opacity=0.28):
    return f'<ellipse cx="{cx}" cy="{cy}" rx="{rx}" ry="{ry}" fill="#2b2018" opacity="{opacity}" filter="url(#blur18)"/>'


def tex_linen(pid, scale=1.0, op=1.0):
    """linen stitch: little woven bars in a brick pattern (sc over ch-sp, ch over sc)."""
    w, h = 12 * scale, 8 * scale
    return f"""
  <pattern id="{pid}" width="{w}" height="{h}" patternUnits="userSpaceOnUse">
    <path d="M{1 * scale} {2.4 * scale} h{4.4 * scale} M{7 * scale} {6.4 * scale} h{4.4 * scale}" stroke="#000" stroke-opacity="{0.16 * op}" stroke-width="{1.7 * scale}" stroke-linecap="round"/>
    <path d="M{1 * scale} {1.2 * scale} h{4.4 * scale} M{7 * scale} {5.2 * scale} h{4.4 * scale}" stroke="#fff" stroke-opacity="{0.30 * op}" stroke-width="{0.9 * scale}" stroke-linecap="round"/>
  </pattern>"""


def tex_rib(pid, scale=1.0, op=1.0, angle=0):
    """sc in back loop: raised ridges."""
    w = 7 * scale
    return f"""
  <pattern id="{pid}" width="{w}" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate({angle})">
    <path d="M{1.5 * scale} 0 V40" stroke="#000" stroke-opacity="{0.20 * op}" stroke-width="{2.2 * scale}"/>
    <path d="M{4.2 * scale} 0 V40" stroke="#fff" stroke-opacity="{0.32 * op}" stroke-width="{1.2 * scale}"/>
  </pattern>"""


def tex_sc(pid, scale=1.0, op=1.0):
    """single crochet fabric: rows of little V's."""
    w, h = 9 * scale, 7.5 * scale
    return f"""
  <pattern id="{pid}" width="{w}" height="{h}" patternUnits="userSpaceOnUse">
    <path d="M{1 * scale} {2 * scale} l{3.5 * scale} {3.2 * scale} l{3.5 * scale} {-3.2 * scale}" fill="none" stroke="#000" stroke-opacity="{0.17 * op}" stroke-width="{1.4 * scale}" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M{1.2 * scale} {0.9 * scale} l{3.3 * scale} {3.0 * scale} l{3.3 * scale} {-3.0 * scale}" fill="none" stroke="#fff" stroke-opacity="{0.25 * op}" stroke-width="{0.8 * scale}" stroke-linecap="round" stroke-linejoin="round"/>
  </pattern>"""


def tex_griddle(pid, scale=1.0, op=1.0):
    """griddle stitch: sc bumps next to dc posts, swapping every row."""
    w, h = 12 * scale, 11 * scale
    s = scale
    return f"""
  <pattern id="{pid}" width="{w}" height="{h}" patternUnits="userSpaceOnUse">
    <circle cx="{3 * s}" cy="{2.9 * s}" r="{2.1 * s}" fill="#000" fill-opacity="{0.15 * op}"/>
    <circle cx="{2.6 * s}" cy="{2.3 * s}" r="{1.1 * s}" fill="#fff" fill-opacity="{0.28 * op}"/>
    <path d="M{9 * s} {0.8 * s} V{5 * s}" stroke="#000" stroke-opacity="{0.15 * op}" stroke-width="{2 * s}" stroke-linecap="round"/>
    <circle cx="{9 * s}" cy="{8.4 * s}" r="{2.1 * s}" fill="#000" fill-opacity="{0.15 * op}"/>
    <circle cx="{8.6 * s}" cy="{7.8 * s}" r="{1.1 * s}" fill="#fff" fill-opacity="{0.28 * op}"/>
    <path d="M{3 * s} {6.3 * s} V{10.5 * s}" stroke="#000" stroke-opacity="{0.15 * op}" stroke-width="{2 * s}" stroke-linecap="round"/>
  </pattern>"""


def grad_lr(gid, a, b, c=None, x1=0, x2=1, y1=0, y2=0):
    stops = f'<stop offset="0" stop-color="{a[0]}" stop-opacity="{a[1]}"/>'
    if c:
        stops += f'<stop offset="0.5" stop-color="{c[0]}" stop-opacity="{c[1]}"/>'
    stops += f'<stop offset="1" stop-color="{b[0]}" stop-opacity="{b[1]}"/>'
    return f'<linearGradient id="{gid}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{stops}</linearGradient>'


def svg(body, defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
            f"<defs>{common_defs()}{defs}</defs>{body}{finish()}</svg>")


def mirror(pts):
    return [(W - x, y) for x, y in pts]


def poly(pts):
    return "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts) + " Z"


# ------------------------------------------------------------------ props
def book_stack(x, y, books):
    """books: list of (width, height, colour); stacked upward from baseline y, centred on x."""
    out, yy = [], y
    for i, (bw, bh, col) in enumerate(books):
        off = (-1) ** i * 8
        x0 = x - bw / 2 + off
        yy -= bh
        out.append(f'<rect x="{x0}" y="{yy}" width="{bw}" height="{bh}" rx="3" fill="{col}"/>'
                   f'<rect x="{x0 + bw - 14}" y="{yy + 3}" width="10" height="{bh - 6}" rx="2" fill="#F7F1E6"/>'
                   f'<path d="M{x0 + bw - 14} {yy + bh / 2} h10" stroke="#d9cdb9" stroke-width="1"/>'
                   f'<rect x="{x0}" y="{yy}" width="{bw}" height="3" fill="#fff" opacity="0.25"/>'
                   f'<rect x="{x0}" y="{yy + bh - 3}" width="{bw}" height="3" fill="#000" opacity="0.12"/>')
    return "".join(out), yy


def mug(cx, base_y, col, w=74, h=78):
    x0 = cx - w / 2
    return f"""
<path d="M{x0 + w - 4} {base_y - h + 18} c 30 0 30 40 0 40" fill="none" stroke="{shade(col, 0.88)}" stroke-width="9"/>
<path d="M{x0} {base_y - h} h{w} v{h - 10} q0 10 -10 10 h{-(w - 20)} q-10 0 -10 -10 Z" fill="{col}"/>
<path d="M{x0} {base_y - h} h{w} v{h - 10} q0 10 -10 10 h{-(w - 20)} q-10 0 -10 -10 Z" fill="url(#cyl)"/>
<ellipse cx="{cx}" cy="{base_y - h}" rx="{w / 2}" ry="7" fill="{shade(col, 0.8)}"/>
<ellipse cx="{cx}" cy="{base_y - h + 1.5}" rx="{w / 2 - 5}" ry="5" fill="#6b4a34"/>"""


def yarn_ball(cx, cy, r, col, seed=0):
    """a wound ball: base sphere plus wrapped strands."""
    strands = []
    for k in range(9):
        a = (k * 23 + seed * 37) % 180
        rr = r * (0.55 + 0.45 * ((k * 7 + seed) % 5) / 4)
        strands.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r * 0.98:.1f}" ry="{rr * 0.42:.1f}" transform="rotate({a} {cx} {cy})" fill="none" stroke="{shade(col, 0.8)}" stroke-width="2" opacity="0.55"/>')
        strands.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{r * 0.98:.1f}" ry="{rr * 0.42 - 2:.1f}" transform="rotate({a} {cx} {cy})" fill="none" stroke="{shade(col, 1.15)}" stroke-width="1.2" opacity="0.6"/>')
    return f"""
<g><circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>
<clipPath id="yb{seed}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath>
<g clip-path="url(#yb{seed})">{''.join(strands)}</g>
<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#sphere)"/></g>"""


def hook(x1, y1, x2, y2, col=CLAY):
    ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
    L = math.hypot(x2 - x1, y2 - y1)
    return f"""
<g transform="translate({x1} {y1}) rotate({ang})">
  <rect x="0" y="-4" width="{L * 0.42}" height="8" rx="4" fill="{col}"/>
  <rect x="{L * 0.42 - 2}" y="-2.6" width="{L * 0.58 - 8}" height="5.2" rx="2.6" fill="#C9C3BA"/>
  <path d="M{L - 12} -2.6 q 10 -1 10 3 q0 4 -6 3" fill="none" stroke="#C9C3BA" stroke-width="4" stroke-linecap="round"/>
  <rect x="0" y="-4" width="{L * 0.42}" height="3" rx="1.5" fill="#fff" opacity="0.25"/>
</g>"""


def basket(x, y, w, h, col="#C6A57A"):
    """a woven basket with its top rim at y."""
    d = f"M{x} {y} L{x + w} {y} L{x + w - 18} {y + h - 10} Q{x + w - 20} {y + h} {x + w - 34} {y + h} L{x + 34} {y + h} Q{x + 20} {y + h} {x + 18} {y + h - 10} Z"
    weave = "".join(
        f'<path d="M{x} {y + 8 + k * 13} H{x + w}" stroke="{shade(col, 0.78)}" stroke-width="2.2" opacity="0.7"/>'
        for k in range(int(h / 13)))
    weave += "".join(
        f'<path d="M{x + 10 + k * 16} {y} V{y + h}" stroke="{shade(col, 1.12)}" stroke-width="5" opacity="0.45" stroke-dasharray="7 6" stroke-dashoffset="{(k % 2) * 6}"/>'
        for k in range(int(w / 16)))
    return d, f"""
<clipPath id="bk"><path d="{d}"/></clipPath>
<path d="{d}" fill="{col}"/>
<g clip-path="url(#bk)">{weave}<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="url(#cylh)"/></g>
<rect x="{x - 6}" y="{y - 9}" width="{w + 12}" height="16" rx="8" fill="{shade(col, 0.9)}"/>
<rect x="{x - 6}" y="{y - 9}" width="{w + 12}" height="5" rx="3" fill="#fff" opacity="0.25"/>"""


def common_shading_defs():
    return (grad_lr("cyl", ("#fff", 0.22), ("#000", 0.22), ("#fff", 0.0))
            + grad_lr("cylh", ("#fff", 0.18), ("#000", 0.25), ("#000", 0.0))
            + '<radialGradient id="sphere" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity="0.35"/>'
              '<stop offset="0.55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.35"/></radialGradient>')


# ------------------------------------------------------------------ 01 cardigan
def scene_cardigan():
    wall_col, floor_col = "#D6C1A9", "#B8966F"
    knit = "#F2E9DB"
    inside = shade(knit, 0.8)
    edge = shade(knit, 0.74)
    floor_y = 975

    # cardigan geometry (front view on a hanger); right side mirrors the left
    Ln, Ls = (505, 286), (398, 314)
    hem_y, rib_top = 774, 736
    band_in = [(505, 286), (550, 522), (550, hem_y)]
    band_w = 24
    left_front = [Ln, Ls, (393, hem_y), (550, hem_y), (550, 522)]
    right_front = mirror(left_front)
    sleeve_l = [(398, 312), (372, 380), (352, 470), (336, 600), (326, 724), (408, 734), (414, 610), (410, 500), (404, 440)]
    cuff_l = [(326, 724), (408, 734), (406, 776), (322, 768)]
    sleeve_r, cuff_r = mirror(sleeve_l), mirror(cuff_l)
    vee = [(505, 286), (615, 286), (570, 522), (570, hem_y), (550, hem_y), (550, 522)]
    silhouette = [poly(left_front), poly(right_front), poly(sleeve_l), poly(sleeve_r), poly(cuff_l), poly(cuff_r), poly(vee)]

    def band_lines(pts, side):
        out = []
        for k in range(1, 6):
            o = band_w * k / 6 * side
            p = [(x + o, y) for x, y in pts]
            out.append(f'<path d="M{p[0][0]:.1f} {p[0][1]} L{p[1][0]:.1f} {p[1][1]} L{p[2][0]:.1f} {p[2][1]}" fill="none" stroke="#000" stroke-opacity="0.13" stroke-width="2"/>')
            out.append(f'<path d="M{p[0][0] + 1.6 * side:.1f} {p[0][1]} L{p[1][0] + 1.6 * side:.1f} {p[1][1]} L{p[2][0] + 1.6 * side:.1f} {p[2][1]}" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="1.1"/>')
        return "".join(out)

    band_l = [band_in[0], band_in[1], band_in[2], (band_in[2][0] - band_w, hem_y), (band_in[1][0] - band_w, band_in[1][1]), (band_in[0][0] - band_w, band_in[0][1] + 4)]
    band_r = mirror(band_l)
    collar = f"M{Ln[0] - band_w} {Ln[1] + 4} Q560 {Ln[1] - 34} {W - Ln[0] + band_w} {Ln[1] + 4} L{W - Ln[0]} {Ln[1]} Q560 {Ln[1] - 12} {Ln[0]} {Ln[1]} Z"

    defs = (common_shading_defs() + tex_linen("lin", 0.85, 0.85) + tex_linen("lin_in", 0.85, 0.55) + tex_rib("rib", 0.9, 0.8) + tex_rib("ribs_l", 0.9, 0.8, -4) + tex_rib("ribs_r", 0.9, 0.8, 4)
            + grad_lr("bodyshade", ("#fff", 0.10), ("#000", 0.14), ("#000", 0.0))
            + grad_lr("sleevel", ("#000", 0.16), ("#000", 0.02), ("#fff", 0.10))
            + grad_lr("sleever", ("#000", 0.02), ("#000", 0.22), ("#000", 0.06))
            + grad_lr("topfade", ("#000", 0.16), ("#000", 0.0), x2=0, y2=1)
            + grad_lr("fold", ("#000", 0.0), ("#000", 0.0), ("#000", 0.16))
            + grad_lr("foldl", ("#fff", 0.0), ("#fff", 0.0), ("#fff", 0.22))
            + grad_lr("wood", ("#D2A777", 1), ("#9C6E45", 1), ("#B98A5E", 1), x2=0, y2=1)
            + f'<clipPath id="frontclip">{"".join(f"<path d=\"{p}\"/>" for p in (poly(left_front), poly(right_front)))}</clipPath>'
            + f'<clipPath id="veeclip"><path d="{poly(vee)}"/></clipPath>')

    hanger = f"""
<path d="M560 218 q0 -22 16 -22 q14 0 14 14" fill="none" stroke="#A9A39B" stroke-width="5" stroke-linecap="round"/>
<path d="M560 218 V262" stroke="#A9A39B" stroke-width="5"/>"""
    hanger_bar = '<path d="M392 322 Q560 252 728 322" fill="none" stroke="url(#wood)" stroke-width="16" stroke-linecap="round"/>'

    rail = f"""
<rect x="150" y="178" width="820" height="30" rx="4" fill="url(#wood)"/>
<rect x="150" y="178" width="820" height="5" rx="2" fill="#fff" opacity="0.25"/>
<rect x="150" y="206" width="820" height="14" fill="#2b2018" opacity="0.25" filter="url(#blur10)"/>
""" + "".join(f"""
<ellipse cx="{px}" cy="206" rx="12" ry="9" fill="#7d5636" opacity="0.5" filter="url(#blur4)"/>
<rect x="{px - 9}" y="186" width="18" height="22" rx="4" fill="#A87A50"/>
<ellipse cx="{px}" cy="196" rx="13" ry="13" fill="#C09267"/><ellipse cx="{px - 3}" cy="192" rx="5" ry="5" fill="#fff" opacity="0.25"/>""" for px in (330, 560, 790))

    # dried eucalyptus bunch hanging from the left peg
    stems = []
    for k, (dx, ln) in enumerate([(-26, 250), (-10, 290), (6, 270), (22, 240), (-40, 200), (34, 210)]):
        x2, y2 = 330 + dx * 2.2, 215 + ln
        stems.append(f'<path d="M330 214 Q{330 + dx} {215 + ln * 0.5} {x2} {y2}" fill="none" stroke="#8a7f66" stroke-width="2.4"/>')
        for j in range(1, 8):
            t = j / 8
            lx = 330 + (dx * 2.2) * t * t + dx * (1 - t) * t * 2 * 0.5
            ly = 214 + ln * t
            side = 1 if j % 2 else -1
            stems.append(f'<ellipse cx="{lx + side * 11:.1f}" cy="{ly:.1f}" rx="11" ry="8.5" fill="{["#A7B19A", "#9AA88E", "#B3BCA6"][(j + k) % 3]}" transform="rotate({side * 25} {lx + side * 11:.1f} {ly:.1f})"/>')
    euc = f"""<g opacity="0.97">{''.join(stems)}
<path d="M318 214 h24 v14 h-24 Z" fill="#C9B28E"/><path d="M318 220 h24" stroke="#a48d68" stroke-width="2"/></g>
<g opacity="0.16" transform="translate(18 16)" filter="url(#blur10)">{''.join(stems)}</g>"""

    cardi_shadow = f'<g transform="translate(26 22)" opacity="0.22" filter="url(#blur18)">{"".join(f"<path d=\"{p}\" fill=\"#2b2018\"/>" for p in silhouette)}</g>'

    soft = lambda d, col, op, w, blur="blur10": f'<path d="{d}" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="{w}" stroke-linecap="round" filter="url(#{blur})"/>'
    sleeve_cast = lambda pts: f'<path d="{poly(pts)}" fill="#2b2018" opacity="0.20" transform="translate({10 if pts[0][0] < 560 else -10} 6)" filter="url(#blur10)"/>'
    cardigan = f"""
<g clip-path="url(#veeclip)">
  <path d="{poly(vee)}" fill="{inside}"/><path d="{poly(vee)}" fill="url(#lin_in)"/>
  <rect x="490" y="280" width="140" height="80" fill="url(#topfade)"/>
  {hanger_bar}
  {soft("M560 300 V780", "#000", 0.22, 40, "blur18")}
</g>
<path d="{collar}" fill="{shade(knit, 0.95)}"/><path d="{collar}" fill="url(#rib)" opacity="0.6"/>
<path d="{collar}" fill="none" stroke="{edge}" stroke-width="1.2"/>
<g clip-path="url(#frontclip)">
  <rect x="380" y="270" width="360" height="520" fill="{knit}"/>
  <rect x="380" y="270" width="360" height="520" fill="url(#lin)"/>
  <rect x="380" y="{rib_top}" width="360" height="{hem_y - rib_top + 4}" fill="{shade(knit, 0.97)}"/>
  <rect x="380" y="{rib_top}" width="360" height="{hem_y - rib_top + 4}" fill="url(#rib)" opacity="0.75"/>
  <path d="M380 {rib_top} H740" stroke="{edge}" stroke-width="1.3"/>
  <path d="{poly(band_l)}" fill="{shade(knit, 0.98)}"/>{band_lines(band_in, -1)}
  <path d="{poly(band_r)}" fill="{shade(knit, 0.98)}"/>{band_lines(mirror(band_in), 1)}
  <rect x="380" y="270" width="360" height="520" fill="url(#bodyshade)"/>
  {soft("M462 470 Q452 620 466 790", "#000", 0.10, 30)}
  {soft("M490 520 Q486 640 494 790", "#fff", 0.30, 16)}
  {soft("M668 430 Q676 600 664 790", "#000", 0.12, 34)}
  {soft("M636 520 Q630 640 640 790", "#fff", 0.18, 14)}
  {soft("M425 335 Q470 380 500 450", "#fff", 0.35, 12, "blur4")}
  {soft("M695 335 Q650 380 620 450", "#000", 0.10, 12, "blur4")}
  {sleeve_cast(sleeve_l)}{sleeve_cast(sleeve_r)}
  <rect x="380" y="270" width="360" height="60" fill="url(#topfade)" opacity="0.6"/>
</g>
<path d="M{band_l[-1][0]} {band_l[-1][1]} L{band_l[-2][0]} {band_l[-2][1]} L{band_l[-3][0]} {band_l[-3][1]}" fill="none" stroke="{edge}" stroke-width="1.1" opacity="0.7"/>
<path d="M{W - band_l[-1][0]} {band_l[-1][1]} L{W - band_l[-2][0]} {band_l[-2][1]} L{W - band_l[-3][0]} {band_l[-3][1]}" fill="none" stroke="{edge}" stroke-width="1.1" opacity="0.7"/>
{''.join(f'<path d="{p}" fill="none" stroke="{edge}" stroke-width="1.4" stroke-linejoin="round"/>' for p in (poly(left_front), poly(right_front)))}
<path d="{poly(sleeve_l)}" fill="{knit}"/><path d="{poly(sleeve_l)}" fill="url(#lin)"/><path d="{poly(sleeve_l)}" fill="url(#sleevel)"/>
<path d="{poly(sleeve_r)}" fill="{knit}"/><path d="{poly(sleeve_r)}" fill="url(#lin)"/><path d="{poly(sleeve_r)}" fill="url(#sleever)"/>
<path d="{poly(cuff_l)}" fill="{shade(knit, 0.97)}"/><path d="{poly(cuff_l)}" fill="url(#ribs_l)" opacity="0.75"/><path d="{poly(cuff_l)}" fill="url(#sleevel)"/>
<path d="{poly(cuff_r)}" fill="{shade(knit, 0.97)}"/><path d="{poly(cuff_r)}" fill="url(#ribs_r)" opacity="0.75"/><path d="{poly(cuff_r)}" fill="url(#sleever)"/>
<path d="M326 724 L408 734" stroke="{edge}" stroke-width="1.5"/><path d="M{W - 326} 724 L{W - 408} 734" stroke="{edge}" stroke-width="1.5"/>
{soft("M372 470 Q366 600 368 720", "#000", 0.10, 14, "blur4")}
{soft("M{W - 372} 470 Q{W - 366} 600 {W - 368} 720", "#000", 0.12, 14, "blur4")}
<path d="{poly(sleeve_l)}" fill="none" stroke="{edge}" stroke-width="1.3" stroke-linejoin="round"/>
<path d="{poly(sleeve_r)}" fill="none" stroke="{edge}" stroke-width="1.3" stroke-linejoin="round"/>
<path d="{poly(cuff_l)}" fill="none" stroke="{edge}" stroke-width="1.3" stroke-linejoin="round"/>
<path d="{poly(cuff_r)}" fill="none" stroke="{edge}" stroke-width="1.3" stroke-linejoin="round"/>
"""
    books, top = book_stack(250, floor_y + 18, [(190, 30, "#8E9C86"), (170, 26, "#C9A77C"), (182, 24, "#B5694A")])
    bpath, bsvg = basket(770, 900, 230, 112, "#C7A678")
    balls = (yarn_ball(830, 880, 44, "#EEE4D4", 1) + yarn_ball(918, 872, 48, HONEY, 2) + yarn_ball(870, 846, 40, "#C77F5F", 3))
    body = f"""
{wall(wall_col, floor_y, floor_col)}
{window_light(80, -60, 0.30)}
{rail}
{euc}
{cardi_shadow}
{hanger}
{cardigan}
{ground_shadow(260, floor_y + 18, 120, 14, 0.35)}
{books}
{mug(262, top, "#E9E1D3")}
{ground_shadow(885, 1014, 140, 16, 0.38)}
{balls}
{bsvg}
{hook(955, 812, 1035, 735)}
"""
    return svg(body, defs)


# ------------------------------------------------------------------ helpers for round things
def row_stitches(cx, cy, rx, ry, per_px=10.0, size=5.0, a0=0.0, a1=math.pi, op=1.0, droop=0.0):
    """little V stitches along the front half of an elliptical round."""
    n = max(6, int(math.pi * rx / per_px))
    dark, lite = [], []
    for k in range(n):
        a = a0 + (a1 - a0) * (k + 0.5) / n
        x, y = cx + rx * math.cos(a), cy + ry * math.sin(a) + droop * math.cos(a) ** 2
        ang = math.degrees(math.atan2(ry * math.cos(a) - 2 * droop * math.cos(a) * math.sin(a), -rx * math.sin(a)))
        if ang > 90:
            ang -= 180
        if ang < -90:
            ang += 180
        sx = max(0.3, abs(math.sin(a)))
        t = f'transform="translate({x:.1f} {y:.1f}) rotate({ang:.1f}) scale({sx:.2f} 1)"'
        dark.append(f'<path d="M{-size} {-size * 0.45} L0 {size * 0.5} L{size} {-size * 0.45}" {t}/>')
        lite.append(f'<path d="M{-size * 0.9} {-size * 0.95} L0 {-size * 0.05} L{size * 0.9} {-size * 0.95}" {t}/>')
    return (f'<g fill="none" stroke="#000" stroke-opacity="{0.20 * op}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{"".join(dark)}</g>'
            f'<g fill="none" stroke="#fff" stroke-opacity="{0.22 * op}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round">{"".join(lite)}</g>')


def lemon(cx, cy, rx=46, ry=34, rot=0, col="#E6C24A"):
    return f"""
<g transform="rotate({rot} {cx} {cy})">
<path d="M{cx - rx - 8} {cy} Q{cx - rx} {cy - ry * 1.05} {cx} {cy - ry} Q{cx + rx} {cy - ry * 1.05} {cx + rx + 8} {cy} Q{cx + rx} {cy + ry * 1.05} {cx} {cy + ry} Q{cx - rx} {cy + ry * 1.05} {cx - rx - 8} {cy} Z" fill="{col}"/>
<path d="M{cx - rx - 8} {cy} Q{cx - rx} {cy - ry * 1.05} {cx} {cy - ry} Q{cx + rx} {cy - ry * 1.05} {cx + rx + 8} {cy} Q{cx + rx} {cy + ry * 1.05} {cx} {cy + ry} Q{cx - rx} {cy + ry * 1.05} {cx - rx - 8} {cy} Z" fill="url(#sphere)"/>
<ellipse cx="{cx - rx * 0.35}" cy="{cy - ry * 0.45}" rx="{rx * 0.3}" ry="{ry * 0.16}" fill="#fff" opacity="0.45" filter="url(#blur4)"/>
</g>"""


def leaf(x, y, length, angle, col, width=0.32):
    w = length * width
    return (f'<path d="M0 0 Q{length * 0.5} {-w} {length} 0 Q{length * 0.5} {w} 0 0 Z" fill="{col}" transform="translate({x:.1f} {y:.1f}) rotate({angle:.1f})"/>'
            f'<path d="M2 0 H{length - 4}" stroke="#fff" stroke-opacity="0.25" stroke-width="1.2" transform="translate({x:.1f} {y:.1f}) rotate({angle:.1f})"/>')


def branch(pts, leaves, cols, length=34, width=0.26, seed=0):
    """a stem along quadratic segments with alternating narrow leaves."""
    d = f"M{pts[0][0]} {pts[0][1]} " + " ".join(f"Q{c[0]} {c[1]} {p[0]} {p[1]}" for c, p in zip(pts[1::2], pts[2::2]))
    out = [f'<path d="{d}" fill="none" stroke="#7a7560" stroke-width="2.6" stroke-linecap="round"/>']
    # sample points along the polyline of controls for leaf placement
    segs = list(zip(pts[0::2], pts[1::2], pts[2::2]))
    for k in range(leaves):
        t_all = (k + 1) / (leaves + 1) * len(segs)
        i = min(int(t_all), len(segs) - 1)
        t = t_all - i
        (x0, y0), (cx, cy), (x1, y1) = segs[i]
        x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * cx + t * t * x1
        y = (1 - t) ** 2 * y0 + 2 * (1 - t) * t * cy + t * t * y1
        dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx)
        dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy)
        base = math.degrees(math.atan2(dy, dx))
        side = 1 if (k + seed) % 2 else -1
        out.append(leaf(x, y, length * (0.8 + 0.4 * ((k * 7 + seed) % 5) / 4), base + side * 38, cols[(k + seed) % len(cols)], width))
    return "".join(out)


def droop_ellipse(cx, cy, rx, ry, droop, n=96):
    """an ellipse whose left and right ends dip down: a brim angled downward."""
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        pts.append((cx + rx * math.cos(a), cy + ry * math.sin(a) + droop * math.cos(a) ** 2))
    return poly(pts)


# ------------------------------------------------------------------ 02 bucket hat
def scene_hat():
    wall_col, table_col = "#DCE0D1", "#CFAE86"
    hat = SAGE
    table_y = 760
    cx = 600
    crown = (cx, 696, 142, 33)
    base = (cx, 828, 178, 45)
    brim = (cx, 884, 306, 76)

    def ell(e):
        return f'<ellipse cx="{e[0]}" cy="{e[1]}" rx="{e[2]}" ry="{e[3]}"'

    side = (f"M{cx - crown[2]} {crown[1]} Q{cx - crown[2] - 14} {base[1] - 40} {cx - base[2]} {base[1]} A{base[2]} {base[3]} 0 0 0 {cx + base[2]} {base[1]} "
            f"Q{cx + crown[2] + 14} {base[1] - 40} {cx + crown[2]} {crown[1]} A{crown[2]} {crown[3]} 0 0 0 {cx - crown[2]} {crown[1]} Z")
    DROOP = 34
    brim_d = droop_ellipse(*brim, DROOP)
    rim_d = droop_ellipse(cx, brim[1] + 10, brim[2], brim[3], DROOP)

    def lerp(a, b, t):
        return a + (b - a) * t

    side_rows = []
    for k in range(16):
        t = (k + 0.5) / 16
        side_rows.append(row_stitches(cx, lerp(crown[1], base[1], t), lerp(crown[2], base[2], t ** 0.7) + 3, lerp(crown[3], base[3], t), 9.0, 4.1))
    brim_rows = []
    for k in range(11):
        t = (k + 0.6) / 11.5
        brim_rows.append(row_stitches(cx, lerp(base[1], brim[1], t), lerp(base[2] + 6, brim[2] - 4, t), lerp(base[3] + 2, brim[3] - 2, t), 10, 4.8, -0.25, math.pi + 0.25, 1.0, DROOP * t))
    crown_rows = "".join(
        f'<ellipse cx="{cx}" cy="{crown[1]}" rx="{crown[2] * t:.1f}" ry="{crown[3] * t:.1f}" fill="none" stroke="#000" stroke-opacity="0.10" stroke-width="1.4"/>'
        f'<ellipse cx="{cx}" cy="{crown[1] - 1}" rx="{crown[2] * t:.1f}" ry="{crown[3] * t:.1f}" fill="none" stroke="#fff" stroke-opacity="0.16" stroke-width="0.9"/>'
        for t in [k / 9 for k in range(1, 9)])

    defs = (common_shading_defs()
            + grad_lr("hatside", ("#fff", 0.20), ("#000", 0.30), ("#000", 0.02))
            + '<radialGradient id="brimg" cx="38%" cy="70%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity="0.20"/>'
              '<stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient>'
            + '<radialGradient id="crowng" cx="35%" cy="40%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity="0.22"/>'
              '<stop offset="1" stop-color="#000" stop-opacity="0.10"/></radialGradient>'
            + grad_lr("tableg", (shade(table_col, 0.9), 1), (shade(table_col, 1.08), 1), x2=0, y2=1)
            + grad_lr("jugg", ("#fff", 0.0), ("#000", 0.28), ("#fff", 0.10))
            + f'<clipPath id="sideclip"><path d="{side}"/></clipPath>'
            + f'<clipPath id="brimclip"><path d="{brim_d}"/></clipPath>'
            + grad_lr("sidedown", ("#000", 0.0), ("#000", 0.30), ("#000", 0.04), x2=0, y2=1)
            + f'<clipPath id="crownclip">{ell(crown)}/></clipPath>')

    grain_lines = "".join(
        f'<path d="M0 {y:.0f} C300 {y - 4:.0f} 700 {y + 6:.0f} {W} {y:.0f}" fill="none" stroke="{shade(table_col, 0.8)}" stroke-width="{1.2 + (k % 3) * 0.6}" opacity="0.35"/>'
        for k, y in enumerate([778, 802, 834, 871, 915, 968, 1030, 1100, 1160]))
    table = f"""
<rect y="{table_y}" width="{W}" height="{H - table_y}" fill="url(#tableg)"/>{grain_lines}
<rect y="{table_y - 2}" width="{W}" height="6" fill="#fff" opacity="0.35"/>
<rect y="{table_y - 30}" width="{W}" height="30" fill="#000" opacity="0.10" filter="url(#blur10)"/>"""

    # stoneware jug with olive branches
    jx, jb = 225, 812
    jug_d = (f"M{jx - 54} {jb - 330} Q{jx - 40} {jb - 300} {jx - 50} {jb - 250} Q{jx - 112} {jb - 150} {jx - 92} {jb - 40} "
             f"Q{jx - 84} {jb} {jx - 50} {jb} L{jx + 50} {jb} Q{jx + 84} {jb} {jx + 92} {jb - 40} "
             f"Q{jx + 112} {jb - 150} {jx + 50} {jb - 250} Q{jx + 40} {jb - 300} {jx + 60} {jb - 332} Z")
    specks = "".join(f'<circle cx="{jx - 90 + (k * 37) % 180}" cy="{jb - 320 + (k * 53) % 310}" r="{1 + k % 2}" fill="#7a6a58" opacity="0.35"/>' for k in range(60))
    olive_cols = ["#7E8C6C", "#9BA88A", "#AEB89E", "#6F7D60"]
    olives = (branch([(jx, jb - 330), (jx - 40, jb - 470), (jx - 120, jb - 560), (jx - 160, jb - 620), (jx - 150, jb - 690)], 16, olive_cols, 38, 0.24, 1)
              + branch([(jx + 10, jb - 330), (jx + 30, jb - 500), (jx + 120, jb - 600), (jx + 200, jb - 690), (jx + 300, jb - 700)], 18, olive_cols, 40, 0.24, 2)
              + branch([(jx + 20, jb - 325), (jx + 110, jb - 420), (jx + 210, jb - 430)], 9, olive_cols, 36, 0.24, 3)
              + branch([(jx - 10, jb - 328), (jx - 90, jb - 400), (jx - 150, jb - 380)], 7, olive_cols, 34, 0.24, 4))
    jug = f"""
{ground_shadow(jx + 30, jb + 4, 120, 16, 0.35)}
<g opacity="0.18" transform="translate(30 18)" filter="url(#blur18)"><path d="{jug_d}" fill="#2b2018"/>{olives}</g>
{olives}
<path d="M{jx + 70} {jb - 280} C{jx + 170} {jb - 270} {jx + 160} {jb - 140} {jx + 92} {jb - 120}" fill="none" stroke="#E4DCCD" stroke-width="18" stroke-linecap="round"/>
<path d="M{jx + 70} {jb - 280} C{jx + 170} {jb - 270} {jx + 160} {jb - 140} {jx + 92} {jb - 120}" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="18" stroke-linecap="round" transform="translate(3 4)"/>
<path d="{jug_d}" fill="#EEE8DC"/>{specks}<path d="{jug_d}" fill="url(#jugg)"/>
<ellipse cx="{jx + 3}" cy="{jb - 331}" rx="57" ry="11" fill="#D9D0C0"/><ellipse cx="{jx + 3}" cy="{jb - 330}" rx="46" ry="7" fill="#6e6252"/>
<path d="M{jx - 92} {jb - 70} Q{jx} {jb - 50} {jx + 92} {jb - 70}" stroke="#B9A88F" stroke-width="3" fill="none" opacity="0.7"/>"""

    hatg = f"""
<ellipse cx="{cx + 46}" cy="{brim[1] + 34}" rx="{brim[2] + 10}" ry="{brim[3] - 6}" fill="#2b2018" opacity="0.34" filter="url(#blur18)"/>
<path d="{rim_d}" fill="{shade(hat, 0.6)}"/>
<path d="{brim_d}" fill="{hat}"/>
<g clip-path="url(#brimclip)">{''.join(brim_rows)}
  <path d="{brim_d}" fill="url(#brimg)"/>
  <ellipse cx="{cx + 40}" cy="{base[1] + 26}" rx="{base[2] + 40}" ry="{base[3] + 22}" fill="#1f2a1a" opacity="0.38" filter="url(#blur18)"/>
  <path d="M{cx - base[2] - 4} {base[1] + 4} A{base[2] + 4} {base[3] + 4} 0 0 0 {cx + base[2] + 4} {base[1] + 4}" fill="none" stroke="#1f2a1a" stroke-opacity="0.45" stroke-width="14" filter="url(#blur4)"/>
</g>
<path d="{side}" fill="{hat}"/>
<g clip-path="url(#sideclip)">{''.join(side_rows)}
  <rect x="{cx - base[2] - 10}" y="{crown[1] - 40}" width="{base[2] * 2 + 20}" height="{base[1] - crown[1] + 90}" fill="url(#hatside)"/>
  <rect x="{cx - base[2] - 10}" y="{crown[1]}" width="{base[2] * 2 + 20}" height="{base[1] - crown[1] + base[3] + 4}" fill="url(#sidedown)"/>
</g>
{ell(crown)} fill="{shade(hat, 1.06)}"/>
<g clip-path="url(#crownclip)">{crown_rows}{ell(crown)} fill="url(#crowng)"/></g>
{ell(crown)} fill="none" stroke="{shade(hat, 0.75)}" stroke-width="5"/>
{ell((cx, crown[1] - 2, crown[2], crown[3]))} fill="none" stroke="{shade(hat, 1.18)}" stroke-width="1.6" opacity="0.8"/>"""

    sprig = branch([(930, 1020), (990, 990), (1060, 985)], 5, ["#7E8C6C", "#93A27E"], 42, 0.34, 5)
    lemons = (ground_shadow(915, 1082, 140, 18, 0.32)
              + lemon(850, 1046, 60, 44, -12) + lemon(978, 1066, 56, 41, 16, "#E9C955") + sprig)

    body = f"""
<rect width="{W}" height="{table_y}" fill="{wall_col}"/>
<rect width="{W}" height="{table_y}" fill="url(#wallg2)"/>
{window_light(60, -80, 0.34)}
{table}
{jug}
{hatg}
{lemons}"""
    defs += grad_lr("wallg2", ("#fff", 0.25), ("#000", 0.08), x2=1, y2=1)
    return svg(body, defs)


def orange(cx, cy, r, col="#E39446", seed=0):
    dots = "".join(f'<circle cx="{cx + (k * 29 + seed * 13) % (2 * r) - r:.0f}" cy="{cy + (k * 41 + seed * 7) % (2 * r) - r:.0f}" r="1.4" fill="#000" opacity="0.10"/>' for k in range(30))
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{col}"/>'
            f'<clipPath id="or{seed}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#or{seed})">{dots}</g>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#sphere)"/>'
            f'<ellipse cx="{cx - r * 0.35}" cy="{cy - r * 0.42}" rx="{r * 0.28}" ry="{r * 0.16}" fill="#fff" opacity="0.4" filter="url(#blur4)"/>')


# ------------------------------------------------------------------ 03 market bag
def scene_bag():
    wall_col, top_col = "#E4CFAA", "#ECE5D9"
    cot = "#F5EEE2"
    cx = 560
    counter_y = 820
    band_top, band_bot = 512, 552          # top band (linen stitch), front-centre heights measured at the sides
    mesh_top, mesh_bot = band_bot, 930
    K = 0.24                               # how much rounds curve (view from slightly above)

    def hw(v):
        if v <= 0.55:
            return 150 + 66 * math.sin(math.pi / 2 * v / 0.55)
        return 216 - 34 * ((v - 0.55) / 0.45) ** 2

    def pt(phi, v):
        h = hw(v)
        return cx + h * math.sin(phi), mesh_top + v * (mesh_bot - mesh_top) + K * h * math.cos(phi)

    # body silhouette: left side down, base front arc, right side up, band bottom front arc back
    left = [(cx - hw(v), mesh_top + v * (mesh_bot - mesh_top)) for v in [k / 30 for k in range(31)]]
    base_arc = [(cx + 182 * math.sin(p), 930 + 40 * math.cos(p) * 1.0 + 48 * (math.cos(p) ** 0.5 if math.cos(p) > 0 else 0)) for p in [-math.pi / 2 + k * math.pi / 40 for k in range(41)]]
    right = [(W - x, y) for x, y in reversed(left)]
    body = poly(left + base_arc + right)

    # mesh: two families of diagonal strands on the front half
    strands_d, strands_l = [], []
    unit = math.pi / 16
    kphi = (unit / 2) / (1 / 20)
    for i in range(-40, 41):
        for sign in (1, -1):
            pts = []
            for k in range(61):
                v = k / 60
                phi = i * unit + sign * v * kphi
                if -math.pi / 2 <= phi <= math.pi / 2:
                    pts.append(pt(phi, v))
                elif pts:
                    break
            if len(pts) > 2:
                d = "M" + " L".join(f"{x:.1f} {y:.1f}" for x, y in pts)
                strands_d.append(d)
    posts = []
    for r in range(21):
        v = r / 20
        for j in range(-16, 17):
            phi = (j + (0.5 if r % 2 else 0)) * unit
            if abs(phi) < math.pi / 2 - 0.08:
                x, y = pt(phi, v)
                sx = max(0.35, math.cos(phi))
                posts.append(f'<rect x="{-3.2 * sx:.1f}" y="-7" width="{6.4 * sx:.1f}" height="12" rx="2.5" transform="translate({x:.1f} {y:.1f})"/>')
    mesh = (f'<g fill="none" stroke="#2b2018" stroke-opacity="0.30" stroke-width="4.2" transform="translate(2 3)">{"".join(f"<path d=\"{d}\"/>" for d in strands_d)}</g>'
            f'<g fill="none" stroke="{cot}" stroke-width="3.8" stroke-linecap="round">{"".join(f"<path d=\"{d}\"/>" for d in strands_d)}</g>'
            f'<g fill="none" stroke="#fff" stroke-opacity="0.5" stroke-width="1.2" transform="translate(-0.8 -1)">{"".join(f"<path d=\"{d}\"/>" for d in strands_d)}</g>'
            f'<g fill="{shade(cot, 0.95)}" stroke="{shade(cot, 0.72)}" stroke-width="1">{"".join(posts)}</g>')

    # top band and opening
    band_front = (f"M{cx - 150} {band_top} A150 {K * 150} 0 0 0 {cx + 150} {band_top} L{cx + 150} {band_bot} "
                  f"A150 {K * 150} 0 0 1 {cx - 150} {band_bot} Z")
    opening = f'<ellipse cx="{cx}" cy="{band_top}" rx="150" ry="{K * 150}"'
    base_band = poly(base_arc[:] + [(x, y - 34 - 10 * math.cos((x - cx) / 182 * math.pi / 2)) for x, y in reversed(base_arc)])

    def strap(ax, ay, bx, by, apex, w=22, col=cot, back=False):
        d = f"M{ax} {ay} C{ax - 40} {apex + 30} {bx + 40} {apex + 30} {bx} {by}"
        dark = shade(col, 0.70 if not back else 0.6)
        return (f'<path d="{d}" fill="none" stroke="{dark}" stroke-width="{w + 4}" stroke-linecap="round"/>'
                f'<path d="{d}" fill="none" stroke="{col if not back else shade(col, 0.86)}" stroke-width="{w}" stroke-linecap="round"/>'
                f'<path d="{d}" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="2" stroke-dasharray="5 4"/>'
                f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity="0.45" stroke-width="2" transform="translate(-4 -3)"/>')

    # produce
    greens = []
    for k, (tx, ty, col) in enumerate([(360, 250, "#6E8A55"), (330, 320, "#7F9A60"), (410, 225, "#5E7A49"), (300, 290, "#8CA56C"), (440, 260, "#738F58")]):
        greens.append(f'<path d="M{cx - 40 + k * 8} 600 Q{(cx - 40 + tx) / 2 - 10} {(600 + ty) / 2} {tx} {ty}" fill="none" stroke="#D9E2C4" stroke-width="{16 - k}" stroke-linecap="round"/>')
        greens.append(f'<path d="M{cx - 40 + k * 8} 600 Q{(cx - 40 + tx) / 2 - 10} {(600 + ty) / 2} {tx} {ty}" fill="none" stroke="#9DB37E" stroke-width="{6 - k * 0.6:.1f}" stroke-linecap="round" opacity="0.6"/>')
    for k, (lx, ly, ln, ang, col) in enumerate([(360, 250, 120, -120, "#5E7A49"), (330, 320, 110, -150, "#6E8A55"), (410, 225, 130, -100, "#4F6B3D"),
                                               (300, 290, 100, -165, "#7F9A60"), (440, 260, 120, -75, "#5E7A49"), (380, 240, 90, -135, "#8CA56C")]):
        greens.append(leaf(lx, ly, ln, ang, col, 0.42))
    baguette = f"""
<g transform="rotate(-58 680 520)">
  <rect x="520" y="470" width="420" height="70" rx="35" fill="#D6A061"/>
  <rect x="520" y="470" width="420" height="70" rx="35" fill="url(#cylv)"/>
  {''.join(f'<path d="M{600 + k * 62} 486 q22 8 40 22" stroke="#B57A3C" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M{602 + k * 62} 483 q22 8 40 22" stroke="#EBC58F" stroke-width="2.5" fill="none" stroke-linecap="round"/>' for k in range(5))}
</g>"""
    inside_round = (orange(470, 700, 62, "#E39446", 1) + orange(640, 690, 58, "#E7A04F", 2) + lemon(560, 800, 62, 46, 8, "#E6C24A")
                    + orange(430, 850, 56, "#DC8C3E", 3) + f'<circle cx="680" cy="850" r="58" fill="#A9B868"/><circle cx="680" cy="850" r="58" fill="url(#sphere)"/>'
                    + lemon(560, 640, 52, 38, -10, "#EAC955"))

    defs = (common_shading_defs() + tex_linen("lin", 0.8, 0.9) + tex_sc("scb", 0.8, 0.9)
            + grad_lr("cylv", ("#fff", 0.25), ("#000", 0.25), ("#fff", 0.0), x2=0, y2=1)
            + grad_lr("bandg", ("#fff", 0.18), ("#000", 0.24), ("#000", 0.0))
            + grad_lr("bodyin", ("#000", 0.10), ("#000", 0.30), ("#000", 0.0))
            + grad_lr("bodyshade2", ("#fff", 0.10), ("#000", 0.22), ("#000", 0.0))
            + grad_lr("topg", (shade(top_col, 0.92), 1), (shade(top_col, 1.04), 1), x2=0, y2=1)
            + f'<clipPath id="bodyclip"><path d="{body}"/></clipPath>')
    veins = "".join(f'<path d="M{x0} {counter_y} C{x0 + 80} {counter_y + 120} {x0 - 40} {counter_y + 240} {x0 + 60} {H}" fill="none" stroke="#B9AD9C" stroke-width="{w}" opacity="0.35" filter="url(#blur4)"/>'
                    for x0, w in [(120, 2), (860, 3), (1010, 1.5)])
    counter = f"""
<rect y="{counter_y}" width="{W}" height="{H - counter_y}" fill="url(#topg)"/>{veins}
<rect y="{counter_y - 2}" width="{W}" height="5" fill="#fff" opacity="0.45"/>
<rect y="{counter_y - 26}" width="{W}" height="26" fill="#000" opacity="0.10" filter="url(#blur10)"/>"""

    bag = f"""
<path d="{body}" fill="#2b2018" opacity="0.20" transform="translate(30 18)" filter="url(#blur18)"/>
{ground_shadow(cx + 30, 1030, 230, 26, 0.40)}
{strap(cx - 108, band_top - 26, cx + 108, band_top - 26, 150, 20, cot, True)}
{opening} fill="#9C8467"/>
{''.join(greens)}
{baguette}
<path d="{body}" fill="#8F785D"/>
<g clip-path="url(#bodyclip)">
  <rect x="300" y="540" width="520" height="460" fill="url(#bodyin)"/>
  {inside_round}
  <rect x="300" y="540" width="520" height="460" fill="url(#bodyshade2)"/>
  {mesh}
</g>
<path d="{base_band}" fill="{cot}"/><path d="{base_band}" fill="url(#scb)"/><path d="{base_band}" fill="url(#bandg)"/>
<path d="{band_front}" fill="{cot}"/><path d="{band_front}" fill="url(#lin)"/><path d="{band_front}" fill="url(#bandg)"/>
<path d="M{cx - 150} {band_top} A150 {K * 150} 0 0 0 {cx + 150} {band_top}" fill="none" stroke="{shade(cot, 0.7)}" stroke-width="1.6"/>
<path d="M{cx - 150} {band_bot} A150 {K * 150} 0 0 0 {cx + 150} {band_bot}" fill="none" stroke="{shade(cot, 0.7)}" stroke-width="1.4"/>
{opening} fill="none" stroke="{shade(cot, 0.72)}" stroke-width="2"/>
{strap(cx - 114, band_top + 30, cx + 114, band_top + 30, 182, 22)}
"""
    loose = (ground_shadow(905, 1070, 150, 18, 0.32) + orange(860, 1030, 56, "#E39446", 5) + orange(965, 1050, 50, "#E7A04F", 6)
             + leaf(900, 985, 60, -40, "#5E7A49", 0.4) + ground_shadow(210, 1080, 80, 12, 0.3) + lemon(200, 1050, 54, 40, -18))
    body_svg = f"""
<rect width="{W}" height="{counter_y}" fill="{wall_col}"/>
<rect width="{W}" height="{counter_y}" fill="url(#wallg2)"/>
{window_light(40, -80, 0.36)}
{counter}
{bag}
{loose}"""
    defs += grad_lr("wallg2", ("#fff", 0.25), ("#000", 0.08), x2=1, y2=1)
    return svg(body_svg, defs)


def pampas(x, y, length, angle, col="#E9DCC6", seed=0):
    """a soft feathery plume on a thin stem."""
    rad = math.radians(angle)
    ex, ey = x + length * math.cos(rad), y + length * math.sin(rad)
    mx, my = x + length * 0.55 * math.cos(rad), y + length * 0.55 * math.sin(rad)
    plume = []
    for k in range(26):
        t = 0.45 + 0.55 * k / 25
        px, py = x + length * t * math.cos(rad), y + length * t * math.sin(rad)
        r = 26 * math.sin(math.pi * (t - 0.45) / 0.55) + 6
        plume.append(f'<ellipse cx="{px + ((k * 13 + seed) % 9 - 4):.1f}" cy="{py:.1f}" rx="{r * 1.25:.1f}" ry="{r * 0.7:.1f}" fill="{col}" opacity="0.8" transform="rotate({angle + 90} {px:.1f} {py:.1f})"/>')
    return (f'<path d="M{x} {y} L{ex:.1f} {ey:.1f}" stroke="#B9A78A" stroke-width="3"/>'
            f'<g filter="url(#blur4)">{"".join(plume)}</g>'
            f'<g opacity="0.85">{"".join(plume[::2])}</g>')


# ------------------------------------------------------------------ 04 throw
def scene_throw(seq):
    wall_col, floor_col = "#E2C7B8", "#C4A27E"
    floor_y = 1000
    col = {k: v[1] for k, v in THROW_COLS.items()}
    # ladder
    rail = "#C7A27A"
    lx0, lx1, rx0, rx1 = 398, 372, 722, 748
    rungs = [240, 470, 700, 900]

    def rail_x(x0, x1, y):
        return x0 + (x1 - x0) * (y - 80) / (floor_y - 80)

    ladder = f"""
<g opacity="0.25" filter="url(#blur18)" transform="translate(26 14)">
  <path d="M{lx0} 80 L{lx1} {floor_y} M{rx0} 80 L{rx1} {floor_y}" stroke="#2b2018" stroke-width="26"/>
  {''.join(f'<path d="M{rail_x(lx0, lx1, y)} {y} H{rail_x(rx0, rx1, y)}" stroke="#2b2018" stroke-width="18"/>' for y in rungs)}
</g>
{''.join(f'<path d="M{rail_x(lx0, lx1, y)} {y} H{rail_x(rx0, rx1, y)}" stroke="{shade(rail, 0.9)}" stroke-width="18" stroke-linecap="round"/><path d="M{rail_x(lx0, lx1, y)} {y - 5} H{rail_x(rx0, rx1, y)}" stroke="#fff" stroke-opacity="0.3" stroke-width="4"/>' for y in rungs)}
<path d="M{lx0} 80 L{lx1} {floor_y}" stroke="{rail}" stroke-width="26" stroke-linecap="round"/>
<path d="M{rx0} 80 L{rx1} {floor_y}" stroke="{rail}" stroke-width="26" stroke-linecap="round"/>
<path d="M{lx0 - 7} 80 L{lx1 - 7} {floor_y}" stroke="#fff" stroke-opacity="0.3" stroke-width="5"/>
<path d="M{rx0 - 7} 80 L{rx1 - 7} {floor_y}" stroke="#fff" stroke-opacity="0.3" stroke-width="5"/>"""

    # throw folded in thirds lengthwise, hung over the second rung
    ry = rungs[1]
    x0, x1 = 404, 716
    front_bot, back_bot = 880, 930
    half = seq[len(seq) // 2:]                 # centre stripe outward to the end
    half = [(half[0][0], half[0][1] / 2)] + half[1:]
    total = sum(n for _, n in half)

    def wave(x, amp, ph=0.0):
        return amp * math.sin((x - x0) / (x1 - x0) * math.pi * 3 + ph)

    def layer(top, bot, xa, xb, amp, ph, dark):
        bands, y = [], top
        for c, n in half:
            hh = (bot - top) * n / total
            ya, yb = y, y + hh
            pa = " ".join(f"L{x:.0f} {ya + wave(x, amp * (ya - top) / (bot - top), ph):.1f}" for x in range(int(xa), int(xb) + 1, 12))
            pb = " ".join(f"L{x:.0f} {yb + wave(x, amp * (yb - top) / (bot - top), ph):.1f}" for x in range(int(xb), int(xa) - 1, -12))
            bands.append(f'<path d="M{xa} {ya} {pa} L{xb} {yb} {pb} Z" fill="{col[c]}"/>')
            # linen-stitch colour blending on the first row of each new stripe
            bands.append(f'<path d="M{xa} {yb + 2} ' + " ".join(f"L{x:.0f} {yb + 2 + wave(x, amp * (yb - top) / (bot - top), ph):.1f}" for x in range(int(xa), int(xb) + 1, 12))
                         + f'" fill="none" stroke="{col[c]}" stroke-width="3.2" stroke-dasharray="5 6"/>')
            y = yb
        hem = " ".join(f"L{x:.0f} {bot + wave(x, amp, ph):.1f}" for x in range(int(xa), int(xb) + 1, 12))
        shape = f"M{xa} {top} " + " ".join(f"L{x:.0f} {bot + wave(x, amp, ph):.1f}" for x in range(int(xa), int(xb) + 1, 12)) + f" L{xb} {top} Z"
        border = f'<path d="M{xa} {bot + wave(xa, amp, ph):.1f} {hem}" fill="none" stroke="{col["D"]}" stroke-width="12" stroke-linecap="round"/>'
        return shape, "".join(bands), border

    b_shape, b_bands, b_border = layer(ry + 6, back_bot, x0 + 22, x1 + 22, 10, 1.3, True)
    f_shape, f_bands, f_border = layer(ry + 12, front_bot, x0, x1, 12, 0.0, False)
    folds = "".join(
        f'<path d="M{x} {ry + 30} Q{x + 6} {(ry + front_bot) / 2} {x - 4} {front_bot + 10}" fill="none" stroke="{c}" stroke-opacity="{o}" stroke-width="{w}" filter="url(#blur10)"/>'
        for x, c, o, w in [(470, "#000", 0.14, 30), (500, "#fff", 0.22, 16), (590, "#000", 0.12, 34), (630, "#fff", 0.18, 14), (690, "#000", 0.16, 26)])
    throw_svg = f"""
<path d="{b_shape}" fill="#2b2018" opacity="0.22" transform="translate(24 16)" filter="url(#blur18)"/>
<clipPath id="tb"><path d="{b_shape}"/></clipPath>
<g clip-path="url(#tb)">{b_bands}<rect x="380" y="{ry}" width="380" height="{back_bot - ry + 30}" fill="url(#lin)"/>
  <rect x="380" y="{ry}" width="420" height="{back_bot - ry + 30}" fill="#2b2018" opacity="0.2"/></g>
{b_border}<path d="{b_border.split('d="')[1].split('"')[0]}" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="12"/>
<path d="{f_shape}" fill="#2b2018" opacity="0.25" transform="translate(16 12)" filter="url(#blur10)"/>
<clipPath id="tf"><path d="{f_shape}"/></clipPath>
<g clip-path="url(#tf)">{f_bands}<rect x="380" y="{ry}" width="380" height="{front_bot - ry + 30}" fill="url(#lin)"/>
  <rect x="380" y="{ry}" width="380" height="{front_bot - ry + 30}" fill="url(#throwshade)"/>{folds}
  <rect x="{x1 - 8}" y="{ry}" width="8" height="{front_bot - ry + 20}" fill="{col['D']}"/>
  <rect x="{x0}" y="{ry}" width="14" height="{front_bot - ry + 20}" fill="#fff" opacity="0.18"/></g>
{f_border}
<path d="M{x0 - 4} {ry + 14} Q{(x0 + x1) / 2} {ry - 30} {x1 + 4} {ry + 14} L{x1 + 4} {ry + 30} Q{(x0 + x1) / 2} {ry - 8} {x0 - 4} {ry + 30} Z" fill="{col['E']}"/>
<path d="M{x0 - 4} {ry + 14} Q{(x0 + x1) / 2} {ry - 30} {x1 + 4} {ry + 14}" fill="none" stroke="#fff" stroke-opacity="0.25" stroke-width="5"/>
"""
    # props: vase of pampas on the left, books and a candle on the right
    vx = 190
    vase_d = f"M{vx - 40} 690 Q{vx - 30} 720 {vx - 62} 800 Q{vx - 92} 900 {vx - 60} 990 L{vx + 60} 990 Q{vx + 92} 900 {vx + 62} 800 Q{vx + 30} 720 {vx + 40} 690 Z"
    plumes = (pampas(vx - 10, 700, 500, -110, "#E3CFAE", 1) + pampas(vx, 700, 540, -92, "#EADBC0", 2) + pampas(vx + 10, 700, 450, -72, "#DCC5A2", 3)
              + pampas(vx - 5, 700, 400, -128, "#E6D4B6", 4))
    vase = f"""
{ground_shadow(vx + 24, 992, 100, 12, 0.4)}
<g opacity="0.2" transform="translate(24 16)" filter="url(#blur18)"><path d="{vase_d}" fill="#2b2018"/>{plumes}</g>
{plumes}
<path d="{vase_d}" fill="#B9775A"/><path d="{vase_d}" fill="url(#cyl)"/>
<ellipse cx="{vx}" cy="690" rx="40" ry="8" fill="#8f553d"/>"""
    books, top = book_stack(950, floor_y + 8, [(200, 34, "#8E6670"), (180, 28, "#DCCBB0"), (190, 26, "#8C9A80")])
    candle = f"""
<circle cx="950" cy="{top - 112}" r="80" fill="#FFD9A0" opacity="0.35" filter="url(#blur30)"/>
<rect x="912" y="{top - 90}" width="76" height="90" rx="6" fill="#F4EDE1"/><rect x="912" y="{top - 90}" width="76" height="90" rx="6" fill="url(#cyl)"/>
<ellipse cx="950" cy="{top - 90}" rx="38" ry="7" fill="#E5DCCB"/>
<path d="M950 {top - 92} v-10" stroke="#3a2e25" stroke-width="2"/>
<path d="M950 {top - 136} q-9 16 0 30 q9 -14 0 -30 Z" fill="#F4B860"/><path d="M950 {top - 126} q-4 9 0 17 q4 -8 0 -17 Z" fill="#FFF1C8"/>"""
    defs = (common_shading_defs() + tex_linen("lin", 0.8, 0.9)
            + grad_lr("throwshade", ("#fff", 0.10), ("#000", 0.16), ("#000", 0.0)))
    body = f"""
{wall(wall_col, floor_y, floor_col)}
{window_light(60, -80, 0.36)}
{ladder}
{throw_svg}
{vase}
{ground_shadow(960, floor_y + 10, 120, 14, 0.35)}
{books}
{candle}"""
    return svg(body, defs)


def pillow_path(cx, cy, w, h, puff=16):
    x0, x1, y0, y1 = cx - w / 2, cx + w / 2, cy - h / 2, cy + h / 2
    return (f"M{x0} {y0} Q{cx} {y0 + puff} {x1} {y0} Q{x1 - puff} {cy} {x1} {y1} "
            f"Q{cx} {y1 - puff} {x0} {y1} Q{x0 + puff} {cy} {x0} {y0} Z")


# ------------------------------------------------------------------ 05 cushion
def scene_cushion(front_seq):
    wall_col, linen = "#E5D8D2", "#D8CAB5"
    cush, cream = DUSK, "#F1E8DA"
    floor_y = 1090
    col = {k: v[1] for k, v in THROW_COLS.items()}

    # sofa: back, left arm, seat
    back = "M-40 600 Q-40 548 20 548 L1100 548 Q1160 548 1160 600 L1160 860 L-40 860 Z"
    seat = "M150 812 Q150 790 180 790 L1160 790 L1160 960 L150 960 Z"
    seat_front = "M150 960 L1160 960 L1160 1046 Q1160 1062 1140 1062 L170 1062 Q150 1062 150 1046 Z"
    arm = "M30 700 Q30 620 140 620 Q262 620 262 704 L254 1050 Q254 1068 236 1068 L54 1068 Q36 1068 36 1050 Z"
    sofa = f"""
<rect x="-40" y="1050" width="1200" height="40" fill="#2b2018" opacity="0.35" filter="url(#blur18)"/>
<path d="{back}" fill="{linen}"/><path d="{back}" fill="url(#linentex)"/><path d="{back}" fill="url(#backg)"/>
<path d="M-40 790 H1160" stroke="#000" stroke-opacity="0.15" stroke-width="20" filter="url(#blur10)"/>
<path d="{seat}" fill="{shade(linen, 1.04)}"/><path d="{seat}" fill="url(#linentex)"/><path d="{seat}" fill="url(#seatg)"/>
<path d="M640 792 V958" stroke="#000" stroke-opacity="0.14" stroke-width="3"/>
<path d="{seat_front}" fill="{shade(linen, 0.9)}"/><path d="{seat_front}" fill="url(#linentex)"/>
<path d="M150 962 H1160" stroke="#fff" stroke-opacity="0.35" stroke-width="3"/>
<rect x="190" y="1062" width="22" height="30" rx="4" fill="#8a6446"/><rect x="1060" y="1062" width="22" height="30" rx="4" fill="#8a6446"/>
<path d="{arm}" fill="{shade(linen, 1.02)}"/><path d="{arm}" fill="url(#linentex)"/><path d="{arm}" fill="url(#armg)"/>"""

    # the Golden Hour throw over the arm (a few stripes)
    stripes = [("A", 30), ("B", 6), ("A", 6), ("B", 18), ("C", 6), ("B", 6), ("C", 18), ("D", 6), ("C", 6), ("D", 20)]
    tot = sum(n for _, n in stripes)
    ys, y = [], 620
    bands = []
    for c, n in stripes:
        hh = 420 * n / tot
        bands.append(f'<rect x="20" y="{y:.1f}" width="270" height="{hh + 0.5:.1f}" fill="{col[c]}"/>')
        y += hh
    throw_d = "M44 650 Q60 600 150 598 Q250 600 266 664 L278 1030 Q160 1050 26 1036 Z"
    throw_arm = f"""
<path d="{throw_d}" fill="#2b2018" opacity="0.25" transform="translate(16 10)" filter="url(#blur10)"/>
<clipPath id="tarm"><path d="{throw_d}"/></clipPath>
<g clip-path="url(#tarm)">{''.join(bands)}<rect x="20" y="600" width="270" height="460" fill="url(#lin)"/>
  <rect x="20" y="600" width="270" height="460" fill="url(#armthrow)"/>
  <path d="M110 640 Q118 820 104 1040" stroke="#000" stroke-opacity="0.12" stroke-width="26" fill="none" filter="url(#blur10)"/>
  <path d="M190 640 Q200 820 196 1040" stroke="#fff" stroke-opacity="0.2" stroke-width="16" fill="none" filter="url(#blur10)"/></g>
<path d="M30 1034 Q160 1046 262 1030" stroke="{col['D']}" stroke-width="9" fill="none" stroke-linecap="round"/>"""

    # cushions
    cx, cy, cw, chh = 614, 712, 380, 368
    shape = pillow_path(cx, cy, cw, chh, 20)
    y_top = cy - chh / 2
    seq, rows = [], sum(n for _, n in front_seq)
    yy = y_top
    stripes_c = []
    for c, n in front_seq:
        hh = chh * n / rows
        if c == "CC":
            stripes_c.append(f'<path d="M{cx - cw / 2 - 20} {yy + hh / 2:.1f} Q{cx} {yy + hh / 2 + 6:.1f} {cx + cw / 2 + 20} {yy + hh / 2:.1f}" stroke="{cream}" stroke-width="{hh + 1:.1f}" fill="none"/>')
        yy += hh
    plain = pillow_path(420, 676, 330, 320, 18)
    cushions = f"""
<ellipse cx="470" cy="842" rx="190" ry="26" fill="#2b2018" opacity="0.30" filter="url(#blur18)"/>
<ellipse cx="650" cy="902" rx="220" ry="30" fill="#2b2018" opacity="0.40" filter="url(#blur18)"/>
<ellipse cx="640" cy="892" rx="170" ry="12" fill="#2b2018" opacity="0.35" filter="url(#blur4)"/>
<g transform="rotate(-7 420 676)">
  <path d="{plain}" fill="#2b2018" opacity="0.22" transform="translate(18 14)" filter="url(#blur18)"/>
  <path d="{plain}" fill="#EDE4D6"/><path d="{plain}" fill="url(#linentex)"/><path d="{plain}" fill="url(#puff)"/>
  <path d="{plain}" fill="none" stroke="#cfc3b0" stroke-width="2"/>
</g>
<g transform="rotate(4 {cx} {cy})">
  <path d="{shape}" fill="#2b2018" opacity="0.30" transform="translate(22 18)" filter="url(#blur18)"/>
  <path d="{shape}" fill="{cush}"/>
  <clipPath id="cc"><path d="{shape}"/></clipPath>
  <g clip-path="url(#cc)">{''.join(stripes_c)}
    <rect x="{cx - 220}" y="{cy - 220}" width="440" height="440" fill="url(#grid)"/>
    <rect x="{cx - 220}" y="{cy - 220}" width="440" height="440" fill="url(#puff)"/>
    <path d="M{cx - 120} {cy - 150} Q{cx - 60} {cy - 60} {cx - 140} {cy + 40}" stroke="#fff" stroke-opacity="0.12" stroke-width="40" fill="none" filter="url(#blur18)"/>
  </g>
  <path d="{shape}" fill="none" stroke="{cream}" stroke-width="13" stroke-linejoin="round"/>
  <path d="{shape}" fill="none" stroke="#000" stroke-opacity="0.12" stroke-width="2" stroke-dasharray="3 4" stroke-linejoin="round"/>
</g>"""

    # framed print with an arch, above the sofa
    frame = f"""
<rect x="438" y="150" width="244" height="300" fill="#2b2018" opacity="0.22" transform="translate(16 14)" filter="url(#blur10)"/>
<rect x="438" y="150" width="244" height="300" fill="#B78C62"/>
<rect x="452" y="164" width="216" height="272" fill="#F6F0E6"/>
<rect x="476" y="188" width="168" height="224" fill="#EFE6D8"/>
<path d="M510 412 V300 A50 50 0 0 1 610 300 V412 Z" fill="{CLAY}"/>
<circle cx="584" cy="246" r="20" fill="{HONEY}"/>
<path d="M476 412 H644" stroke="#8C9A80" stroke-width="6"/>"""
    defs = (common_shading_defs() + tex_linen("lin", 0.8, 0.9) + tex_griddle("grid", 1.0, 1.0)
            + '<pattern id="linentex" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 1.5 H6 M1.5 0 V6" stroke="#000" stroke-opacity="0.05" stroke-width="1"/><path d="M0 4.5 H6" stroke="#fff" stroke-opacity="0.12" stroke-width="1"/></pattern>'
            + '<radialGradient id="puff" cx="42%" cy="38%" r="72%"><stop offset="0" stop-color="#fff" stop-opacity="0.16"/>'
              '<stop offset="0.6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="0.30"/></radialGradient>'
            + grad_lr("backg", ("#fff", 0.10), ("#000", 0.12), ("#000", 0.0), x2=0, y2=1)
            + grad_lr("seatg", ("#000", 0.10), ("#fff", 0.10), x2=0, y2=1)
            + grad_lr("armg", ("#fff", 0.18), ("#000", 0.14), ("#000", 0.0))
            + grad_lr("armthrow", ("#fff", 0.12), ("#000", 0.18), ("#000", 0.0)))
    body = f"""
{wall(wall_col, floor_y, "#BFA083")}
{window_light(40, -80, 0.36)}
{frame}
{sofa}
{cushions}
{throw_arm}"""
    return svg(body, defs)


def _throw():
    from calc import THROW
    return scene_throw(THROW["Throw"]["seq"])


def _cushion():
    from calc import cush
    return scene_cushion(cush["front_seq"])


SCENES = {"cardigan": scene_cardigan, "hat": scene_hat, "bag": scene_bag, "throw": _throw, "cushion": _cushion}


# ------------------------------------------------------------------ rendering
def render_all(keys=None, force=False):
    """render each scene to scenes/<key>.jpg (2240 x 2360), skipping unchanged ones."""
    os.makedirs(OUTDIR, exist_ok=True)
    paths = {}
    for key, fn in SCENES.items():
        if keys and key not in keys:
            continue
        doc = fn()
        h = hashlib.sha1(doc.encode()).hexdigest()[:12]
        out = os.path.join(OUTDIR, f"{key}.jpg")
        stamp = os.path.join(OUTDIR, f".{key}.hash")
        if force or not os.path.exists(out) or not os.path.exists(stamp) or open(stamp).read() != h:
            html = os.path.join(OUTDIR, f"_{key}.html")
            open(html, "w").write(f'<!doctype html><html><body style="margin:0">{doc}</body></html>')
            subprocess.run(["node", os.path.join(HERE, "render.js"), html, out, str(W), str(H), "2"], check=True)
            os.remove(html)
            open(stamp, "w").write(h)
            from PIL import Image
            Image.open(out).resize((640, 674), Image.LANCZOS).save(os.path.join(OUTDIR, f"{key}-sm.jpg"), quality=88)
        paths[key] = out
    return paths


if __name__ == "__main__":
    import sys
    print(render_all(sys.argv[1:] or None, force=True))
