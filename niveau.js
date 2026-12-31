// passage de niveau : écran de fête, dès que le niveau dépasse le dernier vu
;(()=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate,R='cubic-bezier(.2,1.4,.4,1)'
const lu=()=>{try{const[n,l]=(localStorage.forgeNiveau||'').split('|').map(Number);return n>0?{n,l}:null}catch{return null}}
const garde=n=>{try{localStorage.forgeNiveau=n+'|'+db.log.length}catch{}}
function verifier(){
 const n=calcul(db).niv.n,v=lu();if(v&&v.n===n&&v.l===db.log.length)return
 garde(n);if(v&&n>v.n&&db.log.length-v.l<=1&&db.log.length>=v.l)fete(v.n,n)} // une copie restaurée ne déclenche rien
window.fete=function(av,n){
 document.querySelector('#niveau')?.remove()
 const B=calcul(db),L=2*Math.PI*88,d=document.createElement('dialog');d.id='niveau';d.setAttribute('aria-label','Niveau '+n+' atteint')
 d.innerHTML='<canvas></canvas><div class="nv"><p>Niveau</p><div class="nc"><i class="onde"></i><i class="onde"></i><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="88"/><circle class="arc" cx="100" cy="100" r="88" stroke-dasharray="'+L+'" transform="rotate(-90 100 100)"/></svg><b class="vieux">'+av+'</b><b class="neuf">'+n+'</b></div><h2>Niveau '+n+' atteint</h2><small>Encore '+nf(B.niv.reste,0)+' XP avant le '+(n+1)+'</small></div>'
 document.body.append(d);d.showModal();const q=s=>d.querySelector(s);let fini=false
 const fermer=()=>{if(fini)return;fini=true;clearTimeout(t);if(calme)return d.remove();d.animate([{opacity:1},{opacity:0}],{duration:260,fill:'forwards'}).finished.finally(()=>d.remove())}
 d.onclick=fermer;d.oncancel=e=>{e.preventDefault();fermer()};const t=setTimeout(fermer,calme?3500:4200)
 if(calme){q('.vieux').remove();return jouer('grand')}
 const a=(e,k,o)=>e.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.2,1)',...o}),C=760 // C : instant du choc
 a(d,[{opacity:0},{opacity:1}],{duration:220});a(q('.nv p'),[{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,delay:120})
 a(q('.arc'),[{strokeDashoffset:L},{strokeDashoffset:0}],{duration:C-160,delay:120,easing:'cubic-bezier(.6,0,.8,.4)'})
 a(q('.vieux'),[{opacity:0,transform:'scale(.8)'},{opacity:1,transform:'none',offset:.35},{opacity:1,transform:'none',offset:.75},{opacity:0,transform:'scale(.3)'}],{duration:C,easing:'linear'})
 a(q('.neuf'),[{opacity:0,transform:'scale(3.4)'},{opacity:1,transform:'scale(1)'}],{duration:230,delay:C-190,easing:'cubic-bezier(.6,0,1,.6)'})
 setTimeout(()=>{if(fini)return;jouer('grand');try{navigator.vibrate?.([40,60,90])}catch{}
  q('.neuf').animate([{transform:'scale(1)'},{transform:'scale(.86)'},{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:460,easing:'ease-out'})
  q('.nv').animate([0,-9,8,-6,4,-2,0].map((x,i)=>({transform:'translate('+x+'px,'+(i%2?5:-4)*(1-i/6)+'px)'})),{duration:380})
  d.querySelectorAll('.onde').forEach((o,i)=>a(o,[{opacity:.9,transform:'scale(.9)'},{opacity:0,transform:'scale(2.7)'}],{duration:900,delay:i*170,easing:'cubic-bezier(.1,.7,.3,1)'}));etincelles(q('canvas'))},C+30)
 a(q('h2'),[{opacity:0,transform:'translateY(26px)'},{opacity:1,transform:'none'}],{duration:480,delay:C+190,easing:R});a(q('small'),[{opacity:0},{opacity:1}],{duration:400,delay:C+480})}
function etincelles(c){const x=c.getContext('2d'),W=innerWidth,H=innerHeight,z=Math.min(2,devicePixelRatio||1);c.width=W*z;c.height=H*z;x.scale(z,z)
 const o=document.querySelector('#niveau .nc').getBoundingClientRect(),X=o.left+o.width/2,Y=o.top+o.height/2,K=['#ff8a50','#ffd0b3','#ff6a2b','#f4f3f1']
 const P=Array.from({length:90},(_,i)=>{const a=Math.random()*6.283,v=4+Math.random()*12;return{x:X+Math.cos(a)*70,y:Y+Math.sin(a)*70,u:Math.cos(a)*v,w:Math.sin(a)*v-2,l:6+Math.random()*16,c:K[i%4],d:.6+Math.random()*.4}});let t0=0,p0=0
 const pas=t=>{t0||=t;const s=p0?Math.min(3,(t-p0)/16.7):1;p0=t;const p=(t-t0)/1700;x.clearRect(0,0,W,H);if(p>=1||!c.isConnected)return;x.lineWidth=3;x.lineCap='round'
  for(const q of P){q.x+=q.u*s;q.y+=q.w*s;q.w+=.2*s;q.u*=.975**s;q.w*=.985**s;const f=1-p/q.d;if(f<=0)continue;const m=Math.hypot(q.u,q.w)||1,l=q.l*Math.min(1,m/4);x.globalAlpha=Math.min(1,f*1.6);x.strokeStyle=q.c;x.beginPath();x.moveTo(q.x,q.y);x.lineTo(q.x-q.u/m*l,q.y-q.w/m*l);x.stroke()}
  requestAnimationFrame(pas)};requestAnimationFrame(pas)}
const trace=draw;draw=function(){trace();if(!window.forgeGlisse&&['home','gain','prot'].includes(page))try{verifier()}catch{}}
if(!lu())try{garde(calcul(db).niv.n)}catch{}
})()

/* bilan du lundi : une semaine pas terminée se solde quand elle est passée, montré une seule fois */
;(()=>{
const lu=()=>{try{return localStorage.forgeBilan||''}catch{return ''}},garde=k=>{try{localStorage.forgeBilan=k}catch{}}
window.bilanSemaine=function(k){
 const t=debutS(plusJ(k,7)),a=progression(db,t-1),b=progression(db,t),L=[['Performance',b.force-a.force],['Protéines',b.prot-a.prot]].filter(l=>l[1]);if(!L.length)return false
 const T=L.reduce((s,l)=>s+l[1],0),v=progression(db,t-1),S=serieP(db.log.filter(x=>x.end<t)),d0=S.filter(p=>p.t<debutS(k)).at(-1)?.v||0,d=(Math.exp((S.at(-1)?.v||0)-d0)-1)*100
 feuille('<h2>Bilan de la semaine</h2><div class="tot '+(T>0?'hx':T<0?'bx':'')+'" style="font-size:44px;font-weight:700;letter-spacing:-.03em;margin:8px 0 12px">'+signe(T)+' XP</div>'+L.map(([n,x])=>'<div class="lxp"><span>'+n+(n==='Performance'?'<small>'+pct1(d)+' sur la semaine</small>':'')+'</span><b class="'+(x>0?'hx':'bx')+'">'+signe(x)+' XP</b></div>').join('')+btn('Continuer','fermer()','cta'))
 if(T>0)jouer('xp');return true}
function voir(){if(page!=='home'||db.a||!db.log.length||document.querySelector('#niveau,dialog[open]'))return
 const k=plusJ(cleS(),-7),v=lu();if(v>=k)return;garde(k);if(v&&db.log.some(x=>cleS(x.end)===k))bilanSemaine(k)}
if(!lu())garde(plusJ(cleS(),-7))
const trace=draw;draw=function(){trace();if(!window.forgeGlisse)setTimeout(voir,400)};setTimeout(voir,2600)
})()
