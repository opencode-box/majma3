import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const layla='3f92d2ac-8123-4215-ba24-f172fb7e3fcf';
const p=await c.query("select id, slug from projects where slug like 'notify-resilience-test-%' order by created_at desc limit 1");
if(!p.rows.length){console.log('no project');process.exit(1)}
const pid=p.rows[0].id;
const o=await c.query("select id from opportunities where project_id=$1 order by created_at desc limit 1",[pid]);
const oid=o.rows[0].id;
await c.query("delete from applications where opportunity_id=$1",[oid]);
const msg='مرحبا، انا مهتمة بالدور ده وعندي خبرة في تصميم الواجهات واشتغلت على مشاريع مشابهة قبل كده وحابة اشارك.';
const a=await c.query("insert into applications (opportunity_id,applicant_id,message,status) values ($1,$2,$3,'submitted') returning id",[oid,layla,msg]);
const out={pid,oid,aid:a.rows[0].id,slug:p.rows[0].slug};
console.log(JSON.stringify(out));
fs.writeFileSync('/tmp/testids.json',JSON.stringify(out));
await c.end();
