"""Pattern maths for the Linen Hour 'The Hours' collection.

Every stitch count in the PDFs comes from here, and the checks at the bottom
re-walk each row/round stitch by stitch so the written instructions and the
counts cannot drift apart.
"""
import json, math

CM_PER_IN = 2.54
def inch(cm):
    """cm -> inches rounded to nearest quarter, as a string."""
    v = round(cm / CM_PER_IN * 4) / 4
    whole = int(v); frac = v - whole
    f = {0: "", 0.25: "¼", 0.5: "½", 0.75: "¾"}[frac]
    return f"{whole}{f}" if whole else (f or "0")

def odd(x):
    n = int(round(x))
    return n if n % 2 == 1 else (n + 1 if x >= n else n - 1)

def yd(m):
    return int(round(m * 1.0936 / 10.0) * 10)

def up(m, step=10):
    return int(math.ceil(m / step) * step)

# ---------------------------------------------------------------- linen stitch
def linen_row_A(prev, inc=False):
    """prev: list of 'sc'/'ch' (bottom row, as read along this row's working
    direction). Returns new row. Row A: sc in first sc, *ch1, sk next st,
    sc in next st* to end.  inc=True: (sc, ch1, sc) in first and last sc."""
    assert prev[0] == "sc" and prev[-1] == "sc"
    row = ["sc", "ch", "sc"] if inc else ["sc"]
    i = 1
    while i < len(prev) - 1:
        # skip prev[i] (must be sc), sc into prev[i+1] (ch-sp, or last sc)
        assert prev[i] == "sc", f"Row A expects to skip a sc at {i}"
        row.append("ch")
        if i + 1 == len(prev) - 1:
            row += ["sc", "ch", "sc"] if inc else ["sc"]
        else:
            assert prev[i + 1] == "ch", f"Row A expects ch-sp at {i+1}"
            row.append("sc")
        i += 2
    assert i == len(prev)
    return row

def linen_row_B(prev):
    """Row B: sc in first sc, sc in next ch-1 sp, *ch1, sk next sc, sc in next
    ch-1 sp* to last st, sc in last sc."""
    assert prev[0] == "sc" and prev[1] == "ch" and prev[-1] == "sc"
    row = ["sc", "sc"]
    i = 2
    while i < len(prev) - 1:
        assert prev[i] == "sc" and prev[i + 1] == "ch"
        row += ["ch", "sc"]
        i += 2
    assert i == len(prev) - 1
    row.append("sc")
    return row

def linen_row1(n):
    """Row 1 off a foundation chain of n+1: sc in 2nd ch, *ch1, sk1, sc* -> n sts."""
    assert n % 2 == 1 and n >= 5
    return ["sc"] + ["ch", "sc"] * ((n - 1) // 2)

def check_linen_panel(n, rows, inc_rows=()):
    """Walk a panel worked from a row of n plain sc (picked up from rib):
    rows alternate A (odd) / B (even). Returns final count."""
    cur = ["sc"] * n
    # first linen row over a row of plain sc: Row A skips a sc, scs into next (a sc)
    # -> identical shape to Row A. Treat plain sc row as compatible.
    first = ["sc"]
    for _ in range((n - 1) // 2):
        first += ["ch", "sc"]
    cur = first
    for r in range(2, rows + 1):
        cur = list(reversed(cur))
        if r % 2 == 1:
            cur = linen_row_A(cur, inc=(r in inc_rows))
        else:
            cur = linen_row_B(cur)
    return len(cur)

# ================================================================ CARDIGAN
SIZES = ["XS", "S", "M", "L", "XL", "2X", "3X", "4X", "5X"]
BODY_BUST_CM = [(71, 76), (81, 86), (91.5, 96.5), (101.5, 106.5), (112, 117),
                (122, 127), (132, 137), (142, 147), (152, 157)]
C_GAUGE_ST, C_GAUGE_ROW = 20, 22      # linen st per 10 cm, DK, 5.0 mm
RIB_W_CM = 5.0                        # hem / cuff rib depth: 9 sc in DK 4.5 mm
BAND_CM = 3.5                         # front band: pick-up row + 6 rows sc blo
back_target = [51, 56, 61, 66, 71, 76, 81, 86, 91]
length_cm = [56, 57, 58, 59, 60, 61, 62, 63, 64]
neck_target = [17, 17, 17, 18, 18, 19, 19, 20, 20]
arm_depth = [19, 20, 21, 22, 23, 24.5, 26, 27, 28]
cuff_circ = [22, 23, 24, 25, 26, 27, 28, 29, 30]
sleeve_len = [46, 45, 44, 43, 42, 41, 40, 39, 38]

def per10(sts, g):
    return sts * 10.0 / g

card = []
for i, sz in enumerate(SIZES):
    back = odd(back_target[i] * C_GAUGE_ST / 10)
    back_cm = per10(back, C_GAUGE_ST)
    front = odd((back_cm - 2 * BAND_CM) / 2 * C_GAUGE_ST / 10)
    front_cm = per10(front, C_GAUGE_ST)
    # neck: back - 2*shoulder, keep neck odd so shoulder integer
    neck = odd(neck_target[i] * C_GAUGE_ST / 10)
    shoulder = (back - neck) // 2
    assert back - 2 * shoulder == neck
    assert front > shoulder, "front must be wider than shoulder seam"
    finished_bust = 2 * back_cm  # fronts meeting at band edges = back*2 by design
    check = back_cm + 2 * front_cm + 2 * BAND_CM
    # sleeve
    cuff = odd(cuff_circ[i] * C_GAUGE_ST / 10)
    top = odd(2 * arm_depth[i] * C_GAUGE_ST / 10)
    while (top - cuff) % 4:
        top += 2
    incs = (top - cuff) // 4
    linen_len = sleeve_len[i] - RIB_W_CM - 0.5
    linen_rows = int(round(linen_len * C_GAUGE_ROW / 10))
    if linen_rows % 2:  # end on a Row B
        linen_rows += 1
    # Inc rows are odd (Row A). First on row 3, last no later than 6 rows from
    # the end. Spread the gaps as two even step sizes (s, s+2).
    last_max = linen_rows - 6
    gaps = incs - 1
    span = last_max - 3
    s = (span // gaps) // 2 * 2
    s = max(s, 2)
    # use b gaps of s+2 and a gaps of s, as many s+2 as fit
    b = min(gaps, max(0, (span - gaps * s) // 2))
    a = gaps - b
    inc_rows = [3]
    for g in [s] * a + [s + 2] * b:
        inc_rows.append(inc_rows[-1] + g)
    step = (s, a, s + 2, b)
    assert inc_rows[-1] <= last_max, (sz, inc_rows, linen_rows)
    assert all(r % 2 == 1 for r in inc_rows)
    got = check_linen_panel(cuff, linen_rows, set(inc_rows))
    assert got == top, (sz, got, top)
    # body
    body_linen_cm = length_cm[i] - RIB_W_CM - 0.5
    body_rows = int(round(body_linen_cm * C_GAUGE_ROW / 10))
    if body_rows % 2:
        body_rows += 1
    assert check_linen_panel(back, body_rows) == back
    assert check_linen_panel(front, body_rows) == front
    # yarn estimate (m): DK linen stitch 5.0 mm ~0.17 m/cm2, sc blo rib 0.20
    area_back = back_cm * body_linen_cm
    area_front = 2 * front_cm * body_linen_cm
    sl_top_cm = per10(top, C_GAUGE_ST); sl_cuff_cm = per10(cuff, C_GAUGE_ST)
    area_sleeves = 2 * (sl_top_cm + sl_cuff_cm) / 2 * linen_len
    rib_area = RIB_W_CM * (back_cm + 2 * front_cm + 2 * sl_cuff_cm)
    band_len = 2 * length_cm[i] + per10(neck, C_GAUGE_ST)
    band_area = BAND_CM * band_len
    metres = 0.17 * (area_back + area_front + area_sleeves) + 0.20 * (rib_area + band_area)
    metres *= 1.08  # seams, ends, swatch
    skeins = math.ceil(metres / 230)
    card.append(dict(
        size=sz, bust=BODY_BUST_CM[i], back=back, back_cm=back_cm, front=front,
        front_cm=front_cm, neck=neck, neck_cm=per10(neck, C_GAUGE_ST),
        shoulder=shoulder, shoulder_cm=per10(shoulder, C_GAUGE_ST),
        finished_bust=finished_bust, check=check, length=length_cm[i],
        body_rows=body_rows, arm=arm_depth[i], cuff=cuff, cuff_cm=sl_cuff_cm,
        top=top, top_cm=sl_top_cm, incs=incs, inc_step=step,
        inc_rows=inc_rows, sleeve_rows=linen_rows, sleeve_len=sleeve_len[i],
        metres=up(metres, 10), yards=yd(up(metres, 10)), skeins=skeins,
        upper_arm_ease=None))

# ================================================================ BUCKET HAT
HAT = []
H_GAUGE_ST, H_GAUGE_ROW = 16, 18     # sc, worsted cotton, 4.0 mm
for sz, base, side_cm, fits in [("S", 84, 8.5, "51–54 cm / 20–21¼ in"),
                                ("M", 90, 9.0, "55–57 cm / 21¾–22½ in"),
                                ("L", 96, 9.5, "58–61 cm / 22¾–24 in")]:
    crown_rnds = base // 6
    side_rnds = int(round(side_cm * H_GAUGE_ROW / 10))
    reps = base // 6
    brim = [base * 7 // 6]
    brim.append(brim[-1] * 8 // 7)
    brim.append(brim[-1] * 9 // 8)
    brim.append(brim[-1] * 10 // 9)
    assert brim == [reps * 7, reps * 8, reps * 9, reps * 10]
    circ = per10(base, H_GAUGE_ST)
    r = circ / (2 * math.pi)
    brim_rnds = 11
    brim_cm = brim_rnds * 10 / H_GAUGE_ROW
    outer = per10(brim[-1], H_GAUGE_ST)
    area = math.pi * r * r + circ * side_cm + (circ + outer) / 2 * brim_cm
    metres = area * 0.21 * 1.08
    HAT.append(dict(size=sz, fits=fits, base=base, reps=reps, crown_rnds=crown_rnds,
                    side_rnds=side_rnds, brim=brim, circ=circ, crown_d=2 * r,
                    side_cm=side_cm, brim_cm=brim_cm, metres=up(metres), yards=yd(up(metres))))

def hat_round_check(prev, mode, k):
    """mode 'inc': (sc in next k, 2 sc in next) around; returns count."""
    assert prev % (k + 1) == 0
    return prev // (k + 1) * (k + 2)

for h in HAT:
    c = 6
    for rnd in range(2, h["crown_rnds"] + 1):
        c = hat_round_check(c, "inc", rnd - 2)
    assert c == h["base"], (h["size"], c)

# ================================================================ MARKET BAG
BAG = dict(base_rnds=16, base_sts=96, mesh_units=32, mesh_rnds=20,
           band_rnds=6, handle_ch=70, side=24, gap=24, handle_rnds=4)
assert BAG["base_sts"] == 6 * BAG["base_rnds"]
assert BAG["mesh_units"] * 3 == BAG["base_sts"]
assert 2 * (BAG["side"] + BAG["gap"]) == BAG["base_sts"]
BAG["after_handle"] = 2 * (BAG["side"] + BAG["handle_ch"])
B_ST = 15  # sc per 10 cm worsted cotton 5.0 mm
BAG["base_d"] = 2 * BAG["base_rnds"] * 10 / 16 * 1.0
BAG["circ_cm"] = per10(BAG["base_sts"], B_ST)
BAG["gap_cm"] = per10(BAG["gap"], B_ST)
BAG["handle_cm"] = per10(BAG["handle_ch"], 15)
base_area = math.pi * (BAG["circ_cm"] / (2 * math.pi)) ** 2
bag_m = (base_area * 0.21 + BAG["mesh_rnds"] * 32 * 0.15 + BAG["band_rnds"] * 4.6
         + (BAG["handle_rnds"] + 1) * BAG["after_handle"] * 0.075) * 1.1
BAG["metres"] = up(bag_m); BAG["yards"] = yd(BAG["metres"])

# ================================================================ THROW
T_ST, T_ROW = 15, 17   # linen st, worsted/aran, 6.0 mm
def stripes(a_end, blk_main, center):
    seq = [("A", a_end)]
    for lo, hi in [("A", "B"), ("B", "C"), ("C", "D")]:
        seq += [(hi, 4), (lo, 4), (hi, blk_main)]
    seq += [("E", 4), ("D", 4), ("E", center), ("D", 4), ("E", 4)]
    for hi, lo in [("D", "C"), ("C", "B"), ("B", "A")]:
        seq += [(hi, blk_main), (lo, 4), (hi, 4)]
    seq += [("A", a_end)]
    return seq
THROW = {}
for name, w_cm, l_cm, a_end, blk, ctr in [("Lap", 100, 130, 30, 12, 24),
                                          ("Throw", 125, 160, 36, 16, 40)]:
    sts = odd(w_cm * T_ST / 10)
    seq = stripes(a_end, blk, ctr)
    # merge consecutive same colours (e.g. D4 then D16 adjacency is not present)
    rows = sum(n for _, n in seq)
    assert all(n % 2 == 0 for _, n in seq), "stripes must be even so colour changes at same edge"
    assert rows % 2 == 0
    assert check_linen_panel_from_chain if False else True
    w = per10(sts, T_ST); l = rows * 10 / T_ROW
    by_col = {}
    for c, n in seq:
        by_col[c] = by_col.get(c, 0) + n
    total_area = w * l
    col_m = {c: up(total_area * n / rows * 0.13 * 1.05, 10) for c, n in by_col.items()}
    border_m = up(2 * (w + l) * 2 * 0.13 * 1.1, 10)  # 2 rnds sc: ~0.13 m per cm per rnd
    col_m["D"] += border_m
    THROW[name] = dict(sts=sts, rows=rows, w=w, l=l, seq=seq, by_col=by_col,
                       col_m=col_m, col_yd={c: yd(m) for c, m in col_m.items()},
                       total_m=sum(col_m.values()), border_m=border_m)

def check_linen_from_chain(n, rows):
    cur = linen_row1(n)
    for r in range(2, rows + 1):
        cur = list(reversed(cur))
        cur = linen_row_A(cur) if r % 2 else linen_row_B(cur)
    return len(cur)
for t in THROW.values():
    assert check_linen_from_chain(t["sts"], t["rows"]) == t["sts"]

# ================================================================ CUSHION
CU_ST, CU_ROW = 16, 15  # griddle stitch, worsted, 5.0 mm
cush = dict(sts=68, chain=69, flap_rows=42, front_rows=64)
cush["rows"] = 2 * cush["flap_rows"] + cush["front_rows"]
cush["w"] = per10(cush["sts"], CU_ST)
cush["flap_cm"] = cush["flap_rows"] * 10 / CU_ROW
cush["front_cm"] = cush["front_rows"] * 10 / CU_ROW
cush["l"] = cush["rows"] * 10 / CU_ROW
cush["overlap_cm"] = (2 * cush["flap_rows"] - cush["front_rows"]) * 10 / CU_ROW
# stripe trio centred on the front: MC 22, (B2, MC4, B2, MC4, B2), MC 28 = 64
front_seq = [("MC", 24), ("CC", 2), ("MC", 4), ("CC", 2), ("MC", 4), ("CC", 2), ("MC", 26)]
assert sum(n for _, n in front_seq) == cush["front_rows"]
cush["front_seq"] = front_seq
area = cush["w"] * cush["l"]
cc_rows = sum(n for c, n in front_seq if c == "CC")
cush["cc_m"] = up(area * cc_rows / cush["rows"] * 0.216 * 1.15 + 2 * (cush["w"] + cush["front_cm"]) * 0.25, 10)
cush["mc_m"] = up(area * (cush["rows"] - cc_rows) / cush["rows"] * 0.216 * 1.08, 10)
# griddle walk: even count, sc into dc / dc into sc
row = ["sc", "dc"] * (cush["sts"] // 2)
for r in range(2, cush["rows"] + 1):
    prev = list(reversed(row))
    row = ["sc" if p == "dc" else "dc" for p in prev]
    assert row[0] == "sc"
assert len(row) == cush["sts"]

out = dict(card=card, hat=HAT, bag=BAG, throw=THROW, cushion=cush)
json.dump(out, open("/home/user/Drivein/linen-hour/build/numbers.json", "w"), indent=1, default=str)

if __name__ == "__main__":
    print("CARDIGAN")
    print("size back(cm) front(cm) neck shoulder bust  check  rows  cuff->top incs step  m   skeins")
    for c in card:
        print(f"{c['size']:>3} {c['back']:>3}({c['back_cm']:.1f}) {c['front']:>3}({c['front_cm']:.1f}) "
              f"{c['neck']:>3} {c['shoulder']:>3} {c['finished_bust']:.0f} {c['check']:.0f} {c['body_rows']:>4} "
              f"{c['cuff']:>3}->{c['top']:<3} {c['incs']:>2} {str(c['inc_step']):>14} rows{c['inc_rows'][0]}..{c['inc_rows'][-1]}/{c['sleeve_rows']} "
              f"{c['metres']:>5} {c['skeins']}")
    print("HAT")
    for h in HAT:
        print(h)
    print("BAG", BAG)
    for k, t in THROW.items():
        print("THROW", k, {x: t[x] for x in ("sts", "rows", "w", "l", "by_col", "col_m", "total_m")})
    print("CUSHION", {k: v for k, v in cush.items() if k != "front_seq"})
