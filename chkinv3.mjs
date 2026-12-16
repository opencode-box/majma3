import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const r=await c.query(`select handle, display_name, headline, length(coalesce(bio,'')) blen, is_complete, open_to_collab,
  (select count(*)::int from profile_tags pt where pt.profile_id=p.id) tags from profiles p where handle in ('layla','omar')`);
r.rows.forEach(x=>console.log(JSON.stringify(x)));
await c.end();
