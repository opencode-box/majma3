import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const ts=Date.now().toString(36);
const email=`tester${ts}@majma3.test`, email2=`tester2${ts}@majma3.test`, pw='Majma3-pass-2026';
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const p=await br.newPage(); await p.setViewport({width:1440,height:1100});
const txt=async()=>await p.evaluate(()=>document.body.innerText);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
// signup
await p.goto(B+'/signup',{waitUntil:'networkidle2'});
const fields=await p.evaluate(()=>[...document.querySelectorAll('main form input')].map(i=>i.name));
console.log('signup fields:',fields.join(','));
await p.type('input[name=display_name]','Tester').catch(()=>{});
await p.type('input[name=email]',email);
await p.type('input[name=password]',pw);
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await wait(3500);
console.log('after signup url:',p.url());
// verify if needed
if(p.url().includes('/verify')){
  const hasBtn=await p.evaluate(()=>!!document.querySelector('main form button'));
  console.log('verify button present:',hasBtn);
  if(hasBtn){await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());await wait(3000);}
  console.log('after verify url:',p.url());
}
// account settings
await p.goto(B+'/settings/account',{waitUntil:'networkidle2'});
console.log('account url:',p.url());
await p.screenshot({path:'/tmp/M1_account.png'});
// change email
await p.type('#email',email2);
await p.evaluate(()=>document.querySelectorAll('main form')[0]?.requestSubmit());
await wait(3000);
console.log('after email change url:',p.url());
const link=await p.evaluate(()=>{const a=[...document.querySelectorAll('a')].find(x=>x.href.includes('/verify?token='));return a?a.href:''});
console.log('verify link:',!!link);
await p.screenshot({path:'/tmp/M2_email.png'});
if(link){await p.goto(link,{waitUntil:'networkidle2'});await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());await wait(3000);console.log('after new-email verify:',p.url());}
// delete account
await p.goto(B+'/settings/account',{waitUntil:'networkidle2'});
await p.screenshot({path:'/tmp/M3_account_final.png'});
const forms=await p.evaluate(()=>document.querySelectorAll('main form').length);
console.log('forms on account page:',forms);
await p.evaluate(()=>{const f=[...document.querySelectorAll('main form')].pop();f?.requestSubmit();});
await wait(3500);
console.log('after delete url:',p.url());
console.log('after delete text:',(await txt()).slice(0,120).replace(/\n+/g,' | '));
// confirm the account is gone: try to log in
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email',email2); await p.type('#password',pw);
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await wait(3000);
console.log('login after delete url:',p.url());
await p.screenshot({path:'/tmp/M4_login_after.png'});
await br.close();
