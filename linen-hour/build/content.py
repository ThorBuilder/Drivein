"""Pattern text for The Hours collection. Every number comes from calc.py.

Layout aids used throughout, so a maker can follow along easily:
  * "Your numbers" tables: one column per size, found once and highlighted
  * a tick box beside every row/round, and a strip of small boxes for ranges
  * numbered steps, with a step strip at the start of the instructions
  * plain-words abbreviations, technique drawings and a "What if…?" page
"""
import re
import art
from calc import card, HAT, BAG, THROW, cush, inch, yd, per10

# ------------------------------------------------------------------ helpers
def f1(x):
    v = round(x * 2) / 2
    return f"{v:g}"

def S(vals):
    """'a (b, c)' multi-size string, used only where there are 2–3 sizes."""
    vals = [str(v) for v in vals]
    if len(set(vals)) == 1:
        return vals[0]
    return f"{vals[0]} ({', '.join(vals[1:])})"

def cmin(v):
    return f"{f1(v)}&nbsp;cm<br><span class='muted'>{inch(v)}&nbsp;in</span>"

def cnt(txt):
    return f' <span class="count">{txt}</span>'

def row(label, text, count=None):
    """A row/round with a tick box. Ranges ('Rows 3–42') get one small box per row."""
    tally = ""
    m = re.match(r"(?:Rows|Rnds) (\d+)–(\d+)$", label)
    if m:
        n = int(m.group(2)) - int(m.group(1)) + 1
        if n <= 64:
            tally = '<span class="tally">' + "<i></i>" * n + "</span>"
    return (f'<div class="row"><span class="box"></span><p><b>{label}</b> {text}'
            f'{cnt(count) if count else ""}{tally}</p></div>')

def tip(title, body):
    return f'<div class="tip"><b>{title}</b> {body}</div>'

def skill(level, label):
    dots = "".join(f'<i class="{"on" if k < level else ""}"></i>' for k in range(4))
    return f'<span class="skill">{dots}</span> {label}'

def numbers(sizes, rows, title="Your numbers"):
    """Per-size table. rows: [(label, [values])]."""
    head = "".join(f"<th>{s}</th>" for s in sizes)
    body = "".join(
        f"<tr><td class='lab'>{lab}</td>" + "".join(f"<td>{v}</td>" for v in vals) + "</tr>"
        for lab, vals in rows)
    return (f'<table class="tbl yours"><thead><tr><th class="lab">{title}</th>{head}</tr></thead>'
            f"<tbody>{body}</tbody></table>")

def step(n, title, sub=""):
    s = f' <span class="sub">{sub}</span>' if sub else ""
    return f'<h3 class="step"><span class="stepno">Step {n}</span>{title}{s}</h3>'

def steps_strip(names):
    items = "".join(f'<li><span>{i}</span>{n}</li>' for i, n in enumerate(names, start=1))
    return f'<ol class="strip">{items}</ol>'

def whatif(items):
    qa = "".join(f'<div class="qa"><b>{q}</b><p>{a}</p></div>' for q, a in items)
    return (f'<h2 class="sec">{mk("whatif")}<span class="eyebrow">Help</span>What if…?</h2>'
            f'<p>Most problems show up in the first few rows, and almost all of them come down to stitch count or hook size. Here are the ones we hear about most.</p>'
            f'<div class="qas">{qa}</div>')

def mk(key):
    """invisible page marker, removed in the second build pass."""
    return f'<span class="mk">@@{key}@@</span>'

ABBR = [
    ("beg", "beginning", "The start of the row or round.", ""),
    ("blo", "back loop only", "Put your hook under the back loop only, the strand furthest from you. See the drawing.", ""),
    ("CC", "contrast colour", "The second, accent colour.", ""),
    ("ch", "chain", "Yarn over and pull through the loop on your hook.", ""),
    ("ch-sp", "chain space", "The gap under a chain from the row below. Put your hook into the gap, not into the chain itself.", ""),
    ("dc", "double crochet", "Yarn over, insert hook, pull up a loop (3 loops on hook). Yarn over, pull through 2. Yarn over, pull through the last 2.", "treble (tr)"),
    ("inc", "increase", "Work 2 stitches into the same stitch.", ""),
    ("MC", "main colour", "The colour you use most.", ""),
    ("rep", "repeat", "Work the same steps again.", ""),
    ("rnd(s)", "round(s)", "One complete circle of stitches.", ""),
    ("RS", "right side", "The side that will show.", ""),
    ("sc", "single crochet", "Insert hook, pull up a loop (2 loops on hook). Yarn over, pull through both.", "double crochet (dc)"),
    ("sk", "skip", "Leave that stitch empty and move on to the next one.", "miss"),
    ("sl st", "slip stitch", "Insert hook, yarn over, and pull the loop through the stitch and the loop on your hook in one go.", ""),
    ("sp(s)", "space(s)", "The gap(s) between or under stitches.", ""),
    ("st(s)", "stitch(es)", "", ""),
    ("WS", "wrong side", "The side that will be on the inside.", ""),
]

def abbr_table(keys):
    rows = "".join(
        f"<tr><td><b>{k}</b></td><td>{full}</td><td>{how}</td><td class='muted'>{uk or '—'}</td></tr>"
        for k, full, how, uk in ABBR if k in keys)
    return ('<table class="tbl abbr"><thead><tr><th>Abbreviation</th><th>Meaning</th><th>How to do it</th><th>UK name</th></tr></thead>'
            f"<tbody>{rows}</tbody></table>")

def how_to_read(multi_size):
    size_line = ("<li><b>Your numbers tables.</b> Wherever a step needs a number for your size, there's a small table. Find your size's column and highlight it in every table before you start.</li>"
                 if multi_size else "")
    return f"""<div class="howto"><span class="eyebrow">How to read this pattern</span><ul>
{size_line}
<li><span class="box inline"></span><b>Tick boxes.</b> Tick each row or round as you finish it, so you always know where you are. A row of small boxes means a range of rows: tick one per row.</li>
<li><b><span class="count">[9 sc]</span> Stitch counts</b> at the end of a row tell you how many stitches you should have. Count often. It's the quickest way to catch a mistake.</li>
<li><b>*</b> Work the part after the star, then repeat it as many times as the instructions say.</li>
<li><b>( )</b> Work everything inside the brackets into the same stitch or space.</li>
<li><b>US terms.</b> This pattern uses US crochet terms. The UK name for each stitch is in the table.</li>
</ul></div>"""


# =================================================================== CARDIGAN
def cardigan():
    c = card
    sizes = [x["size"] for x in c]
    free = [x["front"] - x["shoulder"] for x in c]
    edge_pick = [9 + 1 + round(x["body_rows"] * 0.8) for x in c]
    ease_lo = round(min(x["finished_bust"] - x["bust"][1] for x in c))
    ease_hi = round(max(x["finished_bust"] - x["bust"][0] for x in c))
    meas_rows = [
        ("To fit bust", [f'{x["bust"][0]:g}–{x["bust"][1]:g}<br><span class="muted">{inch(x["bust"][0])}–{inch(x["bust"][1])}</span>' for x in c]),
        ("A&nbsp; Finished bust", [cmin(x["finished_bust"]) for x in c]),
        ("B&nbsp; Back width", [cmin(x["back_cm"]) for x in c]),
        ("C&nbsp; Front width", [cmin(x["front_cm"]) for x in c]),
        ("D&nbsp; Length", [cmin(x["length"]) for x in c]),
        ("E&nbsp; Back neck", [cmin(x["neck_cm"]) for x in c]),
        ("F&nbsp; Shoulder seam", [cmin(x["shoulder_cm"]) for x in c]),
        ("G&nbsp; Armhole depth", [cmin(x["arm"]) for x in c]),
        ("H&nbsp; Sleeve top width", [cmin(x["top_cm"]) for x in c]),
        ("I&nbsp; Cuff width", [cmin(x["cuff_cm"]) for x in c]),
        ("J&nbsp; Sleeve length", [cmin(x["sleeve_len"]) for x in c]),
    ]
    yarn_rows = [("Yarn, approx.", [f"{x['metres']}&nbsp;m<br><span class='muted'>{x['yards']}&nbsp;yd</span>" for x in c]),
                 ("100&nbsp;g skeins", [x["skeins"] for x in c])]
    inc_rows = "".join(
        f"<tr><td><b>{x['size']}</b></td><td class='incs'>{' '.join(f'<span>{r}</span>' for r in x['inc_rows'])}</td>"
        f"<td>{x['top']}</td></tr>" for x in c)
    inc_table = ('<table class="tbl inc"><thead><tr><th>Size</th><th>Work an Inc Row on these rows (tick them off)</th>'
                 '<th>Sts at the end</th></tr></thead>'
                 f"<tbody>{inc_rows}</tbody></table>")

    P = {"key": "cardigan", "name": "First Light", "kind": "Cardigan", "no": "01", "bg": "#EDE3D3"}
    P["art"] = art.cardigan(w=430)
    P["art_small"] = art.cardigan(w=150, uid="cards")
    P["meta"] = ["Sizes XS–5X", "DK weight", "Linen stitch"]
    P["blurb"] = ("The cardigan you pull on over a T-shirt on the first cool morning, then forget to take off. "
                  "First Light is boxy and relaxed, in our signature linen stitch: a woven-looking fabric "
                  "that drapes softly and never looks too lacy or too heavy.")
    P["blurb2"] = ("It's made from five simple rectangles, so there's no tricky shaping. Deep ribbed hems and cuffs, "
                   "dropped shoulders and a soft front band that folds into a gentle collar. Wear it open, "
                   "belt it, push the sleeves up. It's meant to be lived in.")
    P["glance"] = [
        ("Skill level", skill(3, "Intermediate. You'll need to be comfortable with sc, counting stitches and sewing pieces together.")),
        ("Sizes", "XS, S, M, L, XL, 2X, 3X, 4X, 5X. See the size table for finished measurements."),
        ("Fit", f"Oversized and boxy, with about {ease_lo:g}–{ease_hi:g}&nbsp;cm ({inch(ease_lo)}–{inch(ease_hi)}&nbsp;in) of room at the bust. The fronts meet at the centre; it's designed to be worn open."),
        ("Yarn", "DK weight (CYC 3, light), approx. 230&nbsp;m / 250&nbsp;yd per 100&nbsp;g. A wool–cotton or merino–cotton blend gives the best drape."),
        ("Hooks", "4.5&nbsp;mm (US 7) for the ribbing and band; 5.0&nbsp;mm (US H-8) for the body and sleeves, or the sizes you need to match gauge."),
        ("Notions", "6 stitch markers, tapestry needle, blocking pins, tape measure."),
        ("Gauge", "20 sts and 22 rows = 10&nbsp;cm / 4&nbsp;in in linen stitch with the 5.0&nbsp;mm hook, after blocking. Every sc and every ch-1 counts as one stitch."),
        ("Time", "A few weeks of relaxed evenings."),
    ]
    P["steps"] = ["Back", "Fronts", "Sleeves", "Block", "Sew together", "Front band", "Finish"]
    P["sizing"] = f"""
<h2 class="sec">{mk('sizing')}<span class="eyebrow">Sizing</span>Choose your size</h2>
<div class="cols2 measure">
<div><h3 style="margin-top:0">How to measure</h3>
<p>Wear a thin top. Wrap a soft tape measure around the fullest part of your bust, keeping it level all the way round your back. Hold it snug but not tight.</p></div>
<div><h3 style="margin-top:0">Which size?</h3>
<p>Choose the size whose <b>To fit bust</b> range includes your measurement. For example, if you measure 94&nbsp;cm / 37&nbsp;in, choose <b>M</b>. The roomy fit is already built in, so don't size up. For a closer fit, choose one size smaller.</p></div>
</div>
{numbers(sizes, meas_rows, "cm / in")}
<p class="small">The letters match the drawing below. Lengths are measured flat, after blocking.</p>
<div class="fig">{art.schematic_cardigan(600)}</div>
<h3>How much yarn?</h3>
{numbers(sizes, yarn_rows, "Size")}
<p class="small">These are estimates for a DK yarn with about 230&nbsp;m per 100&nbsp;g, and include a little extra for your swatch and seams. If you're unsure, buy one more skein. It's better than running short in a different dye lot.</p>
"""
    P["stitches"] = f"""
<h2 class="sec">{mk('stitches')}<span class="eyebrow">Stitch guide</span>Linen stitch</h2>
<p>Linen stitch alternates single crochets and chains, shifted one stitch along on every row. It makes a dense, woven-looking fabric that looks the same on both sides. It's always worked over an <b>odd</b> number of stitches, and <b>every sc and every ch-1 counts as one stitch</b> when you count.</p>
{row("Row A", "Ch 1 (this doesn't count as a stitch, here and throughout), sc in first sc, *ch 1, sk next st, sc in next st; rep from * to end, turn.")}
{row("Row B", "Ch 1, sc in first sc, sc in next ch-1 sp, *ch 1, sk next sc, sc in next ch-1 sp; rep from * to last st, sc in last sc, turn.")}
<p>Repeat Rows A and B. In plain words: on every row, you put a sc into each chain space and make a chain over each sc. There's an extra sc at each end to keep the edges straight.</p>
{row("Inc Row", "(used on the sleeves, in place of a Row A) Ch 1, (sc, ch 1, sc) in first sc, *ch 1, sk next st, sc in next st; rep from * to last 2 sts, ch 1, sk next st, (sc, ch 1, sc) in last sc, turn.", "[4 sts added]")}
<div class="cols2 diagrams">
<div class="fig chart">{art.chart_linen(11, 4, 320)}{art.chart_key([("ch", "chain"), ("sc", "single crochet")])}<p class="cap">Linen stitch chart. Read odd rows right to left, even rows left to right.</p></div>
<div class="fig chart">{art.diagram_chsp(300)}<p class="cap">Working into a ch-1 space: put your hook <i>under</i> the chain, not into it.</p></div>
</div>
<h3>Ribbing</h3>
<p>All the ribbing is single crochet worked into the back loop only (sc blo). It's made sideways first, as a long strip. Then you turn it on its side and work the body stitches into the ends of its rows.</p>
<div class="cols2 diagrams">
<div class="fig chart">{art.diagram_blo(300)}<p class="cap">Back loop only.</p></div>
<div class="fig chart">{art.diagram_row_ends(300)}<p class="cap">Working into the row ends of the rib.</p></div>
</div>
<h3>Make a gauge swatch first</h3>
<p>With the 5.0&nbsp;mm hook, ch 32. <b>Row 1:</b> Sc in 2nd ch from hook, *ch 1, sk next ch, sc in next ch; rep from * to end, turn (31 sts). Then work Rows B and A alternately until you have 30 rows. Wash or steam the swatch, let it dry flat, then count the stitches in 10&nbsp;cm / 4&nbsp;in across the middle.</p>
<p><b>More than 20 stitches?</b> Your cardigan would come out too small: try a 5.5&nbsp;mm hook. <b>Fewer than 20?</b> It would come out too big: try a 4.5&nbsp;mm hook.</p>
{how_to_read(True)}
<h3>Abbreviations</h3>
{abbr_table({'beg','blo','ch','ch-sp','inc','rep','RS','sc','sk','sl st','sp(s)','st(s)','WS'})}
"""
    back_nums = numbers(sizes, [
        ("Rib rows = body stitches", [x["back"] for x in c]),
        ("Length to work (D)", [cmin(x["length"]) for x in c]),
        ("Rows of linen stitch, about", [x["body_rows"] for x in c]),
    ])
    front_nums = numbers(sizes, [
        ("Rib rows = front stitches", [x["front"] for x in c]),
    ])
    sleeve_nums = numbers(sizes, [
        ("Cuff rows = sleeve stitches", [x["cuff"] for x in c]),
        ("Stitches after Row 3", [x["cuff"] + 4 for x in c]),
        ("Sleeve length to work (J)", [cmin(x["sleeve_len"]) for x in c]),
        ("Rows of linen stitch, about", [x["sleeve_rows"] for x in c]),
    ])
    sew_nums = numbers(sizes, [
        ("Shoulder seam: stitches to sew", [x["shoulder"] for x in c]),
        ("Shoulder seam: length (F)", [cmin(x["shoulder_cm"]) for x in c]),
        ("Front stitches left open", free),
        ("Back neck stitches left open", [x["neck"] for x in c]),
        ("Armhole marker below shoulder (G)", [cmin(x["arm"]) for x in c]),
    ])
    band_nums = numbers(sizes, [
        ("Along each front edge, about", edge_pick),
        ("Along the open top of each front", free),
        ("Across the back neck", [x["neck"] for x in c]),
    ])
    P["instructions"] = f"""
<h2 class="sec">{mk('instructions')}<span class="eyebrow">Instructions</span>Making First Light</h2>
{steps_strip(P['steps'])}
<ul class="notes">
<li>The cardigan is five flat pieces (a back, two fronts and two sleeves) sewn together, then finished with a front band.</li>
<li>Linen stitch looks the same on both sides, so you make both fronts exactly the same. They only become left and right when you sew them on.</li>
<li>Measure your pieces flat, without stretching them.</li>
</ul>

{step(1, "Back")}
{back_nums}
<p class="lead">Hem rib</p>
<p>With the 4.5&nbsp;mm hook, ch 10.</p>
{row("Row 1", "Sc in 2nd ch from hook and in each ch across, turn.", "[9 sc]")}
{row("Row 2", "Ch 1, sc blo in each st across, turn.", "[9 sc]")}
<p>Repeat Row 2 until you have the number of <b>rib rows</b> for your size, counting Row 1. Don't fasten off.</p>
<p class="lead">Body</p>
<p>Change to the 5.0&nbsp;mm hook. Turn the rib on its side so you're working along one long edge, into the ends of the rows.</p>
{row("Set-up row", "Ch 1, work 1 sc into the end of each rib row across, turn.", "[1 sc for every rib row]")}
{row("Row 1", "Work Row A: ch 1, sc in first sc, *ch 1, sk next st, sc in next st; rep from * to end, turn.")}
{row("Row 2", "Work Row B: ch 1, sc in first sc, sc in next ch-1 sp, *ch 1, sk next sc, sc in next ch-1 sp; rep from * to last st, sc in last sc, turn.")}
<p>Repeat Rows 1 and 2 until the back measures the <b>length</b> for your size from the bottom edge of the rib, ending with a Row 2. Count your rows and write the number here: <span class="fill"></span> rows. Fasten off.</p>

{step(2, "Fronts", "make 2 the same")}
{front_nums}
<p>With the 4.5&nbsp;mm hook, ch 10 and work Rows 1 and 2 of the hem rib as for the back. Repeat Row 2 until you have the number of <b>rib rows</b> for your size.</p>
<p>Change to the 5.0&nbsp;mm hook.</p>
{row("Set-up row", "Ch 1, work 1 sc into the end of each rib row across, turn.", "[1 sc for every rib row]")}
<p>Work Rows 1 and 2 as for the back until you have exactly the same number of rows as your back piece, ending with a Row 2. Fasten off.</p>
<p>Make a second front the same way.</p>

{step(3, "Sleeves", "make 2")}
{sleeve_nums}
<p class="lead">Cuff</p>
<p>With the 4.5&nbsp;mm hook, ch 10 and work Rows 1 and 2 of the hem rib. Repeat Row 2 until you have the number of <b>cuff rows</b> for your size. Don't fasten off.</p>
<p class="lead">Sleeve</p>
<p>Change to the 5.0&nbsp;mm hook.</p>
{row("Set-up row", "Ch 1, work 1 sc into the end of each rib row across, turn.", "[1 sc for every rib row]")}
{row("Row 1", "Row A.")}
{row("Row 2", "Row B.")}
{row("Row 3", "Inc Row.", "[4 sts added]")}
<p>Carry on in linen stitch: Row B on even-numbered rows and Row A on odd-numbered rows. On the rows listed for your size below, work an <b>Inc Row</b> instead of a Row A. Hang a marker on each Inc Row as you go. (Row 3 is the first one.)</p>
{inc_table}
<p>After the last increase, keep working Rows A and B without increasing until the sleeve measures the <b>sleeve length</b> for your size from the bottom of the cuff, ending with a Row B. Fasten off. Make a second sleeve the same way.</p>

{step(4, "Block")}
<p>Wash or steam every piece, then pin it flat to the measurements in the size table and let it dry completely. Linen stitch evens out beautifully and the ribbing relaxes, so don't skip this step. Your pieces will be much easier to sew.</p>

{step(5, "Sew together")}
{sew_nums}
<p class="lead">Shoulders</p>
<p>Lay the back flat. Place one front on top, lining up the top edges and the outer (armhole) edges. Starting at the armhole edge, sew the top edges together for the number of <b>shoulder seam stitches</b> for your size. Leave the rest of the front's top edge open. Repeat with the second front on the other side. The open stitches at the back and the open top of each front form the neckline.</p>
<p class="lead">Sleeves</p>
<p>On each side, hang a marker on the side edges of the back and front at the <b>armhole marker</b> distance below the shoulder seam. Fold a sleeve in half to find the middle of its top edge and pin it to the shoulder seam. Sew the sleeve's top edge to the body between the markers. Repeat with the other sleeve.</p>
<p class="lead">Side and sleeve seams</p>
<p>Fold the cardigan at the shoulders with right sides together. Sew each side seam from the hem up to the marker, then carry straight on down the underarm to the cuff. Mattress stitch gives the neatest finish; whip stitch or a sl st seam work too.</p>

{step(6, "Front band")}
{band_nums}
<p>With the 4.5&nbsp;mm hook and the outside of the cardigan facing you, join the yarn at the bottom corner of the right front.</p>
{row("Row 1", "Ch 1. Working up the front edge: sc in each of the 9 rib stitches, then about 4 sc for every 5 row ends. Work 3 sc in the top corner. Sc in each open stitch along the top of the front, across the back neck, and along the open top of the other front. Work 3 sc in the next corner, then sc down the other front edge with the same number of stitches as the first. Turn.")}
{row("Rows 2–7", "Ch 1, sc blo in each st to the middle st of the corner, 3 sc blo in that middle st, sc blo in each st to the middle st of the next corner, 3 sc blo in that middle st, sc blo in each st to end, turn.")}
<p>The band is about 3.5&nbsp;cm / 1⅜&nbsp;in wide. Fasten off.</p>
{tip("Getting the band right:", "it should lie flat, without rippling or pulling. If it ripples, pull out Row 1 and pick up fewer stitches. If it pulls the fronts shorter, pick up more. Having the same number of stitches on both fronts matters more than hitting an exact number.")}

{step(7, "Finish")}
<p>Weave in all the ends along the seams. Give the band and seams a light steam so they settle. Then put it on.</p>
"""
    P["whatif"] = whatif([
        ("My edges are wavy or slanting.", "Check the first and last stitch of every row. In linen stitch, every row starts and ends with a sc worked into the edge sc. Row B also has a sc in the first chain space, so the start of a Row B has two sc side by side."),
        ("My stitch count keeps changing.", "Count in pairs (one sc plus one ch-1). On a Row A you should end with a sc. If you end with a chain, you've skipped a space somewhere. Place a marker every 20 stitches to make counting easier."),
        ("My pieces come out wider than the size table.", "Your gauge is looser than ours. Measure your swatch again after washing it. If it's still more than about half a stitch out, start again with a hook one size smaller."),
        ("The rib ripples where I picked up the stitches.", "You've picked up too many stitches for your rib. Work one sc into each rib row, never two. Small ripples usually disappear when you block."),
        ("My sleeves are too long or too short.", "Change the number of plain rows after the last increase. Every 2 rows adds or removes about 1&nbsp;cm / ⅜&nbsp;in. Try a sleeve against your arm before you sew."),
        ("I'm between two sizes.", "Go by the finished measurements, not just the size names. The finished bust is very roomy, so the smaller size usually looks right."),
    ])
    P["care"] = "Hand wash cool or use a wool cycle, depending on your yarn. Gently press out water, roll in a towel and dry flat. Don't hang it to dry: linen stitch grows when wet."
    return P


# =================================================================== CIRCLES
def _n(k, word="next"):
    return f"{word} st" if k == 1 else f"{word} {k} sts"

def hat_round_text(n):
    """Crown/base round n (n>=2) of a flat sc circle, 6 incs, staggered."""
    k = n - 2
    total = 6 * (k + 2)
    if n == 2:
        return "Ch 1, 2 sc in each st around, join.", total
    if n % 2 == 1:
        return (f"Ch 1, *sc in {_n(k)}, 2 sc in next st; rep from * around, join.", total)
    a = k // 2
    b = k - a
    first = f"sc in {_n(a)}, " if a else ""
    last = f", sc in {_n(b, 'last')}" if b else ""
    return (f"Ch 1, {first}2 sc in next st, *sc in {_n(k)}, 2 sc in next st; rep from * 4 more times{last}, join.", total)

def check_hat_round(n):
    k = n - 2
    prev = 6 * (k + 1)
    if n == 2 or n % 2 == 1:
        return
    a = k // 2; b = k - a
    assert a + 1 + 5 * (k + 1) + b == prev
    assert a + 2 + 5 * (k + 2) + b == 6 * (k + 2)

def circle_rounds(upto, start=2):
    out = []
    for n in range(start, upto + 1):
        check_hat_round(n)
        txt, tot = hat_round_text(n)
        out.append(row(f"Rnd {n}", txt, f"[{tot} sts]"))
    return "".join(out)


# =================================================================== BUCKET HAT
def hat():
    h = HAT
    sizes = [x["size"] for x in h]
    P = {"key": "hat", "name": "Midday", "kind": "Bucket Hat", "no": "02", "bg": "#E3E6DA"}
    P["art"] = art.bucket_hat(w=430)
    P["art_small"] = art.bucket_hat(w=150, uid="hats")
    P["meta"] = ["Sizes S–L", "Worsted cotton", "Single crochet"]
    P["blurb"] = ("A soft, slightly slouchy bucket hat for markets, gardens and long lunches outside. "
                  "Midday is worked from the top down in single crochet, with a crisp ridge where the crown meets the sides "
                  "and a brim that tips gently down to shade your eyes.")
    P["blurb2"] = ("It's an easy make with no seams. Make one in cotton for summer, "
                   "or a wool blend when the weather turns.")
    P["glance"] = [
        ("Skill level", skill(1, "Easy. Rounds of single crochet with simple increases.")),
        ("Sizes", "S, M, L. Hat circumference 52.5, 56, 60&nbsp;cm / 20¾, 22, 23½&nbsp;in."),
        ("Fits head", "S: 51–54&nbsp;cm / 20–21¼&nbsp;in. M: 55–57&nbsp;cm / 21¾–22½&nbsp;in. L: 58–61&nbsp;cm / 22¾–24&nbsp;in."),
        ("Yarn", f"Worsted / aran weight cotton (CYC 4), approx. 170–180&nbsp;m per 100&nbsp;g. About {', '.join(str(x['metres']) for x in h)}&nbsp;m ({', '.join(str(x['yards']) for x in h)}&nbsp;yd) for S, M, L: 2 skeins in every size."),
        ("Hook", "4.0&nbsp;mm (US G-6). A smaller hook than the yarn label suggests gives the hat its shape."),
        ("Notions", "Stitch marker, tapestry needle. Optional: spray starch for a firmer brim."),
        ("Gauge", "16 sc and 18 rows = 10&nbsp;cm / 4&nbsp;in. Easier: check the crown as you go. See Step 1."),
        ("Time", "One or two evenings."),
    ]
    P["steps"] = ["Crown", "Sides", "Brim", "Finish"]
    meas = numbers(sizes, [
        ("Fits head", [x["fits"].replace(" / ", "<br><span class='muted'>") + "</span>" for x in h]),
        ("D&nbsp; Hat circumference", [cmin(x["circ"]) for x in h]),
        ("A&nbsp; Crown, across", [cmin(x["crown_d"]) for x in h]),
        ("B&nbsp; Side depth", [cmin(x["side_cm"]) for x in h]),
        ("C&nbsp; Brim depth", [cmin(x["brim_cm"]) for x in h]),
        ("Yarn, approx.", [f"{x['metres']}&nbsp;m<br><span class='muted'>{x['yards']}&nbsp;yd</span>" for x in h]),
    ], "cm / in")
    P["sizing"] = f"""
<h2 class="sec">{mk('sizing')}<span class="eyebrow">Sizing</span>Choose your size</h2>
<p><b>How to measure:</b> wrap a soft tape measure around your head just above your ears and across the middle of your forehead, where you'd like the hat to sit. Choose the size whose range includes your measurement. Cotton doesn't stretch much, so if you're between sizes, choose the larger one.</p>
{meas}
<div class="fig">{art.schematic_hat(480)}</div>
"""
    P["stitches"] = f"""
<h2 class="sec">{mk('stitches')}<span class="eyebrow">Stitch guide</span>Techniques</h2>
<h3>Magic ring</h3>
<p>Wrap the yarn twice around two fingers to make a loop. Put your hook through the loop, pull up a loop and ch 1. Work the first round of stitches into the ring, then pull the tail to close the centre tight. <b>Prefer something simpler?</b> Ch 2 and work the first round into the 2nd chain from your hook.</p>
<h3>Joined rounds</h3>
<p>Each round starts with ch 1, which doesn't count as a stitch, and ends with a sl st into the first sc. That's what "join" means. Put a marker in the first sc of every round and move it up as you go, so you always know where the round starts.</p>
<h3>Back loop only (sc blo)</h3>
<p>Used just once, on the first round of the sides. Working into the back loop only leaves a neat ridge that gives the crown a crisp edge.</p>
<div class="fig chart" style="max-width:320px;margin:8pt auto">{art.diagram_blo(300)}</div>
<h3>Staggered increases</h3>
<p>On every other round, the increases are shifted half a step along so they don't line up into corners. That's why some rounds start with a few plain sc. Just follow each round as written.</p>
{how_to_read(True)}
<h3>Abbreviations</h3>
{abbr_table({'blo','ch','inc','rep','rnd(s)','sc','sl st','st(s)'})}
"""
    b = S([x["base"] for x in h])
    hat_nums = numbers(sizes, [
        ("Last crown round", [x["crown_rnds"] for x in h]),
        ("Stitches after the crown", [x["base"] for x in h]),
        ("Crown, across", [cmin(x["crown_d"]) for x in h]),
        ("Side depth from the ridge", [cmin(x["side_cm"]) for x in h]),
        ("Side rounds after the ridge, about", [x["side_rnds"] - 1 for x in h]),
    ])
    P["instructions"] = f"""
<h2 class="sec">{mk('instructions')}<span class="eyebrow">Instructions</span>Making Midday</h2>
{steps_strip(P['steps'])}
<ul class="notes">
<li>The hat is worked from the top down in joined rounds: crown, then sides, then brim. The right side faces you the whole time, so you never turn your work.</li>
<li>Where numbers differ by size, they're written S (M, L), and you'll also find them in the table below.</li>
</ul>
{hat_nums}
{step(1, "Crown")}
{row("Rnd 1", "Make a magic ring, ch 1, work 6 sc into the ring, join.", "[6 sts]")}
{circle_rounds(14)}
<p class="lead">Sizes M and L only</p>
{circle_rounds(15, 15)}
<p class="lead">Size L only</p>
{circle_rounds(16, 16)}
{tip("Check your crown now.", f"You should have {b} stitches, and the crown should lie flat and measure about 16.5 (18, 19)&nbsp;cm / 6½ (7, 7½)&nbsp;in across. If it curls up like a bowl, start again with a bigger hook. If it ripples, use a smaller hook.")}
{step(2, "Sides")}
{row("Ridge rnd", "Ch 1, sc blo in each st around, join.", f"[{b} sts]")}
{row("Next rnd", "Ch 1, sc in each st around, join.", f"[{b} sts]")}
<p>Repeat the last round until the sides measure {S([f1(x['side_cm']) for x in h])}&nbsp;cm / {S([inch(x['side_cm']) for x in h])}&nbsp;in from the ridge. Try the hat on: the ridge should sit on top of your head and the sides should reach to just above your eyebrows. Add or take away rounds here if you need to.</p>
{step(3, "Brim")}
{row("Rnd 1", "Ch 1, *sc in next 5 sts, 2 sc in next st; rep from * around, join.", f"[{S([x['brim'][0] for x in h])} sts]")}
{row("Rnd 2", "Ch 1, sc in each st around, join.")}
{row("Rnd 3", "Ch 1, sc in next 3 sts, 2 sc in next st, *sc in next 6 sts, 2 sc in next st; rep from * to last 3 sts, sc in last 3 sts, join.", f"[{S([x['brim'][1] for x in h])} sts]")}
{row("Rnd 4", "Ch 1, sc in each st around, join.")}
{row("Rnd 5", "Ch 1, *sc in next 7 sts, 2 sc in next st; rep from * around, join.", f"[{S([x['brim'][2] for x in h])} sts]")}
{row("Rnds 6–7", "Ch 1, sc in each st around, join.")}
{row("Rnd 8", "Ch 1, sc in next 4 sts, 2 sc in next st, *sc in next 8 sts, 2 sc in next st; rep from * to last 4 sts, sc in last 4 sts, join.", f"[{S([x['brim'][3] for x in h])} sts]")}
{row("Rnds 9–11", "Ch 1, sc in each st around, join.")}
{row("Rnd 12", "Ch 1, sl st loosely in each st around, join. This firms up the edge so the brim keeps its shape.")}
<p>Fasten off.</p>
{tip("Want a wider brim?", "Work one or two more plain rounds before Rnd 12. For a flatter sun-hat brim, add one more increase round: *sc in next 9 sts, 2 sc in next st* around.")}
{step(4, "Finish")}
<p>Weave in the ends. Steam the brim lightly and let the hat dry over a bowl so it keeps its curve. For more structure, use a light spray starch.</p>
"""
    P["whatif"] = whatif([
        ("My crown curls up like a bowl.", "Your stitches are tight for the number of increases. Start again with a hook one size bigger. A slight curl is normal and flattens when you steam it."),
        ("My crown ripples like a frill.", "Your stitches are loose. Start again with a hook one size smaller."),
        ("I've lost count in a round.", "Count the increases instead of every stitch: there are always 6 on a crown round. Check that the round started in the stitch with your marker."),
        ("There's a faint line where the rounds join.", "That's normal with joined rounds. Wear it at the back."),
        ("The hat is too loose or too tight.", "It's the crown that sets the size. If it's more than about 1&nbsp;cm / ⅜&nbsp;in off, change hook size or work to a different size's last crown round."),
        ("The brim is floppy.", "Work the sl st round firmly, steam the brim, or use spray starch. Next time, a 3.75&nbsp;mm hook gives a stiffer fabric."),
    ])
    P["care"] = "Hand wash cool, reshape while damp and dry over a bowl or balloon."
    return P


# =================================================================== MARKET BAG
def bag():
    B = BAG
    base_d = 2 * B["circ_cm"] / 6.2832
    P = {"key": "bag", "name": "Market Hour", "kind": "Mesh Bag", "no": "03", "bg": "#F1E6D0"}
    P["art"] = art.market_bag(w=400)
    P["art_small"] = art.market_bag(w=130, uid="bags")
    P["meta"] = ["One size", "Worsted cotton", "Mesh & linen stitch"]
    P["blurb"] = ("A stretchy mesh market bag with a solid base and a linen-stitch top band. "
                  "Market Hour folds down to almost nothing, then stretches to hold a week's worth of lemons, greens and good bread.")
    P["blurb2"] = ("It's worked in the round from the base up, with no seams and nothing to sew together. "
                   "A good one to make in an afternoon, and an even better one to give away.")
    P["glance"] = [
        ("Skill level", skill(1, "Easy. Rounds of sc, dc and chains.")),
        ("Size", f"One size. Base about {f1(base_d)}&nbsp;cm / {inch(base_d)}&nbsp;in across. About 32&nbsp;cm / 12½&nbsp;in tall before the handles, and it stretches to about twice that when full. Handle drop about 23&nbsp;cm / 9&nbsp;in."),
        ("Yarn", f"Worsted weight cotton (CYC 4), approx. 170&nbsp;m per 100&nbsp;g. About {B['metres']}&nbsp;m / {B['yards']}&nbsp;yd, which is 2 skeins."),
        ("Hook", "5.0&nbsp;mm (US H-8)."),
        ("Notions", "Stitch markers (4), tapestry needle."),
        ("Gauge", f"15 sc and 16 rows = 10&nbsp;cm / 4&nbsp;in. Gauge isn't critical for a bag, but the base should measure about {f1(base_d)}&nbsp;cm / {inch(base_d)}&nbsp;in across. A looser gauge uses more yarn."),
        ("Time", "An afternoon or two."),
    ]
    P["steps"] = ["Base", "Mesh body", "Top band", "Handles", "Finish"]
    P["sizing"] = f"""
<h2 class="sec">{mk('sizing')}<span class="eyebrow">Sizing</span>Finished measurements</h2>
<table class="tbl"><thead><tr><th></th><th>Measurement</th><th>cm</th><th>in</th></tr></thead><tbody>
<tr><td><b>A</b></td><td>Base, across</td><td>{f1(base_d)}</td><td>{inch(base_d)}</td></tr>
<tr><td><b>B</b></td><td>Height to the top of the band, empty</td><td>32</td><td>12½</td></tr>
<tr><td><b>C</b></td><td>Handle drop</td><td>23</td><td>9</td></tr>
<tr><td><b>D</b></td><td>Handle opening</td><td>{f1(B['gap_cm'])}</td><td>{inch(B['gap_cm'])}</td></tr>
<tr><td></td><td>Around the band</td><td>{f1(B['circ_cm'])}</td><td>{inch(B['circ_cm'])}</td></tr>
</tbody></table>
<div class="fig">{art.schematic_bag(380)}</div>
<p class="small">Mesh is very stretchy, so these are measured with the bag empty and lying flat. Want it taller? Add mesh rounds in pairs. Each pair adds about 2.5&nbsp;cm / 1&nbsp;in and uses roughly 15&nbsp;m / 16&nbsp;yd of yarn.</p>
"""
    P["stitches"] = f"""
<h2 class="sec">{mk('stitches')}<span class="eyebrow">Stitch guide</span>Techniques</h2>
<h3>Flat circle</h3>
<p>The base is a flat circle of single crochet with 6 increases on every round. On every other round the increases are shifted half a step along, so the base stays round instead of turning into a hexagon.</p>
<h3>Mesh</h3>
<p>Each mesh round is double crochets with 2 chains between them. On every round, each dc goes into the <b>chain space</b> below (the gap under the chains), not into a dc. That shift is what makes the stretchy diamond mesh.</p>
<h3>Linen stitch in the round</h3>
<p>Alternating sc and ch-1. On each round you sc into the chain spaces and make a chain over each sc of the round below. The sl st at the start of each round moves you into the first chain space.</p>
<div class="fig chart" style="max-width:320px;margin:8pt auto">{art.diagram_chsp(300)}<p class="cap">Working into a chain space: hook under the chain, not into it.</p></div>
{how_to_read(False)}
<h3>Abbreviations</h3>
{abbr_table({'beg','ch','ch-sp','dc','rep','rnd(s)','sc','sk','sl st','sp(s)','st(s)'})}
"""
    P["instructions"] = f"""
<h2 class="sec">{mk('instructions')}<span class="eyebrow">Instructions</span>Making Market Hour</h2>
{steps_strip(P['steps'])}
<ul class="notes">
<li>The bag is worked in joined rounds from the base up, with the right side facing you. You never turn your work.</li>
<li>Ch 1 at the start of a sc round doesn't count as a stitch. "Join" means sl st into the first stitch of the round.</li>
<li>In the mesh, the ch 5 at the start of a round counts as a dc plus a ch-2 space.</li>
</ul>
{step(1, "Base")}
{row("Rnd 1", "Make a magic ring (or ch 2 and work into the 2nd ch from hook), ch 1, work 6 sc into the ring, join.", "[6 sts]")}
{circle_rounds(16)}
<p>The base measures about {f1(base_d)}&nbsp;cm / {inch(base_d)}&nbsp;in across.</p>
{step(2, "Mesh body")}
{row("Rnd 1", "Ch 5 (counts as dc and ch-2 sp), sk next 2 sts, *dc in next st, ch 2, sk next 2 sts; rep from * around, join with sl st to 3rd ch of beg ch-5.", "[32 dc, 32 ch-2 sps]")}
{row("Rnd 2", "Sl st into next ch-2 sp, ch 5 (counts as dc and ch-2 sp), *dc in next ch-2 sp, ch 2; rep from * 30 more times, join with sl st to 3rd ch of beg ch-5.", "[32 dc, 32 ch-2 sps]")}
{row("Rnds 3–20", "Repeat Rnd 2.")}
{tip("Check your count", "every few rounds: there should always be 32 chain spaces. The one most often missed is the last space before the join.")}
{step(3, "Top band")}
{row("Rnd 1", "Ch 1, sc in same st as join, 2 sc in next ch-2 sp, *sc in next dc, 2 sc in next ch-2 sp; rep from * around, join.", "[96 sc]")}
{row("Rnd 2", "Ch 1, sc in first st, ch 1, sk next st, *sc in next st, ch 1, sk next st; rep from * around, join.", "[48 sc, 48 ch-1 sps]")}
{row("Rnd 3", "Sl st into next ch-1 sp, ch 1, sc in same sp, ch 1, sk next sc, *sc in next ch-1 sp, ch 1, sk next sc; rep from * around, join.", "[48 sc, 48 ch-1 sps]")}
{row("Rnds 4–7", "Repeat Rnd 3.")}
{row("Rnd 8", "Ch 1, sc in each sc and in each ch-1 sp around, join.", "[96 sc]")}
{step(4, "Handles")}
{row("Rnd 1", f"Ch 1, sc in next {B['side']} sts, ch {B['handle_ch']}, sk next {B['gap']} sts, sc in next {B['side']} sts, ch {B['handle_ch']}, sk next {B['gap']} sts, join.", f"[{2 * B['side']} sc, {2 * B['handle_ch']} ch]")}
{tip("Before you go on:", "lay the bag flat and make sure neither handle chain is twisted.")}
{row("Rnds 2–5", "Ch 1, sc in each sc and in each ch around, join.", f"[{B['after_handle']} sc]")}
{row("Rnd 6", "Ch 1, sl st in each st around, join.")}
<p>Fasten off.</p>
{step(5, "Finish")}
<p>Weave in the ends, running them back and forth through the solid parts (base, band and handles) where they won't show through the mesh.</p>
"""
    P["whatif"] = whatif([
        ("I've got the wrong number of mesh spaces.", "Count the dc instead: there should be 32, including the ch 5 at the start. Usually the last space before the join was missed, or a dc went into a dc instead of a space."),
        ("My base won't lie flat.", "If it curls up, your stitches are tight: try a bigger hook. If it ripples, try a smaller one. A little waviness flattens out once the bag is in use."),
        ("The handles stretch too much.", "Cotton relaxes with use. Work one more sc round on the handles, or make the handle chains a little shorter (keep both the same)."),
        ("I'd like a bigger bag.", "Add mesh rounds in pairs for a taller bag. For a wider one, work 2 more base rounds (108 sts), then work the mesh over 36 spaces and adjust the handle stitches to 27 each."),
    ])
    P["care"] = "Machine wash cool on a gentle cycle in a laundry bag; reshape and dry flat."
    return P


# =================================================================== THROW
def throw():
    T = THROW
    lap, thr = T["Lap"], T["Throw"]
    P = {"key": "throw", "name": "Golden Hour", "kind": "Throw", "no": "04", "bg": "#F1E0D5"}
    P["art"] = art.throw(thr["seq"], w=420)
    P["art_small"] = art.throw(thr["seq"], uid="throws", w=150)
    P["meta"] = ["Lap & throw sizes", "Worsted / aran", "Linen stitch stripes"]
    P["blurb"] = ("Five warm shades, from morning cream to evening dusk, shading into each other through "
                  "thin stripes. Golden Hour is worked in linen stitch, which mixes the colours at every change so they blend instead of sitting in hard lines.")
    P["blurb2"] = ("It's simple, rhythmic work: two rows repeated, with only the colours to think about. "
                   "Good for evenings on the sofa, and a throw you'll keep for years.")
    cols = "".join(
        f"<tr><td class='nw'><span class='sw' style='background:{art.THROW_COLS[c][1]}'></span> <b>{c}</b> {art.THROW_COLS[c][0]}</td>"
        f"<td>{lap['col_m'][c]}&nbsp;m / {lap['col_yd'][c]}&nbsp;yd</td><td>{thr['col_m'][c]}&nbsp;m / {thr['col_yd'][c]}&nbsp;yd</td></tr>"
        for c in "ABCDE")
    P["glance"] = [
        ("Skill level", skill(2, "Easy. Two repeating rows and lots of colour changes.")),
        ("Sizes", f"Lap: about {f1(lap['w'] + 2.5)} × {f1(lap['l'] + 2.5)}&nbsp;cm / {inch(lap['w'] + 2.5)} × {inch(lap['l'] + 2.5)}&nbsp;in. "
                  f"Throw: about {f1(thr['w'] + 2.5)} × {f1(thr['l'] + 2.5)}&nbsp;cm / {inch(thr['w'] + 2.5)} × {inch(thr['l'] + 2.5)}&nbsp;in. Both include the border."),
        ("Yarn", f"Worsted / aran weight (CYC 4) wool or wool blend, approx. 200&nbsp;m per 100&nbsp;g, in five colours. About {lap['total_m']}&nbsp;m (Lap) or {thr['total_m']}&nbsp;m (Throw) in total. See the colour table."),
        ("Hook", "6.0&nbsp;mm (US J-10)."),
        ("Notions", "Tapestry needle, locking stitch markers."),
        ("Gauge", "15 sts and 17 rows = 10&nbsp;cm / 4&nbsp;in in linen stitch, after blocking. Every sc and every ch-1 counts as one stitch."),
        ("Time", "A season of evenings."),
    ]
    P["glance_extra"] = (f'<table class="tbl"><thead><tr><th>Colour</th><th>Lap</th><th>Throw</th></tr></thead><tbody>{cols}</tbody></table>'
                         '<p class="small">Colour D includes the border. Amounts are estimates; if unsure, buy an extra skein of A and D.</p>')
    P["steps"] = ["Stripes", "Border", "Finish"]
    rows_html = []
    ra = rb = 0
    for i, ((c, n1), (c2, n2)) in enumerate(zip(lap["seq"], thr["seq"]), start=1):
        assert c == c2
        s1, s2 = ra + 1, rb + 1
        ra += n1; rb += n2
        rows_html.append(f"<tr><td><span class='box'></span></td><td class='muted'>{i}</td><td class='nw'><span class='sw' style='background:{art.THROW_COLS[c][1]}'></span> {c} {art.THROW_COLS[c][0]}</td>"
                         f"<td class='nw'><b>{n1}</b> <span class='muted'>{s1}–{ra}</span></td><td class='nw'><b>{n2}</b> <span class='muted'>{s2}–{rb}</span></td></tr>")
    half = (len(rows_html) + 1) // 2
    def stbl(rs):
        return ('<table class="tbl stripes"><thead><tr><th></th><th>#</th><th>Colour</th><th>Lap rows</th><th>Throw rows</th></tr></thead>'
                f"<tbody>{''.join(rs)}</tbody></table>")
    P["sizing"] = f"""
<h2 class="sec">{mk('sizing')}<span class="eyebrow">Sizing &amp; colour</span>The stripe sequence</h2>
<p>The stripes are symmetrical: the throw starts and ends in Cream and shades through Oat, Honey and Clay to a band of Dusk at the centre. Every stripe has an even number of rows, so colour changes always happen at the same edge.</p>
<p class="small" style="color:var(--ink)"><b>How to read the table:</b> find your size's column. The bold number is how many rows to work in that colour; the grey numbers are the row numbers it covers. Tick each stripe as you finish it.</p>
<div class="cols2">
  <div>{stbl(rows_html[:half])}</div>
  <div>{stbl(rows_html[half:])}</div>
</div>
<div class="charts-row">{art.stripe_chart(lap['seq'], 'Lap', 110, 210)}{art.stripe_chart(thr['seq'], 'Throw', 110, 258)}
<div class="small" style="max-width:270px">
<p><b>Lap:</b> {lap['sts']} sts × {lap['rows']} rows, about {f1(lap['w'])} × {f1(lap['l'])}&nbsp;cm before the border.</p>
<p><b>Throw:</b> {thr['sts']} sts × {thr['rows']} rows, about {f1(thr['w'])} × {f1(thr['l'])}&nbsp;cm before the border.</p>
<p>The border adds about 1.25&nbsp;cm / ½&nbsp;in on every side.</p>
<p>Want different colours? Keep the order light, mid, warm, deep, deepest and the gradient still works.</p>
</div></div>
"""
    P["stitches"] = f"""
<h2 class="sec">{mk('stitches')}<span class="eyebrow">Stitch guide</span>Linen stitch</h2>
<p>Linen stitch alternates single crochets and chains, shifted one stitch along on every row. It makes a dense, woven-looking fabric that looks the same on both sides. It's worked over an <b>odd</b> number of stitches, and <b>every sc and every ch-1 counts as one stitch</b>.</p>
{row("Row 1", "(into the foundation chain) Sc in 2nd ch from hook, *ch 1, sk next ch, sc in next ch; rep from * to end, turn.")}
{row("Row B", "Ch 1 (doesn't count as a st), sc in first sc, sc in next ch-1 sp, *ch 1, sk next sc, sc in next ch-1 sp; rep from * to last st, sc in last sc, turn.")}
{row("Row A", "Ch 1, sc in first sc, *ch 1, sk next st, sc in next st; rep from * to end, turn.")}
<div class="cols2 diagrams">
<div class="fig chart">{art.chart_linen(11, 4, 320)}{art.chart_key([("ch", "chain"), ("sc", "single crochet")])}<p class="cap">Read odd rows right to left, even rows left to right.</p></div>
<div class="fig chart">{art.diagram_chsp(300)}<p class="cap">Into a ch-1 space: hook under the chain, not into it.</p></div>
</div>
<h3>Changing colour</h3>
<p>Work the last sc of the row until 2 loops are left on your hook. Drop the old colour, yarn over with the new colour and pull it through to finish the stitch. Then ch 1 and turn as usual.</p>
<p>For the thin 4-row stripes, you can carry the colour you're not using loosely up the side edge instead of cutting it; the border will hide it. Cut colours you won't need again for a while, leaving a 15&nbsp;cm / 6&nbsp;in tail.</p>
{how_to_read(True)}
<h3>Abbreviations</h3>
{abbr_table({'ch','ch-sp','rep','rnd(s)','sc','sk','sl st','sp(s)','st(s)'})}
"""
    nums = numbers(["Lap", "Throw"], [
        ("Starting chain", [lap["sts"] + 1, thr["sts"] + 1]),
        ("Stitches", [lap["sts"], thr["sts"]]),
        ("Total rows", [lap["rows"], thr["rows"]]),
        ("Size before border", [f"{f1(lap['w'])} × {f1(lap['l'])}&nbsp;cm", f"{f1(thr['w'])} × {f1(thr['l'])}&nbsp;cm"]),
    ])
    P["instructions"] = f"""
<h2 class="sec">{mk('instructions')}<span class="eyebrow">Instructions</span>Making Golden Hour</h2>
{steps_strip(P['steps'])}
<ul class="notes">
<li>Worked flat in rows from the bottom edge up, following the stripe sequence. A border goes around it at the end.</li>
<li>Row 1 goes into the starting chain. After that, every even-numbered row is a Row B and every odd-numbered row is a Row A.</li>
<li>Weave in ends as you go, at every stripe change or every few stripes. It makes finishing much quicker.</li>
</ul>
{nums}
{step(1, "Stripes")}
<p>With Cream (A), make the starting chain for your size.</p>
{row("Row 1", "Sc in 2nd ch from hook, *ch 1, sk next ch, sc in next ch; rep from * to end, turn.", f"[{lap['sts']} ({thr['sts']}) sts]")}
{row("Row 2", "Row B.")}
{row("Row 3", "Row A.")}
<p>Carry on in linen stitch, Row B then Row A, changing colour as shown in the stripe sequence. Stripe 1 already includes Rows 1–3. Count your stitches at the end of every stripe: you should always have the same number as Row 1.</p>
<p>After the last row of stripe {len(lap['seq'])}, don't turn. Fasten off.</p>
{tip("Keeping count:", "hang a locking marker at the start of each stripe. When you put your work down, you'll know exactly where you are.")}
{step(2, "Border")}
<p>With Clay (D) and the right side facing you, join the yarn in any corner.</p>
{row("Rnd 1", "Ch 1. Working around all four sides: along the top and bottom edges, sc in each st (along the bottom, work into each ch of the starting chain). Along the side edges, work 7 sc for every 8 row ends. Work 3 sc in each corner. Join with sl st to first sc.")}
{row("Rnd 2", "Ch 1, sc in each st around, working 3 sc in the middle st of each corner, join.")}
<p>Fasten off.</p>
{step(3, "Finish")}
<p>Weave in any remaining ends. Wash the throw and pin it out flat to dry. This evens out the linen stitch and softens the colour changes.</p>
"""
    P["whatif"] = whatif([
        ("My throw is getting narrower or wider.", "Count your stitches at the end of each stripe. Most often the last stitch of a Row B (a sc into the last sc) has been missed, or an extra sc has crept in at the start of a Row A."),
        ("My colour changes look messy.", "Change colour on the last yarn over of the previous row, not at the start of the new one. Pull the tails gently before weaving them in."),
        ("The side edges are wavy.", "Check you start and end every row with a sc into the edge sc. Small waves will be hidden by the border."),
        ("The border ripples or pulls.", "Ripples mean too many stitches along the sides: work 6 sc for every 7 row ends instead. If it pulls, work 1 sc in every row end."),
    ])
    P["care"] = "Hand wash cool or use a wool cycle, depending on your yarn. Dry flat."
    return P


# =================================================================== CUSHION
def cushion():
    C = cush
    P = {"key": "cushion", "name": "Dusk", "kind": "Cushion Cover", "no": "05", "bg": "#EBDDE0"}
    P["art"] = art.cushion(w=400)
    P["art_small"] = art.cushion(w=140, uid="cushs")
    P["meta"] = ["Fits 45 cm / 18 in insert", "Worsted", "Griddle stitch"]
    P["blurb"] = ("An envelope-back cushion in griddle stitch, a dense, nubbly texture that holds its shape. "
                  "Three fine stripes in a pale contrast cross the front, and a border in the same shade frames it.")
    P["blurb2"] = ("It's made in one long rectangle, then folded and edged. No zips, no buttons, no separate pieces. "
                   "The cushion slips in and out of the envelope back for washing.")
    P["glance"] = [
        ("Skill level", skill(1, "Easy. Rows of sc and dc, plus a simple border.")),
        ("Size", f"Fits a 45 × 45&nbsp;cm / 18 × 18&nbsp;in cushion insert. The finished cover is about {f1(C['w'])} × {f1(C['front_cm'])}&nbsp;cm / {inch(C['w'])} × {inch(C['front_cm'])}&nbsp;in, slightly smaller than the insert for a plump look."),
        ("Yarn", f"Worsted weight (CYC 4) cotton, wool–cotton or wool, approx. 190&nbsp;m per 100&nbsp;g. Main colour (Dusk): about {C['mc_m']}&nbsp;m / {yd(C['mc_m'])}&nbsp;yd. Contrast colour (Cream): about {C['cc_m']}&nbsp;m / {yd(C['cc_m'])}&nbsp;yd."),
        ("Hook", "5.0&nbsp;mm (US H-8)."),
        ("Notions", "45 × 45&nbsp;cm / 18 × 18&nbsp;in cushion insert, 4 stitch markers, pins or clips, tapestry needle."),
        ("Gauge", "16 sts and 15 rows = 10&nbsp;cm / 4&nbsp;in in griddle stitch."),
        ("Time", "A week or two of evenings."),
    ]
    P["steps"] = ["Flap 1", "Front", "Flap 2", "Fold", "Border", "Finish"]
    P["sizing"] = f"""
<h2 class="sec">{mk('sizing')}<span class="eyebrow">Construction</span>How it goes together</h2>
<p>The cover is one long strip: a flap, the front, and another flap. The two flaps fold behind the front and overlap by about {f1(C['overlap_cm'])}&nbsp;cm / {inch(C['overlap_cm'])}&nbsp;in to make the envelope back. A border worked through all the layers closes the sides.</p>
<div class="fig">{art.schematic_cushion(C, 580)}</div>
<table class="tbl"><thead><tr><th></th><th>Section</th><th>Rows</th><th>cm</th><th>in</th></tr></thead><tbody>
<tr><td><b>A</b></td><td>Width</td><td>{C['sts']} sts</td><td>{f1(C['w'])}</td><td>{inch(C['w'])}</td></tr>
<tr><td><b>B</b></td><td>Each flap</td><td>{C['flap_rows']}</td><td>{f1(C['flap_cm'])}</td><td>{inch(C['flap_cm'])}</td></tr>
<tr><td><b>C</b></td><td>Front, with stripes</td><td>{C['front_rows']}</td><td>{f1(C['front_cm'])}</td><td>{inch(C['front_cm'])}</td></tr>
<tr><td></td><td>Whole strip</td><td>{C['rows']}</td><td>{f1(C['l'])}</td><td>{inch(C['l'])}</td></tr>
</tbody></table>
<p class="small">Using a different size of insert? Add or remove chains in pairs, so the starting chain stays an odd number. Then change the rows to match, keeping each flap about two-thirds as long as the front.</p>
"""
    P["stitches"] = f"""
<h2 class="sec">{mk('stitches')}<span class="eyebrow">Stitch guide</span>Griddle stitch</h2>
<p>Griddle stitch alternates single and double crochet. On every row you work a sc into each dc and a dc into each sc, which locks the stitches into a dense, bumpy texture. It's worked over an <b>even</b> number of stitches.</p>
{row("Row 1", "(into the starting chain) Sc in 2nd ch from hook, dc in next ch, *sc in next ch, dc in next ch; rep from * across, turn.")}
{row("Every row after", "Ch 1 (doesn't count as a st), *sc in next st, dc in next st; rep from * across, turn.")}
<div class="fig chart" style="max-width:380px;margin:8pt auto">{art.chart_griddle(10, 4, 340)}{art.chart_key([("ch", "chain"), ("sc", "single crochet"), ("dc", "double crochet")])}<p class="cap">Read odd rows right to left, even rows left to right.</p></div>
<p><b>If you lose your place,</b> look at the stitch below: a tall dc gets a short sc, and a short sc gets a tall dc.</p>
<h3>Changing colour</h3>
<p>Work the last stitch of the row until 2 loops are left on your hook, then finish it with the new colour. For the stripes, carry the main colour loosely up the side edge rather than cutting it; the border will hide it.</p>
{how_to_read(False)}
<h3>Abbreviations</h3>
{abbr_table({'CC','ch','dc','MC','rep','RS','sc','sl st','st(s)','WS'})}
"""
    fl, fr = C["flap_rows"], C["front_rows"]
    seq_rows = []
    r0 = fl + 1
    for c, n in C["front_seq"]:
        label = f"Rows {r0}–{r0 + n - 1}"
        seq_rows.append(row(label, "Main colour (Dusk)." if c == "MC" else "<b>Contrast colour (Cream): stripe.</b>"))
        r0 += n
    P["instructions"] = f"""
<h2 class="sec">{mk('instructions')}<span class="eyebrow">Instructions</span>Making Dusk</h2>
{steps_strip(P['steps'])}
<ul class="notes">
<li>Worked flat in rows as one long strip, then folded and edged.</li>
<li>Griddle stitch looks almost the same on both sides. After a few rows, choose the side you like best as the right side and mark it with a stitch marker.</li>
</ul>
{step(1, "Flap 1")}
<p>With the main colour, ch {C['chain']}.</p>
{row("Row 1", "Sc in 2nd ch from hook, dc in next ch, *sc in next ch, dc in next ch; rep from * across, turn.", f"[{C['sts']} sts]")}
{row("Row 2", "Ch 1, *sc in next st, dc in next st; rep from * across, turn.", f"[{C['sts']} sts]")}
{row(f"Rows 3–{fl}", "Repeat Row 2.")}
<p>The piece measures about {f1(C['flap_cm'])}&nbsp;cm / {inch(C['flap_cm'])}&nbsp;in. Hang a marker at each end of Row {fl}. This is the first fold line.</p>
{step(2, "Front")}
<p>Keep working Row 2, changing colours for the stripes like this:</p>
{''.join(seq_rows)}
<p>Hang a marker at each end of Row {fl + fr}. This is the second fold line.</p>
{step(3, "Flap 2")}
{row(f"Rows {fl + fr + 1}–{C['rows']}", "With the main colour, repeat Row 2.")}
<p>Fasten off. The whole strip measures about {f1(C['l'])}&nbsp;cm / {inch(C['l'])}&nbsp;in.</p>
{step(4, "Fold")}
<p>Steam the strip lightly to size. Lay it flat with the <b>wrong side facing up</b>. Fold Flap 1 over at the first fold line so it lies on the front. Then fold Flap 2 over at the second fold line so it overlaps Flap 1. Pin or clip the side edges through all the layers. (See the small drawing on the construction page.)</p>
{step(5, "Border")}
<p>With the contrast colour and the front facing you, join the yarn at any corner, working through all the layers.</p>
{row("Rnd 1", "Ch 1. Along the side edges, working through all layers, work 1 sc in each row end of the front. Along the folded edges, work 1 sc into each stitch along the fold. Work 3 sc in each corner. Join with sl st to first sc.")}
{row("Rnd 2", "Ch 1, sc in each st around, working 3 sc in the middle st of each corner, join.")}
<p>Fasten off.</p>
{step(6, "Finish")}
<p>Weave in all the ends. Ease the cushion insert in through the envelope opening and plump it into the corners.</p>
"""
    P["whatif"] = whatif([
        ("My strip is slanting or wavy.", "Check that you're always putting a sc into a dc and a dc into a sc. Two of the same stitch on top of each other changes the texture and pulls the fabric."),
        ("My edges look uneven.", "That's normal for griddle stitch, because each edge alternates between a short sc and a tall dc. The border covers it."),
        ("The cover is too loose on my cushion.", "Use a hook one size smaller, or a slightly bigger insert. Cushion covers look best a little smaller than the insert."),
        ("The border ripples.", "Work 1 sc in every row end, not more. Along the folds, work into each stitch but no extra."),
    ])
    P["care"] = "Remove the insert. Hand wash cool or use a gentle cycle, depending on your yarn. Dry flat."
    return P


PATTERNS = [cardigan(), hat(), bag(), throw(), cushion()]
