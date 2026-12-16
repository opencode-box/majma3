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
  console.log('login',email,'->',p.url().replace(B,''));
  return p;
}
// 1. layla: invited but not onboarded -> dashboard must show the invitation
const layla=await session('layla@majma3.test');
await layla.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(1000);
console.log('layla dashboard ->',layla.url().replace(B,''));
console.log('card present:',await layla.evaluate(()=>/دعوات الفريق أ/.test(document.body.innerText)));
await layla.screenshot({path:'/tmp/I3_dashboard_invite.png',fullPage:true});
await layla.setViewport({width:390,height:900}); await sleep(300);
await layla.screenshot({path:'/tmp/I4_dashboard_invite_mobile.png',fullPage:true});
await layla.setViewport({width:1440,height:1200}); await sleep(200);
const clicked=await layla.evaluate(()=>{
  const inp=document.querySelector('input[name="decision"][value="accept"]');
  if(!inp) return 'no accept input';
  const btn=inp.form.querySelector('button'); btn.click(); return 'clicked '+(btn.textContent||'').trim();
});
console.log('click:',clicked);
await sleep(4000);
console.log('after accept ->',layla.url().replace(B,''),'banner:',await layla.evaluate(()=>/بقيت في الفريق/.test(document.body.innerText)));
await layla.screenshot({path:'/tmp/I5_joined.png',fullPage:true});

// 2. omar declines layla's invitation
const omar=await session('omar@majma3.test');
await omar.goto(B+'/dashboard',{waitUntil:'networkidle2'});
await sleep(1000);
console.log('omar card present:',await omar.evaluate(()=>/دعوات الفريق ج/.test(document.body.innerText)));
await omar.screenshot({path:'/tmp/I7_omar_invite.png',fullPage:true});
const c2=await omar.evaluate(()=>{
  const inp=document.querySelector('input[name="decision"][value="decline"]');
  if(!inp) return 'no decline input';
  const btn=inp.form.querySelector('button'); btn.click(); return 'clicked '+(btn.textContent||'').trim();
});
console.log('click:',c2);
await sleep(4000);
console.log('after decline ->',omar.url().replace(B,''),'banner:',await omar.evaluate(()=>/رفضت الدعوة/.test(document.body.innerText)));
await omar.screenshot({path:'/tmp/I8_declined.png',fullPage:true});

// 3. put layla's profile back to complete
await layla.goto(B+'/settings/profile',{waitUntil:'networkidle2'});
await sleep(800);
await layla.evaluate(()=>{
  document.querySelector('#display_name').value='ليلى حسن';
  document.querySelector('#headline').value='مصممة واجهات عربية';
  document.querySelector('#bio').value='مصممة واجهات بتشتغل على أنظمة تصميم عربية، واشتغلت على منتجين في مرحلة الإطلاق.';
  ['ui-design','figma','arabic-content'].forEach(s=>{const el=document.querySelector(`input[name="skills"][value="${s}"]`); if(el){el.checked=true;}});
});
await layla.evaluate(()=>document.querySelector('main form')?.requestSubmit());
await sleep(4000);
console.log('profile saved banner:',await layla.evaluate(()=>/تم الحفظ/.test(document.body.innerText)));
await br.close();
