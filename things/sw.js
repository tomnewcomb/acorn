const cacheName='acorn-things-v1';
const base='../programs/things/';
const sprites=['title',8,50,64,65,66,67,96,97,98,128,129,130,131,132,136,140,141,142,143];
for(let i=16;i<=45;i++)if(i!==31)sprites.push(i);
const effects=['Arrow','Sword','Lightnin','FireBall','Hit','Door','Heal','PickUp','NastyDea','Cheer','MyDeath'];
const files=[
  './','game.css','launch.js','manifest.webmanifest','icon-192.png','icon-512.png',
  '../programs/things/play.css',base+'play.js',base+'ai.js',base+'audio/amber.mp3',
  ...sprites.map(id=>base+'sprites/'+id+'.png'),
  ...effects.map(id=>base+'audio/HT'+id+'.wav')
].map(path=>new URL(path,self.location).href);

self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)));
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const name of await caches.keys()){
      if(name.startsWith('acorn-things-')&&name!==cacheName)await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

// Browsers can request just part of the soundtrack, even on first play.
async function audioRange(response,header){
  const match=/^bytes=(\d+)-(\d*)$/.exec(header);
  if(!match)return response;
  const blob=await response.blob();
  const start=Number(match[1]),end=Math.min(blob.size-1,match[2]?Number(match[2]):blob.size-1);
  if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}});
  return new Response(blob.slice(start,end+1),{status:206,headers:{
    'Content-Type':blob.type,'Accept-Ranges':'bytes','Content-Length':end-start+1,
    'Content-Range':`bytes ${start}-${end}/${blob.size}`
  }});
}

self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  url.search='';
  if(url.href===self.registration.scope+'index.html')url.href=self.registration.scope;
  if(!files.includes(url.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(url.href);
    if(saved&&request.headers.has('Range'))return audioRange(saved,request.headers.get('Range'));
    if(saved&&/\.(png|wav|mp3)$/.test(url.pathname))return saved;
    try{
      const response=await fetch(request);
      if(response.status===200)await cache.put(url.href,response.clone());
      return response.ok?response:saved||response;
    }catch(error){
      if(saved)return saved;
      throw error;
    }
  })());
});
