import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const ID='43d60cf3-e22e-48fb-b2c4-1444a67379df';
const PUB=B+'/ideas/p-p6bqaw';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
async function page(){const ctx=await b.createBrowserContext();const p=await ctx.newPage();await p.setViewport({width:1440,height:1000});return p;}
async function login(p,email){
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.waitForSelector('#email',{timeout:15000});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
  await p.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:20000});
  console.log('OK login',email,'->',p.url());
}
const txt=async(p,n=500)=>(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,n);
const btns=async p=>p.evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>(e.innerText||'').trim()).filter(t=>t&&t.length<30).slice(0,30));

// ---- A: omar adds the opportunity
const o=await page();
await login(o,'omar@majma3.test');
await o.goto(B+'/projects/'+ID+'/opportunities',{waitUntil:'networkidle2'});
await o.waitForSelector('input[name=role_title]',{timeout:20000});
await o.type('input[name=role_title]','مطوّر واجهات للمرحلة الأولى');
await o.type('textarea[name=description]','محتاجين حد يشتغل معانا على واجهة المنصة: React وNext، شغل منتظم، والتفاصيل تتناقش في مكالمة أول أسبوع.');
await o.select('select[name=kind]','core_team');
await o.select('select[name=commitment]','part_time');
await o.select('select[name=compensation]','equity');
await o.type('input[name=positions_total]','1');
await o.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
await o.goto(B+'/projects/'+ID+'/opportunities',{waitUntil:'networkidle2'});
console.log('A/opp page:',await txt(o,400));
await o.screenshot({path:'/tmp/A1_opp.png'});
await o.goto(PUB,{waitUntil:'networkidle2'});
console.log('A/public page as owner:',await txt(o,500));
console.log('A/buttons:',JSON.stringify(await btns(o)));
await o.screenshot({path:'/tmp/A2_pub_owner.png'});

// ---- B: layla sees the same page and applies
const l=await page();
await login(l,'layla@majma3.test');
await l.goto(PUB,{waitUntil:'networkidle2'});
console.log('B/public page as layla:',await txt(l,600));
console.log('B/buttons:',JSON.stringify(await btns(l)));
await l.screenshot({path:'/tmp/B1_pub_layla.png'});
await b.close();
