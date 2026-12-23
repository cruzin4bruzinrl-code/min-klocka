// Vakten i den färdiga sidan, mot låtsasklockan: lås, spärr och alla galleriets urtavlor genom simulatorn.
const { chromium } = require('playwright'); const fs=require('fs'),http=require('http'),path=require('path');
const src=fs.readFileSync('ui/e2e.js','utf8');const fake=eval('('+src.slice(src.indexOf('function fake(){'),src.indexOf('(async()=>{')).trim().replace(/^function fake\(\)/,'function()')+')');
const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';fs.readFile(path.join('dist',f),(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d);});});
let bad=0;const ok=(n,c,x)=>{if(!c)bad++;console.log((c?'ok   ':'FEL  ')+n+(x!==undefined?'  → '+x:''));};
(async()=>{
  await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({executablePath:'/opt/pw-browsers/chromium'}).catch(()=>chromium.launch());
  const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  let got=[];await p.exposeFunction('__report',s=>got.push(Buffer.from(s,'base64')));
  await p.addInitScript(()=>{window.__quick=true;window.__lock=true;try{localStorage.setItem('minklocka.start.v2','true');}catch(e){}});await p.addInitScript(fake);
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__galleryReady===true,null,{timeout:60000});
  const r=await p.evaluate(async()=>{await document.fonts.ready;const o={pass:[],stop:{},ms:0};for(const d of allDials()){if(!d.def)continue;pickDial(d.gk,true);let t;try{const by=await dialBytes();const t0=performance.now();t=vaktTest(by);o.ms=Math.max(o.ms,performance.now()-t0);}catch(e){t={ok:false,fel:['bygge: '+e.message]};}
    if(t.ok)o.pass.push(d.key);else(o.stop[t.fel[0]]=o.stop[t.fel[0]]||[]).push(d.key);}return o;});
  console.log('godkända',r.pass.length,'| längsta prov',Math.round(r.ms),'ms');for(const k in r.stop)console.log('  stoppade',r.stop[k].length,k,r.stop[k].slice(0,6).join(' '));
  ok('inga prov- eller galleritavlor finns kvar',await p.evaluate(()=>!allDials().some(d=>/^(g_|prov_|ringar)/.test(d.key||''))));
  await p.evaluate(()=>$('btnConnect').click());await p.waitForFunction(()=>document.getElementById('stConn').textContent==='Ansluten'&&!busy,null,{timeout:40000});await p.waitForTimeout(3000);
  const go=async(gk,ans)=>{got=[];await p.evaluate(([g])=>{pickDial(g,true);window.__sent.length=0;window.__p=sendFlow();},[gk]);
    const t=[];for(let i=0;i<120;i++){await p.waitForTimeout(100);const s=await p.evaluate(()=>$('shade').hidden?null:$('shT').textContent);if(s){t.push(s);await p.evaluate(a=>{const q=[...document.querySelectorAll('#shB [data-r]')];(q.find(x=>x.dataset.r===a)||q[0]).click();},ans);}else if(!(await p.evaluate(()=>busy)))break;}
    return {t,c1:await p.evaluate(()=>window.__sent.filter(s=>/^(1\/|16\/3)/.test(s)).length)};};
  let g=await go('d:kalibr','');ok('låst klocka: inget skickas',got.length===0&&g.c1===0,g.t.join('|'));
  g=await go('d:kalibr','open');ok('upplåst: kontrollerad urtavla skickas',got.length===1,g.t.join('|'));
  g=await go('d:kalibr','');ok('låset frågar inte igen',got.length===1&&!g.t.length);
  const wk=r.stop[Object.keys(r.stop).find(k=>/Veckodag/.test(k))][0];g=await go('d:'+wk,'open');ok('veckodag stoppas helt',got.length===0&&g.c1===0,g.t.join('|'));
  for(const f of ['g_test1','g_test2','g_test3','g_test4','g_aktivitet','g_tempo','ringar']){const b64=fs.readFileSync(f+'.bin').toString('base64');got=[];
    const s=await p.evaluate(async b=>{window.__sent.length=0;cur={gk:'f:x',kind:'f',name:'fil',bytes:b64ToBytes(b)};const q=sendCurrent();for(let i=0;i<40&&$('shade').hidden;i++)await pause(50);const e=document.querySelector('#shB [data-r]');if(e)e.click();await q;return window.__sent.filter(x=>/^(1\/|16\/3)/.test(x)).length;},b64);
    ok(f+' når aldrig klockan',got.length===0&&s===0);}
  await p.evaluate(()=>{try{localStorage.setItem('minklocka.nyckel.v1','ba20001200b7ef01830001000dc1a2a3a4a5a6c1b2b3b4b5b600');}catch(e){}});
  g=await go('d:kalibr','');ok('ny klocka (annan nyckel) är låst igen',got.length===0&&g.c1===0,g.t.join('|'));
  ok('inga sidfel',errs.length===0,errs.join());await b.close();srv.close();process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
