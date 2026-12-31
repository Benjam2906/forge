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
/* semaine en baisse nette : une seule piste, lue dans les mêmes données que les courbes, et rien si rien ne ressort */
;(()=>{
const OU={Pecs:'aux pecs',Dos:'au dos','Épaules':'aux épaules',Bras:'aux bras',Jambes:'aux jambes',Abdos:'aux abdos'}
window.pisteSemaine=function(k,t=Date.now()){
 if(pctSemaine(k,t)>-.5)return null // en dessous, c'est la marge d'erreur
 const a=debutS(k),z=Math.min(t,debutS(plusJ(k,7))-1),C=[],F=(u,v)=>db.log.filter(x=>x.end>=u&&x.end<=v&&formeOK(x.forme)),S=F(a,z),H=F(debutS(plusJ(k,-28)),a-1)
 // énergie, sommeil, moral : moyenne de la semaine contre les 4 semaines d'avant
 if(S.length>1&&H.length>2)QN.forEach((n,i)=>{const m=l=>(moy(l.map(x=>x.forme[i]))-1)*25,s=m(S),h=m(H);if(h-s>=12.5)C.push({f:(h-s)/12.5,m:'forme',i,c:BLEU,txt:n+' : '+Math.round(s)+' %, contre '+Math.round(h)+' % d’habitude'})})
 // protéines : jours notés, sans compter la journée pas encore finie
 const J=Array.from({length:7},(_,i)=>plusJ(k,i)).filter(j=>j<jIso(t)||j===jIso(t)&&t>=debutS(plusJ(j,1))-1).filter(j=>somme(db,j)>0),o=but()
 if(o&&J.length>2){const g=Math.round(moy(J.map(j=>somme(db,j))));if(g<=o*.85)C.push({f:(o-g)/o/.15,m:'prot',c:VIO,txt:'Protéines : '+nf(g,0)+' g par jour, objectif '+nf(o,0)+' g'})}
 if(C.length)return C.sort((x,y)=>y.f-x.f)[0]
 // sinon, le muscle qui explique l'essentiel de la baisse
 const G={};let T=0;for(const p of serieP(db.log.filter(x=>x.end<=t)))if(p.t>=a)for(const q of p.ex){T+=q.g;G[q.m]=(G[q.m]||0)+q.g}
 const[n,g]=Object.entries(G).sort((x,y)=>x[1]-y[1])[0]||[];return T<0&&OU[n]&&g<=T*.6?{m:'perf',n,c:'var(--a)',txt:'Baisse surtout '+OU[n]}:null}
window.lignePiste=function(k,t){const p=pisteSemaine(k,t);return p?'<button class="piste" style="--c:'+p.c+'" onclick="voirPiste(\''+p.m+'\','+(p.i??'null')+',\''+(p.n||'')+'\')"><i></i><span>'+p.txt+'</span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>':''}
// ouvre la courbe en question dans Analyse, moyenne par semaine
window.voirPiste=function(m,i,n){fermer();if(!db.sansDemo){db.sansDemo=true;save()}plage=null;duree=30;met=m;detF=i;parSem=true;vueP='courbes';go('stats');if(n)voirMus(n);else requestAnimationFrame(()=>document.querySelector('.gra')?.scrollIntoView({block:'center'}))}
})()
