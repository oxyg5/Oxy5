/* shared by the page and the service worker */
const DBX=()=>new Promise((ok,no)=>{const r=indexedDB.open('x',1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const xget=async k=>{const d=await DBX();return new Promise((ok,no)=>{const r=d.transaction('s').objectStore('s').get(k);r.onsuccess=()=>{ok(r.result);d.close()};r.onerror=()=>no(r.error)})};
const xset=async(k,v)=>{const d=await DBX();return new Promise((ok,no)=>{const t=d.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=()=>{ok();d.close()};t.onerror=()=>no(t.error)})};
const key=s=>{const b=Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return crypto.subtle.importKey('raw',b,'AES-GCM',false,['decrypt'])};
const dec=async(k,buf)=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(buf,0,12)},k,new Uint8Array(buf,12)));
const get=async(u,o)=>{const r=await fetch(u,o);if(!r.ok)throw Error(u);return r.arrayBuffer()};
const head=async(k,base)=>JSON.parse(new TextDecoder().decode(await dec(k,await get(base+'h.bin',{cache:'no-store'}))));
async function install(k,base,tick){const h=await head(k,base),old=await xget('ver');if(old===h.ver&&(await caches.has('a-'+h.ver)))return h;const c=await caches.open('a-'+h.ver);for(let i=0;i<h.packs.length;i++){const d=await dec(k,await get(base+h.packs[i],{cache:'no-store'}));for(const[p,m,n,o,l]of h.files)if(n===i)await c.put(base+'a/'+p,new Response(d.slice(o,o+l),{headers:{'Content-Type':m,'Content-Length':String(l)}}));tick&&tick((i+1)/h.packs.length)}
 await xset('ver',h.ver);for(const n of await caches.keys())if(n.startsWith('a-')&&n!=='a-'+h.ver)await caches.delete(n);return h}
