// ================= favoriter, provresultat, delning, verktyg och annat runt omkring =================
const APPV=103;
const FAVLS='minklocka.fav.v1', RESLS='minklocka.resultat.v1', PLLS='minklocka.plats.v1', CNTLS='minklocka.nedrakning.v1', SELLS='minklocka.vald.v1';
function lsGet(k,def){try{const v=JSON.parse(localStorage.getItem(k));return v==null?def:v;}catch(e){return def;}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
const NATIVE=window.MinKlockaNative||null;   // finns när sidan visas inne i Android-appen
let FAV=lsGet(FAVLS,{}), RES=lsGet(RESLS,{});
const lastSel=lsGet(SELLS,'');   // läses innan galleriet väljer sin första urtavla
if(typeof FAV!=='object')FAV={};if(typeof RES!=='object')RES={};

// ---------- läge för varje urtavla: ok (fungerar på klockan), ny (inte provad), fel eller svart ----------
function statusOf(d){const r=RES[d.gk];if(r==='ok'||r==='fel'||r==='svart')return r;return d.tested===false?'ny':'ok';}
// Experiment: delar som klockan aldrig setts rita. De kan i värsta fall få klockan att hänga sig.
function defExp(def){return !!(def&&Array.isArray(def.els)&&def.els.some(e=>e&&(e.k==='week'||(e.k==='orbit'&&e.style==='gear')||(e.k==='hands'&&e.small))));}
function badge(d){const st=statusOf(d);
  return st==='svart'?'<em class="bad">svart</em>':st==='fel'?'<em class="bad">fel</em>':(d.exp&&st!=='ok')?'<em class="exp">exp</em>':st==='ny'?'<em>ny</em>':'';}
function inCat(d){
  switch(cat){case 'all':return true;case 'l':return !!d.live;case 't':return !!d.toon;case 's':return !!d.sport;case 'r':return !!d.ren;case 'k':return !!d.koll;
    case 'x':return !!d.fresh;case 'f':return !!FAV[d.gk];case 'p':return statusOf(d)==='ok';case 'n':return statusOf(d)==='ny';case 'a':return d.kind==='d'&&d.def.els.some(e=>e.k==='hands');case 'd':return d.kind==='d'&&!d.def.els.some(e=>e.k==='hands');default:return d.kind===cat;}
}
function syncActs(){
  const f=!!(cur&&FAV[cur.gk]);$('btnFav').textContent=(f?'★':'☆')+' Favorit';$('btnFav').classList.toggle('on',f);
  $('btnFav').disabled=!cur||cur.kind==='f';$('btnShare').disabled=!cur||!cur.def;
  if(cur&&cur.kind!=='f')lsSet(SELLS,cur.gk);
}
function scrollToCur(){const el=cur&&qs('#dialGrid [data-k="'+cur.gk+'"]');if(el&&el.scrollIntoView)el.scrollIntoView({block:'center',behavior:'smooth'});}
$('btnFav').addEventListener('click',()=>{if(!cur||cur.kind==='f')return;
  if(FAV[cur.gk])delete FAV[cur.gk];else FAV[cur.gk]=1;lsSet(FAVLS,FAV);renderGrid();syncActs();toast(FAV[cur.gk]?cur.name+' är en favorit':cur.name+' är inte längre en favorit');});
$('btnRand').addEventListener('click',()=>{if(busy)return;
  let list=allDials().filter(inCat).filter(d=>!d.exp&&statusOf(d)!=='fel'&&statusOf(d)!=='svart'&&(!cur||d.gk!==cur.gk));
  if(!list.length){toast('Det finns inget att slumpa bland här',true);return;}
  pickDial(list[Math.floor(Math.random()*list.length)].gk);scrollToCur();});
// Provläge: hoppar till nästa urtavla som inte är provad. Experimenten kommer sist.
$('btnNext').addEventListener('click',()=>{if(busy)return;
  const all=allDials().filter(d=>statusOf(d)==='ny'&&(!cur||d.gk!==cur.gk));
  const d=all.find(x=>!x.exp)||all[0];
  if(!d){toast('Alla urtavlor är provade');return;}
  if(!inCat(d)){cat='n';renderGrid();}
  pickDial(d.gk);scrollToCur();
  const left=all.filter(x=>!x.exp).length;toast(d.exp?'Bara experiment kvar: '+d.name:d.name+', '+left+' oprovade kvar');});

// ---------- ark med en fråga och några svar ----------
let sheetRes=null;
function sheet(title,txt,btns){
  return new Promise(res=>{if(sheetRes){const r=sheetRes;sheetRes=null;r('');}
    sheetRes=res;$('shT').textContent=title;$('shP').textContent=txt||'';
    $('shB').innerHTML=btns.map((b,i)=>'<button type="button" class="'+(b[2]||(i?'soft glass':'cta'))+'" data-r="'+b[1]+'">'+String(b[0]).replace(/</g,'&lt;')+'</button>').join('');
    $('shade').hidden=false;const f=qs('#shB button');if(f)f.focus({preventScroll:true});});
}
$('shB').addEventListener('click',e=>{const b=e.target.closest('[data-r]');if(!b)return;$('shade').hidden=true;const r=sheetRes;sheetRes=null;if(r)r(b.dataset.r);});

// ---------- skicka, med vakt efteråt ----------
// Efter en oprovad urtavla frågas klockan om den lever. Svarar den inte försöker sidan själv byta till inbyggd urtavla 1.
const pause=ms=>new Promise(r=>setTimeout(r,ms));
function setResult(d,r){if(!d||d.kind==='f')return;RES[d.gk]=r;lsSet(RESLS,RES);renderGrid();hint();log('Provresultat för '+d.name+': '+({ok:'fungerar',fel:'ser fel ut',svart:'skärmen blev svart'}[r]||r),r==='ok'?'ok':'bad');}
async function watchAlive(){
  for(let i=0;i<14;i++){await pause(500);if(!chW)return false;}          // 7 sekunder: så länge tog det innan felet märktes förra gången
  try{await ask(0x04,0x40,[],0x04,0x41,4000);return true;}catch(e){}
  if(!chW)return false;
  try{await ask(0x04,0x40,[],0x04,0x41,4000);return true;}catch(e){return false;}
}
async function sendFlow(){
  if(busy||!cur)return;const d=cur,st=statusOf(d),quick=!!window.__quick;
  if(!quick&&d.exp&&st!=='ok'){
    const a=await sheet(d.name+' är ett experiment','Den innehåller något klockan aldrig har ritat förut. I värsta fall hänger sig klockan, som med Vinyl.\n\nHa laddaren nära. Sidan försöker själv byta tillbaka till en inbyggd urtavla om klockan slutar svara.',[['Avbryt',''],['Skicka ändå','go','soft glass bad']]);
    if(a!=='go')return;
  }else if(!quick&&st==='svart'){
    const a=await sheet(d.name+' gjorde skärmen svart','Du har tidigare svarat att skärmen blev svart av den här urtavlan.',[['Avbryt',''],['Skicka ändå','go','soft glass bad']]);
    if(a!=='go')return;
  }
  const ok=await sendCurrent();
  if(!ok||quick||d.kind==='f'||(st==='ok'&&!d.exp))return;
  $('stProg').textContent='Väntar på att klockan visar '+d.name+'…';
  const dev=device,alive=await watchAlive();
  if(!alive&&dev){
    log('Klockan svarar inte efter '+d.name+'. Försöker byta till inbyggd urtavla 1.','bad');toast('Klockan svarar inte. Försöker rädda den',true);
    wantConn=false;const saved=await rescueWith(dev,12);
    const a=await sheet(saved?'Klockan räddades':'Klockan svarar inte',saved?'Klockan slutade svara efter '+d.name+', och bytte sedan till inbyggd urtavla 1. Blev skärmen svart?':'Lägg klockan på laddaren och tryck sedan på Rädda den på fliken Klocka. Blev skärmen svart?',[['Ja, den blev svart','svart'],['Nej, urtavlan syntes','ok','soft glass'],['Vet inte','','soft glass']]);
    if(a)setResult(d,a==='ok'?'fel':'svart');
    if(saved){wantConn=true;reconnN=0;planReconnect();}
    return;
  }
  $('stProg').textContent=d.name+' finns nu på klockan';
  const a=await sheet('Hur ser '+d.name+' ut på klockan?','Titta på klockan. Tänd skärmen om den är släckt.',[['Fungerar','ok'],['Ser fel ut','fel','soft glass'],['Skärmen är svart','svart','soft glass bad'],['Svara senare','','soft glass']]);
  if(!a)return;
  setResult(d,a);
  if(a==='svart'&&device){wantConn=false;toast('Försöker rädda klockan',true);const saved=await rescueWith(device,12);if(saved){wantConn=true;reconnN=0;planReconnect();}}
  else if(a==='fel')toast('Noterat. Kopiera provresultaten på fliken Logg när du vill visa dem');
}
$('btnCopyRes').addEventListener('click',async()=>{
  const all=allDials(),by=k=>all.filter(d=>statusOf(d)===k&&(k!=='ok'||RES[d.gk]==='ok')).map(d=>d.name+(d.exp?' (exp)':'')).join(', ')||'inga';
  const t='Provresultat, version '+APPV+'\nFungerar: '+by('ok')+'\nSer fel ut: '+by('fel')+'\nSvart skärm: '+by('svart')+'\nInte provade: '+by('ny');
  try{await navigator.clipboard.writeText(t);toast('Provresultaten är kopierade');}catch(e){toast('Kunde inte kopiera',true);}log(t);});

// ---------- nyckel: hälsningen som klockan känner igen ----------
function keyState(){const has=!!pairKey();$('keyBox').hidden=has;return has;}
function storeKey(k){k=String(k||'').toLowerCase().replace(/[^0-9a-f]/g,'');if(!/^ba[0-9a-f]{50}$/.test(k))return false;try{localStorage.setItem(KEYLS,k);}catch(e){return false;}try{if(NATIVE)NATIVE.setKey(k);}catch(e){}keyState();return true;}
$('btnKey').addEventListener('click',()=>{if(storeKey($('txtKey').value)){$('txtKey').value='';toast('Nyckeln är sparad');log('Nyckeln är sparad i den här webbläsaren','ok');}else toast('Det där är inte en hel nyckel',true);});

// ---------- dela en urtavla som länk ----------
function b64u(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function unb64u(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return b64ToBytes(t);}
async function pipe(bytes,T){return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new T('deflate-raw'))).arrayBuffer());}
async function packDial(d){
  const u=new TextEncoder().encode(JSON.stringify({n:d.name,d:d.def,c1:d.c1,c2:d.c2}));
  if(window.CompressionStream){try{return 'z'+b64u(await pipe(u,CompressionStream));}catch(e){}}
  return 'j'+b64u(u);
}
async function unpackDial(t){
  let u=unb64u(t.slice(1));if(t[0]==='z'){if(!window.DecompressionStream)throw new Error('Webbläsaren kan inte packa upp länken');u=await pipe(u,DecompressionStream);}else if(t[0]!=='j')throw new Error('Okänd länk');
  if(u.length>60000)throw new Error('Länken är för stor');
  const o=JSON.parse(new TextDecoder().decode(u));
  if(!o||!o.d||!Array.isArray(o.d.els)||o.d.els.length>24)throw new Error('Länken innehåller ingen urtavla');
  if(o.d.bg&&o.d.bg.t==='photo')o.d.bg={t:'solid',c:'#000000'};
  const col=c=>/^#[0-9a-f]{6}$/i.test(c)?c:undefined;
  const rec={id:(0x86B30000+Math.floor(Math.random()*0xFFFF))>>>0,name:String(o.n||'Delad urtavla').slice(0,18),def:o.d,c1:col(o.c1),c2:col(o.c2)};
  const r=renderDial(rec.def,null);if(dialSize(r)>MAXBYTES)throw new Error('Urtavlan är för stor');const prob=dialProblem(r);if(prob)throw new Error(prob);
  return rec;
}
$('btnShare').addEventListener('click',async()=>{
  if(!cur||!cur.def)return;
  if(cur.def.bg&&cur.def.bg.t==='photo'){toast('Urtavlor med foto går inte att dela som länk',true);return;}
  try{const url=location.href.split('#')[0]+'#u='+await packDial(cur);
    if(NATIVE){NATIVE.share(url);return;}
    if(navigator.share){try{await navigator.share({title:cur.name,text:'Urtavla: '+cur.name,url:url});return;}catch(e){if(e&&e.name==='AbortError')return;}}
    await navigator.clipboard.writeText(url);toast('Länken till '+cur.name+' är kopierad');log('Länk till '+cur.name+' kopierad ('+url.length+' tecken)');
  }catch(e){toast('Det gick inte att dela',true);log('Dela: '+e.message,'bad');}
});
function addMine(rec,quiet){
  const i=MINE.findIndex(m=>m.id===rec.id);if(i>=0)MINE[i]=rec;else MINE.unshift(rec);
  if(!saveMine()){toast('Det gick inte att spara',true);return false;}
  RC.delete('m:'+rec.id);rec.tc=null;try{thumbOf(rec);}catch(e){}
  cat='m';renderGrid();pickDial('m:'+rec.id,true);showTab('dials');if(!quiet)toast(rec.name+' ligger under Mina');return true;
}
// Adressen kan bära en nyckel (#k=) eller en delad urtavla (#u=). Båda tas bort ur adressfältet direkt.
async function readHash(){
  const h=location.hash.replace(/^#/,'');if(!h)return;
  const q=new URLSearchParams(h),k=q.get('k'),u=q.get('u');
  if(k||u){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}}
  if(k){if(storeKey(k)){toast('Nyckeln är sparad. Nu räcker den vanliga adressen');log('Nyckeln är sparad i den här webbläsaren','ok');}else{toast('Nyckeln i länken är inte hel',true);log('Nyckeln i länken gick inte att läsa','bad');}}
  if(u){try{const rec=await unpackDial(u);rec.note='Delad urtavla.';addMine(rec,true);toast('Hämtade '+rec.name+' från länken');log('Delad urtavla hämtad: '+rec.name+(defExp(rec.def)?' (experiment)':''));}
    catch(e){toast('Länken gick inte att läsa',true);log('Delad länk: '+e.message,'bad');}}
}

// ---------- väder, fri siffra, stegmål ----------
async function askSoft(cmd,key,data,ms){const p=waitFor(cmd,key,ms||3000).catch(()=>null);await send(cmd,key,data);return p;}
function s8(v){v=Math.max(-99,Math.min(99,Math.round(v)));return v&255;}
// Som originalappen: först dagens väder (03/30), sedan ort och sju dagar (03/37). Varje dag är lägst, högst, vädertyp och temperatur nu.
// Vädertyp: 0 klart, 1 moln eller dimma, 2 regn eller åska, 3 snö.
async function sendWeather(days,city){
  const four=x=>[s8(x.lo>=x.hi?x.hi-1:x.lo),s8(x.hi),x.code&3,s8(x.cur)];
  const r1=await askSoft(0x03,0x30,four(days[0]),3000);
  const now=new Date(),cb=utf16le(String(city||'').slice(0,20));
  const body=[now.getFullYear()%100,now.getMonth()+1,now.getDate(),now.getHours(),cb.length,...cb];
  for(let i=0;i<7;i++)body.push(...four(days[Math.min(i,days.length-1)]));
  const r2=await askSoft(0x03,0x37,body,3000);
  log('Väder skickat: '+hex(four(days[0]))+'. Svar: '+(r1?'ja':'inget')+' och '+(r2?'ja':'inget'),(r1||r2)?'ok':'bad');
  return !!(r1||r2);
}
function wmo(c){return c<=1?0:(c<=48?1:((c>=71&&c<=77)||c===85||c===86?3:2));}
const WNAME=['klart','moln','regn','snö'];
async function getPlace(){
  const q=$('txtOrt').value.trim(),saved=lsGet(PLLS,null);
  if(q){const j=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=sv&name='+encodeURIComponent(q))).json();
    const r=j&&j.results&&j.results[0];if(!r)throw new Error('Hittar inte orten '+q);return {lat:+r.latitude.toFixed(3),lon:+r.longitude.toFixed(3),name:String(r.name)};}
  try{const pos=await new Promise((res,rej)=>{if(!navigator.geolocation)return rej(new Error('ingen plats'));navigator.geolocation.getCurrentPosition(res,rej,{timeout:10000,maximumAge:600000});});
    const lat=+pos.coords.latitude.toFixed(3),lon=+pos.coords.longitude.toFixed(3);
    return {lat:lat,lon:lon,name:saved&&saved.name&&Math.abs(saved.lat-lat)<.3&&Math.abs(saved.lon-lon)<.6?saved.name:'Här'};}
  catch(e){if(saved&&typeof saved.lat==='number')return saved;throw new Error('Skriv en ort, eller låt sidan använda platsen');}
}
async function loadWeather(pl){
  const j=await (await fetch('https://api.open-meteo.com/v1/forecast?latitude='+pl.lat+'&longitude='+pl.lon+'&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7')).json();
  if(!j||!j.current||!j.daily)throw new Error('Vädertjänsten svarade inte som väntat');
  const cur=Math.round(j.current.temperature_2m);
  return j.daily.time.map((_,i)=>({lo:Math.round(j.daily.temperature_2m_min[i]),hi:Math.round(j.daily.temperature_2m_max[i]),code:wmo(i?j.daily.weather_code[i]:j.current.weather_code),cur:cur}));
}
$('btnWeather').addEventListener('click',async()=>{
  const b=$('btnWeather');b.disabled=true;$('stWeather').textContent='Hämtar vädret…';
  try{const pl=await getPlace();lsSet(PLLS,pl);wxToNative(pl);const days=await loadWeather(pl),d=days[0];
    setLiveVal('temp',Math.abs(d.cur));
    $('stWeather').textContent=pl.name+': '+d.cur+'°, '+WNAME[d.code]+'. I dag '+d.lo+' till '+d.hi+'°.';log('Väder för '+pl.name+': '+d.cur+'°, '+WNAME[d.code]+', '+d.lo+' till '+d.hi+'°');
    if(!chW){toast('Vädret är hämtat. Anslut klockan för att skicka det',true);}
    else if(busy){toast('Vänta tills överföringen är klar',true);}
    else{const ok=await sendWeather(days,pl.name==='Här'?'':pl.name);toast(ok?'Vädret är skickat till klockan':'Klockan svarade inte på vädret',!ok);}
  }catch(e){$('stWeather').textContent=e.message;log('Väder: '+e.message,'bad');toast('Det gick inte att hämta vädret',true);}
  b.disabled=false;
});
let freeSym=0;
$('segSym').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;freeSym=+b.dataset.s;qsa('button',$('segSym')).forEach(x=>x.classList.toggle('on',x===b));});
$('btnFree').addEventListener('click',async()=>{if(!ready())return;
  const n=Math.round(+$('numFree').value);if(!isFinite(n)||n<-40||n>99){toast('Välj en siffra mellan -40 och 99',true);return;}
  try{const ok=await sendWeather([{lo:n-1,hi:n,code:freeSym,cur:n}],'');toast(ok?'Siffran '+n+' är skickad':'Klockan svarade inte',!ok);}
  catch(e){log('Fri siffra: '+e.message,'bad');toast('Det gick inte att skicka',true);}});
// Mål (02/22): steg, kalorier, meter och sömn i minuter. De tre sista lämnas som de var i klockans egen app.
$('btnGoal').addEventListener('click',async()=>{if(!ready())return;
  const n=Math.round(+$('numGoal').value);if(!isFinite(n)||n<1000||n>50000){toast('Välj ett mål mellan 1 000 och 50 000 steg',true);return;}
  try{const r=await askSoft(0x02,0x22,[...le32(n),...le32(350),...le32(5000),...le32(480)],3000);
    log('Stegmål '+n+' skickat. Svar: '+(r?(r.length?hex(r):'(tomt)'):'inget svar'),r?'ok':'bad');toast(r?'Stegmålet är '+n.toLocaleString('sv-SE')+' steg':'Klockan svarade inte',!r);}
  catch(e){log('Stegmål: '+e.message,'bad');toast('Det gick inte att skicka',true);}});

// ---------- träningssignal: samma takt som urtavlorna Intervall, Tabata och Pomodoro ----------
const SIG={intervall:s=>s%60<40?'KÖR':'VILA',tabata:s=>s%30<20?'KÖR':'VILA',pomodoro:s=>Math.floor(s/60)%30<25?'FOKUS':'PAUS'};
let sigMode='',sigLast='',sigT=0,wakeL=null;
function sigTick(){
  if(!sigMode)return;const d=new Date(),ph=SIG[sigMode](d.getMinutes()*60+d.getSeconds());
  if(ph===sigLast)return;const first=!sigLast;sigLast=ph;if(first||!chW||busy)return;
  ask(0x06,0x60,[0x01,...utf16le('Min klocka : '+ph)],0x06,0x60,3000).then(()=>log('Träningssignal: '+ph)).catch(e=>log('Träningssignal: '+e.message,'bad'));
}
$('segSig').addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b)return;
  sigMode=b.dataset.g;sigLast='';qsa('button',$('segSig')).forEach(x=>x.classList.toggle('on',x===b));clearInterval(sigT);
  if(wakeL){try{wakeL.release();}catch(_){}wakeL=null;}
  if(!sigMode){toast('Träningssignalen är av');return;}
  sigT=setInterval(sigTick,250);sigTick();
  try{if(navigator.wakeLock)wakeL=await navigator.wakeLock.request('screen');}catch(_){}
  toast(chW?'Signalen går vid nästa byte':'Anslut klockan, annars hörs ingen signal',!chW);log('Träningssignal: '+b.textContent);});

// ---------- urtavlor som skapas av text: lapp, dagens och QR-kod ----------
const DAYS=['SÖNDAG','MÅNDAG','TISDAG','ONSDAG','TORSDAG','FREDAG','LÖRDAG'],MONTHS=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
function isoWeek(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const n=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-n);return Math.ceil(((t-Date.UTC(t.getUTCFullYear(),0,1))/864e5+1)/7);}
// Solens upp- och nedgång för en plats och dag, i telefonens tidszon. Ger null när solen inte går upp eller ner alls.
function sunTimes(lat,lon,d){
  const rad=Math.PI/180,N=Math.round((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(d.getFullYear(),0,0))/864e5),g=2*Math.PI/365*(N-1);
  const eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));
  const dec=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);
  const ch=(Math.cos(90.833*rad)-Math.sin(lat*rad)*Math.sin(dec))/(Math.cos(lat*rad)*Math.cos(dec));if(!(ch>=-1&&ch<=1))return null;
  const ha=Math.acos(ch)/rad,tz=-d.getTimezoneOffset(),f=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
  return [f(720-4*(lon+ha)-eq+tz),f(720-4*(lon-ha)-eq+tz)];
}
const newId=()=>(0x86B20000+Math.floor(Math.random()*0xFFFF))>>>0;
// Få rader: stor rund text som förut. Många rader: smal stil, tunnare rubrik och tätare rader, så att texten blir större
function noteDef(lines){
  if(lines.length<=5)return {bg:{t:'solid',c:'#ffd84a'},deco:[{k:'rect',x:0,y:0,w:240,h:46,r:0,c:'#f2c230'},{k:'note',lines:lines,x:120,y:54,w:212,h:216,s:44,f:'pb',c:'#1b1a12'}],els:[{k:'time',x:120,y:8,s:28,f:'pb',c:'#1b1a12'}]};
  return {bg:{t:'solid',c:'#ffd84a'},deco:[{k:'rect',x:0,y:0,w:240,h:30,r:0,c:'#f2c230'},{k:'note',lines:lines,x:120,y:34,w:228,h:248,s:64,f:'cb',lh:1.08,c:'#1b1a12'}],els:[{k:'time',x:120,y:5,s:20,f:'pb',c:'#1b1a12'}]};
}
// Hur stor texten blir på klockan, medan du skriver
function noteSizeInfo(lines){if(!lines.length)return '';const d=noteDef(lines).deco[1],o=noteLayout(ctxOf(mk(4,4)),d);
  const px=o.s,w=px>=26?'stor':px>=19?'lagom':px>=15?'liten':'mycket liten';
  return 'Texten blir '+w+' på klockan ('+px+' px'+(o.cols===2?', två spalter':'')+').'+(px<19?' Kortare ord eller färre rader ger större text.':'');}
// Lappen är en och samma urtavla som skrivs över. Texten finns kvar i rutan, så du ändrar bara det som behövs.
const NOTE_ID=0x86B2F005,NOTELS='minklocka.lapp.v1';
(function fillNote(n){try{const t=localStorage.getItem(NOTELS);if(t!=null){$('txtNote').value=t;return;}
  if(!window.__galleryReady){if(n<60)setTimeout(()=>fillNote(n+1),300);return;}
  const old=MINE.find(m=>/^Lapp /.test(m.name)&&m.def&&m.def.deco&&m.def.deco.some(d=>d.k==='note'));if(old&&!$('txtNote').value)$('txtNote').value=old.def.deco.find(d=>d.k==='note').lines.join('\n');}catch(e){}})(0);
$('txtNote').addEventListener('input',()=>{try{localStorage.setItem(NOTELS,$('txtNote').value);}catch(e){}});
// ---------- påminnelser för lappens rader ----------
// Varje rad kan få en tid. Appen påminner på klockan (och i telefonen) då, även om appen är stängd.
const REMLS='minklocka.lapp.pam.v1',REMSHOW='minklocka.lapp.visatid.v1';
let REM=lsGet(REMLS,[]);if(!Array.isArray(REM))REM=[];
let remShow=lsGet(REMSHOW,true)!==false,remFor=null;
const noteLinesNow=()=>$('txtNote').value.split('\n').map(t=>t.trim()).filter(t=>t);
const remOf=t=>REM.find(r=>r.t===t);
function remFmt(at,short){const d=new Date(at),n=new Date(),hm=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  const same=d.toDateString()===n.toDateString(),tm=new Date(n);tm.setDate(n.getDate()+1);
  if(same)return short?hm:'idag '+hm;if(d.toDateString()===tm.toDateString())return short?'imorgon '+hm:'imorgon '+hm;
  return (short?'':['sön','mån','tis','ons','tors','fre','lör'][d.getDay()]+' ')+d.getDate()+'/'+(d.getMonth()+1)+' '+hm;}
function remSync(prune){
  // gamla påminnelser, och när lappen sparas även rader som inte längre finns, tas bort
  const lines=new Set(noteLinesNow()),now=Date.now();REM=REM.filter(r=>(!prune||lines.has(r.t))&&r.at>now-12*3600e3);lsSet(REMLS,REM);
  if(NATIVE&&NATIVE.setReminders)NATIVE.setReminders(JSON.stringify(REM.filter(r=>r.at>now).map(r=>({t:r.t,at:r.at}))));
}
function remRender(){
  const box=$('remList');if(!box)return;
  try{$('stNoteSize').textContent=noteSizeInfo(noteLinesNow().slice(0,24).map(t=>noteLine(t)));}catch(e){}box.innerHTML='';const now=Date.now();
  noteLinesNow().slice(0,24).forEach(t=>{const r=remOf(t),row=document.createElement('div');row.className='rr'+(r&&r.at<now?' past':'');
    const tx=document.createElement('span');tx.className='rt';tx.textContent=t;
    const b=document.createElement('button');b.className='rb'+(r?' on':'');b.textContent=r?'⏰ '+remFmt(r.at):'⏰ Påminn';b.onclick=()=>remAsk(t);
    row.appendChild(tx);row.appendChild(b);
    if(r){const x=document.createElement('button');x.className='rx';x.textContent='✕';x.title='Ta bort påminnelsen';x.onclick=()=>{REM=REM.filter(q=>q.t!==t);remSync();remRender();toast('Påminnelsen är borttagen');};row.appendChild(x);}
    box.appendChild(row);});
  $('stRem').textContent=!NATIVE?'Påminnelser fungerar bara i Android-appen Min klocka':(NATIVE.setReminders?'Tryck på ⏰ vid en rad för att bli påmind på klockan, när du vill':'Uppdatera appen för att få påminnelser (ladda ner nya appen under Aviseringar och sms)');
  [...$('segRemShow').children].forEach(b=>b.classList.toggle('on',(b.dataset.v==='1')===remShow));
}
function remAsk(t){
  remFor=t;const p=$('remPick'),r=remOf(t),d=r?new Date(r.at):new Date(Date.now()+3600e3);d.setSeconds(0,0);
  const loc=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16);p.value=loc;
  try{p.showPicker();}catch(e){p.style.pointerEvents='auto';p.focus();p.click();}
}
$('remPick').addEventListener('change',()=>{
  const v=$('remPick').value;if(!v||!remFor)return;const at=new Date(v).getTime();
  if(!(at>Date.now())){toast('Välj en tid som inte har passerat',true);return;}
  REM=REM.filter(q=>q.t!==remFor);REM.push({t:remFor,at:at});remSync();remRender();
  toast('Du blir påmind '+remFmt(at));log('Påminnelse: "'+remFor+'" '+remFmt(at));remFor=null;
});
$('segRemShow').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;remShow=b.dataset.v==='1';lsSet(REMSHOW,remShow);remRender();});
$('txtNote').addEventListener('input',()=>{clearTimeout(remRender._t);remRender._t=setTimeout(remRender,250);});
window.__mkRemFired=t=>{remRender();};
(function waitFill(n){if($('txtNote').value||n>70){remRender();return;}setTimeout(()=>waitFill(n+1),300);})(0);
setTimeout(()=>{remSync(false);remRender();},1500);
// Raden som den syns på lappen: med tiden efter om det är valt
// På lappen står datumet alltid ut ("15/10 14:30"), eftersom lappen inte ändras av sig själv när dagen byts
const remAbs=at=>{const d=new Date(at);return d.getDate()+'/'+(d.getMonth()+1)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
function noteLine(t){const r=remOf(t);return (remShow&&r&&r.at>Date.now()-3600e3?t.slice(0,24)+'  '+remAbs(r.at):t).slice(0,36);}
$('btnNote').addEventListener('click',()=>{
  remSync(true);remRender();
  const all=noteLinesNow(),lines=all.map(noteLine).slice(0,24);
  if(!lines.length){toast('Skriv något på lappen först',true);return;}
  if(all.length>24)toast('Bara de 24 första raderna får plats',true);
  try{localStorage.setItem(NOTELS,$('txtNote').value);}catch(e){}
  const had=MINE.some(m=>m.id===NOTE_ID);
  if(!addMine({id:NOTE_ID,name:('Lapp '+lines[0]).slice(0,18),def:noteDef(lines),c1:'#ffd84a',c2:'#f2a030',note:'Lapp: '+lines.join(', ').slice(0,60)},true))return;
  log((had?'Lappen uppdaterad: ':'Lapp skapad: ')+lines.length+' rader');
  if(connected&&!busy){toast(had?'Lappen är uppdaterad. Skickar till klockan…':'Lappen är skapad. Skickar till klockan…');setTimeout(()=>$('btnSend').click(),300);}
  else toast((had?'Lappen är uppdaterad':'Lappen är skapad')+'. Anslut klockan för att skicka den');});
function todayDef(d,cnt,sun){
  const deco=[{k:'text',txt:DAYS[d.getDay()],x:120,y:16,s:25,f:'pb',c:'#ffc83c',al:'c',tr:1},{k:'text',txt:d.getDate()+' '+MONTHS[d.getMonth()].toUpperCase()+'  V '+isoWeek(d),x:120,y:50,s:15,f:'pb',c:'#c9cee0',al:'c',tr:.5},
    {k:'line',x:30,y:162,x2:210,y2:162,c:'#ffffff',w:1,a:.2}];
  let y=172;const fit=t=>Math.max(11,Math.min(16,Math.floor(214/(t.length*.74))));
  if(sun){const t='SOL '+sun[0]+' TILL '+sun[1];deco.push({k:'text',txt:t,x:120,y:y,s:fit(t),f:'pb',c:'#ffe9a8',al:'c',tr:.5});y+=25;}
  if(cnt){deco.push({k:'text',txt:cnt,x:120,y:y,s:fit(cnt),f:'pb',c:'#7fe3b0',al:'c',tr:.5});y+=25;}
  const vy=Math.max(y+4,222);
  return {bg:{t:'grad',c:'#131a2e',c2:'#07090f',a:180},deco:deco,els:[{k:'time',x:120,y:76,s:68,f:'pb',c:'#ffffff'},{k:'steps',x:72,y:vy,s:24,f:'pb',c:'#ffffff',lab:'STEG'},{k:'battv',x:172,y:vy,s:24,f:'pb',c:'#ffffff',lab:'BATT'}]};
}
$('btnToday').addEventListener('click',()=>{
  const d=new Date(),name=$('txtCount').value.trim().slice(0,14),dv=$('datCount').value;let cnt='';
  if(name&&dv){const t=new Date(dv+'T00:00:00'),n=Math.round((t-new Date(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);
    cnt=n>1?n+' DAGAR TILL '+name.toUpperCase():n===1?'I MORGON: '+name.toUpperCase():n===0?'I DAG: '+name.toUpperCase():'';lsSet(CNTLS,{n:name,d:dv});}
  else if(name||dv){toast('Fyll i både namn och datum för nedräkningen',true);return;}
  const pl=lsGet(PLLS,null),sun=pl&&typeof pl.lat==='number'?sunTimes(pl.lat,pl.lon,d):null;
  addMine({id:0x86B2F002,name:'Dagens '+d.getDate()+'/'+(d.getMonth()+1),def:todayDef(d,cnt,sun),c1:'#ffc83c',c2:'#4ea1ff',note:'Gäller '+DAYS[d.getDay()].toLowerCase()+' '+d.getDate()+' '+MONTHS[d.getMonth()]+'. Skapa en ny i morgon.'});
  log('Dagens urtavla skapad'+(sun?', sol '+sun[0]+' till '+sun[1]:', utan soltider (hämta vädret en gång så sparas platsen)')+(cnt?', '+cnt:''));});
// IronSplit ligger under samma adress och lägger ut dagens eller nästa pass. Här blir det en urtavla att läsa av i gymmet.
function passData(){const p=lsGet('ironsplit.idag',null);return p&&typeof p.t==='string'&&Array.isArray(p.l)&&p.l.length?p:null;}
function syncPass(){const p=passData();$('blkPass').hidden=!p;if(p)$('stPass').textContent=(p.day?p.day+': ':'')+p.t+', '+p.l.length+' övningar';}
$('btnPass').addEventListener('click',()=>{
  const p=passData();if(!p){toast('Öppna IronSplit först',true);return;}
  const lines=p.l.slice(0,9).map(t=>{t=String(t);const m=t.match(/^(.*?)\s+(\d+)[×x](\d+)[–-](\d+)$/);
    const nm=(m?m[1]:t).replace(/ i maskin| i kabel( med rep)?|, smalt grepp|, högt drag|, brett grepp| över huvudet/g,'').trim();
    return m?nm.slice(0,19).trim()+' '+m[2]+'x'+m[3]+'-'+m[4]:nm.slice(0,28);});
  const def=noteDef(lines);def.bg={t:'solid',c:'#10131c'};def.deco[0].c='#1c2233';def.deco[1].c='#ffffff';def.els[0].c='#ffffff';
  addMine({id:0x86B2F004,name:('Pass '+p.t).slice(0,18),def:def,c1:'#7c6cf6',c2:'#2dd4bf',note:(p.day?p.day+': ':'')+p.t+'. Skapa en ny inför nästa pass.'});log('Urtavla av passet skapad: '+p.t+', '+lines.length+' rader');});
$('btnQR').addEventListener('click',()=>{
  const t=$('txtQR').value.trim();if(!t){toast('Skriv texten eller länken först',true);return;}
  try{qrMatrix(t);}catch(e){toast('Texten är för lång för en QR-kod här',true);return;}
  addMine({id:newId(),name:('QR '+t.replace(/^https?:\/\//,'')).slice(0,18),def:{bg:{t:'solid',c:'#ffffff'},deco:[{k:'qr',txt:t,x:10,y:8,size:220}],els:[{k:'time',x:120,y:240,s:32,f:'pb',c:'#111111'}]},c1:'#ffffff',c2:'#7c8cff',note:'QR-kod: '+t.slice(0,60)});
  log('QR-kod skapad ('+new TextEncoder().encode(t).length+' byte)');});

// ---------- skapa med AI: en beskrivning blir en bild, och bilden blir bakgrund i en egen urtavla ----------
// Bilden kommer från Pollinations, som är gratis och inte kräver konto. Tjänsten är inte vår, så allt här tål att den svarar fel eller inte alls.
const AIIMG='https://image.pollinations.ai/prompt/',AITXT='https://text.pollinations.ai/';
const AISTYLE={toon:'cute flat cartoon illustration, bold clean shapes, vivid colors, soft gradients',pixel:'16-bit pixel art game scene, crisp pixels',paint:'soft painted illustration, gentle light, rich colors',photo:'photorealistic, cinematic lighting, shallow depth of field'};
const AIPLACE={ruta:'main subject in the lower left, calm uncluttered area along the right side and the top',brickor:'main subject in the middle, calm uncluttered area at the top and at the bottom',list:'main subject in the lower middle, calm uncluttered area at the top'};
let aiStyle='toon',aiLay='ruta',aiBusy=false;
function openAI(){showTab('tools');setTimeout(()=>{const g=$('grpAI');if(g&&g.scrollIntoView)g.scrollIntoView({block:'start',behavior:'smooth'});try{$('txtAI').focus({preventScroll:true});}catch(e){}},80);}
$('segAIStyle').addEventListener('click',e=>{const b=e.target.closest('[data-y]');if(!b)return;aiStyle=b.dataset.y;qsa('button',$('segAIStyle')).forEach(x=>x.classList.toggle('on',x===b));});
$('segAILay').addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(!b)return;aiLay=b.dataset.l;qsa('button',$('segAILay')).forEach(x=>x.classList.toggle('on',x===b));});
async function aiFetch(url,ms,opt){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),ms);try{return await fetch(url,Object.assign({signal:ctl.signal},opt||{}));}finally{clearTimeout(t);}}
const aiWait=ms=>new Promise(r=>setTimeout(r,ms));
// Bildtjänsten förstår engelska bäst. Går översättningen inte används din text som den är.
async function aiEnglish(text){
  try{const r=await aiFetch(AITXT+encodeURIComponent('Translate this image description to English. Answer with only the translation, nothing else: '+text),12000);if(!r.ok)return text;
    const t=(await r.text()).trim().replace(/^["']|["']$/g,'');return t&&t.length<400&&!/^[{<]/.test(t)?t:text;}catch(e){return text;}
}
// Gör om en hämtad bild till klockans mått
async function aiFit(url){
  const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('Bilden gick inte att läsa'));i.src=url;});
  const cv=mk(DW,DH),c=ctxOf(cv),k=Math.max(DW/im.width,DH/im.height),w=im.width*k,h=im.height*k;c.imageSmoothingQuality='high';c.drawImage(im,(DW-w)/2,(DH-h)/2,w,h);return cv.toDataURL('image/jpeg',.9);
}
async function aiFitBlob(b){if(!/^image\//.test(b.type))throw new Error('Bildtjänsten gav ingen bild');const url=URL.createObjectURL(b);try{return await aiFit(url);}finally{URL.revokeObjectURL(url);}}
// Första tjänsten: Pollinations. Fel som betyder "inte nu" eller "inte gratis" märks med soft, så att reserven får försöka.
async function aiPollinations(prompt){
  const u=AIIMG+encodeURIComponent(prompt+', no text, no letters, no numbers, no clock, no watermark')+'?width=480&height=576&nologo=true&seed='+Math.floor(Math.random()*1e9);
  const soft=m=>{const e=new Error(m);e.soft=true;return e;};
  let r;try{r=await aiFetch(u,100000);}catch(e){throw soft(e&&e.name==='AbortError'?'Bildtjänsten svarade inte i tid':'Bildtjänsten gick inte att nå');}
  if(r.status===429)throw soft('Bildtjänsten vill att du väntar en stund');
  if(r.status===401||r.status===402||r.status===403)throw soft('Bildtjänsten tar betalt just nu (svar '+r.status+')');
  if(!r.ok)throw soft('Bildtjänsten svarade med fel '+r.status);
  return aiFitBlob(await r.blob());
}
// Reserven: AI Horde, där frivilliga lånar ut sina datorer. Gratis utan konto, men man står i kö.
const AIHORDE='https://aihorde.net/api/v2/generate/',AIHEAD={'Client-Agent':'min-klocka:1:github.com/cruzin4bruzinrl-code/min-klocka'};
async function aiHorde(prompt,say){
  const body={prompt:prompt+' ### text, letters, numbers, watermark, logo, clock, blurry',params:{width:512,height:576,steps:20,n:1,sampler_name:'k_euler_a',cfg_scale:7,karras:true},nsfw:false,censor_nsfw:true,r2:false,shared:false,slow_workers:true};
  let r;try{r=await aiFetch(AIHORDE+'async',25000,{method:'POST',headers:Object.assign({'Content-Type':'application/json','apikey':'0000000000'},AIHEAD),body:JSON.stringify(body)});}catch(e){throw new Error('Reservtjänsten gick inte att nå');}
  if(r.status===429)throw new Error('Reservtjänsten vill att du väntar en stund. Prova igen om en minut');
  if(!r.ok)throw new Error('Reservtjänsten svarade med fel '+r.status);
  let id;try{id=(await r.json()).id;}catch(e){}if(!id)throw new Error('Reservtjänsten gav inget kvitto');
  const t0=Date.now();
  for(;;){
    if(Date.now()-t0>AIHMAX){try{aiFetch(AIHORDE+'status/'+id,8000,{method:'DELETE',headers:AIHEAD}).catch(()=>{});}catch(e){}throw new Error('Kön var för lång just nu. Prova igen senare');}
    await aiWait(AIHPOLL);
    let c;try{const q=await aiFetch(AIHORDE+'check/'+id,15000,{headers:AIHEAD});if(!q.ok)continue;c=await q.json();}catch(e){continue;}
    if(c.faulted)throw new Error('Reservtjänsten misslyckades med bilden');
    if(c.is_possible===false)throw new Error('Ingen ritare är ledig hos reservtjänsten just nu');
    if(c.done)break;
    if(c.wait_time>AIHLONG){try{aiFetch(AIHORDE+'status/'+id,8000,{method:'DELETE',headers:AIHEAD}).catch(()=>{});}catch(e){}throw new Error('Kön hos reservtjänsten är ungefär '+Math.round(c.wait_time/60)+' minuter just nu, så jag avbröt');}
    say('Bilden står i kö hos reservtjänsten'+(c.queue_position>0?', plats '+c.queue_position:'')+(c.wait_time>0?', ungefär '+c.wait_time+' sekunder kvar':'')+'…');
  }
  let g;try{const q=await aiFetch(AIHORDE+'status/'+id,40000,{headers:AIHEAD});g=((await q.json()).generations||[])[0];}catch(e){throw new Error('Reservtjänsten gav ingen bild');}
  if(!g||!g.img)throw new Error('Reservtjänsten gav ingen bild');
  if(g.censored)throw new Error('Bilden stoppades av tjänstens filter. Prova en annan beskrivning');
  if(/^https?:/.test(g.img)){let b;try{b=await(await aiFetch(g.img,40000)).blob();}catch(e){throw new Error('Bilden gick inte att hämta');}return aiFitBlob(b);}
  return aiFit('data:image/webp;base64,'+g.img);
}
let AIHMAX=240000,AIHPOLL=4000,AIHLONG=150;
// Ger {src, via}. Säger den första tjänsten nej får reserven försöka.
async function aiPicture(prompt,say){
  try{return {src:await aiPollinations(prompt),via:'Pollinations'};}
  catch(e){if(!e.soft)throw e;log('Skapa med AI: '+e.message+'. Provar reservtjänsten.','info');say(e.message+'. Provar reservtjänsten, där man står i kö…');
    try{return {src:await aiHorde(prompt,say),via:'AI Horde'};}catch(e2){throw new Error(e.message+'. '+e2.message);}}
}
function aiDef(src,lay){
  const bg={t:'photo',src:src,dim:.08},P='#0b1020';
  if(lay==='brickor'){const b=BADGES(230,{a:.78});return {bg:bg,deco:[R(30,8,180,62,24,P,.42),...b.deco],els:[tm(120,12,52,'pb','#ffffff'),...b.els]};}
  if(lay==='list'){const b=BAR(246,{a:.78}),d=DATE(24,62);return {bg:bg,deco:[R(10,8,150,84,22,P,.42),...d.deco,...b.deco],els:[tm(84,14,40,'pb','#ffffff'),...d.els,...b.els]};}
  const s=STATS(144,92,{a:.7}),d=DATE(24,16);return {bg:bg,deco:[R(106,6,128,48,20,P,.42),R(12,8,74,32,16,P,.42),...d.deco,...s.deco],els:[tm(168,12,36,'pb','#ffffff'),...d.els,...s.els]};
}
// Gör urtavlan av en färdig bild, oavsett varifrån bilden kom
async function aiMake(src,text,via){
  const rec={id:newId(),name:('AI '+(text||'egen bild')).slice(0,18),def:aiDef(src,aiLay),c1:'#7c8cff',c2:'#ff5aa0',note:text?'Skapad med AI: '+text.slice(0,70):'Egen bild med värden ovanpå'};
  await ensurePhoto(rec.def);
  if(!addMine(rec))return false;log('Urtavla skapad ('+via+')'+(text?': '+text:''),'ok');return true;
}
const aiText=()=>$('txtAI').value.trim().replace(/\s+/g,' ');
// Samma beställning i ord, att klistra in hos en AI som du själv väljer
function aiOrder(text){return text+'. Style: '+AISTYLE[aiStyle]+'. Portrait format, taller than wide (5:6). Composition: '+AIPLACE[aiLay]+'. No text, no letters, no numbers and no clock in the picture.';}
$('btnAI').addEventListener('click',async()=>{
  if(aiBusy)return;const text=aiText();if(text.length<3){toast('Beskriv bilden först',true);return;}
  aiBusy=true;$('btnAI').disabled=true;const say=t=>{$('stAI').textContent=t;};
  try{say('Förbereder beskrivningen…');const en=await aiEnglish(text);
    say('Ritar bilden. Det brukar ta 10 till 40 sekunder…');
    const got=await aiPicture(en+', '+AISTYLE[aiStyle]+', vertical phone wallpaper, '+AIPLACE[aiLay],say);
    if(await aiMake(got.src,text,got.via))say('Klar. Urtavlan ligger under Mina. Tryck Skapa bilden igen för en ny variant.');
  }catch(e){say(e.message+'. Gör så här i stället: tryck Kopiera texten, låt en AI du själv väljer rita bilden, och tryck sedan Välj färdig bild.');toast('Det gick inte att skapa bilden',true);log('Skapa med AI: '+e.message,'bad');}
  aiBusy=false;$('btnAI').disabled=false;
});
$('btnAICopy').addEventListener('click',async()=>{
  const text=aiText();if(text.length<3){toast('Beskriv bilden först',true);return;}const t=aiOrder(text);
  try{await navigator.clipboard.writeText(t);toast('Beskrivningen är kopierad');$('stAI').textContent='Kopierad. Klistra in den hos till exempel Gemini eller Copilot, spara bilden och tryck Välj färdig bild.';}
  catch(e){if(NATIVE&&NATIVE.share)NATIVE.share(t);else toast('Kunde inte kopiera',true);}
});
$('fileAI').addEventListener('change',async ev=>{
  const f=ev.target.files&&ev.target.files[0];ev.target.value='';if(!f||aiBusy)return;
  aiBusy=true;const say=t=>{$('stAI').textContent=t;};
  try{say('Läser bilden…');const src=await aiFitBlob(f);
    if(await aiMake(src,aiText(),'egen bild'))say('Klar. Urtavlan ligger under Mina. Byt Var värdena ska stå och välj bilden igen om något skymmer.');
  }catch(e){say(e.message==='Bildtjänsten gav ingen bild'?'Filen är ingen bild':e.message);toast('Det gick inte att läsa bilden',true);}
  aiBusy=false;
});

// ---------- version, installation och anslutning utan att fråga ----------
let swReg=null;
$('btnUpd').addEventListener('click',async()=>{
  if(NATIVE&&NATIVE.checkUpdate){NATIVE.checkUpdate();log('Söker ny app på GitHub…');}
  try{const j=await (await fetch('version.json?t='+Date.now(),{cache:'no-store'})).json();
    if(j&&j.v>APPV){toast('Version '+j.v+' finns. Laddar om…');log('Ny version finns: '+j.v);try{if(swReg)await swReg.update();}catch(e){}setTimeout(()=>location.reload(),900);}
    else toast('Du har den senaste versionen');
  }catch(e){toast('Det gick inte att kolla just nu',true);log('Versionskoll: '+e.message,'bad');}
});
// Har webbläsaren redan fått lov att använda klockan ansluter sidan direkt, utan att fråga. Finns inte i alla versioner av Chrome.
async function autoConnect(){
  if(!navigator.bluetooth||!navigator.bluetooth.getDevices||connected||reconnBusy||window.__quick)return;
  try{const list=await navigator.bluetooth.getDevices(),dev=list.find(d=>/^TRIARENA/.test(d.name||''));if(!dev)return;
    log('Klockan är känd sedan förut. Försöker ansluta utan att fråga.');wantConn=true;reconnN=0;reconnBusy=true;
    try{await connectDevice(dev,true);reconnN=0;}catch(e){log('Det gick inte den här gången: '+e.message);try{dev.gatt.disconnect();}catch(_){}chW=null;pill('','Inte ansluten');watchState('');setConnected(false);wantConn=false;}
    reconnBusy=false;
  }catch(e){}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncPass();if(!document.hidden&&wantConn&&!connected&&device&&!reconnBusy&&!rescuing){reconnN=Math.min(reconnN,2);planReconnect();}
  if(!document.hidden&&sigMode&&!wakeL&&navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{wakeL=l;}).catch(()=>{});});
async function afterInit(){
  $('stVer').textContent=APPV+(NATIVE?' i appen'+(NATIVE.appBuild?', bygge '+NATIVE.appBuild():', gammal app'):'');syncPass();
  if(NATIVE){
    // Appen och sidan delar nyckeln, så att den bara behöver läggas in på ett ställe
    try{const nk=NATIVE.getKey();if(!pairKey()&&nk)storeKey(nk);else if(pairKey()&&!nk)NATIVE.setKey(pairKey());}catch(e){}
    $('btnConnectAll').hidden=true;$('btnConnectAll').style.display='none';
    window.__mkAuto=()=>{if(!connected&&!reconnBusy&&!rescuing&&!busy)autoConnect();};
  }
  keyState();
  const c=lsGet(CNTLS,null);if(c&&c.n&&c.d){$('txtCount').value=c.n;$('datCount').value=c.d;}
  const pl=lsGet(PLLS,null);if(pl&&pl.name&&pl.name!=='Här')$('txtOrt').value=pl.name;
  if(lastSel&&findDial(lastSel))pickDial(lastSel,true);
  await readHash();
  if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){try{swReg=await navigator.serviceWorker.register('sw.js');}catch(e){log('Kunde inte förbereda för användning utan nät: '+e.message);}}
  autoConnect();
}
