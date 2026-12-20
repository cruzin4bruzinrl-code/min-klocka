// ================= Provtavlor: hittar klockans förloppsbilder (dec 2026) =================
// Klockans egna urtavlor visar steg, kalorier, distans och puls som bågar som fylls. Vi vet bara typnumret för batteriets bilder (1).
// Hypotes: de jämna typerna före sifferfälten är förloppsbilder (8 kalorier, 10 distans, 14 puls, 18 steg ...).
// Varje provbild är en ring med sitt nummer. Den bild klockan väljer visar vilken typ det är och hur den räknar.
(function(){
const TYPES=[2,4,6,8,10,12,14,16,18];
const rr=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
P2BG.prov_alla=c=>{c.fillStyle='#07090d';c.fillRect(0,0,240,286);c.font='700 11px PoppinsApp';c.fillStyle='#8fa3b8';c.textAlign='center';
  TYPES.forEach((t,i)=>{const x=40+(i%3)*80,y=18+Math.floor(i/3)*90;rr(c,x-36,y-6,72,80,12,'#10151c');c.fillStyle='#8fa3b8';c.fillText('typ '+t,x,y+70);});};
const out=[];
// Omgång 2: typ 2 visade bild 1 på klockan, typ 4–18 ritade ingenting. Nu provas högre nummer, nio per tavla.
const SETS=[['B',[23,24,28,29,30,31,32,34,35]],['C',[36,37,38,39,40,41,43,44,45]],['D',[46,47,49,50,51,52,53,54,55]]];
const COLS=['#39ff88','#ffb020','#2ef2ff','#ff5d8f','#b48cff','#c6ff3d','#ff8a3c','#5aa9ff','#ffd23f'];
SETS.forEach(([n,ts])=>{P2BG['prov_'+n]=c=>{c.fillStyle='#07090d';c.fillRect(0,0,240,286);c.font='700 11px PoppinsApp';c.textAlign='center';
    ts.forEach((t,i)=>{const x=40+(i%3)*80,y=18+Math.floor(i/3)*90;rr(c,x-36,y-6,72,80,12,'#10151c');c.fillStyle='#8fa3b8';c.fillText('typ '+t,x,y+70);});};
  out.push({key:'prov_'+n,name:'Prov '+n+': typ '+ts[0]+'–'+ts[8],desc:'Nio provrutor för typerna '+ts.join(', ')+'. Fota klockan och skicka bilden.',c1:'#39ff88',c2:'#07090d',
    def:{bg:{t:'p2',id:'prov_'+n},els:ts.map((t,i)=>({k:'probe',t,x:40+(i%3)*80,y:18+Math.floor(i/3)*90,s:26,n:10,plain:1,c:COLS[i]}))}});});
// Omgång 3: inga egna typer svarade. Nu provas sifferfältens egna typer som bildserier, med olika stil och antal bilder.
const VT=[1,17,13,7,9,48,5,3,11];
[['E','stil 1, 10 bilder',1,10],['F','stil 3, 10 bilder',3,10],['G','stil 1, 11 bilder',1,11],['H','stil 0, 10 bilder',0,10]].forEach(([n,lab,st,cnt])=>{
  P2BG['prov_'+n]=c=>{c.fillStyle='#07090d';c.fillRect(0,0,240,286);c.font='700 11px PoppinsApp';c.textAlign='center';
    VT.forEach((t,i)=>{const x=40+(i%3)*80,y=18+Math.floor(i/3)*90;rr(c,x-36,y-6,72,80,12,'#10151c');c.fillStyle='#8fa3b8';c.fillText('typ '+t,x,y+70);});};
  out.push({key:'prov_'+n,name:'Prov '+n+': '+lab,desc:'Sifferfältens typer (1 batteri, 17 steg, 13 puls, 7 kcal, 9 km, 48, 5 dag, 3, 11) som bildserier med '+lab+'.',c1:'#39ff88',c2:'#07090d',
    def:{bg:{t:'p2',id:'prov_'+n},els:VT.map((t,i)=>({k:'probe',t,x:40+(i%3)*80,y:18+Math.floor(i/3)*90,s:26,n:cnt,plain:1,st,c:COLS[i]}))}});});
out.push({key:'prov_alla',name:'Prov A: typ 2–18',desc:'Nio provringar, en för varje okänd typ. Skicka och fota klockan. Siffran i varje ring visar vilken bild klockan valde.',
  c1:'#39ff88',c2:'#07090d',def:{bg:{t:'p2',id:'prov_alla'},els:TYPES.map((t,i)=>({k:'probe',t,x:40+(i%3)*80,y:18+Math.floor(i/3)*90,s:26,n:10,plain:1,c:['#39ff88','#ffb020','#2ef2ff','#ff5d8f','#b48cff','#c6ff3d','#ff8a3c','#5aa9ff','#ffd23f'][i]}))}});
TYPES.forEach(t=>{P2BG['prov_'+t]=c=>{c.fillStyle='#07090d';c.fillRect(0,0,240,286);c.font='700 16px PoppinsApp';c.fillStyle='#8fa3b8';c.textAlign='center';c.fillText('TYP '+t,120,274);};
  out.push({key:'prov_'+t,name:'Prov: typ '+t,desc:'En stor provring för typ '+t+' och tiden. Om tavlan inte syns på klockan stöder den inte typ '+t+'.',c1:'#39ff88',c2:'#07090d',
    def:{bg:{t:'p2',id:'prov_'+t},els:[tm(120,14,46,'pb','#ffffff'),{k:'probe',t,x:120,y:110,s:70,n:10,c:'#39ff88'}]}});});
out.forEach((d,i)=>{d.ord=i;Object.assign(d,{top:1,exp:1,fresh:2});d.kind='d';d.id=0x86B10500+i;d.tested=false;d.live=false;d.toon=false;d.sport=false;d.ren=false;});
DIGITAL.unshift(...out);
window.PROV=out;
})();
