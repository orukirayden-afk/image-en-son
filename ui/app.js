const $=id=>document.getElementById(id),vue=$("vue"),g=vue.getContext("2d",{willReadFrequently:true}),SR=44100;
let img=null,son=null,ctx=null,src=null,debut=0;
function exemple(){const c=document.createElement("canvas");c.width=720;c.height=360;const x=c.getContext("2d");
x.fillStyle="#000";x.fillRect(0,0,720,360);x.lineWidth=9;x.lineCap="round";
x.strokeStyle="#ffd166";x.beginPath();for(let i=20;i<700;i+=4)x.lineTo(i,190+90*Math.sin(i/65));x.stroke();
x.strokeStyle="#4cc9f0";x.beginPath();x.moveTo(40,330);x.lineTo(680,40);x.stroke();
x.fillStyle="#f72585";[[140,80],[330,300],[520,250],[630,150]].forEach(p=>{x.beginPath();x.arc(p[0],p[1],18,0,7);x.fill()});return c}
function dessiner(){const w=720,h=Math.max(120,Math.min(720,Math.round(w*img.height/img.width)));vue.width=w;vue.height=h;g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h)}
function stop(){if(src){src.onended=null;src.stop();src=null}$("jouer").textContent="▶ Écouter";$("tete").style.left="0"}
function change(){stop();son=null;$("etat").textContent=""}
function synthese(){
 const penta=$("style").value==="penta",N=penta?26:96,dur=+$("duree").value,C=Math.round(dur*25),mode=$("inv").value,inv=mode==="1",t=$("timbre").value;
 const c=document.createElement("canvas");c.width=C;c.height=N;const x=c.getContext("2d");x.drawImage(vue,0,0,C,N);const d=x.getImageData(0,0,C,N).data;
 let fond=null;if(mode==="2"){const med=k=>{const v=[];for(let o=k;o<d.length;o+=4)v.push(d[o]);v.sort((a,b)=>a-b);return v[v.length>>1]};fond=[med(0),med(1),med(2)]}
 const len=dur*SR,L=new Float32Array(len),R=new Float32Array(len),pas=len/C;
 const table=new Float32Array(4096).map((_,i)=>{const p=i/4096*2*Math.PI;return t==="orgue"?(Math.sin(p)+.5*Math.sin(2*p)+.25*Math.sin(4*p))/1.5:t==="retro"?(p<Math.PI?.6:-.6):Math.sin(p)});
 for(let r=0;r<N;r++){
  const k=N-1-r,f=penta?110*Math.pow(2,Math.floor(k/5)+[0,2,4,7,9][k%5]/12):100*Math.pow(60,k/(N-1));
  const aL=new Float32Array(C+2),aR=new Float32Array(C+2);let actif=false;
  for(let i=0;i<C;i++){const o=(r*C+i)*4,R_=d[o]/255,V=d[o+1]/255,B=d[o+2]/255;
   let l=Math.max(R_,V,B);if(inv)l=1-(.3*R_+.6*V+.1*B);
   if(fond)l=Math.max(0,Math.min(1,(Math.hypot(R_-fond[0]/255,V-fond[1]/255,B-fond[2]/255)-.18)/.4));
   l=l<.12?0:l*l*Math.pow(220/f,.3);
   const pan=.5+(B-R_)*.35;aL[i+1]=l*Math.cos(pan*Math.PI/2);aR[i+1]=l*Math.sin(pan*Math.PI/2);if(l)actif=true}
  if(!actif)continue;
  let ph=Math.random()*4096;const inc=f*4096/SR;
  for(let n=0;n<len;n++){const u=n/pas+.5,i=u|0,m=u-i,s=table[ph|0];ph+=inc;if(ph>=4096)ph-=4096;
   L[n]+=s*(aL[i]+(aL[i+1]-aL[i])*m);R[n]+=s*(aR[i]+(aR[i+1]-aR[i])*m)}
 }
 let max=0;for(let n=0;n<len;n++)max=Math.max(max,Math.abs(L[n]),Math.abs(R[n]));
 if(max){const k=.9/max,fd=SR*.02;for(let n=0;n<len;n++){const e=k*Math.min(1,n/fd,(len-n)/fd);L[n]*=e;R[n]*=e}}
 return{L,R,dur,vide:!max}
}
function preparer(suite){if(son)return suite();$("etat").textContent="Calcul du son…";setTimeout(()=>{son=synthese();$("etat").textContent=son.vide?"Aucune zone ne sonne : changez « Zones qui sonnent ».":"";suite()},30)}
$("jouer").onclick=()=>{if(src)return stop();ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();ctx.resume();
 preparer(()=>{stop();const b=ctx.createBuffer(2,son.L.length,SR);b.getChannelData(0).set(son.L);b.getChannelData(1).set(son.R);
 src=ctx.createBufferSource();src.buffer=b;src.connect(ctx.destination);src.onended=stop;src.start();debut=ctx.currentTime;$("jouer").textContent="■ Arrêter";
 (function suivre(){if(!src)return;$("tete").style.left=Math.min(100,(ctx.currentTime-debut)/son.dur*100)+"%";requestAnimationFrame(suivre)})()})};
function wav(){const n=son.L.length,v=new DataView(new ArrayBuffer(44+n*4)),t=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));
 t(0,"RIFF");v.setUint32(4,36+n*4,true);t(8,"WAVEfmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,SR,true);v.setUint32(28,SR*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);t(36,"data");v.setUint32(40,n*4,true);
 for(let i=0;i<n;i++){v.setInt16(44+i*4,son.L[i]*32767,true);v.setInt16(46+i*4,son.R[i]*32767,true)}return new Blob([v],{type:"audio/wav"})}
$("exporter").onclick=()=>preparer(async()=>{const data=wav(),T=window.__TAURI__;
 try{
  if(T){const chemin=await T.dialog.save({defaultPath:"image-en-son.wav",filters:[{name:"Son WAV",extensions:["wav"]}]});
   if(!chemin)return;await T.fs.writeFile(chemin,new Uint8Array(await data.arrayBuffer()));$("etat").textContent="Son enregistré."}
  else{const a=document.createElement("a");a.href=URL.createObjectURL(data);a.download="image-en-son.wav";a.click()}
 }catch(e){$("etat").textContent="Enregistrement impossible : "+e}});
const parUrl=u=>new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=u});
const enData=f=>new Promise((ok,ko)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=ko;r.readAsDataURL(f)});
async function charger(f){if(!f)return;$("nom").textContent="Chargement de "+f.name+"…";
 try{let i;try{i=await createImageBitmap(f)}catch(e){i=await parUrl(await enData(f))}
  if(!i.width||!i.height)throw 0;change();img=i;dessiner();$("nom").textContent="Image chargée : "+f.name}
 catch(e){$("nom").textContent="Impossible de lire "+f.name+". Les photos HEIC (iPhone) ne passent pas partout : essayez un JPG, un PNG ou une capture d'écran de la photo."}}
document.addEventListener("paste",e=>charger([...e.clipboardData.files][0]));
$("fichier").onchange=e=>{charger(e.target.files[0])};$("fichier").onclick=e=>{e.target.value=""};
const z=$("zone");z.ondragover=e=>{e.preventDefault();z.classList.add("over")};z.ondragleave=()=>z.classList.remove("over");z.ondrop=e=>{e.preventDefault();z.classList.remove("over");charger(e.dataTransfer.files[0])};
["style","timbre","duree","inv"].forEach(i=>$(i).addEventListener("input",()=>{$("dv").textContent=$("duree").value;change()}));
img=exemple();dessiner();
