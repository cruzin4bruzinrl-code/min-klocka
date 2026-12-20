// ================= 50 urtavlor till (dec 2026): tio uppställningar × fem varianter =================
// Stora former, breda fält och stora siffror. Inget som snurrar. Bakgrunden ritas här, siffror och visare är levande.
(function(){
const rr=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const lab=(c,t,x,y,col,al,s)=>{c.font='700 '+(s||10)+'px PoppinsApp';c.fillStyle=col;c.textAlign=al||'left';c.letterSpacing='2px';c.fillText(t,x,y);c.letterSpacing='0px';};
const lg=(c,x0,y0,x1,y1,stops)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;};
const T=[];   // [namn, beskrivning, painter, element]

// A Diagonal: två färgfält som möts snett, stor tid över skarven
[['Snedsplit','#ff5d3a','#1a1d29','#fff','#ffb199','an',72],['Lime','#c6ff3d','#14161c','#ffffff','#c6ff3d','bn',58],['Havsblå','#2a7fff','#06121f','#fff','#8fc3ff','cb',68],['Rosa kant','#ff4fa3','#200a1a','#fff','#ffb3d6','aw',42],['Sand','#e8c39e','#2b2018','#ffffff','#e8c39e','ri',52]]
.forEach(([n,a,b,ink,sub,f,sz])=>T.push([n,'Två färgfält som möts snett, med stor tid över skarven.',c=>{c.fillStyle=b;c.fillRect(0,0,240,286);c.fillStyle=a;c.beginPath();c.moveTo(0,0);c.lineTo(240,0);c.lineTo(240,96);c.lineTo(0,190);c.fill();lab(c,'STEG',18,236,sub);lab(c,'PULS',222,236,sub,'right');},
  [tm(120,100,sz,f,ink),vl('steps',60,246,18,'pb',sub,''),vl('pulse',182,246,18,'pb',sub,'')],a,b]));

// B Band: tre breda band, tiden i mitten
[['Trikolor','#ffcf3d','#ff5d3a','#2a1a4a','pb'],['Skog','#2f6b4f','#9bd77a','#10261c','cb'],['Hav','#0a5fd1','#2ef2c9','#04121f','an'],['Solnedgång','#ff9a3c','#ff4d6d','#2b0a26','bn'],['Grafit','#3a3d45','#e9edf5','#15171b','te']]
.forEach(([n,a,b,c3,f])=>T.push([n,'Tre breda färgband. Tiden står stort i mittenbandet.',c=>{c.fillStyle=a;c.fillRect(0,0,240,78);c.fillStyle=b;c.fillRect(0,78,240,126);c.fillStyle=c3;c.fillRect(0,204,240,82);lab(c,'STEG',16,28,c3);lab(c,'PULS',16,228,b);},
  [vl('steps',150,22,22,'pb',c3,''),tm(120,92,82,f,c3),vl('pulse',150,236,26,'pb',b,'')],a,c3]));

// C Ring: bred ring runt kanten, tid i mitten
[['Ringen','#1de9b6','#7c4dff','#050814','pb'],['Glödring','#ffb43c','#ff2fd0','#14002c','an'],['Isring','#bfe3ff','#4aa3ff','#06121f','pl'],['Rubin','#ff4d6d','#7a0a2a','#120509','ab'],['Mint','#2ef2a0','#0a7a5a','#04140e','ri']]
.forEach(([n,a,b,bg,f])=>T.push([n,'En bred ring i två färger runt kanten, med tiden mitt i.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);c.lineWidth=20;c.strokeStyle=lg(c,0,0,240,286,[a,b]);c.beginPath();c.ellipse(120,143,104,124,0,0,7);c.stroke();lab(c,'STEG',120,92,a,'center',9);lab(c,'BATTERI',120,206,b,'center',9);},
  [vl('steps',120,64,16,'pb','#ffffff',''),tm(120,104,64,f,'#ffffff'),vl('battv',120,212,16,'pb','#ffffff','',{pct:true})],a,bg]));

// D Halva: övre halvan i färg, timmar uppe och minuter nere
[['Halvdag','#ffe14d','#111111','#111111','#ffe14d','an'],['Korall','#ff6f61','#1b1e26','#1b1e26','#ff6f61','bn'],['Lavendel','#b9a7ff','#14121f','#14121f','#b9a7ff','cb'],['Turkos','#2ef2c9','#04121f','#04121f','#2ef2c9','pb'],['Tegel','#c8553d','#f3efe6','#f3efe6','#c8553d','se']]
.forEach(([n,a,b,ink1,ink2,f])=>T.push([n,'Övre halvan i färg med timmarna, nedre med minuterna.',c=>{c.fillStyle=a;c.fillRect(0,0,240,126);c.fillStyle=b;c.fillRect(0,126,240,160);lab(c,'PULS',196,30,ink1,'center',9);lab(c,'STEG',196,186,ink2,'center',9);},
  [tm(86,16,76,f,ink1,{lay:'stack',gap:66,c2:ink2}),vl('pulse',196,40,22,'pb',ink1,''),vl('steps',196,196,15,'pb',ink2,'')],a,b]));

// E Bauhaus: cirkel, kvadrat och triangel i stora former
[['Konstskola','#e63946','#f1c40f','#1d3557','#f4f1ea','pb'],['Primär','#0057b8','#ffd700','#d62828','#f8f4e3','an'],['Pastell','#ffadad','#caffbf','#9bf6ff','#fffbf2','ri'],['Natt-Bauhaus','#ff5d8f','#2ef2c9','#ffd166','#14161c','cb'],['Jord','#bc6c25','#dda15e','#606c38','#fefae0','se']]
.forEach(([n,a,b,c3,bg,f])=>T.push([n,'Stora geometriska former som i en Bauhaus-affisch.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);c.fillStyle=a;c.beginPath();c.arc(70,70,62,0,7);c.fill();c.fillStyle=b;c.fillRect(132,8,100,100);c.fillStyle=c3;c.beginPath();c.moveTo(0,286);c.lineTo(120,180);c.lineTo(240,286);c.fill();},
  [tm(120,118,66,f,bg==='#14161c'?'#ffffff':'#111111'),vl('steps',120,244,16,'pb',c3==='#9bf6ff'||c3==='#ffd166'?'#111111':'#ffffff','')],a,bg]));

// F Analog fält: grova visare, halvcirkel i färg, stora 12 3 6 9
[['Fältur','#ff8a3c','#14161c','#ffffff'],['Blåfält','#2a7fff','#0b0f18','#ffffff'],['Grönfält','#2ef2a0','#0d1210','#ffffff'],['Ljusfält','#ff4d6d','#f4f1ea','#15161a'],['Guldfält','#e8b84a','#121010','#f4e6c6']]
.forEach(([n,a,bg,ink])=>T.push([n,'Analog med grova visare och sekundvisare, en halvcirkel i färg och stora siffror.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);c.fillStyle=a;c.globalAlpha=.9;c.beginPath();c.moveTo(120,143);c.arc(120,143,118,Math.PI*.5,Math.PI*1.5);c.fill();c.globalAlpha=1;
  c.font='44px AntonApp';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;[['12',120,34],['3',214,143],['6',120,254],['9',28,143]].forEach(([t,x,y])=>c.fillText(t,x,y));c.textBaseline='alphabetic';},
  [HN({style:'bar',hc:ink,mc:ink,sec:1,sc:bg==='#f4f1ea'?'#15161a':a,ml:78,w:10})],a,bg]));

// G Analog ren: tjocka index, röd sekundvisare, pulsen i ett fönster
[['Ren vit','#f4f1ea','#15161a','#e63946'],['Ren svart','#0d0f13','#f2f2f2','#ff8a3c'],['Marin','#0b1f3a','#eaf2ff','#ffd166'],['Salvia','#cfd8c4','#1f2a1c','#c8553d'],['Rosé','#f6d6d6','#3a1520','#3a1520']]
.forEach(([n,bg,ink,acc])=>T.push([n,'Ren analog med tjocka index, sekundvisare och pulsen i ett litet fönster.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);for(let i=0;i<12;i++){const a=i/12*Math.PI*2,r0=i%3?88:80;c.strokeStyle=ink;c.lineWidth=i%3?6:11;c.lineCap='round';c.beginPath();c.moveTo(120+Math.sin(a)*100,143-Math.cos(a)*112);c.lineTo(120+Math.sin(a)*r0,143-Math.cos(a)*r0*1.12);c.stroke();}
  rr(c,94,186,52,32,10,ink);},
  [vl('pulse',120,191,16,'pb',bg,''),HN({style:'bar',hc:ink,mc:ink,sec:1,sc:acc,ml:84,w:9})],ink,bg]));

// H Mjukt: mjuka färgmoln och tunn tid
[['Mjuk morgon','#ffb199','#ffd6a5','#a0c4ff'],['Aurora','#1de9b6','#7c4dff','#050814'],['Persika','#ff9a8b','#ff6a88','#ffdde1'],['Djupblå','#2a7fff','#2ef2ff','#030a1a'],['Druva','#b14aed','#ff4fa3','#12051f']]
.forEach(([n,a,b,bg])=>T.push([n,'Mjuka färgmoln som flyter ihop, med tunn stor tid.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);[[a,50,70,170],[b,200,220,180],[a,210,40,110],[b,30,260,120]].forEach(([col,x,y,r])=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,240,286);});},
  [tm(120,88,72,'pl',bg==='#ffdde1'||bg==='#a0c4ff'?'#2a1a2a':'#ffffff'),vl('day',120,190,16,'pm',bg==='#ffdde1'||bg==='#a0c4ff'?'#2a1a2a':'#ffffff','')],a,bg]));

// I Sport: stora steg överst, bred rand, tid nedanför
[['Löpare','#c6ff3d','#111318','#111318'],['Spurt','#ff3d3d','#0f0f12','#ffffff'],['Ishall','#5ad1ff','#06121f','#06121f'],['Bana','#ff8a3c','#1a1410','#1a1410'],['Mål','#ffffff','#14161c','#14161c']]
.forEach(([n,a,bg,ink])=>T.push([n,'Stegen i stora siffror överst, en bred rand och tiden under.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);c.fillStyle=a;c.beginPath();c.moveTo(0,112);c.lineTo(240,92);c.lineTo(240,150);c.lineTo(0,170);c.fill();lab(c,'STEG I DAG',18,26,a);},
  [vl('steps',120,32,46,'an','#ffffff',''),vl('pulse',200,118,20,'pb',ink,''),tm(120,180,66,'an',a)],a,bg]));

// J Panel: två stora rundade paneler, tid och batteri
[['Paneler','#2a2d36','#ff8a3c','#0f1115'],['Mörk panel','#1b1e26','#2ef2c9','#08090c'],['Ljus panel','#ffffff','#2a7fff','#e9e6df'],['Krämpanel','#f3efe6','#c8553d','#2b2018'],['Plommon','#3a1a3a','#ff8fb0','#160a16']]
.forEach(([n,p,acc,bg])=>T.push([n,'Två stora paneler: tiden i den översta, batteri och puls i den nedre.',c=>{c.fillStyle=bg;c.fillRect(0,0,240,286);rr(c,10,10,220,150,30,p);rr(c,10,168,220,108,30,acc);lab(c,'BATTERI',30,196,'rgba(0,0,0,.6)');lab(c,'PULS',210,196,'rgba(0,0,0,.6)','right');},
  [tm(120,40,78,'cb',p==='#ffffff'||p==='#f3efe6'?'#15161a':'#ffffff'),vl('battv',70,206,30,'an','#15161a','',{pct:true}),vl('pulse',176,206,30,'an','#15161a','')],acc,bg]));

const ID0=0x86B10400;
const F50=T.map(([name,desc,paint,els,c1,c2],i)=>{const id='g50_'+i;P2BG[id]=paint;
  const d={key:'g50_'+i,name,desc,c1,c2,top:1,exp:1,fresh:2,pr:1,def:{bg:{t:'p2',id},els}};
  d.def.els.forEach(e=>{if(e.k==='hands'&&e.sec!==false)e.sec=1;});
  d.kind='d';d.id=ID0+i;d.tested=false;d.live=d.def.els.some(e=>e.k==='hands'&&e.sec);d.toon=false;d.sport=false;d.ren=false;return d;});
// efter de nio från i går, så de hamnar först bland de nya
DIGITAL.splice(F9.length,0,...F50);
window.F50=F50;
})();
