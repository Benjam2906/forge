/* objectif de la prochaine séance : double progression, d'après ce qui a été réellement fait.
   Règles testées dans l'ordre, la première qui s'applique décide. */
const REGL={leger:4,depasse:4,baisse:-3,arret:14}
const cleObj=e=>norm(e.n)+'|'+(e.range||'')
const fourchette=e=>{const m=String(e.range||'').match(/^\s*(\d+)\s*[-–]\s*(\d+)/);return !m?null:[+m[1],+m[2]]}
const sansCharge=e=>/^relev/i.test(norm(e.n))
const cranBase=e=>/halt/.test(norm(e.n))?2:2.5
const cleCran=e=>norm(e.n).replace(/[^a-z0-9]+/g,' ').trim()
const cranDe=e=>{const c=db.crans?.[cleCran(e)];return c>0&&c<=20?c:cranBase(e)}
const rirMoy=t=>{const n=String(t??'').match(/\d+/g);return n?moy(n.map(Number)):null}
// RIR demandé une semaine donnée ; gainage : pas de RIR à noter, on suppose le même effort chaque semaine
const demande=(x,e)=>sansRir(e)?x.phase===REGL.leger?4:2:rirMoy(rirPrevu(x,e))??0

/* cœur du calcul, sans rien lire de l'app.
   ex : {min,max,pas,corps} (pas = null sans charge), H : séances de la plus ancienne à la plus récente
   {leger,rir,t,s:[{k,r,i}]}, P : prochaine {leger,rir,t,n} */
function objectif(ex,H,P){
 const U=H.filter(h=>!h.leger&&h.s.length),D=U.at(-1);if(!D)return{a:'PREMIERE'}
 const tot=k=>k+ex.corps,note=s=>tot(s.k)*(1+(s.r+s.i)/30),R=P.rir
 const N=D.s.map(note);for(let i=N.length-2;i>=0;i--)N[i]=Math.max(N[i],N[i+1]) // une série faite plus tôt, donc moins fatigué, vaut au moins la suivante
 const L=(v,f)=>Array.from({length:P.n},(_,i)=>f(v[Math.min(i,v.length-1)],i))
 const prevu=(n,k)=>Math.max(1,Math.floor(30*(n/tot(k)-1)-R+1e-9)),reps=k=>L(N,n=>prevu(n,k)),cap=l=>l.map(x=>Math.min(x,ex.max))
 const K=D.s.map(s=>s.k),monte=K.some((k,i)=>i&&k>K[i-1]),baisse=!monte&&K.some(k=>k!==K[0]),tri=[...K].sort((a,b)=>b-a)
 const eq=D.s.map(s=>s.r+s.i-D.rir) // reps ramenées au RIR demandé ce jour-là
 // charge de travail : la plus lourde tenue sur au moins deux séries, dans la fourchette
 const bons=D.s.filter((s,i)=>eq[i]>=ex.min).map(s=>s.k).sort((a,b)=>b-a),W=monte?bons[1]??bons[0]??tri.at(-1):K[0]
 const o=(a,k,r)=>({a,k:Array.isArray(k)?k:r.map(()=>k),r}),moins=(k,p)=>k-Math.max(1,Math.round(k*p/ex.pas))*ex.pas,ok=k=>ex.corps?k>=0:k>0
 const unDePlus=(l,m)=>{const i=l.indexOf(Math.min(...l));if(l[i]<m)l[i]++;return l}
 if(P.leger)return o('LEGER',W,reps(W))
 if(!ex.pas){const l=reps(W);if(l.every(x=>x>=ex.max))return o('DIFFICILE',W,l.map(()=>ex.max));return o('REPS',W,R>=D.rir?unDePlus(cap(l),ex.max):cap(l))}
 if((P.t-H.at(-1).t)/864e5>REGL.arret){const k=moins(W,.1),z=ok(k)?k:W;return o('REPRISE',z,cap(reps(z)))}
 const ecart=(a,b)=>{const f=x=>x.s.map(note).sort((p,q)=>q-p),A=f(a),B=f(b),n=Math.min(A.length,B.length);let t=0;for(let i=0;i<n;i++)t+=(B[i]/A[i]-1)*100;return t/n}
 if(U.length>2){const[x,y,z]=U.slice(-3);if(ecart(x,y)<=REGL.baisse&&ecart(y,z)<=REGL.baisse){const k=moins(W,.05);if(ok(k))return o('ALLEGER',k,cap(reps(k)))}}
 // charge montée pendant la séance : on part directement sur la charge de travail, sans demander de reps en plus ce jour-là
 if(monte){const h=Math.max(ex.min,Math.min(ex.max,Math.floor(Math.max(...D.s.map((s,i)=>s.k>=W?eq[i]:0))+Math.max(0,D.rir-R))));return o('POSER',W,reps(W).map(x=>Math.min(x,h)))}
 const complet=D.s.length>=P.n,haut=m=>complet&&eq.every(x=>x>=m)
 if(baisse){ // charge baissée volontairement au fil des séries : on garde ce schéma
  const ks=L(K,k=>k);if(haut(ex.max)&&L(N,(n,i)=>prevu(n,ks[i]+ex.pas)).every(x=>x>=ex.min))return o('MONTER',ks.map(k=>k+ex.pas),cap(L(N,(n,i)=>prevu(n,ks[i]+ex.pas))))
  const l=cap(L(D.s.map(note),(n,i)=>prevu(n,ks[i])));return o(R<D.rir?'EFFORT':'REPS',ks,R>=D.rir?unDePlus(l,ex.max):l)}
 if(haut(ex.max)){const k=W+ex.pas,p=reps(k);if(Math.min(...p)>=ex.min||haut(ex.max+REGL.depasse))return o('MONTER',k,cap(p))
  return o('DEPASSER',W,reps(W).map(x=>Math.min(x+1,ex.max+REGL.depasse)))}
 if(eq.filter(x=>x<ex.min).length>eq.length/2&&ok(W-ex.pas))return o('BAISSER',W-ex.pas,cap(L(D.s.map(note),n=>prevu(n,W-ex.pas))))
 const l=cap(L(D.s.map(note),n=>prevu(n,W)));return R<D.rir?o('EFFORT',W,l):o(R>D.rir?'RETOUR':'REPS',W,unDePlus(l,ex.max))}

/* lien avec l'app */
function conseil(p,e){
 const f=fourchette(e);if(!f)return null
 const c=cleObj(e),H=[],X=[];let der=null
 for(let i=db.log.length-1;i>=0;i--){const x=db.log[i],y=x.ex.find(y=>cleObj(y)===c&&y.sets.some(s=>s.ok));if(!y)continue
  const rir=demande(x,y),s=y.sets.filter(s=>s.ok).map(s=>({k:+s.k||0,r:+s.r,i:sansRir(y)?rir:rirOK(s.i)?s.i:rir}));H.push({leger:x.phase===4,rir,t:x.end,s});X.push({x,y});der=s}
 // dernière fois dans un ordre inhabituel : l'objectif repart de la fois d'avant, faite dans l'ordre du programme
 if(H.length>1&&!H.at(-1).leger){const O=X.map(z=>ordreX(z.x)),k=cleO(X.at(-1).y),plan=p.ex.map(z=>({c:cleO(z),f:FAM[z.muscle]||'ptja'})),i=H.length-1,j=H.findLastIndex((h,n)=>n<i&&!h.leger)
  if(j>=0&&deplace(O[i],plan,k)&&!deplace(O[j],plan,k)&&cleO(X[j].y)===k){const t=H[i].t;H.splice(i,1);H.push({...H.splice(j,1)[0],t})}}
 const sc=sansCharge(e),max=der?Math.max(...der.map(s=>s.k)):0,pc=sc||lestable(e,max);if(der&&!pc&&max<=0)return null
 return{...objectif({min:f[0],max:f[1],pas:sc?null:cranDe(e),corps:pc?db.prot?.poids||70:0},H,{leger:p.phase===4,rir:demande(p,e),t:p.start||Date.now(),n:e.count}),f,H}}
const kgT=l=>l.every(k=>k===l[0])?nf(l[0],2)+' kg':l.map(k=>nf(k,2)).join(' / ')+' kg'
const butT=c=>(c.k.some(k=>k)?kgT(c.k)+' × ':'')+c.r.join(' / ')
const PHRASE={PREMIERE:c=>'Première fois : trouve une charge qui te laisse entre '+c.f[0]+' et '+c.f[1]+' reps.',LEGER:()=>'Semaine légère : même charge, ne force pas.',DIFFICILE:()=>'Fourchette remplie : passe à une version plus dure.',REPRISE:c=>'Plus de 14 jours sans : reprends à '+kgT(c.k)+'.',ALLEGER:c=>'Deux séances en baisse : allège à '+kgT(c.k)+'.',POSER:c=>'Tu as tenu '+kgT(c.k)+' : pars dessus dès la série 1.',MONTER:c=>'Fourchette remplie : monte à '+kgT(c.k)+'.',DEPASSER:()=>'Le cran suivant est trop gros : gagne encore des reps.',BAISSER:c=>'Trop lourd : descends à '+kgT(c.k)+'.',EFFORT:()=>'Même charge, plus près de l’échec cette semaine.',RETOUR:()=>'Retour à un RIR plus haut : moins de reps, c’est normal.',REPS:()=>'Même charge, vise une rep de plus.'}
const RAISON={PREMIERE:'L’app n’a pas encore de séance pour cet exercice. Note bien tes charges, tes reps et ton RIR : la prochaine fois, elle te proposera un objectif.',LEGER:'Le déload sert à récupérer. Cette semaine n’entre pas dans le calcul de ta progression.',DIFFICILE:'Toutes tes séries sont en haut de la fourchette. Ralentis la descente ou choisis une version plus dure.',REPRISE:'Après une longue pause, on repart environ 10 % plus bas. Ça revient vite.',ALLEGER:'Tu as perdu au moins 3 % deux fois de suite. C’est souvent de la fatigue : environ 5 % de moins pour repartir.',POSER:'La dernière fois, tu as monté la charge pendant la séance. Garder la plus lourde sur toutes les séries est déjà une surcharge, donc on ne demande pas de reps en plus aujourd’hui.',MONTER:'Toutes tes séries étaient en haut de la fourchette, au RIR prévu. Tu montes d’un cran, les reps redescendent, puis tu les regagnes.',DEPASSER:'Toutes tes séries sont en haut de la fourchette, mais le cran suivant te ferait passer en dessous. Tu gagnes d’abord quelques reps, jusqu’à 4 de plus.',BAISSER:'Plus de la moitié de tes séries étaient sous la fourchette, en tenant compte de ton RIR.',EFFORT:'Le RIR demandé baisse, donc tu peux faire un peu plus de reps. Ce n’est pas encore un progrès, c’est plus d’effort.',RETOUR:'Le RIR demandé remonte : à force égale, tu fais moins de reps.',REPS:'Tu n’as pas encore rempli la fourchette partout. Tu gardes la charge et tu cherches une seule rep de plus. Si tu ne l’as pas, l’objectif reste le même la prochaine fois : tu consolides.'}
const ligneBut=(p,e)=>{const c=conseil(p,e);return c?btn(c.k?'Objectif : '+butT(c):'Régler le cran de charge','voirBut()','but'):''}
function voirBut(){const p=activePlan(),e=p?.ex[focusEx],c=e&&conseil(phaseP(p),e);if(!c)return
 const D=c.H.filter(h=>!h.leger).at(-1),pas=cranDe(e),L=[1,1.25,2,2.5,5]
 feuille('<h2>'+(c.k?'Objectif : '+butT(c):'Première fois')+'</h2><p class="muted">'+esc(e.n)+'</p><p>'+PHRASE[c.a](c)+'</p><p class="muted">'+RAISON[c.a]+'</p>'+(D?'<p class="muted">Dernière fois : '+D.s.map(s=>(s.k?nf(s.k,2)+' × ':'')+s.r).join(', ')+'.</p>':'')+(sansCharge(e)?'':'<h3>Cran de charge</h3><p class="muted">Le plus petit saut possible dans ta salle pour cet exercice.</p><div class="puces">'+[...new Set([...L,pas])].sort((a,b)=>a-b).map(v=>'<button class="'+(v===pas?'on':'')+'" aria-pressed="'+(v===pas)+'" onclick="changerCran('+v+')">'+nf(v,2)+' kg</button>').join('')+'</div>')+'<p class="muted">C’est un repère, pas une obligation : change la charge ou les reps si besoin, l’app repart toujours de ce que tu as vraiment fait.</p>'+btn('Fermer','fermer()','full'))}
const phaseP=p=>p===db.a||!inCycle()?p:{...p,phase:viewed()}
function changerCran(v){const p=activePlan(),e=p?.ex[focusEx];if(!e)return;(db.crans??={})[cleCran(e)]=v;if(p===db.a)remplirBut(p,e,1);save();draw();voirBut()}
// préremplit les séries pas encore validées
// pk, pr : charge et reps proposées, pas encore touchées (affichées en discret)
function remplirBut(p,e,garde){const c=conseil(p,e);if(!c?.k)return;e.sets.forEach((s,j)=>{if(s.ok||j>=c.k.length)return;if(!garde||s.pk){s.k=c.k[j];s.pk=1}if(!garde||s.pr){s.r=c.r[j];s.pr=1}})}
function saisie(el,i,j,c){const s=db.a?.ex[i]?.sets[j];if(!s)return;s[c]=el.value;delete s['p'+c];el.classList.remove('propose');save()}
