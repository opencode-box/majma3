import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage'],headless:'new'});
const ctx=await br.createBrowserContext();
const p=await ctx.newPage();
await p.setViewport({width:1440,height:1000});
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email','layla@majma3.test'); await p.type('#password','Majma3-pass-2026');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await sleep(3000);
for (const path of ['/dashboard','/u/layla','/explore']) {
  await p.goto(B+path,{waitUntil:'networkidle2'});
  await sleep(700);
  const info=await p.evaluate(()=>{
    const de=document.documentElement;
    const vw=window.innerWidth;
    const wide=[...document.querySelectorAll('*')].map(el=>({el, r:el.getBoundingClientRect()}))
      .filter(x=>x.r.width>vw+1||x.r.right>vw+2||x.r.left<-2)
      .slice(0,12)
      .map(x=>({tag:x.el.tagName, cls:(x.el.className||'').toString().slice(0,60), w:Math.round(x.r.width), left:Math.round(x.r.left), right:Math.round(x.r.right)}));
    return {vw, scrollW: de.scrollWidth, bodyW: document.body.scrollWidth, clientW: de.clientWidth, wide};
  });
  console.log(path, JSON.stringify(info,null,1));
}
await br.close();
