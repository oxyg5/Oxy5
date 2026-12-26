importScripts('c.js');
const B=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(caches.open('s').then(c=>c.addAll([B,B+'l.js',B+'c.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let busy=false;
async function update(){if(busy)return;busy=true;try{const v=new TextDecoder().decode(await get(B+'v.txt',{cache:'no-store'})).trim(),o=await xget('ver');if(o&&v&&v!==o){const s=await xget('key');if(s)await install(await key(s),B)}}catch(e){}busy=false}
async function cached(u){const v=await xget('ver');if(!v)return null;const c=await caches.open('a-'+v);return c.match(u,{ignoreSearch:true})}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(B))return;const p=u.href.slice(B.length).split(/[?#]/)[0];
 if(e.request.mode==='navigate'&&(p===''||p==='index.html')){e.respondWith(cached(B+'a/index.html').then(async r=>r||(await fetch(e.request).catch(()=>null))||(await caches.open('s')).match(B)));e.waitUntil(update());return}
 if(p.startsWith('a/')){e.respondWith(cached(B+p).then(r=>r||new Response('',{status:404})));return}
 if(p==='l.js'||p==='c.js')e.respondWith(fetch(e.request).catch(async()=>(await caches.open('s')).match(B+p)))});
