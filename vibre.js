/* vibration à la validation d'une série.
   L'iPhone ignore navigator.vibrate, mais un interrupteur natif vibre quand on le touche vraiment : on en pose un, invisible, sur le bouton.
   L'action part juste après, car redessiner la page retirerait l'interrupteur avant qu'il ait vibré. */
;(()=>{
if(!('switch'in HTMLInputElement.prototype))return
const poser=()=>{for(const b of document.querySelectorAll('main .grid:not(.muted) button:not(.on),main .dock button')){
 if(b.parentNode.classList.contains('vib')||!/^toggle\(/.test(b.getAttribute('onclick')||''))continue
 const s=document.createElement('span'),l=document.createElement('label'),i=document.createElement('input');s.className='vib';i.type='checkbox';i.setAttribute('switch','');i.tabIndex=-1;l.setAttribute('aria-hidden','true')
 i.addEventListener('change',()=>setTimeout(()=>{if(b.isConnected)b.click()},0));l.append(i);b.replaceWith(s);s.append(b,l)}}
const trace=draw;draw=function(){trace();poser()};poser()
})()
