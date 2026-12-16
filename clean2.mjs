import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const ps=await c.query("select id, slug from projects where slug like 'notify-resilience-test-%'");
for(const r of ps.rows){
  await c.query("delete from notifications where subject_id=$1",[r.id]);
  await c.query("delete from applications where opportunity_id in (select id from opportunities where project_id=$1)",[r.id]);
  await c.query("delete from project_members where project_id=$1",[r.id]);
  await c.query("delete from opportunities where project_id=$1",[r.id]);
  await c.query("delete from project_tags where project_id=$1",[r.id]);
  await c.query("delete from projects where id=$1",[r.id]);
  console.log('deleted',r.slug);
}
const t=await c.query("select (select count(*) from projects)::int p,(select count(*) from opportunities)::int o,(select count(*) from applications)::int a,(select count(*) from project_members)::int m,(select count(*) from notifications)::int n");
console.log('totals',JSON.stringify(t.rows[0]));
await c.end();
