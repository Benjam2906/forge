// bilan de la semaine en progrès : une barre qui se charge, un disque de plus par palier de %
;(()=>{
const calme=matchMedia('(prefers-reduced-motion:reduce)').matches||!Element.prototype.animate
const PAL=[[0,'En progrès'],[.5,'Belle semaine'],[1,'Grosse semaine'],[2,'Semaine énorme']],H=[132,112,90,66]
window.palierPerf=d=>{const v=Math.round(d*10)/10;return PAL.filter(p=>v>=p[0]).length||1}
// progression de toute la semaine k, en %, telle qu'on la connaît à l'instant t
window.pctSemaine=(k,t=Date.now())=>{const S=serieP(db.log.filter(x=>x.end<=t)),a=S.filter(p=>p.t<debutS(k)).at(-1)?.v||0;return(Math.exp((S.at(-1)?.v||0)-a)-1)*100}
window.fetePerf=function(d,xp,suite){
 document.querySelector('#perf')?.remove()
 const n=palierPerf(d),e=document.createElement('dialog');e.id='perf';e.className='p'+n;e.setAttribute('aria-label',PAL[n-1][1]+', '+pct1(d)+', '+signe(xp)+' XP')
 const dis=s=>H.slice(0,n).map((h,i)=>'<rect class="dq" data-i="'+i+'" data-s="'+s+'" x="'+(180+s*(74+i*25)-11)+'" y="'+(90-h/2)+'" width="22" height="'+h+'" rx="6"/>').join('')
 e.innerHTML='<canvas></canvas><i class="flash"></i><div class="nv"><p>Ta semaine</p><svg class="haltere" viewBox="0 0 360 180" aria-hidden="true"><rect class="tige" x="4" y="86" width="352" height="8" rx="4"/><rect class="bague" x="114" y="78" width="7" height="24" rx="2"/><rect class="bague" x="239" y="78" width="7" height="24" rx="2"/>'+dis(-1)+dis(1)+'</svg><b class="pc">'+pct1(d)+'</b><h2>'+PAL[n-1][1]+'</h2><small>'+signe(xp)+' XP</small></div>'
 document.body.append(e);e.showModal();const q=s=>e.querySelector(s);let fini=false;const C=calme?0:420+n*300
 const fermer=()=>{if(fini)return;fini=true;clearTimeout(t);if(calme)e.remove();else e.animate([{opacity:1},{opacity:0}],{duration:240,fill:'forwards'}).finished.finally(()=>e.remove());suite?.()}
 e.onclick=fermer;e.oncancel=x=>{x.preventDefault();fermer()};const t=setTimeout(fermer,C+(calme?3500:2500+n*200))
 if(calme)return jouer(n>2?'grand':'xp')
 const a=(x,k,o)=>x.animate(k,{fill:'both',easing:'cubic-bezier(.2,.8,.2,1)',...o})
 a(e,[{opacity:0},{opacity:1}],{duration:220});a(q('.nv p'),[{opacity:0},{opacity:1}],{duration:300,delay:100});a(q('.tige'),[{transform:'scaleX(0)'},{transform:'none'}],{duration:330,delay:60})
 e.querySelectorAll('.dq').forEach(r=>{const i=+r.dataset.i;a(r,[{opacity:0,transform:'translateX('+r.dataset.s*150+'px)'},{opacity:1,transform:'none'}],{duration:240,delay:180+i*300,easing:'cubic-bezier(.6,0,1,.7)'})})
 for(let i=0;i<n;i++)setTimeout(()=>{if(fini)return;jouer('serie');q('.haltere').animate([{transform:'none'},{transform:'translateY('+(3+i*2)+'px)'},{transform:'none'}],{duration:170})},415+i*300)
 // le % monte pendant que la barre se charge
 const pc=q('.pc'),t0=performance.now(),D=C-120;pc.textContent='0 %';const monte=t=>{if(fini||!pc.isConnected)return;const p=Math.min(1,Math.max(0,(t-t0-200)/(D-200)));pc.textContent=pct1(p<1?d*p*p:d);if(p<1)requestAnimationFrame(monte)};requestAnimationFrame(monte)
 setTimeout(()=>{if(fini)return;jouer(n>2?'grand':'xp');try{navigator.vibrate?.(n>2?[40,60,90]:30)}catch{}
  pc.animate([{transform:'none'},{transform:'scale('+(1.06+n*.06)+')'},{transform:'none'}],{duration:420,easing:'ease-out'})
  if(n>1)q('.haltere').animate([{transform:'none'},{transform:'translateY(6px)',offset:.15},{transform:'translateY('+-(8+n*9)+'px)',offset:.45},{transform:'none'}],{duration:760,easing:'ease-in-out'})
  if(n>2)q('.nv').animate([0,-9,8,-6,4,-2,0].map((x,i)=>({transform:'translate('+x*(n-2)*.7+'px,'+(i%2?4:-4)*(1-i/6)+'px)'})),{duration:400})
  if(n>3)q('.flash').animate([{opacity:.4},{opacity:0}],{duration:520,easing:'ease-out'})
  etincelles(q('canvas'),q('.haltere'),[22,50,95,170][n-1],.55+n*.17);if(n>3)setTimeout(()=>{if(fini)return;const c=document.createElement('canvas');q('canvas').after(c);etincelles(c,q('.haltere'),130,1)},650)},C)
 a(q('h2'),[{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],{duration:440,delay:C+130});a(q('small'),[{opacity:0},{opacity:1}],{duration:380,delay:C+330})}
})()
