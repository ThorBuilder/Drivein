"""Build the Linen Hour pattern PDFs, listing images and brand sheet.

    python3 build.py            # everything
Outputs go to ../output.
"""
import os, re, subprocess, sys
import art
from content import PATTERNS

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "output")
os.makedirs(OUT, exist_ok=True)

BRAND = "Linen Hour"
TAGLINE = "Crochet for the quiet hour."
COLLECTION = "The Hours"
VERSION = "v0.9 · test version"   # change to "v1.0" once the patterns are test-made
YEAR = "2026"
CONTACT = "[your shop email]"     # fill in before publishing
HASHTAG = "#linenhourmakes"

CSS = r"""
@import url("fonts/local-fonts.css");
:root { --sage:#8C9A80; --ink:#2E2925; --muted:#7A6E63; --line:#DDD1C1; --oat:#EDE3D3; --paper:#FBF8F3; --clay:#B5694A; }
@page { size: 8.5in 11in; margin: 0.75in 0.8in 0.85in 0.8in; background: #FBF8F3;
  @bottom-left { content: "LINEN HOUR  ·  __TITLE__"; font-family: Jost; font-size: 6.8pt; letter-spacing: 0.16em; color: #9a8e82; }
  @bottom-right { content: counter(page); font-family: Jost; font-size: 8pt; color: #9a8e82; }
  @top-right { content: "__VERSION__"; font-family: Jost; font-size: 6.5pt; letter-spacing: 0.08em; color: #b3a89c; }
}
@page cover { margin: 0; @bottom-left { content: none } @bottom-right { content: none } @top-right { content: none } }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { margin: 0; font-family: Jost, sans-serif; font-weight: 400; font-size: 10pt; line-height: 1.55; color: var(--ink); background: var(--paper); }
p { margin: 0 0 7pt; orphans: 2; widows: 2; }
b { font-weight: 600; }
h1, h2, h3 { font-family: "Cormorant Garamond", serif; font-weight: 500; margin: 0; }
h2.sec { font-size: 27pt; line-height: 1.05; margin: 0 0 12pt; }
.eyebrow { display: block; font-family: Jost; font-size: 7pt; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: var(--clay); margin-bottom: 6pt; }
h3 { font-size: 15.5pt; margin: 14pt 0 5pt; break-after: avoid; }
h3 .muted { font-family: Jost; font-size: 8.5pt; }
.lead { font-family: Jost; font-weight: 600; font-size: 7.6pt; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); margin: 9pt 0 4pt; break-after: avoid; }
.muted { color: var(--muted); }
.small { font-size: 8.4pt; color: var(--muted); }
.row { display: flex; gap: 8pt; align-items: flex-start; margin: 0 0 5.5pt; break-inside: avoid; }
.row p { margin: 0; flex: 1; }
.row b { color: var(--ink); margin-right: 3pt; }
.box { flex: none; display: inline-block; width: 9.5pt; height: 9.5pt; border: 1.1px solid #9C8E80; border-radius: 2pt; background: #fff; margin-top: 2.6pt; }
.box.inline { vertical-align: -1.5pt; margin: 0 5pt 0 0; }
.tally { display: flex; flex-wrap: wrap; gap: 2.6pt; margin-top: 4pt; }
.tally i { display: block; width: 7pt; height: 7pt; border: 0.9px solid #B7A999; border-radius: 1.2pt; background: #fff; }
.count { color: var(--clay); white-space: nowrap; font-size: 9pt; font-weight: 500; }
.fill { display: inline-block; width: 42pt; border-bottom: 1px solid var(--ink); }
.cap { font-size: 7.8pt; color: var(--muted); margin: 5pt 0 0; text-align: center; line-height: 1.35; }
.diagrams { align-items: start; }
.diagrams .fig { margin: 6pt 0; }
.mk { font-size: 2px; color: var(--paper); }
/* numbered steps */
ol.strip { list-style: none; display: flex; padding: 0; margin: 0 0 12pt; border: 1px solid var(--line); border-radius: 4pt; background: #fff; break-inside: avoid; }
ol.strip li { flex: 1; text-align: center; padding: 7pt 3pt 6pt; font-size: 7.6pt; letter-spacing: 0.06em; text-transform: uppercase; border-left: 1px solid var(--line); line-height: 1.25; }
ol.strip li:first-child { border-left: none; }
ol.strip li span { display: block; font-family: "Cormorant Garamond"; font-size: 17pt; font-weight: 600; color: var(--clay); line-height: 1; margin-bottom: 2pt; letter-spacing: 0; }
h3.step { display: flex; align-items: center; gap: 9pt; font-size: 20pt; margin: 20pt 0 7pt; padding-top: 10pt; border-top: 1px solid var(--line); }
.stepno { font-family: Jost; font-size: 7pt; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: #fff; background: var(--clay); padding: 3.5pt 8pt 3pt; border-radius: 10pt; }
h3.step + p, h3.step + .yours, h3.step + p + .yours { break-after: avoid; }
.row + p { break-before: avoid; }
h3.step .sub { font-style: italic; font-size: 13.5pt; color: var(--muted); }
/* per-size tables */
table.tbl.yours th, table.tbl.yours td { text-align: center; padding: 4pt 2pt; }
table.tbl.yours th.lab, table.tbl.yours td.lab { text-align: left; padding-left: 6pt; }
table.yours td.lab { font-weight: 500; width: 27%; }
table.yours thead th:not(.lab) { font-size: 8pt; letter-spacing: 0.04em; }
table.yours td { font-size: 8.6pt; line-height: 1.3; }
table.yours td .muted { font-size: 7pt; }
table.yours tbody tr:nth-child(even) td { background: rgba(237, 227, 211, 0.4); }
table.inc td.incs span { display: inline-block; margin: 0 6pt 2pt 0; white-space: nowrap; }
table.inc td.incs span::before { content: ""; display: inline-block; width: 6.5pt; height: 6.5pt; border: 0.9px solid #9C8E80; border-radius: 1.2pt; background: #fff; margin-right: 2.5pt; vertical-align: -0.5pt; }
table.stripes .box { width: 8pt; height: 8pt; margin-top: 0; vertical-align: -1pt; }
/* how-to-read box and what-if page */
.howto { border: 1px solid var(--line); border-left: 3px solid var(--sage, #8C9A80); background: #fff; padding: 10pt 14pt 5pt; margin: 14pt 0 10pt; break-inside: avoid; }
.howto ul { margin: 0; padding-left: 0; list-style: none; }
.howto li { margin-bottom: 5pt; font-size: 9pt; }
.qas { display: grid; grid-template-columns: 1fr 1fr; gap: 12pt 16pt; margin-top: 14pt; }
.qa { background: #fff; border: 1px solid var(--line); border-top: 3px solid var(--clay); padding: 10pt 12pt 9pt; break-inside: avoid; }
.qa b { display: block; font-family: "Cormorant Garamond"; font-size: 14.5pt; font-weight: 600; line-height: 1.15; margin-bottom: 5pt; }
.qa p { margin: 0; font-size: 9pt; }
.helpline { margin-top: 18pt; font-size: 9pt; color: var(--muted); text-align: center; }
/* contents on the about page */
.toc { margin-top: 2pt; }
.toc ol { list-style: none; margin: 0; padding: 0; }
.toc li { display: flex; align-items: baseline; gap: 6pt; font-size: 9pt; padding: 3.5pt 0; border-bottom: 1px dotted var(--line); }
.toc li .t { flex: 1; }
.toc li .n { font-family: "Cormorant Garamond"; font-size: 13pt; font-weight: 600; color: var(--clay); line-height: 1; }
.tip { background: var(--oat); border-left: 3px solid var(--clay); padding: 7pt 10pt; margin: 9pt 0; font-size: 9pt; break-inside: avoid; }
.tip b { color: var(--clay); }
ul.notes { margin: 0 0 6pt; padding-left: 14pt; }
ul.notes li { margin-bottom: 3pt; }
.newpage { break-before: page; }
.fig { margin: 10pt 0; text-align: center; break-inside: avoid; }
.fig svg { max-width: 100%; height: auto; }
.chart { background: #fff; border: 1px solid var(--line); padding: 10pt 8pt 6pt; }
.key { display: flex; justify-content: center; gap: 18pt; font-size: 8pt; color: var(--muted); margin-top: 4pt; }
.key span { display: inline-flex; align-items: center; gap: 4pt; }
table.tbl { width: 100%; border-collapse: collapse; font-size: 8.3pt; margin: 6pt 0 8pt; break-inside: avoid; }
table.tbl th { background: var(--oat); font-weight: 600; font-size: 6.8pt; letter-spacing: 0.12em; text-transform: uppercase; text-align: left; padding: 5pt 5pt; color: var(--ink); }
table.tbl td { padding: 4pt 5pt; border-bottom: 1px solid var(--line); vertical-align: top; }
table.abbr td:first-child { width: 13%; white-space: nowrap; }
table.abbr td:nth-child(2) { width: 19%; }
table.abbr td:last-child { width: 15%; }
table.stripes td, table.stripes th { padding: 2.4pt 4pt; font-size: 7.8pt; }
.nw { white-space: nowrap; }
.cols2 table.tbl { margin-top: 0; }
.sw { display: inline-block; width: 9pt; height: 9pt; border-radius: 2pt; vertical-align: -1pt; border: 1px solid rgba(0,0,0,.12); }
.cols2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14pt; }
.charts-row { display: flex; gap: 18pt; align-items: flex-start; margin-top: 6pt; break-inside: avoid; }
.skill { display: inline-flex; gap: 3pt; vertical-align: 0; margin-right: 4pt; }
.skill i { display: inline-block; width: 7pt; height: 7pt; border-radius: 50%; border: 1px solid var(--clay); }
.skill i.on { background: var(--clay); }

/* cover */
.cover { page: cover; width: 8.5in; height: 11in; position: relative; overflow: hidden; display: flex; flex-direction: column; align-items: center; padding: 0.6in 0.7in 0.55in; }
.cover .top { width: 100%; display: flex; justify-content: space-between; align-items: center; }
.brandline { display: flex; align-items: center; gap: 9pt; font-family: "Cormorant Garamond"; font-size: 17pt; font-weight: 600; letter-spacing: 0.06em; }
.cover .no { font-size: 7.5pt; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted); }
.arch { margin-top: 0.35in; width: 5.6in; height: 5.9in; background: var(--paper); border-radius: 2.8in 2.8in 6pt 6pt; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 0 0 1px rgba(46,41,37,0.06); }
.arch svg { width: 4.6in; height: auto; }
.arch.scene { overflow: hidden; box-shadow: 0 14px 34px rgba(46, 41, 37, 0.16); }
.arch.scene img, .side-art.scene img, .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.side-art.scene { padding: 0; overflow: hidden; width: 2.45in; height: 2.58in; margin: 0 auto 12pt; border-radius: 1.225in 1.225in 4pt 4pt; }
.thumb { width: 1.05in; height: 1.11in; border-radius: 0.525in 0.525in 3pt 3pt; overflow: hidden; margin: 0 auto 6pt; }
.cover h1 { font-size: 64pt; line-height: 1; margin-top: 0.32in; letter-spacing: 0.01em; }
.cover .kind { font-family: "Cormorant Garamond"; font-style: italic; font-size: 22pt; color: var(--muted); margin-top: 4pt; }
.cover .meta { margin-top: auto; display: flex; gap: 0; font-size: 7.6pt; letter-spacing: 0.2em; text-transform: uppercase; color: var(--ink); }
.cover .meta span + span::before { content: "·"; margin: 0 10pt; color: var(--clay); }
.cover .foot { margin-top: 9pt; font-size: 7pt; letter-spacing: 0.18em; text-transform: uppercase; color: var(--muted); }

/* about page */
.about { display: grid; grid-template-columns: 1.15fr 1fr; gap: 24pt; }
.about .intro p:first-of-type { font-family: "Cormorant Garamond"; font-size: 15pt; line-height: 1.35; }
.glance dl { margin: 0; display: grid; grid-template-columns: 70pt 1fr; gap: 6pt 10pt; font-size: 8.7pt; }
.glance dt { font-weight: 600; font-size: 7pt; letter-spacing: 0.14em; text-transform: uppercase; color: var(--clay); padding-top: 1.5pt; }
.glance dd { margin: 0; }
.glance { border-top: 1px solid var(--line); padding-top: 10pt; }
.side-art { background: var(--oat); border-radius: 120pt 120pt 4pt 4pt; padding: 26pt 12pt 14pt; text-align: center; margin-bottom: 12pt; }

/* closing page */
.closing { text-align: center; padding-top: 0.8in; }
.closing h2 { font-size: 30pt; margin-bottom: 10pt; }
.closing .lede { font-family: "Cormorant Garamond"; font-size: 15pt; max-width: 4.6in; margin: 0 auto 18pt; line-height: 1.4; }
.others { display: flex; justify-content: center; gap: 14pt; margin: 18pt 0 10pt; }
.others div { width: 1.15in; text-align: center; font-size: 7pt; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); }
.others svg { width: 1.05in; height: 1.05in; }
.legal { text-align: left; max-width: 5.6in; margin: 26pt auto 0; font-size: 8pt; color: var(--muted); border-top: 1px solid var(--line); padding-top: 12pt; }
"""


def brandline(size=30):
    return f'<div class="brandline">{art.logo_mark(size)}<span>LINEN HOUR</span></div>'


def cover(P):
    meta = "".join(f"<span>{m}</span>" for m in P["meta"])
    return f"""<section class="cover" style="background:{P['bg']}">
  <div class="top">{brandline()}<div class="no">{COLLECTION} · No.&nbsp;{P['no']}</div></div>
  <div class="arch scene"><img src="scenes/{P['key']}.jpg" alt=""></div>
  <h1>{P['name']}</h1>
  <div class="kind">{P['kind']}</div>
  <div class="meta">{meta}</div>
  <div class="foot">Crochet pattern · US terms · Digital download</div>
</section>"""


TOC_SIZING = {"cardigan": "Choose your size", "hat": "Choose your size", "bag": "Finished measurements",
              "throw": "Colours &amp; stripe sequence", "cushion": "How it goes together"}


def about(P):
    dl = "".join(f"<dt>{k}</dt><dd>{v}</dd>" for k, v in P["glance"])
    items = [(TOC_SIZING[P["key"]], "sizing"), ("Stitch guide &amp; abbreviations", "stitches"),
             ("Step-by-step instructions", "instructions"), ("What if…? Help with common problems", "whatif"),
             ("Care &amp; thank you", "closing")]
    toc = "".join(f'<li><span class="t">{t}</span><span class="n">%%PG:{k}%%</span></li>' for t, k in items)
    if P.get("glance_extra"):
        shop = f'<span class="eyebrow" style="margin-top:4pt">Yarn shopping list</span>{P["glance_extra"]}'
    else:
        shop = ("<div class=\"tip\"><b>Before you buy yarn,</b> check the size table and yarn amounts on the following pages, "
                "and make a gauge swatch. It's the single best way to make sure your finished piece fits and looks like ours.</div>")
    return f"""<section class="newpage">
<span class="eyebrow">{COLLECTION} · No. {P['no']}</span>
<h2 class="sec" style="font-size:34pt">{P['name']} <span style="font-style:italic;color:var(--muted)">{P['kind']}</span></h2>
<div class="about">
  <div class="intro"><p>{P['blurb']}</p><p>{P['blurb2']}</p>
    {shop}
  </div>
  <div><div class="side-art scene"><img src="scenes/{P['key']}-sm.jpg" alt=""></div>
    <div class="toc"><span class="eyebrow">In this pattern</span><ol>{toc}</ol></div></div>
</div>
<div class="glance"><span class="eyebrow">At a glance</span><dl>{dl}</dl></div>
</section>"""


def closing(P):
    others = "".join(
        f'<div><div class="thumb"><img src="scenes/{O["key"]}-sm.jpg" alt=""></div>{O["name"]}</div>' for O in PATTERNS if O["key"] != P["key"])
    return f"""<section class="newpage closing">
{art.logo_mark(54)}
<h2><span class="mk">@@closing@@</span>Thank you for making with us</h2>
<p class="lede">We hope {P['name']} gives you a few quiet hours. When it's finished, we'd love to see it: share it with {HASHTAG}.</p>
<p class="small"><b>Care:</b> {P['care']}</p>
<span class="eyebrow" style="margin-top:22pt">Also in {COLLECTION}</span>
<div class="others">{others}</div>
<div class="legal">
<p><b>Questions?</b> Contact us at {CONTACT}. We're happy to help with any part of this pattern.</p>
<p><b>Copyright.</b> © {YEAR} {BRAND}. This pattern and its photographs and illustrations are for your personal use. Please don't copy, share, resell or publish the pattern or any part of it. You're welcome to sell finished items you've made from it in small quantities, made by hand by you; please credit {BRAND} as the designer.</p>
<p>{BRAND} · {VERSION}</p>
</div>
</section>"""


def pattern_html(P):
    title = f"{P['name']} {P['kind']}".upper()
    css = CSS.replace("__TITLE__", title).replace("__VERSION__", VERSION)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>{BRAND} — {P['name']} {P['kind']}</title><style>{css}</style></head><body>
{cover(P)}
{about(P)}
<section class="newpage">{P['sizing']}</section>
<section class="newpage">{P['stitches']}</section>
<section class="newpage">{P['instructions']}</section>
<section class="newpage">{P['whatif']}
<p class="helpline">Still stuck? Email us at {CONTACT} with a photo of your work and the row you're on. We'll help you sort it out.</p></section>
{closing(P)}
</body></html>"""


def listing_html(P):
    meta = "".join(f"<span>{m}</span>" for m in P["meta"])
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
@import url("fonts/local-fonts.css");
body {{ margin:0; width:1000px; height:1000px; background:{P['bg']}; font-family:Jost; color:#2E2925; display:flex; flex-direction:column; align-items:center; overflow:hidden; }}
.top {{ width:100%; display:flex; justify-content:space-between; align-items:center; padding:46px 56px 0; box-sizing:border-box; }}
.brandline {{ display:flex; align-items:center; gap:12px; font-family:"Cormorant Garamond"; font-size:30px; font-weight:600; letter-spacing:0.06em; }}
.tag {{ font-size:15px; letter-spacing:0.22em; text-transform:uppercase; background:#2E2925; color:#FBF8F3; padding:10px 16px; border-radius:3px; }}
.arch {{ margin-top:26px; width:552px; height:582px; border-radius:276px 276px 10px 10px; overflow:hidden; box-shadow:0 16px 40px rgba(46,41,37,.18); }}
.arch img {{ width:100%; height:100%; object-fit:cover; display:block; }}
h1 {{ font-family:"Cormorant Garamond"; font-weight:500; font-size:80px; line-height:1; margin:24px 0 0; }}
.kind {{ font-family:"Cormorant Garamond"; font-style:italic; font-size:34px; color:#7A6E63; margin-top:6px; }}
.meta {{ margin-top:16px; font-size:15px; letter-spacing:0.2em; text-transform:uppercase; }}
.meta span + span::before {{ content:"·"; margin:0 14px; color:#B5694A; }}
</style></head><body>
<div class="top"><div class="brandline">{art.logo_mark(44)}<span>LINEN HOUR</span></div><div class="tag">PDF pattern</div></div>
<div class="arch"><img src="scenes/{P['key']}.jpg" alt=""></div>
<h1>{P['name']}</h1><div class="kind">{P['kind']} · crochet pattern</div>
<div class="meta">{meta}</div>
</body></html>"""


def render(html, out, *size):
    path = os.path.join(HERE, "_tmp_" + os.path.basename(out) + ".html")
    open(path, "w").write(html)
    subprocess.run(["node", os.path.join(HERE, "render.js"), path, out, *map(str, size)], check=True)
    os.remove(path)


def marker_pages(pdf):
    """{marker: printed page number} from the invisible @@key@@ markers."""
    from pypdf import PdfReader
    found = {}
    for i, page in enumerate(PdfReader(pdf).pages, start=1):
        for k in re.findall(r"@@(\w+)@@", (page.extract_text() or "").replace(" ", "")):
            found.setdefault(k, i)
    return found


def render_pattern(P, out):
    """Two passes: render with markers, read where each section landed, then fill in the contents."""
    html = pattern_html(P)
    render(re.sub(r"%%PG:\w+%%", "00", html), out)
    pages = marker_pages(out)
    keys = set(re.findall(r"%%PG:(\w+)%%", html))
    missing = keys - set(pages)
    assert not missing, f"markers not found for {P['key']}: {missing}"
    html = re.sub(r"%%PG:(\w+)%%", lambda m: str(pages[m.group(1)]), html)
    html = re.sub(r'<span class="mk">@@\w+@@</span>', "", html)
    render(html, out)
    return pages


def main():
    import brand, scenes
    scenes.render_all()
    for P in PATTERNS:
        slug = f"{P['no']}-{P['name'].lower().replace(' ', '-')}-{P['kind'].lower().replace(' ', '-')}"
        pages = render_pattern(P, os.path.join(OUT, f"LinenHour-{slug}.pdf"))
        print("  contents:", pages)
        render(listing_html(P), os.path.join(OUT, "images", f"listing-{slug}.png"), 1000, 1000, 2)
        print("built", slug)
    render(brand.brand_html(CSS, PATTERNS), os.path.join(OUT, "LinenHour-brand-sheet.pdf"))
    print("built brand sheet")


if __name__ == "__main__":
    os.makedirs(os.path.join(OUT, "images"), exist_ok=True)
    main()
