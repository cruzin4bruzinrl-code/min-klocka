"""Provurtavla 'Ringar': officiell Triacle-urtavla som mall, med tre ringar som fylls för steg, kcal och puls."""
import sys,struct,json;sys.path.insert(0,'/home/claude/tools')
import dial
from PIL import Image
from render import img
D=dial.Dial(open('ref/officiella/ringar_puls_kcal.bin','rb').read())
def prog(k,typ,first,n):
    r=D.recs[k]; r[28]=first; r[34]=0; r[37]=typ; r[40]=n
prog(3,0x09,0,5)    # yttre ring: steg
prog(4,0x0a,5,5)    # mittring: kcal
prog(5,0x0c,10,5)   # inre ring: puls
prog(6,0x09,23,5)   # vänster båge: steg (var puls)
D.recs[9][37]=0x09  # vänster siffror: steg
D.id=0x86B20001
out=D.build(); open('ringar.bin','wb').write(out); print(len(out))
# levande förhandsvisning
W,H=240,286
base=Image.new('RGB',(W,H),(0,0,0)); bg=img(D.res[22]); base.paste(bg,(0,0),bg)
def put(ri,x,y,tint=None):
    im=img(D.res[ri])
    if tint: 
        px=im.load()
        for yy in range(im.height):
            for xx in range(im.width):
                a=px[xx,yy][3]; px[xx,yy]=tint+(a,)
    base.paste(im,(x,y),im)
put(3,170,230,(255,255,255));put(7,176,236,(255,255,255));put(12,183,243,(255,255,255))
put(25,9,12);put(33,161,12);put(19,34,247)
for i,ch in enumerate('6420'):put(36+int(ch),26+i*8,14)
for i,ch in enumerate('345'):put(36+int(ch),195+i*8,14)
base.save('ringar_base.png')
img(D.res[28]).save('ringar_h.png'); img(D.res[29]).save('ringar_m.png')
Image.new('RGBA',(2,2),(0,0,0,0)).save('ringar_s.png'); img(D.res[30]).save('ringar_hub.png')
json.dump({"h":[6,66],"m":[6,99],"s":[1,1],"hub":[113,135],"c":[120,142]},open('ringar_live.json','w'))
