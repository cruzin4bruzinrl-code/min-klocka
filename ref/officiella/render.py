import sys,struct;sys.path.insert(0,'/home/claude/min-klocka');import dial
from PIL import Image,ImageDraw
def c565(v): return ((v>>11)*255//31,((v>>5)&63)*255//63,(v&31)*255//31)
def img(r):
    w,h,d=r.w,r.h,r.data;n=w*h;im=Image.new('RGBA',(w,h));px=im.load()
    if r.cf==4:
        for i in range(n): px[i%w,i//w]=c565(d[2*i]<<8|d[2*i+1])+(255,)
    elif r.cf==14:
        for i in range(n): px[i%w,i//w]=(255,255,255,d[i])
    elif r.cf==15:
        for i in range(n): v=d[2*i]|d[2*i+1]<<8; px[i%w,i//w]=c565(v)+(d[2*n+i],)
    elif r.cf==20:
        rows=dial.rle_decode(d,w,h)
        for y in range(h):
            for x in range(w): px[x,y]=c565(rows[y][x])+(255,)
    return im
def sheet(D,path):
    ims=[img(r) for r in D.res]; W=900; x=y=0; rh=0; pos=[]
    for im in ims:
        if x+im.width>W: x=0;y+=rh+18;rh=0
        pos.append((x,y)); x+=im.width+8; rh=max(rh,im.height)
    S=Image.new('RGB',(W,y+rh+20),(40,40,60)); dr=ImageDraw.Draw(S)
    for k,(im,p) in enumerate(zip(ims,pos)): S.paste(im,(p[0],p[1]+12),im); dr.text(p,str(k),fill=(255,255,0))
    S.save(path)
if __name__=='__main__':
    for i in sys.argv[1:]:
        D=dial.Dial(open(f'off{i}.bin','rb').read()); sheet(D,f'sheet{i}.png')
