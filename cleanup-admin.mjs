import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const r=await c.query(`delete from reports returning id`);
console.log('reports deleted:', r.rowCount);
await c.query(`update profiles set role='member' where handle='layla'`);
const who=await c.query(`select handle, role, is_complete, display_name from profiles where handle in ('layla','omar')`);
who.rows.forEach(x=>console.log('profile:',JSON.stringify(x)));
const rl=await c.query(`delete from rate_limits where bucket like '%layla@majma3.test%' or bucket like '%omar@majma3.test%' returning bucket`);
console.log('rate rows cleared:', rl.rowCount);
for (const [t,qq] of [['projects','select count(*)::int n from projects'],['opportunities','select count(*)::int n from opportunities'],['applications','select count(*)::int n from applications'],['project_members','select count(*)::int n from project_members'],['notifications','select count(*)::int n from notifications'],['invitations','select count(*)::int n from invitations'],['reports','select count(*)::int n from reports']]) {
  const x=await c.query(qq); console.log(t+':',x.rows[0].n);
}
await c.end();
