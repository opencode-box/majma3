import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const p=await c.query(`select p.slug, p.kind, p.name from projects p join profiles pr on pr.id=p.owner_id where p.status='published' and pr.handle not in ('layla','omar') limit 1`);
console.log(JSON.stringify(p.rows[0]));
await c.query(`update profiles set role='admin' where handle='layla'`);
const r=await c.query(`select handle, role from profiles where handle in ('layla','omar')`);
r.rows.forEach(x=>console.log('role:',x.handle,x.role));
await c.end();
