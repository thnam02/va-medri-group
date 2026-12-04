"""Sinh bộ logo VA-MedRI Group từ một nguồn hình học duy nhất.

Ký hiệu "ngôi sao hội tụ": hai cánh thấu kính bắt chéo nhau — cánh dọc đỏ thẫm (Việt Nam,
màu logo Trường ĐH Y Hà Nội), cánh ngang cam (Australia, màu logo SVAU). Phần hai cánh chồng
lên nhau tô navy: đó là điểm hội tụ của nhóm, nơi hai bên gặp nhau. Toàn hình vừa là dấu cộng y tế, vừa là ngôi sao (cờ hai nước đều có sao),
vừa gợi tia sáng của đổi mới sáng tạo. Hình phẳng, ít màu, phần chồng tạo màu thứ ba —
cùng cách làm với logo các viện như Doherty, Francis Crick, Garvan.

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
import subprocess

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONT = os.path.join(ROOT, 'node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2')
BRAND = os.path.join(ROOT, 'public/brand')
PUBLIC = os.path.join(ROOT, 'public')
COMPONENT = os.path.join(ROOT, 'src/components/LogoMark.astro')
# Chữ Montserrat chỉ còn dùng cho tên nhóm trong logo trên web (Logo.astro): cắt còn các ký tự Latin cơ bản
# (U+0020–007E), giữ trục độ đậm, khoảng vài KB thay vì cả họ chữ. Khai báo trong astro.config.mjs (fonts).
LOGO_FONT = os.path.join(ROOT, 'src/assets/fonts/montserrat-logo.woff2')

# ---------- Màu (khớp nhóm --c-brand-* trong src/styles/tokens.css) ----------
INK = '#0e2a4f'         # --c-brand-core: phần giao, tên nhóm
VN = '#c61e54'          # --c-brand-vn: cánh dọc, đỏ thẫm Trường ĐH Y Hà Nội
AU = '#f04f01'          # --c-brand-au: cánh ngang, cam SVAU
SLATE = '#5a6b85'       # --c-brand-tag: dòng phụ
VN_INK = '#ff8fab'      # --c-brand-vn-on-ink (6.7:1 trên navy)
AU_INK = '#ffa507'      # --c-brand-au-on-ink, vàng SVAU (7.3:1 trên navy)
TAG_INK = '#c3d2e6'     # --c-on-ink-2
WHITE = '#ffffff'

# ---------- Hình học ký hiệu (tâm ở 0,0, nằm gọn trong ô SIZE × SIZE) ----------
SIZE = 40       # chiều dài mỗi cánh = cạnh ô vuông
PETAL = 14      # bề rộng nhất của cánh
PETAL_SMALL = 17  # favicon: cánh dày hơn để còn đủ khối ở 16px


def n(v):
    s = f'{v:.3f}'.rstrip('0').rstrip('.')
    return '0' if s in ('-0', '') else s


def lens(vertical, L=SIZE, w=PETAL):
    """Thấu kính (hai cung tròn gặp nhau ở hai đầu nhọn), dài L, rộng w."""
    h, a = L / 2, w / 2
    r = (h * h + a * a) / (2 * a)
    if vertical:
        return f'M0 {n(-h)}A{n(r)} {n(r)} 0 0 1 0 {n(h)}A{n(r)} {n(r)} 0 0 1 0 {n(-h)}Z'
    return f'M{n(-h)} 0A{n(r)} {n(r)} 0 0 1 {n(h)} 0A{n(r)} {n(r)} 0 0 1 {n(-h)} 0Z'


def mark(uid, vn, au, core, petal=PETAL):
    """Nội dung SVG của ký hiệu. vn/au/core là chuỗi thuộc tính màu (fill="…" hoặc class="…").
    core=None: bản một màu — hai cánh cùng màu vn, phần giao để rỗng."""
    dv, dh = lens(True, w=petal), lens(False, w=petal)
    if core is None:
        return f'<path d="{dv}{dh}" fill-rule="evenodd" {vn}/>'
    return (f'<clipPath id="{uid}-c"><path d="{dv}"/></clipPath>'
            f'<path d="{dv}" {vn}/><path d="{dh}" {au}/>'
            f'<path d="{dh}" clip-path="url(#{uid}-c)" {core}/>')


def fill(c):
    return c and f'fill="{c}"'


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
NAME, LAB, TAG = 'VA-MedRI', 'Group', 'Medical Research & Innovation'
NAME_W, LAB_W, TAG_W = 800, 400, 500   # "VA-MedRI" đậm, "Group" mảnh, dòng phụ vừa
NAME_TRK = -10
SPACE = 0.22  # khoảng cách "VA-MedRI" – "Group", tính theo em

SCHEMES = {
    #           cánh dọc  cánh ngang  phần giao | tên    "Group"   dòng phụ
    'color':   ((VN,      AU,         INK),     (INK,   VN,     SLATE)),
    'reverse': ((VN_INK,  AU_INK,     WHITE),   (WHITE, VN_INK, TAG_INK)),
    'white':   ((WHITE,   None,       None),    (WHITE, WHITE,  WHITE)),
    'navy':    ((INK,     None,       None),    (INK,   INK,    INK)),
}


def mark_for(scheme, uid='m'):
    vn, au, core = SCHEMES[scheme][0]
    return mark(uid, fill(vn), fill(au), fill(core))


def words(x, top, cap_h, gap, scheme, align='left'):
    """Tên + dòng phụ; cỡ dòng phụ chọn để dài đúng bằng tên. Trả về (svg, bề ngang, đáy, tỉ lệ cỡ)."""
    c_name, c_lab, c_tag = SCHEMES[scheme][1]
    size = cap_h / cap(NAME_W)
    _, w1 = text(NAME, size, 0, 0, NAME_W, NAME_TRK)
    _, w2 = text(LAB, size, 0, 0, LAB_W, NAME_TRK)
    name_w = w1 + SPACE * size + w2
    _, raw = text(TAG, 1, 0, 0, TAG_W)
    tsize = name_w / raw
    x0 = x - name_w / 2 if align == 'center' else x
    nb = top + cap_h
    tb = nb + gap + tsize * cap(TAG_W)
    d1, _ = text(NAME, size, x0, nb, NAME_W, NAME_TRK)
    d2, _ = text(LAB, size, x0 + w1 + SPACE * size, nb, LAB_W, NAME_TRK)
    d3, _ = text(TAG, tsize, x0, tb, TAG_W)
    # "Group" màu đỏ thẫm (cánh Việt Nam) ở bản màu; bản một màu giữ nguyên một màu
    body = f'<path d="{d1}" fill="{c_name}"/><path d="{d2}" fill="{c_lab}"/><path d="{d3}" fill="{c_tag}"/>'
    return body, name_w, tb, tsize / size


def doc(w, h, body, title='VA-MedRI Group'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n(w)} {n(h)}" width="{n(w)}" height="{n(h)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')


def mark_svg(scheme):
    return doc(SIZE, SIZE, f'<g transform="translate({n(SIZE / 2)} {n(SIZE / 2)})">{mark_for(scheme)}</g>')


# Bản ghép ngang, theo cạnh ký hiệu: chữ hoa của tên cao 0.4, khoảng cách chữ–ký hiệu 0.34
H_CAP, H_GAP, H_SPACE = 0.40, 0.17, 0.34


def horizontal_svg(scheme):
    tx = SIZE * (1 + H_SPACE)
    _, _, bottom, _ = words(0, 0, H_CAP * SIZE, H_GAP * SIZE, scheme)
    top = (SIZE - bottom) / 2   # canh giữa khối chữ theo chiều cao ký hiệu
    body, tw, _, ratio = words(tx, top, H_CAP * SIZE, H_GAP * SIZE, scheme)
    body = f'<g transform="translate({n(SIZE / 2)} {n(SIZE / 2)})">{mark_for(scheme)}</g>' + body
    return doc(tx + tw, SIZE, body), ratio


def stacked_svg(scheme):
    body, tw, bottom, _ = words(0, 0, 0.30 * SIZE, 0.13 * SIZE, scheme, align='center')
    width = max(SIZE, tw)
    top_text = SIZE * 1.3
    body = (f'<g transform="translate({n(width / 2)} {n(SIZE / 2)})">{mark_for(scheme)}</g>'
            f'<g transform="translate({n(width / 2)} {n(top_text)})">{body}</g>')
    return doc(width, top_text + bottom, body)


def favicon_svg():
    """Favicon: tự đổi sang bản cho nền tối khi trình duyệt ở chế độ tối."""
    style = f'<style>@media (prefers-color-scheme:dark){{.vn{{fill:{VN_INK}}}.au{{fill:{AU_INK}}}.core{{fill:{WHITE}}}}}</style>'
    g = mark('f', f'class="vn" fill="{VN}"', f'class="au" fill="{AU}"', f'class="core" fill="{INK}"', PETAL_SMALL)
    return doc(SIZE, SIZE, style + f'<g transform="translate({n(SIZE / 2)} {n(SIZE / 2)})">{g}</g>')


def tile_svg(size, bg=WHITE, scale=0.72):
    """Ô vuông có nền (apple-touch-icon, ảnh đại diện mạng xã hội)."""
    k = size * scale / SIZE
    return doc(size, size, f'<rect width="{size}" height="{size}" fill="{bg}"/>'
                           f'<g transform="translate({n(size / 2)} {n(size / 2)}) scale({n(k)})">{mark_for("color", "t")}</g>')


def component():
    """LogoMark.astro: cùng hình học, màu lấy từ biến CSS để đổi theo nền."""
    g = mark('UID', 'class="vn"', 'class="au"', 'class="core"')
    # id riêng cho từng lần dùng (src/lib/unique-id.ts): trên cùng trang có thể có nhiều ký hiệu cùng biến thể
    a, b = 'id="UID-c"', 'clip-path="url(#UID-c)"'
    assert a in g and b in g
    g = g.replace(a, 'id={`${id}-c`}').replace(b, 'clip-path={`url(#${id}-c)`}')
    g = g.replace('><', '>\n  <')
    h = SIZE / 2
    return f'''---
// Ký hiệu VA-MedRI Group "ngôi sao hội tụ": cánh dọc đỏ thẫm (Việt Nam, Trường ĐH Y Hà Nội) bắt
// chéo cánh ngang cam (Australia, SVAU), phần giao navy là điểm hội tụ của nhóm. Vừa là dấu cộng y tế, vừa
// là ngôi sao.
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
  viewBox="{n(-h)} {n(-h)} {SIZE} {SIZE}"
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
  }}

  .vn {{
    fill: var(--c-brand-vn);
  }}

  .au {{
    fill: var(--c-brand-au);
  }}

  .core {{
    fill: var(--c-brand-core);
  }}

  .vm--reverse .vn {{
    fill: var(--c-brand-vn-on-ink);
  }}

  .vm--reverse .au {{
    fill: var(--c-brand-au-on-ink);
  }}

  .vm--reverse .core {{
    fill: var(--c-paper);
  }}
</style>
'''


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
        svg, ratio = horizontal_svg(scheme)
        pngs.append((write(os.path.join(BRAND, f'va-medri-logo{suffix}.svg'), svg), 2400))
        pngs.append((write(os.path.join(BRAND, f'va-medri-logo-stacked{suffix}.svg'), stacked_svg(scheme)), 1600))
    write(os.path.join(PUBLIC, 'favicon.svg'), favicon_svg())
    tile = write(os.path.join(BRAND, 'va-medri-icon.svg'), tile_svg(512))
    write(COMPONENT, component())
    os.makedirs(os.path.dirname(LOGO_FONT), exist_ok=True)
    opts = subset.Options()
    opts.flavor = 'woff2'
    opts.layout_features = ['kern', 'liga']
    sub_font = TTFont(FONT)
    subsetter = subset.Subsetter(opts)
    subsetter.populate(unicodes=range(0x20, 0x7F))
    subsetter.subset(sub_font)
    sub_font.flavor = 'woff2'
    sub_font.save(LOGO_FONT)
    jobs = [f'{p}:{w}' for p, w in pngs]
    jobs += [f'{tile}:180:{os.path.join(PUBLIC, "apple-touch-icon.png")}',
             f'{tile}:512:{os.path.join(BRAND, "va-medri-icon-512.png")}',
             f'{os.path.join(PUBLIC, "favicon.svg")}:32:{os.path.join(PUBLIC, "favicon-32.png")}']
    subprocess.run(['node', os.path.join(os.path.dirname(__file__), 'render-png.mjs'), *jobs], check=True)
    print(f'Dòng phụ = {ratio:.3f} × cỡ tên. Đã ghi {len(jobs)} PNG và {len(pngs) + 2} SVG.')
