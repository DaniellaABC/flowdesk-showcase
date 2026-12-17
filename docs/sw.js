// Cache only the published app shell. Never intercept files, exports or requests to other hosts.
const prefix='flowdesk-lite-office-',version=prefix+'2.2.2';
const shell=['index.html','manifest.json','icon192.png','icon512.png',
 ...['base.css','layout.css','examples.js','fixtures.js','excelio.js','labels.js','links.js','lite.js','story.js','memory.js','start.js','email.js'].map(n=>'assets/'+n)];
const base=self.registration.scope;
const allowed=new Set(shell.map(p=>new URL(p,base).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll([...allowed].map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);url.search='';url.hash='';
 const key=url.href===base?base+'index.html':url.href;
 if(!allowed.has(key))return;
 e.respondWith((async()=>await (await caches.open(version)).match(key)||fetch(e.request))())
});
