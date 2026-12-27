import asyncio
from playwright.async_api import async_playwright
three=open('node_modules/three/build/three.min.js').read()
MOCK='''window.__notitle=!window.__title;(()=>{const id='p'+Math.random().toString(36).slice(2),bc=new BroadcastChannel('r'),P=new Map();let mine={},hs=[],q=0;const kick=()=>{if(q)return;q=1;requestAnimationFrame(()=>{q=0;hs.forEach(h=>h({peers:peers()}))})};
const peers=()=>[{peer:id,sameTab:true,isMe:true,kind:'viewer',presence:mine,updatedAt:Date.now()},...P.values()];
bc.onmessage=e=>{const m=e.data;if(m.bye){P.delete(m.id);return kick()}if(m.ask)bc.postMessage({id,p:mine});if(m.p){P.set(m.id,{peer:m.id,sameTab:false,isMe:false,kind:'viewer',presence:m.p,updatedAt:Date.now()});kick()}};
window.__sent=0;window.claude={use:async n=>n!=='room'?null:{presence:async p=>{mine={...mine,...p};__sent++;bc.postMessage({id,p:mine})},onPeers:h=>{hs.push(h);bc.postMessage({id,ask:1,p:mine});kick()},onConnection:h=>setTimeout(()=>h(true),50),peers}};
window.__fake=(k,p)=>bc.postMessage({id:k,p});window.__bye=k=>bc.postMessage({id:k,bye:1})})()'''
DB='''(()=>{const bc=new BroadcastChannel('db'),KEY='mockdb',load=()=>JSON.parse(localStorage.getItem(KEY)||'{}'),L=[];const fire=()=>L.forEach(l=>l());bc.onmessage=()=>setTimeout(fire,30);const put=d=>{localStorage.setItem(KEY,JSON.stringify(d));bc.postMessage(1);fire()};
const deny=()=>{if(window.__deny)throw{code:'invalid_argument',message:'no'}};const ref=p=>({set:async v=>{await 0;deny();const d=load();d[p]=v;put(d)},update:async v=>{deny();const d=load();if(!d[p])throw{code:'invalid_argument'};Object.assign(d[p],v);put(d)},delete:async()=>{deny();const d=load();delete d[p];put(d)},get:async()=>{const v=load()[p];return{exists:!!v,data:()=>v}},acquire:async()=>{deny();return{acquired:true}}});
const DB={doc:ref,collection:c=>({onSnapshot:f=>{const l=()=>{const d=load();f({metadata:{fromCache:false},docs:Object.entries(d).filter(([k])=>k.startsWith(c+'/')).map(([k,v])=>({id:k.split('/')[1],data:()=>v}))})};L.push(l);setTimeout(l,80)}})};
const u=window.claude.use;window.claude.use=async n=>n==='db'?(window.__nodb?null:DB):n==='user'?{can:async()=>null}:u(n)})()'''
