import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const p=await b.newPage(); await p.setViewport({width:1440,height:1000});
const log=(...a)=>console.log(...a);
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email','omar@majma3.test'); await p.type('#password','Majma3-pass-2026');
await p.click('button.btn-primary, form button'); await new Promise(r=>setTimeout(r,2500));
await p.goto(B+'/dashboard',{waitUntil:'networkidle2'});
const links=await p.$$eval('a',as=>as.map(a=>a.getAttribute('href')).filter(h=>h&&h.includes('/projects/')||h&&h.includes('/startups/')));
log('project links:',JSON.stringify([...new Set(links)]));
// publish
const clicked=await p.evaluate(()=>{
  const btns=[...document.querySelectorAll('button')];
  const b=btns.find(x=>(x.innerText||'').trim()==='نشر');
  if(!b) return 'no publish button';
  const f=b.closest('form');
  if(f){f.requestSubmit(); return 'submitted form';}
  b.click(); return 'clicked button';
});
log('publish:',clicked);
await new Promise(r=>setTimeout(r,3500));
await p.goto(B+'/dashboard',{waitUntil:'networkidle2'});
const after=await p.evaluate(()=>({buttons:[...document.querySelectorAll('button')].map(x=>(x.innerText||'').trim()).filter(Boolean).slice(0,25),body:document.body.innerText.slice(0,600)}));
log(JSON.stringify(after,null,1));
await p.screenshot({path:'/tmp/s2_dash.png'});
await b.close();
