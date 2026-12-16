import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const omar='ffa58714-777c-4b35-b185-30c3f97d0e7a', layla='3f92d2ac-8123-4215-ba24-f172fb7e3fcf';
const slug='notify-resilience-test-'+Date.now().toString(36);
const p=await c.query(`insert into projects (slug,owner_id,kind,category_id,project_type_id,name,tagline,description,body_lang,stage,status,has_revenue,published_at)
 values ($1,$2,'project',1,1,'اختبار الإشعارات','اختبار','مشروع مؤقت للتحقق من أن فشل الإشعار لا يوقف العملية','ar','idea','published',false,now()) returning id`,[slug,omar]);
const pid=p.rows[0].id;
const o=await c.query(`insert into opportunities (project_id,created_by,role_title,kind,description,commitment,compensation,status)
 values ($1,$2,'دور اختباري','contributor','وصف اختباري','flexible','unpaid','open') returning id`,[pid,omar]);
const oid=o.rows[0].id;
const a=await c.query(`insert into applications (opportunity_id,applicant_id,message,status) values ($1,$2,'طلب اختباري','submitted') returning id`,[oid,layla]);
console.log(JSON.stringify({pid,oid,aid:a.rows[0].id,slug}));
fs.writeFileSync('/tmp/testids.json',JSON.stringify({pid,oid,aid:a.rows[0].id,slug}));
await c.end();
