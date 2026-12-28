const C='niguarda-v2';
const BASE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
const THREE_URL='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(C).then(async c=>{
      await c.addAll(BASE);
      await c.add(THREE_URL);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(k=>Promise.all(k.filter(n=>n.startsWith('niguarda-')&&n!==C).map(n=>caches.delete(n))))
      .then(()=>clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;

  let u;
  try{u=new URL(r.url);}catch(err){return;}
  if(u.protocol!=='http:'&&u.protocol!=='https:')return;

  const keep=res=>{
    if((res.ok&&res.status!==206)||res.type==='opaque'){
      const x=res.clone();
      caches.open(C).then(c=>c.put(r,x)).catch(()=>{});
    }
    return res;
  };

  /* il gioco: prima la rete, così gli aggiornamenti arrivano; il resto: prima la copia salvata */
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(keep).catch(()=>caches.match(r,{ignoreSearch:true})));
  }else{
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(keep)));
  }
});
