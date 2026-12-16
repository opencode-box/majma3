import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const a=await c.query("select column_name, data_type, is_nullable, column_default from information_schema.columns where table_name='app_users' order by ordinal_position");
console.log(a.rows.map(r=>r.column_name+':'+r.data_type).join(' '));
await c.end();
