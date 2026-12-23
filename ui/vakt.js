// ================= VAKTEN: inget når klockan utan att ha klarat kontroll och simulator =================
// Bakgrund: 2026-12-20 dog en klocka för gott direkt efter en provurtavla i galleriformatet (gtest.py/gfaces.py).
// Regler: 1) bara formatet JKDZ, med delar klockan har visat förut, 2) inga undantag och ingen "skicka ändå",
// 3) galleriformatet bara för två exakta filer som är provade. Ändra inte gränserna utan bevis från en riktig klocka.
const VAKTLS='minklocka.vakt.v1';
const VAKT={maxLen:400000,maxRecs:15,w:240,h:286,pw:160,ph:189,minBatt:30,
  // typ: [stil, platser i tabellen, antal bilder]. Mätt på de 214 urtavlorna i ui/built.
  el:{1:[1,7,7],5:[2,17,10],7:[2,17,10],9:[2,17,11],11:[1,2,2],13:[2,17,10],17:[2,17,10],19:[1,17,10],20:[1,17,10],21:[1,17,10],22:[1,17,10],33:[1,4,4],42:[2,17,10],48:[2,17,10]},
  // Kontur och Minimal: längd + crc32 för hela filen
  exact:{249376:0x22a424ed,254824:0x9ec756a0},
  // kommandon som appen använder i dag. Allt annat stoppas.
  cmd:new Set(['1/c0','1/c2','1/c5','2/20','2/22','2/ee','2/f0','3/30','3/37','4/40','4/44','4/4a','5/50','6/60','a/a0','a/a6','16/1','16/3'])};
let vaktPass=false;
function vaktCmd(cmd,key,data){const k=cmd.toString(16)+'/'+key.toString(16);
  if(!VAKT.cmd.has(k))throw new Error('Vakten stoppade ett okänt kommando: '+k);
  if((cmd===1||(cmd===0x16&&key===3&&data&&data[1]===3))&&!vaktPass)throw new Error('Vakten stoppade en fil som inte är kontrollerad');}

function vaktParse(d){
  const F=[],bad=t=>{if(F.length<12)F.push(t);},u16=o=>d[o]|d[o+1]<<8,u32=o=>(d[o]|d[o+1]<<8|d[o+2]<<16|d[o+3]<<24)>>>0;
  const out={F,parts:[],bg:0};
  if(!d||d.length<200||d[4]!==0x4a||d[5]!==0x4b||d[6]!==0x44||d[7]!==0x5a){bad('Filen har inte det beprövade formatet');return out;}
  if(d.length>VAKT.maxLen)bad('Filen är för stor: '+d.length+' byte');
  if(u32(8)!==d.length)bad('Längden i filen stämmer inte');
  if(crc32([d.subarray(64)])!==u32(0))bad('Kontrollsumman stämmer inte');
  if(d[12]!==64||d[13]!==0||d[14]!==1||d[15]!==0)bad('Okänd version');
  if(u16(16)!==VAKT.w||u16(18)!==VAKT.h)bad('Fel skärmstorlek');
  const ps=VAKT.pw*VAKT.ph*2,bs=VAKT.w*VAKT.h*2;
  if(u16(24)!==VAKT.pw||u16(26)!==VAKT.ph||u32(28)!==64||u32(32)!==ps)bad('Fel förhandsbild');
  const toff=u32(36),n=u16(44);out.id=u32(20);
  if(u32(40)!==0)bad('Okänt typsnittsfält');
  if(n<2||n>VAKT.maxRecs)bad('Fel antal delar: '+n);
  if(toff+48*n!==d.length){bad('Tabellen ligger fel');return out;}
  for(let i=50;i<64;i++)if(d[i]!==255){bad('Okänt värde i huvudet');break;}
  const ff=(o,a,b)=>{for(let i=a;i<b;i++)if(d[o+i]!==255)return false;return true;};
  const seen=new Set(),hands=[];let handStart=-1;
  for(let i=0;i<n;i++){
    const o=toff+48*i,kind=d[o],typ=u16(o+2),x=u16(o+4),y=u16(o+6);
    if(d[o+1]!==i)bad('Del '+i+' har fel nummer');
    if(i===0){out.bg=u32(o+32);
      if(kind!==0||typ||x||y||u16(o+28)!==VAKT.w||u16(o+30)!==VAKT.h||out.bg!==64+ps||out.bg+bs>toff||!ff(o,8,28)||!ff(o,36,48))bad('Fel bakgrund');continue;}
    if(x>=VAKT.w||y>=VAKT.h)bad('Del '+i+' ligger utanför skärmen');
    if(kind===1){
      const r=VAKT.el[typ];if(!r){bad('Typ '+typ+' är inte provad på klockan');continue;}
      if(hands.length)bad('Visarna måste ligga sist');
      if(seen.has(typ))bad('Typ '+typ+' finns två gånger');seen.add(typ);
      const st=d[o+26],slots=d[o+27],t=u32(o+28);
      if(st!==r[0]||slots!==r[1]){bad('Typ '+typ+' är byggd på ett oprovat sätt');continue;}
      if(!ff(o,8,26)||!ff(o,st===2?34:32,48))bad('Typ '+typ+' har okända värden');
      if(t<out.bg+bs||t+8*slots>toff){bad('Typ '+typ+' pekar utanför filen');continue;}
      const im=[];
      for(let k=0;k<slots;k++){const e=t+8*k,w=u16(e),h=u16(e+2),p=u32(e+4);
        if(k>=r[2]){if(!ff(e,0,8))bad('Typ '+typ+' har för många bilder');continue;}
        if(!w||!h||w>VAKT.w||h>VAKT.h||p<out.bg+bs||p+w*h*(st===1?3:1)>toff){bad('Typ '+typ+', bild '+k+' är trasig');continue;}
        if(st===1&&(x+w>VAKT.w||y+h>VAKT.h))bad('Typ '+typ+' sticker ut utanför skärmen');
        if(st===2&&y+h>VAKT.h)bad('Typ '+typ+' sticker ut nedanför skärmen');
        im.push({w,h,p});}
      out.parts.push({kind,typ,x,y,st,im,col:u16(o+32)});
    }else if(kind===2){
      const w=u16(o+28),h=u16(o+30),p=u32(o+32),px=u16(o+36),py=u16(o+38);hands.push(typ);
      if(d[o+26]!==1||!ff(o,8,26)||d[o+27]!==255||!ff(o,40,48))bad('Visare '+typ+' har okända värden');
      if(!w||!h||w>116||h>124||px!==120||py!==143||Math.abs(x+w/2-px)>1||y+h-py>22||y>py)bad('Visare '+typ+' är utanför det provade');
      if(p<out.bg+bs||p+w*h*3>toff){bad('Visare '+typ+' pekar utanför filen');continue;}
      out.parts.push({kind,typ,x,y,w,h,p});
    }else bad(kind===5?'Veckodag som klockan ritar själv är inte provad':'Okänd sorts del: '+kind);
  }
  if(hands.length&&hands.join()!=='25,26,27')bad('Visarna måste vara tim, minut och sekund');
  if([19,20,21,22].some(t=>seen.has(t))&&![19,20,21,22].every(t=>seen.has(t)))bad('Tiden är inte komplett');
  if(!hands.length&&!seen.has(19))bad('Urtavlan visar ingen tid');
  if(d[46]||d[47]||d[49]||d[48]!==(hands.length?1:0))bad('Fel lägesflagga');
  return out;
}

// Simulatorn ritar bara utifrån filens byte, aldrig från appens egen ritning. Ger RGBA 240 x 286.
function vaktDraw(d,P,v){
  const W=VAKT.w,H=VAKT.h,o=new Uint8ClampedArray(W*H*4),c5=q=>[(q>>11)*255/31,((q>>5)&63)*255/63,(q&31)*255/31];
  for(let i=0;i<W*H;i++){const c=c5(d[P.bg+2*i]<<8|d[P.bg+2*i+1]);o[4*i]=c[0];o[4*i+1]=c[1];o[4*i+2]=c[2];o[4*i+3]=255;}
  const mix=(x,y,c,a)=>{if(!a||x<0||y<0||x>=W||y>=H)return;const i=4*(y*W+x);for(let k=0;k<3;k++)o[i+k]=o[i+k]*(1-a/255)+c[k]*a/255;};
  const img=(e,x,y,st,col)=>{const n=e.w*e.h;for(let j=0;j<n;j++){const a=d[e.p+(st===1?2*n:0)+j];if(a)mix(x+j%e.w,y+(j/e.w|0),st===1?c5(d[e.p+2*j]|d[e.p+2*j+1]<<8):col,a);}};
  const need=(p,k)=>{const e=p.im[k];if(!e)throw new Error('bild '+k+' saknas för typ '+p.typ);return e;};
  const pick={1:v.batt/100*6+.5|0,11:0,19:v.h/10|0,20:v.h%10,21:v.m/10|0,22:v.m%10,33:v.icon};
  const txt={5:String(v.day).padStart(2,'0'),7:String(v.kcal),9:v.km,13:String(v.hr),17:String(v.steps),42:String(v.temp),48:String(v.batt)};
  for(const p of P.parts){
    if(p.kind===2){const deg={25:(v.h%12+v.m/60)*30,26:(v.m+v.s/60)*6,27:v.s*6}[p.typ]*Math.PI/180,co=Math.cos(deg),si=Math.sin(deg),R=175,n=p.w*p.h;
      for(let y=Math.max(0,143-R);y<H;y++)for(let x=0;x<W;x++){const dx=x-120,dy=y-143,u=Math.round(dx*co+dy*si+120-p.x),q=Math.round(-dx*si+dy*co+143-p.y);
        if(u<0||q<0||u>=p.w||q>=p.h)continue;const j=q*p.w+u;mix(x,y,c5(d[p.p+2*j]|d[p.p+2*j+1]<<8),d[p.p+2*n+j]);}}
    else if(p.st===1)img(need(p,pick[p.typ]),p.x,p.y,1);
    else{const g=[...txt[p.typ]].map(ch=>need(p,ch==='.'?10:+ch)),w=g.reduce((a,e)=>a+e.w,0);let x=p.x-(w>>1);
      if(x<-2||x+w>W+2)throw new Error('siffrorna för typ '+p.typ+' får inte plats vid '+txt[p.typ]);
      for(const e of g){img(e,x,p.y,2,c5(p.col));x+=e.w;}}
  }
  return o;
}
const VAKTV={h:10,m:9,s:37,day:20,kcal:412,km:'06.21',hr:68,steps:6420,temp:16,batt:80,icon:1};
/** Hela provet. Ger {ok, fel:[...], prov:antal simulerade lägen}. */
function vaktTest(d){
  if(d&&VAKT.exact[d.length]===crc32([d]))return {ok:true,fel:[],prov:0,exact:true};
  const P=vaktParse(d),fel=P.F.slice();let prov=0;
  if(!fel.length){try{
    const V=o=>Object.assign({},VAKTV,o),diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)n++;return n;};
    // ett dygn i steg om 37 minuter träffar alla siffror och visarlägen, med mätvärden från lägsta till högsta
    const ext=[{steps:0,kcal:0,km:'00.00',hr:0,batt:0,temp:0,day:1,icon:0},{steps:99999,kcal:9999,km:'99.99',hr:220,batt:100,temp:40,day:31,icon:3},{steps:10000,kcal:1000,km:'10.00',hr:100,batt:50,temp:8,day:28,icon:2}];
    for(let t=0;t<1440;t+=37){vaktDraw(d,P,V(Object.assign({h:t/60|0,m:t%60,s:t%60},ext[prov%3])));prov++;}
    const a=vaktDraw(d,P,V({h:10,m:9,s:0})),b=vaktDraw(d,P,V({h:23,m:48,s:0}));prov+=2;
    if(diff(a,b)<60)fel.push('Tiden syns inte: skärmen ser likadan ut 10:09 och 23:48');
  }catch(e){fel.push('Simulatorn: '+e.message);}}
  return {ok:!fel.length,fel,prov};
}

// Låset: varje klocka (nyckel) är låst för urtavlor tills Rob har sagt att den är inkörd.
function vaktKey(){const k=(typeof pairKey==='function'&&pairKey())||'';return crc32([Uint8Array.from(k,c=>c.charCodeAt(0))]).toString(16);}
function vaktOpen(){try{return !!(JSON.parse(localStorage.getItem(VAKTLS)||'{}')||{})[vaktKey()];}catch(e){return false;}}
async function vaktGuard(name,bytes){
  const r=vaktTest(bytes);
  if(!r.ok){log('Vakten stoppade '+name+': '+r.fel.join('; '),'bad');
    await sheet('Stoppad: '+name,'Den klarade inte säkerhetstestet och skickas inte.\n\n'+r.fel.slice(0,4).join('\n'),[['Okej','']]);
    throw new Error('Stoppad av vakten: '+r.fel[0]);}
  log('Vakten: '+name+' klarade testet ('+(r.exact?'exakt provad fil':r.prov+' simulerade lägen')+')','ok');
  if(!vaktOpen()){
    const a=await sheet('Klockan är låst för urtavlor','Nya klockor är låsta så att inget händer dem. Lås upp först när klockan har fungerat några dagar med Triacle Life.\n\nUrtavlan klarade simulatorn. Det minskar risken men tar inte bort den helt.',[['Behåll låset',''],['Lås upp den här klockan','open','soft glass']]);
    if(a!=='open')throw new Error('Klockan är låst för urtavlor');
    let o={};try{o=JSON.parse(localStorage.getItem(VAKTLS)||'{}')||{};}catch(e){}
    o[vaktKey()]=Date.now();try{localStorage.setItem(VAKTLS,JSON.stringify(o));}catch(e){}
    log('Klockan är upplåst för kontrollerade urtavlor');
  }
  const b=await ask(0x04,0x40,[],0x04,0x41,5000);
  if(!b.length||b[0]<VAKT.minBatt)throw new Error('Ladda klockan till minst '+VAKT.minBatt+' % först'+(b.length?' (nu '+b[0]+' %)':''));
}
