import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const PUB=B+'/ideas/p-p6bqaw';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
async function page(){const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:1100});return p;}
async function login(p,email){await p.goto(B+'/login',{waitUntil:'networkidle2'});await p.waitForSelector('#email',{timeout:15000});await p.type('#email',email);await p.type('#password','Majma3-pass-2026');await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());await p.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:20000});console.log('OK login',email);}
const txt=async(p,n=800)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,n);
const btns=async p=>p.evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>(e.innerText||'').trim()).filter(t=>t&&t.length<30).slice(0,30));

const l=await page(); await login(l,'layla@majma3.test');
await l.goto(PUB,{waitUntil:'networkidle2'});
await l.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>(x.innerText||'').trim()==='قدّم'); b?.click();});
await new Promise(r=>setTimeout(r,2000));
const fields=await l.evaluate(()=>[...document.querySelectorAll('input,select,textarea')].filter(e=>e.type!=='hidden').map(e=>({n:e.name||'',t:e.type,tag:e.tagName,ph:e.placeholder||''})));
console.log('apply fields:',JSON.stringify(fields));
await l.screenshot({path:'/tmp/C1_apply.png'});
const ta=await l.$('textarea');
if(ta){ await ta.type('أنا مطوّرة واجهات، اشتغلت على كذا منتج بـReact، وعايزة أشارك في المرحلة الأولى.'); }
await l.evaluate(()=>{const t=document.querySelector('textarea')||document.querySelector('main form input:not([type=hidden])'); t?.closest('form')?.requestSubmit();});
await new Promise(r=>setTimeout(r,4000));
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('L/after apply:',await txt(l,700));
await l.screenshot({path:'/tmp/C2_afterapply.png'});

const o=await page(); await login(o,'omar@majma3.test');
await o.goto(PUB,{waitUntil:'networkidle2'});
await o.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>(x.innerText||'').includes('مراجعة الطلبات')); b?.click();});
await new Promise(r=>setTimeout(r,2500));
console.log('O/requests url:',o.url());
console.log('O/requests:',await txt(o,900));
console.log('O/buttons:',JSON.stringify(await btns(o)));
await o.screenshot({path:'/tmp/C3_requests.png'});
await b.close();
