// ================= Premium 2: sex urtavlor med material, djup och data som grafik =================
// Bakgrunden ritas en gång (allt som står still). Visare, datum, puls och batteri är riktiga delar som klockan själv uppdaterar.
const P2={CX:120,CY:143,AH:0,AM:0};
function p2txt(c,t,x,y,f,s,col,al,ls){c.font=FONTS[f].css(s);c.fillStyle=col;c.textAlign=al||'center';c.textBaseline='middle';if(ls)c.letterSpacing=ls+'px';c.fillText(t,x,y);c.letterSpacing='0px';}
function p2metal(c,x0,y0,x1,y1,base){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#ffffff');g.addColorStop(.35,base);g.addColorStop(.55,'#3a3a3a');g.addColorStop(.75,base);g.addColorStop(1,'#f5f5f5');return g;}
function p2track(c,r,col){for(let i=0;i<60;i++){const a=i/60*Math.PI*2,big=i%5===0;c.strokeStyle=col;c.globalAlpha=big?.9:.5;c.lineWidth=big?1.2:.7;c.beginPath();c.moveTo(120+Math.sin(a)*r,143-Math.cos(a)*r*1.12);c.lineTo(120+Math.sin(a)*(r-(big?5:3)),143-Math.cos(a)*(r-(big?5:3))*1.12);c.stroke();}c.globalAlpha=1;}
function p2applied(c,a,r,len,w,base){c.save();c.translate(120+Math.sin(a)*r,143-Math.cos(a)*r*1.12);c.rotate(a);c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=3;c.shadowOffsetY=1.5;c.fillStyle=base;c.beginPath();c.roundRect(-w/2,0,w,len,1.2);c.fill();c.shadowColor='transparent';
  c.fillStyle=p2metal(c,-w/2,0,w/2,0,base);c.beginPath();c.roundRect(-w/2,0,w,len,1.2);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.fillRect(-w/2+.6,.6,w*.18,len-1.2);c.restore();}
function p2glass(c){const g=c.createLinearGradient(0,0,168,172);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.45,'rgba(255,255,255,.02)');g.addColorStop(.46,'rgba(255,255,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(0,0);c.lineTo(240,0);c.lineTo(0,257);c.closePath();c.fill();}
function p2window(c,x,y,w,h,bg){c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.roundRect(x-1,y-1,w+2,h+2,4);c.fill();c.fillStyle=bg;c.beginPath();c.roundRect(x,y,w,h,3);c.fill();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(0,0,0,.3)');g.addColorStop(.3,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x,y,w,h);}
function p2sun(c,c1,c2,n){const g=c.createRadialGradient(120,143,0,120,143,200);g.addColorStop(0,c1);g.addColorStop(1,c2);c.fillStyle=g;c.fillRect(0,0,240,286);
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;c.beginPath();c.moveTo(120,143);c.arc(120,143,300,a,a+Math.PI/n);c.fillStyle='rgba(255,255,255,'+(.018+.03*Math.abs(Math.sin(a*2+.7)))+')';c.fill();}
  const v=c.createRadialGradient(120,143,70,120,143,190);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=v;c.fillRect(0,0,240,286);}
const P2BG={
  noir(c){p2sun(c,'#1d1d20','#020203',180);p2track(c,112,'#b89a5a');for(let i=0;i<12;i++){if(i===3)continue;p2applied(c,i/12*Math.PI*2,104,i===0?22:16,i===0?8:5,'#d9b870');}
    p2window(c,186,133,30,20,'#f4efe4');p2txt(c,'AUTOMATIC',120,196,'cb',8,'#b89a5a','center',2);p2glass(c);},
  bla(c){const g=c.createRadialGradient(120,143,0,120,143,190);g.addColorStop(0,'#1d4a8a');g.addColorStop(1,'#061430');c.fillStyle=g;c.fillRect(0,0,240,286);
    c.lineWidth=.6;for(let k=1;k<34;k++){c.beginPath();for(let s=0;s<=360;s+=2){const t=s*Math.PI/180,r=k*4.4+Math.sin(t*36)*1.2;const x=120+Math.cos(t)*r,y=143+Math.sin(t)*r*1.12;s?c.lineTo(x,y):c.moveTo(x,y);}c.strokeStyle='rgba(190,210,255,'+(.05+.05*(k%2))+')';c.stroke();}
    p2track(c,112,'#dfe8f6');[[120,92,'BATT',0],[120,198,'PULS',1]].forEach(([x,y,l,j])=>{c.fillStyle='rgba(4,14,36,.55)';c.beginPath();c.arc(x,y,30,0,7);c.fill();c.strokeStyle='rgba(220,230,250,.5)';c.lineWidth=1;c.stroke();
      for(let i=0;i<(j?12:7);i++){const a=j?i/12*Math.PI*2:-Math.PI*.75+i/6*Math.PI*1.5;c.strokeStyle='#dfe8f6';c.beginPath();c.moveTo(x+Math.sin(a)*27,y-Math.cos(a)*27);c.lineTo(x+Math.sin(a)*22,y-Math.cos(a)*22);c.stroke();}p2txt(c,l,x,y+15,'cb',7,'#9fb4d8','center',1);});
    [[0,'XII'],[3,'III'],[9,'IX']].forEach(([h,t])=>{const a=h/12*Math.PI*2;p2txt(c,t,120+Math.sin(a)*96,143-Math.cos(a)*96*1.12,'se',15,'#eef2fa');});p2glass(c);},
  pilot(c){c.fillStyle='#0e0f10';c.fillRect(0,0,240,286);let s=4;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5000;i++){c.fillStyle='rgba(255,255,255,'+(r()*.03)+')';c.fillRect(r()*240,r()*286,1,1);}
    p2track(c,114,'#e8efe9');[12,3,6,9].forEach(h=>{const a=h/12*Math.PI*2;c.save();c.shadowColor='rgba(180,255,200,.35)';c.shadowBlur=6;p2txt(c,String(h),120+Math.sin(a)*86,143-Math.cos(a)*86*1.12,'cb',40,'#e8f4e6');c.restore();});
    c.fillStyle='#e8f4e6';c.beginPath();c.moveTo(120,22);c.lineTo(113,10);c.lineTo(127,10);c.closePath();c.fill();p2txt(c,'FUEL',64,212,'cb',9,'#8a948c');p2glass(c);},
  kalibr(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#14161c');g.addColorStop(1,'#050608');c.fillStyle=g;c.fillRect(0,0,240,286);
    const b=c.createRadialGradient(190,40,0,190,40,180);b.addColorStop(0,'rgba(124,92,255,.35)');b.addColorStop(1,'rgba(124,92,255,0)');c.fillStyle=b;c.fillRect(0,0,240,286);
    c.fillStyle='rgba(255,255,255,.05)';c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=1;c.beginPath();c.roundRect(14,58,212,112,22);c.fill();c.stroke();
    p2txt(c,'DAG',26,38,'pm',11,'#a8aec0','left',1.5);p2txt(c,'BATT',56,262,'cb',8,'#8a90a4','center',1);p2txt(c,'STEG',150,236,'cb',8,'#8a90a4','left',1);p2txt(c,'PULS',184,258,'cb',8,'#8a90a4','left',1);},
  keramik(c){const g=c.createRadialGradient(90,80,10,120,143,220);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#d8dbe0');c.fillStyle=g;c.fillRect(0,0,240,286);
    p2track(c,112,'#1f3f88');for(let h=1;h<=12;h++){if(h===6)continue;const a=h/12*Math.PI*2;p2txt(c,String(h),120+Math.sin(a)*92,143-Math.cos(a)*92*1.12,'pm',16,'#1f3f88');}
    c.fillStyle='rgba(0,0,0,.05)';c.beginPath();c.arc(120,206,26,0,7);c.fill();c.strokeStyle='#9aa4b8';c.lineWidth=.8;c.stroke();
    for(let i=0;i<7;i++){const a=-Math.PI*.7+i/6*Math.PI*1.4;c.strokeStyle='#1f3f88';c.beginPath();c.moveTo(120+Math.sin(a)*23,206-Math.cos(a)*23);c.lineTo(120+Math.sin(a)*19,206-Math.cos(a)*19);c.stroke();}p2txt(c,'BATT',120,222,'cb',6,'#6a7a9a','center',1);p2glass(c);},
  titan(c){c.fillStyle='#4a4f56';c.fillRect(0,0,240,286);let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let y=0;y<286;y++){c.fillStyle='rgba('+(r()>.5?'255,255,255':'0,0,0')+','+(r()*.08)+')';c.fillRect(0,y,240,1);}
    c.fillStyle='#1b1d21';c.beginPath();c.ellipse(120,143,104,116,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=1;c.stroke();
    for(let m=0;m<60;m+=5){const a=m/60*Math.PI*2;p2txt(c,String(m||60).padStart(2,'0'),120+Math.sin(a)*112,143-Math.cos(a)*126,'cb',11,m===0?'#ff7a2e':'#d8dce2');}
    for(let i=0;i<12;i++){if(i===3)continue;const a=i/12*Math.PI*2;c.save();c.translate(120+Math.sin(a)*86,143-Math.cos(a)*96);c.rotate(a);c.fillStyle='#e8ece8';c.fillRect(-3,0,6,i%3?12:18);c.restore();}
    p2window(c,170,132,34,22,'#2a2d33');p2glass(c);}
};
const _drawBgP2=drawBg;
drawBg=function(ctx,bg,photo){if(bg&&bg.t==='p2'&&P2BG[bg.id]){ctx.save();P2BG[bg.id](ctx);ctx.restore();return;}_drawBgP2(ctx,bg,photo);};

// Visare: fasetterad (ljus och mörk halva), svärd med självlysande inlägg, rundad stav. Skuggan är en jämn glöd, eftersom visaren vrids.
function p2shade(hex,k){const h=hexRgb(hex);return 'rgb('+h.map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k)))).join(',')+')';}
function p2cap(c,m,len,r,col){const g=c.createRadialGradient(m-r*.4,len-r*.4,.5,m,len,r);g.addColorStop(0,'#fff');g.addColorStop(.5,col);g.addColorStop(1,'#222');c.fillStyle=g;c.beginPath();c.arc(m,len,r,0,7);c.fill();}
Object.assign(HANDPIC,{
  facet(len,tail,w,col,hub){const hw=Math.max(4,w*.75),W=Math.round(hw*2+8),{cv,c,m}=hpCanvas(W,len,12);
    c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=4;c.fillStyle=p2shade(col,.55);c.beginPath();c.moveTo(m,2);c.lineTo(m+hw,len*.82);c.lineTo(m,len+10);c.lineTo(m-hw,len*.82);c.closePath();c.fill();c.restore();
    c.fillStyle=p2shade(col,1.35);c.beginPath();c.moveTo(m,2);c.lineTo(m+hw,len*.82);c.lineTo(m,len+10);c.closePath();c.fill();
    c.fillStyle=p2shade(col,.62);c.beginPath();c.moveTo(m,2);c.lineTo(m-hw,len*.82);c.lineTo(m,len+10);c.closePath();c.fill();if(hub)p2cap(c,m,len,Math.max(4,hub),col);return cv;},
  sword2(len,tail,w,col,hub){const hw=Math.max(3.5,w*.62),W=Math.round(hw*2+8),{cv,c,m}=hpCanvas(W,len,16);
    c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=4;c.fillStyle=p2metal(c,m-hw,0,m+hw,0,col);c.beginPath();c.moveTo(m,1);c.lineTo(m+hw,len*.18);c.lineTo(m+hw*.7,len+14);c.lineTo(m-hw*.7,len+14);c.lineTo(m-hw,len*.18);c.closePath();c.fill();c.restore();
    c.fillStyle='#dcffe4';c.beginPath();c.moveTo(m,6);c.lineTo(m+hw*.55,len*.2);c.lineTo(m+hw*.4,len*.8);c.lineTo(m-hw*.4,len*.8);c.lineTo(m-hw*.55,len*.2);c.closePath();c.fill();if(hub)p2cap(c,m,len,Math.max(4,hub),col);return cv;},
  pill(len,tail,w,col,hub){const hw=Math.max(2.5,w/2),W=Math.round(hw*2+8),{cv,c,m}=hpCanvas(W,len,10);
    c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=4;c.fillStyle=col;c.beginPath();c.roundRect(m-hw,2,hw*2,len+6,hw);c.fill();c.restore();if(hub)p2cap(c,m,len,Math.max(4,hub),col);return cv;}
});

// Batteriet som grafik i 7 lägen: nål i underurtavla, bränslebåge, segmentbåge.
Object.assign(BATTPIC,{
  needle(e){const R=e.r||30,S=R*2,out=[],a0=e.a0===undefined?-Math.PI*.75:e.a0,span=e.span||Math.PI*1.5;
    for(let lv=0;lv<7;lv++){const cv=mk(S,S),c=ctxOf(cv),a=a0+(lv/6)*span;c.strokeStyle=e.c||'#ff6a3c';c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(R,R);c.lineTo(R+Math.sin(a)*(R-6),R-Math.cos(a)*(R-6));c.stroke();
      p2cap(c,R,R,2.6,e.c||'#ff6a3c');out.push(cv);}return out;},
  fuel(e){const out=[],w=52,h=72,cx=120-(e.x-w/2),cy=143-e.y,R=58,A0=Math.PI*.62,A1=Math.PI*.98;
    for(let lv=0;lv<7;lv++){const cv=mk(w,h),c=ctxOf(cv);c.lineCap='round';c.lineWidth=5;c.strokeStyle='#26292c';c.beginPath();c.arc(cx,cy,R,A0,A1);c.stroke();
      if(lv){c.strokeStyle=lv<=1?'#ff6a5a':'#e8f4e6';c.beginPath();c.arc(cx,cy,R,A1-(A1-A0)*lv/6,A1);c.stroke();}out.push(cv);}return out;},
  segarc(e){const out=[],S=68,R=28;for(let lv=0;lv<7;lv++){const cv=mk(S,S),c=ctxOf(cv);c.lineCap='round';c.lineWidth=6;
      for(let i=0;i<6;i++){c.strokeStyle=i<lv?(lv<=1?'#ff6a7a':'#7c5cff'):'rgba(255,255,255,.12)';const a0=Math.PI*.75+i*.27;c.beginPath();c.arc(S/2,S/2,R,a0,a0+.17);c.stroke();}out.push(cv);}return out;}
});

// ================= Egna tolkningar av genrerna i din bild =================
Object.assign(P2BG,{
  lekfull(c){c.fillStyle='#050507';c.fillRect(0,0,240,286);
    // vit till röd: prickarna går runt från vitt vid tolv till rött vid sex och tillbaka
    const mix=t=>{const a=[255,255,255],b=[232,32,42];return 'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')';};
    for(let i=0;i<60;i++){if(i%5===0)continue;const a=i/60*Math.PI*2,t=(1-Math.cos(a))/2;c.fillStyle=mix(t);c.beginPath();c.arc(120+Math.sin(a)*96,143-Math.cos(a)*110,3.2,0,7);c.fill();}
    [[12,0],[3,.5],[6,1],[9,.5]].forEach(([h,t])=>{const a=h/12*Math.PI*2,x=120+Math.sin(a)*68,y=143-Math.cos(a)*80;c.save();c.translate(x,y);c.rotate(-.12);
      const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,mix(Math.max(0,t-.35)));g.addColorStop(1,mix(Math.min(1,t+.35)));c.font=FONTS.pb.css(h===12?46:50);c.textAlign='center';c.textBaseline='middle';c.fillStyle=g;c.fillText(String(h),0,0);c.restore();});
    p2txt(c,'PULS',34,18,'cb',8,'#ffb3b8');p2txt(c,'STEG',206,18,'cb',8,'#ffb3b8');p2txt(c,'BATT',34,248,'cb',8,'#ffb3b8');p2txt(c,'DAG',206,248,'cb',8,'#ffb3b8');},
  lcdvit(c){c.fillStyle='#d9ddd6';c.fillRect(0,0,240,286);c.strokeStyle='#1c1f1a';c.lineWidth=2;[[60,'h'],[176,'h'],[226,'h']].forEach(([y])=>{c.beginPath();c.moveTo(10,y);c.lineTo(230,y);c.stroke();});
    c.beginPath();c.moveTo(120,10);c.lineTo(120,60);c.moveTo(120,226);c.lineTo(120,276);c.stroke();
    p2txt(c,'DAG',22,36,'mo',11,'#1c1f1a','left');p2txt(c,'STEG',132,24,'mo',9,'#1c1f1a','left');p2txt(c,'KCAL',22,240,'mo',9,'#1c1f1a','left');p2txt(c,'PULS',132,240,'mo',9,'#1c1f1a','left');
    c.save();c.translate(186,198);c.rotate(-.5);c.fillStyle='#1c1f1a';c.beginPath();c.moveTo(0,-20);c.quadraticCurveTo(9,-8,8,10);c.lineTo(-8,10);c.quadraticCurveTo(-9,-8,0,-20);c.fill();c.fillStyle='#d9ddd6';c.beginPath();c.arc(0,-4,3.5,0,7);c.fill();
    c.fillStyle='#1c1f1a';c.beginPath();c.moveTo(-8,4);c.lineTo(-14,14);c.lineTo(-8,11);c.fill();c.beginPath();c.moveTo(8,4);c.lineTo(14,14);c.lineTo(8,11);c.fill();c.fillStyle='#e0603a';c.beginPath();c.moveTo(-4,12);c.lineTo(0,22);c.lineTo(4,12);c.fill();c.restore();
    c.fillStyle='rgba(0,0,0,.05)';for(let y=0;y<286;y+=3)c.fillRect(0,y,240,1);},
  panel(c){c.fillStyle='#0c0d10';c.fillRect(0,0,240,286);c.strokeStyle='#2a2d33';c.lineWidth=1.5;c.beginPath();c.roundRect(10,12,220,262,22);c.stroke();
    c.strokeStyle='#ff4d6d';c.lineWidth=3;c.lineCap='round';c.beginPath();c.arc(120,330,300,Math.PI*1.34,Math.PI*1.5);c.stroke();c.strokeStyle='#4cc9f0';c.beginPath();c.arc(120,330,300,Math.PI*1.5,Math.PI*1.66);c.stroke();
    p2txt(c,'STEG',58,70,'cb',10,'#8a90a4');p2txt(c,'PULS',182,70,'cb',10,'#8a90a4');p2txt(c,'BATTERI',120,186,'cb',9,'#8a90a4','center',1.5);
    c.fillStyle='#16181d';c.beginPath();c.roundRect(20,232,96,32,10);c.fill();c.beginPath();c.roundRect(124,232,96,32,10);c.fill();p2txt(c,'DAG',34,248,'cb',9,'#8a90a4','left');},
  racing(c){c.fillStyle='#050505';c.fillRect(0,0,240,286);c.strokeStyle='#ffffff';c.lineCap='round';
    [[30,214,210,214,4],[20,226,170,226,2.5],[60,238,220,238,2.5]].forEach(([x0,y0,x1,y1,w])=>{c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();});
    c.strokeStyle='#e8202a';c.lineWidth=4;c.beginPath();c.arc(150,62,38,0,7);c.stroke();c.strokeStyle='rgba(232,32,42,.35)';c.lineWidth=10;c.beginPath();c.arc(150,62,38,-Math.PI*.6,Math.PI*.2);c.stroke();
    p2txt(c,'STEG',150,44,'cb',8,'#e8202a','center',1);c.strokeStyle='#e8202a';c.lineWidth=2;c.beginPath();c.roundRect(28,244,90,28,14);c.stroke();p2txt(c,'DAG',50,258,'cb',11,'#e8202a');},
  korsbar(c){c.fillStyle='#050405';c.fillRect(0,0,240,286);let s=31;const r=()=>(s=(s*16807)%2147483647)/2147483647;c.strokeStyle='#3a2a2a';c.lineCap='round';
    const br=(x,y,a,len,w,d)=>{if(d>5||len<8)return;const x2=x+Math.cos(a)*len,y2=y+Math.sin(a)*len;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();
      for(let k=0;k<3;k++){const t=r();const px=x+(x2-x)*t,py=y+(y2-y)*t;for(let f=0;f<(d>2?3:1);f++){const fx=px+(r()-.5)*16,fy=py+(r()-.5)*16,fr=3+r()*3;
        for(let p=0;p<5;p++){const pa=p/5*Math.PI*2+r();c.fillStyle=r()>.5?'#ffb3c6':'#ff8fab';c.beginPath();c.ellipse(fx+Math.cos(pa)*fr,fy+Math.sin(pa)*fr,fr*.8,fr*.55,pa,0,7);c.fill();}c.fillStyle='#ffe066';c.beginPath();c.arc(fx,fy,1.4,0,7);c.fill();}}
      br(x2,y2,a+(r()-.3)*.9,len*.72,w*.7,d+1);br(x2,y2,a-(r()-.2)*.9,len*.6,w*.65,d+1);};
    br(-10,40,.35,70,7,0);for(let k=0;k<5;k++){c.fillStyle='rgba(255,179,198,.8)';c.beginPath();c.ellipse(150+r()*80,110+r()*60,3,1.8,r()*3,0,7);c.fill();}},
  pastell(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#ffd1dc');g.addColorStop(.5,'#c9a7ff');g.addColorStop(1,'#7fb8ff');c.fillStyle=g;c.fillRect(0,0,240,286);
    [['rgba(255,160,180,.55)',90],['rgba(190,140,255,.5)',150],['rgba(110,170,255,.55)',210]].forEach(([col,y],k)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,286);c.lineTo(0,y);
      for(let x=0;x<=240;x+=4)c.lineTo(x,y+Math.sin(x/34+k*1.6)*16+Math.sin(x/13+k)*4);c.lineTo(240,286);c.closePath();c.fill();});},
  kakel(c){c.fillStyle='#c9cfc4';c.fillRect(0,0,240,286);const tile=(x,y,w,h)=>{c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.roundRect(x+1,y+2,w,h,14);c.fill();c.fillStyle='#e4e8df';c.beginPath();c.roundRect(x,y,w,h,14);c.fill();
      c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1;c.stroke();};tile(14,16,212,104);tile(14,132,100,58);tile(126,132,100,58);tile(14,202,212,68);
    p2txt(c,'DAG',30,148,'mo',9,'#5a6256','left');p2txt(c,'PULS',142,148,'mo',9,'#5a6256','left');p2txt(c,'STEG',30,218,'mo',9,'#5a6256','left');}
});
Object.assign(PICFONT,{
  ital(c,ch,x,y,w,h){const col=c.fillStyle;c.save();c.translate(x+w/2,y+h/2);c.transform(1,0,-.2,1,0,0);c.font='700 '+Math.round(h*1.05)+'px PoppinsApp';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(ch,0,h*.04);c.restore();}
});
FONTS.ital={n:'Kursiv',css:null,pic:.66};
BATTPIC.bars=function(e){const out=[],n=10,w=e.w||150,h=e.h||14,gap=3,bw=(w-gap*(n-1))/n;for(let lv=0;lv<7;lv++){const cv=mk(w,h),c=ctxOf(cv),on=Math.round(lv/6*n);
  for(let i=0;i<n;i++){c.fillStyle=i<on?(i<3?'#ff4d6d':i<6?'#ffb703':'#3ddc84'):'#22252b';c.beginPath();c.roundRect(i*(bw+gap),0,bw,h,3);c.fill();}out.push(cv);}return out;};

// Visare som går från vitt vid mitten till rött i spetsen
HANDPIC.gradpill=function(len,tail,w,col,hub){const hw=Math.max(3,w/2),W=Math.round(hw*2+8),{cv,c,m}=hpCanvas(W,len,10);const g=c.createLinearGradient(0,len,0,0);g.addColorStop(0,'#ffffff');g.addColorStop(1,col);
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=4;c.fillStyle=g;c.beginPath();c.roundRect(m-hw,2,hw*2,len+6,hw);c.fill();c.restore();if(hub)p2cap(c,m,len,Math.max(4,hub),'#e8202a');return cv;};

// ================= Urtavlorna från din bild (skapade åt dig av ChatGPT) =================
function p2icon(c,n,x,y,s,col){if(!ICONS[n])return;const cv=mk(s,s),k=ctxOf(cv);k.fillStyle=col;k.strokeStyle=col;ICONS[n](k,s);c.drawImage(cv,Math.round(x-s/2),Math.round(y-s/2));}
function p2ring(c,x,y,r,col,w,a0,a1){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a0===undefined?0:a0,a1===undefined?Math.PI*2:a1);c.stroke();}
function p2ticks(c,r,ry,col,big,small){for(let i=0;i<60;i++){const a=i/60*Math.PI*2,b=i%5===0,L=b?big:small;c.strokeStyle=col;c.globalAlpha=b?1:.6;c.lineWidth=b?2:1;c.beginPath();c.moveTo(120+Math.sin(a)*r,143-Math.cos(a)*r*ry);c.lineTo(120+Math.sin(a)*(r-L),143-Math.cos(a)*(r-L)*ry);c.stroke();}c.globalAlpha=1;}
Object.assign(P2BG,{
  trecirklar(c){c.fillStyle='#000';c.fillRect(0,0,240,286);p2ticks(c,114,1.16,'#ffffff',9,4);
    [[12,'12'],[3,'3'],[9,'9']].forEach(([h,t])=>{const a=h/12*Math.PI*2;p2txt(c,t,120+Math.sin(a)*94,143-Math.cos(a)*108,'pb',22,'#ffffff');});
    [[66,120,'#ff3b5c','heart'],[160,176,'#2e7bff','pin'],[86,196,'#ffb020','flame']].forEach(([x,y,col,ic])=>{c.fillStyle=col;c.globalAlpha=.9;c.beginPath();c.arc(x,y,25,0,7);c.fill();c.globalAlpha=1;p2icon(c,ic,x,y-14,12,'#ffffff');});},
  vagor2(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#ffb88c');g.addColorStop(.5,'#ff7eb3');g.addColorStop(1,'#7a5cff');c.fillStyle=g;c.fillRect(0,0,240,286);
    [['#ffd3a5',80,0],['#ff9ec4',130,1],['#d38cff',180,2],['#8f6bff',230,3]].forEach(([col,y,k])=>{const gg=c.createLinearGradient(0,y-30,0,y+40);gg.addColorStop(0,col);gg.addColorStop(1,'rgba(255,255,255,.15)');c.fillStyle=gg;c.beginPath();c.moveTo(0,286);c.lineTo(0,y);
      for(let x=0;x<=240;x+=4)c.lineTo(x,y+Math.sin(x/30+k*1.3)*18+Math.cos(x/11+k)*3);c.lineTo(240,286);c.closePath();c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.stroke();});},
  blabagar(c){c.fillStyle='#000';c.fillRect(0,0,240,286);c.lineWidth=1.2;for(let k=0;k<9;k++){c.strokeStyle='rgba(60,110,255,'+(.25+.06*k)+')';c.beginPath();c.ellipse(220,300,90+k*16,60+k*12,-.5,Math.PI*1.0,Math.PI*1.7);c.stroke();}
    for(let k=0;k<5;k++){c.strokeStyle='rgba(60,110,255,'+(.2+.08*k)+')';c.beginPath();c.ellipse(10,-10,60+k*16,40+k*12,.4,0,Math.PI*.6);c.stroke();}},
  neoncyan(c){c.fillStyle='#020608';c.fillRect(0,0,240,286);c.save();c.shadowColor='#2ef2ff';c.shadowBlur=8;c.strokeStyle='#2ef2ff';c.lineWidth=3;c.beginPath();c.roundRect(14,14,212,258,50);c.stroke();
    for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r0=i%3?92:84;c.lineWidth=i%3?3:5;c.beginPath();c.moveTo(120+Math.sin(a)*r0,143-Math.cos(a)*r0*1.18);c.lineTo(120+Math.sin(a)*104,143-Math.cos(a)*104*1.18);c.stroke();}
    c.beginPath();c.arc(120,40,8,0,7);c.stroke();c.restore();},
  fargsiffror(c){c.fillStyle='#050507';c.fillRect(0,0,240,286);const cols=['#ff4d6d','#ffd23f','#3ddc84','#4cc9f0','#b388ff','#ff8fab','#ff9f1c'];
    for(let i=0;i<24;i++){const a=i/24*Math.PI*2;if(i%6===0)continue;c.fillStyle=cols[i%cols.length];c.beginPath();c.arc(120+Math.sin(a)*96,143-Math.cos(a)*112,6,0,7);c.fill();}
    [[12,'#ff4d6d'],[3,'#4cc9f0'],[6,'#3ddc84'],[9,'#ff9f1c']].forEach(([h,col])=>{const a=h/12*Math.PI*2;c.save();c.translate(120+Math.sin(a)*70,143-Math.cos(a)*84);c.rotate(-.12);p2txt(c,String(h),0,0,'pb',h===12?46:50,col);c.restore();});
    p2icon(c,'heart',24,22,12,'#ff4d6d');p2icon(c,'flame',214,22,12,'#ffd23f');p2icon(c,'pin',24,262,12,'#4cc9f0');p2icon(c,'steps',214,262,12,'#3ddc84');},
  lcdastro(c){c.fillStyle='#eceee6';c.fillRect(0,0,240,286);c.strokeStyle='#15170f';c.lineWidth=2;[[48],[204],[244]].forEach(([y])=>{c.beginPath();c.moveTo(8,y);c.lineTo(232,y);c.stroke();});
    c.beginPath();c.moveTo(92,8);c.lineTo(92,48);c.moveTo(120,244);c.lineTo(120,280);c.stroke();p2icon(c,'cal',22,28,16,'#15170f');p2icon(c,'steps',108,28,16,'#15170f');p2icon(c,'heart',24,172,18,'#15170f');p2icon(c,'flame',22,262,14,'#15170f');p2icon(c,'pin',134,262,14,'#15170f');
    // en egen liten rymdfarare som svavar
    c.save();c.translate(184,160);c.rotate(-.25);c.strokeStyle='#15170f';c.fillStyle='#ffffff';c.lineWidth=2;c.beginPath();c.roundRect(-12,-4,24,30,8);c.fill();c.stroke();c.beginPath();c.arc(0,-14,13,0,7);c.fill();c.stroke();
    c.fillStyle='#15170f';c.beginPath();c.roundRect(-8,-20,16,10,5);c.fill();c.fillStyle='#ffffff';c.fillRect(-4,-18,4,3);c.strokeStyle='#15170f';c.beginPath();c.moveTo(-12,4);c.lineTo(-22,14);c.moveTo(12,4);c.lineTo(20,-4);c.moveTo(-6,26);c.lineTo(-8,40);c.moveTo(6,26);c.lineTo(10,38);c.stroke();c.restore();
    c.fillStyle='#15170f';[[150,120],[214,110],[160,206-20],[226,180]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,1.6,0,7);c.fill();});},
  minimaltal(c){c.fillStyle='#000';c.fillRect(0,0,240,286);for(let i=0;i<120;i++){const a=i/120*Math.PI*2,b=i%10===0;c.strokeStyle='#ffffff';c.globalAlpha=b?1:.55;c.lineWidth=b?2:1;const r=112,L=b?10:6;c.beginPath();c.moveTo(120+Math.sin(a)*r,143-Math.cos(a)*r*1.18);c.lineTo(120+Math.sin(a)*(r-L),143-Math.cos(a)*(r-L)*1.18);c.stroke();}c.globalAlpha=1;
    for(let h=1;h<=12;h++){const a=h/12*Math.PI*2;p2txt(c,String(h),120+Math.sin(a)*90,143-Math.cos(a)*104,'pm',11,'#ffffff');}p2icon(c,'flame',22,244,11,'#ff5a3c');p2icon(c,'heart',200,244,11,'#ff3b5c');},
  korsbar2(c){P2BG.korsbar(c);c.fillStyle='#ffffff';[[150,60],[188,92],[170,40]].forEach(([x,y],k)=>{c.save();c.translate(x,y);c.scale(1-k*.15,1-k*.15);c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(-4,-6,0,0);c.quadraticCurveTo(4,-8,12,-4);c.quadraticCurveTo(4,-2,2,4);c.quadraticCurveTo(-2,2,-10,0);c.fill();c.restore();});
    p2icon(c,'heart',22,186,11,'#ff8fab');},
  dashboard(c){c.fillStyle='#0b0c0f';c.fillRect(0,0,240,286);p2ring(c,40,62,26,'#ff4d6d',3,0,Math.PI*2);
    p2txt(c,'STEG',94,64,'cb',9,'#8a90a4','left',1);p2txt(c,'BPM',212,64,'cb',9,'#ff4d6d','right',1);p2ring(c,120,40,0,'#000',0);
    c.strokeStyle='#2a2d33';c.lineWidth=1;[[100],[196],[236]].forEach(([y])=>{c.beginPath();c.moveTo(14,y);c.lineTo(226,y);c.stroke();});p2txt(c,'BATTERI',120,206,'cb',8,'#8a90a4','center',2);
    p2txt(c,'KM',100,262,'cb',9,'#8a90a4','left',1);p2txt(c,'KCAL',220,262,'cb',9,'#8a90a4','right',1);},
  svep(c){c.fillStyle='#0a0a0c';c.fillRect(0,0,240,286);const g=c.createLinearGradient(0,286,240,0);g.addColorStop(0,'#c8501a');g.addColorStop(.5,'#ff8a3c');g.addColorStop(1,'#1d3a8a');c.fillStyle=g;
    c.beginPath();c.moveTo(0,250);c.bezierCurveTo(60,240,100,190,120,143);c.bezierCurveTo(140,100,150,40,170,0);c.lineTo(200,0);c.bezierCurveTo(176,50,160,110,140,160);c.bezierCurveTo(118,210,70,262,0,286);c.closePath();c.fill();
    c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.moveTo(0,250);c.bezierCurveTo(60,240,100,190,120,143);c.lineTo(126,148);c.bezierCurveTo(100,200,60,250,0,262);c.closePath();c.fill();
    [[60,148,'heart','#ff3b5c'],[120,230,'flame','#ffb020']].forEach(([x,y,ic,col])=>{c.fillStyle='rgba(20,22,28,.9)';c.beginPath();c.arc(x,y,28,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.stroke();
      for(let i=0;i<30;i++){const a=i/30*Math.PI*2;c.strokeStyle='rgba(255,255,255,.4)';c.beginPath();c.moveTo(x+Math.sin(a)*26,y-Math.cos(a)*26);c.lineTo(x+Math.sin(a)*23,y-Math.cos(a)*23);c.stroke();}p2icon(c,ic,x,y-14,11,col);});
    p2icon(c,'steps',176,58,14,'#ffffff');p2txt(c,'12',120,26,'pl',20,'#ffffff');c.strokeStyle='#ffffff';c.lineWidth=2;c.beginPath();c.arc(196,143,13,0,7);c.stroke();},
  lutande(c){c.fillStyle='#000';c.fillRect(0,0,240,286);[[11,62,34],[10,44,82],[9,40,138],[8,48,194],[7,74,244],[6,124,262],[5,180,248]].forEach(([n,x,y],k)=>{c.save();c.translate(x,y);c.rotate(-.18);c.lineWidth=2;c.strokeStyle='#ffffff';c.font=FONTS.pb.css(56);c.textAlign='center';c.textBaseline='middle';
      if(k%2){c.strokeText(String(n),0,0);}else{c.fillStyle='#ffffff';c.fillText(String(n),0,0);}c.restore();});},
  ringdig(c){c.fillStyle='#000';c.fillRect(0,0,240,286);[[56,214,32,'#ff3b5c'],[56,214,24,'#ff9f1c'],[56,214,16,'#3ddc84'],[56,214,8,'#4cc9f0']].forEach(([x,y,r,col])=>p2ring(c,x,y,r,col,6,-Math.PI/2,Math.PI*1.2));
    p2icon(c,'pin',128,170,14,'#4cc9f0');p2icon(c,'heart',128,206,14,'#ff3b5c');p2icon(c,'flame',128,242,14,'#ff9f1c');},
  konturspar(c){c.fillStyle='#000';c.fillRect(0,0,240,286);c.strokeStyle='#e8e8e8';c.lineWidth=1.4;c.beginPath();c.roundRect(10,10,220,266,46);c.stroke();c.beginPath();c.roundRect(24,24,192,238,34);c.stroke();
    for(let i=0;i<40;i++){const t=i/40;const per=2*(192+238);let d=t*per,x,y;if(d<192){x=24+d;y=24;}else if(d<192+238){x=216;y=24+d-192;}else if(d<384+238){x=216-(d-430);y=262;}else{x=24;y=262-(d-622);}c.fillStyle='#e8e8e8';c.fillRect(x-2,y-2,4,4);}},
  sportgra(c){c.fillStyle='#0b0c0f';c.fillRect(0,0,240,286);c.fillStyle='#c9ccd2';c.beginPath();c.roundRect(8,8,224,150,30);c.fill();c.fillStyle='#e6e8ec';c.beginPath();c.roundRect(8,8,224,40,20);c.fill();
    p2icon(c,'steps',28,28,14,'#1a1c20');c.fillStyle='#1a1c20';c.beginPath();c.arc(48,206,32,0,7);c.fill();c.strokeStyle='#3a3d44';c.lineWidth=2;c.stroke();p2icon(c,'heart',48,186,12,'#ff3b5c');
    p2icon(c,'flame',104,186,12,'#ffb020');p2icon(c,'pin',104,218,12,'#4cc9f0');p2icon(c,'bolt',24,262,12,'#3ddc84');},
  racing2(c){c.fillStyle='#050505';c.fillRect(0,0,240,286);c.strokeStyle='#e8202a';c.lineWidth=4;c.beginPath();c.arc(120,58,34,0,7);c.stroke();c.strokeStyle='rgba(232,32,42,.3)';c.lineWidth=9;c.beginPath();c.arc(120,58,34,-Math.PI*.5,Math.PI*.7);c.stroke();
    p2icon(c,'steps',120,40,12,'#ffffff');p2icon(c,'heart',212,40,11,'#e8202a');p2txt(c,'KM',28,40,'cb',9,'#e8202a');
    c.strokeStyle='#ffffff';c.lineCap='round';[[20,112,220,112,3],[30,196,200,196,4],[10,208,150,208,2]].forEach(([a,b,x,y,w])=>{c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke();});
    c.strokeStyle='#e8202a';c.lineWidth=2;c.beginPath();c.roundRect(26,232,140,34,17);c.stroke();}
});

// Sekundvisare: tunn avsmalnande nål med motvikt på svansen och ett litet nav. Ser lugn ut även när den stegar.
HANDPIC.secneedle=function(len,tail,w,col,hub){
  const W=15,cv=mk(W,Math.round(len+tail)),x=ctxOf(cv),m=W/2;
  x.fillStyle=col;
  x.beginPath();x.moveTo(m-.7,0);x.lineTo(m+.7,0);x.lineTo(m+1.4,len);x.lineTo(m-1.4,len);x.closePath();x.fill();   // nålen, smalast i spetsen
  x.fillRect(m-1.3,len,2.6,tail-5);                                                                              // svansen
  x.beginPath();x.arc(m,len+tail-5,4.2,0,7);x.fill();                                                            // motvikt
  x.fillStyle='rgba(255,255,255,.85)';x.fillRect(m-.6,2,1.2,Math.max(6,len*.12));                                // ljus spets
  return cv;
};

// Bakgrunder till typsnitt-urtavlorna: målade scener bakom siffrorna (ingen data ritas här)
function p2rnd(seed){let s=seed;return ()=>(s=(s*16807)%2147483647)/2147483647;}
function p2wood(c,x,y,w,h,base,seed){const r=p2rnd(seed);c.fillStyle=base;c.fillRect(x,y,w,h);
  for(let i=0;i<h;i+=1){c.fillStyle='rgba('+(r()>.5?'255,220,170':'0,0,0')+','+(r()*.10)+')';c.fillRect(x,y+i,w,1);}
  c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1;for(let k=0;k<5;k++){const yy=y+r()*h;c.beginPath();c.moveTo(x,yy);for(let xx=0;xx<=w;xx+=8)c.lineTo(x+xx,yy+Math.sin(xx/30+k)*3);c.stroke();}}
function p2screw(c,x,y){const g=c.createRadialGradient(x-1,y-1,0,x,y,4);g.addColorStop(0,'#fff');g.addColorStop(1,'#666');c.fillStyle=g;c.beginPath();c.arc(x,y,3.5,0,7);c.fill();c.strokeStyle='#333';c.lineWidth=1;c.beginPath();c.moveTo(x-2.5,y+1);c.lineTo(x+2.5,y-1);c.stroke();}
Object.assign(P2BG,{
  nixie(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#1c120b');g.addColorStop(1,'#080504');c.fillStyle=g;c.fillRect(0,0,240,286);
    const h=c.createRadialGradient(120,112,10,120,112,150);h.addColorStop(0,'rgba(255,120,30,.45)');h.addColorStop(.5,'rgba(255,90,20,.12)');h.addColorStop(1,'rgba(255,90,20,0)');c.fillStyle=h;c.fillRect(0,0,240,286);
    c.strokeStyle='rgba(255,170,90,.07)';c.lineWidth=1;for(let x=4;x<240;x+=6){c.beginPath();c.moveTo(x,40);c.lineTo(x,184);c.stroke();}
    c.fillStyle='rgba(0,0,0,.45)';c.fillRect(0,176,240,12);p2wood(c,0,186,240,100,'#3b2414',7);
    const b=c.createLinearGradient(0,198,0,224);b.addColorStop(0,'#f3d58a');b.addColorStop(.5,'#b8892e');b.addColorStop(1,'#f0cf7a');c.fillStyle=b;c.beginPath();c.roundRect(78,196,84,22,4);c.fill();
    p2txt(c,'STEG',120,208,'cb',12,'#3a2508','center',4);p2screw(c,86,207);p2screw(c,154,207);
    c.fillStyle='#2a1a0e';c.fillRect(0,30,240,4);c.fillStyle='rgba(255,200,140,.12)';c.fillRect(0,30,240,1);
    p2txt(c,'NIXIE · IN-14',120,16,'mo',9,'#8a5a32','center',3);},
  flygplats(c){c.fillStyle='#16171a';c.fillRect(0,0,240,286);
    c.fillStyle='#f2c94c';c.fillRect(0,0,240,40);p2txt(c,'AVGÅNGAR',14,21,'cb',17,'#121212','left',3);
    c.fillStyle='#121212';c.beginPath();c.roundRect(176,10,52,20,3);c.fill();p2txt(c,'TID',202,20,'mo',11,'#f2c94c','center',2);
    c.fillStyle='rgba(255,255,255,.04)';for(let y=46;y<160;y+=8)c.fillRect(0,y,240,1);
    const rows=[['SK 512','I TID','#3ddc84'],['DY 4310','BOARDING','#f2c94c'],['LH 803','GATE 14','#9aa4b2']];
    rows.forEach(([a,s,col],i)=>{const y=184+i*0;});
    c.fillStyle='#202227';c.fillRect(0,182,240,104);c.fillStyle='#f2c94c';c.fillRect(0,182,240,3);
    p2txt(c,'STEG IDAG',14,204,'mo',11,'#f2c94c','left',2);
    c.fillStyle='#0d0e10';c.beginPath();c.roundRect(40,220,160,40,4);c.fill();c.fillStyle='rgba(255,255,255,.05)';c.fillRect(40,220,160,20);
    c.fillStyle='#3ddc84';c.beginPath();c.arc(20,270,4,0,7);c.fill();p2txt(c,'I TID',30,270,'mo',10,'#3ddc84','left',2);p2txt(c,'GATE 14',226,270,'mo',10,'#9aa4b2','right',2);},
  prickskylt(c){c.fillStyle='#2a2c30';c.fillRect(0,0,240,286);
    const m=c.createLinearGradient(0,0,0,286);m.addColorStop(0,'#4a4d52');m.addColorStop(.5,'#25272b');m.addColorStop(1,'#3a3c40');c.fillStyle=m;c.fillRect(0,0,240,286);
    [[8,24,224,140],[8,176,224,96]].forEach(([x,y,w,h])=>{c.fillStyle='#050505';c.beginPath();c.roundRect(x,y,w,h,6);c.fill();
      c.fillStyle='#2b1a04';for(let yy=y+4;yy<y+h-2;yy+=4)for(let xx=x+4;xx<x+w-2;xx+=4){c.beginPath();c.arc(xx,yy,1.2,0,7);c.fill();}
      const gl=c.createLinearGradient(0,y,0,y+h);gl.addColorStop(0,'rgba(255,255,255,.08)');gl.addColorStop(.4,'rgba(255,255,255,0)');c.fillStyle=gl;c.beginPath();c.roundRect(x,y,w,h,6);c.fill();});
    p2txt(c,'LINJE 4  ·  CENTRUM',120,12,'mo',9,'#c9ccd1','center',2);
    p2screw(c,4,4);p2screw(c,236,4);p2screw(c,4,282);p2screw(c,236,282);
    p2txt(c,'STEG',30,190,'mo',12,'#ffb02e','left',2);p2txt(c,'PULS',158,190,'mo',12,'#ff5a3c','left',2);},
  tavla(c){p2wood(c,0,0,240,286,'#7a4e2a',3);
    const g=c.createRadialGradient(110,110,20,120,143,200);g.addColorStop(0,'#2f5a43');g.addColorStop(1,'#173326');c.fillStyle=g;c.beginPath();c.roundRect(10,10,220,246,4);c.fill();
    const r=p2rnd(11);c.lineCap='round';for(let i=0;i<70;i++){c.strokeStyle='rgba(230,240,232,'+(r()*.05)+')';c.lineWidth=6+r()*14;const x=10+r()*220,y=10+r()*246;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*70,y+(r()-.5)*24);c.stroke();}
    c.globalAlpha=.14;p2txt(c,'a² + b² = c²',62,30,'se',14,'#ffffff','center');p2txt(c,'π ≈ 3,14',188,30,'se',13,'#ffffff','center');c.globalAlpha=1;
    c.strokeStyle='rgba(255,214,90,.85)';c.lineWidth=3;c.beginPath();c.moveTo(30,168);c.quadraticCurveTo(120,160,212,170);c.stroke();
        c.fillStyle='#5a3418';c.fillRect(0,258,240,28);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,258,240,3);
    c.fillStyle='#f4f4ee';c.beginPath();c.roundRect(150,266,34,7,3);c.fill();c.fillStyle='#ffd65a';c.beginPath();c.roundRect(192,266,28,7,3);c.fill();
    p2txt(c,'steg',120,190,'se',18,'#ffd65a','center',1);},
  domino(c){const g=c.createRadialGradient(120,120,20,120,143,210);g.addColorStop(0,'#1f7a4a');g.addColorStop(1,'#08301b');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(5);for(let i=0;i<9000;i++){c.fillStyle='rgba('+(r()>.5?'255,255,255':'0,0,0')+','+(r()*.07)+')';c.fillRect(r()*240,r()*286,1,1);}
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(22,88,200,84,10);c.fill();
    c.strokeStyle='rgba(255,215,120,.55)';c.lineWidth=1.5;c.beginPath();c.roundRect(10,10,220,266,14);c.stroke();c.setLineDash([2,4]);c.beginPath();c.roundRect(16,16,208,254,10);c.stroke();c.setLineDash([]);
    p2txt(c,'♦  DOMINO  ♦',120,40,'se',13,'#ffd778','center',3);
    c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.roundRect(20,196,90,64,12);c.fill();c.beginPath();c.roundRect(130,196,90,64,12);c.fill();
    p2txt(c,'PULS',65,210,'pb',11,'#ffb0b0','center',3);p2txt(c,'KCAL',175,210,'pb',11,'#ffe29a','center',3);},
  smalsport(c){c.fillStyle='#111214';c.fillRect(0,0,240,286);
    for(let y=0;y<286;y+=6)for(let x=0;x<240;x+=6){const o=((x+y)/6)%2;c.fillStyle=o?'#17181b':'#0c0d0f';c.fillRect(x,y,6,3);c.fillStyle=o?'#0c0d0f':'#17181b';c.fillRect(x,y+3,6,3);}
    c.save();c.beginPath();c.rect(0,0,240,286);c.clip();
    [['#e10600',0],['#ffffff',22],['#e10600',34]].forEach(([col,o])=>{c.fillStyle=col;c.beginPath();c.moveTo(150+o,0);c.lineTo(178+o,0);c.lineTo(80+o,286);c.lineTo(52+o,286);c.closePath();c.globalAlpha=col==='#ffffff'?.18:.32;c.fill();});
    c.restore();c.globalAlpha=1;
    const v=c.createLinearGradient(0,170,0,286);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.3,'rgba(0,0,0,.75)');v.addColorStop(1,'rgba(0,0,0,.9)');c.fillStyle=v;c.fillRect(0,170,240,116);
    c.fillStyle='#e10600';c.fillRect(0,0,10,286);c.fillStyle='#ffffff';c.fillRect(10,0,3,286);
    c.fillStyle='#e10600';c.fillRect(150,198,3,60);
    p2txt(c,'STEG',28,204,'cb',12,'#b8b8b8','left',3);p2txt(c,'PULS',164,204,'cb',12,'#ff5a50','left',3);
    p2txt(c,'01',224,20,'cb',14,'#e10600','right',1);}
});

// Färgvarianter: samma idéer i nya färger, plus två helt nya scener
Object.assign(P2BG,{
  nixieis(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#0a1420');g.addColorStop(1,'#03060a');c.fillStyle=g;c.fillRect(0,0,240,286);
    const h=c.createRadialGradient(120,112,10,120,112,160);h.addColorStop(0,'rgba(60,200,255,.5)');h.addColorStop(.5,'rgba(120,80,255,.15)');h.addColorStop(1,'rgba(120,80,255,0)');c.fillStyle=h;c.fillRect(0,0,240,286);
    c.strokeStyle='rgba(140,220,255,.08)';c.lineWidth=1;for(let x=4;x<240;x+=6){c.beginPath();c.moveTo(x,40);c.lineTo(x,184);c.stroke();}
    const m=c.createLinearGradient(0,186,0,286);m.addColorStop(0,'#3a4250');m.addColorStop(.1,'#1c222b');m.addColorStop(1,'#0c1015');c.fillStyle=m;c.fillRect(0,186,240,100);
    for(let y=190;y<286;y+=2){c.fillStyle='rgba(255,255,255,'+(y%4?.02:.05)+')';c.fillRect(0,y,240,1);}
    c.fillStyle='#5cf0ff';c.fillRect(0,186,240,2);c.fillStyle='rgba(92,240,255,.15)';c.beginPath();c.roundRect(78,196,84,22,11);c.fill();c.strokeStyle='#5cf0ff';c.lineWidth=1.2;c.stroke();
    p2txt(c,'STEG',120,208,'cb',12,'#bff6ff','center',4);p2txt(c,'NATTGLÖD',120,16,'mo',9,'#4a7a9a','center',3);},
  rgbskylt(c){c.fillStyle='#07020f';c.fillRect(0,0,240,286);
    const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'rgba(255,40,200,.25)');g.addColorStop(.5,'rgba(80,40,255,.18)');g.addColorStop(1,'rgba(0,220,255,.25)');c.fillStyle=g;c.fillRect(0,0,240,286);
    [[8,20,224,144,'#ff3df0'],[8,176,108,96,'#28e8ff'],[124,176,108,96,'#b6ff3b']].forEach(([x,y,w,h,col])=>{c.fillStyle='#050208';c.beginPath();c.roundRect(x,y,w,h,8);c.fill();
      c.fillStyle=col;c.globalAlpha=.13;for(let yy=y+4;yy<y+h-2;yy+=4)for(let xx=x+4;xx<x+w-2;xx+=4){c.beginPath();c.arc(xx,yy,1.2,0,7);c.fill();}c.globalAlpha=1;
      c.save();c.shadowColor=col;c.shadowBlur=10;c.strokeStyle=col;c.lineWidth=1.5;c.beginPath();c.roundRect(x,y,w,h,8);c.stroke();c.restore();});
    p2txt(c,'STEG',62,192,'mo',11,'#28e8ff','center',2);p2txt(c,'PULS',178,192,'mo',11,'#b6ff3b','center',2);},
  neontavla(c){c.fillStyle='#0b0b12';c.fillRect(0,0,240,286);
    const r=p2rnd(21);c.lineCap='round';for(let i=0;i<60;i++){c.strokeStyle='rgba(255,255,255,'+(r()*.035)+')';c.lineWidth=6+r()*14;const x=r()*240,y=r()*286;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*70,y+(r()-.5)*24);c.stroke();}
    const sw=(col,pts,w)=>{c.save();c.shadowColor=col;c.shadowBlur=12;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1]);c.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);c.stroke();c.restore();};
    sw('#ff3d9a',[24,166,120,156,216,168],4);sw('#28e8ff',[40,268,120,276,200,264],3);
    c.save();c.shadowColor='#ffe14a';c.shadowBlur=10;p2txt(c,'steg',120,190,'se',18,'#ffe14a','center',1);c.restore();
    c.globalAlpha=.25;p2txt(c,'✶',30,30,'se',20,'#ff3d9a');p2txt(c,'✶',212,250,'se',16,'#28e8ff');c.globalAlpha=1;},
  flygnatt(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#2b0f4a');g.addColorStop(.45,'#7a1f5c');g.addColorStop(.62,'#ff6a3d');g.addColorStop(.63,'#1a0f2a');g.addColorStop(1,'#0c0716');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(9);for(let i=0;i<70;i++){c.fillStyle='rgba(255,255,255,'+(r()*.7)+')';c.fillRect(r()*240,r()*120,1,1);}
    const s=c.createRadialGradient(120,178,0,120,178,60);s.addColorStop(0,'rgba(255,220,120,.9)');s.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=s;c.fillRect(0,110,240,70);
    c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(10,46,220,120,10);c.fill();
    p2txt(c,'NATTFLYG',14,22,'cb',16,'#ffd2a8','left',4);c.fillStyle='#ff6a3d';c.beginPath();c.roundRect(176,12,52,20,10);c.fill();p2txt(c,'TID',202,22,'mo',11,'#1a0f2a','center',2);
    p2txt(c,'STEG IDAG',14,204,'mo',11,'#ff9a6a','left',2);c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.roundRect(40,220,160,40,8);c.fill();
    c.fillStyle='#ff6a3d';c.beginPath();c.arc(20,272,4,0,7);c.fill();p2txt(c,'LANDAR SNART',30,272,'mo',10,'#ff9a6a','left',2);},
  kasino(c){const g=c.createRadialGradient(120,120,20,120,143,210);g.addColorStop(0,'#c0213a');g.addColorStop(1,'#3a0610');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(15);for(let i=0;i<9000;i++){c.fillStyle='rgba('+(r()>.5?'255,255,255':'0,0,0')+','+(r()*.07)+')';c.fillRect(r()*240,r()*286,1,1);}
    const gd=c.createLinearGradient(0,0,240,286);gd.addColorStop(0,'#ffe9a0');gd.addColorStop(.5,'#c8951e');gd.addColorStop(1,'#ffe08a');c.strokeStyle=gd;c.lineWidth=4;c.beginPath();c.roundRect(8,8,224,270,14);c.stroke();
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(22,88,200,84,10);c.fill();
    p2txt(c,'♥  ♠  JACKPOT  ♦  ♣',120,40,'se',12,'#ffe08a','center',2);
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.roundRect(20,196,90,64,12);c.fill();c.beginPath();c.roundRect(130,196,90,64,12);c.fill();
    p2txt(c,'PULS',65,210,'pb',11,'#ffd0d0','center',3);p2txt(c,'KCAL',175,210,'pb',11,'#ffe08a','center',3);},
  sportbla(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#0b3d91');g.addColorStop(1,'#04163a');c.fillStyle=g;c.fillRect(0,0,240,286);
    c.save();[['#ffcd00',0,.9],['#ffffff',30,.25],['#ffcd00',44,.6]].forEach(([col,o,a])=>{c.fillStyle=col;c.globalAlpha=a*.5;c.beginPath();c.moveTo(150+o,0);c.lineTo(182+o,0);c.lineTo(84+o,286);c.lineTo(52+o,286);c.closePath();c.fill();});c.restore();c.globalAlpha=1;
    const v=c.createLinearGradient(0,170,0,286);v.addColorStop(0,'rgba(2,10,30,0)');v.addColorStop(.3,'rgba(2,10,30,.75)');v.addColorStop(1,'rgba(2,10,30,.9)');c.fillStyle=v;c.fillRect(0,170,240,116);
    c.fillStyle='#ffcd00';c.fillRect(0,0,10,286);c.fillRect(150,198,3,60);
    p2txt(c,'STEG',28,204,'cb',12,'#9fb8e6','left',3);p2txt(c,'PULS',164,204,'cb',12,'#ffcd00','left',3);},
  synthwave(c){const g=c.createLinearGradient(0,0,0,170);g.addColorStop(0,'#140026');g.addColorStop(.6,'#6a0f6e');g.addColorStop(1,'#ff4f9a');c.fillStyle=g;c.fillRect(0,0,240,170);
    const sg=c.createLinearGradient(0,70,0,170);sg.addColorStop(0,'#ffe25a');sg.addColorStop(1,'#ff3d7f');c.fillStyle=sg;c.beginPath();c.arc(120,170,74,Math.PI,0);c.fill();
    c.fillStyle='#6a0f6e';for(let i=0;i<6;i++){const y=118+i*9;c.fillRect(40,y,160,2+i*.9);}
    c.fillStyle='#0d0018';c.fillRect(0,170,240,116);c.strokeStyle='#ff3df0';c.lineWidth=1.2;c.save();c.shadowColor='#ff3df0';c.shadowBlur=6;
    for(let i=0;i<9;i++){const y=170+Math.pow(i/8,2)*116;c.globalAlpha=.3+.7*i/8;c.beginPath();c.moveTo(0,y);c.lineTo(240,y);c.stroke();}
    c.globalAlpha=.8;for(let k=-8;k<=8;k++){c.beginPath();c.moveTo(120+k*8,170);c.lineTo(120+k*44,286);c.stroke();}c.restore();c.globalAlpha=1;
    c.fillStyle='rgba(13,0,24,.65)';c.beginPath();c.roundRect(14,208,212,62,14);c.fill();
    p2txt(c,'STEG',66,222,'cb',11,'#28e8ff','center',3);p2txt(c,'PULS',176,222,'cb',11,'#ff7ad9','center',3);}
});

// Tio urtavlor med egna typsnitt, färger och placering
Object.assign(P2BG,{
  affisch(c){c.fillStyle='#efe6d2';c.fillRect(0,0,240,286);const r=p2rnd(4);for(let i=0;i<6000;i++){c.fillStyle='rgba(80,60,30,'+(r()*.08)+')';c.fillRect(r()*240,r()*286,1,1);}
    c.fillStyle='#e63a1e';for(let y=0;y<286;y+=7)for(let x=(y/7)%2*3.5;x<240;x+=7){const k=Math.max(0,(y-150)/136);if(k>0){c.beginPath();c.arc(x,y,k*3.2,0,7);c.fill();}}
    c.fillStyle='#e63a1e';c.fillRect(0,0,150,138);c.fillStyle='#141414';c.fillRect(150,0,90,286);c.fillStyle='#e63a1e';c.fillRect(150,0,4,286);
    p2txt(c,'STEG',195,30,'cb',13,'#e63a1e','center',3);p2txt(c,'PULS',195,128,'cb',13,'#e63a1e','center',3);p2txt(c,'KCAL',195,212,'cb',13,'#e63a1e','center',3);},
  rymd(c){c.fillStyle='#02030a';c.fillRect(0,0,240,286);const r=p2rnd(31);for(let i=0;i<160;i++){const a=r();c.fillStyle='rgba(255,255,255,'+a+')';c.fillRect(r()*240,r()*286,a>.9?2:1,a>.9?2:1);}
    const n=c.createRadialGradient(60,70,0,60,70,140);n.addColorStop(0,'rgba(140,60,255,.45)');n.addColorStop(1,'rgba(140,60,255,0)');c.fillStyle=n;c.fillRect(0,0,240,286);
    const pl=c.createRadialGradient(120,420,180,120,420,260);pl.addColorStop(0,'#0b3c6e');pl.addColorStop(.85,'#1fb6ff');pl.addColorStop(.9,'rgba(120,230,255,.9)');pl.addColorStop(1,'rgba(31,182,255,0)');c.fillStyle=pl;c.beginPath();c.arc(120,420,262,0,7);c.fill();
    c.strokeStyle='rgba(31,182,255,.6)';c.lineWidth=1;c.beginPath();c.moveTo(14,24);c.lineTo(80,24);c.stroke();p2txt(c,'STEG',14,14,'mo',9,'#7fd8ff','left',3);
    p2txt(c,'PULS',226,14,'mo',9,'#ff7ad9','right',3);c.strokeStyle='rgba(255,122,217,.6)';c.beginPath();c.moveTo(160,24);c.lineTo(226,24);c.stroke();},
  signatur(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#2a0a2e');g.addColorStop(1,'#5a0f3a');c.fillStyle=g;c.fillRect(0,0,240,286);
    const b=c.createRadialGradient(170,90,0,170,90,150);b.addColorStop(0,'rgba(255,110,160,.7)');b.addColorStop(1,'rgba(255,110,160,0)');c.fillStyle=b;c.fillRect(0,0,240,286);
    const d=c.createRadialGradient(40,250,0,40,250,140);d.addColorStop(0,'rgba(255,190,90,.5)');d.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=d;c.fillRect(0,0,240,286);
    c.strokeStyle='rgba(255,220,230,.5)';c.lineWidth=1;c.beginPath();c.moveTo(30,182);c.lineTo(210,182);c.stroke();
    p2txt(c,'dagens steg',120,200,'pl',12,'#ffd6e4','center',2);},
  arkad(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#1a0040');g.addColorStop(.55,'#c2186b');g.addColorStop(.56,'#12001f');g.addColorStop(1,'#12001f');c.fillStyle=g;c.fillRect(0,0,240,286);
    c.fillStyle='#ffd23f';const P=8;[[0,9],[1,9],[2,8],[3,7],[4,8],[5,6],[6,5],[7,6],[8,7],[9,6],[10,7],[11,8],[12,7],[13,8],[14,9],[15,8],[16,9],[17,10],[18,9],[19,9],[20,10],[21,9],[22,8],[23,9],[24,10],[25,9],[26,10],[27,9],[28,10],[29,10]].forEach(([i,h])=>{c.fillStyle='#3a0a5e';c.fillRect(i*P,158-h*P*.5,P,h*P*.5);});
    for(let y=0;y<286;y+=3){c.fillStyle='rgba(0,0,0,.22)';c.fillRect(0,y,240,1);}
    c.fillStyle='#12001f';c.fillRect(0,158,240,128);c.fillStyle='#00e5ff';c.fillRect(0,158,240,3);
    p2txt(c,'STEG',18,190,'mo',12,'#00e5ff','left',2);p2txt(c,'PULS',18,236,'mo',12,'#7dff5a','left',2);p2txt(c,'1UP',222,16,'mo',11,'#ffd23f','right',2);},
  neonror(c){c.fillStyle='#1a0e10';c.fillRect(0,0,240,286);
    for(let y=0;y<286;y+=14)for(let x=((y/14)%2)*20-20;x<240;x+=40){c.fillStyle='#3a1c1a';c.fillRect(x+1,y+1,38,12);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+1,y+11,38,2);}
    const v=c.createRadialGradient(120,130,10,120,130,170);v.addColorStop(0,'rgba(255,40,160,.35)');v.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=v;c.fillRect(0,0,240,286);
    c.save();c.shadowColor='#00f0ff';c.shadowBlur=12;c.strokeStyle='#8ff8ff';c.lineWidth=2.5;c.beginPath();c.roundRect(14,206,212,62,16);c.stroke();c.restore();
    c.save();c.shadowColor='#ffe14a';c.shadowBlur=8;p2txt(c,'ÖPPET',120,30,'cb',14,'#fff3a0','center',6);c.restore();},
  mode(c){c.fillStyle='#ff5a4e';c.fillRect(0,0,240,286);const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'rgba(255,255,255,.15)');g.addColorStop(1,'rgba(0,0,0,.15)');c.fillStyle=g;c.fillRect(0,0,240,286);
    p2txt(c,'TIDEN',120,34,'se',44,'#ffffff','center',2);c.fillStyle='#ffffff';c.fillRect(20,62,200,2);
    p2txt(c,'NR 12 · VINTER',20,76,'mo',9,'#2a0a0a','left',2);
    c.fillStyle='#111';c.fillRect(20,98,4,60);p2txt(c,'STEG',32,106,'cb',12,'#2a0a0a','left',3);p2txt(c,'PULS',140,106,'cb',12,'#2a0a0a','left',3);},
  gatuskylt(c){c.fillStyle='#d9dde2';c.fillRect(0,0,240,286);const r=p2rnd(3);for(let i=0;i<3000;i++){c.fillStyle='rgba(0,0,0,'+(r()*.06)+')';c.fillRect(r()*240,r()*286,1,1);}
    const sign=(x,y,w,h,bg,bd)=>{c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.roundRect(x+2,y+3,w,h,10);c.fill();c.fillStyle=bd;c.beginPath();c.roundRect(x,y,w,h,10);c.fill();c.fillStyle=bg;c.beginPath();c.roundRect(x+5,y+5,w-10,h-10,7);c.fill();};
    sign(10,18,220,128,'#0a4fa8','#ffffff');sign(10,160,106,108,'#ffcd00','#111111');sign(124,160,106,108,'#0f8a43','#ffffff');
    p2txt(c,'STEG',63,182,'cb',13,'#111111','center',3);p2txt(c,'PULS',177,182,'cb',13,'#ffffff','center',3);p2screw(c,120,26);p2screw(c,120,138);},
  racing(c){c.fillStyle='#0d1114';c.fillRect(0,0,240,286);
    for(let y=0;y<4;y++)for(let x=0;x<30;x++){c.fillStyle=(x+y)%2?'#ffffff':'#0d1114';c.fillRect(x*8,y*8,8,8);}
    const g=c.createLinearGradient(0,32,240,140);g.addColorStop(0,'#ff7a00');g.addColorStop(1,'#ff2d55');c.fillStyle=g;c.beginPath();c.moveTo(0,40);c.lineTo(240,40);c.lineTo(240,120);c.lineTo(0,150);c.closePath();c.fill();
    c.fillStyle='#00d1b2';c.beginPath();c.moveTo(0,160);c.lineTo(240,130);c.lineTo(240,138);c.lineTo(0,168);c.closePath();c.fill();
    p2txt(c,'STEG',20,196,'cb',12,'#00d1b2','left',3);p2txt(c,'PULS',20,240,'cb',12,'#ff7a00','left',3);},
  geometri(c){c.fillStyle='#e9f5ef';c.fillRect(0,0,240,286);
    c.fillStyle='#ffb4a2';c.beginPath();c.moveTo(240,0);c.lineTo(240,140);c.lineTo(110,0);c.closePath();c.fill();
    c.fillStyle='#7ad3b6';c.fillRect(0,200,120,86);c.fillStyle='#2b3a55';c.fillRect(120,200,120,86);
    c.fillStyle='#f6c945';c.beginPath();c.moveTo(0,0);c.lineTo(60,0);c.lineTo(0,60);c.closePath();c.fill();
    c.strokeStyle='#2b3a55';c.lineWidth=1;c.beginPath();c.moveTo(16,186);c.lineTo(224,186);c.stroke();
    p2txt(c,'steg',60,216,'pl',12,'#1d3b33','center',2);p2txt(c,'puls',180,216,'pl',12,'#cfe3ff','center',2);},
  sjuttio(c){c.fillStyle='#2a1a12';c.fillRect(0,0,240,286);
    const cols=['#f6c945','#f29b38','#e0612f','#9c3b22'];cols.forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=14;c.beginPath();c.moveTo(-20,196+i*16);c.quadraticCurveTo(120,120+i*16,260,196+i*16);c.stroke();});
    c.fillStyle='rgba(42,26,18,.85)';c.beginPath();c.roundRect(14,226,212,50,25);c.fill();
    p2txt(c,'STEG',60,238,'cb',10,'#f6c945','center',3);p2txt(c,'PULS',180,238,'cb',10,'#f29b38','center',3);}
});

// Omgång tre: tio scener till, var och en med eget typsnitt
Object.assign(P2BG,{
  container(c){c.fillStyle='#d9531e';c.fillRect(0,0,240,286);for(let x=0;x<240;x+=12){const g=c.createLinearGradient(x,0,x+12,0);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(0,0,0,.25)');c.fillStyle=g;c.fillRect(x,0,12,286);}
    const r=p2rnd(8);for(let i=0;i<40;i++){c.fillStyle='rgba(90,40,10,'+(r()*.35)+')';c.beginPath();c.ellipse(r()*240,r()*286,2+r()*8,1+r()*4,r()*3,0,7);c.fill();}
    c.fillStyle='#1b1b1b';c.fillRect(0,0,240,14);c.fillRect(0,272,240,14);p2txt(c,'MKLU 240286 · 45G1',120,7,'mo',8,'#d9531e','center',2);
    c.fillStyle='rgba(255,255,255,.9)';c.fillRect(20,170,200,2);p2txt(c,'STEG',20,186,'mo',11,'#fff3e0','left',3);p2txt(c,'PULS',150,186,'mo',11,'#fff3e0','left',3);},
  diner(c){for(let y=0;y<286;y+=20)for(let x=0;x<240;x+=20){c.fillStyle=((x+y)/20)%2?'#111':'#f4f1ea';c.fillRect(x,y,20,20);}
    c.fillStyle='#1fb5a8';c.beginPath();c.roundRect(10,24,220,136,26);c.fill();c.strokeStyle='#e8e8e8';c.lineWidth=5;c.stroke();c.fillStyle='rgba(255,255,255,.18)';c.beginPath();c.roundRect(18,30,204,40,20);c.fill();
    c.fillStyle='#e03a3e';c.beginPath();c.roundRect(10,178,220,90,20);c.fill();c.strokeStyle='#e8e8e8';c.lineWidth=5;c.stroke();
    p2txt(c,'STEG',64,194,'cb',12,'#ffe3e3','center',3);p2txt(c,'PULS',178,194,'cb',12,'#ffe3e3','center',3);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(120,190,2,64);},
  resultat(c){c.fillStyle='#0c0c0c';c.fillRect(0,0,240,286);c.fillStyle='#1c1c1c';for(let y=4;y<286;y+=6)for(let x=4;x<240;x+=6){c.beginPath();c.arc(x,y,1.3,0,7);c.fill();}
    c.fillStyle='#202020';c.fillRect(0,0,240,30);p2txt(c,'HEMMA',60,15,'cb',13,'#ffd400','center',3);p2txt(c,'BORTA',180,15,'cb',13,'#ffd400','center',3);
    c.strokeStyle='#ffd400';c.lineWidth=2;c.strokeRect(6,36,228,126);c.strokeRect(6,174,110,104);c.strokeRect(124,174,110,104);
    p2txt(c,'STEG',61,190,'cb',12,'#ff5a1f','center',3);p2txt(c,'PULS',179,190,'cb',12,'#ff5a1f','center',3);},
  bauhaus(c){c.fillStyle='#f1ece1';c.fillRect(0,0,240,286);c.fillStyle='#1f4bd8';c.fillRect(0,0,240,72);c.fillStyle='#e4322b';c.fillRect(0,214,150,72);c.fillStyle='#f6c400';c.fillRect(150,214,90,72);
    c.fillStyle='#111';c.fillRect(0,72,240,6);c.fillRect(0,208,240,6);c.fillRect(144,214,6,72);
    p2txt(c,'STEG',16,226,'cb',11,'#ffe1df','left',3);p2txt(c,'PULS',160,226,'cb',11,'#111','left',3);p2txt(c,'FORM · FÄRG · TID',16,36,'cb',13,'#f1ece1','left',3);},
  godis(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#ffd1e8');g.addColorStop(.5,'#d8c6ff');g.addColorStop(1,'#bff0e6');c.fillStyle=g;c.fillRect(0,0,240,286);
    c.save();c.globalAlpha=.35;[['#ff8fc2',10],['#a98bff',60],['#5fd6c0',110]].forEach(([col,o])=>{c.strokeStyle=col;c.lineWidth=14;c.beginPath();for(let x=-20;x<=260;x+=4){const y=230+o*.25+Math.sin((x+o)/22)*10;x>-20?c.lineTo(x,y):c.moveTo(x,y);}c.stroke();});c.restore();
    c.fillStyle='rgba(255,255,255,.65)';c.beginPath();c.roundRect(20,40,200,120,40);c.fill();
    p2txt(c,'steg',66,196,'fr',13,'#7a4fb8','center',1);p2txt(c,'puls',178,196,'fr',13,'#d04a8a','center',1);},
  lyx(c){c.fillStyle='#0b0b0b';c.fillRect(0,0,240,286);const gold=c.createLinearGradient(0,0,240,286);gold.addColorStop(0,'#f6e3a1');gold.addColorStop(.5,'#b8892e');gold.addColorStop(1,'#f3d88a');
    c.strokeStyle=gold;c.lineWidth=1;for(let i=0;i<=24;i++){const a=Math.PI+i/24*Math.PI;c.globalAlpha=.35;c.beginPath();c.moveTo(120,286);c.lineTo(120+Math.cos(a)*300,286+Math.sin(a)*300);c.stroke();}c.globalAlpha=1;
    c.fillStyle='rgba(11,11,11,.88)';c.fillRect(16,40,208,130);c.strokeStyle=gold;c.lineWidth=2;c.strokeRect(16,40,208,130);c.lineWidth=.8;c.strokeRect(21,45,198,120);
    c.fillStyle='#0b0b0b';c.beginPath();c.roundRect(40,196,160,62,4);c.fill();c.strokeStyle=gold;c.lineWidth=1.2;c.stroke();
    p2txt(c,'STEG',120,208,'se',10,'#d9b870','center',4);p2txt(c,'— GRAND —',120,22,'se',10,'#d9b870','center',3);},
  terminal(c){c.fillStyle='#031204';c.fillRect(0,0,240,286);const v=c.createRadialGradient(120,143,40,120,143,200);v.addColorStop(0,'rgba(40,255,120,.12)');v.addColorStop(1,'rgba(0,0,0,.6)');c.fillStyle=v;c.fillRect(0,0,240,286);
    for(let y=0;y<286;y+=3){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,y,240,1);}
    const t=(s,y,col)=>p2txt(c,s,14,y,'mo',11,col||'#3cff7a','left',1);
    t('user@klocka:~$ tid',22);t('user@klocka:~$ steg',150,'#3cff7a');t('user@klocka:~$ puls',214);c.fillStyle='#3cff7a';c.fillRect(14,262,8,12);},
  cockpit(c){c.fillStyle='#090c10';c.fillRect(0,0,240,286);for(let y=0;y<286;y+=6)for(let x=0;x<240;x+=6){c.fillStyle=((x+y)/6)%2?'#0e1218':'#080a0e';c.fillRect(x,y,6,6);}
    c.strokeStyle='#ffb020';c.lineWidth=2;const br=(x,y,w,h)=>{c.beginPath();c.moveTo(x,y+12);c.lineTo(x,y);c.lineTo(x+12,y);c.moveTo(x+w-12,y);c.lineTo(x+w,y);c.lineTo(x+w,y+12);c.moveTo(x+w,y+h-12);c.lineTo(x+w,y+h);c.lineTo(x+w-12,y+h);c.moveTo(x+12,y+h);c.lineTo(x,y+h);c.lineTo(x,y+h-12);c.stroke();};
    br(12,30,216,132);br(12,180,104,92);br(124,180,104,92);c.fillStyle='rgba(255,176,32,.06)';c.fillRect(12,30,216,132);
    for(let i=0;i<9;i++){c.fillStyle='rgba(255,176,32,.5)';c.fillRect(20+i*25,152,12,2);}
    p2txt(c,'SYS · OK',120,14,'mo',9,'#ffb020','center',3);p2txt(c,'STEG',22,194,'mo',10,'#ffb020','left',2);p2txt(c,'PULS',134,194,'mo',10,'#ff5040','left',2);},
  akvarell(c){c.fillStyle='#fbf7f0';c.fillRect(0,0,240,286);const r=p2rnd(17);
    [['#7fb7e6',70,70,90],['#f4a6b8',180,110,80],['#f7d27a',90,220,85],['#9fd8b5',200,250,70]].forEach(([col,x,y,R])=>{for(let k=0;k<18;k++){const g=c.createRadialGradient(x+(r()-.5)*30,y+(r()-.5)*30,0,x,y,R*(0.6+r()*.5));g.addColorStop(0,col+'40');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,240,286);}});
    for(let i=0;i<4000;i++){c.fillStyle='rgba(120,100,80,'+(r()*.05)+')';c.fillRect(r()*240,r()*286,1,1);}
    p2txt(c,'steg',120,196,'pl',13,'#6a5a4a','center',3);},
  ritning(c){c.fillStyle='#0f3d7a';c.fillRect(0,0,240,286);c.strokeStyle='rgba(255,255,255,.08)';c.lineWidth=1;for(let x=0;x<240;x+=10){c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,286);c.stroke();}for(let y=0;y<286;y+=10){c.beginPath();c.moveTo(0,y+.5);c.lineTo(240,y+.5);c.stroke();}
    c.strokeStyle='rgba(255,255,255,.18)';for(let x=0;x<240;x+=50){c.beginPath();c.moveTo(x+.5,0);c.lineTo(x+.5,286);c.stroke();}for(let y=0;y<286;y+=50){c.beginPath();c.moveTo(0,y+.5);c.lineTo(240,y+.5);c.stroke();}
    c.strokeStyle='#cfe3ff';c.lineWidth=1;const dim=(x0,x1,y,l)=>{c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.moveTo(x0,y-5);c.lineTo(x0,y+5);c.moveTo(x1,y-5);c.lineTo(x1,y+5);c.stroke();c.fillStyle='#0f3d7a';c.fillRect((x0+x1)/2-22,y-6,44,12);p2txt(c,l,(x0+x1)/2,y,'mo',9,'#cfe3ff','center',1);};
    dim(16,224,34,'240 PX');dim(16,224,170,'TID');c.strokeRect(150,220,80,56);p2txt(c,'RITN. 07',190,232,'mo',8,'#cfe3ff','center',1);p2txt(c,'SKALA 1:1',190,250,'mo',8,'#cfe3ff','center',1);
    p2txt(c,'STEG',16,192,'mo',10,'#9fc3f0','left',2);}
});

// Omgång fyra
function p2star(c,x,y,R,col){c.fillStyle=col;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,r=i%2?R*.22:R;c.lineTo(x+Math.sin(a)*r,y-Math.cos(a)*r);}c.closePath();c.fill();}
Object.assign(P2BG,{
  gemini(c){c.fillStyle='#0b0d14';c.fillRect(0,0,240,286);[['#4285f4',40,60,170],['#9b72cb',200,120,160],['#d96570',120,280,170]].forEach(([col,x,y,R])=>{const g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,col+'99');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,240,286);});
    const sg=c.createLinearGradient(190,14,226,50);sg.addColorStop(0,'#4285f4');sg.addColorStop(.5,'#9b72cb');sg.addColorStop(1,'#d96570');p2star(c,208,32,18,sg);p2star(c,184,58,7,'rgba(255,255,255,.7)');
    c.fillStyle='rgba(255,255,255,.08)';c.beginPath();c.roundRect(14,194,212,78,28);c.fill();c.strokeStyle='rgba(255,255,255,.14)';c.lineWidth=1;c.stroke();
    p2txt(c,'Steg',66,212,'pm',11,'#c4c7d0','center');p2txt(c,'Puls',176,212,'pm',11,'#c4c7d0','center');},
  kvitto(c){c.fillStyle='#3a3f47';c.fillRect(0,0,240,286);c.fillStyle='#fbfaf6';c.beginPath();c.moveTo(16,0);c.lineTo(224,0);for(let x=224;x>=16;x-=8)c.lineTo(x-4,x%16?280:286);c.lineTo(16,280);c.closePath();c.fill();
    c.fillStyle='rgba(0,0,0,.04)';for(let y=0;y<286;y+=2)c.fillRect(16,y,208,1);
    const t=(s,x,y,al,sz,col)=>p2txt(c,s,x,y,'mo',sz||10,col||'#2a2a2a',al||'left',1);
    t('KVITTO · DIN DAG',120,18,'center',11);t('- - - - - - - - - - - - - -',120,34,'center');t('- - - - - - - - - - - - - -',120,150,'center');
    t('STEG',28,174);t('PULS',28,206);t('KCAL',28,238);t('TACK FÖR IDAG!',120,266,'center',9,'#777');},
  norrsken(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#020612');g.addColorStop(1,'#0a1d2c');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(12);for(let i=0;i<120;i++){c.fillStyle='rgba(255,255,255,'+r()*.8+')';c.fillRect(r()*240,r()*200,1,1);}
    [['#3dffa0',60],['#2ee6ff',100],['#b36bff',140]].forEach(([col,y0],k)=>{for(let x=0;x<240;x+=2){const y=y0+Math.sin(x/34+k*1.7)*22;const g2=c.createLinearGradient(0,y-60,0,y);g2.addColorStop(0,col+'00');g2.addColorStop(1,col+'55');c.fillStyle=g2;c.fillRect(x,y-60,2,60);}});
    c.fillStyle='#050a10';c.beginPath();c.moveTo(0,286);c.lineTo(0,200);[[30,176],[62,200],[100,160],[140,196],[176,170],[210,192],[240,180]].forEach(([x,y])=>c.lineTo(x,y));c.lineTo(240,286);c.closePath();c.fill();
    p2txt(c,'STEG',66,226,'cb',11,'#7affc4','center',3);p2txt(c,'PULS',176,226,'cb',11,'#c9a2ff','center',3);},
  metro(c){c.fillStyle='#f5f5f0';c.fillRect(0,0,240,286);
    [['#e4322b',150,0],['#1f8a4c',166,8],['#1f4bd8',182,-6],['#f6a800',198,4]].forEach(([col,y,o])=>{c.strokeStyle=col;c.lineWidth=7;c.lineCap='round';c.beginPath();c.moveTo(-10,y);c.lineTo(60+o,y);c.lineTo(90+o,y-20);c.lineTo(250,y-20);c.stroke();});
    [[40,150],[120,130],[200,130]].forEach(([x,y])=>{c.fillStyle='#fff';c.strokeStyle='#111';c.lineWidth=3;c.beginPath();c.arc(x,y,7,0,7);c.fill();c.stroke();});
    c.fillStyle='#111';c.fillRect(0,0,240,32);p2txt(c,'T',20,16,'cb',16,'#ffffff','center');c.fillStyle='#1f8a4c';c.beginPath();c.arc(20,16,11,0,7);c.fill();p2txt(c,'T',20,16,'cb',16,'#ffffff','center');p2txt(c,'NÄSTA AVGÅNG',40,16,'cb',12,'#ffffff','left',2);
    p2txt(c,'STEG',20,222,'cb',11,'#555','left',3);p2txt(c,'PULS',150,222,'cb',11,'#555','left',3);},
  polaroid(c){c.fillStyle='#2d2a26';c.fillRect(0,0,240,286);const r=p2rnd(6);for(let i=0;i<4000;i++){c.fillStyle='rgba(255,255,255,'+(r()*.03)+')';c.fillRect(r()*240,r()*286,1,1);}
    c.save();c.translate(120,143);c.rotate(-.04);c.fillStyle='rgba(0,0,0,.4)';c.fillRect(-104,-126,212,256);c.fillStyle='#fbf8f1';c.fillRect(-108,-132,216,258);
    const g=c.createLinearGradient(0,-120,0,50);g.addColorStop(0,'#ff9a5a');g.addColorStop(.6,'#ff5e7e');g.addColorStop(1,'#6a3093');c.fillStyle=g;c.fillRect(-96,-120,192,170);
    c.fillStyle='rgba(255,240,200,.9)';c.beginPath();c.arc(40,-10,22,0,7);c.fill();c.fillStyle='#3a1f5a';c.beginPath();c.moveTo(-96,50);c.lineTo(-40,0);c.lineTo(0,30);c.lineTo(50,-14);c.lineTo(96,30);c.lineTo(96,50);c.closePath();c.fill();c.restore();p2txt(c,'STEG',30,40,'cb',10,'#ffffff','left',3);},
  graffiti(c){c.fillStyle='#3b3b3f';c.fillRect(0,0,240,286);for(let y=0;y<286;y+=16)for(let x=((y/16)%2)*22-22;x<240;x+=44){c.fillStyle='#46464b';c.fillRect(x+1,y+1,42,14);}
    const r=p2rnd(27);[['#ff2e88',40,80],['#2ee6ff',190,60],['#c6ff00',100,230],['#ff9a00',200,240]].forEach(([col,x,y])=>{const g=c.createRadialGradient(x,y,0,x,y,70);g.addColorStop(0,col+'aa');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,240,286);for(let i=0;i<4;i++){c.fillStyle=col+'aa';const dx=x+(r()-.5)*60;c.fillRect(dx,y+20,2.5,20+r()*50);c.beginPath();c.arc(dx+1.2,y+40+r()*40,2.5,0,7);c.fill();}});
    p2txt(c,'STEG',66,198,'bu',12,'#ffffff','center',2);p2txt(c,'PULS',176,198,'bu',12,'#ffffff','center',2);},
  origami(c){const P=[['#ffd8a8',[[0,0],[240,0],[120,110]]],['#ffb070',[[0,0],[120,110],[0,180]]],['#ff8c5a',[[240,0],[240,180],[120,110]]],['#9ad4c8',[[0,180],[120,110],[240,180],[120,286]]],['#6bb8a8',[[0,180],[120,286],[0,286]]],['#4e9e90',[[240,180],[240,286],[120,286]]]];
    P.forEach(([col,pts])=>{c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();});
    c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.roundRect(22,48,196,98,24);c.fill();c.beginPath();c.roundRect(22,196,196,74,24);c.fill();
    p2txt(c,'steg',70,212,'fr',12,'#3c7a6e','center');p2txt(c,'puls',172,212,'fr',12,'#c4562e','center');},
  lava(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#2a0a4a');g.addColorStop(1,'#5a0f5f');c.fillStyle=g;c.fillRect(0,0,240,286);
    [[60,60,40],[180,40,30],[150,170,50],[50,230,44],[200,260,36],[110,120,22]].forEach(([x,y,R],i)=>{const b=c.createRadialGradient(x-R*.3,y-R*.3,2,x,y,R);b.addColorStop(0,'#ffd36a');b.addColorStop(.6,i%2?'#ff5a3c':'#ff2e7a');b.addColorStop(1,'rgba(255,46,122,0)');c.fillStyle=b;c.beginPath();c.ellipse(x,y,R,R*1.25,i*.3,0,7);c.fill();});
    c.fillStyle='rgba(30,6,40,.6)';c.beginPath();c.roundRect(16,196,208,76,24);c.fill();
    p2txt(c,'STEG',66,212,'ri',12,'#ffd36a','center',2);p2txt(c,'PULS',176,212,'ri',12,'#ff9ab8','center',2);},
  frost(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#bfe6ff');g.addColorStop(1,'#3a7bd5');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(41);c.strokeStyle='rgba(255,255,255,.5)';c.lineWidth=.8;for(let k=0;k<7;k++){let x=r()*240,y=r()*286;c.beginPath();c.moveTo(x,y);for(let i=0;i<8;i++){x+=(r()-.5)*50;y+=(r()-.5)*50;c.lineTo(x,y);}c.stroke();}
    for(let i=0;i<2500;i++){c.fillStyle='rgba(255,255,255,'+r()*.25+')';c.fillRect(r()*240,r()*286,1,1);}
    c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect(14,40,212,112,26);c.fill();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.2;c.stroke();
    c.fillStyle='rgba(10,40,90,.35)';c.beginPath();c.roundRect(14,190,212,82,26);c.fill();
    p2txt(c,'STEG',66,206,'mo',10,'#e6f4ff','center',2);p2txt(c,'PULS',176,206,'mo',10,'#e6f4ff','center',2);},
  skog(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#ffb88a');g.addColorStop(.5,'#e86f7a');g.addColorStop(1,'#3a2454');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=p2rnd(19);[['#8a3f6a',150,.5],['#5a2a5a',180,.7],['#2e1a3a',214,.9],['#140a1c',250,1.1]].forEach(([col,base,s])=>{c.fillStyle=col;c.fillRect(0,base,240,286-base);for(let x=-10;x<250;x+=14*s+r()*8){const h=(30+r()*30)*s,w=10*s+4;c.beginPath();c.moveTo(x,base+2);c.lineTo(x+w/2,base-h);c.lineTo(x+w,base+2);c.closePath();c.fill();}});
    p2txt(c,'STEG',120,240,'se',11,'#ffc9a8','center',3);}
});
