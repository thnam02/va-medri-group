"""Sinh bộ logo VA-MedRI Group từ một nguồn hình học duy nhất.

Theo bộ nhận diện chính thức của nhóm (15/12/2026, "Hướng dẫn nhận diện logo VAMedRI Group"; ảnh biểu tượng
gốc của bộ này lưu ở scripts/logo/source/mark-reference.webp). Ký hiệu: dấu cộng y tế
ghép từ hai mảnh hình chữ L. Mảnh trên – phải chuyển từ xanh lam sang tím rồi hồng tím; mảnh trái – dưới chuyển
từ hồng đỏ sang cam, có các đường mạch điện tử (công nghệ, trí tuệ nhân tạo). Ở ô giữa, mỗi mảnh vươn vào bằng
một phần tư hình tròn; chỗ hai phần tư chồng lên nhau là hình thấu kính đỏ, điểm hội tụ của hai mảnh. Ngôi sao
bốn cánh bên dưới, bên trái là trí tuệ nhân tạo. Hình vẽ lại bằng vector từ ảnh gốc: toạ độ tính theo điểm ảnh
của ảnh 2000 px, tâm dấu cộng ở 0,0, ký hiệu nằm gọn trong ô ±637.

Chữ trong logo theo hướng dẫn: "VAMedRI" viết liền (chỉ trong logo; trong văn bản viết "VA-MedRI Group"),
Montserrat Bold; "Group" và dòng phụ "Medical Research & Innovation" Montserrat Regular; cả ba cùng màu xanh mực
(trên nền tối: trắng). Tỉ lệ bản ngang và bản đứng đo từ file PNG của bộ nhận diện.

Chạy từ gốc repo:
    python3 scripts/logo/build_logo.py

Cần Python 3 với fonttools và brotli (pip install fonttools brotli). Chữ Montserrat được
lấy từ node_modules/@fontsource-variable/montserrat và đổi thành nét, nên file SVG xuất ra
không phụ thuộc font. Sau khi chạy xong, script gọi render-png.mjs để xuất PNG.

Đầu ra:
    public/brand/*.svg, *.png         bộ logo để tải về / in ấn
    public/favicon.svg, apple-touch-icon.png, favicon-32.png
    src/components/LogoMark.astro     ký hiệu dùng trong web (màu qua biến CSS)
"""
import os
import re
import subprocess

from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONT = os.path.join(ROOT, 'node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')
BRAND = os.path.join(ROOT, 'public/brand')
PUBLIC = os.path.join(ROOT, 'public')
COMPONENT = os.path.join(ROOT, 'src/components/LogoMark.astro')

# ---------- Màu chữ (khớp nhóm --c-brand-* trong src/styles/tokens.css) ----------
INK = '#0e2a4f'         # --c-brand-core: xanh mực #0E2A4F của bộ nhận diện, cho cả tên, "Group" và dòng phụ
WHITE = '#ffffff'

# ---------- Màu ký hiệu (khớp --c-brand-mark-* trong tokens.css; đo từ ảnh gốc) ----------
# Hướng dẫn ghi: khối trên #0A35C2 → #6B2399 → #D31A79, khối dưới #EA2F5F → #E8842F, ngôi sao #E8842F → #E5333A.
# Các điểm dừng dưới đây đo từ file PNG gốc để bản vẽ lại trùng màu với bản của nhóm (lệch trung bình dưới 4/255).
# Mỗi mảng là các điểm dừng của dải màu: a = mảnh trên – phải, b = mảnh trái – dưới (và ngôi sao),
# l = hình thấu kính ở giữa, s = ngôi sao. Bản "reverse" (nền navy, nền xanh) làm sáng đầu xanh lam để không chìm vào nền.
PALETTES = {
    'color':   {'a': ('#032cb7', '#5f2198', '#d31772'), 'b': ('#e92f57', '#e8812f'), 'l': ('#e5265b', '#ee4c32'),
                's': ('#e63332', '#e68413')},
    'reverse': {'a': ('#6f8cff', '#8b3fd6', '#e8268a'), 'b': ('#f0436a', '#f29038'), 'l': ('#ee3463', '#f45a3a'),
                's': ('#f04545', '#f29a2e')},
}
TOKENS = {'a': ('mark-a1', 'mark-a2', 'mark-a3'), 'b': ('mark-b1', 'mark-b2'), 'l': ('mark-l1', 'mark-l2'),
          's': ('mark-s1', 'mark-s2')}

# ---------- Hình học ký hiệu (đơn vị = điểm ảnh của ảnh gốc 2000 px, tâm ở 0,0) ----------
D = 637        # nửa cạnh ô chứa ký hiệu = tầm với của mỗi cánh
C = 212.5      # nửa bề rộng cánh; ô giữa là [-C, C]²
RO = 50        # bo góc ngoài
RI = 150       # bo góc trong (chỗ hai cánh của một mảnh gặp nhau)
R = 2 * C      # bán kính phần tư hình tròn mỗi mảnh vươn vào ô giữa
STAR = (-426.5, 423.5)   # tâm ngôi sao
STAR_TIP = 104           # đầu cánh sao (trước khi bo tròn) ở (±STAR_TIP, ±STAR_TIP) quanh tâm
STAR_PULL = 52           # cạnh lõm: hai điểm điều khiển của đường cong bậc ba ở giữa cạnh, cách đầu cánh STAR_PULL
STAR_ROUND = 11          # bo tròn đầu cánh: cắt mỗi cạnh một đoạn dài chừng này rồi nối bằng cung tròn
SIZE = 40      # cạnh ký hiệu trong các bản ghép với chữ (đơn vị của file SVG ghép)

# Đường mạch trên mảnh trái – dưới, toạ độ theo ảnh gốc (0..2000), chép từ ảnh. Mỗi đường: (độ rộng, điểm…).
# Vòng: (tâm, bán kính vòng, độ dày vòng, bán kính chấm giữa). Chấm: (tâm, bán kính).
TRACES_BRIGHT = [  # trắng, độ đục 0.58
    (9, (355, 972), (435, 894), (601, 894)),
    (9, (340, 967), (627, 966), (676, 1016), (741, 1016)),
    (5, (369, 1003.5), (567.5, 1003.5), (637.5, 1072.5), (738.5, 1072.5)),
    (5, (405, 1222), (483.5, 1143.5), (774, 1143.5), (821, 1187.5)),
    (5, (340, 1190), (562.5, 1190)),
    (9, (1042.5, 1321.5), (1042.5, 1385), (995, 1432.5), (995, 1660)),
    (5, (1097.5, 1324), (1097.5, 1422.5), (1030, 1490), (1030, 1660)),
    (9, (926.5, 1456), (926.5, 1614), (970, 1657.5)),
    (5, (1206.5, 1244), (1167.5, 1283), (1167.5, 1571), (1230, 1633.5)),
]
RINGS_BRIGHT = [
    ((601, 894), 26.5, 5, 14.5), ((741, 1016), 26.5, 5, 14.5), ((738.5, 1072.5), 17, 4, 10),
    ((821, 1187.5), 20, 4, 9), ((562.5, 1190), 21, 4, 9.5), ((1042.5, 1321.5), 26.5, 5, 13.5),
    ((1097.5, 1324), 16.5, 4, 10), ((926.5, 1456), 26.5, 5, 15), ((1206.5, 1244), 17.5, 4, 9),
    ((1206.5, 1495), 17.5, 4, 9),
]
DOTS_BRIGHT = [((502.5, 832.5), 19), ((864, 1552.5), 18.5), ((369, 1003.5), 9), ((483.5, 1143.5), 9),
               ((1167.5, 1571), 9)]
TRACES_FAINT = [  # trắng, độ đục 0.12
    (4.5, (340, 850), (569, 850), (610, 809), (771.5, 809)),
    (4.5, (350, 897), (441.5, 806), (541, 806)),
    (10, (350, 995), (467.5, 879), (655, 879)),
    (4.5, (390, 1003.5), (615, 1003.5), (694, 1082.5), (810, 1082.5)),
    (4.5, (355, 1202), (457.5, 1104), (540, 1104)),
    (4.5, (842.5, 1291), (842.5, 1450), (881, 1488.5), (881, 1660)),
    (4.5, (840, 1515), (840, 1610), (880, 1650)),
    (9, (912.5, 1403.5), (912.5, 1587.5), (965, 1640)),
    (4.5, (1106.5, 1252.5), (1106.5, 1367.5), (1030, 1444), (1030, 1490)),
    (4.5, (1126.5, 1516.5), (1126.5, 1596), (1185, 1654.5)),
]
DOTS_FAINT = [((771.5, 809), 10), ((541, 806), 10), ((655, 879), 15), ((390, 1003.5), 9), ((810, 1082.5), 10),
              ((540, 1104), 10), ((520, 1167.5), 10), ((842.5, 1291), 10), ((840, 1515), 10), ((912.5, 1403.5), 14),
              ((1106.5, 1252.5), 10), ((1126.5, 1516.5), 10), ((1189, 1536), 10), ((906, 1215), 10)]


def n(v):
    s = f'{v:.3f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def piece_a():
    """Mảnh trên – phải: cánh trên, cánh phải và phần tư hình tròn tâm ở góc trên – phải ô giữa."""
    return (f'M{n(-C)} {n(-D + RO)}A{RO} {RO} 0 0 1 {n(-C + RO)} {-D}H{n(C - RO)}A{RO} {RO} 0 0 1 {n(C)} {n(-D + RO)}'
            f'V{n(-C - RI)}A{RI} {RI} 0 0 0 {n(C + RI)} {n(-C)}H{D - RO}A{RO} {RO} 0 0 1 {D} {n(-C + RO)}'
            f'V{n(C - RO)}A{RO} {RO} 0 0 1 {D - RO} {n(C)}H{n(C)}A{n(R)} {n(R)} 0 0 1 {n(-C)} {n(-C)}Z')


def piece_b():
    """Mảnh trái – dưới: cánh trái, cánh dưới và phần tư hình tròn tâm ở góc dưới – trái ô giữa."""
    return (f'M{-D} {n(-C + RO)}A{RO} {RO} 0 0 1 {-D + RO} {n(-C)}H{n(-C)}A{n(R)} {n(R)} 0 0 1 {n(C)} {n(C)}'
            f'V{D - RO}A{RO} {RO} 0 0 1 {n(C - RO)} {D}H{n(-C + RO)}A{RO} {RO} 0 0 1 {n(-C)} {D - RO}'
            f'V{n(C + RI)}A{RI} {RI} 0 0 0 {n(-C - RI)} {n(C)}H{-D + RO}A{RO} {RO} 0 0 1 {-D} {n(C - RO)}Z')


def lens():
    """Phần hai mảnh chồng nhau ở ô giữa: thấu kính nối hai góc trên – trái và dưới – phải."""
    return f'M{n(-C)} {n(-C)}A{n(R)} {n(R)} 0 0 1 {n(C)} {n(C)}A{n(R)} {n(R)} 0 0 1 {n(-C)} {n(-C)}Z'


def _split(p, t):
    """Chia đường cong bậc ba p (4 điểm) tại t (de Casteljau): trả về hai nửa."""
    lerp = lambda a, b: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)
    a, b, c = lerp(p[0], p[1]), lerp(p[1], p[2]), lerp(p[2], p[3])
    d, e = lerp(a, b), lerp(b, c)
    f = lerp(d, e)
    return (p[0], a, d, f), (f, e, c, p[3])


def star():
    """Ngôi sao bốn cánh, đầu cánh chéo góc, bốn cạnh lõm (đường cong bậc ba khớp với ảnh gốc), đầu cánh bo tròn."""
    import math
    x, y = STAR
    t, k = STAR_TIP, STAR_PULL
    tips = [(x - t, y - t), (x + t, y - t), (x + t, y + t), (x - t, y + t)]
    ctrl = [(x, y - t + k), (x + t - k, y), (x, y + t - k), (x - t + k, y)]
    sides = []
    for i in range(4):
        a, b = tips[i], tips[(i + 1) % 4]
        cv = (a, ctrl[i], ctrl[i], b)
        # cắt hai đầu sao cho đoạn bỏ đi dài khoảng STAR_ROUND
        tau = STAR_ROUND / math.dist(a, _split(cv, 0.5)[0][3]) / 2
        cv = _split(_split(cv, tau)[1], 1 - tau / (1 - tau))[0]
        sides.append(cv)
    d = f'M{n(sides[0][0][0])} {n(sides[0][0][1])}'
    for i, cv in enumerate(sides):
        d += 'C' + ' '.join(f'{n(px)} {n(py)}' for px, py in cv[1:])
        nxt = sides[(i + 1) % 4]
        # cung nối tiếp tuyến: góc quay giữa hướng cuối cạnh này và hướng đầu cạnh sau
        d1 = (cv[3][0] - cv[2][0], cv[3][1] - cv[2][1])
        d2 = (nxt[1][0] - nxt[0][0], nxt[1][1] - nxt[0][1])
        turn = abs(math.atan2(d1[0] * d2[1] - d1[1] * d2[0], d1[0] * d2[0] + d1[1] * d2[1]))
        r = math.dist(cv[3], nxt[0]) / (2 * math.sin(turn / 2))
        d += f'A{n(r)} {n(r)} 0 0 1 {n(nxt[0][0])} {n(nxt[0][1])}'
    return d + 'Z'


def _pt(p):
    return f'{n(p[0] - 1000)} {n(p[1] - 1000)}'


def traces(faint):
    """Đường mạch (nét trắng trong suốt), toạ độ đổi từ ảnh gốc về tâm 0,0."""
    lines = TRACES_FAINT if faint else TRACES_BRIGHT
    out = []
    for w in sorted({line[0] for line in lines}):
        d = ''.join('M' + 'L'.join(_pt(p) for p in line[1:]) for line in lines if line[0] == w)
        out.append(f'<path d="{d}" stroke-width="{n(w)}"/>')
    if faint:
        dots = DOTS_FAINT
        rings = ''
    else:
        dots = DOTS_BRIGHT + [(c, dot) for c, _, _, dot in RINGS_BRIGHT]
        rings = ''.join(f'<circle cx="{n(c[0] - 1000)}" cy="{n(c[1] - 1000)}" r="{n(r)}" stroke-width="{n(sw)}"/>'
                        for c, r, sw, _ in RINGS_BRIGHT)
    dots = ''.join(f'<circle cx="{n(c[0] - 1000)}" cy="{n(c[1] - 1000)}" r="{n(r)}" stroke="none" fill="#fff"/>'
                   for c, r in dots)
    return ''.join(out) + rings + dots


def gradient(uid, key, stops, x1, y1, x2, y2):
    """Dải màu theo đường chéo, toạ độ trong hệ của ký hiệu. stops: chuỗi màu hoặc chuỗi thuộc tính."""
    k = len(stops) - 1
    s = ''.join(f'<stop offset="{n(i / k)}" {c}/>' for i, c in enumerate(stops))
    return (f'<linearGradient id="{uid}-{key}" gradientUnits="userSpaceOnUse" x1="{n(x1)}" y1="{n(y1)}" '
            f'x2="{n(x2)}" y2="{n(y2)}">{s}</linearGradient>')


def mark(uid, stops, detail='full'):
    """Nội dung SVG của ký hiệu, toạ độ ±637 quanh 0,0.
    stops: {'a': (…), 'b': (…), 'l': (…)} — mỗi phần tử là chuỗi thuộc tính cho <stop> (stop-color="…" hoặc style="…").
    detail: 'full' = có đường mạch mờ và viền sáng mềm (bộ logo cỡ lớn); 'web' = chỉ đường mạch sáng (ký hiệu
    trên web); 'mini' = không đường mạch (favicon)."""
    sx, sy = STAR
    defs = (gradient(uid, 'a', stops['a'], -375, -375, 175, 175)
            + gradient(uid, 'b', stops['b'], -275, -275, 300, 300)
            + gradient(uid, 'l', stops['l'], -200, -200, 210, 210)
            + gradient(uid, 's', stops['s'], sx - 32, sy + 32, sx + 71, sy - 71))
    pa, pb = piece_a(), piece_b()
    body = f'<g class="pb"><path d="{pb}" fill="url(#{uid}-b)"/>'
    if detail != 'mini':
        defs += f'<clipPath id="{uid}-cb"><path d="{pb}"/></clipPath>'
        body += f'<g clip-path="url(#{uid}-cb)" fill="none" stroke="#fff" stroke-linejoin="round">'
        if detail == 'full':
            body += f'<g stroke-opacity=".12" fill-opacity=".12">{traces(True)}</g>'
        body += f'<g stroke-opacity=".58" fill-opacity=".58">{traces(False)}</g>'
        if detail == 'full':
            body += glow(pb, uid)
        body += '</g>'
    body += '</g>'
    body += f'<path class="pa" d="{pa}" fill="url(#{uid}-a)"/>'
    if detail == 'full':
        defs += f'<clipPath id="{uid}-ca"><path d="{pa}"/></clipPath>'
        defs += (f'<filter id="{uid}-g" filterUnits="userSpaceOnUse" x="{-D - 20}" y="{-D - 20}" width="{2 * D + 40}" '
                 f'height="{2 * D + 40}"><feGaussianBlur stdDeviation="6"/></filter>')
        body += f'<g clip-path="url(#{uid}-ca)" fill="none" stroke="#fff">{glow(pa, uid)}</g>'
    body += f'<path class="lens" d="{lens()}" fill="url(#{uid}-l)"/>'
    body += f'<path class="star" d="{star()}" fill="url(#{uid}-s)"/>'
    if detail == 'full':
        defs += f'<clipPath id="{uid}-cs"><path d="{star()}"/></clipPath>'
        body += f'<g clip-path="url(#{uid}-cs)" fill="none" stroke="#fff">{glow(star(), uid)}</g>'
    return f'<defs>{defs}</defs>{body}'


def glow(d, uid):
    """Viền sáng mềm ở mép trong của hình, như ảnh gốc: nét trắng mờ làm nhoè, cắt theo hình."""
    return f'<path d="{d}" stroke-width="16" stroke-opacity=".3" filter="url(#{uid}-g)"/>'


def mono(color):
    """Bản một màu: hai mảnh và ngôi sao, không dải màu, không đường mạch."""
    return f'<path d="{piece_a()}{piece_b()}{star()}" fill="{color}"/>'


def colored(scheme, uid, detail='full'):
    pal = PALETTES[scheme]
    return mark(uid, {k: tuple(f'stop-color="{c}"' for c in v) for k, v in pal.items()}, detail)


def place(scheme, cx, cy, size, uid='m', detail='full'):
    """Ký hiệu cạnh `size`, tâm ở (cx, cy)."""
    inner = mono(MONO[scheme]) if scheme in MONO else colored(scheme, uid, detail)
    return f'<g transform="translate({n(cx)} {n(cy)}) scale({size / (2 * D):.6f})">{inner}</g>'


MONO = {'white': WHITE, 'navy': INK}


# ---------- Chữ → nét ----------
_fonts = {}


def _font(weight):
    if weight not in _fonts:
        f = instancer.instantiateVariableFont(TTFont(FONT), {'wght': weight})
        _fonts[weight] = (f, _kerning(f))
    return _fonts[weight]


def _kerning(f):
    pairs, classes = {}, []
    gpos = f['GPOS'].table
    idx = set()
    for fr in gpos.FeatureList.FeatureRecord:
        if fr.FeatureTag == 'kern':
            idx.update(fr.Feature.LookupListIndex)
    for i in sorted(idx):
        lk = gpos.LookupList.Lookup[i]
        for st in lk.SubTable:
            if lk.LookupType == 9:
                st = st.ExtSubTable
            if not hasattr(st, 'PairSet') and not hasattr(st, 'Class1Record'):
                continue
            if st.Format == 1:
                for g1, ps in zip(st.Coverage.glyphs, st.PairSet):
                    for pvr in ps.PairValueRecord:
                        pairs.setdefault((g1, pvr.SecondGlyph), getattr(pvr.Value1, 'XAdvance', 0) or 0)
            else:
                classes.append((set(st.Coverage.glyphs), st.ClassDef1.classDefs, st.ClassDef2.classDefs, st.Class1Record))
    return pairs, classes


def _kern(kt, a, b):
    pairs, classes = kt
    if (a, b) in pairs:
        return pairs[(a, b)]
    for cov, cd1, cd2, recs in classes:
        if a in cov:
            v = recs[cd1.get(a, 0)].Class2Record[cd2.get(b, 0)].Value1
            return getattr(v, 'XAdvance', 0) or 0
    return 0


def text(s, size, x, y, weight, tracking=0):
    """(path d, bề ngang). y là đường chân chữ; tracking tính theo phần nghìn em."""
    f, kt = _font(weight)
    upm = f['head'].unitsPerEm
    cmap, gs, hmtx = f.getBestCmap(), f.getGlyphSet(), f['hmtx']
    pen = SVGPathPen(gs, ntos=n)
    k = size / upm
    cx = 0
    names = [cmap[ord(c)] for c in s]
    for i, g in enumerate(names):
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, x + cx * k, y)))
        cx += hmtx[g][0]
        if i + 1 < len(names):
            cx += _kern(kt, g, names[i + 1]) + tracking * upm / 1000
    return pen.getCommands(), cx * k


def cap(weight):
    f, _ = _font(weight)
    return f['OS/2'].sCapHeight / f['head'].unitsPerEm


# ---------- Chữ đi kèm ----------
NAME, LAB, TAG = 'VAMedRI', 'Group', 'Medical Research & Innovation'
NAME_W, LAB_W, TAG_W = 700, 400, 400   # Bold, Regular, Regular; khoảng cách chữ mặc định

SCHEMES = {
    # màu chữ (ký hiệu: PALETTES cho color/reverse, MONO cho white/navy)
    'color': INK,
    'reverse': WHITE,
    'white': WHITE,
    'navy': INK,
}


def ink(s, weight):
    """(lề trái của nét chữ, bề ngang nét chữ), tính theo chiều cao chữ hoa."""
    f, kt = _font(weight)
    capu = f['OS/2'].sCapHeight
    gs, cmap, hmtx = f.getGlyphSet(), f.getBestCmap(), f['hmtx']
    names = [cmap[ord(c)] for c in s]
    xs, cx = [], 0
    for i, g in enumerate(names):
        bp = BoundsPen(gs)
        gs[g].draw(bp)
        if bp.bounds:
            xs += [cx + bp.bounds[0], cx + bp.bounds[2]]
        cx += hmtx[g][0]
        if i + 1 < len(names):
            cx += _kern(kt, g, names[i + 1])
    return min(xs) / capu, (max(xs) - min(xs)) / capu


def name_line(x, base, cap_h, space, color):
    """"VAMedRI Group": mép trái nét chữ ở x, chân chữ ở base, `space` = khoảng trống giữa hai chữ (theo chiều cao
    chữ hoa; "Group" cùng chiều cao chữ hoa với "VAMedRI"). Trả về (svg, bề ngang nét chữ)."""
    size = cap_h / cap(NAME_W)
    l1, w1 = ink(NAME, NAME_W)
    l2, w2 = ink(LAB, LAB_W)
    d1, _ = text(NAME, size, x - l1 * cap_h, base, NAME_W)
    d2, _ = text(LAB, size, x + (w1 + space - l2) * cap_h, base, LAB_W)
    return f'<path d="{d1}{d2}" fill="{color}"/>', (w1 + space + w2) * cap_h


def tag_line(x, base, cap_h, color):
    l, w = ink(TAG, TAG_W)
    d, _ = text(TAG, cap_h / cap(TAG_W), x - l * cap_h, base, TAG_W)
    return f'<path d="{d}" fill="{color}"/>', w * cap_h


def doc(w, h, body, title='VA-MedRI Group'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n(w)} {n(h)}" width="{n(w)}" height="{n(h)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')


def mark_svg(scheme):
    return doc(SIZE, SIZE, place(scheme, SIZE / 2, SIZE / 2, SIZE))


# Bản ngang (logo chính), đo từ VAMedRi_Logo_Horizontal_Color.png, theo cạnh ký hiệu S: chữ cách ký hiệu 0,094 S
# (hướng dẫn: 0,3 bề rộng một nhánh); tên: chữ hoa cao 0,3715 S, đỉnh chữ hoa ở 0,130 S, hai chữ cách nhau
# 0,44 chiều cao chữ hoa; dòng phụ: chữ hoa cao 0,1975 S, chân chữ ở 0,934 S, lùi vào 0,0345 S.
H_GAP, H_CAP, H_TOP, H_SPACE = 0.094, 0.3715, 0.130, 0.44
H_TAG_CAP, H_TAG_BASE, H_TAG_IN = 0.1975, 0.934, 0.0345
# Bản đứng: chỉ có tên, canh giữa dưới ký hiệu (hướng dẫn: cách 0,25 bề rộng nhánh); đo từ VAMedRi_Logo_Vertical_Color.png.
V_GAP, V_CAP, V_SPACE = 0.0775, 0.1012, 0.37


def horizontal_svg(scheme):
    color, s = SCHEMES[scheme], SIZE
    x = s * (1 + H_GAP)
    name, nw = name_line(x, s * (H_TOP + H_CAP), s * H_CAP, H_SPACE, color)
    tag, tw = tag_line(x + s * H_TAG_IN, s * H_TAG_BASE, s * H_TAG_CAP, color)
    body = place(scheme, s / 2, s / 2, s) + name + tag
    return doc(x + max(nw, s * H_TAG_IN + tw), s, body)


def stacked_svg(scheme):
    color, s = SCHEMES[scheme], SIZE
    _, nw = name_line(0, 0, s * V_CAP, V_SPACE, color)
    width = max(s, nw)
    base = s * (1 + V_GAP + V_CAP)
    name, _ = name_line((width - nw) / 2, base, s * V_CAP, V_SPACE, color)
    f, _ = _font(LAB_W)
    gs = f.getGlyphSet()
    bp = BoundsPen(gs)
    gs[f.getBestCmap()[ord('p')]].draw(bp)
    descent = -bp.bounds[1] / f['OS/2'].sCapHeight * s * V_CAP   # đuôi chữ "p"
    return doc(width, base + descent, place(scheme, width / 2, s / 2, s) + name)


def favicon_svg():
    """Favicon: không đường mạch; tự đổi sang bảng màu cho nền tối khi trình duyệt ở chế độ tối."""
    stops, dark = {}, []
    for key, colors in PALETTES['color'].items():
        attrs = []
        for i, c in enumerate(colors):
            attrs.append(f'class="{key}{i}" stop-color="{c}"')
            dark.append(f'.{key}{i}{{stop-color:{PALETTES["reverse"][key][i]}}}')
        stops[key] = tuple(attrs)
    style = f'<style>@media (prefers-color-scheme:dark){{{"".join(dark)}}}</style>'
    g = mark('f', stops, 'mini')
    return doc(SIZE, SIZE, style + f'<g transform="translate({n(SIZE / 2)} {n(SIZE / 2)}) scale({SIZE / (2 * D):.6f})">{g}</g>')


def tile_svg(size, bg=WHITE, scale=0.72):
    """Ô vuông có nền (apple-touch-icon, ảnh đại diện mạng xã hội)."""
    return doc(size, size, f'<rect width="{size}" height="{size}" fill="{bg}"/>' + place('color', size / 2, size / 2, size * scale, 't'))


def component():
    """LogoMark.astro: cùng hình học (chỉ đường mạch sáng), màu lấy từ biến CSS để đổi theo nền."""
    stops = {k: tuple(f'style="stop-color:var(--m-{key})"' for key in TOKENS[k]) for k in TOKENS}
    g = mark('UID', stops, 'web')
    # id riêng cho từng lần dùng (src/lib/unique-id.ts): trên cùng trang có thể có nhiều ký hiệu cùng biến thể
    g = re.sub(r'(\w[\w-]*)="([^"]*)UID([^"]*)"', lambda m: f'{m[1]}={{`{m[2]}${{id}}{m[3]}`}}', g)
    assert 'UID' not in g
    # nét trắng của đường mạch lấy màu qua biến CSS như mọi màu khác của web
    g = g.replace('"#fff"', '"currentColor"')
    assert '#' not in g.replace('url(#', '')
    g = re.sub(r'><(?!/stop|stop)', '>\n  <', g)
    tokens = '\n'.join(f'    --m-{key}: var(--c-brand-{key});' for keys in TOKENS.values() for key in keys)
    tokens_rev = '\n'.join(f'    --m-{key}: var(--c-brand-{key}-on-ink);' for keys in TOKENS.values() for key in keys)
    return f"""---
// Ký hiệu VA-MedRI Group: dấu cộng y tế ghép từ hai mảnh chữ L (trên – phải xanh lam → hồng tím; trái – dưới
// hồng đỏ → cam, có đường mạch điện tử), chỗ hai mảnh chồng nhau ở ô giữa là hình thấu kính đỏ, kèm ngôi sao
// bốn cánh. Các lớp pb, pa, lens, star dùng cho hiệu ứng mở đầu (LogoIntro.astro).
// FILE TỰ SINH bởi scripts/logo/build_logo.py — sửa hình trong script rồi chạy lại, đừng sửa tay.
import {{ uniqueId }} from '../lib/unique-id';

interface Props {{
  /** color = nền sáng; reverse = nền navy/tối. */
  variant?: 'color' | 'reverse';
  /** Cạnh, px. */
  size?: number;
}}

const {{ variant = 'color', size = 40 }} = Astro.props;
const id = uniqueId(`vm-${{variant}}`);
---

<svg
  class:list={{['vm', `vm--${{variant}}`]}}
  viewBox="{-D} {-D} {2 * D} {2 * D}"
  width={{size}}
  height={{size}}
  aria-hidden="true"
  focusable="false"
>
  {g}
</svg>

<style>
  .vm {{
    flex: none;
    display: block;
    color: var(--c-paper);
{tokens}
  }}

  .vm--reverse {{
{tokens_rev}
  }}
</style>
"""


def write(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w') as fh:
        fh.write(content)
    return path


if __name__ == '__main__':
    # xoá bản cũ để không sót file của phương án trước
    if os.path.isdir(BRAND):
        for old in os.listdir(BRAND):
            if old.startswith('va-medri-'):
                os.remove(os.path.join(BRAND, old))
    pngs = []
    for scheme in SCHEMES:
        suffix = '' if scheme == 'color' else f'-{scheme}'
        pngs.append((write(os.path.join(BRAND, f'va-medri-mark{suffix}.svg'), mark_svg(scheme)), 1024))
        pngs.append((write(os.path.join(BRAND, f'va-medri-logo{suffix}.svg'), horizontal_svg(scheme)), 2400))
        pngs.append((write(os.path.join(BRAND, f'va-medri-logo-stacked{suffix}.svg'), stacked_svg(scheme)), 1600))
    write(os.path.join(PUBLIC, 'favicon.svg'), favicon_svg())
    tile = write(os.path.join(BRAND, 'va-medri-icon.svg'), tile_svg(512))
    write(COMPONENT, component())
    jobs = [f'{p}:{w}' for p, w in pngs]
    jobs += [f'{tile}:180:{os.path.join(PUBLIC, "apple-touch-icon.png")}',
             f'{tile}:512:{os.path.join(BRAND, "va-medri-icon-512.png")}',
             f'{os.path.join(PUBLIC, "favicon.svg")}:32:{os.path.join(PUBLIC, "favicon-32.png")}']
    subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'render-png.mjs'), *jobs], check=True)
    print(f'Đã ghi {len(jobs)} PNG và {len(pngs) + 2} SVG.')
