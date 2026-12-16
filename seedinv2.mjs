import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
for (const t of ['project_kind','project_stage']) {
  const r=await c.query(`select e.enumlabel from pg_enum e join pg_type t on t.oid=e.enumtypid where t.typname=$1 order by e.enumsortorder`,[t]);
  console.log(t, r.rows.map(x=>x.enumlabel).join(','));
}
const cat=await c.query(`select id, name_ar from categories limit 3`);
console.log('categories', cat.rows.map(r=>r.name_ar+' '+r.id).join(' | '));
await c.end();
