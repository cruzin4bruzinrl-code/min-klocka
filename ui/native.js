// ===== Riktig app: de inbyggda skärmarna (Klocka, Hälsa) visar det sidan vet. Sidan skickar bara siffror och en bild. =====
(function(){
  const N=window.MinKlockaNative;if(!N||!N.putHealth)return;
  document.documentElement.classList.add('native');
  // Stilen styrs av Android. Byts tyst, utan meddelande, och sparas inte som sidans egen.
  window.nativeTheme=function(t){const r=document.documentElement;if(r.dataset.theme===t)return;r.dataset.theme=t;r.style.removeProperty('--a1');r.style.removeProperty('--a2');
    try{markTheme();}catch(e){}if(typeof hlRender==='function')setTimeout(()=>hlRender(false),60);};
  try{const t=N.webTheme&&N.webTheme();if(t)nativeTheme(t);}catch(e){}
  // Exakt samma färger, typsnitt och former som Android-delen (sätts som variabler som vinner över sidans teman)
  window.nativeStyle=function(o){try{const r=document.documentElement.style;Object.keys(o).forEach(k=>r.setProperty('--'+k,o[k]));}catch(e){}};
  try{const t=N.webTokens&&N.webTokens();if(t)nativeStyle(JSON.parse(t));}catch(e){}
  // flik som visas, så att CSS kan dölja klockbilden där den inte hör hemma
  if(typeof showTab==='function'){const st=showTab;showTab=function(t){const r=st.apply(this,arguments);const c=document.documentElement.classList;['home','health','dials','tools','log'].forEach(x=>c.remove('nat-'+x));c.add('nat-'+t);return r;};}
  // ---------- Urtavlor i Android-delen: sidan ritar rutorna och skickar dem, Android visar dem ----------
  let dialsT=0;
  window.nativePushDials=function(){clearTimeout(dialsT);dialsT=setTimeout(async()=>{
    if(!N.putDials||typeof allDials!=='function')return;
    const t=nowT(),cv=document.createElement('canvas');cv.width=150;cv.height=179;const out=[],all=allDials();
    for(let i=0;i<all.length;i++){const d=all[i];let th='';
      try{if(paintFace(d,cv,t))th=cv.toDataURL('image/jpeg',.82);}catch(e){}
      out.push({gk:d.gk,name:d.name,desc:d.desc||'',kind:d.kind,fav:!!(typeof FAV!=='undefined'&&FAV[d.gk]),st:(typeof statusOf==='function'?statusOf(d):''),an:d.kind==='a'||!!(d.def&&d.def.els&&d.def.els.some(e=>e.k==='hands')),th:th});
      if(i%6===5)await new Promise(r=>setTimeout(r,0));}
    N.putDials(JSON.stringify(out));},600);};
  window.nativePick=function(gk){try{pickDial(gk);}catch(e){}};
  let lastSel='';
  setInterval(()=>{try{if(!N.putSel||typeof cur==='undefined'||!cur)return;const b=$('btnSend'),p=$('stProg');
    const st=JSON.stringify({gk:cur.gk,name:cur.name,desc:cur.desc||'',can:!b.disabled,btn:b.textContent,prog:p?p.textContent:'',fav:!!(typeof FAV!=='undefined'&&FAV[cur.gk]),edit:!$('btnEdit').disabled});
    if(st!==lastSel){lastSel=st;N.putSel(st);}}catch(e){}},500);
  // när sidan behöver visa något eget (redigeraren, ett blad, en fråga) visas den ovanpå Android-delen
  let lastOv=null;
  // (inte under skickning: då visar Android-delen förloppet själv)
  const ownUI=()=>{const t=document.getElementById('tour');return !!(document.body.classList.contains('editing')||document.body.classList.contains('hs-open')||(t&&t.offsetParent)||document.querySelector('#tsheet.on,.ob.on,.hl-sheet.on,#onb.on'));};
  setInterval(()=>{try{const ov=ownUI();if(ov!==lastOv){lastOv=ov;N.webOverlay&&N.webOverlay(ov);}}catch(e){}},300);
  // frågor ("Skicka ändå?", "Hur ser urtavlan ut?") visas som riktig Android-ruta
  if(N.putAsk){let lastAsk='';const sh=document.getElementById('shade');
    const pushAsk=()=>{try{let j='';if(sh&&!sh.hidden){const b=[...document.querySelectorAll('#shB [data-r]')].map(x=>({t:x.textContent,main:/\bcta\b/.test(x.className),bad:/\bbad\b/.test(x.className)}));
        j=JSON.stringify({t:$('shT').textContent,p:$('shP').textContent,b:b});}
      if(j!==lastAsk){lastAsk=j;N.putAsk(j);}}catch(e){}};
    if(sh){new MutationObserver(pushAsk).observe(sh,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true,characterData:true});pushAsk();}}
  if(typeof renderGrid==='function'){const rg=renderGrid;renderGrid=function(){const r=rg.apply(this,arguments);nativePushDials();return r;};}
  if(window.__galleryReady)nativePushDials();else{const w=setInterval(()=>{if(window.__galleryReady){clearInterval(w);nativePushDials();}},500);}
  // Hälsan hämtas när Hälsa öppnas, högst var tredje minut
  let lastSync=0;window.nativeHealthOpen=function(){if(Date.now()-lastSync<180000)return;lastSync=Date.now();try{hlSync(false);}catch(e){}};
  let last='';
  function health(){
    try{
      const tk=hymd(new Date()),t=HL.days[tk]||{},g=goals();
      const hours=new Array(24).fill(0);
      if(t.steps){for(let h=0;h<24;h++)hours[h]=Math.max(0,t.steps[h]-(h?t.steps[h-1]:0));}
      const week=[],days=[];
      for(let i=6;i>=0;i--){const d=hdayAgo(i),v=hlTotal(HL.days[hymd(d)]);week.push(v==null?-1:v);days.push(i===0?'Idag':HWD[d.getDay()]);}
      const hr=(t.hr||[]).map(r=>r[2]);
      let st=hlTotal(t);
      // stegen som klockan skickar direkt när du går, så att appen inte står still mellan hämtningarna
      const ls=window.liveSteps;if(ls&&ls.d===new Date().toDateString()&&ls.v>(st||0)){const add=ls.v-(st||0);hours[new Date().getHours()]+=add;st=ls.v;}
      const o={age:g.age||0,steps:st==null?-1:st,pulse:hr.length?hr[hr.length-1]:-1,goal:g.steps||8000,hours:hours,week:week,days:days,hr:hr};
      const s=JSON.stringify(o);if(s!==last){last=s;N.putHealth(s);}
    }catch(e){}
  }
  let lastDial='';
  function dial(){
    try{
      if(!cur)return;
      const c=$('faceA'),d=$('faceB');const v=faceFlip?d:c;   // den som just tonades in
      const url=v.toDataURL('image/png');
      const key=cur.gk+url.length;if(key===lastDial)return;lastDial=key;
      N.putDial(cur.name||'',url);
    }catch(e){}
  }
  if(typeof showFace==='function'){const sf=showFace;showFace=function(){const r=sf.apply(this,arguments);setTimeout(dial,700);return r;};}
  if(typeof hlRender==='function'){const hr=hlRender;hlRender=function(){const r=hr.apply(this,arguments);health();return r;};}
  setInterval(()=>{health();dial();},5000);
  setTimeout(()=>{health();dial();},1500);
})();

// Laddprickar: när en kort statustext slutar med … visas tre prickar som flyter efter den
(function(){
  const want=el=>{if(!el||el.nodeType!==1||el.closest('.gdots'))return false;const t=(el.textContent||'').trim();return t.length>1&&t.length<90&&/…$/.test(t);};
  const fix=el=>{if(!el||el.nodeType!==1||el.tagName==='SCRIPT'||el.tagName==='STYLE'||el.tagName==='BUTTON')return;const d=el.querySelector(':scope>.gdots');
    if(want(el)&&![...el.children].some(c=>!c.classList.contains('gdots'))){if(!d){const s=document.createElement('span');s.className='gdots';s.setAttribute('aria-hidden','true');s.innerHTML='<i></i><i></i><i></i>';el.appendChild(s);}}
    else if(d)d.remove();};
  const mo=new MutationObserver(ms=>{for(const m of ms){let el=m.type==='characterData'?m.target.parentElement:m.target;if(el&&el.classList&&el.classList.contains('gdots'))continue;fix(el);}});
  const go=()=>{mo.observe(document.body,{subtree:true,childList:true,characterData:true});document.querySelectorAll('.prog,[id^="st"]').forEach(fix);};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);
})();

// Tripo-prickar: medan man väntar på sitt verk byggs klockan upp i 3D av svävande prickar
(function(){
  let P=null;
  function cloud(){if(P)return P;P=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    const add=(x,y,z)=>{let u,v,w;do{u=r()*2-1;v=r()*2-1;w=r()*2-1;}while(u*u+v*v+w*w>1);P.push([x,y,z,u*1.7,v*1.7,w*1.7,r()*.45,r()*6.28]);};
    const hw=.5,hh=.6,rad=.16,ins=(x,y)=>{const dx=Math.max(Math.abs(x)-(hw-rad),0),dy=Math.max(Math.abs(y)-(hh-rad),0);return dx*dx+dy*dy<=rad*rad;};
    for(let y=-hh;y<=hh;y+=.055)for(let x=-hw;x<=hw;x+=.055)if(ins(x,y))add(x,y,.11);
    for(let i=0;i<150;i++){const t=i/150*Math.PI*2;let x=Math.max(-hw,Math.min(hw,Math.cos(t)*hw*1.4)),y=Math.max(-hh,Math.min(hh,Math.sin(t)*hh*1.4));const k=ins(x,y)?1:.97;add(x*k,y*k,-.11);add(x*k,y*k,0);}
    for(const sg of[-1,1])for(let t=0;t<=1;t+=.09)for(let x=-.31;x<=.31;x+=.07)add(x,sg*(hh+t*.55),-.05-t*t*.45);
    for(let i=0;i<14;i++){const t=i/14*Math.PI*2;add(hw+.05,-.12+Math.cos(t)*.07,Math.sin(t)*.07);}
    return P;}
  const C=[[66,133,244],[155,114,203],[217,101,112]];
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
  window.TripoCloud=function(host){
    const cv=document.createElement('canvas');cv.className='tripo';cv.setAttribute('aria-label','Klockan byggs upp av prickar');cv.setAttribute('role','img');host.appendChild(cv);
    const o={cv,p:null,shown:0,t0:performance.now(),stop:false};
    const dpr=Math.min(2,window.devicePixelRatio||1);
    function fr(now){if(o.stop)return;const W=cv.clientWidth||180,H=cv.clientHeight||180;if(cv.width!==W*dpr){cv.width=W*dpr;cv.height=H*dpr;}
      const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);const t=(now-o.t0)/1000;
      const tgt=o.p==null?Math.min(.92,t/7)+Math.sin(t*1.3)*.04:o.p;o.shown+=(tgt-o.shown)*.08;const p=o.shown;
      const cx=W/2,cy=H/2,sc=Math.min(W,H)*.42,yaw=Math.sin(t*.55)*.7,pit=.28+Math.sin(t*.37)*.08,cyw=Math.cos(yaw),syw=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit);
      const gr=g.createRadialGradient(cx,cy,0,cx,cy,sc*1.5);gr.addColorStop(0,'rgba(155,114,203,'+(.3*p+.08)+')');gr.addColorStop(1,'rgba(155,114,203,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
      for(const q of cloud()){let e=Math.max(0,Math.min(1,(p-q[6])/.55));e=e*e*(3-2*e);const dr=(1-e)*.06+.008;
        const x=q[3]+(q[0]-q[3])*e+Math.sin(t*1.7+q[7])*dr,y=q[4]+(q[1]-q[4])*e+Math.cos(t*1.3+q[7])*dr,z=q[5]+(q[2]-q[5])*e;
        const x1=x*cyw+z*syw,z1=-x*syw+z*cyw,y2=y*cp-z1*sp,z2=y*sp+z1*cp,f=3.2/(3.2+z2),px=cx+x1*sc*f,py=cy+y2*sc*f;
        const k=Math.max(0,Math.min(1,(q[1]+.9)/1.8)),c=k<.5?mix(C[0],C[1],k*2):mix(C[1],C[2],(k-.5)*2),near=Math.max(.25,Math.min(1,(1.2-z2)/2.4)),rad=(1.1+1.6*near)*(.7+.3*e);
        g.fillStyle='rgba('+c+','+(.18*(.4+.6*e))+')';g.beginPath();g.arc(px,py,rad*2.2,0,7);g.fill();
        g.fillStyle='rgba('+c+','+(.45+.55*near)+')';g.beginPath();g.arc(px,py,rad,0,7);g.fill();}
      requestAnimationFrame(fr);}
    requestAnimationFrame(fr);return o;};
  // Visas av sig själv när en bild ritas av AI eller en urtavla skickas
  const watch=[['stAI',t=>/^Ritar bilden/.test(t)?null:false],['stProg',t=>/^(Förbereder|Skickar|Väntar)/.test(t)?((m=>m?+m[1]/100:0)(t.match(/(\d{1,3}) ?%/))):false]];
  const live={};
  function upd(){for(const [id,f] of watch){const el=document.getElementById(id);if(!el)continue;const v=f((el.textContent||'').trim());
    if(v===false){if(live[id]){const o=live[id];const gc=el.closest('.glass');if(gc)gc.classList.remove('gglow');o.box.classList.add('out');setTimeout(()=>{o.stop=true;o.box.remove();},400);delete live[id];}continue;}
    if(!live[id]){const box=document.createElement('div');box.className='tripo-box';el.parentNode.insertBefore(box,el);const o=TripoCloud(box);o.box=box;live[id]=o;const gc=el.closest('.glass');if(gc)gc.classList.add('gglow');}
    live[id].p=v;}}
  const mo=new MutationObserver(upd);
  const go=()=>{['stAI','stProg'].forEach(id=>{const el=document.getElementById(id);if(el)mo.observe(el,{childList:true,characterData:true,subtree:true});});};
  if(document.readyState!=='loading')go();else document.addEventListener('DOMContentLoaded',go);
})();

// Gemini: samma rubrik som Android-delen (hälsning och stor skimrande titel) överst på Verktyg och Mer
(function(){
  const greet=()=>{const h=new Date().getHours();return h>=5&&h<=9?'God morgon':h>=10&&h<=17?'Hej':h>=18&&h<=22?'God kväll':'God natt';};
  function put(){[['view-tools','Verktyg'],['view-log','Mer']].forEach(([id,t])=>{const v=document.getElementById(id);if(!v)return;let h=v.querySelector(':scope>.ghead');
    if(!h){h=document.createElement('div');h.className='ghead';h.innerHTML='<small></small><h1 class="gshim"></h1>';v.insertBefore(h,v.firstChild);}
    h.querySelector('small').textContent=greet();h.querySelector('h1').textContent=t;});}
  if(document.readyState!=='loading')put();else document.addEventListener('DOMContentLoaded',put);
  [400,1200,3000].forEach(ms=>setTimeout(put,ms));setInterval(put,60000);
})();

// Lappen: Klocka-skärmen (3D) visar och ändrar samma lapp som Verktyg. Android skickar ändringarna hit.
(function(){
  const N=window.MinKlockaNative;if(!N||!N.putNote)return;
  let last='';
  const state=()=>JSON.stringify({text:$('txtNote').value,rem:REM.filter(r=>r.at>Date.now()-3600e3),show:remShow});
  const push=()=>{try{const s=state();if(s!==last){last=s;N.putNote(s);}}catch(e){}};
  setTimeout(push,800);setInterval(push,1500);
  window.nativeNoteSet=function(o,send){try{
    $('txtNote').value=String(o.text||'').slice(0,800);
    try{localStorage.setItem(NOTELS,$('txtNote').value);}catch(e){}
    if(Array.isArray(o.rem))REM=o.rem.filter(r=>r&&typeof r.t==='string'&&+r.at>0).map(r=>({t:r.t,at:+r.at}));
    remSync(false);remRender();push();
    if(typeof notePrev==='function')notePrev();
    if(send)$('btnNote').click();
  }catch(e){log('Lappen från Klocka gick inte att spara: '+e.message);}};
})();
