const $=q=>document.querySelector(q), main=$('main'), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'), copy=x=>JSON.parse(JSON.stringify(x))
const paths={home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',lift:'M3 8V16M6 5V19M18 5V19M21 8V16M6 12H18M1 12H3M21 12H23',history:'M3 11A9 9 0 1 1 5 18M3 5V11H9M12 7V12L16 14',stats:'M4 20V14M11 20V9M18 20V4',ret:'M15 5l-7 7 7 7',settings:'M3 7H8M12 7H21M3 17H14M18 17H21M8 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M14 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',play:'M6 4L20 12 6 20Z',check:'M5 12L10 17 20 6',plus:'M5 12H19M12 5V19'}
function icon(k){return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(k=='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
$('#settings').innerHTML=icon('settings')
const model=(name,desc,list)=>({name,desc,ex:list.split('|').map(n=>({n,count:3,target:10}))})
let db={plans:[model('Push','Pectoraux, épaules, triceps','Développé couché|Développé incliné haltères|Élévations latérales|Extensions triceps'),model('Pull','Dos, biceps','Tractions|Rowing barre|Tirage horizontal|Curl incliné'),model('Jambes','Quadriceps, ischios, fessiers','Squat|Soulevé de terre roumain|Presse à cuisses|Leg curl|Mollets debout')],log:[],next:0,rest:90,a:null},page='home',draft,idx,choice=0
function warn(){$('#err').textContent='Stockage indisponible. Exporte tes données avant de quitter.'}
try{db=JSON.parse(localStorage.forge1||'null')||db}catch{warn()}
function save(){try{localStorage.forge1=JSON.stringify(db)}catch{warn()}suivre()}
const btn=(t,f,c='')=>'<button class="'+c+'" onclick="'+f+'">'+t+'</button>',go=p=>{page=p;scrollTo(0,0);draw()},date=t=>new Date(t).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}),flat=a=>a.ex.flatMap(e=>e.sets).filter(s=>s.ok),vol=a=>flat(a).reduce((v,s)=>v+s.k*s.r,0).toLocaleString('fr-FR'),clock=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0'), planInfo=p=>p.ex.length+' exercices, '+p.ex.reduce((v,e)=>v+(e.sets?.length||e.count),0)+' séries'
function weekly(now=new Date()){
 const monday=new Date(now)
 monday.setHours(0,0,0,0)
 monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
 const done=new Set()
 let today=false
 for(const x of db.log){
   if(!(x.end>=+monday && x.end<=+now))continue
   if(inCycle()&&x.phase!==db.phase)continue
   const i=db.plans.findIndex(p=>x.planId?p.planId===x.planId:!p.day&&p.name===x.name)
   if(i<0)continue
   done.add(i)
   if(new Date(x.end).toDateString()===now.toDateString())today=true
 }
 const next=db.plans.findIndex((p,i)=>!done.has(i))
 const complete=next<0
 return {next:complete||today&&now.getDay()===0?0:next,complete,today,count:done.size}
}
let shownDay
function draw(){
if(!visibles().includes(db.encours))db.encours=visibles().includes(charge())?charge():visibles()[0]
if(page==='home'&&charge()!==db.encours){mettre(db.encours);save()}
shownDay=new Date().toDateString()
syncCycle();let w=weekly()
if(!db.a)db.next=w.next

let a=db.a,p=a||db.plans[db.next],h=''
$('nav').innerHTML=['Accueil','Programme','Protéines','Progrès'].map((l,i)=>{let k=['home','lift','prot','stats'][i];return btn((k==='prot'?picto(PIL.prot):icon(k))+l,k==='prot'?'voirProt()':"go('"+k+"')",(page==k||k==='lift'&&['overview','preview','demo','exercise'].includes(page)||k==='stats'&&page==='history'||k==='home'&&['gain','cardio','forme'].includes(page))?'active':'')}).join('')
if(page==='home')h=hub();if(page==='overview'||page==='lift'&&!a)h=inCycle()?dashboard():agenda(w)
if(page==='preview')h=session(selectedList()[selected],false)
if(page==='demo'||page==='exercise')h=exercise(activePlan(),page==='exercise')
if(page==='lift'&&a)h=session(a,true)




if(page=='edit'){
h='<div class="row"><h2>'+(idx<0?'Nouvelle séance':'Ma séance')+'</h2>'+btn('Fermer',"go('overview')",'ghost')+'</div>'+(db.routine==='cycle'?'<p class=muted>Modifications pour la semaine S'+(viewed()+1)+' uniquement. La cible de répétitions préremplit la saisie.</p>':'')+'<label>Nom<input maxlength="48" value="'+esc(draft.name)+'" oninput="draft.name=this.value"></label><label>Groupes musculaires<input value="'+esc(draft.desc)+'" oninput="draft.desc=this.value"></label>'+draft.ex.map((e,i)=>'<div class="card edit"><div class="row"><input aria-label="Exercice" placeholder="Nom de l’exercice" value="'+esc(e.n)+'" oninput="draft.ex['+i+'].n=this.value">'+btn('×','draft.ex.splice('+i+',1);draw()','danger')+'</div><div class="row">'+['count','target'].map((k,j)=>'<label>'+(j?'Reps visées':'Séries')+'<input inputmode="numeric" value="'+e[k]+'" oninput="draft.ex['+i+'].'+k+'=Number(this.value);if(&quot;'+k+'&quot;===&quot;target&quot;)draft.ex['+i+'].range=null"></label>').join('')+'</div>'+(e.muscle?'<small>'+reps(e)+' reps, '+pause(e)+' de repos</small>':'')+'<label>Repos entre les séries<select onchange="draft.ex['+i+'].restLabel=null;draft.ex['+i+'].rest=this.value===&quot;&quot;?null:+this.value">'+['',0,30,45,60,90,120,150,180,240,300].map(t=>'<option value="'+t+'" '+(t===(e.rest??'')?'selected':'')+'>'+(t===''?'Par défaut, '+clock(db.rest):clock(t))+'</option>').join('')+'</select></label></div>').join('')+btn('+ Ajouter un exercice',"draft.ex.push({n:'',count:3,target:10});draw()",'full')+btn('Enregistrer','commit(false)','full')+(!a?btn(icon('play')+'Enregistrer et démarrer','commit(true)','cta'):'')+(!inCycle()&&idx>=0&&db.plans.length>1&&!a?btn('Supprimer ce modèle','removePlan()','danger full'):'')
}






if(page==='history')h=journalPage()
if(page==='gain')h=gain()
if(page==='cardio')h=pageCardio()
if(page==='prot')h=pageProt()
if(page==='stats')h=progres()
if(page==='forme')h=pageForme()
if(page==='history'&&!db.cardio.some(c=>c.fait)&&!db.log.length)h+='<p>Termine ta première séance pour retrouver tes résultats ici.</p>'+btn('Ma séance',"go('lift')",'cta')
if(page=='settings')h='<h1>Réglages</h1><section class=card><h2>Programme en cours</h2><p>'+nomProg(db.encours)+'</p>'+btn('Changer de programme','choisirProg()','full')+(db.suppr?.length?'<p class="muted">Programmes supprimés</p>'+db.suppr.map(id=>btn('Remettre '+nomProg(id),"remettre('"+id+"')",'full')).join(''):'')+(EX&&db.demoSuppr?btn('Remettre '+EX.nom+' (exemple)','db.demoSuppr=false;save();draw()','full'):'')+(EX&&db.sansDemo?btn('Afficher l’exemple fictif','db.sansDemo=false;save();draw()','full'):'')+'</section><label>Repos entre les séries<select onchange="db.rest=+this.value;save()">'+[0,30,45,60,90,120,150,180,240,300].map(s=>'<option value="'+s+'" '+(s===db.rest?'selected':'')+'>'+(s?clock(s):'Désactivé')+'</option>').join('')+'</select></label><label class="case"><input type="checkbox" '+(db.sansAuto?'':'checked')+' onchange="db.sansAuto=!this.checked;save()">Lancer le repos après chaque série</label><label class="case"><input type="checkbox" '+(db.muet?'':'checked')+' onchange="db.muet=!this.checked;save()">Alarme à la fin du repos</label><label class="case"><input type="checkbox" '+(db.sansSons?'':'checked')+' onchange="db.sansSons=!this.checked;save();jouer(\'xp\')">Sons de récompense</label><section class=card><h2>Comment marche l’XP</h2><p>Surtout ta progression, avec de petits bonus et pénalités à côté.</p>'+[['Performance de la semaine, par 1 %','+200 ou −200'],['Perte maximum par semaine','−200'],['Ressenti physique de la semaine','+20, 0 ou −20'],['Séance faite','+5'],['Toutes les séances de la semaine','+15'],['Séance rattrapée la semaine d’après','−5'],['Séance sautée','−10'],['Journée de protéines réussie','+3'],['Semaine à 5 journées réussies','+10'],['Semaine à 2 journées de protéines ou moins','−20']].map(([a,b])=>'<div class="lxp"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p>Une séance compte si au moins la moitié des séries est validée. Ta première semaine ne donne aucune pénalité, ni pour les séances ni pour les protéines, et le déload ne fait rien perdre.</p><p>Une rep de plus au même poids compte comme un progrès, sur toutes tes séries.</p><p>Si ta performance n’a pas pris 1 % en 4 semaines, hors déload, les bonus de séances et de protéines attendent. Tu les récupères dès qu’elle remonte de 1 %.</p>'+btn(pauseEnCours()?'Arrêter la pause':'Mettre en pause',pauseEnCours()?'finPause()':'feuillePause()','full')+'</section><div class=card><h2>Sauvegarde</h2><p>'+texteSync()+' Exporte une copie de temps en temps : elle contient tout, photos de physique comprises.</p>'+btn('Exporter une copie','backup()','cta')+'<label class="btnf pleine">Restaurer une copie<input type=file class="sr" accept=".json" onchange="restore(this.files[0])"></label></div>'
main.innerHTML=h;if(page==='gain')animeAnneaux();if(page==='stats')apresProgres();tick();showClip();let chosen=$('.chosen');if(chosen)chosen.parentNode.scrollLeft=chosen.offsetLeft-chosen.parentNode.offsetLeft-75
}

function edit(i){idx=i;draft=i<0?model('','',''):copy(selectedList()[i]);go('edit')}
function valid(p){return typeof p.name=='string'&&p.name.trim()&&p.ex.length&&p.ex.every(e=>typeof e.n=='string'&&e.n.trim()&&Number.isInteger(e.count)&&e.count>0&&e.count<=50&&Number.isInteger(e.target)&&e.target>0)}
function commit(run){if(!valid(draft))return avertir('Vérifie les noms, le nombre de séries (1 à 50) et les répétitions.');draft.ex.forEach(e=>e.n=e.n.trim());if(idx<0)idx=db.plans.length;selectedList()[idx]=draft;save();run?start(idx):go('overview')}
async function removePlan(){if(await demander('Supprimer ce modèle ?')){db.plans.splice(idx,1);db.next=0;save();go('home')}}
function start(i){selectedList()[i].planId??='p'+Date.now()+'-'+i;let a=copy(selectedList()[i]);if(inCycle()){a.phase=viewed();a.block=currentBlock()};a.prog=charge();a.progNom=nomProg(a.prog);a.progC=coul(a.prog);if(inCycle()&&viewed()<thisWeek())a.retard=thisWeek()-viewed();if(pauseEnCours())finPause();a.start=Date.now();a.notes='';a.until=0;a.ex.forEach(e=>{let old=db.log.flatMap(x=>x.ex).find(x=>x.n===e.n&&x.sets.some(s=>s.ok))?.sets.filter(s=>s.ok)||[];e.sets=Array.from({length:e.count},(_,j)=>({k:old[j]?.k??'',r:e.target,ok:false}));remplirBut(a,e)});db.next=i;db.a=a;save();go('lift')}
function toggle(i,j){let a=db.a,s=a.ex[i].sets[j],k=String(s.k).replace(',','.').trim(),r=Number(s.r)
if(!s.ok){if(!k||!Number.isFinite(+k)||+k<0||!Number.isInteger(r)||r<=0)return avertir('Indique la charge (0 pour le poids du corps) et les répétitions réalisées.');s.k=+k;s.r=r;delete s.pk;delete s.pr;const p=rirPrevu(a,a.ex[i]);if(!sansRir(a.ex[i])&&!rirOK(s.i)&&/^[0-4]$/.test(p))s.i=+p}
s.ok=!s.ok;s.t=s.ok?Date.now():0;save();draw();if(s.ok&&j<a.ex[i].count)plusXP('Série validée')
 reposAuto(i,s.ok)}
/* série validée : le repos part tout seul, sauf après la toute dernière de la séance */
function reposAuto(i,ok){const a=db.a;if(!ok){if(a.until&&a.restIndex===i)stopRest();return}
 if(db.sansAuto||page!=='exercise'||i!==focusEx||!(dureeRepos(a.ex[i])>0)||a.ex.every(e=>e.sets.every(z=>z.ok)))return
 launchRest()}
function addSet(i){let e=db.a.ex[i];e.sets.push({k:e.sets.at(-1)?.k??'',r:e.target,ok:false});save();draw()}
async function addEx(){let n=(await demander('Nom de l’exercice',true))?.trim();if(n){db.a.ex.push({n,count:1,target:10,sets:[]});addSet(db.a.ex.length-1)}}
function durationClock(t){return t<3600?clock(t):Math.floor(t/3600)+':'+clock(t%3600).padStart(5,'0')} function ecoule(a,fin=Date.now()){const t=[a.start,...a.ex.flatMap(e=>e.sets).map(s=>s.t).filter(Boolean),fin].sort((x,y)=>x-y);let v=0;for(let i=1;i<t.length;i++)v+=Math.min(t[i]-t[i-1],12e5);return v}
function tick(){if(!['edit','settings'].includes(page)&&shownDay!==new Date().toDateString()&&!db.a)return draw();if(!$('#timer')||!db.a)return;let a=db.a,t=Math.ceil((a.until-Date.now())/1000);$('#elapsed').textContent=durationClock(Math.floor(ecoule(a)/1000))

let current=page==='exercise',e=current?a.ex[focusEx]:null
let running=t>0
let html
if(running){
 html='<button class="mini-c" onclick="grandChrono()" aria-label="Agrandir le chrono"><b class="countdown" role="timer">Repos '+clock(t)+'</b></button>'+btn('+15','ajoute(15)')+btn('Passer','stopRest()')
}else if(current){
 let sec=dureeRepos(e)
let options=choixRepos(e),perso=!options.includes(sec)
 let range='<div class="durations">'+options.map(v=>btn(clock(v),'setRest('+v+')',v===sec?'selectedTime':'')).join('')+btn(perso&&sec?clock(sec):'Sur mesure','surMesure()',perso&&sec?'selectedTime':'')+'</div>'
 let ended=a.until>0&&t<=0&&a.restIndex===focusEx
 html='<div class="ready">'+(ended?'<b class="green" role="status">Repos terminé</b>':'')+range+(sec?btn(icon('play')+'Lancer le repos, '+clock(sec),'launchRest()','launch'):btn('Repos désactivé, ouvrir les réglages',"go('settings')"))+(t>0?'<small>Repos précédent · '+clock(t)+'</small>':'')+'</div>'
}else html=''

if($('#timer').dataset.last!==html){$('#timer').innerHTML=html;$('#timer').hidden=!html;$('#timer').dataset.last=html}}
function launchRest(){
 let a=db.a,sec=dureeRepos(a.ex[focusEx])
 a.restIndex=focusEx;a.duree=sec;a.until=Date.now()+sec*1000;a.fini=false;save();preparerSon();garderEcran();grand=true;tick();chrono()
}
// par défaut, le minimum conseillé ; une durée choisie à la main pour l'exercice reste prioritaire
const dureeRepos=e=>db.repos?.[e.n]??choixRepos(e)[0]??0
// durées annoncées par le programme, par pas de 30 secondes : « 2,5-3 min » donne 2:30 et 3:00
function choixRepos(e){
 const n=(e.restLabel?.match(/[\d,]+/g)||[]).map(x=>Math.round(parseFloat(x.replace(',','.'))*60)),l=[]
 if(!n.length)return[e.rest??db.rest].filter(v=>v>0)
 for(let v=n[0];v<=n.at(-1);v+=30)l.push(v)
 return l
}
function setRest(sec){(db.repos??={})[db.a.ex[focusEx].n]=sec;save();tick()}
let mesure=90
function surMesure(){mesure=dureeRepos(db.a.ex[focusEx])||90
 feuille('<h2>Repos sur mesure</h2><div class="mes"><button onclick="reglerMesure(-15)" aria-label="15 secondes de moins">−</button><b id="mesv"></b><button onclick="reglerMesure(15)" aria-label="15 secondes de plus">+</button></div><input type="range" id="mesr" min="15" max="600" step="15" aria-label="Durée du repos" oninput="mesure=+this.value;reglerMesure(0)">'+btn('Choisir cette durée','setRest(mesure);fermer()','cta')+btn('Annuler','fermer()','full'));reglerMesure(0)}
function reglerMesure(d){mesure=Math.max(15,Math.min(600,mesure+d));document.querySelector('#mesv').textContent=clock(mesure);document.querySelector('#mesr').value=mesure}
function stopRest(){if(db.a){db.a.until=0;db.a.fini=false;save()}grand=false;taire();lacherEcran();tick();chrono()}
function ajoute(sec){const a=db.a;a.until=Math.max(Date.now(),a.until)+sec*1000;if(a.until<=Date.now()+500)return stopRest();a.fini=false;a.duree=Math.max(a.duree||0,Math.ceil((a.until-Date.now())/1000));taire();save();tick();chrono()}

/* chrono plein écran et alarme */
let grand=false,son=null,alarme=0,verrou=null
const grandChrono=()=>{grand=true;chrono()}
function preparerSon(){try{if(navigator.audioSession)navigator.audioSession.type='transient';son??=new(window.AudioContext||window.webkitAudioContext)();son.resume()}catch{}}
function sonnerie(){try{[0,.16,.32].forEach((d,i)=>{const o=son.createOscillator(),g=son.createGain(),t=son.currentTime+d;o.type='triangle';o.frequency.value=[988,988,1319][i];g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.6,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+.15);o.connect(g).connect(son.destination);o.start(t);o.stop(t+.17)})}catch{}}
function sonner(){taire();let n=0;const coup=()=>{if(++n>25)return taire();if(!db.muet)sonnerie();try{navigator.vibrate?.([180,90,180])}catch{}};coup();alarme=setInterval(coup,1100)}
function taire(){clearInterval(alarme);alarme=0;try{navigator.vibrate?.(0)}catch{}}
async function garderEcran(){try{verrou=await navigator.wakeLock.request('screen')}catch{}}
function lacherEcran(){try{verrou?.release()}catch{}verrou=null}
function sourdine(){db.muet=!db.muet;save();preparerSon();chrono()}
const cloche=m=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 21h4'+(m?'M4 4l16 16':'')+'"/></svg>'
function chrono(){
 const a=db.a;let v=document.querySelector('#chrono')
 if(!a?.until){if(alarme)taire();v?.remove();grand=false;return}
 const r=(a.until-Date.now())/1000,t=Math.ceil(r)
 if(t<=0&&!a.fini){if(t<-20)return stopRest();a.fini=true;save();grand=true;tick();sonner()}
 if(!grand){v?.remove();return}
 if(!v){v=document.createElement('div');v.id='chrono';v.setAttribute('role','dialog');v.setAttribute('aria-label','Repos');v.onclick=e=>{if(!e.target.closest('button')&&(a.fini||!e.target.closest('.cad')))db.a?.fini?stopRest():(grand=false,chrono())}
  const L=2*Math.PI*92
  v.innerHTML='<div class="cad"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/><circle class="av" cx="100" cy="100" r="92" stroke-dasharray="'+L+'"/></svg><div><small id="cl"></small><b id="ct" role="timer"></b><small id="cs"></small></div></div><div class="cbt"></div>'
  document.body.append(v)}
 const f=a.fini,cle=f+'|'+!!db.muet,L=2*Math.PI*92,x=a.ex[a.restIndex],q=x?.sets.findIndex(z=>!z.ok)
 v.classList.toggle('fini',!!f);v.querySelector('.av').style.strokeDashoffset=f?0:L*(1-Math.max(0,Math.min(1,r/(a.duree||t))))
 v.querySelector('#ct').textContent=f?'0:00':clock(Math.max(0,t));v.querySelector('#cl').textContent=f?'Repos terminé':'Repos'
 v.querySelector('#cs').textContent=q>=0?'Ensuite, série '+(q+1)+' sur '+x.sets.length:'Ensuite, exercice suivant'
 if(v.dataset.cle!==cle){v.dataset.cle=cle
  v.querySelector('.cbt').innerHTML=(f?btn('C’est reparti','stopRest()','cta'):'<div class="tr">'+btn('−15','ajoute(-15)')+btn('Passer','stopRest()')+btn('+15','ajoute(15)')+'</div>')+'<button class="muet" aria-pressed="'+!!db.muet+'" onclick="sourdine()">'+cloche(db.muet)+(db.muet?'Alarme en sourdine':'Alarme activée')+'</button>'}
}
setInterval(chrono,250)

async function finish(){let a=db.a;if(!flat(a).length)return avertir('Valide au moins une série.');if(!await demander((flat(a).length>1?'Enregistrer les '+flat(a).length+' séries validées':'Enregistrer la série validée')+' et terminer ?'))return;a.end=Date.now();a.dur=ecoule(a,Math.max(a.start,...flat(a).map(s=>s.t||0)));db.log.unshift(a);db.a=null;db.next=weekly().next;save();noterForme(a.start,'gain')}
async function cancelSession(){if(await demander('Perdre cette séance en cours ?')){db.a=null;save();go('overview')}}
async function erase(i){if(await demander('Supprimer cette séance de l’historique ?')){db.log.splice(i,1);save();draw()}}
async function resetTime(){if(await demander('Remettre le chrono de séance à zéro en conservant toutes tes séries ?')){db.a.start=Date.now();save();tick()}}
let selected=0,focusEx=0,clipURL
const catalog='Développé couché|Développé incliné haltères|Élévations latérales|Extensions triceps|Tractions|Rowing barre|Tirage horizontal|Curl incliné|Squat|Soulevé de terre roumain|Presse à cuisses|Leg curl|Mollets debout'.split('|')
const photos=new Map(Object.entries({"Développé décliné barre (ou machine déclinée)":0,"Dips buste penché (lestés)":1,"Développé incliné haltères 30°":2,"Écarté poulie haut → bas":3,"Élévations latérales poulie":4,"Extension triceps poulie au-dessus de la tête (assis)":5,"Presse à cuisses 45°":6,"Belt squat (ou fentes bulgares haltères)":7,"Leg extension":8,"Leg curl assis":9,"Adducteurs machine":10,"Mollets à la presse":11,"Dead bug ou Pallof press":12,"Tractions lestées (ou tirage vertical prise large)":13,"Rowing poitrine appuyée (machine ou T-bar avec appui)":14,"Tirage horizontal unilatéral machine (appui poitrine)":15,"Pull-over poulie bras tendus":16,"Oiseau machine (reverse pec deck)":17,"Curl incliné haltères":18,"Curl pupitre machine":19,"Développé couché haltères":20,"Tirage vertical prise neutre":21,"Chest press machine convergente, poignées basses":22,"Rowing machine appui poitrine, prise large":23,"Pull-over haltère allongé sur le banc":24,"Pec deck":25,"Élévations latérales haltères assis":26,"Barre au front EZ":27,"Curl marteau poulie":28,"Leg curl allongé":29,"Hip thrust machine":30,"Presse à cuisses pieds hauts":31,"Abducteurs machine":32,"Mollets assis":33,"Crunch à la poulie (à genoux)":34,"Développé incliné haltères":2,"Curl incliné":18,"Presse à cuisses":6,"Leg curl":29,"Dips":1,"Dips lestés":1,"Développé décliné barre":0,"Belt squat":7,"Dead bug":12,"Tractions lestées":13}).map(([name,id])=>[name.trim().toLowerCase(),id]))
function shot(e,cl='thumb'){
 const q=PHOTOS2[e.n];if(typeof q==='string')return '<div class="photo '+cl+'" role="img" aria-label="'+esc(e.n)+'" style="background:url(ex/'+q+'.jpg) center/cover"></div>'
 const id=q??photos.get(e.n.trim().toLowerCase()),k=catalog.indexOf(e.n)
 let alt=esc(e.n.split(' (ou ')[0].split(' ou ')[0])
 if(id==null&&k<0)return '<div class="blankPhoto '+cl+'" aria-hidden="true">'+icon('lift')+'</div>'
 const col=id!=null?id%2:k%4,row=id!=null?Math.floor(id%4/2):Math.floor(k/4),scale=id!=null?100:100/3
 const style=id!=null?'background-image:url(assets/ex-'+Math.floor(id/4)+'.jpg);background-size:200% 200%;':''
 return '<div class="photo '+cl+'" role="img" aria-label="'+alt+'" style="'+style+'background-position:'+(col*scale)+'% '+(row*scale)+'%"></div>'
}




function progress(n,d){return '<div class="bar"><div style="width:'+Math.round(n*100/d)+'%"></div></div>'}
function agenda(w){
 let a=db.a,p=a||db.plans[db.next],pct=Math.round(100*w.count/db.plans.length)
 let mon=new Date();mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7)
 let sun=new Date(mon);sun.setDate(mon.getDate()+6)
 let logs=db.log.filter(x=>x.end>=+mon&&x.end<=Date.now()),short=d=>d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})
 let minutes=Math.round(logs.reduce((n,x)=>n+(x.dur??x.end-x.start),0)/60000)
 let label=a?'En cours':w.complete?'Semaine terminée · Lundi':w.today?(new Date().getDay()===0?'Lundi':(p.day||'Demain')):'Aujourd’hui'
 let hero='<section class="hero"><div class="row cap"><span class="label">'+label+'</span><div class="ring" style="--pct:'+pct+'%"><b>'+pct+'%</b></div></div><h2>'+esc(p.name)+'</h2><span>'+esc(p.desc)+'</span><small>'+(p.day?esc(p.day)+' · ':'')+'Séance '+(db.next+1)+' · '+planInfo(p)+'</small>'+btn(icon('play')+(a?'Reprendre ma séance':'Voir la séance'),a?"go(\'lift\')":'preview('+db.next+')','cta')+'</section>'
 let metrics='<div class="metrics">'+[['Séances',w.count+' / '+db.plans.length],['Durée',minutes>=60?Math.floor(minutes/60)+' h '+String(minutes%60).padStart(2,'0'):minutes+' min'],['Volume',vol({ex:logs.flatMap(x=>x.ex)})+' kg']].map(([l,v])=>'<div><small>'+l+'</small><b>'+v+'</b></div>').join('')+'</div>'
 return '<div class="row intro"><h1>Ma semaine</h1><small>'+short(mon)+' – '+short(sun)+'</small></div>'+cyclePanel()+hero+metrics+'<div class="row heading"><h2>Mon programme</h2>'+btn(icon('plus')+'Créer','edit(-1)','ghost')+'</div>'+db.plans.map((m,i)=>{
 let x=logs.find(s=>s.planId?s.planId===m.planId:!m.day&&s.name===m.name),active=a&&db.next===i,z=active?a:x||m,total=z.ex.reduce((v,e)=>v+(e.sets?.length||e.count),0),done=active||x?flat(z).length:0
 return btn(shot(m.ex[0])+'<span class="body"><small>'+(m.day?esc(m.day):'Séance '+(i+1))+'</small><b>'+esc(m.name)+'</b>'+(m.day?'<small>'+esc(m.desc)+'</small>':'')+progress(done,total)+'<small>'+done+' / '+total+' séries</small></span><span class="state '+(active||x||i===db.next?'green':'')+'">'+(active?'En cours':x?'Terminée':i===db.next?'À suivre':'À venir')+'</span>',active?"go(\'lift\')":'preview('+i+')','tile plan')
 }).join('')
}
function preview(i){selected=i;focusEx=0;go('preview')}
function openEx(i){focusEx=i;go('exercise')}
function activePlan(){return page==='preview'||page==='demo'?selectedList()[selected]:db.a}
function session(p,live){
 let sum=p.ex.reduce((s,e)=>s+(e.sets?.length||e.count),0),n=live?flat(p).length:0
 return '<div class=row>'+btn(icon('ret')+'Programme',"go(\'overview\')",'ghost')+(live?'<button id="elapsed" aria-label="Réinitialiser le chrono" onclick="resetTime()"></button>':btn('Modifier','edit('+selected+')','ghost'))+'</div><h1>'+esc(p.name)+'</h1><small>'+(p.day?'Séance '+(selectedList().findIndex(q=>q.planId===p.planId)+1)+', ':'')+esc(p.desc)+(phaseText(p)?', '+phaseText(p):'')+'</small>'+progress(n,sum)+'<div class=row><small>'+p.ex.length+' exercices, '+n+' séries sur '+sum+'</small><b>'+Math.round(n*100/sum)+' %</b></div>'+(live?'<div id=timer class=row></div>':'')+'<div class="heading row"><h2>Exercices</h2></div>'+p.ex.map((e,i)=>{
 let count=e.sets?.length||e.count,k=e.sets?.filter(s=>s.ok).length||0
 return btn(shot(e)+'<span class=body><b>'+esc(e.n)+'</b><small>'+(live?'':count+' × ')+reps(e)+(/côté/.test(reps(e))?'':' reps')+', repos '+pause(e).replace(' ','\u00a0')+'</small>'+(live&&plain(e.memo)?'<small class=green>Commentaire enregistré</small>':'')+(live?progress(k,count):'')+'</span>'+(k===count?icon('check'):live?'<span class="state">'+k+'/'+count+'</span>':'<b>›</b>'),live?'openEx('+i+')':'focusEx='+i+';go(\'demo\')','tile plan')
 }).join('')+(live?btn('+ Exercice','addEx()','full')+noteField(p,'notes','Note générale de séance','Ressenti, énergie, points à retenir…','db.a.notes=this.value')+btn('Abandonner la séance','cancelSession()','danger full')+dock(n===sum?'Terminer la séance':'Continuer, '+n+' séries sur '+sum,n===sum?'finish()':'resumeEx()')+(n<sum&&n?btn('Terminer maintenant','finish()','full'):''):db.a?dock('Reprendre la séance en cours',"go(\'lift\')"):dock('Démarrer la séance','start('+selected+');openEx(0)'))
}
function dock(t,f){return '<div class=dock>'+btn(t,f,'cta')+'</div>'}
function resumeEx(){let i=db.a.ex.findIndex(e=>e.sets.some(s=>!s.ok));if(i<0)go('lift');else openEx(i)}
function exercise(p,live){
 let e=p.ex[focusEx],back=live?'lift':'preview',j=e.sets?.findIndex(s=>!s.ok),all=live&&p.ex.every(x=>x.sets.every(s=>s.ok))
 let CAR='<div class="strip">'+p.ex.map((x,i)=>btn(shot(x)+'<span class=sr>'+esc(x.n)+'</span>','focusEx='+i+';draw();scrollTo(0,0)',(i===focusEx?'chosen':'')+(live&&x.sets.every(s=>s.ok)?' plein':''))).join('')+'</div>'
 let head='<div class=row>'+btn(icon('ret')+'Tous les exercices',"go('"+back+"')",'ghost')+(live?'<button id="elapsed" aria-label="Réinitialiser le chrono" onclick="resetTime()"></button>':'<small>Exercice '+(focusEx+1)+' sur '+p.ex.length+'</small>')+'</div>'+CAR+'<h1>'+esc(e.n)+'</h1>'+guide(p,e,1)
 if(!live)return head+guide(p,e)+oldMemo(e)+(db.a?'':dock('Démarrer ici','start('+selected+');openEx('+focusEx+')'))
 let vu=null,xv=null;for(const x of db.log)if(vu=x.ex.find(z=>z.n===e.n&&z.sets.some(s=>s.ok))){xv=x;break}
 let prev=vu?.sets.filter(s=>s.ok)||[],prevu=vu&&!sansRir(e)?rirPrevu(xv,vu):'',note=prevu&&prev.slice(0,e.sets.length).some(q=>!rirOK(q.i))
 return head+'<div class="card log'+(sansRir(e)?'':' avecRir')+'" style="--c:'+PIL.muscu.c+'"><div class="grid muted"><span>N°</span><span>Avant</span><span>kg</span><span>Reps</span>'+(sansRir(e)?'':'<span>RIR</span>')+'<span>OK</span></div>'+e.sets.map((s,k)=>{
 let q=prev[k],id=focusEx+','+k
 return '<div class="grid '+(k===j?'current':'')+'"><b>'+(k+1)+'</b><small>'+(q?nf(q.k,2)+' × '+q.r+(sansRir(e)?'':rirOK(q.i)?'<br>RIR '+(q.i===4?'4+':q.i):prevu?'<br>(RIR '+esc(prevu)+')':''):'—')+'</small>'+['k','r'].map(key=>'<input aria-label="'+(key=='k'?'Charge en kg':'Répétitions')+' série '+(k+1)+'" inputmode="'+(key=='k'?'decimal':'numeric')+'" value="'+esc(String(s[key]??'').replace('.',','))+'" '+(s.ok?'readonly':'')+' onfocus="this.select()" '+(s['p'+key]&&!s.ok?'class="propose" ':'')+'oninput="saisie(this,'+id+',\''+key+'\')">').join('')+(sansRir(e)?'':choixRir(p,e,s,'noterRir('+id+',this.value)','RIR série '+(k+1)))+btn(icon('check')+'<span class=sr>Valider</span>','toggle('+id+')',s.ok?'on':'')+'</div>'
 }).join('')+(note?'<p class="muted">Entre parenthèses : le RIR prévu, tu ne l’avais pas noté.</p>':'')+'<div class=row>'+btn('Ajouter une série','addSet('+focusEx+')','ghost')+(!e.sets.at(-1).ok&&e.sets.length>1?btn('Retirer une série','db.a.ex['+focusEx+'].sets.pop();save();draw()','ghost'):'')+'</div></div><div id=timer class=row></div>'+guide(p,e)+noteField(e,'memo','Mon commentaire','Réglage, sensations, repère pour la prochaine fois…','db.a.ex[focusEx].memo=this.value')+oldMemo(e)+dock(j>=0?'Valider la série '+(j+1):all?'Bilan de séance':'Exercice suivant',j>=0?'toggle('+focusEx+','+j+')':'resumeEx()')
}
function clipStore(n,file){return new Promise((ok,fail)=>{
 let r=indexedDB.open('forge-clips',1)
 r.onupgradeneeded=()=>r.result.createObjectStore('clips')
 r.onerror=fail
 r.onsuccess=()=>{let tx=r.result.transaction('clips',file===undefined?'readonly':'readwrite'),s=tx.objectStore('clips'),q=file===undefined?s.get(n):file===null?s.delete(n):s.put(file,n);tx.oncomplete=()=>{r.result.close();ok(q.result)};tx.onabort=fail}
})}
async function putClip(f){if(f===undefined)return;try{await clipStore(activePlan().ex[focusEx].n,f);draw()}catch{avertir('Vidéo non enregistrée. Vérifie le stockage disponible.')}}
async function showClip(){
 if(clipURL)URL.revokeObjectURL(clipURL)
 let target=$('#movie');if(!target)return
 let f=await clipStore(activePlan().ex[focusEx].n).catch(()=>null)
 if(!f||target!==$('#movie'))return
 clipURL=URL.createObjectURL(f)
 target.innerHTML='<video controls playsinline src="'+clipURL+'"></video>'+btn('Retirer','retirerClip()','remove')
}

let blueprint=PROGRAMMES.apollon.seances,effort=PROGRAMMES.apollon.effort
const PG=()=>PROGRAMMES[db.prog]
function charger(){db.prog=PROGRAMMES[db.prog]?db.prog:'apollon';db.progs??={};blueprint=PG().seances;effort=PG().effort;PIL.muscu.c=PG().c;document.documentElement.style.setProperty('--mu',PG().c)}
// chaque programme garde sa propre avancée quand on passe à l'autre
const charge=()=>inCycle()?db.prog:'perso'
const nomProg=id=>id==='perso'?'Mon programme':PROGRAMMES[id].nom
const ordre=()=>{const t=[...Object.keys(PROGRAMMES),'perso'],o=(db.ordre||['hercule','apollon','perso']).filter(id=>t.includes(id));return[...o,...t.filter(id=>!o.includes(id))]}
const visibles=()=>ordre().filter(id=>!(db.suppr||[]).includes(id))
function ranger(l){db.ordre=[...l,...ordre().filter(id=>!l.includes(id))];save()}
function bouger(id,d){const l=visibles(),i=l.indexOf(id);l.splice(i,1);l.splice(i+d,0,id);ranger(l);fermer();draw();document.querySelector('[data-prog='+id+']')?.scrollIntoView({block:'center'})}
function echange(cycle){const s=snapshot(),o=db.savedRoutine;db.savedRoutine=s;Object.assign(db,o);db.routine=cycle?'cycle':'personal'}
function mettre(id){
 if((id!=='perso')!==inCycle())echange(id!=='perso')
 if(id!=='perso'&&id!==db.prog){
  db.progs[db.prog]={plans:db.plans,a:db.a,next:db.next,anchor:db.anchor,phase:db.phase,editions:db.editions}
  db.prog=id;charger()
  const d=db.progs[id]||{plans:cyclePlans(0),a:null,next:0,anchor:weekNumber(),phase:0,editions:{}}
  delete db.progs[id];Object.assign(db,d)
 }
 inspectWeek=null
}
function ouvrirProg(id){mettre(id);save();go('overview')}
function enCours(id){db.encours=id;mettre(id);save();fermer();go('home');avis(nomProg(id)+' est en cours')}
function choisirProg(){feuille('<h2>Programme en cours</h2><p class="muted">L’accueil te propose sa prochaine séance.</p>'+visibles().map(id=>'<button class="tile plan" onclick="enCours(\''+id+'\')"><span class="mini" style="background-image:url('+(id==='perso'?'img/cover.jpg':PROGRAMMES[id].img)+')"></span><span class="body"><b>'+nomProg(id)+'</b><small>'+(id==='perso'?'Entraînement libre':PROGRAMMES[id].resume)+'</small></span>'+(id===db.encours?icon('check'):'')+'</button>').join('')+btn('Fermer','fermer()','full'))}
function menuProg(id){feuille('<h2>'+nomProg(id)+'</h2>'+(id===db.encours?'<p class="muted">C’est ton programme en cours.</p>':btn('Mettre en cours',"enCours('"+id+"')",'cta'))+btn('Ouvrir',"fermer();ouvrirProg('"+id+"')",'full')+(()=>{const l=visibles(),i=l.indexOf(id);return l.length<2?'':'<div class="deux" style="margin-top:10px">'+(i?btn('Monter',"bouger('"+id+"',-1)"):'')+(i<l.length-1?btn('Descendre',"bouger('"+id+"',1)"):'')+'</div>'})()+btn('Supprimer',"supprProg('"+id+"')",'full danger')+btn('Annuler','fermer()','full'))}
async function supprProg(id){
 fermer();if(visibles().length<2)return avertir('Garde au moins un programme.')
 if(!await demander('Supprimer '+nomProg(id)+' ? Tes séances faites restent dans l’historique et dans Progrès.'))return
 db.suppr=[...(db.suppr||[]),id];if(db.encours===id)db.encours=visibles()[0]
 mettre(db.encours);save();go('home');avis(nomProg(id)+' supprimé')
}
function remettre(id){db.suppr=db.suppr.filter(x=>x!==id);save();draw();avis(nomProg(id)+' est de retour')}
function avis(t){plusXP(t)}
// séance laissée ouverte dans un autre programme
function autresEnCours(){const l=[];for(const id of visibles()){if(id===charge())continue
 const a=id==='perso'?programData(false).a:!inCycle()&&id===db.prog?programData(true).a:db.progs[id]?.a
 if(a)l.push('<div class="prevu"><span class="ico" style="--c:'+PIL.muscu.c+'">'+picto(PIL.muscu)+'</span><span><b>'+esc(a.name)+'</b><small>Séance en cours, '+nomProg(id)+'</small></span><button class="faire" style="background:var(--a)" onclick="mettre(\''+id+'\');save();go(\'lift\')">Reprendre</button></div>')}
 return l.join('')}
// maintenir une carte : glisser pour la déplacer, relâcher sans bouger pour ouvrir le menu
let appui=0,long=false,px=0,py=0,cy=0,lev=null,bouge=false
function suit(){if(!lev)return
 const v=cy<110?-9:cy>innerHeight-130?9:0;if(bouge&&v){const a=scrollY;scrollBy(0,v);py-=scrollY-a}
 lev.style.transform='translateY('+(cy-py)+'px) scale(1.03)'
 const b=lev.getBoundingClientRect(),p=lev.previousElementSibling,n=lev.nextElementSibling,av=lev.offsetTop
 const q=p?.dataset.prog&&p.getBoundingClientRect(),u=n?.dataset.prog&&n.getBoundingClientRect()
 if(q&&b.top<q.top+q.height/2)p.before(lev);else if(u&&b.bottom>u.top+u.height/2)n.after(lev)
 if(lev.offsetTop!==av){py+=lev.offsetTop-av;lev.style.transform='translateY('+(cy-py)+'px) scale(1.03)';try{navigator.vibrate?.(15)}catch{}}
 requestAnimationFrame(suit)}
function pose(annule){clearTimeout(appui);if(!lev)return;const c=lev,b=bouge;lev=null;c.classList.remove('leve');c.style.transform=''
 if(b)ranger([...document.querySelectorAll('[data-prog]')].map(x=>x.dataset.prog));else if(!annule)menuProg(c.dataset.prog)}
document.addEventListener('pointerdown',e=>{long=false;const c=e.target.closest?.('[data-prog]');if(!c||e.target.closest('.plusmenu')||e.button||lev)return;px=e.clientX;py=cy=e.clientY;clearTimeout(appui)
 appui=setTimeout(()=>{long=true;bouge=false;lev=c;c.classList.add('leve');try{navigator.vibrate?.(30)}catch{}suit()},450)})
document.addEventListener('pointermove',e=>{if(lev){cy=e.clientY;if(Math.abs(cy-py)>8)bouge=true}else if(Math.hypot(e.clientX-px,e.clientY-py)>10)clearTimeout(appui)})
document.addEventListener('touchmove',e=>{if(lev)e.preventDefault()},{passive:false})
addEventListener('pointerup',()=>pose());addEventListener('pointercancel',()=>pose(true))
addEventListener('scroll',()=>{if(!lev)clearTimeout(appui)},true)
document.addEventListener('click',e=>{if(long){long=false;e.preventDefault();e.stopPropagation()}},true)
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('[data-prog]'))e.preventDefault()})
function compte(id){
 const g=PROGRAMMES[id],d=id===db.prog?db:db.progs[id],t=g.seances.length*5
 if(!d)return{n:0,t,neuf:true}
 const b=d.anchor+5*Math.floor((weekNumber()-d.anchor)/5),ids=new Set(g.seances.map(p=>p.planId))
 return{n:new Set(db.log.filter(x=>x.block===b&&ids.has(x.planId)).map(x=>x.phase+x.planId)).size,t}
}
function weekNumber(){let d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000+3)/7)}
function cyclePlans(i){
 let plans=copy(blueprint)
 for(let p of plans){p.phase=i;for(let e of p.ex){e.count=e.counts[i];delete e.counts;if(e.rirs){e.rir=String(e.rirs[i]);delete e.rirs}}}
 return plans
}
function snapshot(){return {plans:db.plans,a:db.a,next:db.next}}
function initCycle(){
 if(db.routine)return
 db.savedRoutine=snapshot();db.routine='cycle';db.anchor=weekNumber();db.phase=0
 db.editions={};db.plans=cyclePlans(0);db.a=null;db.next=0;save()
}
function swapProgram(){switchTo(!inCycle())}




function syncCycle(){
 if(db.routine!=='cycle'||db.a||page==='edit')return
 let i=((weekNumber()-db.anchor)%5+5)%5
 if(i===db.phase)return
 db.editions[db.phase]=db.plans;db.plans=db.editions[i]||cyclePlans(i);db.phase=i;db.next=0;save()
}
async function selectPhase(i){
 if(db.a)return avertir('Termine ta séance en cours avant de changer de semaine.')
 if(db.phase===i||!await demander('Passer en semaine '+(i+1)+' pour cette semaine et poursuivre le cycle lundi prochain ?'))return
 let from=currentBlock();db.anchor=weekNumber()-i;for(let x of db.log)if(x.block===from)x.block=currentBlock();inspectWeek=null;save();go('overview')
}
function phaseText(p){return Number.isInteger(p.phase)?'S'+(p.phase+1)+(p.phase===4?', déload':'')+', RIR '+(Object.values(PROGRAMMES).find(g=>g.seances.some(q=>q.planId===p.planId))?.effort||effort)[p.phase]:''}
function cyclePanel(){
 if(!inCycle())return '<div class=row>'+btn(icon('ret')+'Mes programmes',"go('home')",'ghost')+'</div>'
 return '<div class="cycle"><div class=row><b>Hypertrophie</b><span class=green>'+phaseText(db)+'</span></div><div class=phases>'+effort.map((v,i)=>btn('S'+(i+1)+'<small>'+(i===4?'Déload':'RIR '+v)+'</small>','selectPhase('+i+')',db.phase===i?'on':'')).join('')+'</div></div>'
}
const plain=x=>String(x??'').trim(),norm=x=>plain(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const hasMemo=x=>plain(x.notes)||x.ex.some(e=>plain(e.memo))
function noteField(obj,field,label,hint,action){
 return '<label class="noteField">'+label+'<textarea rows="2" placeholder="'+esc(hint)+'" oninput="'+action+';save()">'+esc(obj[field]??'')+'</textarea></label>'
}
// commentaires des fois d'avant sur cet exercice : le dernier sous « Mon commentaire », tous dans une feuille
function memosAvant(e){
 const b=db.a?.block??(inCycle()?currentBlock():null),l=[]
 for(const x of db.log){const y=x.ex.find(y=>norm(y.n)===norm(e.n)&&plain(y.memo));if(!y)continue
  l.push({q:b!=null&&x.block===b&&Number.isInteger(x.phase)?'S'+(x.phase+1):shortDay(new Date(x.end)),t:esc(plain(y.memo))})}
 return l}
function oldMemo(e){const l=memosAvant(e);if(!l.length)return ''
 return '<div class="avantMemo"><p><b>'+l[0].q+' :</b> '+l[0].t+'</p>'+(l.length>1||l[0].t.length>110?btn(l.length>1?'Voir les '+l.length+' commentaires':'Tout lire','voirMemos()','ghost'):'')+'</div>'}
function voirMemos(){const e=activePlan()?.ex[focusEx];if(!e)return
 feuille('<h2>Mes commentaires</h2><p class="muted">'+esc(e.n)+'</p>'+memosAvant(e).map(m=>'<div class="memoL"><b>'+m.q+'</b><p>'+m.t+'</p></div>').join('')+btn('Fermer','fermer()','full'))}















let journalQuery='',onlyNotes=false
function weekStart(t){
 let d=new Date(t);d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7);return +d
}
function journal(){
 let groups=new Map(),query=norm(journalQuery)
 db.log.forEach((x,i)=>{
 if(onlyNotes&&!hasMemo(x))return
 let key=weekStart(x.end),s=[x.name,x.desc,x.notes,phaseText(x),x.block!=null?Object.values(PROGRAMMES).find(g=>g.seances.some(q=>q.planId===x.planId))?.nom:'',date(x.end),new Date(x.end).toLocaleDateString('fr-FR'),...x.ex.flatMap(e=>[e.n,e.memo,e.muscle])].join(' ')
 if(query&&!norm(s).includes(query))return
 if(!groups.has(key))groups.set(key,[])
 groups.get(key).push(i)
 })
 if(!onlyNotes)for(const c of db.cardio)if(c.fait&&(!query||norm(c.type+' cardio '+jourTxt(c.j)).includes(query))){const key=weekStart(jDate(c.j));if(!groups.has(key))groups.set(key,[]);groups.get(key).push(c)}
 return [...groups].sort(([a],[b])=>b-a).map(([m,ids],j)=>{
 let end=new Date(m);end.setDate(end.getDate()+6)
 let title=shortDay(new Date(m))+' – '+shortDay(end)+' '+end.getFullYear()
 return '<details class="weekLog" '+(!j||query||onlyNotes?'open':'')+'><summary><b>'+title+'</b><small>'+ids.length+' séance'+(ids.length>1?'s':'')+'</small></summary>'+ids.sort((a,b)=>tps(b)-tps(a)).map(x=>typeof x==='number'?logCard(x):ligneCardio(x)).join('')+'</details>'
 }).join('')||'<p class="muted">Aucune séance trouvée.</p>'
}
const tps=x=>typeof x==='number'?db.log[x].end:+jDate(x.j)
// l'ordre réel : l'heure de la première série validée de chaque exercice ; ceux pas faits restent à la fin
const debutE=e=>Math.min(...e.sets.filter(s=>s.ok).map(s=>s.t||0),Infinity)
const ordreFait=x=>x.ex.some(e=>debutE(e)===0)?x.ex:x.ex.map((e,i)=>[e,debutE(e),i]).sort((a,b)=>a[1]===b[1]?a[2]-b[2]:a[1]-b[1]).map(z=>z[0])
function logCard(i){
 let x=db.log[i],t=new Date(x.end),n=x.ex.filter(e=>plain(e.memo)).length+(plain(x.notes)?1:0)
 let head='<summary><b>'+esc(x.name)+'</b> '+(Number.isInteger(x.phase)?'<span class="ph">'+phaseText(x)+'</span>':'')+'<small>'+date(x.end)+', '+t.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})+(n?', '+n+' note'+(n>1?'s':''):'')+'</small></summary>'
 let stats='<small>'+flat(x).length+' séries, '+vol(x)+' kg, '+Math.round((x.dur??x.end-x.start)/60000)+' min</small>'
 let general=plain(x.notes)?'<section class="general"><b>Note de séance</b><div class="written">'+esc(x.notes)+'</div></section>':''
 const L=ordreFait(x),change=L.some((e,k)=>e!==x.ex.filter(z=>z.sets.some(s=>s.ok))[k]&&e.sets.some(s=>s.ok))
 let rows=(change?'<small class="ordre">Dans l’ordre où tu les as faits</small>':'')+L.map(e=>{
 let sets=e.sets.filter(s=>s.ok)
 if(!sets.length&&!plain(e.memo))return ''
 return '<section class="exerciseLog"><b>'+esc(e.n)+'</b><small>'+sets.map(s=>nf(s.k,2)+' kg × '+esc(s.r)+(rirOK(s.i)?' (RIR '+(s.i===4?'4+':s.i)+')':'')).join(', ')+'</small>'+(plain(e.memo)?'<div class="written comment">'+esc(e.memo)+'</div>':'')+'</section>'
 }).join('')
 return '<details class="card logCard">'+head+stats+general+rows+etiqForme(x)+btn('Supprimer la séance','erase('+i+')','danger full')+'</details>'
}
function refreshJournal(){document.querySelector('#weeks').innerHTML=journal()}
function journalPage(){
 return enteteP()+(!db.log.length&&!db.cardio.some(c=>c.fait)?'':'<input id="findLog" type="search" aria-label="Rechercher dans l’historique" placeholder="Séance, exercice, date ou note…" value="'+esc(journalQuery)+'" oninput="journalQuery=this.value;refreshJournal()"><label class="noteFilter"><input type="checkbox" '+(onlyNotes?'checked':'')+' onchange="onlyNotes=this.checked;refreshJournal()">Avec des notes uniquement</label><div id="weeks">'+journal()+'</div>')
}

let voirExpl=false
function guide(p,e,part){
 const i=p.phase,cycle=Number.isInteger(i)&&i>=0&&i<5&&!!p.planId,core=e.muscle==='Gainage'||e.libre
 const prev=cycle&&i?weekPlans(i-1).find(x=>x.planId===p.planId)?.ex.find(x=>x.n===e.n):null
 const title=[e.muscle==='Pecs'?'Pectoraux':e.muscle,cycle?'Semaine '+(i+1):'',cycle&&i===4?'Déload':''].filter(Boolean).join(' · ')
 const targets=[e.count+' × '+reps(e)+' reps',core?'Sans échec':cycle?'RIR '+rirDe(e,i)+(i===4&&e.rir?' ou plus':''):'', (e.rest??db.rest)?'Repos '+pause(e):'Repos libre'].filter(Boolean)
 const changes=[]
 if(prev){
 let n=e.count-prev.count
 if(n)changes.push((n>0?'+':'−')+Math.abs(n)+' série'+(Math.abs(n)>1?'s':''))
 if(!core&&rirDe(e,i)!==rirDe(prev,i-1))changes.push('RIR '+rirDe(prev,i-1)+' → '+rirDe(e,i))
 if(reps(e)!==reps(prev))changes.push('Reps '+reps(prev)+' → '+reps(e))
 if(pause(e)!==pause(prev))changes.push('Repos '+pause(prev)+' → '+pause(e))
 }
 if(e.progression)changes.push(esc(e.progression))
 const delta=changes.length?'<div class="change"><small>'+(i===4?'Semaine allégée':prev?'Ce qui change depuis la S'+i:'Progression')+'</small><b>'+changes.join(' · ')+'</b></div>':''
 const why=['Garde 3 répétitions en réserve. Par exemple, si tu t’arrêtes à 8, tu estimes pouvoir en faire encore 3 avec une bonne technique.','Garde 2 répétitions en réserve à la fin de chaque série.','Arrête la série quand tu pourrais encore faire 1 ou 2 répétitions propres.','Garde 0 ou 1 répétition en réserve. À 0, tu as terminé ta dernière répétition propre.','Le déload est une semaine allégée. Garde 4 répétitions en réserve pour récupérer.']
 const help=cycle&&!core?'<div class="effortHelp">'+(i===0?(e.rir?esc(PG().notes?.[0]||'')+' ':'')+'<b>RIR = répétitions en réserve.</b> Après chaque série, estime combien de répétitions propres tu aurais encore pu faire. Si tu fais 8 reps et que tu pouvais en faire 11, tu es à RIR 3.':e.rir?PG().notes?.[i]||'Garde '+e.rir+' répétitions en réserve.':why[i])+'</div>':''
 const T='<div class="targets">'+targets.map(v=>'<span>'+v+'</span>').join('')+'</div>';if(part)return T
 return '<details class="guide unified" '+(voirExpl?'open':'')+' ontoggle="voirExpl=this.open"><summary>Explications</summary>'+(title?'<b class="group">'+esc(title)+'</b>':'')+delta+(e.cue?'<p>'+esc(e.cue)+'</p>':'')+(e.tempo?'<p class="muted">Tempo : '+esc(e.tempo)+'</p>':'')+(e.alt?'<p><b>Exercice de remplacement</b><br>'+esc(e.alt)+'<small>À faire à la place si la machine est occupée, ou si l’exercice te gêne ou te fait mal.</small></p>':'')+help+ligneBut(p===db.a?p:phaseP(p),e)+'</details>'
}



const rirDe=(e,i)=>e.libre?null:e.rir??effort[i]
const reps=e=>esc(e.range||e.target),pause=e=>!e.restLabel?clock(e.rest??db.rest):/^[\d,]+(-[\d,]+)? min$/.test(e.restLabel)?e.restLabel.slice(0,-4).split('-').map(v=>clock(Math.round(parseFloat(v.replace(',','.'))*60))).join('\u00a0–\u00a0'):esc(e.restLabel)
let inspectWeek=null
const inCycle=()=>db.routine==='cycle'
function currentBlock(){return db.anchor+5*Math.floor((weekNumber()-db.anchor)/5)}
function thisWeek(){return weekNumber()-currentBlock()}
function viewed(){return inspectWeek??thisWeek()}
function programData(cycle){return cycle===inCycle()?db:db.savedRoutine}
function weekPlans(i){
 const source=programData(true)
 if(i===db.phase)return source.plans
 return db.editions[i]??(db.editions[i]=cyclePlans(i))
}
function selectedList(){return inCycle()?weekPlans(viewed()):db.plans}
function dayAt(i,j){
 let t=new Date(((currentBlock()+i)*7-3+j)*86400000)
 return new Date(t.getUTCFullYear(),t.getUTCMonth(),t.getUTCDate(),12)
}
function shortDay(d){return d.toLocaleDateString('fr-FR',{day:'numeric',month:'short'})}
const midi=t=>{const d=new Date(t);d.setHours(12,0,0,0);return d}
// une séance faite reste au jour où elle a été faite ; celles qui restent se décalent sur les jours libres, dans l'ordre : jusqu'à vendredi, puis le week-end s'il en manque
function placer(weeks){
 const w=thisWeek(),pris=new Set(weeks.flat().filter(x=>x.day).map(x=>jIso(x.day)))
 weeks.forEach((l,i)=>{
 if(i<w)return
 const libres=[0,1,2,3,4].map(j=>dayAt(i,j)).filter(d=>i>w||jIso(d)>=jIso()&&!pris.has(jIso(d)))
 if(i===w)libres.push(...[5,6].map(j=>dayAt(i,j)).filter(d=>jIso(d)>=jIso()&&!pris.has(jIso(d))))
 for(const x of l)if(!x.day)x.day=libres.shift()||null
 })
}
// séances de la semaine passée qu'on peut encore rattraper, tant que la nouvelle semaine n'est pas commencée
function restes(u){
 const w=thisWeek(),l=u.weeks[w]
 if(db.a)return[]
 if(!w||l.some(x=>x.done)||!l.some(x=>!x.done&&x.day))return[]
 const s=u.weeks[w-1]
 return db.laisse===currentBlock()+'-'+(w-1)+'true'||!s.some(x=>x.done)?[]:s.filter(x=>!x.done).slice(0,2)
}
function carteReste(){
 if(!inCycle())return''
 const l=restes(programInfo());if(!l.length)return''
 const i=l[0].i
 return '<section class="card reste"><h2>À rattraper de la semaine dernière</h2>'+l.map(x=>btn('<span class="body"><b>'+esc(x.p.name)+'</b><small>'+x.p.ex.length+' exercices</small></span><svg class="chv" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>','dateOpen('+i+','+x.j+')','lix')).join('')+btn('Ne pas les rattraper'.replace('les',l.length>1?'les':'la'),"db.laisse='"+currentBlock()+'-'+i+"true';save();draw()",'ghost')+'</section>'
}
function programInfo(){
 let log=db.log.filter(x=>x.block!=null?x.block===currentBlock():x.end>=dayAt(0,0).setHours(0,0,0,0)&&x.end<dayAt(5,0).setHours(0,0,0,0))
 let active=programData(true).a
 let weeks=effort.map((_,i)=>weekPlans(i).map((p,j)=>{
 let match=x=>x&&x.phase===i&&p.planId&&x.planId===p.planId
 const fait=log.find(match),busy=!!match(active)
 return {p,i,j,done:!!fait,busy,day:fait?midi(fait.end):busy?midi(active.start):null}
 }))
 placer(weeks)
 let items=weeks.flat(),total=items.length,count=items.filter(x=>x.done).length
 return {weeks,total,count,left:total-count,pct:Math.round(100*count/total),active}
}
function switchTo(cycle){
 if(cycle!==inCycle()){
 let s=snapshot(),other=db.savedRoutine;db.savedRoutine=s;Object.assign(db,other);db.routine=cycle?'cycle':'personal';save()
 }
 inspectWeek=null;go('overview')
}
function hub(){
 const B=calcul(db),u=programInfo(),personal=programData(false),der=Math.max(db.log[0]?.end||0,...db.cardio.filter(c=>c.fait).map(c=>+jDate(c.j))),j=der?Math.floor((Date.now()-der)/864e5):null
 const ff=db.log[0]&&Date.now()-db.log[0].end<3*864e5?formeP(db.log[0]):null
 const etat=ff!=null?(ff>=70?'En pleine forme':ff>=40?'En forme':'Fatigué'):j==null?'Prêt à commencer':j<4?'En forme':j<8?'Reposé':'Au repos depuis '+j+' jours'
 return '<button class="profil" onclick="feuilleProfil()" aria-label="Modifier mon profil">'+anneau(B.niv.p,'#ff8a50',tet(),'av')+'<span class="qui"><b>'+(db.moi.nom?esc(db.moi.nom):'Ajoute ton nom')+'</b><span class="etat">'+etat+'</span></span><span class="xp"><b>Niveau '+B.niv.n+'</b><strong>'+(B.total<0?'−':'')+nf(Math.abs(B.total),0)+' XP</strong><i>'+nf(B.niv.reste,0)+' XP avant le '+(B.niv.n+1)+'</i>'+(B.P.attente?'<i>'+nf(B.P.attente,0)+' XP en attente</i>':'')+'</span></button><button class="choix" onclick="choisirProg()"><small>Programme en cours</small><b>'+nomProg(db.encours)+'</b><span>Changer</span></button>'+(vierge()?carteCopie():'')+mission(B,u)+cartePause()+(vierge()?'':carteCopie())+rappelProt()+carteReste()+autresEnCours()+cardioJour()+carteSemaine()+'<div class="heading"><h2>Ma semaine</h2></div>'+piliers(B)+'<div class="heading"><h2>Mes programmes</h2></div>'+
 visibles().map(id=>{const etq=id===db.encours?'<span class="etq">En cours</span>':'',menu='<button class="plusmenu" aria-label="Options de '+nomProg(id)+'" onclick="menuProg(\''+id+'\')">⋯</button>'
  if(id==='perso')return '<div class="carteP" data-prog="perso"><button class="poster personal" onclick="ouvrirProg(\'perso\')"><strong>Mon programme</strong><span class="sub">'+(personal.a?'Séance en cours':esc(personal.plans.map(p=>p.name).join(', ')))+'</span>'+etq+'</button>'+menu+'</div>'
  const g=PROGRAMMES[id],c=compte(id),p=Math.round(100*c.n/c.t)
  return '<div class="carteP" data-prog="'+id+'"><button class="poster '+(id==='apollon'?'apollo':'')+'" style="--img:url('+g.img+');--a:'+g.c+'" onclick="ouvrirProg(\''+id+'\')"><strong>'+g.nom+'</strong><span class="sub">'+g.resume+'</span>'+etq+'<span class="cardbottom">'+(c.neuf?'<span class="row"><span>'+c.t+' séances, 5 semaines</span></span>':'<span class="row"><span>'+c.n+(c.n>1?' séances':' séance')+' sur '+c.t+'</span><b>'+p+' %</b></span>'+progress(c.n,c.t))+'</span></button>'+menu+'</div>'}).join('')+carteDemo()
}
function mission(B,u){
 let a=db.a,p,quand,act
 if(a){p=a;quand='Séance en cours';act="go('lift')"}
 else if(inCycle()){const w=thisWeek(),l=u.weeks[w],auj=new Date().toDateString(),x=l.find(z=>!z.done&&z.day)||u.weeks[w+1]?.find(z=>!z.done),dem=new Date(Date.now()+864e5).toDateString()
  if(!x)return '<section class="card"><h2>Cycle terminé</h2><p>Un nouveau cycle démarre lundi.</p></section>'
  p=x.p;quand=x.day.toDateString()===auj?'Aujourd’hui':x.day.toDateString()===dem?'Demain':x.day.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase());act='dateOpen('+x.i+','+x.j+')'}
 else{const w=weekly();p=db.plans[w.next];quand='Prochaine séance';act='preview('+w.next+')'}
 const n=p.ex.reduce((v,e)=>v+(e.count||e.sets?.length||0),0),f=a?flat(a).length:0
 return '<button class="mission" onclick="'+act+'"><span class="img">'+shot(p.ex[0],'')+'</span><span class="in"><small>'+quand+'</small><span class="t">'+esc(p.name)+'</span><small>'+esc(p.desc)+'</small><small>'+p.ex.length+' exercices, '+(a?f+(f>1?' séries':' série')+' sur '+n:n+' séries')+'</small><span class="go"><span>'+icon('play')+(a?'Reprendre':'Voir la séance')+'</span></span></span></button>'
}
function gain(){
 const x=db.log[0];if(!x)return hub()
 const B=calcul(db),A=calcul({...db,log:db.log.slice(1)}),r=B.seances.at(-1),p=B.P.der,dx=B.total-A.total,df=B.P.force-A.P.force,up=B.niv.n>A.niv.n,bas=B.niv.n<A.niv.n
 const rep=!p.ex.length,dep=p.dep||[],dl=x.phase===4,pc=g=>{const v=(Math.exp(g)-1)*100;return Math.abs(v)<.05?'Stable':(v>0?'+':'−')+nf(Math.abs(v))+' %'}
 const mot=dl?'Semaine de déload : c’est léger exprès, tes charges ne comptent pas.':rep&&dep.length?'Ordre différent de la dernière fois : rien n’est comparé aujourd’hui, tu ne perds rien.':rep?'Cette séance sert de repère. La prochaine fois que tu la refais, ton XP bougera aussi selon tes charges et tes reps.':p.d>.05?'Tu as fait mieux que la dernière fois.':p.d<-.05?'Tu as fait moins que la dernière fois. Si c’est un jour sans, ça se rattrape à la prochaine.':'Tu as fait à peu près pareil que la dernière fois.'
 return '<section class="fin">'+anneau(B.niv.p,'#ff8a50',tet(),'g',up||bas?0:A.niv.p)+'<div class="tot '+(dx>0?'hx':dx<0?'bx':'')+'">'+signe(dx)+' XP</div>'+'<h1 style="margin-top:12px">'+(up?'Niveau '+B.niv.n+' atteint':bas?'Retour au niveau '+B.niv.n:esc(x.name)+' terminé')+'</h1><p class="muted">'+mot+'</p><p class="muted">Niveau '+B.niv.n+', encore '+nf(B.niv.reste,0)+' XP avant le '+(B.niv.n+1)+'</p></section>'+
 '<div class="metrics" style="text-align:center">'+[['Séries',flat(x).length],['Volume',vol(x)+' kg'],['Durée',Math.max(1,Math.round((x.dur||0)/60000))+' min']].map(([l,v])=>'<div><b>'+v+'</b><small>'+l+'</small></div>').join('')+'</div>'+
 '<div class="heading"><h2>Ton XP</h2></div>'+[['Séance faite',B.P.seances-A.P.seances],['Semaine complète',B.P.semaines-A.P.semaines],[x.retard===1?'Rattrapée en retard':'Séances sautées la semaine d’avant',B.P.manques-A.P.manques],['Performance de la semaine',df],[B.P.attente>A.P.attente?'Bonus mis en attente':'Bonus débloqués',A.P.attente-B.P.attente]].filter(z=>z[1]).map(([t,v])=>'<div class="lxp"><span>'+t+(t==='Performance de la semaine'?'<small>'+pct1(pctSemaine(cleS(x.end),x.end))+' sur la semaine</small>':'')+'</span><b class="'+(v>0?'hx':'bx')+'">'+signe(v)+' XP</b></div>'+(t==='Performance de la semaine'&&v<0?lignePiste(cleS(x.end),x.end):'')).join('')+
 (!rep&&!dl&&B.P.cours?'<p class="muted">Performance : le bilan tombe à la fin de la semaine.</p>':'')+(rep&&!dep.length?'':'<div class="heading"><h2>Par rapport à la dernière fois</h2></div>'+p.ex.map(z=>'<div class="lxp"><span>'+esc(z.n)+'<small>'+(z.s.k?z.s.k.toLocaleString('fr-FR')+' kg × ':'')+z.s.r+(z.s.k?'':' reps')+(z.q>1?', '+z.q+' séries comparées':'')+(r.records.some(q=>q.n===z.n)?', record':'')+'</small></span><b class="'+(z.g>.0005?'hx':z.g<-.0005?'bx':'')+'">'+pc(z.g)+'</b></div>').join('')+dep.map(z=>'<div class="lxp"><span>'+esc(z.n)+'<small>Fait dans un autre ordre, pas comparé</small></span><b>–</b></div>').join(''))+
 etiqForme(x)+'<div style="margin-top:10px">'+btn('Retour à l’accueil',"go('home')",'cta')+'</div>'
}
function plusXP(t){const p=$('#plus');p.textContent=t;p.classList.remove('on');void p.offsetWidth;p.classList.add('on');try{navigator.vibrate?.(30)}catch{}}
function pickWeek(i){inspectWeek=i;draw();document.querySelector('#sessions')?.scrollIntoView?.({behavior:'smooth',block:'start'})}
function dateOpen(i,j){inspectWeek=i;if(db.a&&db.a.phase===i&&db.a.planId===weekPlans(i)[j].planId)go('lift');else preview(j)}
function calendar(u){
 let v=viewed()
 const parJour={};for(const x of u.weeks.flat())if(x.day)(parJour[jIso(x.day)]??=[]).push(x)
 let grid='<div class="days"><span></span>'+['L','M','M','J','V','S','D'].map(n=>'<small>'+n+'</small>').join('')
 u.weeks.forEach((week,i)=>{
 grid+=btn('S'+(i+1),'pickWeek('+i+')','wk '+(v===i?'sel':''))
 for(let j=0;j<7;j++){
 const d=dayAt(i,j),k=jIso(d),x=parJour[k]?.[0],cs=cardioDu(k),now=k===jIso(),fc=cs.length&&cs.every(c=>c.fait)
 grid+=btn('<b>'+d.getDate()+'</b><small>'+(x?esc(x.p.court||x.p.name):cs.length?esc(court(cs[0])):'Repos')+'</small>'+(cs.length&&x?'<i class="pt'+(fc?' ok':'')+'"></i>':'')+'<span class="sr">'+(x?.done?'Terminée. ':'')+cs.map(c=>esc(c.type)+(c.fait?' fait':' prévu')).join(', ')+'</span>',"feuilleJour('"+k+"')",'daycell '+(v===i?'chosenDay ':'')+(now?'now ':'')+(x?.done?'checked ':x?(k<jIso()?'passee ':'avenir '):!x&&cs.length?(fc?'cfait ':'cprevu '):!x?'vide ':''))
 }
 })
 return '<section class="calendar"><div class=row><h2>Calendrier</h2><small>'+shortDay(dayAt(0,0))+' – '+shortDay(dayAt(4,6))+'</small></div>'+grid+'</div><div class="key"><span>Muscu faite</span><span>Muscu à venir</span><span>Cardio</span></div>'+btn(icon('plus')+'Ajouter un cardio',"feuilleCardio(jIso())",'plusb')+'</section>'
}
function dashboard(){
 let u=programInfo(),v=viewed(),week=u.weeks[v]
 let top='<div class="row crumb">'+btn(icon('ret')+'Mes programmes',"go(\'home\')",'ghost')+'<small>Hypertrophie</small></div><div class="summary '+(db.prog==='apollon'?'apollo':'')+'" style="--img:url('+PG().img+')"><h1>'+PG().nom+'</h1><div class="row total"><div class=ring style="--pct:'+u.pct+'%"><b>'+u.pct+'%</b></div><div><h2>'+u.left+' séance'+(u.left===1?'':'s')+' restante'+(u.left===1?'':'s')+'</h2><small>'+u.count+' / '+u.total+' validées</small></div></div></div>'
 let next=week.find(x=>!x.done),ongoing=u.active,W=thisWeek(),suiv=v===W?week.find(x=>!x.done&&x.day):null
 let resume=ongoing?btn(icon('play')+'Reprendre '+esc(ongoing.name)+', S'+(ongoing.phase+1),"go('lift')",'cta quick'):next?btn(icon('play')+'Voir '+esc(next.p.court||next.p.name)+', S'+(v+1),'dateOpen('+v+','+next.j+')','cta quick'):''
 let tabs='<div id="sessions"><div class="row heading"><h2>Mes séances</h2>'+btn('Semaine actuelle','pickWeek('+thisWeek()+')','ghost')+'</div><div class=phases>'+effort.map((r,i)=>btn('S'+(i+1)+'<small>'+(i===4?'Déload':'RIR '+r)+'</small>','pickWeek('+i+')',(i===v?'on ':'')+(i===W?'cette':i<W?'passee':''))).join('')+'</div><div class="row range"><small class="sem">'+shortDay(dayAt(v,0))+' – '+shortDay(dayAt(v,6))+'<b class="quand'+(v===W?' cette':'')+'">'+(v===W?'Semaine en cours':v<W?'Semaine passée':v===W+1?'Semaine prochaine':'À venir')+'</b></small><small>'+week.filter(x=>x.done).length+' / '+week.length+' validées</small></div>'+(PG().notes?'<p style="margin:0 0 12px">'+esc(PG().notes[v])+'</p>':'')+'</div>'
 return top+(db.encours!==db.prog?btn('Mettre '+PG().nom+' en cours',"enCours('"+db.prog+"')",'cta quick os'):'')+resume+calendar(u)+tabs+week.map(x=>{
 let p=x.busy?ongoing:x.p
 return btn((x.day?'<div class="datestamp"><small>'+x.day.toLocaleDateString('fr-FR',{weekday:'short'})+'</small><b>'+x.day.getDate()+'</b></div>':'<div class="datestamp"><small>S'+(v+1)+'</small><b>–</b></div>')+'<span class=body><b>'+esc(p.name)+'</b><small>'+esc(p.desc)+'</small><small>'+planInfo(p)+'</small></span><span class="state">'+(x.busy?'En cours':x.done?icon('check')+'Terminée':!x.day?(v<W?'Pas faite':'Si possible'):suiv===x?'À suivre':'À venir')+'</span>','dateOpen('+v+','+x.j+')','tile plan '+(x.busy?'suiv':x.done?'finie':!x.day&&v<W?'ratee':suiv===x&&!ongoing?'suiv':'avenir'))
 }).join('')+(()=>{const l=db.cardio.filter(c=>c.j>=jIso(dayAt(v,0))&&c.j<=jIso(dayAt(v,6))).sort((a,b)=>a.j<b.j?-1:1);return l.length?'<div class="heading"><h2>Cardio de la semaine</h2></div>'+l.map(ligneCardio).join(''):''})()+btn('Définir S'+(v+1)+' comme semaine actuelle','selectPhase('+v+')',v===thisWeek()?'hide':'ghost full')
}

const boite=(t,b)=>new Promise(ok=>{const d=document.createElement('dialog');d.className='boite';d.innerHTML='<p></p>'+b;d.querySelector('p').textContent=t;document.body.append(d);let v=null;d.querySelectorAll('button').forEach(x=>x.onclick=()=>{v=x.value==='oui'?(d.querySelector('input')?d.querySelector('input').value:true):null;d.close()});d.onclose=()=>{d.remove();ok(v)};d.showModal()})
function avertir(t){boite(t,'<button value="non" class="cta">Compris</button>')}
function demander(t,champ){return boite(t,(champ?'<input aria-label="'+esc(t)+'">':'')+'<button value="oui" class="cta">'+(champ?'Ajouter':'Confirmer')+'</button><button value="non" class="full">Annuler</button>')}
async function retirerClip(){if(await demander('Retirer cette vidéo locale ?'))putClip(null)}
// exercice ajouté au programme après coup : on le glisse aussi dans les semaines déjà enregistrées, une seule fois (s'il est retiré ensuite, il ne revient pas)
function ajoutAdducteurs(){
 if(db.adducteurs)return;db.adducteurs=true
 const m=PROGRAMMES.hercule.seances[2].ex.find(e=>e.n==='Machine adducteurs'),met=(l,i)=>{for(const p of l||[])if(p?.planId==='hercule-2'&&!p.ex.some(e=>/adducteur/i.test(e.n))){const{counts,rirs,...e}=copy(m);p.ex.push({...e,count:counts[i]??counts[0],rir:String(rirs[i]??rirs[0])})}}
 for(const d of [db,db.progs?.hercule])if(d){met(d.plans,d.phase);for(const i in d.editions||{})met(d.editions[i],+i)}
 save()}
complete();charger();initCycle();ajoutAdducteurs();suivre()
chargerPhotos();navigator.storage?.persist?.().catch(()=>{})

document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)tick()});draw();setInterval(tick,500)
// maintenir la petite image d'un exercice : elle s'agrandit, et se referme quand on relâche
let loupe=0,vue=null,lx=0,ly=0
const fermeVue=()=>{clearTimeout(loupe);if(vue){vue.remove();vue=null}}
document.addEventListener('pointerdown',e=>{const c=e.target.closest?.('.strip button,.plan .thumb'),f=c&&(c.matches('.thumb')?c:c.querySelector('.photo'));if(!f||!f.classList.contains('photo')||e.button)return
 lx=e.clientX;ly=e.clientY;clearTimeout(loupe)
 loupe=setTimeout(()=>{long=true;fermeVue();vue=document.createElement('div');vue.className='vue';const g=f.cloneNode();g.className='photo';const t=document.createElement('b');t.textContent=f.getAttribute('aria-label')||'';vue.append(g,t);document.body.append(vue);try{navigator.vibrate?.(20)}catch{}},350)})
document.addEventListener('pointermove',e=>{if(!vue&&Math.hypot(e.clientX-lx,e.clientY-ly)>10)clearTimeout(loupe)})
document.addEventListener('touchmove',e=>{if(vue)e.preventDefault()},{passive:false})
for(const x of ['pointerup','pointercancel','blur'])addEventListener(x,fermeVue)
document.addEventListener('contextmenu',e=>{if(e.target.closest?.('.strip,.plan .thumb'))e.preventDefault()})

/* sur iPhone, le cadre peut dépasser l'écran de quelques points : on mesure la partie cachée et on remonte le menu */
;(()=>{if(!('IntersectionObserver' in window))return
 const t=document.createElement('div');t.id='temoinBas';t.setAttribute('aria-hidden','true');document.body.append(t)
 new IntersectionObserver(l=>{const e=l.at(-1),v=e.intersectionRect.height,h=e.boundingClientRect.height-v;document.documentElement.style.setProperty('--cache',(v>0&&h>=2?Math.ceil(h):0)+'px')},{threshold:Array.from({length:51},(_,i)=>i/50)}).observe(t)})()
