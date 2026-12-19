// ================= Färdiga digitala urtavlor (ritas av motorn i telefonen) =================
const tm=(x,y,s,f,c,o)=>Object.assign({k:'time',x:x,y:y,s:s,f:f,c:c},o||{});
const vl=(k,x,y,s,f,c,lab,o)=>Object.assign({k:k,x:x,y:y,s:s,f:f,c:c,lab:lab===undefined?VALS[k].lab:lab},o||{});
const R=(x,y,w,h,r,c,a)=>({k:'rect',x:x,y:y,w:w,h:h,r:r,c:c,a:a});
const L=(x,y,x2,y2,c,w,a)=>({k:'line',x:x,y:y,x2:x2,y2:y2,c:c,w:w,a:a});
const TX=(txt,x,y,s,f,c,al,tr)=>({k:'text',txt:txt,x:x,y:y,s:s,f:f,c:c,al:al,tr:tr});
const IC=(n,x,y,s,c)=>({k:'icon',n:n,x:x,y:y,s:s,c:c});
const HN=o=>Object.assign({k:'hands',style:'bar',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ff8a3c',ml:92},o||{});
const OB=(style,c,r,s,o)=>Object.assign({k:'orbit',style:style,c:c,r:r,s:s},o||{});
const TK=(n,r,len,c,o)=>Object.assign({k:'ticks',n:n,r:r,len:len,c:c},o||{});
const RG=(r,c,w,a,x,y)=>({k:'ring',x:x===undefined?120:x,y:y===undefined?143:y,r:r,c:c,w:w,a:a});
const DT=(x,y,r,c,a)=>({k:'dot',x:x,y:y,r:r,c:c,a:a});
// n lika stora bitar av en ring, med färgerna i tur och ordning
const RSEG=(r,w,n,cols,gap)=>Array.from({length:n},(_,k)=>({k:'ring',x:120,y:143,r:r,c:cols[k%cols.length],w:w,a0:-90+k*360/n-180/n+(gap||0),a1:-90+k*360/n+180/n-(gap||0),cap:'butt'}));
// Bitar som återkommer i scenerna: en ruta med puls, steg och batteri, runda brickor, en list och datum
const STATS=(x,y,o)=>{o=o||{};const c=o.c||'#ffffff',dy=o.dy||32;x-=6;return {deco:[R(x,y,98,dy*3+8,18,o.bg||'#0b1020',o.a===undefined?.55:o.a),IC('heart',x+17,y+12,17,o.hc||'#ff5a6a'),IC('feet',x+17,y+12+dy,17,o.sc||'#5cf0ff'),IC('batt',x+17,y+12+dy*2,17,o.bc||'#5fe39a')],
  els:[vl('pulse',x+62,y+10,18,'pb',c,''),vl('steps',x+63,y+12+dy,15,'pb',c,''),vl('battv',x+62,y+10+dy*2,18,'pb',c,'',{pct:false})]};};
const BADGES=(y,o)=>{o=o||{};const c=o.c||'#ffffff',X=[44,120,196],cols=[o.hc||'#ff5a6a',o.sc||'#5cf0ff',o.bc||'#5fe39a'];return {deco:[...X.map(x=>DT(x,y+22,31,o.bg||'#0b1020',o.a===undefined?.7:o.a)),...X.map((x,i)=>RG(31,cols[i],2.6,.95,x,y+22)),IC('heart',44,y+2,16,cols[0]),IC('feet',120,y+2,16,cols[1]),IC('batt',196,y+2,16,cols[2])],
  els:[vl('pulse',44,y+20,18,'pb',c,''),vl('steps',120,y+21,15,'pb',c,''),vl('battv',196,y+20,18,'pb',c,'',{pct:false})]};};
const BAR=(y,o)=>{o=o||{};const c=o.c||'#ffffff';return {deco:[R(8,y,224,36,18,o.bg||'#0b1020',o.a===undefined?.65:o.a),IC('heart',26,y+10,17,o.hc||'#ff5a6a'),IC('feet',94,y+10,17,o.sc||'#5cf0ff'),IC('batt',176,y+10,17,o.bc||'#5fe39a')],
  els:[vl('pulse',54,y+8,18,'pb',c,''),vl('steps',134,y+9,16,'pb',c,''),vl('battv',206,y+8,18,'pb',c,'',{pct:false})]};};
const DATE=(x,y,c)=>({deco:[IC('cal',x,y,17,c||'#ffffff')],els:[vl('day',x+25,y-1,18,'pb',c||'#ffffff','')]});
const SC=(bg,scene,els,parts,more)=>({bg:bg,deco:[{k:'toon',n:scene},...(more||[]),...parts.flatMap(p=>p.deco)],els:[...els,...parts.flatMap(p=>p.els)]});
const DIGITAL=[
// ---- Premium: sex urtavlor med material, djup och data som grafik. Inga sekundvisare, inget som snurrar. ----
{key:'atelier_noir',name:'Atelier Noir',desc:'Svart solstråle, pålagda guldindex, fasetterade guldvisare och datumfönster.',c1:'#d9b870',c2:'#020203',fresh:2,pr:1,def:{bg:{t:'p2',id:'noir'},
  els:[vl('day',201,134,13,'pb','#1a1a1a',''),HN({style:'facet',hs:'facet',ms:'facet',hc:'#d9b870',mc:'#d9b870',sec:0,ml:94,hk:.66,w:7})]}}
,{key:'chrono_bla',exp:1,name:'Chronometer Blå',desc:'Blå gravyr. Batteriet som nål i övre urtavlan och pulsen i den nedre.',c1:'#dfe8f6',c2:'#061430',fresh:2,pr:1,def:{bg:{t:'p2',id:'bla'},
  els:[{k:'batt',style:'needle',x:120,y:62,r:30,c:'#ff6a3c'},vl('pulse',120,188,15,'pm','#ffffff',''),HN({style:'sword2',hs:'sword2',ms:'sword2',hc:'#e6ecf6',mc:'#e6ecf6',sec:0,ml:92,hk:.65,w:7})]}}
,{key:'pilot',exp:1,name:'Pilot',desc:'Matt svart som ett flyginstrument. Stora självlysande siffror och batteriet som bränslemätare.',c1:'#e8f4e6',c2:'#0e0f10',fresh:2,pr:1,def:{bg:{t:'p2',id:'pilot'},
  els:[{k:'batt',style:'fuel',x:84,y:140},HN({style:'sword2',hs:'sword2',ms:'sword2',hc:'#c8ccc8',mc:'#c8ccc8',sec:0,ml:90,hk:.64,w:8})]}}
,{key:'kalibr',exp:1,name:'Kalibr',desc:'Tunn stor tid på glaspanel. Batteriet som segmentbåge, steg och puls i fin typografi.',c1:'#c9b8ff',c2:'#050608',fresh:2,pr:1,def:{bg:{t:'p2',id:'kalibr'},
  els:[vl('day',72,38,15,'pm','#ffffff',''),tm(120,76,72,'pl','#ffffff'),{k:'batt',style:'segarc',x:56,y:202},vl('pulse',160,256,16,'pm','#ff8aa8',''),vl('steps',182,214,20,'pm','#ffffff','')]}}
,{key:'keramik_vit',exp:1,name:'Keramik Vit',desc:'Glansig vit keramik, blå siffror, röd minutvisare och batteriet i en liten urtavla.',c1:'#1f3f88',c2:'#e8eaee',fresh:2,pr:1,def:{bg:{t:'p2',id:'keramik'},
  els:[{k:'batt',style:'needle',x:120,y:180,r:26,c:'#1f3f88',a0:-Math.PI*.7,span:Math.PI*1.4},HN({style:'pill',hs:'pill',ms:'pill',hc:'#1a2a4a',mc:'#d8382c',sec:0,ml:96,hk:.62,w:6})]}}
,{key:'titan_sport',name:'Titan Sport',desc:'Borstat titan, graverad minutring och datum i fönster. Orange detaljer.',c1:'#ff7a2e',c2:'#4a4f56',fresh:2,pr:1,def:{bg:{t:'p2',id:'titan'},
  els:[vl('day',187,134,15,'cb','#ffffff',''),HN({style:'sword2',hs:'sword2',ms:'sword2',hc:'#d8dce2',mc:'#d8dce2',sec:0,ml:86,hk:.65,w:8})]}}

// ---- Egna tolkningar av genrerna i din bild ----
,{key:'lekfull',name:'Vit och röd',desc:'Stora siffror och prickar som går från vitt till rött, visare med samma övergång, och puls, steg, batteri och datum i hörnen.',c1:'#e8202a',c2:'#050507',fresh:2,pr:1,def:{bg:{t:'p2',id:'lekfull'},
  els:[vl('pulse',34,26,14,'pb','#ffffff',''),vl('steps',206,27,14,'pb','#ffffff',''),vl('battv',34,256,14,'pb','#ffffff','',{pct:false}),vl('day',206,256,14,'pb','#ffffff',''),HN({style:'gradpill',hs:'gradpill',ms:'gradpill',hc:'#ff8a8f',mc:'#e8202a',sec:0,ml:78,hk:.62,w:9})]}}
,{key:'lcd_vit',name:'Ljus LCD',desc:'Grå LCD med rutor för dag, steg, kalorier och puls, och en liten raket.',c1:'#1c1f1a',c2:'#d9ddd6',fresh:2,pr:1,def:{bg:{t:'p2',id:'lcdvit'},
  els:[vl('day',72,36,22,'sg','#1c1f1a',''),vl('steps',176,40,20,'sg','#1c1f1a',''),tm(120,86,64,'sg','#1c1f1a'),vl('kcal',70,258,20,'sg','#1c1f1a',''),vl('pulse',176,258,20,'sg','#1c1f1a','')]}}
,{key:'panel2',exp:1,name:'Instrumentpanel',desc:'Stor tid, steg och puls, batteriet som tio staplar och dag och temperatur i brickor.',c1:'#4cc9f0',c2:'#0c0d10',fresh:2,pr:1,def:{bg:{t:'p2',id:'panel'},
  els:[vl('steps',58,86,18,'pm','#ffffff',''),vl('pulse',182,86,18,'pm','#ff4d6d',''),tm(120,112,58,'pb','#ffffff'),{k:'batt',style:'bars',x:120,y:198,w:170,h:14},vl('day',76,248,16,'pb','#ffffff',''),vl('temp',172,248,16,'pb','#ffffff','')]}}
,{key:'pastell',name:'Pastell',desc:'Mjuka vågor i rosa, lila och blått med tunna vita visare.',c1:'#c9a7ff',c2:'#ffd1dc',fresh:2,pr:1,def:{bg:{t:'p2',id:'pastell'},
  els:[HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:0,ml:96,hk:.62,w:5})]}}
,{key:'kakel',name:'Kakel',desc:'Ljusgröna upphöjda brickor: stor tid, dag, puls och steg.',c1:'#3a4236',c2:'#c9cfc4',fresh:2,pr:1,def:{bg:{t:'p2',id:'kakel'},
  els:[tm(120,30,72,'mo','#2a3026'),vl('day',64,166,22,'mo','#2a3026',''),vl('pulse',176,166,22,'mo','#2a3026',''),vl('steps',120,240,26,'mo','#2a3026','')]}}

// ---- Från din bild: urtavlorna ChatGPT skapade åt dig, så nära upplägget det går ----
,{key:'tre_cirklar',name:'Tre cirklar',secs:1,desc:'Vit minutskala, tre färgade cirklar med puls, sträcka och kalorier, veckodag och röd sekundvisare.',c1:'#ff3b5c',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'p2',id:'trecirklar'},
  els:[{k:'week',x:110,y:84,c:'#ffffff'},vl('day',150,84,14,'pb','#ffffff',''),vl('pulse',66,122,15,'pb','#ffffff',''),vl('km',160,178,14,'pb','#ffffff',''),vl('kcal',86,198,14,'pb','#ffffff',''),
    HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ff3b30',ml:96,hk:.62,w:6})]}}
,{key:'vagor_rosa',name:'Rosa vågor',secs:1,desc:'Vågor i persika, rosa och lila med vita visare och tunn sekundvisare.',c1:'#ff7eb3',c2:'#7a5cff',fresh:2,pr:1,def:{bg:{t:'p2',id:'vagor2'},
  els:[HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ffffff',ml:96,hk:.62,w:6})]}}
,{key:'bla_bagar',name:'Blå bågar',desc:'Svart med tunna blå bågar och stor tid staplad, med datum.',c1:'#3c6eff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'p2',id:'blabagar'},
  els:[tm(110,40,92,'pl','#ffffff',{lay:'stack',gap:0}),vl('day',196,64,16,'pm','#8fb0ff','')]}}
,{key:'neon_cyan',name:'Neon cyan',secs:1,desc:'Lysande cyan ram och index, ihåliga cyan visare och veckodag.',c1:'#2ef2ff',c2:'#020608',fresh:2,pr:1,def:{bg:{t:'p2',id:'neoncyan'},
  els:[{k:'week',x:72,y:176,c:'#2ef2ff'},HN({style:'hollow',hs:'hollow',ms:'hollow',hc:'#2ef2ff',mc:'#2ef2ff',sec:1,sc:'#2ef2ff',ml:92,hk:.62,w:9})]}}
,{key:'fargsiffror',name:'Färgsiffror',desc:'Stora siffror och prickar i många färger, gul och orange visare och data i hörnen.',c1:'#ffd23f',c2:'#050507',fresh:2,pr:1,def:{bg:{t:'p2',id:'fargsiffror'},
  els:[vl('pulse',46,22,15,'pb','#ffffff',''),vl('kcal',190,22,15,'pb','#ffffff',''),vl('km',48,262,14,'pb','#ffffff',''),vl('steps',182,262,14,'pb','#ffffff',''),HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffd23f',mc:'#ff9f1c',sec:0,ml:84,hk:.62,w:10})]}}
,{key:'lcd_astro',name:'LCD med rymdfarare',desc:'Ljus LCD: datum, steg, stor tid, veckodag, puls, kalorier och sträcka, och en egen liten rymdfarare.',c1:'#15170f',c2:'#eceee6',fresh:2,pr:1,def:{bg:{t:'p2',id:'lcdastro'},
  els:[vl('day',54,28,22,'sg','#15170f',''),vl('steps',166,28,20,'sg','#15170f',''),tm(120,62,58,'sg','#15170f'),{k:'week',x:42,y:132,c:'#15170f'},vl('pulse',80,172,34,'sg','#15170f',''),vl('kcal',70,262,18,'sg','#15170f',''),vl('km',180,262,18,'sg','#15170f','')]}}
,{key:'minimal_tal',name:'Fin skala',secs:1,desc:'Svart med fin minutskala, små siffror, röd sekundvisare, kalorier och puls.',c1:'#ff3b30',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'p2',id:'minimaltal'},
  els:[vl('day',176,136,15,'pb','#ff6a5a',''),vl('kcal',46,244,15,'pb','#ff6a5a',''),vl('pulse',218,244,15,'pb','#ff6a5a',''),HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ff3b30',ml:96,hk:.62,w:5})]}}
,{key:'korsbar2',name:'Körsbär',desc:'Blommande körsbärsgren och vita fåglar. Puls, datum och veckodag, stor rosa tid.',c1:'#ff8fab',c2:'#050405',fresh:2,pr:1,def:{bg:{t:'p2',id:'korsbar2'},
  els:[vl('pulse',46,186,15,'pm','#ffffff',''),vl('day',28,208,15,'pm','#ffffff',''),{k:'week',x:30,y:230,c:'#ffffff'},tm(176,150,56,'pm','#ff8fab',{lay:'stack',gap:0})]}}
,{key:'dashboard',name:'Instrument',desc:'Steg i en ring, puls, stor tid, batteriet som staplar, sträcka och kalorier.',c1:'#ff4d6d',c2:'#0b0c0f',fresh:2,pr:1,def:{bg:{t:'p2',id:'dashboard'},
  els:[vl('steps',40,54,12,'pb','#ffffff',''),vl('pulse',166,62,22,'pb','#ffffff',''),tm(120,116,60,'pb','#ffffff'),vl('day',202,170,14,'pb','#8a90a4',''),{k:'batt',style:'bars',x:120,y:214,w:190,h:12},vl('km',60,262,16,'pb','#ffffff',''),vl('kcal',168,262,16,'pb','#ffffff','')]}}
,{key:'svep',name:'Svep',secs:1,desc:'Ett band i orange och blått, små urtavlor med puls och kalorier, steg och datum. Guldvisare.',c1:'#ff8a3c',c2:'#0a0a0c',fresh:2,pr:1,def:{bg:{t:'p2',id:'svep'},
  els:[vl('pulse',60,150,15,'pl','#ffffff',''),vl('kcal',120,232,14,'pl','#ffffff',''),vl('steps',208,58,14,'pm','#ffffff',''),vl('day',196,136,15,'pb','#ffffff',''),HN({style:'facet',hs:'facet',ms:'facet',hc:'#f2c46a',mc:'#f2c46a',sec:1,sc:'#ff8a3c',ml:96,hk:.62,w:7})]}}
,{key:'lutande',name:'Lutande tal',desc:'Stora lutande siffror runt vänsterkanten, gula visare.',c1:'#ffd23f',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'p2',id:'lutande'},
  els:[HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffd23f',mc:'#ffd23f',sec:0,ml:96,hk:.6,w:7})]}}
,{key:'konturspar',name:'Konturspår',desc:'Dubbel ram med prickar, liten digital tid och veckodag, och visare ovanpå.',c1:'#e8e8e8',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'p2',id:'konturspar'},
  els:[tm(120,44,30,'pb','#e8e8e8'),{k:'week',x:104,y:226,c:'#e8e8e8'},vl('day',146,226,14,'pb','#e8e8e8',''),HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:0,ml:90,hk:.62,w:5})]}}
,{key:'sportgra',name:'Sport grå',desc:'Ljus panel med steg och stor tid. Puls i en cirkel, kalorier, sträcka och batteri.',c1:'#3ddc84',c2:'#0b0c0f',fresh:2,pr:1,def:{bg:{t:'p2',id:'sportgra'},
  els:[vl('steps',96,28,18,'pb','#1a1c20',''),{k:'week',x:196,y:28,c:'#1a1c20'},tm(120,62,62,'pb','#1a1c20'),vl('pulse',48,208,20,'pb','#ffffff',''),vl('kcal',160,186,16,'pb','#ffffff',''),vl('km',160,218,16,'pb','#ffffff',''),{k:'batt',style:'dotcell',x:96,y:254}]}}
,{key:'racing',name:'Racing',desc:'Röd ring med steg, sträcka och puls, stor kursiv tid och veckodag med datum.',c1:'#e8202a',c2:'#050505',fresh:2,pr:1,def:{bg:{t:'p2',id:'racing2'},
  els:[vl('steps',120,60,14,'pb','#ffffff',''),vl('km',28,56,15,'pb','#ffffff',''),vl('pulse',212,56,15,'pb','#e8202a',''),tm(120,122,66,'ital','#ffffff'),{k:'week',x:70,y:240,c:'#e8202a'},vl('day',130,240,16,'pb','#e8202a','')]}}

// ---- Från dina ChatGPT-bilder: bilden är bakgrunden, och tid och värden är klockans egna ----
,{key:'g01',name:'Blomma',desc:'Rosa blomma, tid och datum överst, steg, puls och kalorier.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g01},els:[tm(120,26,54,'pm','#ffffff'),{k:'week',x:54,y:92,c:'#ffffff'},vl('day',100,92,17,'pm','#ffffff',''),vl('steps',72,208,16,'pm','#ffffff',''),vl('pulse',56,238,16,'pm','#ffffff',''),vl('kcal',60,266,16,'pm','#ffffff','')]}}
,{key:'g02',name:'Guldring',desc:'Svart och guld, guldvisare och datum.',secs:1,c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g02},els:[{k:'week',x:98,y:92,c:'#e8c87a'},vl('day',144,92,17,'pm','#e8c87a',''),HN({style:'facet',hs:'facet',ms:'facet',hc:'#e8c87a',mc:'#e8c87a',sec:1,sc:'#e8c87a',ml:94,hk:.62,w:7})]}}
,{key:'g04',name:'Bergstopp',desc:'Bergstopp i solnedgång, tid och datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g04},els:[tm(120,30,56,'pm','#ffffff'),{k:'week',x:98,y:100,c:'#ffffff'},vl('day',144,100,17,'pm','#ffffff','')]}}
,{key:'g05',name:'Glastal',desc:'Stora siffror i blått och lila, datum till höger.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g05},els:[tm(104,22,112,'pb',['#5ac8fa','#8a5cff'],{lay:'stack',gap:0}),{k:'week',x:198,y:192,c:'#ffffff'},vl('day',198,216,17,'pm','#ffffff','')]}}
,{key:'g06',name:'Pulslinje',desc:'Röd pulslinje, puls överst och tid nertill.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g06},els:[vl('pulse',70,22,17,'pm','#ffffff',''),tm(110,192,62,'pm','#ffffff'),{k:'week',x:42,y:262,c:'#ffffff'},vl('day',88,262,17,'pm','#ffffff','')]}}
,{key:'g07',name:'Våg',desc:'Blå och lila våg, tid, datum och väder.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g07},els:[tm(120,34,56,'pm','#ffffff'),{k:'week',x:98,y:104,c:'#ffffff'},vl('day',144,104,17,'pm','#ffffff',''),{k:'weather',x:42,y:250,s:26},vl('temp',84,254,18,'pm','#ffffff','')]}}
,{key:'g08',name:'Lila blomma',desc:'Lila blomma med romerska tal och gräddvita visare.',secs:1,c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g08},els:[HN({style:'pill',hs:'pill',ms:'pill',hc:'#f2e6c8',mc:'#f2e6c8',sec:1,sc:'#e8c87a',ml:94,hk:.62,w:6})]}}
,{key:'g10',name:'Jorden',desc:'Jorden i soluppgång, tid och datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g10},els:[tm(150,30,56,'pm','#ffffff'),{k:'week',x:154,y:102,c:'#ffffff'},vl('day',200,102,17,'pm','#ffffff','')]}}
,{key:'g11',name:'Ljusringar',desc:'Ringar av ljus i färg, tid och datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g11},els:[tm(154,20,56,'pm','#ffffff'),{k:'week',x:150,y:90,c:'#ffffff'},vl('day',196,90,17,'pm','#ffffff','')]}}
,{key:'g12',name:'Blad',desc:'Grönt blad, tid, datum och steg, puls och kalorier.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g12},els:[{k:'week',x:40,y:26,c:'#ffffff'},vl('day',40,52,17,'pm','#ffffff',''),tm(166,22,48,'pm','#ffffff'),vl('steps',84,122,17,'pm','#ffffff',''),vl('pulse',66,168,17,'pm','#ffffff',''),vl('kcal',70,212,17,'pm','#ffffff','')]}}
,{key:'g13',name:'Bryggan',desc:'Brygga vid en sjö i skymning, tid och datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g13},els:[tm(120,26,56,'pm','#ffffff'),{k:'week',x:98,y:96,c:'#ffffff'},vl('day',144,96,17,'pm','#ffffff','')]}}
,{key:'g14',name:'Svart klassisk',desc:'Svart med vita index, väder, steg och puls, orange sekundvisare.',secs:1,c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g14},els:[{k:'weather',x:104,y:46,s:24},vl('temp',140,50,17,'pm','#ffffff',''),vl('steps',72,256,16,'pm','#ffffff',''),vl('pulse',196,256,16,'pm','#ffffff',''),HN({style:'pill',hs:'pill',ms:'pill',hc:'#ffffff',mc:'#ffffff',sec:1,sc:'#ff8a1c',ml:94,hk:.62,w:6})]}}
,{key:'g15',name:'Kryss',desc:'Korsande ljus i blått och lila, tid och datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g15},els:[tm(150,26,56,'pm','#ffffff'),{k:'week',x:150,y:96,c:'#ffffff'},vl('day',196,96,17,'pm','#ffffff','')]}}
,{key:'g16',name:'Skymning',desc:'Väder, stor tid och datum över en skymning.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g16},els:[{k:'weather',x:50,y:22,s:28},vl('temp',98,28,20,'pm','#ffffff',''),tm(120,82,62,'pm','#ffffff'),{k:'week',x:98,y:152,c:'#ffffff'},vl('day',144,152,17,'pm','#ffffff','')]}}
,{key:'g19',name:'Guldvågor',desc:'Gyllene vågor och tid med datum.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g19},els:[tm(152,92,60,'pm','#ffffff'),{k:'week',x:140,y:166,c:'#ffffff'},vl('day',186,166,17,'pm','#ffffff','')]}}
,{key:'g20',name:'Pion',desc:'Rosa pion, tid, datum och väder.',c1:'#ffffff',c2:'#000000',fresh:2,pr:1,def:{bg:{t:'photo',src:PH.g20},els:[tm(166,12,48,'pm','#ffffff'),{k:'week',x:154,y:72,c:'#ffffff'},vl('day',200,72,17,'pm','#ffffff',''),{k:'weather',x:162,y:252,s:24},vl('temp',204,256,17,'pm','#ffffff','')]}}

,{key:'jattesteg',top:1,name:'Jättesteg',desc:'Dagens steg som en enda jättesiffra. Tiden liten överst, pulsen längst ner.',c1:'#d7ff3a',c2:'#0a0a0b',fresh:2,pr:1,def:{bg:{t:'solid',c:'#0a0a0b'},
  deco:[TX('DAG',172,24,13,'pb','#7c818c','c',2),TX('STEG',120,180,15,'pb','#7c818c','c',4),R(18,226,204,2,1,'#1f2227'),IC('heart',84,246,18,'#ff4d6d')],
  els:[tm(64,16,30,'pb','#ffffff'),vl('day',206,20,18,'pb','#ffffff',''),vl('steps',120,104,64,'pb','#d7ff3a',''),vl('pulse',128,244,22,'pb','#ffffff','')]}}
,{key:'bred_stapel',top:1,name:'Bred stapel',desc:'Stor tunn tid i två rader och en hög stapel för batteriet. Stapeln blir röd när det är dags att ladda.',c1:'#f2f2f2',c2:'#101114',fresh:2,pr:1,def:{bg:{t:'solid',c:'#101114'},
  els:[tm(88,44,90,'pl','#f2f2f2',{lay:'stack',gap:8}),vl('battv',208,12,15,'pb','#f2f2f2','',{pct:true}),{k:'batt',style:'tower',x:214,y:48,w:18,h:212}]}}
,{key:'fargfalt',top:1,name:'Färgfält',desc:'Ljus urtavla där det blå fältet sjunker när batteriet laddas ur. Stor tid och procent överst.',c1:'#2f6bff',c2:'#ffffff',fresh:2,pr:1,def:{bg:{t:'solid',c:'#ffffff'},
  deco:[R(0,126,240,160,0,'#2f6bff'),TX('BATTERI',120,104,11,'pb','#8a8f99','c',3)],
  els:[tm(120,18,56,'pb','#111111'),vl('battv',120,78,20,'pb','#2f6bff','',{pct:true}),{k:'batt',style:'drain',a8:1,c:'#ffffff',x:120,y:126,w:240,h:160}]}}



,{key:'ny_halvor',top:1,name:'Halvor',desc:'Skärmen delad i svart och orange: timmar till vänster, minuter till höger, i smal fet stil. Stegen överst.',c1:'#ff5b2e',c2:'#0c0c0e',fresh:2,pr:1,def:{bg:{t:'solid',c:'#0c0c0e'},
   deco:[R(120,0,120,286,0,'#ff5b2e'),TX('STEG',60,40,11,'pb','#6f737c','c',3),TX('TIM',60,250,13,'pb','#6f737c','c',3),TX('MIN',180,250,13,'pb','#ffd9cc','c',3)],
   els:[tm(120,88,86,'cb','#ffffff',{colon:false}),vl('steps',60,14,20,'mo','#ffffff','')]}}
,{key:'ny_kontrast',top:1,name:'Kontrast',desc:'Krämvit yta med svart tid i serif-stil och datum i rött. Steg och puls i en svart list nederst.',c1:'#111111',c2:'#f2efe8',fresh:2,pr:1,def:{bg:{t:'solid',c:'#f2efe8'},
   deco:[R(0,196,240,90,0,'#111111'),TX('STEG',22,212,12,'pb','#8a8a8a','l',3),TX('PULS',150,212,12,'pb','#8a8a8a','l',3)],
   els:[tm(120,44,80,'se','#111111'),vl('day',120,150,24,'se','#d7262e',''),vl('steps',74,232,32,'se','#ffffff',''),vl('pulse',186,232,32,'se','#ff4d4d','')]}}
,{key:'ny_segment',top:1,name:'Segment',desc:'Grön LCD-display med siffror som på en gammal digitalklocka: tid, steg och puls.',c1:'#9dff6a',c2:'#121412',fresh:2,pr:1,def:{bg:{t:'solid',c:'#121412'},
   deco:[R(10,40,220,150,14,'#1b1f1b'),TX('STEG',22,212,13,'pb','#6c7a62','l',3),TX('PULS',150,212,13,'pb','#6c7a62','l',3)],
   els:[tm(120,72,72,'sg','#9dff6a'),vl('steps',70,232,30,'sg','#9dff6a',''),vl('pulse',190,232,30,'sg','#9dff6a',''),vl('day',200,12,18,'sg','#6c7a62','')]}}
,{key:'ny_pelare',top:1,name:'Grön pelare',desc:'Ljus urtavla där en grön pelare längs kanten sjunker när batteriet laddas ur. Tiden i två rader i mono-stil.',c1:'#19b36b',c2:'#ffffff',fresh:2,pr:1,def:{bg:{t:'solid',c:'#ffffff'},
   deco:[R(0,0,74,286,0,'#19b36b'),TX('BATTERI',158,236,11,'pb','#8a8f99','c',3)],
   els:[tm(158,40,70,'mo','#111111',{lay:'stack',gap:6}),vl('battv',158,252,18,'mo','#19b36b','',{pct:true}),{k:'batt',style:'drain',a8:1,c:'#ffffff',x:37,y:0,w:74,h:286}]}}





,{key:'ny_nixie',top:1,name:'Nixie',desc:'Glödande orange siffror i glasrör, som en gammal nixie-klocka. Stegen under.',c1:'#ff9a3c',c2:'#120a06',fresh:2,pr:1,def:{bg:{t:'p2',id:'nixie'},deco:[],els:[tm(120,66,72,'nx','#ff9a3c'),vl('steps',120,236,34,'nx','#ff9a3c','')]}}
,{key:'ny_flygplats',top:1,name:'Flygplats',desc:'Fällsiffror som på en avgångstavla, med stegen under i maskinskrift.',c1:'#f2c94c',c2:'#1a1b1e',fresh:2,pr:1,def:{bg:{t:'p2',id:'flygplats'},deco:[],els:[tm(120,66,76,'fl','#f4f4f4'),vl('steps',120,232,28,'mo','#ffffff','')]}}
,{key:'ny_prickskylt',top:1,name:'Prickskylt',desc:'Gula prick-siffror som en busskylt: tid, steg och puls.',c1:'#ffb02e',c2:'#050505',fresh:2,pr:1,def:{bg:{t:'p2',id:'prickskylt'},deco:[],els:[tm(120,58,56,'dm','#ffb02e'),vl('steps',70,226,24,'dm','#ffb02e',''),vl('pulse',192,226,24,'dm','#ff5a3c','')]}}
,{key:'ny_tavla',top:1,name:'Tavla',desc:'Krita på grön skoltavla: tid och steg.',c1:'#f4f6f2',c2:'#1f3a2c',fresh:2,pr:1,def:{bg:{t:'p2',id:'tavla'},deco:[],els:[tm(120,56,76,'ch','#f4f6f2'),vl('steps',120,218,36,'ch','#f4f6f2','')]}}
,{key:'ny_domino',top:1,name:'Domino',desc:'Tiden som dominobrickor, med puls och kalorier under.',c1:'#f5f1e6',c2:'#0d1b2a',fresh:2,pr:1,def:{bg:{t:'p2',id:'domino'},deco:[],els:[tm(120,94,74,'do','#f5f1e6'),vl('pulse',65,236,30,'pb','#ff6b6b',''),vl('kcal',175,236,30,'pb','#ffd166','')]}}
,{key:'ny_smalsport',top:1,name:'Smal sport',desc:'Smal fet tid i två rader med röd kant, och stora siffror för steg och puls.',c1:'#e10600',c2:'#0a0a0a',fresh:2,pr:1,def:{bg:{t:'p2',id:'smalsport'},deco:[],els:[tm(128,30,96,'cb','#ffffff',{lay:'stack',gap:0}),vl('steps',76,232,34,'cb','#ffffff',''),vl('pulse',196,232,34,'cb','#ff3b30','')]}}
,{key:'ny_nixieis',top:1,name:'Nixie natt',desc:'Orange nixie-rör mot blått sken och borstat stål.',c1:'#5cf0ff',c2:'#0a1420',fresh:2,pr:1,def:{bg:{t:'p2',id:'nixieis'},deco:[],els:[tm(120,66,72,'nx','#5cf0ff'),vl('steps',120,236,34,'nx','#ff9a3c','')]}}
,{key:'ny_rgbskylt',top:1,name:'RGB-skylt',desc:'Prickskylt i rosa, turkos och grönt med neonkanter.',c1:'#ff3df0',c2:'#07020f',fresh:2,pr:1,def:{bg:{t:'p2',id:'rgbskylt'},deco:[],els:[tm(120,56,56,'dm','#ff3df0'),vl('steps',62,222,22,'dm','#28e8ff',''),vl('pulse',178,222,22,'dm','#b6ff3b','')]}}
,{key:'ny_neontavla',top:1,name:'Neontavla',desc:'Svart tavla med självlysande krita i rosa, gult och turkos.',c1:'#ff3d9a',c2:'#0b0b12',fresh:2,pr:1,def:{bg:{t:'p2',id:'neontavla'},deco:[],els:[tm(120,56,76,'ch','#ff7ac0'),vl('steps',120,218,36,'ch','#28e8ff','')]}}
,{key:'ny_flygnatt',top:1,name:'Nattflyg',desc:'Fällsiffror mot en lila solnedgång med stjärnor.',c1:'#ff6a3d',c2:'#2b0f4a',fresh:2,pr:1,def:{bg:{t:'p2',id:'flygnatt'},deco:[],els:[tm(120,62,76,'fl','#ffffff'),vl('steps',120,232,28,'mo','#ffd2a8','')]}}
,{key:'ny_kasino',top:1,name:'Kasino',desc:'Dominotid på rött spelbord med guldram.',c1:'#ffe08a',c2:'#c0213a',fresh:2,pr:1,def:{bg:{t:'p2',id:'kasino'},deco:[],els:[tm(120,94,74,'do','#fff6e0'),vl('pulse',65,236,30,'pb','#ffffff',''),vl('kcal',175,236,30,'pb','#ffe08a','')]}}
,{key:'ny_sportbla',top:1,name:'Blågul sport',desc:'Smal fet tid i gult på blått, med racingränder.',c1:'#ffcd00',c2:'#0b3d91',fresh:2,pr:1,def:{bg:{t:'p2',id:'sportbla'},deco:[],els:[tm(128,30,96,'cb','#ffcd00',{lay:'stack',gap:0}),vl('steps',76,232,34,'cb','#ffffff',''),vl('pulse',196,232,34,'cb','#ffcd00','')]}}
,{key:'ny_synthwave',top:1,name:'Synthwave',desc:'80-talssol över ett neonrutnät, med tiden i stort.',c1:'#ff3df0',c2:'#140026',fresh:2,pr:1,def:{bg:{t:'p2',id:'synthwave'},deco:[],els:[tm(120,26,66,'cb','#ffffff'),vl('steps',66,236,26,'cb','#28e8ff',''),vl('pulse',176,236,26,'cb','#ff7ad9','')]}}
,{key:'ny_affisch',top:1,name:'Affisch',desc:'Hög smal stil i två rader till vänster, rött och svart som en tryckt affisch.',c1:'#e63a1e',c2:'#efe6d2',fresh:2,pr:1,def:{bg:{t:'p2',id:'affisch'},deco:[],els:[tm(76,16,118,'bn','#141414',{lay:'stack',gap:0}),vl('steps',195,48,30,'bn','#ffffff',''),vl('pulse',195,146,34,'bn','#ffffff',''),vl('kcal',195,230,30,'bn','#ffffff','')]}}
,{key:'ny_rymd',top:1,name:'Rymd',desc:'Rymdtypsnitt över en blå planethorisont, med steg och puls i hörnen.',c1:'#1fb6ff',c2:'#02030a',fresh:2,pr:1,def:{bg:{t:'p2',id:'rymd'},deco:[],els:[tm(120,186,40,'or','#ffffff'),vl('steps',46,32,16,'or','#7fd8ff',''),vl('pulse',194,32,16,'or','#ff7ad9','')]}}
,{key:'ny_signatur',top:1,name:'Signatur',desc:'Tiden i skrivstil på rosa och plommon.',c1:'#ff6ea0',c2:'#2a0a2e',fresh:2,pr:1,def:{bg:{t:'p2',id:'signatur'},deco:[],els:[tm(120,70,64,'pa','#fff0f5'),vl('steps',120,222,30,'pl','#ffd6e4','')]}}
,{key:'ny_arkad',top:1,name:'Arkad',desc:'Pixeltypsnitt som ett gammalt arkadspel, med berg i pixlar.',c1:'#ffd23f',c2:'#1a0040',fresh:2,pr:1,def:{bg:{t:'p2',id:'arkad'},deco:[],els:[tm(120,36,58,'px','#ffd23f',{c2:'#ffffff'}),vl('steps',150,186,18,'px','#00e5ff',''),vl('pulse',150,232,18,'px','#7dff5a','')]}}
,{key:'ny_neonror',top:1,name:'Neonrör',desc:'Tiden som rosa neonrör på en tegelvägg.',c1:'#ff3da8',c2:'#1a0e10',fresh:2,pr:1,def:{bg:{t:'p2',id:'neonror'},deco:[],els:[tm(120,82,56,'mt','#ff5ab8'),vl('steps',120,222,30,'mt','#8ff8ff','')]}}
,{key:'ny_mode',top:1,name:'Mode',desc:'Som ett tidningsomslag: stor tid längst ner i modestil.',c1:'#ff5a4e',c2:'#ff5a4e',fresh:2,pr:1,def:{bg:{t:'p2',id:'mode'},deco:[],els:[tm(120,180,84,'ab','#111111'),vl('steps',74,124,24,'ab','#ffffff',''),vl('pulse',168,124,24,'ab','#ffffff','')]}}
,{key:'ny_gatuskylt',top:1,name:'Gatuskylt',desc:'Tiden på en blå vägskylt, steg och puls på gul och grön skylt.',c1:'#0a4fa8',c2:'#d9dde2',fresh:2,pr:1,def:{bg:{t:'p2',id:'gatuskylt'},deco:[],els:[tm(120,52,52,'bu','#ffffff'),vl('steps',63,212,18,'bu','#111111',''),vl('pulse',177,210,26,'bu','#ffffff','')]}}
,{key:'ny_racing',top:1,name:'Racing',desc:'Rutig flagga och snabb diagonal i orange, med tiden i racingstil.',c1:'#ff7a00',c2:'#0d1114',fresh:2,pr:1,def:{bg:{t:'p2',id:'racing'},deco:[],els:[tm(120,62,58,'aw','#ffffff'),vl('steps',130,206,26,'aw','#00d1b2',''),vl('pulse',130,248,26,'aw','#ff7a00','')]}}
,{key:'ny_geometri',top:1,name:'Geometri',desc:'Tunna geometriska siffror på mint, med färgade trianglar och block.',c1:'#7ad3b6',c2:'#e9f5ef',fresh:2,pr:1,def:{bg:{t:'p2',id:'geometri'},deco:[],els:[tm(120,86,58,'mj','#2b3a55',{c2:'#e0612f'}),vl('steps',60,240,22,'mj','#1d3b33',''),vl('pulse',180,240,22,'mj','#ffffff','')]}}
,{key:'ny_sjuttio',top:1,name:'70-tal',desc:'Runda 70-talssiffror över böjda ränder i gult, orange och brunt.',c1:'#f29b38',c2:'#2a1a12',fresh:2,pr:1,def:{bg:{t:'p2',id:'sjuttio'},deco:[],els:[tm(120,40,74,'ri','#fbe8c8'),vl('steps',60,250,20,'ri','#fbe8c8',''),vl('pulse',180,250,20,'ri','#fbe8c8','')]}}
,{key:'ny_container',top:1,name:'Container',desc:'Schablonsiffror på en rostig orange container.',c1:'#d9531e',c2:'#1b1b1b',fresh:2,pr:1,def:{bg:{t:'p2',id:'container'},deco:[],els:[tm(120,50,74,'st','#fff3e0'),vl('steps',60,212,34,'st','#ffffff',''),vl('pulse',186,212,34,'st','#ffe08a','')]}}
,{key:'ny_diner',top:1,name:'Diner',desc:'50-talsdiner: skrivstil på turkos, rött och rutigt golv.',c1:'#1fb5a8',c2:'#e03a3e',fresh:2,pr:1,def:{bg:{t:'p2',id:'diner'},deco:[],els:[tm(120,60,66,'lo','#ffffff'),vl('steps',64,214,28,'lo','#ffffff',''),vl('pulse',178,214,28,'lo','#ffe08a','')]}}
,{key:'ny_resultat',top:1,name:'Resultattavla',desc:'Som en resultattavla på en idrottsplats, gul och orange.',c1:'#ffd400',c2:'#0c0c0c',fresh:2,pr:1,def:{bg:{t:'p2',id:'resultat'},deco:[],els:[tm(120,46,96,'an','#ffd400'),vl('steps',61,208,36,'an','#ffffff',''),vl('pulse',179,208,40,'an','#ff5a1f','')]}}
,{key:'ny_bauhaus',top:1,name:'Bauhaus',desc:'Blått, rött och gult i block, med kraftig blockstil.',c1:'#1f4bd8',c2:'#f1ece1',fresh:2,pr:1,def:{bg:{t:'p2',id:'bauhaus'},deco:[],els:[tm(120,100,72,'rm','#111111',{c2:'#e4322b'}),vl('steps',72,244,24,'rm','#ffffff',''),vl('pulse',195,244,24,'rm','#111111','')]}}
,{key:'ny_godis',top:1,name:'Godis',desc:'Pastell i rosa, lila och mint med runda mjuka siffror.',c1:'#d8c6ff',c2:'#ffd1e8',fresh:2,pr:1,def:{bg:{t:'p2',id:'godis'},deco:[],els:[tm(120,62,70,'fr','#5b3aa0',{c2:'#d04a8a'}),vl('steps',66,214,26,'fr','#5b3aa0',''),vl('pulse',178,214,26,'fr','#d04a8a','')]}}
,{key:'ny_lyx',top:1,name:'Lyx',desc:'Svart och guld i art deco-stil, med kursiv serif.',c1:'#d9b870',c2:'#0b0b0b',fresh:2,pr:1,def:{bg:{t:'p2',id:'lyx'},deco:[],els:[tm(120,62,74,'pf','#f3d88a'),vl('steps',120,222,28,'pf','#f6e3a1','')]}}
,{key:'ny_terminal',top:1,name:'Terminal',desc:'Grön text i ett gammalt datorfönster.',c1:'#3cff7a',c2:'#031204',fresh:2,pr:1,def:{bg:{t:'p2',id:'terminal'},deco:[],els:[tm(120,50,58,'sk','#3cff7a'),vl('steps',120,170,30,'sk','#b8ffcf',''),vl('pulse',120,232,24,'sk','#b8ffcf','')]}}
,{key:'ny_cockpit',top:1,name:'Cockpit',desc:'Bärnstensfärgade siffror i hörnmarkeringar, som en flygplanspanel.',c1:'#ffb020',c2:'#090c10',fresh:2,pr:1,def:{bg:{t:'p2',id:'cockpit'},deco:[],els:[tm(120,42,88,'te','#ffb020'),vl('steps',64,212,44,'te','#ffd27a',''),vl('pulse',176,212,44,'te','#ff5040','')]}}
,{key:'ny_akvarell',top:1,name:'Akvarell',desc:'Tunna siffror på mjuka akvarellfläckar.',c1:'#7fb7e6',c2:'#fbf7f0',fresh:2,pr:1,def:{bg:{t:'p2',id:'akvarell'},deco:[],els:[tm(120,64,74,'pl','#3a4a5a'),vl('steps',120,214,32,'pl','#3a4a5a','')]}}
,{key:'ny_ritning',top:1,name:'Ritning',desc:'Vita siffror på blått ritpapper med måttlinjer.',c1:'#cfe3ff',c2:'#0f3d7a',fresh:2,pr:1,def:{bg:{t:'p2',id:'ritning'},deco:[],els:[tm(120,66,64,'mo','#ffffff'),vl('steps',70,212,26,'mo','#ffffff','')]}}
,{key:'ny_gemini',top:1,name:'Gemini',desc:'Blått, lila och rosa sken med en gnistrande stjärna, i Gemini-stil.',c1:'#9b72cb',c2:'#0b0d14',fresh:2,pr:1,def:{bg:{t:'p2',id:'gemini'},deco:[],els:[tm(112,70,74,'pl','#ffffff'),vl('steps',66,232,26,'pm','#a8c7fa',''),vl('pulse',176,232,26,'pm','#f2b8c6','')]}}
,{key:'ny_kvitto',top:1,name:'Kvitto',desc:'Din dag som ett kassakvitto i maskinskrift.',c1:'#2a2a2a',c2:'#fbfaf6',fresh:2,pr:1,def:{bg:{t:'p2',id:'kvitto'},deco:[],els:[tm(120,54,64,'mo','#1a1a1a'),vl('steps',160,166,18,'mo','#1a1a1a',''),vl('pulse',160,198,18,'mo','#1a1a1a',''),vl('kcal',160,230,18,'mo','#1a1a1a','')]}}
,{key:'ny_norrsken',top:1,name:'Norrsken',desc:'Grönt och lila norrsken över fjäll, med hög smal tid.',c1:'#3dffa0',c2:'#020612',fresh:2,pr:1,def:{bg:{t:'p2',id:'norrsken'},deco:[],els:[tm(120,30,90,'bn','#ffffff'),vl('steps',66,240,30,'bn','#7affc4',''),vl('pulse',176,240,30,'bn','#c9a2ff','')]}}
,{key:'ny_metro',top:1,name:'Tunnelbana',desc:'Linjekarta i fyra färger, med tiden som en avgångsskylt.',c1:'#1f8a4c',c2:'#f5f5f0',fresh:2,pr:1,def:{bg:{t:'p2',id:'metro'},deco:[],els:[tm(120,44,70,'an','#111111'),vl('steps',62,240,30,'an','#e4322b',''),vl('pulse',182,240,30,'an','#1f4bd8','')]}}
,{key:'ny_polaroid',top:1,name:'Polaroid',desc:'En lutande polaroid med solnedgång, tiden i skrivstil under.',c1:'#ff5e7e',c2:'#2d2a26',fresh:2,pr:1,def:{bg:{t:'p2',id:'polaroid'},deco:[],els:[tm(120,210,40,'pa','#3a3a3a'),vl('steps',64,50,20,'pb','#ffffff','')]}}
,{key:'ny_graffiti',top:1,name:'Graffiti',desc:'Sprayfärg och rinnande droppar på en tegelvägg.',c1:'#ff2e88',c2:'#3b3b3f',fresh:2,pr:1,def:{bg:{t:'p2',id:'graffiti'},deco:[],els:[tm(120,62,58,'bu','#ffffff',{c2:'#c6ff00'}),vl('steps',66,218,22,'bu','#2ee6ff',''),vl('pulse',176,218,22,'bu','#ffffff','')]}}
,{key:'ny_origami',top:1,name:'Origami',desc:'Vikta papperstrianglar i aprikos och mint.',c1:'#ffb070',c2:'#9ad4c8',fresh:2,pr:1,def:{bg:{t:'p2',id:'origami'},deco:[],els:[tm(120,64,66,'fr','#2e5e56',{c2:'#c4562e'}),vl('steps',70,228,26,'fr','#2e5e56',''),vl('pulse',172,228,26,'fr','#c4562e','')]}}
,{key:'ny_lava',top:1,name:'Lavalampa',desc:'Glödande lava-bubblor i orange och rosa på lila.',c1:'#ff5a3c',c2:'#2a0a4a',fresh:2,pr:1,def:{bg:{t:'p2',id:'lava'},deco:[],els:[tm(120,66,72,'ri','#fff3e0'),vl('steps',66,228,26,'ri','#ffd36a',''),vl('pulse',176,228,26,'ri','#ff9ab8','')]}}
,{key:'ny_frost',top:1,name:'Frost',desc:'Frostat glas i isblått, med rymdtypsnitt.',c1:'#3a7bd5',c2:'#bfe6ff',fresh:2,pr:1,def:{bg:{t:'p2',id:'frost'},deco:[],els:[tm(120,72,50,'or','#0b2a5a'),vl('steps',66,226,20,'or','#ffffff',''),vl('pulse',176,226,20,'or','#ffffff','')]}}
,{key:'ny_skog',top:1,name:'Skymningsskog',desc:'Granar i lager mot en rosa skymning, med modeserif.',c1:'#e86f7a',c2:'#140a1c',fresh:2,pr:1,def:{bg:{t:'p2',id:'skog'},deco:[],els:[tm(120,40,78,'ab','#2e1a3a'),vl('steps',120,252,26,'ab','#ffe0c8','')]}}
];
DIGITAL.forEach((d,i)=>{d.def.els=d.def.els.filter(e=>e.k!=='orbit');d.def.els.forEach(e=>{if(e.k==='hands'&&e.sec!==false)e.sec=1;});   // alla visartavlor får sekundvisare (önskat); den stegar en gång per sekund, mjukare än så kan klockan inte   // inga små snurrande saker: klockan stegar dem, så de rycker
  d.kind='d';d.id=0x86B10100+i;if(d.tested===undefined)d.tested=false;d.live=d.def.els.some(e=>e.k==='orbit'||(e.k==='hands'&&e.sec));d.toon=!!d.toon;d.sport=!!d.sport;d.ren=!!d.ren||/^p_/.test(d.key);d.exp=!!d.exp||d.def.els.some(e=>e.k==='week');   // veckodagen är inte provad på klockan, så den räknas som experiment
  d.fresh=d.fresh===2?2:(d.fresh?1:0);});

// Batteriet som en hög stapel i sex delar, och som ett färgfält som fylls nerifrån. Rött när det är lågt.
BATTPIC.tower=function(e){const w=e.w||30,h=e.h||220,n=6,gap=6,sh=(h-gap*(n-1))/n,out=[];
  for(let lv=0;lv<7;lv++){const cv=mk(w,h),c=ctxOf(cv),col=lv<=1?'#ff4d3d':'#f2f2f2';
    for(let k=0;k<n;k++){c.fillStyle=k<lv?col:'#2a2c31';c.fillRect(0,h-(k+1)*sh-k*gap,w,sh);}out.push(cv);}return out;};
BATTPIC.field=function(e){const w=e.w||240,h=e.h||100,out=[];
  for(let lv=0;lv<7;lv++){const cv=mk(w,h),c=ctxOf(cv),low=lv<=1,fw=Math.round(w*Math.max(lv,.5)/6);
    c.fillStyle='#23262d';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,fw,0);g.addColorStop(0,low?'#b31d10':'#173d9c');g.addColorStop(1,low?'#ff5a3c':'#3d7bff');
    c.fillStyle=g;c.fillRect(0,0,fw,h);out.push(cv);}return out;};

// Färgfält i en färg, lagrat som genomskinlighet: fylls från vänster. Banan under ritas i bakgrunden.
BATTPIC.fieldA=function(e){const w=e.w||240,h=e.h||100,out=[];
  for(let lv=0;lv<7;lv++){const cv=mk(w,h),c=ctxOf(cv),fw=Math.round(w*Math.max(lv,.5)/6);c.fillStyle=e.c||'#3d7bff';c.fillRect(0,0,fw,h);out.push(cv);}return out;};

// Färgfält som hänger från överkanten: varje nivå är en egen bild med sin egen höjd, så att tomma delar inte tar plats.
BATTPIC.fieldTop=function(e){const w=e.w||240,H=e.h||150,out=[];
  for(let lv=0;lv<7;lv++){const h=Math.max(2,Math.round(H*Math.max(lv,.4)/6)),cv=mk(w,h),c=ctxOf(cv);c.fillStyle=e.c||'#3d7bff';c.fillRect(0,0,w,h);out.push(cv);}return out;};

// Vit bild som täcker den tomma delen av ett färgat fält i bakgrunden: färgen sjunker när batteriet laddas ur.
BATTPIC.drain=function(e){const w=e.w||240,H=e.h||160,out=[];
  for(let lv=0;lv<7;lv++){const h=Math.max(2,Math.round(H*(6-Math.max(lv,.4))/6)),cv=mk(w,h),c=ctxOf(cv);if(lv<6){c.fillStyle=e.a8&&e.c?e.c:'#ffffff';c.fillRect(0,0,w,h);}out.push(cv);}return out;};   // med a8 används bara genomskinligheten på klockan, färgen syns i förhandsbilden
