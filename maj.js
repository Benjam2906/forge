/* hors connexion : une nouvelle version s'installe en silence et sert au prochain lancement, jamais en pleine séance */
if('serviceWorker'in navigator)addEventListener('load',async()=>{try{
 const r=await navigator.serviceWorker.register('sw.js')
 if(r.waiting&&navigator.serviceWorker.controller&&!db.a){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});r.waiting.postMessage('maj')}
}catch{}})
