// tout reste enfermé ici : aucun nom ne peut remplacer une fonction du reste de l'app
;(()=>{
/* glisser vers la droite : page précédente ; vers la gauche : page suivante */
const PAGES=[];let ici=-1
const cleP=s=>['home','cardio','prot','settings'].includes(s.page)?s.page:['stats','history'].includes(s.page)?'progres':['overview','preview','demo'].includes(s.page)?s.page+'|'+s.prog:s.page
const etatPage=()=>({page:page==='lift'&&!db.a?'overview':page,prog:charge(),sem:inspectWeek,sel:selected,ex:focusEx,vue:vueP,jour:jp,y:0})
// une page qui n'a plus de sens est sautée : la séance une fois finie, ou son aperçu une fois lancée
const enCoursDe=id=>id===charge()?db.a:id==='perso'?null:db.progs?.[id]?.a
const possible=s=>s&&(s.page==='home'||!['overview','lift','exercise','preview','demo'].includes(s.page)||visibles().includes(s.prog))&&(['lift','exercise'].includes(s.page)?!!enCoursDe(s.prog):!(['preview','demo'].includes(s.page)&&enCoursDe(s.prog)))
function noterPage(){
 if(['edit','forme','gain'].includes(page))return
 const s=etatPage(),h=PAGES[ici]
 if(h&&cleP(h)===cleP(s)){s.y=h.y;PAGES[ici]=s;return}
 PAGES.splice(ici+1);PAGES.push(s);if(PAGES.length>40)PAGES.shift();ici=PAGES.length-1}
const dessiner=draw
draw=function(){dessiner();noterPage()}
addEventListener('scroll',()=>{if(PAGES[ici]&&!['edit','forme','gain'].includes(page)&&!document.querySelector('dialog'))PAGES[ici].y=scrollY},{passive:true})
function cible(sens){
 if(['edit','forme'].includes(page))return null // rien ne doit se perdre pendant une saisie
 if(page==='gain')return sens<0?'accueil':null
 for(let i=ici+sens;i>=0&&i<PAGES.length;i+=sens)if(possible(PAGES[i])&&cleP(PAGES[i])!==cleP(etatPage()))return i
 return sens<0&&page!=='home'?'accueil':null}
function naviguer(sens){
 const i=cible(sens);if(i==null)return false
 if(i==='accueil'){if(page==='gain')go('home');else{const s=PAGES[ici];PAGES.length=0;PAGES.push({...s,page:'home',y:0},s);ici=0;go('home')}return true}
 const s=PAGES[i],y=s.y;ici=i
 if(s.page!=='home'&&charge()!==s.prog&&visibles().includes(s.prog))mettre(s.prog)
 page=s.page;inspectWeek=s.sem;selected=s.sel;focusEx=s.ex;vueP=s.vue;jp=s.jour;draw();scrollTo(0,y);return true}
noterPage()

/* la page suit le doigt : une copie de la page quittée glisse par-dessus la page d'arrivée, déjà dessinée dessous */
let geste=null,calque=null,voile=null,fini=null
const bord=document.createElement('div');bord.id='bord';document.body.append(bord)
function libre(e){
 if(document.querySelector('dialog[open],#chrono'))return false
 // graphiques, curseurs, champs et bandes qui défilent gardent leur propre geste
 if(e.closest('input,textarea,select,svg#fg,svg#cg,svg#duo,svg#courbe,svg#gvol'))return false
 for(let x=e;x&&x!==document.body;x=x.parentElement)if(x.scrollWidth>x.clientWidth+4&&/auto|scroll/.test(getComputedStyle(x).overflowX))return false
 return true}
function photographier(){
 const c=document.createElement('div'),f=document.createElement('div'),b=document.body,r=b.getBoundingClientRect(),s=getComputedStyle(b)
 c.className='calque';c.setAttribute('aria-hidden','true')
 f.style.cssText='position:absolute;box-sizing:border-box;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;padding:'+s.padding
 for(const q of ['header','main'])f.append(document.querySelector('body>'+q).cloneNode(true))
 c.append(f);const n=document.querySelector('body>nav');if(getComputedStyle(n).display!=='none')c.append(n.cloneNode(true))
 return c}
function commencer(g){
 const av={...etatPage(),page,y:scrollY},ou=ici,pile=[...PAGES],c=photographier()
 window.forgeGlisse=true;const parti=naviguer(g.sens);window.forgeGlisse=false;if(!parti)return false
 g.annuler=()=>{PAGES.splice(0,PAGES.length,...pile);ici=ou
  if(charge()!==av.prog&&visibles().includes(av.prog))mettre(av.prog)
  page=av.page;inspectWeek=av.sem;selected=av.sel;focusEx=av.ex;vueP=av.vue;jp=av.jour;window.forgeGlisse=true;draw();window.forgeGlisse=false;scrollTo(0,av.y)}
 calque=c;voile=document.createElement('div');voile.className='voile';document.body.append(voile,calque);g.l=innerWidth;g.pris=true;return true}
function poser(g){g.im=0;if(!calque)return;const p=g.d/g.l;calque.style.transform='translate3d('+(-g.sens*g.d)+'px,0,0)';voile.style.opacity=.45*(1-p)}
function ranger(){calque?.remove();voile?.remove();calque=voile=null;clearTimeout(fini);fini=null}
function lacher(g,annule){
 geste=null;if(!g.pris)return
 cancelAnimationFrame(g.im);poser(g)
 const v=g.v||0,ok=!annule&&(g.d>g.l*.35&&v>-.2||v>.35&&g.d>24),reste=ok?g.l-g.d:g.d,ms=Math.round(Math.max(110,Math.min(260,reste/Math.max(Math.abs(v),1.3))))
 const c=calque,o=voile;if(!c){if(!ok)g.annuler();return}
 c.getBoundingClientRect();c.style.transition='transform '+ms+'ms cubic-bezier(.2,.75,.3,1)';o.style.transition='opacity '+ms+'ms linear'
 c.style.transform='translate3d('+(ok?-g.sens*g.l:0)+'px,0,0)';o.style.opacity=ok?0:.45
 g.fin=()=>{if(!ok)g.annuler();else if(charge()!==g.prog)save();ranger();terminer=null}
 terminer=g.fin;fini=setTimeout(g.fin,ms+20)}
let terminer=null
function bouger(e){const g=geste;if(!g)return
 if(e.touches.length>1||lev||vue)return lacher(g,true)
 const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y
 if(!g.pris){
  if(g.haut){scrollBy(0,g.py-t.clientY);g.py=t.clientY;return}
  if(Math.hypot(dx,dy)<9)return
  if(Math.abs(dx)<1.3*Math.abs(dy)){if(g.bord){g.haut=true;g.py=t.clientY}else geste=null;return}
  g.sens=dx>0?-1:1;if(!e.cancelable||cible(g.sens)==null){geste=null;return}
  g.x0=t.clientX;g.prog=charge();if(!commencer(g)){geste=null;return}}
 if(e.cancelable)e.preventDefault()
 const d=Math.max(0,Math.min(g.l,-(t.clientX-g.x0)*g.sens)),m=e.timeStamp
 if(g.m&&m>g.m)g.v=.6*(d-g.d)/(m-g.m)+.4*(g.v||0)
 g.d=d;g.m=m;if(!g.im)g.im=requestAnimationFrame(()=>poser(g))}
addEventListener('touchstart',e=>{
 terminer?.();if(geste)return lacher(geste,true)
 const c=e.target;if(e.touches.length>1||!(c instanceof Element)||!libre(c))return
 const t=e.touches[0],g=geste={x:t.clientX,y:t.clientY,d:0,bord:c===bord}
 // la page change pendant le geste : on écoute l'élément touché lui-même, sinon la suite du geste se perd
 const o={passive:false},fin=x=>{c.removeEventListener('touchmove',bouger,o);c.removeEventListener('touchend',fin,o);c.removeEventListener('touchcancel',fin,o)
  if(geste!==g)return;if(g.pris&&x.cancelable)x.preventDefault();if(x.timeStamp-g.m>90)g.v=0;lacher(g,x.type==='touchcancel')}
 c.addEventListener('touchmove',bouger,o);c.addEventListener('touchend',fin,o);c.addEventListener('touchcancel',fin,o)},{passive:true})
// au ras du bord gauche, on évite que Safari prenne le geste pour lui
bord.addEventListener('touchstart',e=>{if(e.cancelable&&!document.querySelector('dialog[open],#chrono')&&cible(-1)!=null)e.preventDefault()},{passive:false})
})()
