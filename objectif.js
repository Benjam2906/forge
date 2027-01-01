/* objectif de la semaine (muscu, cardio) ou du jour (protéines) atteint : petite animation sur la carte, une seule fois */
;(()=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate
const lire=()=>{try{return JSON.parse(localStorage.forgeObj2||'null')}catch{return null}},ecrire=v=>{try{localStorage.forgeObj2=JSON.stringify(v)}catch{}}
const cle=k=>k==='prot'?jIso():cleS()
function atteints(){
 const w=inCycle()?programInfo().weeks[thisWeek()]:null,r=[]
 if(w?w.length&&w.every(x=>x.done):weekly().complete)r.push('muscu')
 if(db.butCardio&&minSem()>=db.butCardio)r.push('cardio')
 if(but()&&protOK2(jIso()))r.push('prot')
 return r}
// uniquement sur l'accueil : le cercle de la carte, quand il est entièrement à l'écran
const cible=k=>page==='home'?document.querySelector('.pil.'+k+' .ano'):null
function cercle(k){
 const e=cible(k);if(!e)return null;const r=e.getBoundingClientRect(),bas=document.querySelector('nav')?.getBoundingClientRect().top||innerHeight;return r.top>=0&&r.bottom<=bas?e:null}
let son=0;const joue=window.jouer;window.jouer=function(n){if(n!=='tic'&&n!=='serie')son=Date.now();joue(n)}
const TOUR=2*Math.PI*25
window.feteObjectif=function(e){
 if(Date.now()-son>1500)jouer('xp');const v=e.querySelector('.v'),d=parseFloat(v.style.strokeDashoffset)||TOUR;plein(v);if(calme)return
 for(const x of[v,e])x.getAnimations().forEach(a=>a.cancel()) // le rebond d'ajout laisse la place à celui de l'objectif
 const t=e.closest('.pil')?.querySelector('.voir small'),o=document.createElement('i');o.className='ondeO';e.append(o)
 v.animate([{strokeDashoffset:d},{strokeDashoffset:0}],{duration:650,easing:'cubic-bezier(.4,0,.5,1)'})
 e.animate([{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],{duration:420,delay:620,easing:'cubic-bezier(.3,0,.2,1)'})
 o.animate([{opacity:.9,transform:'none'},{opacity:0,transform:'scale(2.1)'}],{duration:750,delay:670,easing:'cubic-bezier(.1,.6,.3,1)',fill:'backwards'}).finished.catch(()=>{}).then(()=>o.remove())
 if(t){const n=getComputedStyle(t).color,c=getComputedStyle(e).color;t.animate([{color:n},{color:c,offset:.3},{color:c,offset:.75},{color:n}],{duration:2200,easing:'ease-out'})}}
// un objectif atteint mais pas encore fêté : son cercle attend, vide, qu'on arrive dessus
const plein=v=>{v.style.strokeDashoffset=v.dataset.fin??'';delete v.dataset.fin;requestAnimationFrame(()=>v.style.transition='')}
function afeter(){
 const A=atteints(),f=lire()||{};let m=false
 for(const k in f)if(!A.includes(k)){delete f[k];m=true} // aliment retiré : l'objectif pourra être fêté quand il sera vraiment atteint
 if(m)ecrire(f)
 return[A.filter(k=>f[k]!==cle(k)),f]}
function preparer(av={}){
 if(calme||page!=='home')return
 for(const k of afeter()[0]){const v=cible(k)?.querySelector('.v');if(!v||v.dataset.fin!=null)continue
  v.dataset.fin=v.style.strokeDashoffset;v.style.transition='none';v.style.strokeDashoffset=av[k]??TOUR}}
let att=0,y0=0,t0=0
// sécurité : un cercle validé, bien visible, ne reste jamais vide plus de 2 secondes, quoi qu'il arrive
let vide=0;setInterval(()=>{if(page!=='home'||document.hidden||document.querySelector('dialog,#intro'))return vide=0
 const l=[...document.querySelectorAll('.pil .ano .v')].filter(v=>{const r=v.getBoundingClientRect();return v.dataset.fin!=null&&r.bottom>0&&r.top<innerHeight})
 if(!l.length)vide=0;else if(++vide>3){l.forEach(plein);vide=0}},500)
function voir(){
 clearTimeout(att);if(page!=='home')return
 if(window.forgeGlisse){att=setTimeout(voir,300);return}
 const[N,f]=afeter();if(!N.length)return
 if(document.querySelector('dialog,#intro')){att=setTimeout(voir,400);return} // on attend la fin d'une fenêtre ou d'une autre animation
 const V=N.filter(cercle);if(!V.length)return
 V.forEach((k,i)=>{f[k]=cle(k);setTimeout(()=>{const e=cible(k);if(e)feteObjectif(e)},i*500)});ecrire(f)}
const trace=draw;draw=function(){
 const av={};for(const k of['muscu','cardio','prot']){const v=document.querySelector('.pil.'+k+' .ano .v');if(v)av[k]=getComputedStyle(v).strokeDashoffset}
 trace();preparer(av);clearTimeout(att);att=setTimeout(voir,Object.keys(av).length?20:450)}
// au défilement : dès que la page ralentit sur le cercle, sans attendre l'arrêt complet
addEventListener('scroll',()=>{const t=performance.now(),v=Math.abs(scrollY-y0)/Math.max(1,t-t0);y0=scrollY;t0=t;clearTimeout(att);if(v<.5)voir();else att=setTimeout(voir,90)},{passive:true})
preparer();att=setTimeout(voir,1900)
})()
