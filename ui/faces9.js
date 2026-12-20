// ================= Nio nya urtavlor (dec 2026): stora former, inget som snurrar =================
// Bakgrunderna ritas här. Tid, puls, steg, batteri, väder och temperatur är levande fält som klockan själv uppdaterar.
function f9wave(c,y0,amp,len,ph,col){c.fillStyle=col;c.beginPath();c.moveTo(0,286);for(let x=0;x<=240;x+=3)c.lineTo(x,y0+Math.sin(x/len+ph)*amp);c.lineTo(240,286);c.closePath();c.fill();}
function f9rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function f9t(c,t,x,y,s,col,al,ls,f){c.font=(f||'700 ')+s+'px '+(f?'AntonApp':'PoppinsApp');if(f)c.font=s+'px AntonApp';c.fillStyle=col;c.textAlign=al||'left';c.textBaseline='alphabetic';if(ls)c.letterSpacing=ls+'px';c.fillText(t,x,y);c.letterSpacing='0px';}
Object.assign(P2BG,{
  tidvatten(c){c.fillStyle='#04121f';c.fillRect(0,0,240,286);
    const g=c.createLinearGradient(0,150,0,286);g.addColorStop(0,'#2ef2c9');g.addColorStop(1,'#0a5fd1');c.fillStyle=g;c.fillRect(0,150,240,136);
    c.fillStyle='rgba(255,255,255,.14)';for(let i=0;i<4;i++)c.fillRect(0,172+i*28,240,2);
    f9t(c,'BATTERI',16,278,11,'rgba(2,34,26,.75)','left',2);},
  pulsfalt(c){const g=c.createLinearGradient(0,0,240,286);g.addColorStop(0,'#ff4d6d');g.addColorStop(1,'#ff9a3c');c.fillStyle=g;c.fillRect(0,0,240,286);
    const r=c.createRadialGradient(120,190,10,120,190,170);r.addColorStop(0,'rgba(255,255,255,.32)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,240,286);
    f9t(c,'PULS',20,128,13,'#2b0710','left',3);f9t(c,'SLAG / MIN',20,272,11,'rgba(43,7,16,.7)','left',2);},
  bento(c){c.fillStyle='#0c0e14';c.fillRect(0,0,240,286);f9rr(c,8,8,224,124,24,'#f4f1ea');f9rr(c,8,140,108,138,24,'#2ef2a0');f9rr(c,124,140,108,66,22,'#ff5d8f');f9rr(c,124,212,108,66,22,'#5aa9ff');
    f9t(c,'STEG',20,164,11,'#04281a','left',2);f9t(c,'PULS',136,160,10,'#3a0614','left',2);f9t(c,'BATTERI',136,232,10,'#071a33','left',2);},
  dygnsbage(c){const g=c.createLinearGradient(0,0,0,286);g.addColorStop(0,'#1b2a6b');g.addColorStop(.55,'#f08a5d');g.addColorStop(1,'#2a1630');c.fillStyle=g;c.fillRect(0,0,240,286);
    c.lineCap='round';c.lineWidth=20;c.strokeStyle='rgba(255,255,255,.18)';c.beginPath();c.arc(120,178,96,Math.PI*1.06,Math.PI*1.94);c.stroke();
    const sg=c.createLinearGradient(30,0,210,0);sg.addColorStop(0,'#ffb347');sg.addColorStop(1,'#ffe39a');c.strokeStyle=sg;c.beginPath();c.arc(120,178,96,Math.PI*1.06,Math.PI*1.5);c.stroke();
    c.shadowColor='#ffd66b';c.shadowBlur=24;c.fillStyle='#fff6d0';c.beginPath();c.arc(120,82,16,0,7);c.fill();c.shadowBlur=0;
    f9t(c,'06',22,206,11,'rgba(255,255,255,.7)','left',1);f9t(c,'18',218,206,11,'rgba(255,255,255,.7)','right',1);},
  jatte(c){c.fillStyle='#ffe14d';c.fillRect(0,0,240,286);f9rr(c,132,12,96,262,24,'#111111');
    f9t(c,'PULS',180,122,10,'#ffe14d','center',2);f9t(c,'STEG',180,206,10,'#ffe14d','center',2);},
  skyline(c){c.fillStyle='#070912';c.fillRect(0,0,240,286);const v=[1,1,1,2,3,5,7,9,14,6,4,7,10,5,3,6,12,8,4,3,2,1,1,1],bw=10;
    v.forEach((n,i)=>{const h=10+n*8.6,g=c.createLinearGradient(0,286-h,0,286);g.addColorStop(0,i===16?'#ffb84d':'#8f6bff');g.addColorStop(1,i===16?'#ff5d3a':'#2a3cff');c.fillStyle=g;c.beginPath();c.roundRect(i*bw+1,286-h,bw-2,h,3);c.fill();
      if(n>4){c.fillStyle='rgba(255,236,170,.55)';for(let y=286-h+8;y<280;y+=9)c.fillRect(i*bw+3.5,y,3,3);}});},
  kronograf(c){c.fillStyle='#0d1016';c.fillRect(0,0,240,286);const g=c.createConicGradient(-Math.PI/2,120,143);g.addColorStop(0,'#14b88a');g.addColorStop(.6,'#2ee6c0');g.addColorStop(1,'#0b6b55');
    c.strokeStyle=g;c.lineWidth=18;c.beginPath();c.ellipse(120,143,104,116,0,0,7);c.stroke();
    for(let i=0;i<60;i++){const a=i/60*Math.PI*2,big=i%5===0,r0=big?78:84;c.strokeStyle=big?'#e9edf5':'rgba(233,237,245,.45)';c.lineWidth=big?(i%15===0?6:3.5):1.2;
      c.beginPath();c.moveTo(120+Math.sin(a)*90,143-Math.cos(a)*90*1.1);c.lineTo(120+Math.sin(a)*r0,143-Math.cos(a)*r0*1.1);c.stroke();}
    f9t(c,'STEG',120,98,9,'rgba(233,237,245,.6)','center',2);f9t(c,'PULS',120,226,9,'rgba(255,143,176,.7)','center',2);},
  vaderfonster(c){const g=c.createLinearGradient(0,0,0,150);g.addColorStop(0,'#4aa3ff');g.addColorStop(1,'#bfe3ff');c.fillStyle=g;c.fillRect(0,0,240,150);
    c.fillStyle='#0b0f18';c.fillRect(0,150,240,136);f9t(c,'VÄDER NU',14,24,10,'#0b2a52','left',2);},
  fallblad(c){c.fillStyle='#111214';c.fillRect(0,0,240,286);const m=cell('pb',92),w=m.w,h=m.h,gap=26,x0=Math.round(120-(2*w+2)/2),y=22;
    [[x0,y],[x0+w+2,y],[x0,y+h+gap],[x0+w+2,y+h+gap]].forEach(([x,yy],i)=>{const X=x+(i%2?3:-3),W=w,Y=yy-6,H=h+12;const g=c.createLinearGradient(0,Y,0,Y+H);g.addColorStop(0,'#2a2c31');g.addColorStop(.5,'#1f2125');g.addColorStop(.5,'#17181b');g.addColorStop(1,'#222428');
      c.fillStyle=g;c.beginPath();c.roundRect(X,Y,W,H,10);c.fill();c.fillStyle='rgba(0,0,0,.85)';c.fillRect(X,Y+H/2-1.5,W,3);c.fillStyle='#45474e';c.fillRect(X-2,Y+H/2-7,3,14);c.fillRect(X+W-1,Y+H/2-7,3,14);});}
});
const F9=[
 {key:'f9_tidvatten',name:'Tidvatten',desc:'Stor tid över ett hav. Vattnet är batteriet: det sjunker när batteriet laddas ur.',c1:'#2ef2c9',c2:'#04121f',def:{bg:{t:'p2',id:'tidvatten'},
   els:[tm(120,18,74,'an','#e8fbff'),vl('steps',62,106,14,'pb','#7fe3d0','STEG',{lg:2}),vl('pulse',178,106,14,'pb','#ff8fb0','PULS',{lg:2}),vl('battv',190,256,16,'pb','#02221a','',{pct:true}),{k:'batt',style:'drain',a8:1,c:'#04121f',x:120,y:150,w:240,h:136}]}},
 {key:'f9_pulsfalt',name:'Pulsfält',desc:'Hela skärmen i varm färg med pulsen i jättestora vita siffror.',c1:'#ff4d6d',c2:'#ff9a3c',def:{bg:{t:'p2',id:'pulsfalt'},
   els:[tm(96,20,66,'an','#2b0710'),vl('pulse',112,138,112,'an','#ffffff','')]}},
 {key:'f9_bento',name:'Bento',desc:'Fyra stora färgrutor: tiden, stegen, pulsen och batteriet.',c1:'#2ef2a0',c2:'#0c0e14',def:{bg:{t:'p2',id:'bento'},
   els:[tm(120,22,84,'an','#111111'),vl('steps',62,192,26,'an','#04281a',''),vl('pulse',178,164,30,'an','#3a0614',''),vl('battv',170,236,26,'an','#071a33','',{pct:true})]}},
 {key:'f9_dygnsbage',name:'Dygnsbåge',desc:'Solnedgångens färger och en bred solbåge från morgon till kväll.',c1:'#ffd66b',c2:'#1b2a6b',def:{bg:{t:'p2',id:'dygnsbage'},
   els:[tm(120,138,70,'an','#ffffff'),{k:'week',x:100,y:244,c:'#ffffff'},vl('day',150,242,18,'pb','#ffffff','')]}},
 {key:'f9_jatte',name:'Jättesiffror',desc:'Timmar och minuter i jättestora svarta siffror på gult, puls och steg vid sidan.',c1:'#ffe14d',c2:'#111111',def:{bg:{t:'p2',id:'jatte'},
   els:[tm(66,10,104,'an','#111111',{lay:'stack',gap:-4}),{k:'week',x:180,y:36,c:'#ffe14d'},vl('day',180,62,22,'an','#ffe14d',''),vl('pulse',180,130,26,'an','#ffffff',''),vl('steps',180,214,15,'pb','#ffffff','')]}},
 {key:'f9_skyline',name:'Skyline',desc:'En stad av höga staplar i lila och orange, med stor tid och dagens steg.',c1:'#8f6bff',c2:'#070912',def:{bg:{t:'p2',id:'skyline'},
   els:[tm(120,20,74,'an','#ffffff'),vl('steps',120,112,18,'pb','#cfd3ff','STEG I DAG',{lg:5})]}},
 {key:'f9_kronograf',name:'Kronograf',secs:1,desc:'Analog med grova vita visare, röd sekundvisare, stegen och pulsen.',c1:'#14b88a',c2:'#0d1016',def:{bg:{t:'p2',id:'kronograf'},
   els:[vl('steps',120,70,15,'pb','#e9edf5',''),vl('pulse',120,196,16,'pb','#ff8fb0',''),HN({style:'bar',hs:'bar',ms:'bar',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ff5d3a',ml:82,hk:.64,w:9})]}},
 {key:'f9_vader',name:'Väderfönster',desc:'Övre halvan är himlen med vädret och temperaturen just nu. Stor tid under.',c1:'#4aa3ff',c2:'#0b0f18',def:{bg:{t:'p2',id:'vaderfonster'},
   els:[{k:'weather',x:56,y:58,s:64},vl('temp',160,52,50,'an','#0b2a52',''),tm(120,164,74,'an','#ffffff'),vl('pulse',58,262,13,'pb','#ff8fb0','',{}),vl('steps',178,262,13,'pb','#2ef2c9','')]}},
 {key:'f9_fallblad',name:'Fällblad',desc:'Tiden på fyra fällbara kort, som en gammal flygplatstavla.',c1:'#f3f3ee',c2:'#111214',def:{bg:{t:'p2',id:'fallblad'},
   els:[tm(120,22,92,'pb','#f3f3ee',{lay:'stack',gap:26})]}}
];
// De nya läggs till efter att presets.js gett alla andra id, så de får sina egna id och samma inställningar här.
// (Utan id skickades de som tavla utan nummer, och klockan visade då sin egen standardtavla.)
F9.forEach((d,i)=>{Object.assign(d,{top:1,exp:1,fresh:2,pr:1});d.def.els.forEach(e=>{if(e.k==='hands'&&e.sec!==false)e.sec=1;});
  d.kind='d';d.id=0x86B10300+i;d.tested=false;d.live=d.def.els.some(e=>e.k==='hands'&&e.sec);d.toon=false;d.sport=false;d.ren=false;});
DIGITAL.unshift(...F9);
