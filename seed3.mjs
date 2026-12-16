import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const pr=await c.query("select id, handle, display_name, role from profiles where handle ilike '%layla%' or handle ilike '%omar%' or display_name ilike '%layla%' or display_name ilike '%omar%' limit 6");
console.log(pr.rows);
await c.end();
