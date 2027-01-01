/* ---------- forme, progression, calendrier du mois, photos ---------- */
const BLEU='#6fb7ff',JOUR=864e5
const QF=[['Ton énergie pendant la séance',['À plat','Faible','Moyenne','Bonne','À fond']],['Ton sommeil la nuit dernière',['Très mauvais','Mauvais','Moyen','Bon','Excellent']],['Ton moral aujourd’hui',['Très bas','Bas','Moyen','Bon','Excellent']]]
const formeOK=f=>Array.isArray(f)&&f.length===3&&f.every(v=>Number.isInteger(v)&&v>=1&&v<=5)
const formeP=x=>formeOK(x?.forme)?Math.round((x.forme.reduce((a,b)=>a+b,0)/3-1)*25):null
const moy=l=>l.length?l.reduce((a,b)=>a+b,0)/l.length:null
const pct=v=>{const r=Math.round(v*10)/10;return(r>0?'+':r<0?'−':'')+nf(Math.abs(r))+' %'}

/* questions de fin de séance */
let formeDe=null,rep=[0,0,0],versF='gain'
function noterForme(start,vers){const x=db.log.find(z=>z.start===start);if(!x)return go(vers);formeDe=start;versF=vers;rep=formeOK(x.forme)?[...x.forme]:[0,0,0];go('forme')}
function repond(i,v){rep[i]=v;const x=db.log.find(z=>z.start===formeDe);if(x&&formeOK(rep)){x.forme=[...rep];save()}draw()}
const echelle=(id,q,l,v,f)=>'<section class="qf"><h2 id="'+id+'">'+q+'</h2><div class="ech" role="group" aria-labelledby="'+id+'">'+l.map((t,k)=>'<button aria-pressed="'+(v===k+1)+'" aria-label="'+t+'" onclick="'+f(k+1)+'">'+(k+1)+'</button>').join('')+'</div><div class="bouts"><small>'+l[0]+'</small><b>'+(v?l[v-1]:'')+'</b><small>'+l[4]+'</small></div></section>'
function pageForme(){
 const n=rep.filter(Boolean).length,p=formeP({forme:rep}),x=db.log.find(z=>z.start===formeDe),k=x&&cleS(x.end),fin=x&&(db.phys[k]||k===cleS()&&semFinie())
 return '<h1>Comment tu te sens ?</h1><p class="muted">Pour voir plus tard si ta progression suit ta forme.</p>'+QF.map(([q,l],i)=>echelle('qf'+i,q,l,rep[i],v=>'repond('+i+','+v+')')).join('')+
 (p==null?'':'<p class="fscore"><b>'+p+' %</b> de forme aujourd’hui</p>')+(fin?'<div class="card">'+questionP(k,"notePhys('"+k+"',",'Ta semaine est finie. Par rapport à la semaine dernière, tu te sens :')+'</div>':'')+btn(n===3?'Continuer':'Passer',"go('"+versF+"')",n===3?'cta bleu':'full')
}

/* ressenti physique, une fois par semaine */
const OR='#f2c14e',RP={4:'Un peu plus musclé',3:'Pareil',2:'Un peu moins musclé'},sens=v=>v>3?1:v<3?-1:0,ETAT={1:'En hausse',0:'Stable','-1':'En baisse'}
const cleS=(t=Date.now())=>jIso(weekStart(t)),physOK=(k,v)=>jOK(k)&&Number.isInteger(v)&&v>=1&&v<=5
const semFinie=()=>inCycle()?!!programInfo().weeks[thisWeek()]?.every(z=>z.done):weekly().complete
const questionP=(k,f,q)=>'<section class="qf"><h2 id="qp">'+q+'</h2><div class="phr" role="group" aria-labelledby="qp">'+[4,3,2].map(v=>'<button aria-pressed="'+(db.phys[k]!=null&&sens(db.phys[k])===sens(v))+'" onclick="'+f+v+')">'+RP[v]+'</button>').join('')+'</div></section>'
function notePhys(k,v){db.phys[k]=v;save();draw()}
function physF(k,v){notePhys(k,v);fermer();avis('Ressenti noté')}
function feuillePhys(k){feuille('<h2>Ton ressenti physique</h2><p class="muted">Semaine du '+shortDay(jDate(k)).replace(/\.$/,'')+'. Fie-toi au miroir et à tes vêtements, sans te peser.</p>'+questionP(k,"physF('"+k+"',",'Par rapport à la semaine d’avant, tu te sens :')+btn('Fermer','fermer()','full'))}
function carteSemaine(){ // dès le samedi si la semaine est terminée, sinon du lundi au mercredi suivant
 const d=(new Date().getDay()+6)%7,k=d>4&&semFinie()?cleS():d<3?plusJ(cleS(),-7):null
 return !k||db.phys[k]||!db.log.some(x=>cleS(x.end)===k)?'':'<div class="prevu"><span class="ico" style="--c:'+OR+'">'+icon('stats')+'</span><span><b>Ton ressenti physique</b><small>Une question sur '+(d>4?'ta semaine':'la semaine dernière')+'</small></span><button class="faire" style="background:'+OR+'" onclick="feuillePhys(\''+k+'\')">Noter</button></div>'}

/* l'exemple fictif s'ajoute à l'affichage seulement */
const EX=typeof DEMO==='undefined'?null:DEMO,exVu=()=>!!EX&&!db.sansDemo,exSeul=()=>exVu()&&page==='stats'&&vueP==='courbes' // dans l'analyse, l'exemple ne se mélange pas aux vraies données
const tous=()=>[...(exSeul()?[]:db.log),...(exVu()?EX.log:[])].sort((a,b)=>b.end-a.end)
const tousC=()=>exVu()?[...db.cardio,...EX.cardio]:db.cardio
const tousP=()=>exSeul()?EX.phys:exVu()?{...EX.phys,...db.phys}:db.phys
// protéines par jour noté : un jour sans saisie n'est pas un zéro
const butV=()=>exSeul()?EX.but:but()||(exVu()?EX.but:0)
function tousG(){const r=exVu()?{...EX.prot}:{};if(exSeul())return r;for(const j in db.prot.j){const g=somme(db,j);if(g>0)r[j]=g}return r}
const VIO='#b3a0fa',tousF=()=>exVu()?[...photosL,...EX.photos.filter(f=>![].concat(db.demoPh||[]).includes(f.id))].sort((a,b)=>a.j<b.j?-1:1):photosL
const bandeau=()=>exVu()?'<div class="exemple"><span>Exemple fictif « '+EX.nom+' »</span>'+btn(exSeul()?'Voir mes données':'Masquer','db.sansDemo=true;save();draw()','ghost')+'</div>':EX?'<div class="exemple"><span>Tes données</span>'+btn('Voir l’exemple','db.sansDemo=false;save();draw()','ghost')+'</div>':''
function carteDemo(){return !exVu()||db.demoSuppr?'':'<div class="carteP"><button class="poster personal titan" onclick="vueP=\'mois\';go(\'stats\')"><strong>'+EX.nom+'</strong><span class="sub">Programme fictif, '+EX.log.length+' séances</span><span class="etq">Exemple</span></button><button class="plusmenu" aria-label="Options de '+EX.nom+'" onclick="menuDemo()">⋯</button></div>'}
function menuDemo(){feuille('<h2>'+EX.nom+'</h2><p class="muted">Programme fictif, pour voir Progrès rempli.</p>'+btn('Voir ses données',"fermer();vueP='courbes';go('stats')",'cta')+btn('Supprimer','otDemo()','full danger')+btn('Annuler','fermer()','full'))}
async function otDemo(){fermer();if(!await demander('Supprimer '+EX.nom+' ? Ses séances restent dans Progrès.'))return;db.demoSuppr=true;save();draw();avis(EX.nom+' supprimé, données gardées')}

const etiqForme=x=>{const p=formeP(x);return btn(p==null?'Noter ma forme':'Forme '+p+' %, modifier','noterForme('+x.start+",'"+(page==='gain'?'gain':'history')+"')",'full')}

/* indice de performance : chaque exercice est comparé à sa fois précédente, puis on fait la moyenne */
// dips et tractions : on soulève aussi son propre poids, le lest seul exagérerait les progrès
// au-delà d'un lest plausible, c'est une machine ou un tirage à la poulie : la charge notée est déjà la bonne
const lestable=(e,k)=>/^(dips|tractions?)(\s|,|$)/i.test(e.n.trim())&&!/machine|assist/i.test(e.n)&&(k||0)<=(/ou tirage/i.test(e.n)?40:60)
const poidsE=(e,s)=>(Number(s.k)||0)+(lestable(e,s.k)?db.prot?.poids||0:0),forceE=(e,s)=>force({k:poidsE(e,s),r:s.r})
const force=s=>(s.k||1)*(1+s.r/30),cleX=(x,e,s)=>(x.planId||x.name)+'|'+e.n.trim().toLowerCase()+'|'+(e.range||e.target)+(poidsE(e,s)?lestable(e,s.k)&&db.prot?.poids?'|lest':'':'|corps') // la fourchette de reps en fait partie : le lourd se compare au lourd, le léger au léger
const meilleure=e=>e.sets.filter(s=>s.ok).reduce((a,b)=>!a||(poidsE(e,b)?1:0)>(poidsE(e,a)?1:0)||!!poidsE(e,b)===!!poidsE(e,a)&&forceE(e,b)>forceE(e,a)?b:a,null)
// une rep faite en en gardant 2 en réserve vaut plus qu'une rep faite à l'échec : on ajoute le RIR prévu, pour ne pas confondre forcer plus et progresser
const progDeX=x=>typeof PROGRAMMES==='undefined'?null:Object.values(PROGRAMMES).find(g=>g.seances.some(q=>q.planId===x.planId))
const sansRir=e=>!!e.libre||e.muscle==='Gainage'
const rirPrevu=(x,e)=>{const g=Number.isInteger(x.phase)&&progDeX(x);return g?String(e.rir??g.effort[x.phase]??''):''}
// RIR noté sur la série, sinon celui prévu par le programme, sinon inconnu (null)
function reserve(x,e,q){if(sansRir(e))return 0;if(rirOK(q.i))return q.i;const n=rirPrevu(x,e).match(/\d+/g);return n?moy(n.map(Number)):null}
const rirOK=i=>Number.isInteger(i)&&i>=0&&i<=4,rirT=s=>rirOK(s.i)?', RIR '+(s.i===4?'4+':s.i):''
function choixRir(x,e,s,oc,nom){const p=rirPrevu(x,e),seul=/^[0-4]$/.test(p),v=rirOK(s.i)?s.i:seul?+p:''
 return '<select class="rir'+(s.ok?' lu':rirOK(s.i)?'':' propose')+'" aria-label="'+nom+'" onchange="'+oc+'">'+(seul?'':'<option value="">'+(p?esc(p):'–')+'</option>')+[0,1,2,3,4].map(n=>'<option value="'+n+'"'+(n===v?' selected':'')+'>'+(n===4?'4+':n)+'</option>').join('')+'</select>'}
function noterRir(i,j,v){const s=db.a?.ex[i]?.sets[j];if(!s)return;if(v==='')delete s.i;else s.i=+v;save();document.activeElement?.classList.remove('propose')}
const TOL=.035 // environ une rep : une baisse aussi petite peut venir d'un jour de fatigue
// toutes les séries comptent, de la meilleure à la moins bonne : garder ses reps sur les dernières séries est aussi un progrès, surtout avec des repos courts
const niveauxS=(x,e,s)=>{const h=e.sets.filter(q=>q.ok&&!!poidsE(e,q)===!!poidsE(e,s)&&lestable(e,q.k)===lestable(e,s.k)).map(q=>({q,z:reserve(x,e,q)})).reduce((h,{q,z},_,l)=>{const f=z=>force({k:poidsE(e,q),r:q.r+z});h.push(f(z??0));h.brut.push(f(0));h.su=h.su&&z!=null;return h},Object.assign([],{brut:[],su:true}));h.sort((a,b)=>b-a);h.brut.sort((a,b)=>b-a);return h}
const ecartS=(A,B)=>{const su=A.su&&B.su,a=su?A:A.brut,b=su?B:B.brut;return moy(a.slice(0,b.length).map((h,i)=>Math.log(h/b[i])))} // sans RIR connu des deux côtés, on compare seulement charges et reps ; même nombre de séries des deux côtés
// ordre des exercices : un exercice n'est comparé qu'à une fois où il était au même rang face aux exercices qui fatiguent les mêmes muscles
const FAM={Pecs:'p',Triceps:'p','Épaules':'pt',Dos:'t',Biceps:'t',Quadriceps:'j',Ischios:'j',Fessiers:'j',Adducteurs:'j',Mollets:'j',Abdos:'a',Gainage:'a'}
const cleO=e=>e.n.trim().toLowerCase()+'|'+(e.range||e.target),ordreX=x=>ordreFait(x).filter(e=>e.sets.some(s=>s.ok)).map(e=>({c:cleO(e),f:FAM[e.muscle]||'ptja'}))
function deplace(A,B,c){const a=A.findIndex(z=>z.c===c),b=B.findIndex(z=>z.c===c);if(a<0||b<0)return false
 return A.some((z,i)=>{if(i===a||![...z.f].some(l=>A[a].f.includes(l)))return false;const j=B.findIndex(y=>y.c===z.c);return j>=0&&i<a!==j<b})}
function serieP(liste){
 const av={},out=[],nb={},fin={};let v=0,total=0,avant=null,deb=0 // deb : niveau atteint au début du cycle en cours
 const L=liste||tous();for(let i=L.length-1;i>=0;i--){const x=L[i],r={x,t:x.end,v,d:null,f:formeP(x),ex:[],dep:[]};out.push(r)
  if(x.phase===4)continue // le déload est léger exprès, il ne compte pas comme une baisse
  const pr=x.planId?x.planId.replace(/\d+$/,''):'perso';if(pr!==avant){if(avant)fin[avant]=v;deb=v;avant=pr}
  total++;nb[pr]=(nb[pr]||0)+1;const autres=total-nb[pr]
  const l=[],vus=new Set(),O=ordreX(x);for(const e of x.ex){const s=meilleure(e);if(!s)continue;const k=cleX(x,e,s);if(vus.has(k))continue;vus.add(k);const h=niveauxS(x,e,s),w=av[k];if(!w){av[k]={q:[{f:h,s,ts:x.end,O,n:0}],n:0,t:x.end,p:pr,o:autres,m:GROUPE[e.muscle]||'Autres'};continue}
   // un repère par ordre ; n : progrès déjà compté quand ce repère a été pris, pour ne jamais compter deux fois le même
   const c=cleO(e),a=w.q.filter(q=>!deplace(O,q.O,c)).sort((a,b)=>b.ts-a.ts)[0]
   if(!a){w.q.push({f:h,s,ts:x.end,O,n:w.n});w.t=x.end;w.o=autres;r.dep.push({n:e.n,s});continue}
   let g=ecartS(h,a.f)+a.n-w.n;const n=a.f.length,ref=a.s,tr=a.ts,garde=()=>{a.f=h;a.s=s;a.ts=x.end;a.O=O}
   if(autres-w.o>=5){g=g>0?Math.max(0,g-Math.max(0,deb-(fin[pr]??deb))):0;garde();w.n+=g;a.n=w.n} // retour sur un ancien cycle : seul le gain pas encore compté s'ajoute, et se réhabituer n'est pas régresser
   else if(g<0&&g>-TOL)g=0;else{garde();w.n+=g;a.n=w.n}
   w.t=x.end;w.o=autres;l.push(g);r.ex.push({n:e.n,k,s,g,ref,tr,q:Math.min(h.length,n),m:w.m})}
  if(l.length){const vus6=Object.values(av).filter(a=>a.p===pr&&x.end-a.t<42*JOUR),n=vus6.length;r.mg={};for(const z of r.ex)r.mg[z.m]=(r.mg[z.m]||0)+z.g/vus6.filter(a=>a.m===z.m).length;r.d=(Math.exp(moy(l))-1)*100;v+=l.reduce((a,b)=>a+b,0)/n;r.v=v}}
 return out}
let vueP='courbes',duree=30
const onglet=v=>{vueP=v;scrollTo(0,0);draw()}
// l'historique est rangé ici, à côté de l'analyse, et plus dans le menu du bas
const enteteP=()=>'<h1>Progrès</h1><div class="seg quatre">'+[['courbes','Analyse'],['mois','Calendrier'],['histo','Historique'],['photos','Photos']].map(([k,l])=>'<button aria-pressed="'+(page==='history'?k==='histo':k===vueP)+'" onclick="'+(k==='histo'?"go('history')":"vueP='"+k+"';go('stats')")+'">'+l+'</button>').join('')+'</div>'
function progres(){
 return enteteP()+(vueP==='courbes'?'':bandeau())+(vueP==='mois'?vueMois():vueP==='photos'?vuePhotos():vueCourbes())}
let tracé=[]
/* période : un raccourci (1 mois, 3 mois…), un mois précis, ou deux dates */
let plage=null // {a,b} jours inclus, m = mois si c'est un mois entier
const debutJ=j=>{const[a,b,c]=j.split('-').map(Number);return+new Date(a,b-1,c)}
const bornes=()=>plage?[debutJ(plage.a),debutJ(plusJ(plage.b,1))-1]:[duree?debutJ(cleS(Date.now()-duree*JOUR)):0,Infinity] // on part d'un lundi : jamais de semaine coupée au début
const nomM=m=>new Date(+m.slice(0,4),+m.slice(5)-1,1,12).toLocaleDateString('fr-FR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())
const nomPl=()=>plage.m?nomM(plage.m):'Du '+dateC(plage.a)+' au '+dateC(plage.b)
function moisDe(m){const[a,b]=m.split('-').map(Number);plage={a:m+'-01',b:m+'-'+String(new Date(a,b,0).getDate()).padStart(2,'0'),m}}
function voirMoisA(m){moisDe(m);fermer();draw();scrollTo(0,0)}
function raccourci(d){duree=d;plage=null;draw()}
const moisAvec=()=>[...new Set(tous().map(x=>jIso(x.end).slice(0,7)))].sort()
function periode(){
 const h='<div class="per2 cinq">'+[[30,'1 mois'],[90,'3 mois'],[365,'1 an'],[0,'Tout']].map(([d,t])=>'<button aria-pressed="'+(!plage&&d===duree)+'" onclick="raccourci('+d+')">'+t+'</button>').join('')+'<button aria-pressed="'+!!plage+'" onclick="feuillePeriode()">Choisir</button></div>'
 if(!plage)return h
 const L=plage.m?moisAvec():[],av=L.filter(m=>m<plage.m).at(-1),ap=L.find(m=>m>plage.m),f=(m,t,n)=>btn(t+'<span class="sr">'+n+'</span>',m?"voirMoisA('"+m+"')":'','fl'+(m?'':' inv'))
 return h+'<div class="row plg">'+(plage.m?f(av,'‹','Mois précédent'):'')+'<button class="nomp" onclick="feuillePeriode()">'+nomPl()+'</button>'+(plage.m?f(ap,'›','Mois suivant'):'')+'</div>'}
function feuillePeriode(){
 const L=moisAvec(),A={};for(const m of L)(A[m.slice(0,4)]??=[]).push(m)
 feuille('<h2>Quelle période ?</h2>'+Object.keys(A).sort().reverse().map(a=>'<h3 class="an">'+a+'</h3><div class="gmo">'+A[a].reverse().map(m=>'<button class="'+(plage?.m===m?'on':'')+'" onclick="voirMoisA(\''+m+'\')">'+nomM(m).replace(/ \d+$/,'')+'</button>').join('')+'</div>').join('')+
 '<h3 class="an">Dates précises</h3><div class="deux"><label>Du<input id="pa" type="date" max="'+jIso()+'" value="'+(plage?.a||plusJ(jIso(),-30))+'"></label><label>Au<input id="pb" type="date" max="'+jIso()+'" value="'+(plage&&plage.b<jIso()?plage.b:jIso())+'"></label></div>'+btn('Voir ces dates','voirDates()','cta')+btn('Fermer','fermer()','full'))}
function voirDates(){let a=val('pa'),b=val('pb');if(!jOK(a)||!jOK(b))return avertir('Choisis les deux dates.');if(a>b)[a,b]=[b,a];plage={a,b};fermer();draw();scrollTo(0,0)}
// performance d'une période : la moyenne exacte des exercices comparés, programme par programme, puis on additionne les programmes
function fenetre(){
 const[t0,t1]=bornes(),l=serieP().filter(p=>p.t>=t0&&p.t<=t1).map(p=>({...p,pr:progDe(p.x)})),T={},M={}
 for(const p of l)for(const z of p.ex){(T[p.pr]??=new Set()).add(z.k);(M[p.pr+'|'+z.m]??=new Set()).add(z.k)}
 let v=0;return l.map(p=>{const mg={};for(const z of p.ex){v+=z.g/T[p.pr].size;mg[z.m]=(mg[z.m]||0)+z.g/M[p.pr+'|'+z.m].size}return{...p,mg,v,y:(Math.exp(v)-1)*100}})}
// jusqu'à un mois : un point par séance (ou par jour) ; au-delà : la moyenne de la semaine
const courte=()=>plage?(debutJ(plage.b)-debutJ(plage.a))/JOUR<=31:duree===30
const QN=['Énergie','Sommeil','Moral'];let detF=null
let parSem=false // sur un mois : détail, ou moyenne de la semaine
const choixPas=()=>!courte()||met!=='forme'&&met!=='prot'?'':'<div class="pas2" role="group" aria-label="Précision">'+[[false,met==='prot'?'Jour':'Séance'],[true,'Semaine']].map(([v,t])=>'<button aria-pressed="'+(parSem===v)+'" onclick="voirPas('+v+')">'+t+'</button>').join('')+'</div>'
function voirPas(v){if(parSem===v)return;parSem=v;const y=scrollY;draw();scrollTo(0,y)}
function voirQ(i){detF=detF===i?null:i;const y=scrollY;draw();scrollTo(0,y)}
function pointsF(l,jour){
 const v=p=>detF==null?p.f:(p.x.forme[detF]-1)*25,F=l.filter(p=>p.f!=null);if(jour)return F.map(p=>({t:p.t,y:v(p)}))
 const M=new Map();for(const p of F){const k=cleS(p.t);if(!M.has(k))M.set(k,[]);M.get(k).push(v(p))}
 return[...M].map(([k,a])=>({k,t:+jDate(k),y:moy(a)}))}
/* une seule question : est-ce que je progresse ? */
let sems=[],courts={}
// un point par semaine : performance, forme, protéines, et ressenti cumulé
function semaines(l){
 const M=new Map(),G={},P=tousP(),N={};let cu=0;for(const p of l){const k=cleS(p.t);if(!M.has(k))M.set(k,{k,t:+jDate(k),f:[]});const w=M.get(k);w.v=p.v;if(p.f!=null)w.f.push(p.f)}
 for(const k of Object.keys(P).filter(k=>physOK(k,P[k])).sort())N[k]=cu+=sens(P[k])
 for(const[j,g]of Object.entries(tousG()))(G[cleS(+jDate(j))]??=[]).push(g)
 return[...M.values()].map(w=>({k:w.k,t:w.t,v:w.v,forme:moy(w.f),ressenti:N[w.k]??null,rs:w.k in N?sens(P[w.k]):null,prot:G[w.k]?moy(G[w.k]):null}))}
const valC=(c,v)=>v==null?'non noté':c==='forme'?Math.round(v)+' %':c==='prot'?nf(v,0)+' g':ETAT[v]
const SEUIL=1,etatD=d=>d==null?'attente':d>=SEUIL?'monte':d<=-SEUIL?'baisse':'plat'
const pctR=d=>{const e=etatD(d);return e==='attente'?'–':e==='plat'?'Stable':(d>0?'+':'−')+nf(Math.abs(d),0)+' %'}
const CLR={monte:'hx',baisse:'bx',plat:'',attente:''}
const nomPer=()=>plage?(plage.m?'en '+nomM(plage.m).toLowerCase():'du '+dateC(plage.a)+' au '+dateC(plage.b)):({30:'en 1 mois',90:'en 3 mois',365:'en 1 an'})[duree]||'depuis le début'
const serieT=s=>(s.k?nf(s.k,2)+' kg × ':'')+s.r+(s.k?'':' reps')+rirT(s)
/* analyse : une mesure à la fois. Vignettes en haut, grand visuel, une phrase, un graphique, puis les chiffres clés */
let met='perf'
const MES={perf:['Performance','var(--a)'],forme:['Forme',BLEU],prot:['Protéines',VIO],ressenti:['Ressenti',OR]}
function choisirMes(k){if(k!==met)detF=null;met=k;const x=$('.vigs')?.scrollLeft||0;draw();const v=$('.vigs');if(v){v.scrollLeft=x;v.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'})}}
const polaire=(a,r=88)=>[(100+r*Math.sin(a*Math.PI/180)).toFixed(2),(100-r*Math.cos(a*Math.PI/180)).toFixed(2)]
const arc=(a,b)=>{if(b<a)[a,b]=[b,a];return 'M'+polaire(a).join(' ')+'A88 88 0 '+(b-a>180?1:0)+' 1 '+polaire(b).join(' ')}
// jauge ouverte en bas : le milieu, c'est 0 % ; à droite tu progresses, à gauche tu recules
function jaugeP(d){
 const R=d==null?10:[10,20,50,100].find(r=>Math.abs(d)<=r)||100,a=d==null?0:Math.max(-1,Math.min(1,d/R))*130,c=d==null?'':etatD(d)==='baisse'?'#f08a72':etatD(d)==='monte'?'#6cc497':'var(--os)',[x,y]=polaire(a)
 return '<path d="'+arc(-130,130)+'" class="fondj"/>'+(d!=null&&Math.abs(a)>1?'<path d="'+arc(0,a)+'" stroke="'+c+'" class="traitj"/>':'')+'<path d="M100 3V21" stroke="var(--doux)" stroke-width="2"/>'+(d==null?'':'<circle cx="'+x+'" cy="'+y+'" r="9" fill="'+c+'" stroke="var(--fond)" stroke-width="4"/>')}
const anneauP=(p,c)=>'<circle cx="100" cy="100" r="88" class="fondj"/>'+(p>0?'<circle cx="100" cy="100" r="88" stroke="'+c+'" class="traitj" pathLength="100" stroke-dasharray="'+Math.min(100,p*100).toFixed(1)+' 100" transform="rotate(-90 100 100)"/>':'')
const visuel=(svg,gros,petit,cl,lab)=>'<div class="visu'+(svg.includes('M100 3')?' ouv':'')+'"><svg viewBox="0 0 200 200" fill="none" role="img" aria-label="'+lab+'">'+svg+'</svg><div class="tetp '+cl+'"><b class="'+(gros.length>6?'lg':'')+'">'+gros+'</b><span>'+petit+'</span></div></div>'
const cles=l=>'<div class="cles'+(l.length===3?' trois':'')+'">'+l.map(([t,v,s,f])=>{const h='<span>'+t+(f?'<svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>':'')+'</span><b>'+v+'</b>'+(s?'<small>'+s+'</small>':'');return f?'<button onclick="'+f+'">'+h+'</button>':'<div>'+h+'</div>'}).join('')+'</div>'
const dansPer=j=>{const[t0,t1]=bornes(),t=+jDate(j);return t>=t0&&t<=t1}
function vueCourbes(){
 if(!tous().length)return '<p>Termine ta première séance pour voir ta progression ici.</p>'+btn('Ma séance',"go('lift')",'cta')
 const l=tracé=fenetre(),per=periode()
 if(!l.length)return per+'<p class="muted">Aucune séance sur cette période.</p>'+(plage?btn('Choisir une autre période','feuillePeriode()','full'):'')+bandeau()
 sems=semaines(l);const F={perf:fichePerf,forme:ficheForme,prot:ficheProt,ressenti:ficheRess},X=Object.fromEntries(Object.keys(F).map(k=>[k,F[k](l)])),x=X[met];courts=X
 return per+'<div class="vigs" role="group" aria-label="Mesure">'+Object.entries(MES).map(([k,[t,c]])=>'<button aria-pressed="'+(k===met)+'" style="--c:'+c+'" onclick="choisirMes(\''+k+'\')"><i></i><span>'+t+'<b>'+X[k].court+'</b></span></button>').join('')+'</div>'+
 '<section class="ana" style="--c:'+MES[met][1]+'">'+x.visu+'<h2>'+x.T+'</h2>'+(x.s?'<p class="muted">'+x.s+'</p>':'')+(x.courbe?'<div class="gra"><div class="teteg"><p id="sel" class="sel"></p>'+choixPas()+'</div><svg id="fg" role="img" aria-label="'+MES[met][0]+', semaine par semaine"></svg>'+'</div>':'')+(x.cles||'')+(x.bas||'')+'</section>'+bandeau()}
const guidePerf=()=>'<details class="guide"><summary>Comment c’est calculé</summary><p><b>+6 %</b> : comme si tu soulevais 6 % plus lourd, à reps et effort égaux.</p><p>Chaque exercice est comparé à lui-même : charge, reps et RIR. Puis l’app fait la moyenne.</p><p>Exercices inversés dans ta séance : ils ne sont pas comparés ce jour-là, seulement la prochaine fois où tu les refais dans le même ordre.</p><p>De −1 à +1 %, c’est stable. Le déload ne compte pas.</p><p>Dips et tractions : ton poids est ajouté au lest'+(db.prot?.poids?' ('+nf(db.prot.poids)+' kg)':', si tu l’as indiqué dans ton profil')+'.</p></details>'
function fichePerf(l){
 const B=bilan(l),ok=B.e!=='attente',v=ok?pctR(B.d):'–'
 return{court:v,T:B.T,s:B.s,courbe:ok,visu:visuel(jaugeP(ok?B.d:null),v,nomPer(),CLR[B.e],'Performance '+nomPer()+' : '+v),cles:parMuscle(),bas:guidePerf()}}
function ficheForme(l){
 const F=l.filter(p=>p.f!=null);if(!F.length)return{court:'–',T:'Rien de noté',s:'Réponds aux trois questions à la fin de ta séance pour suivre ta forme.',visu:visuel(anneauP(0),'–',nomPer(),'','Forme non notée')}
 const m=Math.round(moy(F.map(p=>p.f))),P=[0,1,2].map(i=>Math.round((moy(F.map(p=>p.x.forme[i]))-1)*25))
 return{court:m+' %',T:m>=60?'Tu es en forme':m>=45?'Forme moyenne':'Forme basse',visu:visuel(anneauP(m/100,BLEU),m+' %','moyenne de '+F.length+(F.length>1?' séances':' séance'),'','Forme moyenne '+m+' %'),courbe:sems.some(w=>w.forme!=null),cles:'<div class="cles trois choixQ">'+QN.map((n,i)=>'<button aria-pressed="'+(detF===i)+'" onclick="voirQ('+i+')"><span>'+n+'</span><b>'+P[i]+' %</b></button>').join('')+'</div>'}}
function ficheProt(){
 const G=Object.entries(tousG()).filter(([j])=>dansPer(j)).sort(([a],[b])=>a<b?-1:1),o=butV()
 if(!G.length)return{court:'–',T:'Rien de noté',s:'Ajoute ce que tu manges dans Protéines pour voir ta moyenne ici.',visu:visuel(anneauP(0),'–',nomPer(),'','Protéines non notées'),bas:btn('Noter mes protéines','voirProt()','full')}
 const g=G.map(([,v])=>v),m=Math.round(moy(g)),n=o?g.filter(v=>v>=o).length:0,q=o?o-m:0
 return{court:nf(m,0)+' g',T:!o?'Pas encore d’objectif':q<=0?'Objectif atteint en moyenne':'Il te manque '+nf(q,0)+' g par jour',visu:visuel(anneauP(o?m/o:0,VIO),nf(m,0)+' g','par jour','','Protéines, moyenne de '+m+' grammes par jour'),courbe:sems.some(w=>w.prot!=null),
  cles:cles([['Objectif',o?nf(o,0)+' g':'À choisir','',exSeul()?'':'feuilleBut()'],['Jours réussis',o?n+' sur '+g.length:'–']])}}
function ficheRess(){
 const R=Object.entries(tousP()).filter(([k,v])=>physOK(k,v)&&dansPer(plusJ(k,3))).map(([,v])=>sens(v))
 if(!R.length)return{court:'–',T:'Rien de noté',s:'Une question te sera posée à la fin de chaque semaine.',visu:visuel(anneauP(0),'–',nomPer(),'','Ressenti non noté')}
 const p=R.filter(v=>v>0).length,b=R.filter(v=>v<0).length,m=moy(R),e=m>.34?1:m<-.34?-1:0
 return{court:{1:'En hausse',0:'Stable','-1':'En baisse'}[e],T:{1:'Tu te sens plus musclé',0:'Pas de changement','-1':'Tu te sens moins musclé'}[e],visu:visuel(anneauP(p/R.length,OR),p+' sur '+R.length,p>1?'semaines en hausse':'semaine en hausse','','Plus musclé '+p+' semaines sur '+R.length),courbe:sems.some(w=>w.ressenti!=null),cles:cles([['Plus musclé',p+' sem.'],['Pareil',(R.length-p-b)+' sem.'],['Moins musclé',b+' sem.']])}}
function bilan(l){
 const comp=l.filter(p=>p.d!=null).length,d=l.at(-1).y,fini=bornes()[1]<Date.now()
 if(comp<3)return{e:'attente',T:fini?'Pas assez de séances':'Encore un peu tôt',s:fini?'':'Refais tes séances une fois pour comparer.'}
 const e=etatD(d);return{e,d,s:'',T:(fini?{monte:'Tu as progressé',plat:'Tu as stagné',baisse:'Tu as reculé'}:{monte:'Tu progresses',plat:'Tu stagnes',baisse:'Tu recules'})[e]}}
/* une courbe simple, en %, avec lecture au doigt */
function ligneG(g,pts,H,lire,plus=[],o={}){
 const co=o.c||'var(--a)',fx=o.f||(v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+' %')
 const W=g.clientWidth,D=W-(o.f&&!o.f(1)?0:48),t0=pts[0].t,t1=pts.at(-1).t,X=t=>t1===t0?D/2:8+(t-t0)/(t1-t0)*(D-16)
 let a=o.a??Math.min(0,...pts.map(p=>p.y)),b=o.b??Math.max(0,...pts.map(p=>p.y));const pas=[1,2,5,10,20,25,50,100,200].find(p=>Math.ceil(b/p)-Math.floor(a/p)<=3)||500;a=Math.floor(a/pas)*pas;b=Math.max(Math.ceil(b/pas)*pas,a+pas*2)
 const Y=v=>10+(H-38)*(1-(v-a)/(b-a));let R='';for(let v=a;v<=b;v+=pas)R+='<path d="M0 '+Y(v)+'H'+D+'" stroke="#ffffff'+(v?'14':'33')+'"/><text x="'+W+'" y="'+(Y(v)+4)+'" text-anchor="end">'+fx(v)+'</text>'
 if(o.ref)R+='<path d="M0 '+Y(o.ref)+'H'+D+'" stroke="'+co+'" stroke-opacity=".55" stroke-dasharray="4 5"/>'
 g.setAttribute('viewBox','0 0 '+W+' '+H);g.style.height=H+'px'
 const tr=plus.map(o=>{const q=pts.filter(p=>p[o.k]!=null),vs=q.map(p=>p[o.k]);let x=0,z=100;if(o.k!=='forme'&&vs.length){x=Math.min(...vs);z=Math.max(...vs);const m=Math.max(0,(o.k==='prot'?60:4)-(z-x))/2;x-=m;z+=m}return{...o,q,Y:v=>10+(H-38)*(1-(v-x)/(z-x))}})
 g.innerHTML=R+tr.map(o=>o.q.length>1?'<path d="M'+o.q.map(p=>X(p.t).toFixed(1)+' '+o.Y(p[o.k]).toFixed(1)).join('L')+'" fill="none" stroke="'+o.c+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>':'').join('')+(pts.length>1?'<path d="M'+pts.map(p=>X(p.t).toFixed(1)+' '+Y(p.y).toFixed(1)).join('L')+'" fill="none" stroke="'+co+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>':'')+'<path id="fil" stroke="#f4f3f1" stroke-opacity=".45" d=""/>'+plus.map(o=>'<circle class="pt" r="4.5" fill="'+o.c+'" stroke="#141416" stroke-width="2"/>').join('')+'<circle class="pp" r="6" fill="'+co+'" stroke="#141416" stroke-width="2.500"/><text x="0" y="'+(H-3)+'">'+shortDay(new Date(t0))+'</text>'+(t1>t0?'<text x="'+D+'" y="'+(H-3)+'" text-anchor="end">'+shortDay(new Date(t1))+'</text>':'')
 const c=g.querySelector('.pp'),cs=[...g.querySelectorAll('.pt')];let fin=null
 const pose=(i,doigt)=>{const p=pts[i];c.setAttribute('cx',X(p.t));c.setAttribute('cy',Y(p.y));tr.forEach((o,n)=>{const e=doigt?p:o.q.at(-1),v=e?.[o.k];cs[n].style.display=v==null?'none':'';if(v!=null){cs[n].setAttribute('cx',X(e.t));cs[n].setAttribute('cy',o.Y(v))}});g.querySelector('#fil').setAttribute('d',doigt?'M'+X(p.t)+' 4V'+(H-24):'');lire?.(p,doigt)}
 pose(pts.length-1,false)
 // on touche : la semaine s'affiche ; quelques secondes après avoir lâché, tout revient
 const bouge=e=>{clearTimeout(fin);const x=e.clientX-g.getBoundingClientRect().left;let k=0;pts.forEach((p,i)=>{if(Math.abs(X(p.t)-x)<Math.abs(X(pts[k].t)-x))k=i});pose(k,true)},lache=()=>{clearTimeout(fin);fin=setTimeout(()=>{if(g.isConnected)pose(pts.length-1,false)},3500)}
 g.onpointerdown=bouge;g.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)bouge(e)};g.onpointerup=g.onpointercancel=g.onpointerleave=lache}
// lecture au doigt : l'indice de la semaine la plus proche, puis retour au repos
function lecture(g,xs,pose){let fin=null;const bouge=e=>{clearTimeout(fin);const x=e.clientX-g.getBoundingClientRect().left;let k=0;xs.forEach((v,i)=>{if(Math.abs(v-x)<Math.abs(xs[k]-x))k=i});pose(k)},lache=()=>{clearTimeout(fin);fin=setTimeout(()=>{if(g.isConnected)pose(-1)},3500)}
 g.onpointerdown=bouge;g.onpointermove=e=>{if(e.pointerType==='mouse'||e.buttons)bouge(e)};g.onpointerup=g.onpointercancel=g.onpointerleave=lache;pose(-1)}
// performance en grand, puis forme, protéines et ressenti dessous : même axe de temps, chacun sa ligne
function pile(g,P,dire){
 const W=g.clientWidth,D=W-46,t0=P[0].t,t1=P.at(-1).t,X=t=>t1===t0?D/2:8+(t-t0)/(t1-t0)*(D-16),bas=146,LG=[['forme','Forme',BLEU],['prot','Protéines',VIO],['ressenti','Ressenti',OR]],H=184+LG.length*64
 let a=Math.min(0,...P.map(p=>p.y)),b=Math.max(0,...P.map(p=>p.y));const pas=[1,2,5,10,20,25,50,100,200].find(p=>Math.ceil(b/p)-Math.floor(a/p)<=3)||500;a=Math.floor(a/pas)*pas;b=Math.max(Math.ceil(b/pas)*pas,a+pas*2)
 const Y=v=>10+(bas-10)*(1-(v-a)/(b-a)),pt=v=>(v>0?'+':v<0?'−':'')+Math.abs(v)+' %',tr=(q,f,c,w)=>q.length>1?'<path d="M'+q.map(f).join('L')+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round"/>':''
 let h='';for(let v=a;v<=b;v+=pas)h+='<path d="M0 '+Y(v)+'H'+D+'" stroke="#ffffff'+(v?'14':'33')+'"/><text x="'+W+'" y="'+(Y(v)+4)+'" text-anchor="end">'+pt(v)+'</text>'
 h+=tr(P,p=>X(p.t).toFixed(1)+' '+Y(p.y).toFixed(1),'var(--a)',3)+'<text x="0" y="'+(bas+22)+'">'+shortDay(new Date(t0))+'</text>'+(t1>t0?'<text x="'+D+'" y="'+(bas+22)+'" text-anchor="end">'+shortDay(new Date(t1))+'</text>':'')
 const L=LG.map(([k,n,c],i)=>{const y=196+i*64,q=P.filter(p=>p[k]!=null),vs=q.map(p=>p[k]),o=k==='prot'?butV():0;let m=Math.min(...vs,o||1e9),z=Math.max(...vs,o||-1e9);const e=Math.max(0,({prot:40,forme:30,ressenti:2})[k]-(z-m))/2;m-=e;z+=e
  const yv=v=>y+44-(v-m)/(z-m||1)*24
  h+='<path d="M0 '+(y-13)+'H'+W+'" stroke="#ffffff14"/><circle cx="5" cy="'+(y+3)+'" r="5" fill="'+c+'"/><text class="nl" x="17" y="'+(y+8)+'">'+n+'</text><text class="vl" x="'+W+'" y="'+(y+8)+'" text-anchor="end"></text>'
  h+=(o&&vs.length?'<path d="M0 '+yv(o)+'H'+D+'" stroke="'+c+'" stroke-opacity=".5" stroke-dasharray="3 5"/>':'')+(q.length>1?tr(q,p=>X(p.t).toFixed(1)+' '+yv(p[k]).toFixed(1),c,2):q.map(p=>'<circle cx="'+X(p.t)+'" cy="'+yv(p[k])+'" r="3.5" fill="'+c+'"/>').join(''))
  return{k,c,yv,y}})
 g.setAttribute('viewBox','0 0 '+W+' '+H);g.style.height=H+'px'
 g.innerHTML='<path id="fil" stroke="#f4f3f1" stroke-opacity=".4" d=""/>'+h+'<circle class="pp" r="6" fill="var(--a)" stroke="#141416" stroke-width="2.5"/>'+L.map(l=>'<circle class="pt" r="4.5" fill="'+l.c+'" stroke="#141416" stroke-width="2"/>').join('')
 const fil=g.querySelector('#fil'),pp=g.querySelector('.pp'),cs=g.querySelectorAll('.pt'),vl=g.querySelectorAll('.vl')
 lecture(g,P.map(p=>X(p.t)),i=>{const on=i>=0,p=P[on?i:P.length-1];pp.setAttribute('cx',X(p.t));pp.setAttribute('cy',Y(p.y));fil.setAttribute('d',on?'M'+X(p.t)+' 4V'+(H-4):'')
  L.forEach((l,n)=>{const v=p[l.k],m=on&&v!=null;cs[n].style.display=m?'':'none';if(m){cs[n].setAttribute('cx',X(p.t));cs[n].setAttribute('cy',l.yv(v))}
   const R=l.k==='ressenti',c=courts[l.k].court;vl[n].textContent=on?valC(l.k,R?p.rs:v):c==='–'?'non noté':R?c:'moy. '+c})
  dire(p,on)})}
function tracerForce(){
 const g=$('#fg');if(!g||!sems.length)return
 const sel=$('#sel'),a=new Date(sems[0].t),z=new Date(sems.at(-1).t),repos=sems.length>1?shortDay(a)+' – '+shortDay(z):'Semaine du '+shortDay(a),sm=p=>p.k?'Semaine du '+shortDay(new Date(p.t))+' : ':'Départ : '
 if(met!=='perf'){
  const jour=courte()&&met!=='ressenti'&&!parSem,o=butV(),nom=met==='forme'&&detF!=null?QN[detF]+', ':''
  const P=met==='forme'?pointsF(tracé,jour):jour?Object.entries(tousG()).filter(([j])=>dansPer(j)).sort(([a],[b])=>a<b?-1:1).map(([j,v])=>({t:+jDate(j),y:v,j})):sems.filter(w=>w[met]!=null).map(w=>({...w,y:w[met]}));if(!P.length)return
  const O={forme:{a:0,b:100,f:v=>v+' %'},prot:{a:Math.max(0,Math.min(...P.map(p=>p.y),o||1e9)-10),b:Math.max(...P.map(p=>p.y),o||0)+10,f:v=>v+' g',ref:o},ressenti:{a:Math.min(0,...P.map(p=>p.y)),b:Math.max(2,...P.map(p=>p.y)),f:()=>''}}[met]
  const du=P.length>1?shortDay(new Date(P[0].t))+' – '+shortDay(new Date(P.at(-1).t)):shortDay(new Date(P[0].t))
  return ligneG(g,P,180,(p,doigt)=>{sel.textContent=nom+(doigt?(jour?shortDay(new Date(p.t))+' : ':'semaine du '+shortDay(new Date(p.t))+' : ')+(met==='ressenti'?(p.rs==null?'non noté':RP[3+p.rs].toLowerCase()):valC(met,p.y)):du);sel.textContent=sel.textContent.replace(/^./,c=>c.toUpperCase())},[],{...O,c:MES[met][1]})}
 const b=tracé[0].v-Math.log(1+tracé[0].y/100),P=sems.map(w=>({...w,y:(Math.exp(w.v-b)-1)*100}))
 if(Math.abs(P[0].y)>.05)P.unshift({t:P[0].t-7*JOUR,y:0})
 pile(g,P,(p,on)=>{const v=Math.round(p.y);sel.textContent=on?sm(p)+(v>0?'+':v<0?'−':'')+Math.abs(v)+' %':repos})}
/* par groupe de muscles : une flèche, et les exercices si on touche */
const GROUPE={Pecs:'Pecs',Dos:'Dos','Épaules':'Épaules',Biceps:'Bras',Triceps:'Bras',Quadriceps:'Jambes',Ischios:'Jambes',Fessiers:'Jambes',Adducteurs:'Jambes',Mollets:'Jambes',Abdos:'Abdos',Gainage:'Abdos'}
const SIGNE={monte:'M12 19V5M6 11l6-6 6 6',baisse:'M12 5v14M6 13l6 6 6-6',plat:'M6 9.500h12M6 14.500h12',attente:'M9 12h6'},MOTS={monte:'en progrès',baisse:'en baisse',plat:'stable',attente:'pas encore de comparaison'}
const sig=e=>'<svg aria-hidden="true" class="sg '+(CLR[e]||'nx')+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"><path d="'+SIGNE[e]+'"/></svg>'
function lireMus(){
 lireExos();const mg={};for(const p of tracé)for(const n in p.mg||{})mg[n]=(mg[n]||0)+p.mg[n]
 return['Pecs','Dos','Épaules','Bras','Jambes','Abdos','Autres'].map(n=>{const d=n in mg?(Math.exp(mg[n])-1)*100:null;return{n,d,e:etatD(d),l:exos.filter(z=>(GROUPE[z.m]||'Autres')===n)}}).filter(g=>g.l.length)}
function parMuscle(){
 const L=lireMus();if(!L.length)return ''
 return '<div class="heading"><h2>Par muscle</h2></div><div class="cles muscl">'+L.map(g=>'<button aria-label="'+g.n+', '+MOTS[g.e]+'" onclick="voirMus(\''+g.n+'\')"><span>'+g.n+'<svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></span><b class="'+CLR[g.e]+'">'+(g.d==null?'<i>Pas encore</i>':sig(g.e)+pctR(g.d))+'</b></button>').join('')+'</div>'}
const pct1=d=>d==null?'–':Math.abs(d)<.05?'0 %':(d>0?'+':'−')+nf(Math.abs(d),1)+' %'
function voirMus(n){
 const g=lireMus().find(g=>g.n===n);if(!g)return
 const P=[...new Set(g.l.map(z=>z.pr))].map(id=>({id,l:g.l.filter(z=>z.pr===id),t:Math.min(...g.l.filter(z=>z.pr===id).map(z=>z.l[0].t)),v:tracé.filter(p=>p.mg&&n in p.mg&&progDe(p.x)===id).reduce((a,p)=>a+p.mg[n],0)})).sort((a,b)=>a.t-b.t)
 const lig=z=>btn('<span class="body"><b>'+esc(z.n2||z.n)+'</b><small>'+(z.d!=null?serieT(z.s0)+' → ':'')+serieT((z.l.filter(p=>!p.leger).at(-1)||z.l.at(-1)).s)+'</small></span><em class="'+CLR[etatD(z.d)]+'">'+pct1(z.d)+'</em>','voirExo('+exos.indexOf(z)+',\''+n+'\')','lix')
 feuille('<h2>'+n+'</h2><p class="muted">'+(g.d==null?'Refais ces exercices pour avoir une comparaison.':pct1(g.d)+' '+nomPer()+(P.length>1?', programmes additionnés':', moyenne des exercices'))+'</p>'+P.map(p=>(P.length>1?'<div class="progm"><h3>'+nomP(p.id)+'</h3><b>'+(p.l.some(z=>z.d!=null)?pct1((Math.exp(p.v)-1)*100):'–')+'</b></div>':'')+'<div class="exl">'+p.l.map(lig).join('')+'</div>').join('')+btn('Fermer','fermer()','full'))}
/* exercice par exercice */
let exos=[]
function lireExos(){
 const[t0,t1]=bornes(),M=new Map(),G={},L=tous()
 for(let i=L.length-1;i>=0;i--){const x=L[i];if(x.end<t0||x.end>t1)continue;for(const e of x.ex){const s=meilleure(e);if(!s)continue;const k=cleX(x,e,s);if(!M.has(k))M.set(k,{k,n:e.n,m:e.muscle,plage:reps(e),pr:progDe(x),l:[]});M.get(k).l.push({t:x.end,s,leger:x.phase===4})}}
 for(const p of tracé)for(const z of p.ex){const g=G[z.k]??={g:0,s0:z.ref,q:[{t:z.tr,s:z.ref,y:0}]};g.g+=z.g;g.q.push({t:p.t,s:z.s,y:(Math.exp(g.g)-1)*100})}
 exos=[...M.values()].map(z=>{const g=G[z.k];return{...z,q:g?g.q:[],s0:g?.s0,d:g?(Math.exp(g.g)-1)*100:null}}).sort((a,b)=>(b.d??-1e9)-(a.d??-1e9))
 for(const z of exos)if(exos.some(y=>y!==z&&y.n===z.n&&y.pr===z.pr&&y.m===z.m))z.n2=z.n+', '+z.plage}
function voirExo(i,mu){
 const z=exos[i],q=z.q
 feuille('<h2>'+esc(z.n)+'</h2>'+(q.length>1?'<div class="ana"><div class="tetp"><b id="xv"></b><span id="xt"></span></div></div><svg id="courbe" role="img" aria-label="Progression sur cet exercice"></svg>':'<p class="muted">La courbe apparaît quand tu refais cet exercice.</p>')+'<table class="tsem"><thead><tr><th scope="col">Date</th><th scope="col">Meilleure série</th></tr></thead><tbody>'+z.l.slice(-6).reverse().map(p=>'<tr><th scope="row">'+shortDay(new Date(p.t))+'</th><td>'+serieT(p.s)+(p.leger?' <i>déload</i>':'')+'</td></tr>').join('')+'</tbody></table>'+(mu?btn('Retour à '+mu,"voirMus('"+mu+"')",'full'):'')+btn('Fermer','fermer()','full'))
 if(q.length>1){const L=p=>{$('#xv').textContent=pct1(p.y);$('#xt').textContent=serieT(p.s)+', '+shortDay(new Date(p.t))};L(q.at(-1));ligneG($('#courbe'),q,160,L)}}

/* calendrier du mois et de l'année */
let mois=null
const ANC={} // programmes qui ne sont plus dans l'app : la séance a gardé leur nom et leur couleur
const progDe=x=>{const id=Object.keys(PROGRAMMES).find(id=>PROGRAMMES[id].seances.some(p=>p.planId&&p.planId===x.planId));if(id)return id
 if(!/^[a-z0-9-]{2,40}$/.test(x.prog||'')||x.prog==='perso')return 'perso';if(!PROGRAMMES[x.prog])ANC[x.prog]={nom:esc(x.progNom||'Ancien programme'),c:/^#[0-9a-f]{6}$/i.test(x.progC||'')?x.progC:'#a3a3aa'};return x.prog}
const nomP=id=>ANC[id]?.nom||nomProg(id)
const coul=id=>id==='perso'?'#5b9dff':PROGRAMMES[id]?PROGRAMMES[id].cal||PROGRAMMES[id].c:ANC[id]?.c||'#a3a3aa'
const courtX=x=>{const p=PROGRAMMES[progDe(x)]?.seances.find(p=>p.planId===x.planId);return p?.court||x.name}
const plusM=(m,n)=>{const[a,b]=m.split('-').map(Number);return jIso(new Date(a,b-1+n,1,12)).slice(0,7)}
function compteM(m){const r={progs:{},n:0,c:0,min:0,f:[],p:Object.entries(tousP()).filter(([k])=>plusJ(k,3).slice(0,7)===m).map(([,v])=>v)};for(const x of tous())if(jIso(x.end).slice(0,7)===m){const id=progDe(x);r.progs[id]=(r.progs[id]||0)+1;r.n++;const p=formeP(x);if(p!=null)r.f.push(p)}for(const c of tousC())if(c.fait&&c.j.slice(0,7)===m){r.c++;r.min+=c.min}return r}
const tri=p=>Object.entries(p).sort((a,b)=>b[1]-a[1])
function vueMois(){
 const ce=jIso().slice(0,7),m=mois||ce,[an,mo]=m.split('-').map(Number),d1=new Date(an,mo-1,1,12),nj=new Date(an,mo,0).getDate(),vide=(d1.getDay()+6)%7,r=compteM(m),par={}
 for(const x of tous())(par[jIso(x.end)]??=[]).push(x)
 let g=['L','M','M','J','V','S','D'].map(n=>'<small>'+n+'</small>').join('')+'<span></span>'.repeat(vide)
 for(let d=1;d<=nj;d++){const j=m+'-'+String(d).padStart(2,'0'),l=par[j]||[],c=tousC().filter(c=>c.j===j&&c.fait),id=l[0]&&progDe(l[0])
  g+='<button class="'+(l.length?'fait ':'')+(j===jIso()?'now':'')+'" '+(l.length?'style="--c:'+coul(id)+'"':'')+(l.length||c.length?'':' disabled')+' onclick="feuilleFait(\''+j+'\')" aria-label="'+jourTxt(j)+(l.length?', '+l.map(x=>esc(x.name)+' '+nomP(progDe(x))).join(', '):'')+(c.length?', cardio':'')+'"><b>'+d+'</b><small>'+(l.length?esc(courtX(l[0])):c.length?esc(court(c[0])):'')+'</small>'+(c.length?'<i></i>':'')+'</button>'}
 const lig=(co,t,v,cl='')=>'<div class="lm"><i class="'+cl+'" style="--c:'+co+'"></i><span>'+t+'</span><b>'+v+'</b></div>'
 const f=moy(r.f),ans=annees(),gl=Object.entries(tousG()).filter(([j])=>j.slice(0,7)===m).map(([,g])=>g),gm=moy(gl),de=(n,a,b)=>'<small>'+(n>1?'moyenne de '+n+' '+b:'1 '+a)+'</small>'
 return '<section class="calendar"><div class="row jours">'+btn('‹<span class="sr">Mois précédent</span>',"mois='"+plusM(m,-1)+"';draw()",'fl')+'<b>'+d1.toLocaleDateString('fr-FR',{month:'long',year:'numeric'}).replace(/^./,c=>c.toUpperCase())+'</b>'+btn('›<span class="sr">Mois suivant</span>',"mois='"+plusM(m,1)+"';draw()",'fl'+(m>=ce?' inv':''))+'</div><div class="gm">'+g+'</div>'+
 (r.n||r.c||gm?tri(r.progs).map(([id,n])=>lig(coul(id),nomP(id),n+(n>1?' séances':' séance'))).join('')+(r.c?lig('#86e0ab','Cardio',r.c+(r.c>1?' fois, ':' fois, ')+r.min+' min','rond'):'')+(f!=null?lig(BLEU,'Forme'+de(r.f.length,'séance notée','séances notées'),Math.round(f)+' %','rond'):'')+(r.p.length?lig(OR,'Ressenti physique'+de(r.p.length,'semaine notée','semaines notées'),ETAT[(z=>z>.34?1:z<-.34?-1:0)(moy(r.p.map(sens)))],'rond'):'')+(gm?lig(VIO,'Protéines'+de(gl.length,'jour noté','jours notés'),nf(gm,0)+' g par jour','rond'):''):'<p class="muted" style="text-align:center">Rien d’enregistré ce mois-ci.</p>')+'</section>'+
 '<div class="heading"><h2>Année'+(ans.length>1?'':' '+an)+'</h2></div>'+(ans.length>1?'<div class="puces ans">'+ans.map(a=>'<button aria-pressed="'+(a===an)+'" class="'+(a===an?'on':'')+'" onclick="choisirAn('+a+')">'+a+'</button>').join('')+'</div>':'')+'<div class="annee">'+Array.from({length:12},(_,i)=>{const k=an+'-'+String(i+1).padStart(2,'0'),q=compteM(k),t=tri(q.progs)
  return '<button class="'+(k===m?'on':'')+'" '+(k>ce?'disabled':'')+' onclick="mois=\''+k+'\';draw();scrollTo(0,0)"><span>'+new Date(an,i,1).toLocaleDateString('fr-FR',{month:'short'}).replace('.','').replace(/^./,c=>c.toUpperCase())+'</span><span class="mb">'+t.map(([id,n])=>'<i style="flex:'+n+';background:'+coul(id)+'"></i>').join('')+'</span><small>'+(t.length?nomP(t[0][0])+(t.length>1?' +'+(t.length-1):''):q.c?'Cardio':'–')+'</small><small>'+(q.n?q.n+(q.n>1?' séances':' séance'):'')+'</small></button>'}).join('')+'</div>'}
// toutes les années où il y a quelque chose, plus l'année en cours
function annees(){const c=new Date().getFullYear(),d=Math.min(c,...tous().map(x=>new Date(x.end).getFullYear()),...tousC().filter(c=>c.fait).map(c=>+c.j.slice(0,4)));return Array.from({length:c-d+1},(_,i)=>d+i)}
function choisirAn(a){const ce=jIso().slice(0,7),l=[...tous().map(x=>jIso(x.end)),...tousC().filter(c=>c.fait).map(c=>c.j)].map(j=>j.slice(0,7)).filter(m=>+m.slice(0,4)===a).sort();mois=a===+ce.slice(0,4)?ce:l.at(-1)||a+'-12';const y=scrollY;draw();scrollTo(0,y)}
function feuilleFait(j){
 const l=tous().filter(x=>jIso(x.end)===j),c=tousC().filter(c=>c.j===j&&c.fait)
 feuille('<h2>'+jourTxt(j)+'</h2>'+l.map(x=>{const f=formeP(x);return '<div class="tile" style="border-left:4px solid '+coul(progDe(x))+'"><b>'+esc(x.name)+'</b><small>'+nomP(progDe(x))+(Number.isInteger(x.phase)?', '+phaseText(x):'')+'</small><small>'+flat(x).length+' séries, '+vol(x)+' kg, '+Math.round((x.dur??x.end-x.start)/60000)+' min'+(f!=null?', forme '+f+' %':'')+'</small></div>'}).join('')+c.map(c=>c.demo?'<div class="tile"><b>'+esc(c.type)+'</b><small>'+c.min+' min</small></div>':ligneCardio(c)).join('')+btn('Fermer','fermer()','full'))}

/* photos du physique, gardées sur l'appareil (local.js) */
const POSES=['Face','Profil','Dos']
let photosL=[],etatF='charge',cote='Face',avant=null,apres=null,blobF=null
const rafP=()=>{if(page==='stats'&&vueP==='photos'&&!document.querySelector('dialog'))draw()}
const src=f=>f.demo?f.img:f.url
const dateC=j=>jDate(j).toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'})
const CORB='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>'
function vuePhotos(){
 if(etatF==='charge')return '<p class="muted">Chargement de tes photos…</p>'
 if(etatF==='absent')return '<p class="muted">Tes photos ne sont pas accessibles pour l’instant. Ferme l’app puis rouvre-la.</p>'
 const aj='<label class="btnf ajp">'+icon('plus')+'Ajouter une photo<input type="file" accept="image/*" class="sr" onchange="choisirPhysique(this)"></label>'
 const T=tousF();if(!T.length)return '<section class="card"><h2>Suis ton physique</h2><p>Prends une photo de face, de profil et de dos, toutes les 2 à 4 semaines. Même endroit, même lumière, même distance : la comparaison sera plus juste.</p></section>'+aj+priv
 const l=T.filter(f=>f.pose===cote),A=l.find(f=>f.id===avant)||l[0],B=l.find(f=>f.id===apres)||l.at(-1)
 const sel=(f,v)=>'<select aria-label="'+(v==='avant'?'Première photo':'Deuxième photo')+'" onchange="'+v+'=this.value;draw()">'+l.map(x=>'<option value="'+x.id+'" '+(x===f?'selected':'')+'>'+dateC(x.j)+'</option>').join('')+'</select>'
 const img=f=>'<img src="'+src(f)+'" alt="'+f.pose+', '+dateC(f.j)+'" loading="lazy">'
 return '<div class="puces per">'+POSES.map(p=>'<button aria-pressed="'+(p===cote)+'" class="'+(p===cote?'on':'')+'" onclick="cote=\''+p+'\';avant=apres=null;draw()">'+p+'</button>').join('')+'</div>'+
 (l.length>1?'<div class="duo"><div>'+img(A)+sel(A,'avant')+'</div><div>'+img(B)+sel(B,'apres')+'</div></div>'+entre(A,B):l.length?'<p class="muted">Ajoute une deuxième photo de '+cote.toLowerCase()+' pour comparer.</p>':'<p class="muted">Pas encore de photo de '+cote.toLowerCase()+'.</p>')+aj+
 (l.length?'<div class="heading"><h2>Toutes mes photos</h2></div><div class="gal">'+[...l].reverse().map(f=>'<div class="vg"><button onclick="voirPhysique(\''+f.id+'\')">'+img(f)+'<small>'+dateC(f.j)+'</small></button><button class="sup" aria-label="Supprimer la photo du '+dateC(f.j)+'" onclick="oterPhysique(\''+f.id+'\')">'+CORB+'</button></div>').join('')+'</div>':'')+priv}
const priv='<p class="muted">Tes photos restent sur cet appareil. Elles sont dans la copie que tu exportes, garde aussi les originales.</p>'
function entre(A,B){
 if(A.j>B.j)[A,B]=[B,A];const n=Math.round((jDate(B.j)-jDate(A.j))/JOUR);if(!n)return ''
 const S=serieP(),a=+jDate(A.j)+JOUR/2,b=+jDate(B.j)+JOUR/2,va=S.filter(p=>p.t<a).at(-1)?.v??0,dd=S.filter(p=>p.t>=a&&p.t<b),f=moy(dd.filter(p=>p.f!=null).map(p=>p.f)),L=[[n+(n>1?' jours':' jour'),'d’écart']]
 if(dd.some(p=>p.d!=null))L.push([pct((Math.exp(dd.at(-1).v-va)-1)*100),'performance'])
 if(f!=null)L.push([Math.round(f)+' %','forme moyenne'])
 if(A.kg&&B.kg){const k=B.kg-A.kg;L.push([(k>0?'+':k<0?'−':'')+nf(Math.abs(k))+' kg','poids'])}
 return '<div class="entre">'+L.map(([v,t])=>'<div><b>'+v+'</b><small>'+t+'</small></div>').join('')+'</div>'}
async function choisirPhysique(i){const f=i.files[0];i.value='';if(!f)return
 try{const b=await createImageBitmap(f),r=Math.min(1,1600/Math.max(b.width,b.height)),k=document.createElement('canvas');k.width=Math.round(b.width*r);k.height=Math.round(b.height*r);k.getContext('2d').drawImage(b,0,0,k.width,k.height)
  blobF=await new Promise(ok=>k.toBlob(ok,'image/jpeg',.86));if(!blobF)throw 0
  feuille('<h2>Ajouter une photo</h2><img class="apercu" alt="Aperçu" src="'+k.toDataURL('image/jpeg',.7)+'"><div class="puces" id="fpose">'+POSES.map(p=>btn(p,"posePhoto('"+p+"')",p===cote?'on':'')).join('')+'</div><div class="deux"><label>Date<input id="fj" type="date" max="'+jIso()+'" value="'+jIso()+'"></label><label>Poids en kg<input id="fkg" inputmode="decimal" placeholder="Facultatif"></label></div>'+btn('Enregistrer','garderPhysique(this)','cta')+btn('Annuler','fermer()','full'))
 }catch{avertir('Cette image ne s’ouvre pas. Essaie avec une photo JPEG ou PNG.')}}
function posePhoto(p){cote=p;document.querySelectorAll('#fpose button').forEach((b,i)=>b.classList.toggle('on',POSES[i]===p))}
async function garderPhysique(b){
 const j=val('fj'),kg=lireNb(val('fkg'));if(!jOK(j)||j>jIso())return avertir('Choisis une date passée ou celle du jour.');if(kg&&(kg<30||kg>300))return avertir('Indique un poids entre 30 et 300 kg.')
 b.disabled=true;b.textContent='Enregistrement…'
 try{await mettrePhoto(blobF,{j,pose:cote,...(kg?{kg}:{})});avant=apres=null;fermer();draw();avis('Photo ajoutée')
 }catch(e){b.disabled=false;b.textContent='Réessayer';avertir(e?.name==='QuotaExceededError'?'L’appareil n’a plus assez de place.':'La photo n’a pas été enregistrée. Réessaie.')}}
function voirPhysique(id){const f=tousF().find(x=>x.id===id);if(!f)return;feuille('<h2>'+f.pose+', '+dateC(f.j)+'</h2>'+(f.kg?'<small>'+nf(f.kg)+' kg</small>':'')+'<img class="grande" alt="" src="'+src(f)+'">'+btn('Fermer','fermer()','cta')+btn('Supprimer cette photo',"oterPhysique('"+id+"')",'full danger'))}
async function oterPhysique(id){const f=tousF().find(x=>x.id===id);if(!f||!await demander('Supprimer la photo du '+dateC(f.j)+' ? Tu ne pourras pas la récupérer.'))return
 if(f.demo){db.demoPh=[].concat(db.demoPh||[],id);avant=apres=null;save();fermer();draw();avis('Photo supprimée');return}
 try{await enleverPhoto(id);avant=apres=null;fermer();draw();avis('Photo supprimée')}catch{avertir('La photo n’a pas été supprimée. Réessaie.')}}
function apresProgres(){tracerForce()}

/* maintenir une photo fait apparaître sa corbeille ; toucher ailleurs la cache */
;(()=>{let t=0,x=0,y=0,bloque=false
 const cache=()=>document.querySelectorAll('.vg.maintenue').forEach(e=>e.classList.remove('maintenue')),stop=()=>clearTimeout(t)
 addEventListener('pointerdown',e=>{stop();bloque=false;const v=e.target.closest?.('.vg');if(e.target.closest?.('.sup'))return
  if(!v?.classList.contains('maintenue'))cache()
  if(!v||e.button)return;x=e.clientX;y=e.clientY;t=setTimeout(()=>{cache();v.classList.add('maintenue');bloque=true;navigator.vibrate?.(12)},420)})
 addEventListener('pointermove',e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>10)stop()})
 for(const n of['pointerup','pointercancel','scroll'])addEventListener(n,stop,{passive:true,capture:true})
 addEventListener('click',e=>{if(bloque&&e.target.closest?.('.vg')){bloque=false;e.preventDefault();e.stopPropagation()}},true)
 addEventListener('contextmenu',e=>{if(e.target.closest?.('.vg'))e.preventDefault()})})()
