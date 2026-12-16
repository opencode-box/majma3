import puppeteer from 'puppeteer-core';
import pg from 'pg'; import fs from 'fs';
const B='https://majma3-production.up.railway.app';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const layla=(await c.query("select id from profiles where handle='layla'")).rows[0].id;
const proj=(await c.query("select id,name from projects where status='published' limit 1")).rows[0];
for (let i=0;i<2;i++) {
  await c.query(`insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data) values ($1,'invitation_received',$1,'project',$2, jsonb_build_object('project',$3::text))`,[layla, proj.id, proj.name]);
}
await c.end();
const br=await puppeteer.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage','--window-size=1440,1300'],headless:'new'});
const ctx=await br.createBrowserContext();
const p=await ctx.newPage();
await p.setViewport({width:1440,height:900});
await p.goto(B+'/login',{waitUntil:'networkidle2'});
await p.type('#email','layla@majma3.test'); await p.type('#password','Majma3-pass-2026');
await p.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await sleep(3000);
await p.goto(B+'/dashboard',{waitUntil:'networkidle2'}); await sleep(800);
await p.screenshot({path:'/tmp/H1_header.png',clip:{x:0,y:0,width:1440,height:70}});
await p.setViewport({width:390,height:800}); await sleep(500);
await p.screenshot({path:'/tmp/H2_header_mobile.png',clip:{x:0,y:0,width:390,height:64}});
await br.close();
