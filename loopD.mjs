import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const ID='43d60cf3-e22e-48fb-b2c4-1444a67379df';
const PUB=B+'/ideas/p-p6bqaw';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
async function page(){const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:1100});return p;}
async function login(p,email){await p.goto(B+'/login',{waitUntil:'networkidle2'});await p.waitForSelector('#email',{timeout:15000});await p.type('#email',email);await p.type('#password','Majma3-pass-2026');await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());await p.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:20000});console.log('OK login',email);}
const txt=async(p,n=900)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,n);

const o=await page(); await login(o,'omar@majma3.test');
await o.goto(B+'/projects/'+ID+'/applications',{waitUntil:'networkidle2'});
await o.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='اقبل'); b?.click();});
await new Promise(r=>setTimeout(r,4000));
console.log('O/after accept url:',o.url());
console.log('O/after accept:',await txt(o,700));
await o.screenshot({path:'/tmp/D1_afteraccept.png'});
await o.goto(PUB,{waitUntil:'networkidle2'});
console.log('O/public team:',await txt(o,1000));
await o.screenshot({path:'/tmp/D2_owner_team.png',fullPage:true});

const l=await page(); await login(l,'layla@majma3.test');
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('L/public team:',await txt(l,1000));
await l.screenshot({path:'/tmp/D3_layla_team.png',fullPage:true});
console.log('L/dashboard:',await (async()=>{await l.goto(B+'/dashboard',{waitUntil:'networkidle2'});return txt(l,700);})());
await l.screenshot({path:'/tmp/D4_layla_dash.png'});
await b.close();
