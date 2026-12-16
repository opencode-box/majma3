import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const C='c0940758-10a7-4c62-834a-d640a6febfe0';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1300'],headless:'new'});
async function session(email){
  const ctx=await br.createBrowserContext();
  const p=await ctx.newPage();
  await p.setViewport({width:1440,height:1200});
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
  await sleep(3000);
  return p;
}
const layla=await session('layla@majma3.test');
await layla.goto(B+'/dashboard',{waitUntil:'networkidle2'}); await sleep(900);
await layla.evaluate(()=>{const i=document.querySelector('input[name="decision"][value="accept"]'); i&&i.form.querySelector('button').click();});
await sleep(4000);
console.log('joined:',await layla.evaluate(()=>/بقيت في الفريق/.test(document.body.innerText)));
await layla.screenshot({path:'/tmp/D4_joined.png'});

await layla.goto(B+'/u/omar',{waitUntil:'networkidle2'}); await sleep(900);
const opts=await layla.evaluate(()=>[...document.querySelectorAll('#project_id option')].map(o=>o.value));
console.log('layla options:',JSON.stringify(opts));
await layla.select('#project_id',C);
await layla.type('#role_title','مراجع كود');
await layla.type('#invite_message','عايزة رأيك في الكود قبل ما ننشر.');
await layla.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="invitee_id"]'))?.requestSubmit());
await sleep(4000);
console.log('sent:',await layla.evaluate(()=>/الدعوة اتبعتت/.test(document.body.innerText)), layla.url().replace(B,''));
await layla.screenshot({path:'/tmp/D5_sent.png'});

const omar=await session('omar@majma3.test');
await omar.goto(B+'/dashboard',{waitUntil:'networkidle2'}); await sleep(900);
await omar.evaluate(()=>{const i=document.querySelector('input[name="decision"][value="decline"]'); i&&i.form.querySelector('button').click();});
await sleep(4000);
console.log('declined:',await omar.evaluate(()=>/رفضت الدعوة/.test(document.body.innerText)));
await omar.screenshot({path:'/tmp/D6_declined.png'});
await br.close();
