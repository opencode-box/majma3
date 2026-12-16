import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const d=await c.query(`delete from rate_limits where bucket in ('signin:layla@majma3.test','signin:omar@majma3.test') returning bucket`);
console.log('cleared:', d.rows.map(x=>x.bucket).join(', '));
await c.end();
