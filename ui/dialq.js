// ===== TILLFÄLLIGT PROV: fråga klockan vilka urtavlor den har. Bara läsning, ändrar inget. Tas bort efter provet. =====
(function(){
  const row=document.getElementById('btnCopyRes');if(!row)return;
  const b=document.createElement('button');b.className='soft glass';b.id='btnDialQ';b.textContent='Prov: fråga klockan om urtavlor';b.style.marginTop='10px';b.style.width='100%';
  row.parentNode.after(b);
  const asks=[['Vilken urtavla visas (ny form)',0x16,0x01,[1,0]],['Urtavlor i klockan (ny form)',0x16,0x01,[1,1]],['Vad klockan stöder (ny form)',0x16,0x01,[1,2]],
    ['Vilken urtavla visas (gammal form)',0x16,0x01,[0,0]],['Urtavlor i klockan (gammal form)',0x16,0x01,[0,1]],['Vad klockan stöder (gammal form)',0x16,0x01,[0,2]],
    ['Inbyggda urtavlor',0x04,0x4F,[]]];
  b.addEventListener('click',async()=>{
    if(typeof connected==='undefined'||!connected){toast('Anslut klockan först',true);return;}
    if(busy){toast('Vänta tills klockan är ledig',true);return;}
    busy=true;b.disabled=true;const got=[];const hf=handleFrame;
    handleFrame=function(f){try{const c=f[8];if(c===0x16||c===0x04)got.push(f);}catch(e){}return hf.apply(this,arguments);};
    log('PROV urtavlor: startar (bara frågor, inget ändras)');
    try{
      for(const [t,c,k,d] of asks){got.length=0;
        try{await send(c,k,d);}catch(e){log('PROV '+t+': kunde inte skicka: '+e.message,'bad');continue;}
        await new Promise(r=>setTimeout(r,2500));
        if(!got.length)log('PROV '+t+': inget svar');
        got.forEach(f=>log('PROV '+t+': svar '+f[8].toString(16)+'/'+f[10].toString(16)+'  '+hex(f.slice(13),120)));
      }
    }finally{handleFrame=hf;busy=false;b.disabled=false;$('btnSend').disabled=!connected;}
    log('PROV urtavlor: klart. Kopiera loggen och skicka den.','ok');toast('Klart. Kopiera loggen och skicka den');
  });
})();
