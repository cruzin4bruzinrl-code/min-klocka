"""Bygger urtavlor i klockans galleriformat (samma som Triacles officiella), med riktiga förloppsbågar.

Formatkunskap (se ref/officiella/README.md):
- post 54 byte: byte 0 sort, 19-22 x/y, 28 första resurs, 37 datatyp, 40 antal bilder i förlopp
- cf4 = RGB565 storändian, cf15 = RGB565 lilländian + alfaplan, cf20 = radkodad RGB565 (bakgrund)
"""
import struct, math, io, json, base64, sys
sys.path.insert(0, '/home/claude/min-klocka')
import dial
import cairo
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 240, 284
FONTS = '/home/claude/fonts/'
T0 = dial.Dial(open('/home/claude/min-klocka/ref/officiella/ringar_puls_kcal.bin', 'rb').read())
T1 = dial.Dial(open('/home/claude/min-klocka/ref/officiella/bagar_digital.bin', 'rb').read())
TPL = dict(hdr0=T0.recs[0], hdr1=T0.recs[1], bg=T0.recs[2], prog=T0.recs[6], val=T0.recs[9],
           hour=T1.recs[11], minute=T1.recs[12], day=T1.recs[10], week=T1.recs[9], img=T1.recs[3], prev=T0.recs[13])
STEPS, KCAL, BPM, BATT, HOUR, MIN, DAY, WEEK = 0x09, 0x0a, 0x0c, 0x0e, 0x03, 0x04, 0x06, 0x02
SAMPLE = {STEPS: 6420, KCAL: 345, BPM: 72, BATT: 80, HOUR: 10, MIN: 8, DAY: 20, WEEK: 6}
DIGITS = {STEPS: 5, KCAL: 4, BPM: 3, HOUR: 2, MIN: 2, DAY: 2}
GOAL = {STEPS: 8000, KCAL: 500, BPM: 200, BATT: 100}


def to565(r, g, b): return ((r >> 3) << 11) | ((g >> 2) << 5) | (b >> 3)


def enc4(im):
    im = im.convert('RGB'); return b''.join(struct.pack('>H', to565(*p)) for p in im.getdata())


def enc15(im):
    im = im.convert('RGBA'); px = list(im.getdata())
    return b''.join(struct.pack('<H', to565(p[0], p[1], p[2])) for p in px) + bytes(p[3] for p in px)


def enc20(im):
    im = im.convert('RGB'); w, h = im.size; px = list(im.getdata())
    return dial.rle_encode([[to565(*px[y * w + x]) for x in range(w)] for y in range(h)])


def hexc(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))


def rgb(c): return tuple(int(v * 255) for v in hexc(c))


def surf_to_img(s):
    w, h = s.get_width(), s.get_height(); buf = s.get_data()
    im = Image.frombuffer('RGBA', (w, h), bytes(buf), 'raw', 'BGRA', 0, 1)
    # cairo ger förmultiplicerad alfa
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if 0 < a < 255: px[x, y] = (min(255, r * 255 // a), min(255, g * 255 // a), min(255, b * 255 // a), a)
    return im


def canvas(w=W, h=H):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, w, h); c = cairo.Context(s); c.set_antialias(cairo.ANTIALIAS_BEST); return s, c


def arc(c, cx, cy, r, a0, a1, width, col, cap=True, alpha=1.0):
    """Vinklar i grader, 0 = klockan tolv, medurs."""
    if a1 <= a0: return
    c.save(); c.set_line_width(width); c.set_line_cap(cairo.LINE_CAP_ROUND if cap else cairo.LINE_CAP_BUTT)
    c.set_source_rgba(*hexc(col), alpha)
    c.arc(cx, cy, r, math.radians(a0 - 90), math.radians(a1 - 90)); c.stroke(); c.restore()


def rrect(c, x, y, w, h, r, col, alpha=1.0):
    c.save(); c.new_sub_path(); c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2); c.close_path()
    c.set_source_rgba(*hexc(col), alpha); c.fill(); c.restore()


def font(name, size):
    import os
    p = FONTS + name + ('.ttf' if os.path.exists(FONTS + name + '.ttf') else '.otf')
    return ImageFont.truetype(p, size)


def build_shared(D, share=True):
    """Som Dial.build, men resurser med samma innehåll pekar på samma data."""
    import zlib
    table = b''.join(bytes(r) for r in D.recs)
    hdr = D.f0 + struct.pack('<HHI', D.ver, 36, len(table)) + struct.pack('<I', zlib.crc32(table))
    hdr += struct.pack('<HHI', D.sw, D.sh, D.id) + D.h24 + struct.pack('<HH', len(D.recs), D.rsize) + D.h32
    blobs = []; offs = []; o = 0; seen = {}
    for r in D.res:
        key = (r.hdr, r.data)
        if share and key in seen: offs.append(seen[key]); continue
        b = dial.RES_MAGIC + struct.pack('<II', r.hdr, len(r.data)) + r.data; b += b'\xff' * (-len(b) % 4)
        seen[key] = o; offs.append(o); o += len(b); blobs.append(b)
    rt = dial.TAB_MAGIC + struct.pack('<I', len(D.res)) + struct.pack('<%dI' % len(offs), *offs) + D.X
    return hdr + table + D.pad + rt + b''.join(blobs) + D.tail


class Rec(bytearray):
    pass


class Face:
    def __init__(s, key, name, desc, fid, c1, c2):
        s.key, s.name, s.desc, s.id, s.c1, s.c2 = key, name, desc, fid, c1, c2
        s.res = []; s.recs = []; s.bg = None; s.layers = []   # layers: (x,y,funktion(värden)->bild) för förhandsvisningen

    def addres(s, cf, im, data=None):
        w, h = im.size; base = 0x300 if cf == 20 else 0
        data = data if data is not None else {4: enc4, 15: enc15, 20: enc20}[cf](im)
        s.res.append(dial.Res(dial.Res.make_hdr(cf, w, h, base), data)); return len(s.res) - 1

    def rec(s, tpl, x, y, res, typ=None, frames=None):
        r = Rec(tpl); r[19:23] = struct.pack('<HH', x, y); r[28:32] = struct.pack('<I', res)
        if typ is not None: r[37] = typ
        if frames is not None: r[40] = frames
        r._p = tpl is TPL['prog']
        s.recs.append(r)

    def background(s, im):
        s.bg = im.convert('RGB')

    def text(s, x, y, txt, fnt, col, anchor='la'):
        """Fast text målas in i bakgrunden."""
        d = ImageDraw.Draw(s.bg); d.text((x, y), txt, font=fnt, fill=rgb(col), anchor=anchor)

    def progress(s, typ, x, y, w, h, draw, n=21, cs=16):
        """draw(ctx, andel 0..1) ritar förloppet i en w*h-ruta. Rutan delas i celler; celler som aldrig ändras
        målas in i bakgrunden, resten blir egna förloppsposter (cf4 på bakgrunden). Lika bilder delar data i filen."""
        full = []
        for i in range(n):
            sf, c = canvas(w, h); draw(c, i / (n - 1)); fg = surf_to_img(sf)
            im = s.bg.crop((x, y, x + w, y + h)).convert('RGBA'); im.alpha_composite(fg); full.append(im.convert('RGB'))
        for cy in range(0, h, cs):
            for cx in range(0, w, cs):
                bx = (cx, cy, min(w, cx + cs), min(h, cy + cs)); crops = [f.crop(bx) for f in full]
                # nästan lika bilder (avrundningsbrus i bågarna) räknas som samma
                uniq = []; outc = []
                for c in crops:
                    a = np.asarray(c, dtype=np.int16)
                    for ua, uc in uniq:
                        if np.abs(a - ua).max() <= 10: outc.append(uc); break
                    else: uniq.append((a, c)); outc.append(c)
                crops = outc; raw = [c.tobytes() for c in crops]
                if all(r == raw[0] for r in raw):
                    s.bg.paste(crops[0], (x + cx, y + cy)); continue
                first = None
                for c in crops:
                    k = s.addres(4, c); first = k if first is None else first
                s.rec(TPL['prog'], x + cx, y + cy, first, typ, n)
        s.layers.insert(0, (x, y, lambda v, fr=full, t=typ, n=n: fr[min(n - 1, max(0, round(min(1, v[t] / GOAL[t]) * (n - 1))))]))

    def digits(s, typ, x, y, fnt, col, track=0, tpl=None):
        """Siffror 0-9 i lika breda rutor (cf15, med alfa)."""
        f = fnt; ck = (id(f), col, track)
        if not hasattr(s, '_dc'): s._dc = {}
        if ck in s._dc: first, ims, cw, ch = s._dc[ck]
        else:
            cw = max(f.getbbox(str(d))[2] - f.getbbox(str(d))[0] for d in range(10)) + track
            top = min(f.getbbox(str(d))[1] for d in range(10)); bot = max(f.getbbox(str(d))[3] for d in range(10)); ch = bot - top + 2
            ims = []
            for d in range(10):
                im = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); ImageDraw.Draw(im).text((cw / 2, 1 - top), str(d), font=f, fill=rgb(col) + (255,), anchor='mt' if False else 'ma')
                ims.append(im)
            first = None
            for im in ims:
                k = s.addres(15, im); first = k if first is None else first
            s._dc[ck] = (first, ims, cw, ch)
        t = tpl or {HOUR: 'hour', MIN: 'minute', DAY: 'day'}.get(typ, 'val')
        s.rec(TPL[t], x, y, first, typ)
        nd = DIGITS[typ]

        def lay(v, ims=ims, nd=nd, cw=cw, ch=ch, t=typ):
            st = str(v[t]).zfill(nd)[-nd:]; im = Image.new('RGBA', (cw * nd, ch), (0, 0, 0, 0))
            for i, chh in enumerate(st): im.alpha_composite(ims[int(chh)], (i * cw, 0))
            return im
        s.layers.append((x, y, lay)); return cw * nd, ch

    def weekday(s, x, y, fnt, col, names=('MÅN', 'TIS', 'ONS', 'TOR', 'FRE', 'LÖR', 'SÖN')):
        bw = max(fnt.getbbox(n)[2] for n in names) + 2; asc, desc = fnt.getmetrics(); bh = asc + desc
        ims = []
        for n in names:
            im = Image.new('RGBA', (bw, bh), (0, 0, 0, 0)); ImageDraw.Draw(im).text((0, 0), n, font=fnt, fill=rgb(col) + (255,)); ims.append(im)
        first = None
        for im in ims:
            k = s.addres(15, im); first = k if first is None else first
        s.rec(TPL['week'], x, y, first, WEEK)
        s.layers.append((x, y, lambda v, ims=ims: ims[v[WEEK]]))

    def render(s, v=SAMPLE):
        im = s.bg.convert('RGBA')
        for x, y, f in s.layers:
            l = f(v); im.alpha_composite(l.convert('RGBA'), (x, y))
        return im.convert('RGB')

    def build(s):
        D = dial.Dial(T0.raw)
        prev = s.render().resize((160, 189), Image.LANCZOS)
        bgk = len(s.res); s.res.append(dial.Res(dial.Res.make_hdr(20, W, H, 0x300), enc20(s.bg)))
        pk = s.addres(4, prev)
        recs = [bytearray(TPL['hdr0']), bytearray(TPL['hdr1'])]
        b = bytearray(TPL['bg']); b[28:32] = struct.pack('<I', bgk); recs.append(b)
        recs += [r for r in s.recs if getattr(r, '_p', False)] + [r for r in s.recs if not getattr(r, '_p', False)]
        p = bytearray(TPL['prev']); p[28:32] = struct.pack('<I', pk); recs.append(p)
        D.recs = recs; D.res = s.res; D.id = s.id
        D.h24 = struct.pack('<I', pk)
        assert len(recs) <= 75, len(recs)
        D.pad = b'\xff' * (4060 - 54 * len(recs))
        return build_shared(D, getattr(s, 'share', True))

    def live(s):
        """Förhandsvisning för galleriet: hela tavlan som bas, osynliga visare."""
        base = Image.new('RGB', (240, 286), (0, 0, 0)); base.paste(s.render(), (0, 1))
        def du(im, fmt='PNG'):
            b = io.BytesIO(); im.save(b, fmt, quality=90) if fmt == 'JPEG' else im.save(b, 'PNG')
            return 'data:image/%s;base64,' % ('jpeg' if fmt == 'JPEG' else 'png') + base64.b64encode(b.getvalue()).decode()
        t = Image.new('RGBA', (2, 2), (0, 0, 0, 0)); td = du(t)
        return {'base': du(base, 'JPEG'), 'h': [td, 1, 1], 'm': [td, 1, 1], 's': [td, 1, 1], 'hub': [td, 1, 1], 'c': [120, 143]}
