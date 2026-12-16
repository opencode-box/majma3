import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1300'],headless:'new'});
const ctx=await br.createBrowserContext();
const p=await ctx.newPage();
await p.setViewport({width:1440,height:1200});
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email','layla@majma3.test'); await p.type('#password','Majma3-pass-2026');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await sleep(3000);
await p.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(900);
const info=await p.evaluate(()=>{
  const de=document.documentElement, vw=window.innerWidth;
  const wide=[...document.querySelectorAll('*')].map(el=>({el,r:el.getBoundingClientRect()}))
    .filter(x=>x.r.width>vw+1||x.r.right>vw+2||x.r.left<-2).slice(0,10)
    .map(x=>({tag:x.el.tagName,cls:(x.el.className||'').toString().slice(0,70),w:Math.round(x.r.width),l:Math.round(x.r.left),r:Math.round(x.r.right)}));
  return {vw, scrollW:de.scrollWidth, wide};
});
console.log(JSON.stringify(info,null,1));
await p.screenshot({path:'/tmp/D1_dash.png'});
await p.screenshot({path:'/tmp/D2_dash_full.png',fullPage:true});
await p.setViewport({width:390,height:900}); await sleep(400);
await p.screenshot({path:'/tmp/D3_dash_mobile.png',fullPage:true});
await br.close();
