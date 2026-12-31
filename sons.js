// petits sons de récompense : fabriqués ici, sans fichier. Désactivables dans Réglages (db.sansSons)
;(()=>{
const note=(c,t,f,d,v,type='sine')=>{const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.02);return o}
const clair=(c,t,f,d,v)=>{note(c,t,f,d,v);note(c,t,f*2,d*.6,v*.35);note(c,t,f*3.01,d*.3,v*.12)}
const SONS={
 tic:(c,t)=>note(c,t,880,.07,.12),
 serie:(c,t)=>{clair(c,t,659,.13,.2);clair(c,t+.075,988,.24,.22)},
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
const plus=plusXP;plusXP=function(t){plus(t);jouer(/atteint/.test(t)?'xp':/valid/.test(t)?'serie':'tic')}
// fin de séance : une fois par séance, plus fort si niveau gagné, semaine complète ou record
let av='',vu=0;const trace=draw;draw=function(){const p=av;trace();if(window.forgeGlisse)return;av=page
 if(page!=='gain'||p==='gain')return;const x=db.log[0];if(!x||vu===x.start||Date.now()-x.end>36e5)return;vu=x.start
 const m=document.querySelector('body>main'),t=m.textContent;if(/Niveau \d+ atteint|Semaine complète|, record/.test(t))setTimeout(jouer,350,'grand');else if(m.querySelector('.fin .tot.hx'))setTimeout(jouer,350,'xp')}
})()
