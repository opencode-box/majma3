import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:1440,height:1000});
const txt=async()=>await p.evaluate(()=>document.body.innerText);
// 1. request a reset link
await p.goto(B+'/forgot-password',{waitUntil:'networkidle2'});
await p.type('#email','layla@majma3.test');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,2500));
console.log('after submit url:',p.url());
const link=await p.evaluate(()=>{const a=[...document.querySelectorAll('a')].find(x=>x.href.includes('/reset-password'));return a?a.href:''});
console.log('reset link found:',!!link);
await p.screenshot({path:'/tmp/L1_forgot.png'});
if(!link){console.log((await txt()).slice(0,300));await br.close();process.exit(1)}
// 2. open it and set a new password
await p.goto(link,{waitUntil:'networkidle2'});
await p.screenshot({path:'/tmp/L2_reset.png'});
await p.type('#password','Majma3-pass-2026');
await p.type('#confirm','Majma3-pass-2026');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
console.log('after reset url:',p.url());
console.log('after reset text:',(await txt()).slice(0,160).replace(/\n+/g,' | '));
// 3. sign in with that password
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email','layla@majma3.test'); await p.type('#password','Majma3-pass-2026');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
console.log('login after reset url:',p.url());
// 4. settings profile: change the headline and save
await p.goto(B+'/settings/profile',{waitUntil:'networkidle2'});
const before=await p.evaluate(()=>document.querySelector('#headline')?.value||'');
await p.evaluate(()=>{const el=document.querySelector('#headline'); el.value='مصممة واجهات · بتشتغل على أنظمة تصميم';});
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
console.log('after profile save url:',p.url());
console.log('saved banner:',/اتحفظ/.test(await txt()));
const after=await p.evaluate(()=>document.querySelector('#headline')?.value||'');
console.log('headline before/after:',JSON.stringify(before),'->',JSON.stringify(after));
await p.screenshot({path:'/tmp/L3_profile.png'});
// 5. settings account: change password to the same value via the current-password form
await p.goto(B+'/settings/account',{waitUntil:'networkidle2'});
await p.type('#current','Majma3-pass-2026');
await p.type('#password','Majma3-pass-2026');
await p.type('#confirm','Majma3-pass-2026');
await p.evaluate(()=>document.querySelectorAll('main form')[1]?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
console.log('after password change url:',p.url());
console.log('account text:',(await txt()).slice(0,200).replace(/\n+/g,' | '));
await p.screenshot({path:'/tmp/L4_account.png'});
await br.close();
