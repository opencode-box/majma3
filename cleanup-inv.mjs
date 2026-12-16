import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const ids=(await c.query(`select id from projects where slug like 'test-invitations-%'`)).rows.map(r=>r.id);
console.log('test projects:',ids.length);
const n=await c.query(`delete from notifications returning id`);
console.log('notifications deleted:',n.rowCount);
const i=await c.query(`delete from invitations returning id`);
console.log('invitations deleted:',i.rowCount);
const m=await c.query(`delete from project_members where project_id = any($1::uuid[]) returning profile_id`,[ids]);
console.log('members deleted:',m.rowCount);
const p=await c.query(`delete from projects where id = any($1::uuid[]) returning slug`,[ids]);
console.log('projects deleted:',p.rows.map(r=>r.slug).join(','));
const rl=await c.query(`delete from rate_limits where bucket like '%layla@majma3.test%' or bucket like '%omar@majma3.test%' returning bucket`);
console.log('rate rows cleared:',rl.rowCount);
for (const [t,qq] of [['projects','select count(*)::int n from projects'],['opportunities','select count(*)::int n from opportunities'],['applications','select count(*)::int n from applications'],['project_members','select count(*)::int n from project_members'],['notifications','select count(*)::int n from notifications'],['invitations','select count(*)::int n from invitations'],['test leftovers',"select count(*)::int n from projects where slug like 'test-%' or name like '%اختبار%'"]]) {
  const r=await c.query(qq); console.log(t+':',r.rows[0].n);
}
await c.end();
