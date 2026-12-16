import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const ids=JSON.parse(fs.readFileSync('/tmp/testids.json','utf8'));
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
await c.query("update opportunities set positions_total=1, positions_filled=0 where id=$1",[ids.oid]);
await c.query("delete from project_members where project_id=$1",[ids.pid]);
await c.query("update applications set status='submitted', decided_at=null, decided_by=null where id=$1",[ids.aid]);
console.log('fixed'); await c.end();
