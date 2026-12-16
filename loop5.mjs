import puppeteer from 'puppeteer-core';
import pg from 'pg'; import fs from 'fs';
const B='https://majma3-production.up.railway.app';
const ID='43d60cf3-e22e-48fb-b2c4-1444a67379df';
const SEG={idea:'ideas',project:'projects',open_source:'open-source',startup:'startups'};
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const row=(await c.query('select slug,kind,status from projects where id=$1',[ID])).rows[0];
console.log('project:',JSON.stringify(row));
const publicUrl=B+'/'+SEG[row.kind]+'/'+row.slug;
console.log('public url:',publicUrl);
await c.end();

const b=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu'],headless:'new'});
const ctx=await b.createBrowserContext();
const p=await ctx.newPage(); await p.setViewport({width:1440,height:1000});
async function login(page,email){
  for(let i=0;i<3;i++){
    await page.goto(B+'/login',{waitUntil:'networkidle2'});
    await page.waitForSelector('#email',{timeout:15000});
    await page.type('#email',email); await page.type('#password','Majma3-pass-2026');
    await page.evaluate(()=>document.querySelector('main form')?.requestSubmit());
    try{ await page.waitForFunction(()=>!location.pathname.startsWith('/login'),{timeout:15000}); }
    catch(e){ const t=await page.evaluate(()=>document.body.innerText.slice(0,200)); console.log('login retry',i,'page says:',t.replace(/\n/g,' | ').slice(0,160)); await new Promise(r=>setTimeout(r,15000)); continue; }
    console.log('logged in as',email,'->',page.url()); return true;
  }
  throw new Error('login failed for '+email);
}
await login(p,'omar@majma3.test');
// add opportunity
await p.goto(B+'/projects/'+ID+'/opportunities',{waitUntil:'networkidle2'});
await p.waitForSelector('input[name=role_title]',{timeout:20000});
await p.type('input[name=role_title]','مطوّر واجهات للمرحلة الأولى');
await p.type('textarea[name=description]','محتاجين حد يشتغل معانا على واجهة المنصة: React وNext، شغل منتظم، والتفاصيل تتناقش في مكالمة أول أسبوع.');
await p.select('select[name=kind]','core_team');
await p.select('select[name=commitment]','part_time');
await p.select('select[name=compensation]','equity');
await p.type('input[name=positions_total]','1');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await new Promise(r=>setTimeout(r,3000));
await p.goto(B+'/projects/'+ID+'/opportunities',{waitUntil:'networkidle2'});
console.log('OPP PAGE:',(await p.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,400));
await p.screenshot({path:'/tmp/l5_opp.png'});
await b.close();
