import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const ids=JSON.parse(fs.readFileSync('/tmp/testids.json','utf8'));
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const m=await c.query("select * from project_members where project_id=$1",[ids.pid]);
console.log('members:',m.rows.map(r=>JSON.stringify({p:r.profile_id,role:r.role_title||r.role||null})));
const n=await c.query("select kind, subject_type from notifications where created_at > now() - interval '10 minutes'");
console.log('notifications last 10min:',JSON.stringify(n.rows));
await c.end();
