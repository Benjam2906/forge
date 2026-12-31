// petits sons de récompense : fabriqués ici, sans fichier. Désactivables dans Réglages (db.sansSons)
;(()=>{
const note=(c,t,f,d,v,type='sine')=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);return o}
const clair=(c,t,f,d,v)=>{note(c,t,f,d,v);note(c,t,f*2,d*.6,v*.35);note(c,t,f*3.01,d*.3,v*.12)}
// un disque posé sur la barre : choc bref, corps grave, puis résonance du métal
let tole=null
function metal(c){if(tole?.sampleRate===c.sampleRate)return tole
 const R=c.sampleRate,n=Math.floor(R*.7),b=c.createBuffer(1,n,R),x=b.getChannelData(0),P=2*Math.PI,T=[[1210,.16,.2],[1893,.11,.14],[2977,.07,.09],[4120,.04,.05]];let ph=0,l=[0,0,0],m=0
 for(let i=0;i<n;i++){const t=i/R,a=Math.min(1,t/.003);let v=0
  if(t<.05){l=[l[1],l[2],Math.random()*2-1];v+=(l[0]+l[1]+l[2])/3*Math.min(1,t/.001)*Math.exp(-t/.008)*.85}
  if(t<.3){ph+=(85+75*Math.exp(-t/.03))/R;v+=Math.sin(P*ph)*a*Math.exp(-t/.07)*.6}
  for(const[f,d,g]of T)v+=Math.sin(P*f*t)*a*Math.exp(-t/d)*g
  x[i]=v*Math.min(1,(n-i)/(R*.03));m=Math.max(m,Math.abs(x[i]))}
 for(let i=0;i<n;i++)x[i]*=.45/m
 return tole=b}
const SONS={
 tic:(c,t)=>note(c,t,880,.07,.12),
 serie:(c,t)=>{const s=c.createBufferSource();s.buffer=metal(c);s.connect(c.destination);s.start(t)},
 xp:(c,t)=>[523,659,784,1047].forEach((f,i)=>clair(c,t+i*.085,f,i===3?.55:.2,.2)),
 grand:(c,t)=>{const o=note(c,t,120,.5,.55);o.frequency.exponentialRampToValueAtTime(48,t+.3);[523,659,784,1047,1319].forEach((f,i)=>clair(c,t+.08+i*.09,f,.22,.17));[784,1047,1319].forEach(f=>clair(c,t+.56,f,1.1,.14))}}
window.forgeSons=SONS
// l'iPhone n'autorise le son qu'après un appui : on réveille le moteur à chaque appui
const reveil=()=>{if(db.sansSons&&!son)return;try{if(!son){if(navigator.audioSession)navigator.audioSession.type='ambient';son=new(window.AudioContext||window.webkitAudioContext)()}if(son.state!=='running'&&son.state!=='closed')son.resume()?.catch?.(()=>{})}catch{}}
document.addEventListener('click',reveil,true);document.addEventListener('touchend',reveil,{capture:true,passive:true})
window.jouer=function(n){if(db.sansSons)return
 try{if(navigator.audioSession&&!db.a?.until)navigator.audioSession.type='ambient' // se mélange à la musique au lieu de la couper
  reveil();const c=son,va=()=>SONS[n](c,c.currentTime+.02);window.dernierSon=n
  if(c.state==='running')va();else{let fait=0;c.resume().then(()=>{if(!fait++)va()}).catch(()=>{});setTimeout(()=>fait++,600)}}catch{}}
const plus=plusXP;plusXP=function(t){plus(t);if(!/valid/.test(t))jouer(/atteint/.test(t)?'xp':'tic')}
// fin de séance : une fois par séance, plus fort si niveau gagné, semaine complète ou record
let av='',vu=0;const trace=draw;draw=function(){const p=av;trace();if(window.forgeGlisse)return;av=page
 if(page!=='gain'||p==='gain')return;const x=db.log[0],jouer=n=>document.querySelector('#perf')||window.jouer(n);if(!x||vu===x.start||Date.now()-x.end>36e5)return;vu=x.start
 const m=document.querySelector('body>main'),t=m.textContent;if(/Niveau \d+ atteint/.test(t))return;if(/Semaine complète|, record/.test(t))setTimeout(jouer,350,'grand');else if(m.querySelector('.fin .tot.hx'))setTimeout(jouer,350,'xp')}
})()
