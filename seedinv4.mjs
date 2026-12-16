import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const layla=(await c.query("select id from profiles where handle='layla'")).rows[0].id;
await c.query(`insert into projects (slug, owner_id, kind, name, tagline, description, body_lang, stage, status, is_example, published_at)
  values ('test-invitations-c',$1,'project','اختبار — دعوات الفريق ج','مشروع تجريبي للاختبار فقط','مشروع تجريبي للاختبار فقط. هيتشال بعد التحقق.','ar','prototype','published',false, now())
  on conflict (slug) do update set owner_id=excluded.owner_id, status='published', published_at=now()`,[layla]);
const p=await c.query("select id,slug,name,owner_id from projects where slug like 'test-invitations-%' order by slug");
p.rows.forEach(r=>console.log(r.slug, r.id));
await c.end();
