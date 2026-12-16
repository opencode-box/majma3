import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
async function session(email){
  const ctx=await br.createBrowserContext();
  const p=await ctx.newPage();
  await p.setViewport({width:1440,height:1200});
  await p.goto(B+'/login',{waitUntil:'networkidle2'});
  await p.type('#email',email); await p.type('#password','Majma3-pass-2026');
  await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
  await sleep(3000);
  console.log('login',email,'->',p.url());
  return p;
}
const layla=await session('layla@majma3.test');
await layla.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(1200);
console.log('layla dashboard url:',layla.url());
console.log('card text present:',await layla.evaluate(()=>/دعوات الفريق أ/.test(document.body.innerText)));
const forms=await layla.evaluate(()=>[...document.querySelectorAll('form')].map(f=>({action:f.getAttribute('action'),fields:[...f.querySelectorAll('input')].map(i=>i.name+'='+i.value).join(',')})));
console.log('forms:',JSON.stringify(forms));
const hasAccept=await layla.evaluate(()=>!![...document.querySelectorAll('input[name="decision"][value="accept"]')].length);
console.log('has accept input:',hasAccept);
const clicked=await layla.evaluate(()=>{
  const inp=[...document.querySelectorAll('input[name="decision"][value="accept"]')][0];
  if(!inp) return 'no input';
  const btn=inp.form.querySelector('button');
  btn.click();
  return 'clicked button:'+(btn.textContent||'').trim();
});
console.log('click:',clicked);
await sleep(4000);
console.log('after accept url:',layla.url());
const txt=await layla.evaluate(()=>document.body.innerText);
console.log('joined banner:',/بقيت في الفريق/.test(txt));
await layla.screenshot({path:'/tmp/I5_joined.png',fullPage:true});
await br.close();
