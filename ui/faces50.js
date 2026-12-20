// ================= 50 egna urtavlor (dec 2026): ett motiv och ett typsnitt per tavla =================
// Varje tavla är ett eget motiv med egen uppställning, inte samma mall i nya färger. Typsnitten skiljer sig så mycket som möjligt.
// Bakgrunden ritas här; tid, steg, puls, batteri, kalorier, distans, dag, väder och temperatur är levande fält.
(function(){
const W=240,H=286;
const rr=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const bg=(c,col)=>{c.fillStyle=col;c.fillRect(0,0,W,H);};
const lgr=(c,x0,y0,x1,y1,st)=>{const g=c.createLinearGradient(x0,y0,x1,y1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g;};
const rad=(c,x,y,r0,r1,st)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);st.forEach((s,i)=>g.addColorStop(i/(st.length-1),s));return g;};
const txt=(c,t,x,y,font,col,al,ls)=>{c.font=font;c.fillStyle=col;c.textAlign=al||'left';c.textBaseline='alphabetic';c.letterSpacing=(ls||0)+'px';c.fillText(t,x,y);c.letterSpacing='0px';};
const P='700 10px PoppinsApp';
const ln=(c,x0,y0,x1,y1,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.stroke();};
const ticks=(c,cx,cy,rx,ry,col,big,small,wb,ws)=>{for(let i=0;i<60;i++){const a=i/60*Math.PI*2,b=i%5===0;if(!b&&!small)continue;const L=b?big:small;c.strokeStyle=col;c.lineWidth=b?wb:ws;c.lineCap='butt';
  c.beginPath();c.moveTo(cx+Math.sin(a)*rx,cy-Math.cos(a)*ry);c.lineTo(cx+Math.sin(a)*(rx-L),cy-Math.cos(a)*(ry-L));c.stroke();}};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;   // samma "slump" varje gång, så bakgrunden inte ändras mellan förhandsbild och klocka
const L=[];const add=(name,desc,paint,els)=>L.push({name,desc,paint,els});

// ---------- 1–30: digitala, ett typsnitt var ----------
add('Nixierör','Glödande nixierör i en mörk trälåda.',c=>{bg(c,lgr(c,0,0,0,H,['#3a2414','#1a0f08']));rr(c,14,64,212,150,20,'#0b0603');c.fillStyle=rad(c,120,139,10,130,['rgba(255,120,30,.25)','rgba(255,120,30,0)']);c.fillRect(0,0,W,H);txt(c,'STEG',120,246,P,'#c98a4a','center',3);},
  [tm(120,84,80,'nx','#ff9a3c'),vl('steps',120,252,16,'mo','#ffb46a','')]);
add('Avgångar','Gammal flygplatstavla med fällblad och avgångsrader.',c=>{bg(c,'#0d0e10');txt(c,'AVGÅNG',18,30,'700 13px MonoBold','#ffd23f','left',2);ln(c,14,40,226,40,'#ffd23f',2);for(let i=0;i<3;i++)rr(c,14,198+i*28,212,22,4,'#1c1d21');txt(c,'GATE 12',22,214,'700 12px MonoBold','#e8e8e2');txt(c,'I TID',218,214,'700 12px MonoBold','#7CFC9A','right');txt(c,'STEG',22,242,'700 12px MonoBold','#e8e8e2');txt(c,'PULS',22,270,'700 12px MonoBold','#e8e8e2');},
  [tm(120,60,70,'fl','#f3f3ee'),vl('steps',190,232,12,'mo','#ffd23f',''),vl('pulse',200,260,12,'mo','#ffd23f','')]);
add('Domino','Dominobrickor på grön filt.',c=>{bg(c,rad(c,120,140,20,190,['#16704a','#0a3a24']));rr(c,16,212,208,56,14,'#f4f1ea');ln(c,120,218,120,262,'#15161a',3);txt(c,'STEG',68,236,P,'#15161a','center',2);txt(c,'PULS',172,236,P,'#15161a','center',2);},
  [tm(120,50,64,'do','#f4f1ea'),vl('steps',68,242,15,'pb','#15161a',''),vl('pulse',172,242,15,'pb','#15161a','')]);
add('Svarta tavlan','Krita på en svart skoltavla med träram.',c=>{bg(c,'#6b4a2b');rr(c,10,10,220,266,6,'#24302a');c.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<40;i++)c.fillRect(rnd()*W,rnd()*H,30,2);txt(c,'Idag:',30,214,'400 22px PacificoApp','rgba(255,255,255,.75)');ln(c,24,246,216,246,'rgba(255,255,255,.35)',2);},
  [tm(120,56,74,'ch','#f4f1ea'),vl('steps',150,198,18,'ch','#f4f1ea','')]);
add('Ljustavla','Röda lysdioder på en svart informationstavla.',c=>{bg(c,'#050505');c.fillStyle='#1a0505';for(let y=8;y<H;y+=8)for(let x=8;x<W;x+=8){c.beginPath();c.arc(x,y,2.2,0,7);c.fill();}},
  [tm(120,64,56,'dm','#ff2a2a'),vl('steps',120,204,26,'dm','#ffb020',''),vl('pulse',120,250,18,'dm','#ff2a2a','')]);
add('Miniräknare','En gammal räknare med grönaktig LCD och knappar.',c=>{bg(c,'#2b2d31');rr(c,14,20,212,124,12,'#9aa58a');c.fillStyle='rgba(0,0,0,.06)';for(let x=24;x<220;x+=4)c.fillRect(x,30,1,104);
  for(let r=0;r<3;r++)for(let k=0;k<4;k++)rr(c,18+k*53,160+r*40,44,30,8,r===2&&k===3?'#e86a2a':'#45484f');txt(c,'STEG',30,40,P,'#2c3320');},
  [tm(120,58,54,'sg','#1c2416'),vl('steps',178,34,12,'sg','#1c2416','')]);
add('Åttabitars','Himmel och block som i ett gammalt tv-spel.',c=>{bg(c,'#5c94fc');c.fillStyle='#fff';[[20,40,48,16],[36,28,24,12],[160,60,56,16],[176,48,28,12]].forEach(r=>c.fillRect(...r));c.fillStyle='#c84c0c';for(let x=0;x<W;x+=24){c.fillRect(x,238,22,22);c.fillRect(x+12,262,22,22);}c.fillStyle='#e09c3c';c.fillRect(0,232,W,6);c.fillStyle='#fc9838';c.fillRect(96,168,48,48);c.fillStyle='#7a2c00';c.fillRect(112,184,16,16);},
  [tm(120,84,58,'px','#ffffff'),vl('steps',120,20,18,'px','#ffffff','')]);
add('Neonskylt','En neonskylt på en tegelvägg.',c=>{bg(c,'#2a1414');c.fillStyle='#3a1c1a';for(let y=0;y<H;y+=18)for(let x=(y/18)%2?-20:0;x<W;x+=40)c.fillRect(x+1,y+1,38,16);c.fillStyle=rad(c,120,130,10,150,['rgba(255,47,208,.35)','rgba(255,47,208,0)']);c.fillRect(0,0,W,H);txt(c,'ÖPPET',120,236,'400 28px MonotonApp','#2ef2ff','center');},
  [tm(120,86,54,'mt','#ff6ae6'),vl('pulse',120,250,14,'mt','#2ef2ff','')]);
add('Vykort','Hälsningar från en solnedgång vid havet.',c=>{bg(c,lgr(c,0,0,0,H,['#ff9a8b','#ff6a88','#2b1650']));c.fillStyle='#ffd27f';c.beginPath();c.arc(120,190,46,Math.PI,0);c.fill();c.fillStyle='#2b1650';c.fillRect(0,190,W,96);c.fillStyle='rgba(255,210,127,.5)';for(let i=0;i<5;i++)c.fillRect(70+i*4,200+i*14,100-i*8,3);txt(c,'Hälsningar',120,52,'400 30px PacificoApp','#fff7e8','center');},
  [tm(120,72,62,'pa','#fff7e8'),vl('steps',120,250,14,'pa','#ffd27f','')]);
add('Diner','Rutigt golv och röd skylt som på ett amerikanskt fik.',c=>{bg(c,'#f4efe3');for(let y=0;y<6;y++)for(let x=0;x<10;x++)if((x+y)%2){c.fillStyle='#15161a';c.fillRect(x*24,206+y*14,24,14);}rr(c,16,40,208,130,30,'#d62828');rr(c,24,48,192,114,24,'#f4efe3');rr(c,30,54,180,102,20,'#d62828');txt(c,'öppet dygnet runt',120,190,'400 18px LobsterApp','#d62828','center');},
  [tm(120,70,66,'lo','#fff7e8')]);
add('Marmor','Svart marmor och guld som en lyxklocka.',c=>{bg(c,'#0b0b0c');c.strokeStyle='rgba(255,255,255,.07)';c.lineWidth=1.5;for(let i=0;i<14;i++){c.beginPath();c.moveTo(-20,i*24);c.bezierCurveTo(80,i*24-40,160,i*24+50,260,i*24-10);c.stroke();}ln(c,40,182,200,182,'#c9a24a',1.5);ln(c,40,104,200,104,'#c9a24a',1.5);txt(c,'MMXXVI',120,214,'400 13px PlayfairApp','#c9a24a','center',6);},
  [tm(120,112,62,'pf','#e9cf8a'),vl('steps',120,236,14,'pf','#c9a24a','')]);
add('Rymdpanel','Instrumentpanel i ett rymdskepp.',c=>{bg(c,'#020a12');for(let x=0;x<W;x+=20)ln(c,x,0,x,H,'#082230',1);for(let y=0;y<H;y+=20)ln(c,0,y,W,y,'#082230',1);c.strokeStyle='#2ef2ff';c.lineWidth=2;c.beginPath();c.moveTo(14,30);c.lineTo(40,14);c.lineTo(200,14);c.lineTo(226,30);c.lineTo(226,150);c.lineTo(14,150);c.closePath();c.stroke();
  rr(c,14,166,100,104,6,'#06202c');rr(c,126,166,100,104,6,'#06202c');txt(c,'STEG',24,186,'400 10px OrbitronApp','#2ef2ff');txt(c,'PULS',136,186,'400 10px OrbitronApp','#ff5d8f');},
  [tm(120,52,56,'or','#d8fbff'),vl('steps',64,214,18,'or','#2ef2ff',''),vl('pulse',176,214,22,'or','#ff5d8f','')]);
add('Rutpapper','Rutat papper med geometriska siffror.',c=>{bg(c,'#f7f5ef');for(let x=0;x<=W;x+=12)ln(c,x,0,x,H,'rgba(60,120,200,.18)',1);for(let y=0;y<=H;y+=12)ln(c,0,y,W,y,'rgba(60,120,200,.18)',1);ln(c,36,0,36,H,'rgba(220,60,60,.5)',1.5);},
  [tm(132,90,52,'mj','#1d2a44'),vl('steps',132,190,16,'mj','#c0392b',''),{k:'week',x:132,y:230,c:'#1d2a44'}]);
add('Betong','Grå betongblock i brutalistisk stil.',c=>{bg(c,'#8d8f91');[[0,0,150,120,'#a3a5a7'],[150,0,90,180,'#6f7173'],[0,120,90,166,'#77797b'],[90,180,150,106,'#b5b7b9']].forEach(([x,y,w,h,col])=>{c.fillStyle=col;c.fillRect(x,y,w,h);});c.fillStyle='rgba(0,0,0,.05)';for(let i=0;i<200;i++)c.fillRect(rnd()*W,rnd()*H,2,2);},
  [tm(78,30,40,'rm','#141516'),vl('steps',165,220,16,'rm','#141516',''),vl('pulse',195,70,20,'rm','#e9eaeb','')]);
add('Vägskylt','En grön motorvägsskylt.',c=>{bg(c,'#20242a');rr(c,10,40,220,196,16,'#00704a');c.strokeStyle='#fff';c.lineWidth=4;c.beginPath();c.roundRect(18,48,204,180,10);c.stroke();ln(c,30,150,210,150,'#fff',3);txt(c,'STEG',36,178,'400 15px BungeeApp','#fff');},
  [tm(120,70,52,'bu','#ffffff'),vl('steps',112,182,22,'bu','#ffffff','')]);
add('Låda','Militärgrön trälåda med schablonbokstäver.',c=>{bg(c,'#4b5320');c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<H;y+=48)c.fillRect(0,y,W,3);ln(c,0,0,W,H,'rgba(0,0,0,.18)',14);ln(c,W,0,0,H,'rgba(0,0,0,.18)',14);txt(c,'MIN-KLOCKA',120,40,'400 20px StencilApp','#e6dcb8','center',2);txt(c,'STEG',30,250,'400 14px StencilApp','#e6dcb8');},
  [tm(120,92,70,'st','#e6dcb8'),vl('steps',140,232,24,'st','#e6dcb8','')]);
add('Terminal','Grön text på en gammal bildskärm med linjer.',c=>{bg(c,'#020a03');c.fillStyle=rad(c,120,143,20,180,['rgba(57,255,20,.10)','rgba(57,255,20,0)']);c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.35)';for(let y=0;y<H;y+=3)c.fillRect(0,y,W,1);txt(c,'rob@klocka:~$ tid',14,26,'400 11px SilkApp','#39ff14');txt(c,'> steg',14,190,'400 11px SilkApp','#39ff14');txt(c,'> puls',14,236,'400 11px SilkApp','#39ff14');},
  [tm(120,56,60,'sk','#39ff14'),vl('steps',150,180,16,'sk','#39ff14',''),vl('pulse',150,226,16,'sk','#39ff14','')]);
add('Bilpanel','Mätare och lampor som i en bil.',c=>{bg(c,'#0a0b0d');[[66,150],[174,150]].forEach(([x,y])=>{c.fillStyle='#14161a';c.beginPath();c.arc(x,y,54,0,7);c.fill();c.strokeStyle='#ff6a00';c.lineWidth=5;c.beginPath();c.arc(x,y,46,Math.PI*.75,Math.PI*2.25);c.stroke();});txt(c,'STEG',66,196,P,'#888','center');txt(c,'BPM',174,196,P,'#888','center');rr(c,60,232,120,34,8,'#14161a');},
  [tm(120,236,30,'te','#ff9a3c'),vl('steps',66,128,22,'te','#ffffff',''),vl('pulse',174,128,30,'te','#ffffff',''),vl('km',120,20,22,'te','#ff6a00','')]);
add('Målflagga','Rutig målflagga och racingrand.',c=>{bg(c,'#111216');for(let y=0;y<4;y++)for(let x=0;x<12;x++)if((x+y)%2){c.fillStyle='#f2f2f2';c.fillRect(x*20,y*20,20,20);}c.fillStyle='#e10600';c.beginPath();c.moveTo(0,190);c.lineTo(W,150);c.lineTo(W,176);c.lineTo(0,216);c.fill();},
  [tm(120,96,52,'aw','#ffffff'),vl('steps',120,236,20,'aw','#f2f2f2','')]);
add('Regnbåge','Sjuttiotalets regnbågsbågar.',c=>{bg(c,'#f6ead3');['#d94f30','#ef8a3c','#f2c14e','#7fb069','#3d7ea6'].forEach((col,i)=>{c.strokeStyle=col;c.lineWidth=18;c.beginPath();c.arc(120,286,200-i*20,Math.PI,0);c.stroke();});},
  [tm(120,40,62,'ri','#3a2416'),vl('steps',120,236,18,'ri','#3a2416','')]);
add('Godispåse','Pastellfärgade stora bubblor som godis.',c=>{bg(c,'#ffe5f1');[['#ffb3d1',40,60,70],['#b3e5ff',200,90,80],['#ffe08a',70,230,90],['#c8f7c5',210,250,60]].forEach(([col,x,y,r])=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();});},
  [tm(120,96,66,'fr','#6a2c70'),vl('steps',120,186,20,'fr','#6a2c70','')]);
add('Omslag','Ett modemagasins omslag med stor rubrik.',c=>{bg(c,lgr(c,0,0,0,H,['#e8d5c4','#c9a991']));txt(c,'TID',120,70,'400 74px AbrilApp','#7a1f2b','center',4);txt(c,'DECEMBERNUMRET',120,90,'700 9px PoppinsApp','#7a1f2b','center',3);txt(c,'Dagens steg:',20,252,'400 13px AbrilApp','#2a1a14');},
  [tm(120,118,56,'ab','#2a1a14'),vl('steps',178,240,16,'ab','#7a1f2b','')]);
add('Löpsedel','Framsidan på en morgontidning.',c=>{bg(c,'#f3efe6');txt(c,'Morgonbladet',120,34,'700 24px LoraBold','#1b1a17','center');ln(c,14,44,226,44,'#1b1a17',3);ln(c,14,48,226,48,'#1b1a17',1);txt(c,'KLOCKAN ÄR',120,70,'700 10px PoppinsApp','#8a1c1c','center',3);for(let i=0;i<4;i++)ln(c,14,212+i*14,110,212+i*14,'#bdb6a6',4);txt(c,'Steg i dag',130,218,'700 12px LoraBold','#1b1a17');},
  [tm(120,78,64,'se','#1b1a17'),vl('steps',178,232,16,'se','#8a1c1c','')]);
add('Kodfönster','En kodredigerare med radnummer.',c=>{bg(c,'#1e1e2e');rr(c,0,0,W,24,0,'#181825');[['#f38ba8',14],['#f9e2af',30],['#a6e3a1',46]].forEach(([col,x])=>{c.fillStyle=col;c.beginPath();c.arc(x,12,5,0,7);c.fill();});for(let i=0;i<14;i++)txt(c,String(i+1),8,48+i*17,'700 10px MonoBold','#45475a');
  txt(c,'const tid =',26,64,'700 12px MonoBold','#cba6f7');txt(c,'let steg =',26,200,'700 12px MonoBold','#89b4fa');txt(c,'let puls =',26,234,'700 12px MonoBold','#89b4fa');},
  [tm(126,76,58,'mo','#a6e3a1'),vl('steps',170,190,14,'mo','#fab387',''),vl('pulse',160,224,14,'mo','#fab387','')]);
add('Schweizisk','En schweizisk affisch med stor röd yta och rutnät.',c=>{bg(c,'#f4f1ea');c.fillStyle='#e30613';c.fillRect(0,0,W,166);ln(c,0,166,W,166,'#15161a',4);txt(c,'NR 20',224,190,'700 12px PoppinsApp','#15161a','right',2);txt(c,'STEG',16,264,'700 12px PoppinsApp','#15161a');},
  [tm(120,22,92,'bn','#f4f1ea'),vl('steps',190,248,18,'bn','#e30613','')]);
add('Arenatavla','Resultattavlan på en arena.',c=>{bg(c,'#0b0d10');rr(c,10,10,220,110,10,'#141820');rr(c,10,130,105,146,10,'#141820');rr(c,125,130,105,146,10,'#141820');txt(c,'HEMMA',62,152,'700 11px CondBold','#ffd23f','center',3);txt(c,'BORTA',178,152,'700 11px CondBold','#ffd23f','center',3);txt(c,'STEG',62,262,P,'#8a8f99','center',2);txt(c,'PULS',178,262,P,'#8a8f99','center',2);},
  [tm(120,26,72,'cb','#ff4a2a'),vl('steps',62,186,22,'cb','#ffffff',''),vl('pulse',178,176,46,'cb','#ffffff','')]);
add('Boxning','En affisch för en boxningsmatch.',c=>{bg(c,'#e9dcc3');c.fillStyle='#b3001b';c.fillRect(0,0,W,58);c.fillRect(0,228,W,58);txt(c,'MATCHEN',120,42,'400 34px AntonApp','#e9dcc3','center',4);txt(c,'RUNDA',120,80,'700 11px PoppinsApp','#b3001b','center',4);},
  [tm(120,92,86,'an','#15161a'),vl('steps',120,242,22,'an','#e9dcc3','')]);
add('Zen','Nästan tom ljus yta med tunn tid och en enda linje.',c=>{bg(c,'#f3f1ec');ln(c,30,170,210,170,'#c9c4b8',1);c.fillStyle='#d94f30';c.beginPath();c.arc(120,226,8,0,7);c.fill();},
  [tm(120,86,70,'pl','#3a3832'),{k:'week',x:120,y:186,c:'#8a857a'}]);
add('Material You','Mjuka pillerformer i Material 3-färger.',c=>{bg(c,'#fdf7ff');rr(c,14,14,212,132,66,'#e8def8');rr(c,14,156,102,116,40,'#ffd8e4');rr(c,124,156,102,116,40,'#c4eed0');txt(c,'Steg',30,182,'500 12px PoppinsApp','#31111d');txt(c,'Puls',140,182,'500 12px PoppinsApp','#072711');},
  [tm(120,44,68,'pm','#21005d'),vl('steps',64,214,18,'pm','#31111d',''),vl('pulse',176,206,30,'pm','#072711','')]);
add('Memphis','Stora former och sicksack i åttiotalsstil.',c=>{bg(c,'#fff4e0');c.fillStyle='#ff5d8f';c.beginPath();c.arc(30,40,60,0,7);c.fill();c.fillStyle='#2ec4b6';c.fillRect(170,190,90,110);c.strokeStyle='#15161a';c.lineWidth=7;c.lineJoin='miter';c.beginPath();for(let i=0;i<7;i++)c.lineTo(20+i*32,250+(i%2?-22:0));c.stroke();c.fillStyle='#ffbf00';c.beginPath();c.moveTo(190,20);c.lineTo(236,90);c.lineTo(150,80);c.fill();},
  [tm(120,96,64,'pb','#15161a'),vl('steps',120,176,18,'pb','#15161a','')]);

// ---------- 31–40: analoga ----------
add('Stationsur','Som klockan på en tågstation: vit, svarta streck och röd sekundvisare.',c=>{bg(c,'#f2f2f0');ticks(c,120,143,108,124,'#111',22,9,7,2.5);},
  [HN({style:'bar',hc:'#111111',mc:'#111111',sec:1,sc:'#d40000',ml:96,w:9})]);
add('Dykare','Dykarklocka med svart ring, orange markering och stora självlysande index.',c=>{bg(c,'#0b0d10');c.lineWidth=26;c.strokeStyle='#15181d';c.beginPath();c.ellipse(120,143,104,122,0,0,7);c.stroke();c.strokeStyle='#ff6a00';c.beginPath();c.ellipse(120,143,104,122,0,-Math.PI/2,-Math.PI/2+Math.PI/6);c.stroke();
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.fillStyle='#e8f5d8';c.beginPath();c.arc(120+Math.sin(a)*72,143-Math.cos(a)*86,i%3?8:12,0,7);c.fill();}},
  [HN({style:'bar',hc:'#e8f5d8',mc:'#e8f5d8',sec:1,sc:'#ff6a00',ml:80,w:10})]);
add('Pilot','Flygarklocka med stor triangel vid tolv och stora siffror.',c=>{bg(c,'#111315');ticks(c,120,143,110,126,'#e9e6dc',14,6,4,1.5);c.fillStyle='#e9e6dc';c.beginPath();c.moveTo(120,40);c.lineTo(108,18);c.lineTo(132,18);c.fill();c.font='30px AntonApp';c.textAlign='center';c.textBaseline='middle';[['3',196,143],['6',120,240],['9',44,143]].forEach(([t,x,y])=>c.fillText(t,x,y));c.textBaseline='alphabetic';},
  [HN({style:'bar',hc:'#e9e6dc',mc:'#e9e6dc',sec:1,sc:'#e9e6dc',ml:88,w:8})]);
add('Vintage','Krämfärgad urtavla med romerska siffror.',c=>{bg(c,'#efe4cc');c.strokeStyle='#8a6d3b';c.lineWidth=2;c.beginPath();c.ellipse(120,143,110,128,0,0,7);c.stroke();c.font='700 20px LoraBold';c.fillStyle='#3a2a14';c.textAlign='center';c.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i/12*Math.PI*2;c.fillText(t,120+Math.sin(a)*88,143-Math.cos(a)*104);});c.textBaseline='alphabetic';},
  [HN({style:'bar',hc:'#2a1d0c',mc:'#2a1d0c',sec:1,sc:'#8a1c1c',ml:80,w:6})]);
add('Fyrfärg','Fyra färgfält möts i mitten, med grova visare över.',c=>{const col=['#ffbe0b','#fb5607','#3a86ff','#8338ec'];[[0,0],[120,0],[120,143],[0,143]].forEach(([x,y],i)=>{c.fillStyle=col[i];c.fillRect(x,y,120,143);});},
  [HN({style:'bar',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#15161a',ml:90,w:11})]);
add('Toning','Bara en mjuk färgtoning och tre visare, inga streck.',c=>{bg(c,lgr(c,0,0,W,H,['#ff6a88','#ff99ac','#fcb69f']));},
  [HN({style:'bar',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#5a1030',ml:96,w:8})]);
add('Datumfönster','Analog med ett stort datum i ett fönster till höger.',c=>{bg(c,'#14232f');ticks(c,120,143,108,124,'#cfe3f0',16,0,5,0);rr(c,160,126,52,36,8,'#f4f1ea');},
  [vl('day',186,128,26,'an','#14232f',''),HN({style:'bar',hc:'#cfe3f0',mc:'#cfe3f0',sec:1,sc:'#ffb020',ml:88,w:8})]);
add('Sportur','Analog sportur med stegen och pulsen i två fält.',c=>{bg(c,'#101214');rr(c,26,58,82,46,12,'#1d2126');rr(c,132,58,82,46,12,'#1d2126');ticks(c,120,143,110,126,'#5d646e',12,6,4,1.5);txt(c,'STEG',67,74,'700 8px PoppinsApp','#c6ff3d','center',2);txt(c,'PULS',173,74,'700 8px PoppinsApp','#ff5d8f','center',2);},
  [vl('steps',67,80,14,'bn','#ffffff',''),vl('pulse',173,80,16,'bn','#ffffff',''),HN({style:'bar',hc:'#ffffff',mc:'#c6ff3d',sec:1,sc:'#ff5d8f',ml:88,w:9})]);
add('Solur','Ljust solur med långa skuggstreck och ett sigill i mitten.',c=>{bg(c,'#e9dfc9');for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ln(c,120,143,120+Math.sin(a)*130,143-Math.cos(a)*150,i%3?'rgba(90,70,40,.18)':'rgba(90,70,40,.4)',i%3?2:4);}c.fillStyle='#b5651d';c.beginPath();c.arc(120,143,24,0,7);c.fill();},
  [HN({style:'bar',hc:'#3a2a14',mc:'#3a2a14',sec:1,sc:'#b5651d',ml:96,w:7})]);
add('Nattpilot','Mörk analog med bara fyra grova streck och en lysande sekundvisare.',c=>{bg(c,'#05070c');[[115,14,10,40],[115,232,10,40],[14,138,40,10],[186,138,40,10]].forEach(([x,y,w,h])=>rr(c,x,y,w,h,4,'#7CFC9A'));},
  [HN({style:'bar',hc:'#9fb7c8',mc:'#9fb7c8',sec:1,sc:'#7CFC9A',ml:92,w:8})]);

// ---------- 41–50: motiv ----------
add('Natthimmel','Väder och temperatur över en mörkblå natthimmel med måne.',c=>{bg(c,lgr(c,0,0,0,H,['#0a1030','#1c2a5a','#3a3a6a']));c.fillStyle='#f4f1d0';c.beginPath();c.arc(200,200,22,0,7);c.fill();c.fillStyle='#232f5c';c.beginPath();c.arc(210,193,20,0,7);c.fill();c.fillStyle='#0a0f20';c.beginPath();c.moveTo(0,286);c.lineTo(0,230);c.lineTo(60,200);c.lineTo(120,236);c.lineTo(190,196);c.lineTo(240,226);c.lineTo(240,286);c.fill();},
  [{k:'weather',x:50,y:40,s:52},vl('temp',150,40,40,'or','#ffffff',''),tm(120,108,60,'or','#ffffff')]);
add('Låsskärm','Som en låsskärm: tunn tid högst upp över ett berg.',c=>{bg(c,lgr(c,0,0,0,H,['#ffb88c','#de6262']));c.fillStyle='#7a2e4a';c.beginPath();c.moveTo(0,286);c.lineTo(0,200);c.lineTo(80,150);c.lineTo(130,190);c.lineTo(180,140);c.lineTo(240,190);c.lineTo(240,286);c.fill();c.fillStyle='#4a1a34';c.beginPath();c.moveTo(0,286);c.lineTo(0,240);c.lineTo(100,210);c.lineTo(240,250);c.lineTo(240,286);c.fill();},
  [{k:'week',x:120,y:24,c:'#fff7f0'},tm(120,44,72,'pl','#fff7f0')]);
add('Höjdkurvor','Höjdkurvor som på en karta, med tiden på toppen.',c=>{bg(c,'#e7ecdf');for(let i=1;i<12;i++){c.strokeStyle=i%4?'rgba(94,120,70,.35)':'rgba(94,120,70,.7)';c.lineWidth=i%4?1.2:2;c.beginPath();for(let a=0;a<=Math.PI*2+.1;a+=.15){const r=i*14+Math.sin(a*3+i)*6;const x=130+Math.cos(a)*r*1.1,y=150+Math.sin(a)*r;a===0?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();}},
  [tm(120,110,54,'te','#2e3d22'),vl('km',120,180,18,'te','#5e7846','')]);
add('Origami','Stora vikta pappersytor i olika vinklar.',c=>{bg(c,'#f1ede6');[['#e4572e',[[0,0],[140,0],[0,150]]],['#f3a712',[[140,0],[240,0],[240,120]]],['#29335c',[[0,150],[120,286],[0,286]]],['#669bbc',[[240,120],[240,286],[120,286]]]].forEach(([col,p])=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.fill();});},
  [tm(120,104,64,'ri','#15161a')]);
add('Vinyl','En stor vinylskiva med etikett. Den står still.',c=>{bg(c,'#e8e1d5');c.fillStyle='#111';c.beginPath();c.arc(120,143,118,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.06)';for(let r=50;r<116;r+=5){c.lineWidth=1;c.beginPath();c.arc(120,143,r,0,7);c.stroke();}c.fillStyle='#e63946';c.beginPath();c.arc(120,143,48,0,7);c.fill();},
  [tm(120,128,26,'fr','#ffffff'),vl('steps',120,262,14,'fr','#111111','')]);
add('Kassett','En kassett med etikett och två stora hjul.',c=>{bg(c,'#2b2d42');rr(c,14,40,212,206,14,'#e9e5dc');rr(c,28,54,184,52,6,'#ff8a3c');rr(c,40,124,160,70,30,'#2b2d42');c.fillStyle='#e9e5dc';c.beginPath();c.arc(80,159,22,0,7);c.arc(160,159,22,0,7);c.fill();txt(c,'SIDA A',34,228,'700 11px MonoBold','#2b2d42');},
  [tm(120,60,30,'rm','#2b2d42'),vl('steps',170,216,12,'rm','#2b2d42','')]);
add('Polaroid','Ett polaroidfoto av en solnedgång, tiden skriven under.',c=>{bg(c,'#3a3a3a');rr(c,22,14,196,258,4,'#f7f5f0');c.fillStyle=lgr(c,0,28,0,196,['#1a2a6c','#b21f1f','#fdbb2d']);c.fillRect(34,28,172,168);c.fillStyle='#1a1a2a';c.fillRect(34,170,172,26);},
  [tm(120,208,40,'pa','#2a2a3a'),vl('steps',120,120,22,'aw','#ffffff','')]);
add('Biljett','En biljett med avriven kant.',c=>{bg(c,'#1d3557');rr(c,12,30,216,226,10,'#f1faee');c.fillStyle='#1d3557';for(let x=24;x<224;x+=16){c.beginPath();c.arc(x,186,4,0,7);c.fill();}txt(c,'ENKEL RESA',24,54,'400 14px StencilApp','#e63946');txt(c,'STEG',24,214,'400 13px StencilApp','#1d3557');},
  [tm(120,72,64,'st','#1d3557'),vl('steps',150,200,20,'st','#e63946','')]);
add('Kalenderblad','Ett rivkalenderblad med dagens datum i jättestora siffror.',c=>{bg(c,'#d8d2c4');rr(c,24,24,192,240,10,'#ffffff');rr(c,24,24,192,58,10,'#c1121f');c.fillStyle='#c1121f';c.fillRect(24,60,192,22);for(let x=48;x<210;x+=24){c.fillStyle='#d8d2c4';c.beginPath();c.arc(x,18,5,0,7);c.fill();}},
  [{k:'week',x:120,y:40,c:'#ffffff'},vl('day',120,96,96,'ab','#1b1a17',''),tm(120,222,26,'pm','#c1121f')]);
add('Stort batteri','Hela skärmen är ett batteri som töms när det laddas ur.',c=>{bg(c,'#0d0f12');rr(c,92,14,56,20,6,'#2a2e35');rr(c,30,30,180,240,26,'#2a2e35');c.fillStyle=lgr(c,0,40,0,260,['#7CFC9A','#2ec46b']);c.beginPath();c.roundRect(40,40,160,220,18);c.fill();},
  [{k:'batt',style:'drain',a8:1,c:'#2a2e35',x:120,y:40,w:160,h:220},vl('battv',120,120,40,'te','#0d0f12','',{pct:true}),tm(120,214,26,'te','#ffffff')]);

const ID0=0x86B10400;
const F50=L.map((t,i)=>{const id='u50_'+i;P2BG[id]=c=>{seed=7+i;t.paint(c);};
  const d={key:'u50_'+i,name:t.name,desc:t.desc,c1:'#888888',c2:'#222222',top:1,exp:1,fresh:2,pr:1,def:{bg:{t:'p2',id},els:t.els}};
  d.def.els.forEach(e=>{if(e.k==='hands'&&e.sec!==false)e.sec=1;});
  d.kind='d';d.id=ID0+i;d.tested=false;d.live=d.def.els.some(e=>e.k==='hands'&&e.sec);d.toon=false;d.sport=false;d.ren=false;return d;});
DIGITAL.splice(F9.length,0,...F50);
window.F50=F50;
})();
