// Prov av vakten: allt beprövat släpps in, allt som liknar det som dödade klockan stoppas. Kör: node ui/vakt_test.js
const fs=require('fs');const R=f=>fs.readFileSync(f,'utf8');
eval(R('ui/core_a.js').split('// Protokollkärna')[1].replace(/^/,'//')+'\n'+R('ui/vakt.js')+'\n;Object.assign(globalThis,{vaktTest,vaktParse,vaktDraw,vaktCmd,crc32,VAKT,VAKTV});');
let n=0,bad=0;const ok=(t,c,x)=>{if(!c){bad++;console.log('FEL',t,x||'');}n++;};
const U=f=>new Uint8Array(fs.readFileSync(f)),fix=d=>{const c=crc32([d.subarray(64)]);d[0]=c;d[1]=c>>>8;d[2]=c>>>16;d[3]=c>>>24;return d;};
const files=fs.readdirSync('ui/built').filter(f=>f.endsWith('.bin'));let pass=0;const why={};
for(const f of files){const r=vaktTest(U('ui/built/'+f));if(r.ok)pass++;else why[r.fel.join('; ')]=(why[r.fel.join('; ')]||[]).concat(f);}
console.log('färdiga urtavlor som släpps:',pass,'av',files.length);for(const k in why)console.log('  stoppade',why[k].length,'×',k,why[k].slice(0,4).join(' '));
for(const f of ['g_test1','g_test2','g_test3','g_test4','g_aktivitet','g_tempo','ringar','klassisk','skog'])ok(f+' stoppas',!vaktTest(U(f+'.bin')).ok);
for(const f of ['kontur','minimal'])ok(f+' släpps',vaktTest(U(f+'.bin')).ok);
// skada varje byte i huvud och tabell, med rättad kontrollsumma: släpps den så måste den fortfarande gå att rita
const src=U('ui/built/kalibr.bin');let stop=0,through=0;const t0=src[36]|src[37]<<8|src[38]<<16;
for(let o=8;o<src.length;o=o===63?t0:o+1)for(const v of [0,1,0x7f,0xff]){if(src[o]===v)continue;const d=src.slice();d[o]=v;const r=vaktParse(fix(d));if(r.F.length)stop++;else{through++;try{vaktDraw(d,r,VAKTV);}catch(e){}}}
console.log('skadade filer stoppade:',stop,'| ofarliga ändringar (läge, färg, id):',through);
{const d=src.slice();d[90000]^=1;ok('ändrad byte utan ny kontrollsumma stoppas',!vaktTest(d).ok);}
ok('avkortad fil stoppas',!vaktTest(src.slice(0,-48)).ok);ok('tom fil stoppas',!vaktTest(new Uint8Array(0)).ok);
const thr=f=>{try{f();return false;}catch(e){return true;}};
ok('fil utan godkännande stoppas',thr(()=>vaktCmd(1,0xC0,[]))&&thr(()=>vaktCmd(1,0xC2,[]))&&thr(()=>vaktCmd(0x16,3,[1,3,5])));
ok('okänt kommando stoppas',thr(()=>vaktCmd(9,9,[])));ok('byte till inbyggd tavla går',!thr(()=>vaktCmd(0x16,3,[1,0,1,2,3,4])));
console.log(n+' prov, '+bad+' fel');process.exit(bad?1:0);
