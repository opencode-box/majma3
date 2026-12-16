import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1440,height:1000});
const log=(...a)=>console.log(...a);
async function login(email){
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await Promise.all([p.waitForNavigation({waitUntil:'networkidle2'}).catch(()=>{}),p.click('button.btn-primary, form button')]);
  await new Promise(r=>setTimeout(r,1500));
  log('login ->',p.url());
}
async function shot(n){await p.screenshot({path:'/tmp/'+n+'.png',fullPage:false});}
async function dump(){
  const d=await p.evaluate(()=>({
    url:location.href,
    h1:document.querySelector('h1')?.innerText||'',
    buttons:[...document.querySelectorAll('button,a')].map(e=>(e.innerText||'').trim()).filter(t=>t&&t.length<40).slice(0,40)
  }));
  log(JSON.stringify(d,null,1));
}
await login('omar@majma3.test');
await p.goto(B+'/projects/new',{waitUntil:'networkidle2'});
await p.type('input[name=name]','مشروع تجريبي لاختبار الحلقة');
await p.type('input[name=tagline]','تجربة داخلية للتأكد إن النشر والتقديم والقبول شغالين من غير مشاكل');
await p.type('textarea[name=description]','ده مشروع تجريبي بيتعمل تلقائيًا عشان نتأكد إن الحلقة كاملة شغالة: أنشر مشروع، أضيف فرصة، حد يقدم عليها، وأنا أقبله، وبعدها نظهر في نفس صفحة الفريق. هيتشال بعد الاختبار على طول.');
for (const n of ['kind','category','project_type','stage','body_lang','has_revenue']){
  const opts=await p.$$eval(`select[name=${n}] option`,os=>os.map(o=>o.value));
  if(opts.length>1) await p.select(`select[name=${n}]`,opts[1]);
}
const tag=await p.$('input[name=tags]'); if(tag) await tag.click();
await shot('s1_form');
await p.evaluate(()=>{const f=document.querySelector('main form')||document.querySelector('form'); f.requestSubmit();});
await new Promise(r=>setTimeout(r,4000));
log('after create ->',p.url());
await shot('s1_after');
await dump();
await b.close();
