import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const r=await c.query(`select bucket, count from rate_limits order by bucket`);
r.rows.forEach(x=>console.log(x.bucket, x.count));
const d=await c.query(`delete from rate_limits where bucket like 'login:%' returning bucket`);
console.log('cleared', d.rows.map(x=>x.bucket).join(', '));
await c.end();
