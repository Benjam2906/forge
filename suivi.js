/* ---------- cardio, protéines ---------- */
const jIso=(d=new Date())=>{d=new Date(d);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const jDate=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c,12)}
const plusJ=(j,n)=>{const d=jDate(j);d.setDate(d.getDate()+n);return jIso(d)}
const semaine=(t=Date.now())=>Array.from({length:7},(_,i)=>plusJ(jIso(weekStart(t)),i))
const jourTxt=j=>{const n=Math.round((jDate(j)-jDate(jIso()))/864e5);return n===0?'Aujourd’hui':n===1?'Demain':n===-1?'Hier':jDate(j).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,c=>c.toUpperCase())}
const TYPES=[['Course à pied','Course',30,1],['Foot','Foot',90,0],['Vélo','Vélo',45,1],['Marche','Marche',45,1],['Natation','Nage',30,1],['Rameur','Rameur',20,1],['Corde à sauter','Corde',15,0],['Autre','Autre',30,0]]
const ALIM=[['Shaker de whey, 30 g',23],['Blanc de poulet cuit, 150 g',45],['Steak haché 5 %, 125 g',26],['Thon en boîte égoutté, 100 g',26],['2 œufs',13],['Skyr, 150 g',15],['Fromage blanc, 200 g',15],['Lentilles cuites, 200 g',18]]
const court=c=>TYPES.find(t=>t[0]===c.type)?.[1]||c.type
// une copie restaurée ne doit contenir que des données : aucun code, aucun identifiant fabriqué
const jOK=j=>/^\d{4}-\d\d-\d\d$/.test(j),nbOK=(v,max=1e6)=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=max
function sansCode(x,cle){
 if(typeof x==='string')return cle==='photo'?(photoOK(x)&&x.length<2e5?x:null):x.slice(0,5000).replace(/</g,'‹').replace(/>/g,'›').replace(/"/g,'”')
 if(Array.isArray(x))return x.slice(0,20000).map(v=>sansCode(v))
 if(x&&typeof x==='object'){const o={};for(const k of Object.keys(x))if(!['__proto__','constructor','prototype'].includes(k)&&!/[<>"'`\\]/.test(k)||cle==='repos')o[k]=sansCode(x[k],k);return o}
 return x}
function verifie(){
 const ids=[...Object.keys(PROGRAMMES),'perso'],liste=v=>Array.isArray(v)?v.filter(i=>ids.includes(i)):undefined
 db.cardio=(Array.isArray(db.cardio)?db.cardio:[]).filter(c=>c&&/^c[a-z0-9-]+$/i.test(c.id)&&jOK(c.j)&&nbOK(c.min,600)&&typeof c.type==='string').map(c=>({...c,km:nbOK(c.km,1000)&&c.km?c.km:null,fait:!!c.fait}))
 for(const j of Object.keys(db.prot.j)){const d=db.prot.j[j];if(!jOK(j)||!d||!Array.isArray(d.l)){delete db.prot.j[j];continue}d.l=d.l.filter(x=>x&&nbOK(x.g,1000));if(!nbOK(d.o,1000))delete d.o}
 db.prot.f=(Array.isArray(db.prot.f)?db.prot.f:[]).filter(x=>x&&nbOK(x.g,1000));db.prot.non=(Array.isArray(db.prot.non)?db.prot.non:[]).filter(n=>typeof n==='string');if(!nbOK(db.prot.o,1000))delete db.prot.o;if(!nbOK(db.prot.poids,500))db.prot.poids=null
 if(db.moi&&!(db.moi.taille>=100&&db.moi.taille<=250))delete db.moi.taille
 if(!db.crans||typeof db.crans!=='object'||Array.isArray(db.crans))db.crans={};for(const k of Object.keys(db.crans))if(!(db.crans[k]>0&&db.crans[k]<=20))delete db.crans[k]
 if(!nbOK(db.butCardio,2000))db.butCardio=60
 if(typeof db.phys!=='object'||Array.isArray(db.phys)||!db.phys)db.phys={};for(const k of Object.keys(db.phys))if(!physOK(k,db.phys[k]))delete db.phys[k]
 for(const x of [...(Array.isArray(db.log)?db.log:[]),db.a])for(const e of x?.ex||[])for(const s of e?.sets||[])if(s&&'i' in s&&!rirOK(s.i))delete s.i
 for(const x of Array.isArray(db.log)?db.log:[])if(x&&'forme' in x&&!formeOK(x.forme))delete x.forme
 if(db.suppr)db.suppr=liste(db.suppr);if(db.ordre)db.ordre=liste(db.ordre);if(db.encours&&!ids.includes(db.encours))delete db.encours
 if(db.repos)for(const k of Object.keys(db.repos))if(!nbOK(db.repos[k],3600))delete db.repos[k]}
function complete(){db.cardio??=[];db.prot??={};db.prot.j??={};db.prot.f??=ALIM.map(([n,g])=>({n,g}));db.butCardio??=60;db.moi??={};db.phys??={};db.pauses=(Array.isArray(db.pauses)?db.pauses:[]).filter(p=>p&&jOK(p.a)&&(p.b==null||jOK(p.b)));verifie()}
const cardioDu=j=>db.cardio.filter(c=>c.j===j)
const minSem=()=>{const s=new Set(semaine());return db.cardio.filter(c=>c.fait&&s.has(c.j)).reduce((a,c)=>a+c.min,0)}
const but=()=>db.prot.o||0
let jp=null // jour affiché dans les protéines
const jourP=()=>jp||jIso()

function motProt(){const n=joursProt(db,cleS()).length;return protOK(db,jIso())?'Objectif atteint : +'+BAR.prot+' XP':'+'+BAR.prot+' XP si tu l’atteins'+(n?', '+n+(n>1?' jours réussis':' jour réussi')+' cette semaine':'')}
// rappel du soir, tant que l'objectif du jour n'est pas atteint
function rappelProt(){
 const o=but(),g=somme(db,jIso());if(!o||g>=o||new Date().getHours()<19||pauseEnCours())return''
 return '<div class="prevu"><span class="ico" style="--c:'+PIL.prot.c+'">'+picto(PIL.prot)+'</span><span><b>'+(g?'Il te manque '+nf(o-g,0)+' g de protéines':'Aucune protéine notée aujourd’hui')+'</b><small>Un jour pas noté compte comme pas atteint</small></span><button class="faire" style="background:'+PIL.prot.c+'" onclick="feuilleProt()">Ajouter</button></div>'}
/* pause : maladie, blessure, vacances */
function cartePause(){const p=pauseEnCours();return p?'<div class="prevu"><span><b>En pause depuis le '+shortDay(jDate(p.a)).replace(/\.$/,'')+'</b><small>Aucune pénalité. Ta prochaine séance l’arrête.</small></span><button class="faire" style="background:var(--os)" onclick="finPause()">Reprendre</button></div>':''}
function feuillePause(){feuille('<h2>Mettre en pause</h2><p class="muted">Pour une maladie, une blessure ou des vacances. Tant que la pause dure, tu ne perds rien pour les séances sautées ni pour les protéines. Toute la semaine en cours est protégée.</p>'+btn('Commencer la pause','debutPause()','cta')+btn('Annuler','fermer()','full'))}
function debutPause(){if(!pauseEnCours())db.pauses.push({a:jIso(),b:null});save();fermer();draw();avis('Pause commencée')}
function finPause(){const p=pauseEnCours();if(p)p.b=jIso();save();draw();avis('Pause terminée')}
function piliers(){
 const cy=inCycle(),w=cy?programInfo().weeks[thisWeek()]:null,n=cy?w.length:db.plans.length,m=Math.min(n,cy?w.filter(x=>x.done).length:weekly().count),c=minSem(),g=somme(db,jIso()),o=but()
 const carte=(k,page,s,l,v,jauge,bas,plus)=>{const q=PIL[k];return '<section class="pil '+k+'" style="--c:'+q.c+(k==='muscu'?';--img:url('+PG().img+')':'')+'"><button class="voir" onclick="'+page+'">'+anneau(jauge,q.c,picto(q))+'<span><b>'+q.n+'</b><small>'+s+'</small></span></button><div class="fen"><div><span>'+l+'</span><b>'+v+'</b></div>'+bas+'</div>'+plus+'</section>'}
 return carte('muscu',"go('overview')",m>=n&&n?'Semaine complète':'+'+BAR.seance+' XP par séance','Séances de la semaine',m+' sur '+n,n?m/n:0,'<small class="bonus">'+(m>=n&&n?'Bonus de '+BAR.semaine+' XP gagné':'Toutes validées : +'+BAR.semaine+' XP')+'</small>','')+
 carte('cardio',"go('cardio')",'Cette semaine','Minutes de la semaine',c+' sur '+db.butCardio,c/db.butCardio,'',btn(icon('plus')+'Ajouter un cardio',"feuilleCardio(jIso())",'plusb'))+
 carte('prot',"voirProt()",'Aujourd’hui',o?'Protéines du jour':'Objectif à choisir',o?nf(g)+' g sur '+o:'',o?g/o:0,(o?'<small class="bonus">'+motProt()+'</small>':''),btn(icon('plus')+(o?'Ajouter des protéines':'Choisir mon objectif'),o?"feuilleProt()":"feuilleBut()",'plusb'))
}
function cardioJour(){return cardioDu(jIso()).filter(c=>!c.fait).map(c=>'<div class="prevu"><span class="ico">'+picto(PIL.cardio)+'</span><span><b>'+esc(c.type)+'</b><small>Prévu aujourd’hui, '+c.min+' min</small></span>'+btn('C’est fait',"feuilleCardio('"+c.j+"','"+c.id+"',1)",'faire')+'</div>').join('')}

const unite=n=>esc(n).replace(/(\d) (g|ml|%|kg)/g,'$1\u00a0$2')
/* profil */
const photoOK=u=>/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(u||'')
const tet=(u=db.moi.photo)=>'<span class="tet"'+(photoOK(u)?' style="background:url('+u+') center/cover"':'')+'></span>'
let photoN
function blocXP(){
 const B=calcul(db),P=B.P,l=(t,s,v)=>'<div class="lxp"><span>'+t+'<small>'+s+'</small></span><b class="'+(v>0?'hx':v<0?'bx':'')+'">'+signe(v)+' XP</b></div>'
 return '<section class="card"><h2>Ton XP : '+(B.total<0?'−':'')+nf(Math.abs(B.total),0)+'</h2>'+l('Performance',P.compare?'Charges et reps, depuis ta première séance':'Refais une séance pour avoir une comparaison',P.force)+l('Ressenti physique','Ta réponse de chaque semaine',P.ressenti)+l('Séances','Séances faites et semaines complètes',P.seances+P.semaines)+(P.manques?l('Séances sautées','Ou rattrapées en retard',P.manques):'')+l('Protéines','+'+BAR.prot+' XP par journée réussie',P.prot)+(P.attente?l('En attente','Bonus gardés jusqu’à ta prochaine hausse de performance de 1 %',-P.attente):'')+'</section>'}
function feuilleProfil(){photoN=db.moi.photo||null
 feuille('<h2>Mon profil</h2><div class="edp"><span id="ptet">'+tet()+'</span><div><label class="btnf">Choisir une photo<input type="file" accept="image/*" class="sr" onchange="lirePhoto(this.files[0])"></label><button class="ghost" id="poter" onclick="photoN=null;majTet()">Remettre la statue</button></div></div><label>Ton nom<input id="mnom" maxlength="20" autocomplete="given-name" value="'+esc(db.moi.nom||'')+'"></label><div class="deux"><label>Poids en kg<input id="mpoids" inputmode="decimal" maxlength="6" value="'+(db.prot.poids?nf(db.prot.poids):'')+'"></label><label>Taille en cm<input id="mtaille" inputmode="decimal" maxlength="6" value="'+(db.moi.taille?nf(db.moi.taille):'')+'"></label></div><p class="muted">Ton poids sert aussi pour ton objectif de protéines et pour calculer tes dips et tes tractions.</p>'+blocXP()+btn('Enregistrer','garderProfil()','cta')+btn(pauseEnCours()?'Arrêter la pause':'Mettre en pause',pauseEnCours()?'finPause();fermer()':'feuillePause()','full')+btn('Annuler','fermer()','full'));majTet()}
function majTet(){document.querySelector('#ptet').innerHTML=tet(photoN);document.querySelector('#poter').hidden=!photoN}
async function lirePhoto(f){if(!f)return
 try{const b=await createImageBitmap(f),c=Math.min(b.width,b.height),k=document.createElement('canvas');k.width=k.height=256
  k.getContext('2d').drawImage(b,(b.width-c)/2,(b.height-c)*.3,c,c,0,0,256,256);photoN=k.toDataURL('image/jpeg',.82);if(document.querySelector('#ptet'))majTet()}
 catch{avertir('Cette image ne s’ouvre pas. Essaie avec une photo JPEG ou PNG.')}}
function garderProfil(){
 const p=lireNb(val('mpoids'));let t=lireNb(val('mtaille'));if(t&&t<3)t*=100;t=Math.round(t)
 if(val('mpoids').trim()&&(p<30||p>300))return avertir('Indique un poids entre 30 et 300 kg.')
 if(val('mtaille').trim()&&(t<100||t>250))return avertir('Indique une taille entre 100 et 250 cm.')
 db.prot.poids=p||null;db.moi={nom:val('mnom').trim(),photo:photoN,...(t?{taille:t}:{})};save();fermer();draw()}

/* feuilles */
function feuille(h){fermer();const d=document.createElement('dialog');d.className='boite bas';d.id='feuille';d.innerHTML=h;d.tabIndex=-1;document.body.append(d);d.onclick=e=>{if(e.target===d)fermer()};d.onclose=()=>d.remove();d.showModal();d.focus()}
function fermer(){const d=document.querySelector('#feuille');if(d){d.close();d.remove()}}
const val=i=>document.querySelector('#'+i)?.value
const lireNb=v=>{const n=parseFloat(String(v??'').replace(',','.'));return Number.isFinite(n)&&n>0?n:0}
let typeC=0
function feuilleJour(j){
 let s='';if(inCycle())programInfo().weeks.flat().filter(x=>x.day&&jIso(x.day)===j).forEach(x=>{s+=btn('<span class="ico" style="--c:'+PIL.muscu.c+'">'+picto(PIL.muscu)+'</span><span class=body><b>'+esc(x.p.name)+'</b><small>S'+(x.i+1)+', '+esc(x.p.desc)+', '+x.p.ex.length+' exercices</small></span><span class="state">'+(x.done?'Terminée':x.busy?'En cours':'Ouvrir')+'</span>','fermer();dateOpen('+x.i+','+x.j+')','tile plan')})
 s+=cardioDu(j).map(ligneCardio).join('')
 feuille('<h2>'+jourTxt(j)+'</h2>'+(s||'<p class="muted">Jour de repos.</p>')+btn(icon('plus')+'Ajouter un cardio',"feuilleCardio('"+j+"')",'cta vert')+btn('Fermer','fermer()','full'))
}
const ligneCardio=c=>btn('<span class="ico">'+picto(PIL.cardio)+'</span><span class=body><b>'+esc(c.type)+'</b><small>'+jourTxt(c.j)+', '+c.min+' min'+(c.km?', '+nf(c.km)+' km':'')+'</small></span><span class="state '+(c.fait?'vert':'')+'">'+(c.fait?'Fait':c.j<jIso()?'À valider':'Prévu')+'</span>',"feuilleCardio('"+c.j+"','"+c.id+"')",'tile plan')
function feuilleCardio(j,id,fait){
 const c=db.cardio.find(x=>x.id===id),n=TYPES.findIndex(t=>t[0]===c?.type);typeC=c?(n<0?7:n):0
 const f=fait||c?.fait||!c&&j<=jIso()
 feuille('<h2>'+(c?'Modifier ce cardio':'Ajouter un cardio')+'</h2><div class="puces" id="ctypes">'+TYPES.map((t,i)=>btn(t[0],'choisirType('+i+')',i===typeC?'on':'')).join('')+'</div><label id="cautre" '+(typeC===7?'':'hidden')+'>Nom de l’activité<input id="cnom" maxlength="30" value="'+esc(n<0&&c?c.type:'')+'"></label><div class="deux"><label>Durée en minutes<input id="cmin" inputmode="numeric" value="'+(c?.min||TYPES[typeC][2])+'"></label><label id="ckmz" '+(TYPES[typeC][3]?'':'hidden')+'>Distance en km<input id="ckm" inputmode="decimal" placeholder="Facultatif" value="'+(c?.km?nf(c.km,2):'')+'"></label></div><label>Date<input id="cj" type="date" value="'+j+'"></label><label class="case"><input type="checkbox" id="cfait" '+(f?'checked':'')+'>C’est fait</label>'+(c?'':'<label class="case"><input type="checkbox" id="crep">Répéter chaque semaine jusqu’à la fin du programme</label>')+btn('Enregistrer',"garderCardio('"+(id||'')+"')",'cta vert')+(c?btn('Supprimer ce cardio',"oterCardio('"+id+"')",'full danger'):'')+btn('Annuler','fermer()','full'))
}
function choisirType(i){const avant=TYPES[typeC][2],m=document.querySelector('#cmin');if(+m.value===avant)m.value=TYPES[i][2];typeC=i
 document.querySelectorAll('#ctypes button').forEach((b,k)=>b.classList.toggle('on',k===i));document.querySelector('#cautre').hidden=i!==7;document.querySelector('#ckmz').hidden=!TYPES[i][3]}
function garderCardio(id){
 const min=Math.round(lireNb(val('cmin'))),j=val('cj'),type=typeC===7?(val('cnom').trim()||'Autre'):TYPES[typeC][0]
 if(!min||min>600)return avertir('Indique une durée entre 1 et 600 minutes.')
 if(!j)return avertir('Choisis une date.')
 const fait=document.querySelector('#cfait').checked
 if(fait&&j>jIso())return avertir('Cette date est à venir. Décoche « C’est fait » pour la planifier.')
 const c={type,min,j,km:TYPES[typeC][3]?lireNb(val('ckm'))||null:null,fait},av=db.cardio.find(x=>x.id===id),gagne=fait&&!av?.fait
 if(av)Object.assign(av,c)
 else{const neuf=x=>db.cardio.push({...c,...x,id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,6)});neuf({})
  if(document.querySelector('#crep')?.checked){const fin=inCycle()?jIso(dayAt(4,6)):plusJ(j,28);for(let k=plusJ(j,7);k<=fin;k=plusJ(k,7))neuf({j:k,fait:false})}}
 save();fermer();draw();if(gagne)plusXP('Cardio enregistré')
}
async function oterCardio(id){if(await demander('Supprimer ce cardio ?')){db.cardio=db.cardio.filter(c=>c.id!==id);save();fermer();draw()}}
function pageCardio(){
 const B=calcul(db),s=minSem(),a=jIso(),av=db.cardio.filter(c=>!c.fait).sort((x,y)=>x.j<y.j?-1:1),f=db.cardio.filter(c=>c.fait).sort((x,y)=>x.j>y.j?-1:1),km=f.reduce((n,c)=>n+(c.km||0),0)
 return entete('cardio',B)+'<section class="gros" style="--c:'+PIL.cardio.c+'">'+anneau(s/db.butCardio,PIL.cardio.c,'<span class="dd"><b>'+s+'</b><small>min sur '+db.butCardio+'</small></span>','geant')+'<p class="muted">Cette semaine</p></section>'+btn(icon('plus')+'Ajouter un cardio','feuilleCardio(jIso())','cta vert')+
 '<label>Objectif par semaine<select onchange="db.butCardio=+this.value;save();draw()">'+[30,45,60,90,120,150,180,240].map(v=>'<option value="'+v+'" '+(v===db.butCardio?'selected':'')+'>'+v+' minutes</option>').join('')+'</select></label>'+
 (av.length?'<div class="heading"><h2>Prévu</h2></div>'+av.slice(0,8).map(ligneCardio).join(''):'')+
 '<div class="heading"><h2>Fait</h2>'+(f.length?'<small>'+f.reduce((n,c)=>n+c.min,0)+' min au total'+(km?', '+nf(km)+' km':'')+'</small>':'')+'</div>'+(f.length?f.slice(0,30).map(ligneCardio).join(''):'<p class="muted">Ta première course ou ton prochain foot apparaîtra ici.</p>')
}
const entete=(k,B)=>'<div class="fondp '+k+'"></div>'+btn(icon('ret')+'Accueil',"go('home')",'ghost')+'<h1>'+PIL[k].n+'</h1>'

/* protéines */
function voirProt(j){jp=j&&j!==jIso()?j:null;page='prot';scrollTo(0,0);draw()}
function pageProt(){
 const B=calcul(db),j=jourP(),l=db.prot.j[j]?.l||[],g=somme(db,j),o=db.prot.j[j]?.o||but(),r=o-g
 if(!but())return entete('prot',B)+'<section class="card"><h2>Fixe ton objectif</h2><p>Une cible par jour, calculée d’après ton poids ou choisie par toi. Tu pourras la changer quand tu veux.</p>'+btn('Choisir mon objectif','feuilleBut()','cta violet')+'</section>'
 const s=semaine(jDate(j)),mx=Math.max(o*1.15,...s.map(x=>somme(db,x)))
 return entete('prot',B)+'<div class="row jours">'+btn('‹',"voirProt('"+plusJ(j,-1)+"')",'fl')+'<b>'+jourTxt(j)+'</b>'+btn('›',"voirProt('"+plusJ(j,1)+"')",'fl'+(j>=jIso()?' inv':''))+'</div><section class="gros" style="--c:'+PIL.prot.c+'">'+anneau(g/o,PIL.prot.c,'<span class="dd"><b>'+nf(g)+' g</b><small>sur '+o+' g</small></span>','geant')+'<p class="muted">'+(r>0?'Encore '+nf(r)+' g':'Objectif atteint, +'+BAR.prot+' XP')+'</p></section>'+
 '<div class="heading"><h2>Ajouter vite</h2></div>'+(suggere(),habitudes()?'<p class="muted sugp">D’après ce que tu manges d’habitude à cette heure</p>':'')+'<div class="alim">'+SUG.map((a,i)=>btn('<span>'+unite(a.n)+'</span><b>+'+nf(a.g)+' g</b>','mange('+i+')')).join('')+'</div>'+btn(icon('plus')+'Autre quantité','feuilleProt()','cta violet')+
 (l.length?'<div class="heading"><h2>'+(jp?'Ce jour-là':'Aujourd’hui')+'</h2></div>'+l.map((x,i)=>'<div class="mangé"><span>'+unite(x.n||'Protéines')+'</span><b>'+nf(x.g)+' g</b>'+btn('×<span class=sr>Retirer '+esc(x.n)+'</span>','oterProt('+i+')','x')+'</div>').join(''):'')+
 '<div class="heading"><h2>Semaine</h2></div><div class="sem7" style="--o:'+o/mx*100+'%">'+s.map(x=>{const v=somme(db,x);return '<button onclick="voirProt(\''+x+'\')" '+(x>jIso()?'disabled':'')+' aria-label="'+jourTxt(x)+', '+nf(v)+' grammes" class="'+(x===j?'la ':'')+(protOK(db,x)?'ok':'')+'"><span><i style="height:'+v/mx*100+'%"></i></span><small>'+jDate(x).toLocaleDateString('fr-FR',{weekday:'narrow'})+'</small></button>'}).join('')+'</div>'+
 '<div class="row" style="margin-top:14px">'+btn('Changer mon objectif','feuilleBut()','ghost')+btn('Gérer mes raccourcis','feuilleRac()','ghost')+'</div><p class="muted">Grammages moyens. Pour un produit emballé, fie-toi à l’étiquette.</p>'
}
function note(n,g){const j=jourP(),av=protOK2(j);const d=db.prot.j[j]??={l:[]};d.o??=but();d.l.push({n,g,t:Date.now()});save();draw();plusXP(!av&&protOK2(j)?'Objectif atteint':'+'+nf(g)+' g')}
const protOK2=j=>!!db.prot.j[j]&&protOK(db,j)
/* suggestions : ce que tu ajoutes le plus, avec plus de poids aux jours récents et à la même heure.
   Le jour même ne compte pas, pour que les boutons ne bougent pas sous le doigt. */
let SUG=[]
const cleA=n=>String(n||'').trim().toLowerCase()
function suggere(max=6){
 const auj=jIso(),H=new Date().getHours(),M=new Map(),non=new Set((db.prot.non||[]).map(cleA))
 for(const j in db.prot.j){const age=Math.round((jDate(auj)-jDate(j))/864e5);if(age<1||age>90)continue
  for(const x of db.prot.j[j].l){const k=cleA(x.n);if(!k)continue
   const h=x.t?Math.abs(new Date(x.t).getHours()-H):12,p=.5**(age/14)*(Math.min(h,24-h)<=2?1.7:1),m=M.get(k)
   if(!m)M.set(k,{n:x.n,g:x.g,age,p});else{m.p+=p;if(age<m.age)Object.assign(m,{n:x.n,g:x.g,age})}}}
 db.prot.f.forEach((a,i)=>{const k=cleA(a.n),m=M.get(k);if(m){if(a.fixe)m.p+=100}else M.set(k,{n:a.n,g:a.g,p:a.fixe?100-i*.01:-i-1})})
 return SUG=[...M].filter(([k])=>!non.has(k)).map(([,m])=>m).sort((a,b)=>b.p-a.p).slice(0,max)}
const habitudes=()=>SUG.some(a=>a.age)
function mange(i){const a=SUG[i];if(a)note(a.n,a.g)}
function oterSug(i){const a=SUG[i],k=cleA(a.n);db.prot.f=db.prot.f.filter(x=>cleA(x.n)!==k);db.prot.non=[...(db.prot.non||[]).filter(n=>cleA(n)!==k),a.n].slice(-200);save();draw();feuilleRac()}
function oterProt(i){db.prot.j[jourP()].l.splice(i,1);save();draw()}
function feuilleProt(){if(page!=='prot')jp=null
 feuille('<h2>Ajouter des protéines</h2>'+(page!=='prot'?'<div class="alim">'+suggere().map((a,i)=>btn('<span>'+unite(a.n)+'</span><b>+'+nf(a.g)+' g</b>','fermer();mange('+i+')')).join('')+'</div>':'')+'<label>Protéines en grammes<input id="pg" inputmode="decimal" placeholder="Par exemple 25"></label><label>Aliment<input id="pn" maxlength="40" placeholder="Facultatif"></label><label class="case"><input type="checkbox" id="pf">Garder dans mes raccourcis</label>'+btn('Ajouter','ajoutProt()','cta violet')+btn('Annuler','fermer()','full'))}
function ajoutProt(){const g=Math.round(lireNb(val('pg'))*10)/10,n=val('pn').trim();if(!g||g>300)return avertir('Indique une quantité entre 1 et 300 g.')
 if(document.querySelector('#pf').checked){if(!n)return avertir('Donne un nom à l’aliment pour le garder.');db.prot.f=[{n,g,fixe:true},...db.prot.f.filter(x=>cleA(x.n)!==cleA(n))];db.prot.non=(db.prot.non||[]).filter(x=>cleA(x)!==cleA(n))}fermer();note(n,g)}
function feuilleRac(){feuille('<h2>Mes raccourcis</h2><p class="muted">Ils s’adaptent à ce que tu ajoutes jour après jour. Retire ceux que tu ne veux plus voir.</p>'+suggere(30).map((a,i)=>'<div class="mangé"><span>'+unite(a.n)+'</span><b>'+nf(a.g)+' g</b>'+btn('×<span class=sr>Retirer '+esc(a.n)+'</span>','oterSug('+i+')','x')+'</div>').join('')+btn('Fermer','fermer()','cta violet'))}
function feuilleBut(){feuille('<h2>Mon objectif de protéines</h2><label>Ton poids en kg<input id="bp" inputmode="decimal" value="'+(db.prot.poids?nf(db.prot.poids):'')+'" oninput="proposeBut()"></label><div class="puces" id="bprop"></div><label>Objectif par jour en grammes<input id="bo" inputmode="numeric" value="'+(but()||'')+'"></label><p class="muted">Repère : 1,4 à 2 g par kilo et par jour suffisent à la plupart des sportifs (International Society of Sports Nutrition, 2017). En cas de maladie des reins ou de traitement, demande d’abord à ton médecin.</p>'+btn('Enregistrer','garderBut()','cta violet')+btn('Annuler','fermer()','full'));proposeBut()}
function proposeBut(){const p=lireNb(val('bp'));document.querySelector('#bprop').innerHTML=p>=30&&p<=250?[1.4,1.6,1.8,2].map(k=>btn(Math.round(p*k)+' g<small>'+nf(k)+' g/kg</small>',"document.querySelector('#bo').value="+Math.round(p*k))).join(''):''}
function garderBut(){const o=Math.round(lireNb(val('bo')));if(o<30||o>350)return avertir('Choisis un objectif entre 30 et 350 g.');db.prot.o=o;db.prot.poids=lireNb(val('bp'))||null;const d=db.prot.j[jIso()];if(d)d.o=o;save();fermer();draw()}

