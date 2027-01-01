// animations : tout est enfermé ici, et rien ne bouge si l'iPhone est réglé sur « Réduire les animations »
;(()=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate
const intro=document.querySelector('#intro'),DOUX='cubic-bezier(.2,.8,.2,1)'
if(calme){intro?.remove();return}
const RESSORT='cubic-bezier(.2,1.35,.4,1)'
const bouge=(e,k,o)=>{try{return e.animate(k,{easing:DOUX,fill:'backwards',...o})}catch{}} // un effet refusé par le navigateur n'empêche jamais les autres
document.addEventListener('touchstart',()=>{},{passive:true}) // iPhone : active l'effet d'appui des boutons
/* ouverture : les barres montent, le F arrive, puis le rideau s'ouvre sur l'app */
let pret=!intro
if(intro){
 const T=performance.now(),reste=Math.max(0,1050-T) // le dessin a commencé dès l'affichage de la page
 setTimeout(()=>{
  pret=true;entrer(260)
  intro.style.pointerEvents='none'
  intro.querySelector('svg').animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.35)',opacity:0}],{duration:300,easing:'cubic-bezier(.5,0,.9,.4)',fill:'forwards'})
  intro.animate([{opacity:1},{opacity:0}],{duration:320,delay:90,easing:'ease-in',fill:'forwards'}).finished.finally(()=>intro.remove())
 },reste)}
/* les chiffres défilent jusqu'à leur valeur, puis le texte d'origine est remis tel quel */
function compter(e,ms=650){
 const n=[...e.childNodes].find(x=>x.nodeType===3&&/\d/.test(x.data));if(!n)return
 const fin=n.data,m=fin.match(/^(\D*)(\d[\d\s\u202f\u00a0]*)(?![\d,.])(\D*)$/);if(!m)return
 const v=+m[2].replace(/\D/g,'');if(!(v>2)||v>1e6)return
 const q=/\D$/.test(m[2])?m[2].match(/\D+$/)[0]:'',t0=performance.now()
 const pas=t=>{if(!n.isConnected||n.data!==vu)return;const p=Math.min(1,(t-t0)/ms),k=1-(1-p)**3;vu=n.data=p<1?m[1]+Math.round(v*k).toLocaleString('fr-FR')+q+m[3]:fin;if(p<1)requestAnimationFrame(pas)}
 let vu=n.data=m[1]+'0'+q+m[3];requestAnimationFrame(pas)
 setTimeout(()=>{if(n.isConnected&&n.data===vu)n.data=vu=fin},ms+400)}
const remplir=(main,D=0)=>{
 for(const b of main.querySelectorAll('.bar>*'))bouge(b,[{transform:'scaleX(0)',transformOrigin:'0 50%'},{transform:'none',transformOrigin:'0 50%'}],{duration:900,delay:D})
 ; [...main.querySelectorAll('.sem7 i')].forEach((b,n)=>bouge(b,[{transform:'scaleY(0)',transformOrigin:'50% 100%'},{transform:'none',transformOrigin:'50% 100%'}],{duration:620,delay:D+55*n,easing:RESSORT}))
 for(const c of main.querySelectorAll('.ano .v,.traitj')){
  const s=getComputedStyle(c),d=parseFloat(s.strokeDasharray)
  if(c.classList.contains('traitj')){const L=c.hasAttribute('pathLength')?null:c.getTotalLength?.();if(L)bouge(c,[{strokeDasharray:'0 '+L*2},{strokeDasharray:L+' '+L*2}],{duration:1150,delay:D});else bouge(c,[{strokeDasharray:'0 100'},{strokeDasharray:c.getAttribute('stroke-dasharray')}],{duration:1150,delay:D})}
  else if(d)bouge(c,[{strokeDashoffset:d},{strokeDashoffset:s.strokeDashoffset}],{duration:1150,delay:D})}
 for(const c of main.querySelectorAll('.visu circle[r="9"]'))bouge(c,[{opacity:0},{opacity:0,offset:.75},{opacity:1}],{duration:1150,delay:D})}
const tracer=g=>{let i=0;for(const p of g?.querySelectorAll('path[stroke-linejoin]')||[]){const L=p.getTotalLength();if(L)bouge(p,[{strokeDasharray:L+' '+L,strokeDashoffset:L},{strokeDasharray:L+' '+L,strokeDashoffset:0}],{duration:1300,delay:150+120*i++,easing:'cubic-bezier(.4,0,.2,1)'})}
 for(const c of g?.querySelectorAll('circle')||[])bouge(c,[{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:1450})}
/* une page qui arrive : les blocs visibles montent l'un après l'autre */
let avant=''
const cle=()=>page+'|'+(page==='stats'?vueP:'')+'|'+(['overview','preview','demo'].includes(page)?db.encours&&inspectWeek+charge()+selected:'')+(page==='exercise'?focusEx:'')
function entrer(D=0){
 const main=document.querySelector('body>main');avant=cle();let i=0
 for(const e of main.children){
  if(i>7||e.matches('.dock,dialog')||getComputedStyle(e).position==='fixed')continue
  if(e.querySelector('.dock')){bouge(e,[{opacity:0},{opacity:1}],{duration:220});continue}
  const r=e.getBoundingClientRect();if(r.top>innerHeight||!r.height)continue
  bouge(e,[{opacity:0},{opacity:1}],{duration:260,delay:D+65*i})
  bouge(e,[{transform:'translateY(54px) scale(.94)'},{transform:'none'}],{duration:620,delay:D+65*i++,easing:RESSORT})}
 const im=main.querySelector('.mission .img .photo,.summary');if(im?.matches('.photo'))bouge(im,[{transform:'scale(1.35)'},{transform:'none'}],{duration:1300,delay:D})
 remplir(main,D+180);if(page==='stats')tracer(main.querySelector('#fg'))
 for(const e of main.querySelectorAll('.profil .xp strong,.ana .tetp b,.fin .tot'))compter(e,1000+D)
 for(const [n,e] of [...main.querySelectorAll('.lxp,.crans i.ok')].entries())if(n<14)bouge(e,[{opacity:0,transform:'translateX(-24px)'},{opacity:1,transform:'none'}],{duration:380,delay:D+200+60*n,easing:RESSORT})
 if(page==='gain'&&!/atteint/.test(main.querySelector('.fin h1')?.textContent)&&/Semaine complète|, record/.test(main.textContent))setTimeout(eclat,450)}
const mesures=()=>[...document.querySelectorAll('body>main .ano .v,body>main .bar>*,body>main .sem7 i')].map(e=>e.matches('.v')?['strokeDashoffset',getComputedStyle(e).strokeDashoffset]:e.matches('i')?['height',e.style.height]:['width',e.style.width])
function suit(av){const l=[...document.querySelectorAll('body>main .ano .v,body>main .bar>*,body>main .sem7 i')];if(l.length!==av.length)return
 l.forEach((e,i)=>{const[k,v]=av[i],n=k==='strokeDashoffset'?getComputedStyle(e)[k]:e.style[k];if(!v||!n||v===n)return
  bouge(e,[{[k]:v},{[k]:n}],{duration:900});const a=e.closest('.ano');if(a)bouge(a,[{transform:'none'},{transform:'scale(1.16)'},{transform:'none'}],{duration:520})})}
const dessine=draw
draw=function(){const av=avant,glisse=window.forgeGlisse,m=pret&&!glisse?mesures():[];dessine();if(!pret)return;if(glisse){avant=cle();return}if(cle()===av)suit(m);else{entrer();const n=document.querySelector('body>nav .on svg,body>nav [aria-current] svg');if(n)bouge(n,[{transform:'scale(.5)'},{transform:'scale(1.35)'},{transform:'none'}],{duration:480})}}
/* changer de mesure, de période ou de courbe : seul le contenu concerné bouge */
const mesure=choisirMes;choisirMes=function(k){const m=met;mesure(k);if(m===k)return;const a=document.querySelector('.ana');remplir(a);tracer(a.querySelector('#fg'));a.querySelectorAll('.tetp b').forEach(e=>compter(e,500));bouge(a,[{opacity:.2,transform:'translateX(40px)'},{opacity:1,transform:'none'}],{duration:420})}
const questionA=voirQ;voirQ=function(i){questionA(i);tracer(document.querySelector('.ana #fg'))}
const pasA=voirPas;voirPas=function(v){const p=parSem;pasA(v);if(p!==v)tracer(document.querySelector('.ana #fg'))}
const periodeA=raccourci;raccourci=function(j){periodeA(j);const a=document.querySelector('.ana');if(a){remplir(a);tracer(a.querySelector('#fg'));a.querySelectorAll('.tetp b').forEach(e=>compter(e,500))}}
/* série validée : la ligne s'allume et la coche rebondit */
const valide=toggle;toggle=function(i,j){const a=db.a?.ex[i]?.sets[j],av=a?.ok;valide(i,j);if(av||!a?.ok)return
 const l=[...document.querySelectorAll('body>main .grid:not(.muted)')][j];if(!l)return
 bouge(l,[{backgroundColor:'#6cc49755'},{backgroundColor:'#6cc49700'}],{duration:700,easing:'ease-out'});const b=l.querySelector('button:last-of-type');if(b)bouge(b,[{transform:'scale(.4)'},{transform:'scale(1.4)'},{transform:'none'}],{duration:520})}
/* éclats orange : niveau gagné, semaine complète ou record */
function eclat(){
 const c=document.createElement('canvas'),x=c.getContext('2d'),W=innerWidth,H=innerHeight,z=Math.min(2,devicePixelRatio||1);c.className='eclat';c.width=W*z;c.height=H*z;x.scale(z,z);document.body.append(c)
 const o=document.querySelector('.fin .ano')?.getBoundingClientRect(),X=o?o.left+o.width/2:W/2,Y=o?o.top+o.height/2:H/3,C=['#ff8a50','#f4f3f1','#ff8a50','#6cc497']
 const P=Array.from({length:46},(_,i)=>{const a=Math.random()*6.283,v=3+Math.random()*7;return{x:X,y:Y,u:Math.cos(a)*v,w:Math.sin(a)*v-3,l:8+Math.random()*12,c:C[i%4]}});let t0=0
 const pas=t=>{t0||=t;const p=(t-t0)/1100;x.clearRect(0,0,W,H);if(p>=1||!c.isConnected)return c.remove();x.globalAlpha=p<.6?1:(1-p)/.4;x.lineWidth=4
  for(const q of P){q.x+=q.u;q.y+=q.w;q.w+=.22;q.u*=.985;const m=Math.hypot(q.u,q.w)||1;x.strokeStyle=q.c;x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x-q.u/m*q.l,q.y-q.w/m*q.l);x.stroke()}
  requestAnimationFrame(pas)};requestAnimationFrame(pas);setTimeout(()=>c.remove(),2500)}
if(pret)entrer()
})()
