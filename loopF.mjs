import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const ID='43d60cf3-e22e-48fb-b2c4-1444a67379df';
const PUB=B+'/ideas/p-p6bqaw';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
async function page(){const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:1100});return p;}
async function login(p,email){
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.waitForSelector('#email',{timeout:15000});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
  try{ await p.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:20000}); }
  catch(e){ console.log('LOGIN FAILED',email,(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,160)); throw e; }
  console.log('OK login',email,'->',p.url());
}
const txt=async(p,n=800)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,n);

// omar: publish again, then accept
const o=await page(); await login(o,'omar@majma3.test');
await o.goto(B+'/dashboard',{waitUntil:'networkidle2'});
const pub=await o.evaluate(()=>{const btn=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='نشر'); if(!btn) return 'no publish button'; const f=btn.closest('form'); if(f){f.requestSubmit(); return 'submitted';} btn.click(); return 'clicked';});
console.log('publish:',pub);
await new Promise(r=>setTimeout(r,3500));
console.log('publish check:',await (async()=>{const r=await o.goto(PUB,{waitUntil:'networkidle2'}); return r.status()+' | '+await txt(o,120);})());

// layla: apply again on the same opportunity
const l=await page(); await login(l,'layla@majma3.test');
await l.goto(PUB,{waitUntil:'networkidle2'});
const applyBtn=await l.evaluate(()=>{const b=[...document.querySelectorAll('button,a')].find(x=>(x.innerText||'').trim()==='قدّم'); if(b){b.click();return true;} return false;});
console.log('apply button found:',applyBtn);
await new Promise(r=>setTimeout(r,1500));
const ta=await l.$('textarea');
if(ta) await ta.type('مطوّرة واجهات، React وNext، وعندي وقت أبدأ الأسبوع الجاي.');
await l.evaluate(()=>{const t=document.querySelector('textarea'); t?.closest('form')?.requestSubmit();});
await new Promise(r=>setTimeout(r,3500));
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('L/after apply:',(await txt(l,700)).slice(0,420));
await l.screenshot({path:'/tmp/F1_applied.png'});

// omar: accept
await o.goto(B+'/projects/'+ID+'/applications',{waitUntil:'networkidle2'});
console.log('O/requests:',await txt(o,500));
await o.screenshot({path:'/tmp/F2_requests.png'});
await o.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='اقبل'); b?.click();});
await new Promise(r=>setTimeout(r,4000));
const afterUrl=o.url();
const afterText=await txt(o,400);
console.log('O/after accept url:',afterUrl);
console.log('O/after accept text:',afterText);
await o.screenshot({path:'/tmp/F3_afteraccept.png'});

// layla: dashboard and card state
await l.goto(B+'/dashboard',{waitUntil:'networkidle2'});
console.log('L/dashboard url:',l.url());
console.log('L/dashboard text:',await txt(l,400));
await l.screenshot({path:'/tmp/F4_layla_dash.png'});
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('L/card:',await txt(l,900));
await l.screenshot({path:'/tmp/F5_layla_card.png'});
await b.close();
