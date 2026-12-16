import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const omar=(await c.query("select id from profiles where handle='omar'")).rows[0].id;
const rows=[
  ['test-invitations-a','اختبار — دعوات الفريق أ'],
  ['test-invitations-b','اختبار — دعوات الفريق ب'],
];
for (const [slug,name] of rows) {
  await c.query(`insert into projects (slug, owner_id, kind, name, tagline, description, body_lang, stage, status, is_example, published_at)
    values ($1,$2,'project',$3,'مشروع تجريبي للاختبار فقط','مشروع تجريبي للاختبار فقط. هيتشال بعد التحقق.','ar','prototype','published',false, now())
    on conflict (slug) do update set owner_id=excluded.owner_id, status='published', published_at=now()`, [slug, omar, name]);
}
const p=await c.query("select id,slug,name from projects where slug like 'test-invitations-%' order by slug");
p.rows.forEach(r=>console.log(r.slug, r.id, r.name));
await c.end();
