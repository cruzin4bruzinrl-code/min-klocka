"""Fyra små provurtavlor som ringar in vad klockan klarar."""
from gfaces import *
def base(key, name, desc, fid):
    F = Face(key, name, desc, fid, '#64d2ff', '#ff9f0a'); F.background(grad_bg('#101828', '#05070c'))
    big = font('InterDisplay-Bold', 56); sm = font('InterDisplay-SemiBold', 16)
    w, h = F.digits(HOUR, 20, 24, big, '#ffffff'); F.digits(MIN, 20 + w + 12, 24, big, '#ffffff', tpl='minute')
    dot(F, 20 + w + 6, 24 + h * .35, 3.5, '#64d2ff'); dot(F, 20 + w + 6, 24 + h * .7, 3.5, '#64d2ff')
    F.weekday(22, 96, sm, '#64d2ff'); F.digits(DAY, 70, 96, sm, '#ffffff', tpl='day')
    F.text(22, 250, 'STEG', font('InterDisplay-SemiBold', 11), '#ff9f0a'); F.digits(STEPS, 62, 247, sm, '#ffffff')
    return F
T = []
F = base('g_test1', 'Test 1: Tid', 'Prov: tid, veckodag, datum och steg i det nya formatet. Ingen båge.', 0x86B3F001); F.share = False; T.append(F)
F = base('g_test2', 'Test 2: Båge', 'Prov: som Test 1 plus en stegring, utan delade bilder.', 0x86B3F002); F.share = False
F.text(120, 172, 'STEG', font('InterDisplay-SemiBold', 10), '#ff9f0a', 'mm'); F.progress(STEPS, 88, 140, 64, 64, ring('#ff9f0a', '#3a2604', 9), 11, 16); T.append(F)
F = base('g_test3', 'Test 3: Delad', 'Prov: som Test 2 men bilder som är lika delar data.', 0x86B3F003); F.share = True
F.text(120, 172, 'STEG', font('InterDisplay-SemiBold', 10), '#ff9f0a', 'mm'); F.progress(STEPS, 88, 140, 64, 64, ring('#ff9f0a', '#3a2604', 9), 11, 16); T.append(F)
F = base('g_test4', 'Test 4: Många', 'Prov: över 255 bilder i filen, utan delade bilder.', 0x86B3F004); F.share = False
F.text(120, 172, 'STEG', font('InterDisplay-SemiBold', 10), '#ff9f0a', 'mm'); F.progress(STEPS, 88, 140, 64, 64, ring('#ff9f0a', '#3a2604', 9), 21, 16); T.append(F)
meta = []
for F in T:
    out = F.build(); print(F.key, len(out), 'res', len(F.res), 'recs', len(F.recs)); assert len(out) < 400000
    open(F.key + '.bin', 'wb').write(out); json.dump(F.live(), open(F.key + '_live.json', 'w')); F.render().save('/tmp/' + F.key + '.png')
    meta.append(dict(key=F.key, name=F.name, desc=F.desc, c1=F.c1, c2=F.c2))
json.dump(meta, open('gtest.json', 'w'), ensure_ascii=False)
