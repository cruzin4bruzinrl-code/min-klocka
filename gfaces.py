"""Galleriurtavlor med riktiga förloppsbågar. Kör: python3 gfaces.py  -> g_<nyckel>.bin + g_<nyckel>_live.json + gfaces.json"""
import sys, json, math
from gal import *
from PIL import ImageFilter

FACES = []
def face(fn): FACES.append(fn); return fn


def ring(col, track, width, a0=-140, a1=140, glow=False):
    """Bågmätare: spår + fyllning med runda ändar."""
    def d(c, f):
        w = c.get_target().get_width(); h = c.get_target().get_height(); cx, cy = w / 2, h / 2; r = min(w, h) / 2 - width / 2 - 1
        arc(c, cx, cy, r, a0, a1, width, track)
        if f > 0.001:
            e = a0 + (a1 - a0) * f
            if glow: arc(c, cx, cy, r, a0, e, width + 6, col, alpha=0.25)
            arc(c, cx, cy, r, a0, e, width, col)
    return d


def hbar(col, track, rad=None):
    def d(c, f):
        w = c.get_target().get_width(); h = c.get_target().get_height(); rr = rad if rad is not None else h / 2
        rrect(c, 0, 0, w, h, rr, track)
        if f > 0.001: rrect(c, 0, 0, max(h, w * f), h, rr, col)
    return d


def segs(col, track, n=10, gap=3, vertical=False):
    def d(c, f):
        w = c.get_target().get_width(); h = c.get_target().get_height(); on = round(f * n)
        for i in range(n):
            if vertical:
                sh = (h - gap * (n - 1)) / n; y = h - (i + 1) * sh - i * gap; rrect(c, 0, y, w, sh, 2, col if i < on else track)
            else:
                sw = (w - gap * (n - 1)) / n; x = i * (sw + gap); rrect(c, x, 0, sw, h, 2, col if i < on else track)
    return d


def dot(F, x, y, r, col):
    d = ImageDraw.Draw(F.bg); d.ellipse((x - r, y - r, x + r, y + r), fill=rgb(col))


def grad_bg(top, bot, extra=None):
    s, c = canvas(); g = cairo.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, *hexc(top)); g.add_color_stop_rgb(1, *hexc(bot))
    c.set_source(g); c.paint()
    if extra: extra(c)
    return surf_to_img(s)


# ---------------------------------------------------------------- 1. Aktivitet
@face
def aktivitet():
    F = Face('g_aktivitet', 'Aktivitet', 'Tre ringar som fylls på riktigt: steg, kcal och puls. Stor tid och batteristapel.', 0x86B30001, '#ff9f0a', '#30d158')
    F.background(grad_bg('#000000', '#0b0b10'))
    big = font('InterDisplay-Bold', 66); sm = font('InterDisplay-SemiBold', 15); lab = font('InterDisplay-SemiBold', 10)
    w, h = F.digits(HOUR, 14, 30, big, '#ffffff'); F.digits(MIN, 14 + w + 14, 30, big, '#ffffff', tpl='minute')
    dot(F, 14 + w + 7, 30 + h * 0.36, 4, '#ff9f0a'); dot(F, 14 + w + 7, 30 + h * 0.72, 4, '#ff9f0a')
    F.weekday(16, 108, sm, '#ff9f0a'); F.digits(DAY, 60, 108, sm, '#ffffff', tpl='day')
    F.progress(BATT, 172, 14, 54, 8, hbar('#30d158', '#1c2a20'), 11, 28)
    cols = [('#ff9f0a', '#3a2604', STEPS, 'STEG'), ('#30d158', '#0c3318', KCAL, 'KCAL'), ('#ff375f', '#3d0d18', BPM, 'PULS')]
    for i, (col, tr, typ, name) in enumerate(cols):
        x = 12 + i * 76
        F.text(x + 32, 186, name, lab, col, 'mm')
        F.progress(typ, x, 154, 64, 64, ring(col, tr, 9))
        vw = DIGITS[typ] * (sm.getbbox('0')[2] + 1)
        F.digits(typ, x + 32 - vw // 2, 228, sm, '#ffffff', track=1)
    return F


# ---------------------------------------------------------------- 2. Tempomätare
@face
def tempo():
    F = Face('g_tempo', 'Tempomätare', 'En stor bågmätare för stegen överst, med tid i mitten. Kcal och puls som staplar.', 0x86B30002, '#64d2ff', '#5e5ce6')
    def ex(c):
        for k in range(41):
            a = -130 + k * 260 / 40; r0, r1 = (101, 108) if k % 5 == 0 else (104, 108)
            c.set_source_rgba(1, 1, 1, .35 if k % 5 == 0 else .15); c.set_line_width(2)
            c.move_to(120 + r0 * math.sin(math.radians(a)), 128 - r0 * math.cos(math.radians(a)))
            c.line_to(120 + r1 * math.sin(math.radians(a)), 128 - r1 * math.cos(math.radians(a))); c.stroke()
    F.background(grad_bg('#0a1020', '#04060c', ex))
    big = font('BebasApp', 70); sm = font('InterDisplay-SemiBold', 14); lab = font('InterDisplay-SemiBold', 9)
    w, h = F.digits(HOUR, 120 - 0, 78, big, '#ffffff')
    # tiden centreras: flytta hour-posten
    F.recs[-1][19:21] = struct.pack('<H', 120 - w - 4); F.layers[-1] = (120 - w - 4,) + F.layers[-1][1:]
    F.digits(MIN, 124, 78, big, '#ffffff', tpl='minute')
    dot(F, 120, 78 + h * 0.35, 3.5, '#64d2ff'); dot(F, 120, 78 + h * 0.68, 3.5, '#64d2ff')
    F.text(120, 160, 'STEG', lab, '#64d2ff', 'mm')
    F.progress(STEPS, 26, 34, 188, 188, ring('#64d2ff', '#14243a', 14, -130, 130, glow=True), 21, 24)
    vw = 5 * (sm.getbbox('0')[2]); F.digits(STEPS, 120 - vw // 2, 170, sm, '#ffffff')
    F.weekday(92, 58, lab, '#8ea0c0'); F.digits(DAY, 130, 58, lab, '#8ea0c0', tpl='day')
    F.text(22, 232, 'KCAL', lab, '#ff9f0a'); F.text(126, 232, 'PULS', lab, '#ff375f')
    F.progress(KCAL, 22, 246, 92, 10, hbar('#ff9f0a', '#2a1c08'), 11, 24)
    F.progress(BPM, 126, 246, 92, 10, hbar('#ff375f', '#2a0a12'), 11, 24)
    F.digits(KCAL, 80, 230, lab, '#ffffff'); F.digits(BPM, 196, 230, lab, '#ffffff')
    F.progress(BATT, 104, 262, 32, 6, hbar('#30d158', '#14241a'), 6, 32)
    return F


if __name__ == '__main__':
    only = sys.argv[1:]
    meta = []
    for fn in FACES:
        F = fn()
        if only and F.key not in only: continue
        out = F.build(); print(F.key, len(out), 'res', len(F.res))
        assert len(out) <= 400000, F.key
        open(F.key + '.bin', 'wb').write(out); F.render().save('/tmp/' + F.key + '.png')
        json.dump(F.live(), open(F.key + '_live.json', 'w'))
        meta.append(dict(key=F.key, name=F.name, desc=F.desc, c1=F.c1, c2=F.c2))
    if not only: json.dump(meta, open('gfaces.json', 'w'), ensure_ascii=False, indent=0)
