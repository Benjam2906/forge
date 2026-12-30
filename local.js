/* version autonome : tout reste sur l'appareil (données dans localStorage, photos du physique dans IndexedDB) */
function suivre(){}
const texteSync=()=>'Tes données sont gardées uniquement sur cet appareil.'
const basePh=f=>new Promise((ok,non)=>{const r=indexedDB.open('forge-photos',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('photos',{keyPath:'id'})
 r.onerror=()=>non(r.error)
 r.onsuccess=()=>{const b=r.result,t=b.transaction('photos','readwrite');let q;try{q=f(t.objectStore('photos'))}catch(e){b.close();return non(e)}
  t.oncomplete=()=>{b.close();ok(q?.result)};t.onerror=t.onabort=()=>{b.close();non(t.error)}}})
const lirePh=async f=>{const o=f.img instanceof ArrayBuffer?f.img:null;if(!o)return null;const{img,...r}=f;return{...r,url:URL.createObjectURL(new Blob([o],{type:'image/jpeg'}))}}
const phOK=f=>f&&/^[\w-]{6,80}$/.test(f.id)&&jOK(f.j)&&POSES.includes(f.pose)
const rangePh=()=>photosL.sort((a,b)=>a.j<b.j?-1:a.j>b.j?1:(a.t||0)-(b.t||0))
async function chargerPhotos(){try{const l=await basePh(s=>s.getAll());photosL.forEach(f=>URL.revokeObjectURL(f.url));photosL=(await Promise.all(l.filter(phOK).map(lirePh))).filter(Boolean);rangePh();etatF='ok'}catch{etatF='absent'}rafP()}
async function mettrePhoto(blob,fiche){const f={...fiche,id:'f'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),t:Date.now(),img:await blob.arrayBuffer()};await basePh(s=>s.put(f));photosL.push(await lirePh(f));rangePh()}
async function enleverPhoto(id){await basePh(s=>s.delete(id));const f=photosL.find(x=>x.id===id);photosL=photosL.filter(x=>x.id!==id);if(f)setTimeout(()=>URL.revokeObjectURL(f.url),1000)}

/* copie : un seul fichier avec les séances, les protéines, le cardio et les photos */
const en64=b=>new Promise((ok,non)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.onerror=non;r.readAsDataURL(new Blob([b]))})
const de64=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0)).buffer
const dejaCopie=()=>{try{return+localStorage.forgeCopie||0}catch{return 0}}
const copieFaite=()=>{try{localStorage.forgeCopie=Date.now();delete localStorage.forgePlusTard}catch{}if(page==='home'||page==='settings')draw();avis('Copie enregistrée')}
async function backup(){
 let ph=[];try{ph=await Promise.all((await basePh(s=>s.getAll())).filter(phOK).map(async({img,...r})=>({...r,img:await en64(img)})))}catch{if(!await demander('Tes photos ne peuvent pas être lues. Exporter le reste ?'))return}
 const nom='Forge-'+jIso()+'.json',f=new File([JSON.stringify({...db,photosPhys:ph})],nom,{type:'application/json'})
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){
  try{await navigator.share({files:[f]});return copieFaite()}catch(e){if(e?.name==='AbortError')return
   if(e?.name==='NotAllowedError'){window.copiePrete=f;return feuille('<h2>Ta copie est prête</h2><p class="muted">Choisis « Enregistrer dans Fichiers ».</p>'+btn('Enregistrer la copie','partagerCopie()','cta')+btn('Fermer','fermer()','full'))}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nom;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);copieFaite()}
async function partagerCopie(){try{await navigator.share({files:[window.copiePrete]});fermer();copieFaite()}catch(e){if(e?.name!=='AbortError')avertir('Export impossible ici.')}}
async function restore(f){if(!f)return;let x,ph
 try{if(f.size>4e8)throw 0;const brut=JSON.parse(await f.text());ph=(Array.isArray(brut.photosPhys)?brut.photosPhys:[]).filter(p=>phOK(p)&&typeof p.img==='string').slice(0,2000);delete brut.photosPhys;x=sansCode(brut)
  if(!Array.isArray(x.plans)||!x.plans.every(valid)||!Number.isInteger(x.next)||!x.plans[x.next]||!Number.isInteger(x.rest)||!Array.isArray(x.log)||![...x.log,...(x.a?[x.a]:[])].every(a=>valid(a)&&Number.isFinite(a.start)&&a.ex.every(e=>Array.isArray(e.sets)&&e.sets.every(s=>typeof s.ok==='boolean'&&(!s.ok||Number.isFinite(s.k)&&Number.isInteger(s.r))))))throw 0
 }catch{return avertir('Copie invalide.')}
 if(!vierge()&&!await demander('Remplacer les données actuelles par cette copie ?'))return
 inspectWeek=null;db=x;complete();charger();initCycle();save();go('home')
 let n=0;for(const p of ph)try{const t=p.img;await basePh(s=>s.put({id:p.id,j:p.j,pose:p.pose,t:+p.t||0,...(nbOK(p.kg,300)?{kg:p.kg}:{}),img:de64(t)}));n++}catch{}
 if(ph.length)await chargerPhotos()
 try{localStorage.forgeCopie=Date.now()}catch{}
 draw();avertir(db.log.length+(db.log.length>1?' séances récupérées':' séance récupérée')+(ph.length?', '+n+' photo'+(n>1?'s':'')+' sur '+ph.length:'')+'.')}

/* accueil : récupérer ses séances au premier lancement, puis rappel de copie toutes les deux semaines */
const vierge=()=>!db.log.length&&!db.a&&!db.cardio.length&&!Object.values(db.prot.j).some(d=>d.l?.length)
function carteCopie(){
 if(vierge())return '<section class="card"><h2>Tu utilises déjà Forge ?</h2><p>Choisis le fichier exporté depuis ton ancienne app pour retrouver tes séances.</p><label class="btnf pleine">Récupérer mes séances<input type="file" class="sr" accept=".json,application/json" onchange="restore(this.files[0])"></label></section>'
 let tard=0;try{tard=+localStorage.forgePlusTard||0}catch{}
 const debut=dejaCopie()||Math.min(...db.log.map(x=>x.start),Date.now())
 if(db.a||Date.now()<tard||Date.now()-debut<14*864e5)return ''
 return '<section class="card"><h2>Pense à faire une copie</h2><p>'+(dejaCopie()?'La dernière date du '+dateC(jIso(dejaCopie()))+'.':'Tu n’en as pas encore.')+' Sans copie, tu perds tout si tu changes d’iPhone ou si tu supprimes l’app.</p>'+btn('Exporter une copie','backup()','cta')+btn('Plus tard','plusTard()','full')+'</section>'}
function plusTard(){try{localStorage.forgePlusTard=Date.now()+3*864e5}catch{}draw()}
