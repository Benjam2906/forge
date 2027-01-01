// L'XP suit la progression réelle : ±200 XP par 1 % de performance (charges et reps), ±20 pour le ressenti physique de la semaine.
// S'y ajoutent de petits bonus et pénalités sur les séances et les protéines, jugés à la semaine. Tout est recalculé à partir de ce qui est enregistré.
const parForce=200,parRessenti=20,BAR={seance:5,semaine:15,retard:-5,sautee:-10,prot:3,protSem:10,protJours:5,protRate:-20,protBas:2,perteMax:200}
const debutS=k=>{const[a,b,c]=k.split('-').map(Number);return+new Date(a,b-1,c)}
const enPause=(d,k,n=7)=>(d.pauses||[]).some(p=>p.a<=plusJ(k,n-1)&&(!p.b||p.b>=k)) // une journée de pause protège toute la semaine
const pauseEnCours=(d=db)=>(d.pauses||[]).find(p=>!p.b)
const objJour=(d,j)=>d.prot?.j?.[j]?.o>0
// jours où l'objectif de protéines est atteint, du lundi au dimanche
const joursProt=(d,k,now=Date.now())=>Array.from({length:7},(_,i)=>plusJ(k,i)).filter(j=>j<=jIso(now)&&protOK(d,j))
// le 5e jour réussi de la semaine rapporte en plus un petit bonus, une seule fois
const xpProtJour=(d,j,now=Date.now())=>BAR.prot+(joursProt(d,cleS(+jDate(j)),now)[BAR.protJours-1]===j?BAR.protSem:0)
// chaque journée réussie rapporte ; la pénalité des semaines ratées ne commence que le lundi qui suit le premier jour noté avec un objectif
const debutProt=d=>{const j=Object.keys(d.prot?.j||{}).filter(j=>jOK(j)&&objJour(d,j)).sort()[0];return j?plusJ(cleS(+jDate(j)),7):null}
// XP de performance : un bilan par semaine, toutes séances confondues. Il tombe à la dernière séance si la semaine est complète, sinon le lundi.
// Une semaine ne coûte pas plus de BAR.perteMax ; ce qui a été épargné est retenu : en revenant à son niveau, on récupère seulement ce qu'on avait perdu
const xpDe=v=>1e2*parForce*(Math.exp(v)-1)
function xpForce(S,fini,now){let t=0,e=0,du=0,v=0;const W=new Map()
 const bilan=()=>{const d=xpDe(v)-t;t=xpDe(v);if(d<-BAR.perteMax){e-=BAR.perteMax;du-=d+BAR.perteMax}else if(d>0){const r=Math.min(d,du);du-=r;e+=d-r}else e+=d}
 for(const p of S){const k=cleS(p.t);W.has(k)||W.set(k,[]);W.get(k).push(p)}
 for(const[k,l]of W){let reste=false;for(const p of l){v=p.v;reste=true;if(p.t===fini[k]){bilan();reste=false}}if(reste&&debutS(plusJ(k,7))<=now)bilan()}
 return{force:Math.round(e),cours:Math.round(xpDe(v)-t)}}
function progression(d,now=Date.now()){
 const L=d.log.filter(x=>x.end<=now),A=[...L].sort((a,b)=>a.end-b.end),S=serieP(L),ev=[],W={},fini={},perso=(programData(false)?.plans||[]).length,ici=cleS(now)
 const add=(t,k,n)=>ev.push({t,k,n}),sem=(k,x)=>W[k]??={n:0,s:new Set(),r:new Set()}
 const k0=A.length?cleS(A[0].end):null
 for(const x of A){
  const l=x.ex.flatMap(e=>e.sets),g=progDeX(x),id=x.planId||x.name,c=cleS(x.end),r=x.retard===1,k=r?plusJ(c,-7):c,w=sem(k)
  if(!w.s.size||!r)w.n=g?g.seances.length:perso
  if(!l.length||l.filter(s=>s.ok).length<l.length/2||w.s.has(id)||w.r.has(id))continue // au moins la moitié des séries, une seule fois par semaine
  add(x.end,'seances',BAR.seance)
  if(r){w.r.add(id);if(k>k0&&!enPause(d,k))add(x.end,'manques',BAR.retard)}
  else{w.s.add(id);w.t??=x.end;if(w.n&&w.s.size===w.n){add(x.end,'semaines',BAR.semaine);fini[c]=x.end}}}
 // séances sautées : la première semaine est libre, et on attend que la semaine suivante soit commencée, le temps d'un rattrapage
 const vide={s:0,p:0}
 if(k0)for(let k=plusJ(k0,7),n=0;k<ici;k=plusJ(k,7)){
  const w=W[k]||{n:progDeX(A.filter(x=>cleS(x.end)<k).at(-1))?.seances.length||perso,s:new Set(),r:new Set()};if(!w.s.size&&!w.r.size)n++;else n=0
  if(n>3||enPause(d,k))continue // après 3 semaines vides, c'est la force qui dira ce qui a été perdu
  const m=Math.max(0,w.n-w.s.size-w.r.size),t=Math.min(W[plusJ(k,7)]?.t??Infinity,debutS(plusJ(k,14)))
  if(m&&t<=now)add(t,'manques',m*BAR.sautee)}
 for(const j of Object.keys(d.prot?.j||{}))if(jOK(j)&&j<=jIso(now)&&protOK(d,j))add(Math.min(now,debutS(plusJ(j,1))-1),'prot',xpProtJour(d,j,now))
 const p0=debutProt(d)
 if(p0)for(let k=p0,n=0;k<=ici;k=plusJ(k,7)){
  const h=joursProt(d,k,now),fin=debutS(plusJ(k,7)),note=Array.from({length:7},(_,i)=>plusJ(k,i)).some(j=>somme(d,j)>0);n=note?0:n+1
  if(fin<=now&&h.length<=BAR.protBas&&n<=3&&!enPause(d,k))add(fin,'prot',BAR.protRate)}
 // force stable depuis plus de 4 semaines (déload et pauses non comptés) : les bonus attendent la prochaine hausse de 1 %
 const calmes=[...new Set([...L.filter(x=>x.phase===4).map(x=>cleS(x.end))])],neutre=(a,b)=>{let n=0;for(let k=cleS(a);k<cleS(b);k=plusJ(k,7))if(calmes.includes(k)||enPause(d,k))n++;return n*7*864e5}
 let base={t:A[0]?.end??now,v:0},attente=0
 const fige=t=>A.length>0&&t-base.t-neutre(base.t,t)>28*864e5
 for(const e of [...S.map(p=>({t:p.t,v:p.v})),...ev].sort((a,b)=>a.t-b.t||(b.v!=null)-(a.v!=null))){
  if(e.v!=null){if(e.v>=base.v+Math.log(1.01)-1e-9){base={t:e.t,v:e.v};attente=0}else if(e.v<base.v)base.v=e.v}
  else if(e.n>0&&fige(e.t))attente+=e.n}
 const P={seances:0,semaines:0,manques:0,prot:0};for(const e of ev)P[e.k]+=e.n
 const{force,cours}=xpForce(S,fini,now),ressenti=parRessenti*Object.entries(d.phys||{}).filter(([k,v])=>physOK(k,v)&&+jDate(k)<=now).reduce((a,[,v])=>a+sens(v),0)
 return{force,cours,ressenti,...P,attente,fige:fige(now),compare:S.filter(p=>p.d!=null).length,der:S.at(-1),total:force+ressenti+P.seances+P.semaines+P.manques+P.prot-attente}}
const signe=n=>(n>0?'+':n<0?'−':'')+nf(Math.abs(n),0)
// évolution de l'XP sur 28 jours
function tendance(d,B=calcul(d)){return d.log.length||B.P.ressenti?B.total-progression(d,Date.now()-28*864e5).total:null}
const XP={serie:10,record:30,complete:50,minute:2,maxCardio:180,proteines:60}
const PIL={
 muscu:{n:'Muscu',c:'#f5a3b5',d:'M2 12h2M20 12h2M5 8v8M8 5v14M16 5v14M19 8v8M8 12h8'},
 cardio:{n:'Cardio',c:'#86e0ab',d:'M13 3L6 13h6l-1 8 7-10h-6z'},
 prot:{n:'Protéines',c:'#b3a0fa',d:'M12 3c-4 5-6 8-6 11a6 6 0 0 0 12 0c0-3-2-6-6-11zM9.500 14.500a2.500 2.500 0 0 0 2.500 2.500'}}
const seuil=(xp,base,pas)=>{let n=1,b=base;while(xp>=b){xp-=b;n++;b+=pas}return{n,reste:b-xp,p:xp/b}}
const est=s=>s.k?s.k*(1+s.r/30):0
const nf=(n,d=1)=>Number(n).toLocaleString('fr-FR',{maximumFractionDigits:d})
function calcul(d){
 const best={},seances=[];let muscu=0,cardio=0,prot=0
 for(let i=d.log.length-1;i>=0;i--){const x=d.log[i],r={end:x.end,xp:0,records:[],complete:x.ex.every(e=>e.sets.length&&e.sets.every(s=>s.ok))}
  for(const e of x.ex){const ok=e.sets.filter(s=>s.ok);if(!ok.length)continue
   r.xp+=Math.min(ok.length,e.count||ok.length)*XP.serie
   const val=s=>est({k:poidsE(e,s),r:s.r}),m=Math.max(...ok.map(val)),n=e.n.trim().toLowerCase()
   if(best[n]&&m>best[n]+.01){r.xp+=XP.record;r.records.push({n:e.n,s:ok.reduce((a,b)=>val(b)>val(a)?b:a)})}
   best[n]=Math.max(best[n]||0,m)}
  if(r.complete)r.xp+=XP.complete
  muscu+=r.xp;seances.push(r)}
 const jours={};for(const c of d.cardio||[])if(c.fait)jours[c.j]=(jours[c.j]||0)+c.min*XP.minute
 for(const j in jours)cardio+=Math.min(XP.maxCardio,jours[j])
 for(const j in d.prot?.j||{})if(protOK(d,j))prot+=XP.proteines
 const P=progression(d),total=P.total,n=x=>seuil(x,300,150)
 return{P,
 muscu:n(muscu),cardio:n(cardio),prot:n(prot),total,niv:seuil(total,300,150),seances}
}
const somme=(d,j)=>(d.prot?.j?.[j]?.l||[]).reduce((a,x)=>a+x.g,0)
const protOK=(d,j)=>{const o=d.prot.j[j]?.o;return !!o&&somme(d,j)>=o}
function anneau(p,c,dedans,cl='',de=p){const L=2*Math.PI*25,o=v=>L*(1-Math.max(.001,Math.min(1,v)))
 return '<span class="ano '+cl+'" style="--c:'+c+'"><svg viewBox="0 0 56 56" aria-hidden="true"><circle class="f" cx="28" cy="28" r="25"/><circle class="v" cx="28" cy="28" r="25" stroke-dasharray="'+L+'" stroke-dashoffset="'+o(de)+'" data-o="'+o(p)+'"/></svg>'+dedans+'</span>'}
const picto=c=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+c.d+'"/></svg>'
const animeAnneaux=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.ano .v').forEach(x=>x.style.strokeDashoffset=x.dataset.o)))
