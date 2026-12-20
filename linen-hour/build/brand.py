"""Linen Hour brand sheet (3 pages)."""
import art

PALETTE = [
    ("Ink", "#2E2925", "Text, logo"),
    ("Paper", "#FBF8F3", "Page background"),
    ("Oat", "#EDE3D3", "Panels, tables"),
    ("Clay", "#B5694A", "Accent, labels, links"),
    ("Honey", "#CF9F4E", "Secondary accent"),
    ("Sage", "#8C9A80", "Secondary accent"),
    ("Dusk", "#8E6670", "Secondary accent"),
]

PRICES = [
    ("First Light Cardigan", "01", "$11"),
    ("Midday Bucket Hat", "02", "$6"),
    ("Market Hour Mesh Bag", "03", "$6"),
    ("Golden Hour Throw", "04", "$8"),
    ("Dusk Cushion Cover", "05", "$6"),
    ("The Hours: all five", "Bundle", "$28"),
]


def brand_html(CSS, PATTERNS):
    css = CSS.replace("__TITLE__", "BRAND SHEET").replace("__VERSION__", "Brand sheet · draft")
    sw = "".join(
        f'<div class="swatch"><div style="background:{h}"></div><b>{n}</b><span>{h}</span><span>{u}</span></div>'
        for n, h, u in PALETTE)
    pr = "".join(f"<tr><td>{n}</td><td class='muted'>{k}</td><td><b>{p}</b></td></tr>" for n, k, p in PRICES)
    covers = "".join(f'<div><div class="thumb"><img src="scenes/{P["key"]}-sm.jpg" alt=""></div>{P["name"]}</div>' for P in PATTERNS)
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Linen Hour — Brand sheet</title>
<style>{css}
.bcover {{ page: cover; width:8.5in; height:11in; background:#EDE3D3; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }}
.bcover .name {{ font-family:"Cormorant Garamond"; font-weight:500; font-size:66pt; margin-top:22pt; letter-spacing:0.01em; }}
.bcover .tag {{ font-family:"Cormorant Garamond"; font-style:italic; font-size:21pt; color:#7A6E63; margin-top:4pt; }}
.bcover .foot {{ position:absolute; bottom:0.6in; font-size:7.5pt; letter-spacing:0.2em; text-transform:uppercase; color:#7A6E63; }}
.swatches {{ display:grid; grid-template-columns:repeat(7, 1fr); gap:8pt; margin:6pt 0 8pt; }}
.swatch div {{ height:44pt; border-radius:4pt; border:1px solid rgba(0,0,0,.08); margin-bottom:5pt; }}
.swatch b {{ display:block; font-size:9pt; }}
.swatch span {{ display:block; font-size:7.6pt; color:#7A6E63; }}
.logos {{ display:grid; grid-template-columns:1fr 1fr; gap:12pt; margin:8pt 0 14pt; }}
.logos > div {{ border-radius:4pt; padding:16pt; display:flex; align-items:center; justify-content:center; }}
.spec {{ border-top:1px solid #DDD1C1; padding:9pt 0; display:grid; grid-template-columns:120pt 1fr; gap:10pt; align-items:baseline; }}
.spec .k {{ font-size:7pt; letter-spacing:0.16em; text-transform:uppercase; color:#B5694A; font-weight:600; }}
.two {{ display:grid; grid-template-columns:1fr 1fr; gap:18pt; }}
.wbox {{ background:#fff; border:1px solid #DDD1C1; padding:10pt 12pt; border-radius:3pt; font-size:9pt; }}
.wbox h3 {{ margin-top:0; }}
.wbox ul {{ margin:0; padding-left:13pt; }}
.wbox li {{ margin-bottom:3pt; }}
.others {{ display:flex; justify-content:space-between; gap:6pt; margin:8pt 0 0; }}
.others div {{ width:1.2in; text-align:center; font-size:7pt; letter-spacing:0.14em; text-transform:uppercase; color:#7A6E63; }}
.others svg {{ width:1.1in; height:1.1in; }}
</style></head><body>

<section class="bcover">
  {art.logo_mark(110)}
  <div class="name">Linen Hour</div>
  <div class="tag">Crochet for the quiet hour.</div>
  <div class="others" style="margin-top:46pt;width:6.4in">{covers}</div>
  <div style="font-size:7pt;letter-spacing:.2em;text-transform:uppercase;color:#7A6E63;margin-top:6pt">The Hours · collection 01</div>
  <div class="foot">Brand sheet</div>
</section>

<section class="newpage">
<span class="eyebrow">The idea</span>
<h2 class="sec">An hour that's yours</h2>
<p style="font-family:'Cormorant Garamond';font-size:15pt;line-height:1.4">Linen Hour makes crochet patterns for things you'll actually wear and use: easy cardigans, useful bags, throws for the sofa. They're designed to be made in the quiet hours you keep for yourself, and to look good for years rather than for a season.</p>
<p>The name joins two ideas. <b>Linen</b> is our signature stitch, a calm, woven texture that runs through the collection, and the natural, lived-in materials we love. <b>Hour</b> is the time you make for yourself, and the clock in our logo, whose long hand ends in a crochet hook.</p>

<h3>The logo</h3>
<div class="logos">
  <div style="background:#FBF8F3;border:1px solid #DDD1C1">{art.logo_mark(40)}<span style="font-family:'Cormorant Garamond';font-weight:600;font-size:22pt;letter-spacing:.06em;margin-left:10pt">LINEN HOUR</span></div>
  <div style="background:#2E2925">{art.logo_mark(40, color='#FBF8F3', accent='#CF9F4E')}<span style="font-family:'Cormorant Garamond';font-weight:600;font-size:22pt;letter-spacing:.06em;margin-left:10pt;color:#FBF8F3">LINEN HOUR</span></div>
</div>
<p class="small">The mark is a clock face of twelve stitches; its minute hand is a crochet hook in Clay. Use the mark alone for profile pictures and favicons. Keep clear space around it at least the width of the hook.</p>

<h3>Colour</h3>
<div class="swatches">{sw}</div>
<p class="small">Pattern covers each take one soft tint (Oat, Sage, Honey, Clay or Dusk mixed with Paper) so the collection reads as a family in a shop grid.</p>

<h3>Type</h3>
<div class="spec"><span class="k">Headings</span><span style="font-family:'Cormorant Garamond';font-size:24pt">Cormorant Garamond <i>Italic</i></span></div>
<div class="spec"><span class="k">Body &amp; labels</span><span style="font-size:11pt">Jost, regular and semibold. <span style="font-size:7.5pt;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:#B5694A">Small caps labels</span></span></div>
<p class="small">Both are free Google Fonts (SIL Open Font License), fine for commercial use and for Canva.</p>
</section>

<section class="newpage">
<span class="eyebrow">Who it's for</span>
<h2 class="sec">Talking to her</h2>
<p>She's settled into her own taste. She buys fewer, better things; she has a home she's proud of and a busy week; she crochets to slow down. She doesn't want amigurumi or a trend piece. She wants a pattern that's clear, a result that looks like it came from a good shop, and sizing that includes her. <b>We never mention age.</b> The audience shows itself through what we make, how we photograph it and how we talk.</p>
<div class="two">
<div class="wbox"><h3>Words we use</h3><ul>
<li>quiet, slow, easy, wearable, everyday</li>
<li>the one you reach for; lived in; keep for years</li>
<li>evenings, weekends, mornings, coffee, the sofa</li>
<li>natural fibres, texture, drape, warm colours</li>
<li>clear, calm instructions: "you'll", "we'd love to see"</li></ul></div>
<div class="wbox"><h3>Words we avoid</h3><ul>
<li>any age, decade or "mum/mom" language</li>
<li>"flattering", "hide", "forgiving" (bodies aren't problems)</li>
<li>"trendy", "viral", "aesthetic", "Y2K", slang</li>
<li>"so easy anyone can do it": let the skill rating say it</li>
<li>exclamation marks, more than one at a time</li></ul></div>
</div>
<h3>Photography direction</h3>
<p>Real homes and daylight. Linen, wood, ceramics, a stack of books, a coffee cup. Garments on real bodies across the size range, in natural poses (reading, pouring tea, walking to the market) rather than studio poses. Close-ups of stitch texture in every listing. Warm, slightly muted edit; no heavy filters.</p>
<h3>Shop setup</h3>
<div class="two">
<div><p><b>Shop name:</b> LinenHour (Etsy), Linen Hour (Ravelry). Check both are free before printing anything.</p>
<p><b>Shop banner line:</b> <i>Crochet patterns for the quiet hour: wearable, useful, made to keep.</i></p>
<p><b>Hashtag:</b> #linenhourmakes</p></div>
<div><table class="tbl"><thead><tr><th>Launch prices</th><th></th><th></th></tr></thead><tbody>{pr}</tbody></table>
<p class="small">The bundle is about 25% off buying all five separately. Adjust prices to your market.</p></div>
</div>
</section>
</body></html>"""
