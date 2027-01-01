/* objectif de la semaine (muscu, cardio) ou du jour (protéines) atteint : petite animation sur la carte, une seule fois */
;(()=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate
const lire=()=>{try{return JSON.parse(localStorage.forgeObj||'null')}catch{return null}},ecrire=v=>{try{localStorage.forgeObj=JSON.stringify(v)}catch{}}
const cle=k=>k==='prot'?jIso():cleS()
function atteints(){
 const w=inCycle()?programInfo().weeks[thisWeek()]:null,r=[]
 if(w?w.length&&w.every(x=>x.done):weekly().complete)r.push('muscu')
 if(db.butCardio&&minSem()>=db.butCardio)r.push('cardio')
 if(but()&&protOK2(jIso()))r.push('prot')
 return r}
// le cercle concerné, s'il est à l'écran : la carte de l'accueil, ou le grand cercle de la page
const cible=k=>page==='home'?document.querySelector('.pil.'+k+' .ano'):page===k&&(k!=='prot'||jourP()===jIso())?document.querySelector('.ano.geant'):null
function cercle(k){
 const e=cible(k);if(!e)return null;const r=e.getBoundingClientRect(),bas=document.querySelector('nav')?.getBoundingClientRect().top||innerHeight;return r.top>=0&&r.bottom<=bas?e:null}
let son=0;const joue=window.jouer;window.jouer=function(n){if(n!=='tic'&&n!=='serie')son=Date.now();joue(n)}
window.feteObjectif=function(e){
 if(Date.now()-son>1500)jouer('xp');if(calme)return
 const L=2*Math.PI*25,v=e.querySelector('.v'),t=e.closest('.pil')?.querySelector('.voir small'),o=document.createElement('i');o.className='ondeO';e.append(o)
 v.animate([{strokeDashoffset:L*.3},{strokeDashoffset:0}],{duration:420,easing:'cubic-bezier(.4,0,.6,1)'})
 e.animate([{transform:'none'},{transform:'scale(1.14)'},{transform:'none'}],{duration:420,delay:400,easing:'cubic-bezier(.3,0,.2,1)'})
 o.animate([{opacity:.9,transform:'none'},{opacity:0,transform:'scale('+(e.matches('.geant')?1.35:2.1)+')'}],{duration:750,delay:450,easing:'cubic-bezier(.1,.6,.3,1)',fill:'backwards'}).finished.catch(()=>{}).then(()=>o.remove())
 if(t){const n=getComputedStyle(t).color,c=getComputedStyle(e).color;t.animate([{color:c},{color:c,offset:.75},{color:n}],{duration:1900,easing:'ease-out'})}}
let att=0
// agi : on vient d'ajouter quelque chose ; si le cercle est sorti de l'écran, la page y revient, puis l'animation se joue
function montrer(k){const e=cible(k);if(!e)return;const r=(e.closest('.pil')||e).getBoundingClientRect();if(page!=='home'||r.bottom>0&&r.top<innerHeight*.9)e.scrollIntoView({block:'center',behavior:calme?'auto':'smooth'})}
function voir(agi){
 clearTimeout(att);if(window.forgeGlisse||db.a)return
 const A=atteints(),f=lire();if(!f)return ecrire(Object.fromEntries(A.map(k=>[k,cle(k)])))
 const N=A.filter(k=>f[k]!==cle(k));if(!N.length)return
 if(document.querySelector('dialog')){att=setTimeout(voir,400,agi);return} // on attend la fin d'une fenêtre ou d'une autre animation
 const V=N.filter(cercle);if(!V.length){if(agi===true)montrer(N.find(cible));return}
 V.forEach((k,i)=>{f[k]=cle(k);setTimeout(()=>{const e=cercle(k);if(e)feteObjectif(e)},i*500)});ecrire(f)}
const trace=draw;draw=function(){trace();clearTimeout(att);att=setTimeout(voir,20,true)}
addEventListener('scroll',()=>{clearTimeout(att);att=setTimeout(voir,180)},{passive:true});setTimeout(voir,2600)
})()
