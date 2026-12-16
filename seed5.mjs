import pg from 'pg'; import fs from 'fs';
const url=fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim();
const c=new pg.Client({connectionString:url,ssl:{rejectUnauthorized:false}}); await c.connect();
const e=await c.query("select t.typname, string_agg(e.enumlabel,',' order by e.enumsortorder) v from pg_type t join pg_enum e on e.enumtypid=t.oid where t.typname in ('opportunity_kind','compensation_kind','commitment_kind','application_status') group by 1");
e.rows.forEach(r=>console.log(r.typname, r.v));
await c.end();
