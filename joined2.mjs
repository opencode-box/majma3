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
  console.log('login',email,'->',p.url().replace(B,''));
  return p;
}
const layla=await session('layla@majma3.test');
await layla.goto(B+'/u/omar',{waitUntil:'networkidle2'}); await sleep(900);
await layla.select('#project_id',C);
await layla.type('#role_title','مراجع كود');
await layla.type('#invite_message','عايزة رأيك في الكود قبل ما ننشر.');
await layla.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="invitee_id"]'))?.requestSubmit());
await sleep(3500);
console.log('sent:',await layla.evaluate(()=>/الدعوة اتبعتت/.test(document.body.innerText)));

const omar=await session('omar@majma3.test');
await omar.goto(B+'/dashboard',{waitUntil:'networkidle2'}); await sleep(900);
await omar.evaluate(()=>{const i=document.querySelector('input[name="decision"][value="accept"]'); i&&i.form.querySelector('button').click();});
await sleep(4000);
console.log('joined banner text:',await omar.evaluate(()=>{const el=[...document.querySelectorAll('[role="status"]')][0]; return el?el.innerText.replace(/\n/g,' '):'none';}));
await omar.screenshot({path:'/tmp/D7_joined.png'});
await omar.setViewport({width:390,height:900}); await sleep(400);
await omar.screenshot({path:'/tmp/D8_joined_mobile.png',fullPage:true});
await br.close();
