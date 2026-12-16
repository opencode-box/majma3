import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const t=await c.query("select table_name from information_schema.tables where table_schema='public' order by 1");
console.log(t.rows.map(r=>r.table_name).join(' '));
const a=await c.query("select column_name, data_type from information_schema.columns where table_name='accounts' order by ordinal_position");
console.log('accounts:',a.rows.map(r=>r.column_name).join(' '));
await c.end();
