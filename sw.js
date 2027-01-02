const CACHE='speak-v4-4962db84e598'
const root=new URL('./',self.location.href)
const url=file=>new URL(file,root).href
const assets=['manifest.json','icon-180.png','icon-512.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 const page=await fetch(url('./?rev='+CACHE),{cache:'no-store'})
 if(!page.ok||!(await page.clone().text()).includes(CACHE))throw Error('Release mismatch')
 await Promise.all(assets.map(f=>cache.add(new Request(url(f),{cache:'reload'}))))
 await cache.put(root.href,page)
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k!==CACHE&&/^(vp-cloud-pwa-v|video-trainer-offline-v|speak-v4-)/.test(k))await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||!r.url.startsWith(root.href))return
 const path=new URL(r.url).pathname.slice(root.pathname.length)
 const nav=['','index.html','v4.html','video_trainer_app.html'].includes(path)
 if(!nav&&!assets.includes(path))return
 e.respondWith((async()=>{
  const c=await caches.open(CACHE)
  const hit=await c.match(nav?root.href:url(path))
  if(nav&&new URL(r.url).searchParams.has('update')){
   try{const fresh=await fetch(r,{cache:'no-store'});if(fresh.ok)return fresh}catch{}
  }
  return hit||fetch(r)
 })())
})
