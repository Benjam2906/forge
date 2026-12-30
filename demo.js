/* Exemple fictif : jamais enregistré dans les données de la personne. Pour l'enlever : retirer ce fichier et sa ligne dans index.html. */
const DEMO=(()=>{
 const S=[['Push','pecs, épaules, triceps',0,[['Développé couché barre','Pecs',92],['Développé incliné haltères','Pecs',38],['Élévations latérales haltères','Épaules',15],['Extension triceps corde','Triceps',36]]],
  ['Pull','dos, biceps',1,[['Tirage vertical','Dos',84],['Rowing barre','Dos',88],['Tirage visage','Épaules',34],['Curl barre EZ','Biceps',44]]],
  ['Jambes','quadriceps, ischios',3,[['Squat','Quadriceps',122],['Soulevé de terre roumain','Ischios',112],['Presse à cuisses','Quadriceps',230],['Mollets debout','Mollets',105]]],
  ['Haut','rappel haut du corps',4,[['Développé militaire','Épaules',60],['Rowing haltère','Dos',45],['Dips','Pecs',98],['Curl marteau','Biceps',21]]]]
 const F=[1,1.012,1.026,1.04,1.04,1.05,1.046,1.04,1.046,1.066,1.09,1.112],M=[4,4,4,4,4,3,2,2,3,4,4,5],PH=[3,3,4,4,4,3,2,3,3,4,4,5],bruit=(a,b)=>((a*37+b*61)%7-3)/3
 const log=[],phys={},cardio=[],prot={}
 const P=[128,140,148,152,150,132,112,108,126,146,154,158]
 P.forEach((g,w)=>{for(let d=0;d<7;d++){if((w*5+d*3)%11===0)continue;const x=new Date(2026,9,5+w*7+d,12);prot[[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-')]=Math.round(g+bruit(w+1,d)*16-(d>4?9:0))}})
 F.forEach((f,w)=>{const lundi=new Date(2026,9,5+w*7,12),ph=w%5;phys[[lundi.getFullYear(),String(lundi.getMonth()+1).padStart(2,'0'),String(lundi.getDate()).padStart(2,'0')].join('-')]=PH[w]
  S.forEach(([n,d,j,ex],i)=>{if(w===6&&i===2)return
   const t=+new Date(2026,9,5+w*7+j,18,30),b=M[w]
   log.unshift({demo:true,prog:'titan',progNom:'Titan',progC:'#a48bff',planId:'titan-'+i,name:n,desc:d,phase:ph,start:t,end:t+62*6e4,dur:62*6e4,notes:'',forme:[b+bruit(w,i),b-(w>4&&w<9?1:0)+bruit(i,w+2),b+bruit(w+3,i+1)].map(v=>Math.max(1,Math.min(5,Math.round(v)))),
    ex:ex.map(([n,m,e],q)=>{const g=e*(f+bruit(w+q,i)*.006)*(ph===4?.8:1),pas=e<50?1:2.5,k=Math.round(g/(1+9/30)/pas)*pas,r=Math.max(5,Math.round(30*(g/k-1)));return{n,muscle:m,count:3,target:8,sets:[r,r,Math.max(5,r-1)].map(r=>({k,r,ok:true,t}))}})})})
  if(w%4!==2){const x=new Date(2026,9,10+w*7,12);cardio.push({demo:true,j:[x.getFullYear(),String(x.getMonth()+1).padStart(2,'0'),String(x.getDate()).padStart(2,'0')].join('-'),type:w%2?'Course à pied':'Foot',min:w%2?35:90,km:null,fait:true})}})
 const corps=(v,h)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><rect width="300" height="400" fill="'+h+'"/><g fill="#d8d5cf"><ellipse cx="150" cy="82" rx="25" ry="32"/><path d="M136 108h28v18l'+(44+v)+' 16q16 8 18 34l8 88-20 4-14-76-10-22q4 46-10 78l-4 20q10 40 8 120H156l-6-96-6 96h-28q-2-80 8-120l-4-20q-14-32-10-78l-10 22-14 76-20-4 8-88q2-26 18-34l'+(44+v)+'-16z" transform="translate('+(-v)+' 0)"/></g><text x="150" y="30" text-anchor="middle" fill="#ffffffb0" font-family="sans-serif" font-size="17">Exemple</text></svg>')
 const photos=[['2026-10-05',-10,78.4,'#39332f'],['2026-11-16',-4,79.1,'#33363a'],['2026-12-26',4,80.2,'#2f3a38']].map(([j,v,kg,h],i)=>({demo:true,id:'demo'+i,j,kg,pose:'Face',img:corps(v,h)}))
 return{nom:'Titan',log,phys,cardio,photos,prot,but:150}})()
