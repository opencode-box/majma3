import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const cols=await c.query(`select column_name, is_nullable, column_default from information_schema.columns where table_name='projects' order by ordinal_position`);
console.log(cols.rows.map(r=>`${r.column_name}${r.is_nullable==='NO'?'*':''}`).join(', '));
await c.end();
