import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const ID='43d60cf3-e22e-48fb-b2c4-1444a67379df';
const PUB=B+'/ideas/p-p6bqaw';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
async function page(){const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:1100});return p;}
async function login(p,email){await p.goto(B+'/login',{waitUntil:'networkidle2'});await p.waitForSelector('#email',{timeout:15000});await p.type('#email',email);await p.type('#password','Majma3-pass-2026');await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());await p.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:20000});console.log('OK login',email);}
const txt=async(p,n=800)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,n);

const o=await page(); await login(o,'omar@majma3.test');
await o.goto(B+'/projects/'+ID+'/opportunities',{waitUntil:'networkidle2'});
await o.waitForSelector('input[name=role_title]',{timeout:20000});
await o.type('input[name=role_title]','مصمم واجهات للمرحلة الأولى');
await o.type('textarea[name=description]','محتاجين تصميم شاشات المنصة: موبايل وويب، من الفكرة للتسليم، وشغل مع الفريق أسبوعيًا.');
await o.select('select[name=kind]','core_team');
await o.select('select[name=commitment]','flexible');
await o.select('select[name=compensation]','unpaid');
await o.evaluate(()=>{document.querySelector('input[name=role_title]').closest('form').requestSubmit();});
await new Promise(r=>setTimeout(r,4000));
console.log('O/opps:',await txt(o,400));

const l=await page(); await login(l,'layla@majma3.test');
await l.goto(PUB,{waitUntil:'networkidle2'});
const clicked=await l.evaluate(()=>{
  const btns=[...document.querySelectorAll('button,a')].filter(x=>(x.innerText||'').trim()==='قدّم');
  const t=btns[btns.length-1]; if(!t) return false; t.click(); return true;
});
console.log('apply clicked:',clicked);
await new Promise(r=>setTimeout(r,1500));
const ta=await l.$('textarea');
if(ta) await ta.type('مصممة واجهات، اشتغلت على تطبيقات موبايل، وعندي بورتفوليو جاهز.');
await l.evaluate(()=>{const t=document.querySelector('textarea'); t?.closest('form')?.requestSubmit();});
await new Promise(r=>setTimeout(r,3500));
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('L/after apply:',(await txt(l,900)).slice(0,300));

await o.goto(B+'/projects/'+ID+'/applications',{waitUntil:'networkidle2'});
console.log('O/requests:',await txt(o,500));
await o.screenshot({path:'/tmp/G1_requests.png'});
await o.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>(x.innerText||'').trim()==='اقبل'); b?.click();});
await new Promise(r=>setTimeout(r,4500));
console.log('O/after accept url:',o.url());
console.log('O/after accept text:',await txt(o,500));
await o.screenshot({path:'/tmp/G2_afteraccept.png'});
await b.close();
