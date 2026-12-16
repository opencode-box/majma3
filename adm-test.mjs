import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1300'],headless:'new'});
async function session(email){
  const ctx=await br.createBrowserContext();
  const p=await ctx.newPage();
  await p.setViewport({width:1440,height:1100});
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
  await sleep(3000);
  console.log('login',email,'->',p.url().replace(B,''));
  return p;
}
// 1. omar reports a project
const omar=await session('omar@majma3.test');
await omar.goto(B+'/projects/sahm',{waitUntil:'networkidle2'}); await sleep(700);
await omar.evaluate(()=>{
  const d=[...document.querySelectorAll('details')].find(d=>d.querySelector('input[name="subject_type"]'));
  d.open=true;
});
await sleep(200);
await omar.select('select[name="reason"]','spam');
await omar.type('textarea[name="details"]','الوصف فيه وعود مبالغ فيها ومفيش أي لينك للكود.');
await omar.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="subject_type"]'))?.requestSubmit());
await sleep(3500);
console.log('reported banner:',await omar.evaluate(()=>/وصلنا البلاغ/.test(document.body.innerText)));
await omar.screenshot({path:'/tmp/A0_reported.png'});

// 2. layla as admin sees the queue
const layla=await session('layla@majma3.test');
await layla.goto(B+'/admin',{waitUntil:'networkidle2'}); await sleep(900);
const txt=await layla.evaluate(()=>document.body.innerText);
console.log('queue url:',layla.url().replace(B,''));
console.log('has project:',/سهم/.test(txt),'has reporter:',/@omar/.test(txt),'has reason:',/سبام/.test(txt),'has details:',/وعود مبالغ فيها/.test(txt));
console.log('count chip:',(txt.match(/\d+ مفتوح/)||['none'])[0]);
await layla.screenshot({path:'/tmp/A1_admin.png'});
await layla.setViewport({width:390,height:900}); await sleep(400);
await layla.screenshot({path:'/tmp/A2_admin_mobile.png',fullPage:true});
await layla.setViewport({width:1440,height:1100}); await sleep(300);
await layla.evaluate(()=>{const i=document.querySelector('input[name="decision"][value="actioned"]'); i&&i.form.querySelector('button').click();});
await sleep(4000);
const t2=await layla.evaluate(()=>document.body.innerText);
console.log('closed banner:',/اتقفل البلاغ/.test(t2),'queue empty:',/مفيش بلاغات مفتوحة/.test(t2),'in closed list:',/اتحل/.test(t2));
await layla.screenshot({path:'/tmp/A3_admin_closed.png'});

// 3. omar cannot see /admin
const o2=await session('omar@majma3.test');
await o2.goto(B+'/admin',{waitUntil:'networkidle2'}); await sleep(600);
console.log('omar /admin status:',await o2.evaluate(()=>document.body.innerText.slice(0,80).replace(/\n/g,' ')));
await o2.screenshot({path:'/tmp/A4_notfound.png'});
await br.close();
