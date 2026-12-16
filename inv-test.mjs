import puppeteer from 'puppeteer-core';
const B='https://majma3-production.up.railway.app';
const A='95d7f6ed-a2cb-486d-868c-1f6a56c2ee0a';   // omar's, layla accepts
const Bp='9802b03a-11e5-466d-b009-3ba6eb9a2c03';  // omar's, spare
const C='c0940758-10a7-4c62-834a-d640a6febfe0';   // layla's, omar declines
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

// --- 1. omar invites layla to project A
const omar=await session('omar@majma3.test');
await omar.goto(B+'/u/layla',{waitUntil:'networkidle2'});
await sleep(800);
const opts=await omar.evaluate(()=>[...document.querySelectorAll('#project_id option')].map(o=>({v:o.value,t:o.textContent})));
console.log('project options:',JSON.stringify(opts));
await omar.screenshot({path:'/tmp/I1_invite_form.png',fullPage:true});
await omar.select('#project_id',A);
await omar.type('#role_title','مطوّرة واجهة');
await omar.type('#invite_message','محتاجك معانا في الواجهة، الشغل عربي من الأول للآخر.');
await omar.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="invitee_id"]'))?.requestSubmit());
await sleep(3500);
let t=await omar.evaluate(()=>document.body.innerText);
console.log('after invite url:',omar.url());
console.log('invite banner:',/الدعوة اتبعتت/.test(t));
console.log('form gone now:',await omar.evaluate(()=>!document.querySelector('input[name="invitee_id"]')));
await omar.screenshot({path:'/tmp/I2_invite_sent.png',fullPage:true});

// --- 2. layla sees it on the dashboard and accepts
const layla=await session('layla@majma3.test');
await layla.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(800);
t=await layla.evaluate(()=>document.body.innerText);
console.log('layla dashboard has card:',/دعوات الفريق أ/.test(t));
console.log('has accept button:',await layla.evaluate(()=>!![...document.querySelectorAll('input[name="decision"]')].find(i=>i.value==='accept')));
await layla.screenshot({path:'/tmp/I3_dashboard_invite.png',fullPage:true});
await layla.setViewport({width:390,height:900});
await sleep(400);
await layla.screenshot({path:'/tmp/I4_dashboard_invite_mobile.png',fullPage:true});
await layla.setViewport({width:1440,height:1200});
await layla.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="decision"][value="accept"]'))?.requestSubmit());
await sleep(3500);
t=await layla.evaluate(()=>document.body.innerText);
console.log('after accept url:',layla.url());
console.log('joined banner:',/بقيت في الفريق/.test(t));
await layla.screenshot({path:'/tmp/I5_joined.png',fullPage:true});

// --- 3. layla invites omar to her project, omar declines
await layla.goto(B+'/u/omar',{waitUntil:'networkidle2'});
await sleep(800);
const opts2=await layla.evaluate(()=>[...document.querySelectorAll('#project_id option')].map(o=>o.value));
console.log('layla project options:',JSON.stringify(opts2));
await layla.select('#project_id',C);
await layla.type('#role_title','مراجع كود');
await layla.type('#invite_message','عايزة رأيك في الكود قبل ما ننشر.');
await layla.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="invitee_id"]'))?.requestSubmit());
await sleep(3500);
console.log('layla invite url:',layla.url());
await layla.screenshot({path:'/tmp/I6_layla_invite_sent.png',fullPage:true});

await omar.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(800);
t=await omar.evaluate(()=>document.body.innerText);
console.log('omar dashboard has layla card:',/دعوات الفريق ج/.test(t));
await omar.screenshot({path:'/tmp/I7_omar_invite.png',fullPage:true});
await omar.evaluate(()=>[...document.querySelectorAll('form')].find(f=>f.querySelector('input[name="decision"][value="decline"]'))?.requestSubmit());
await sleep(3500);
t=await omar.evaluate(()=>document.body.innerText);
console.log('after decline url:',omar.url(),'banner:',/رفضت الدعوة/.test(t));
await omar.screenshot({path:'/tmp/I8_declined.png',fullPage:true});

await br.close();
