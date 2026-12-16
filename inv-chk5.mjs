import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const inv=await c.query(`select i.id, i.status, p.slug, pr.handle inviter, pi.handle invitee, i.created_at from invitations i join projects p on p.id=i.project_id join profiles pr on pr.id=i.inviter_id join profiles pi on pi.id=i.invitee_id order by i.created_at`);
inv.rows.forEach(x=>console.log('inv:',x.status,x.slug,x.inviter,'->',x.invitee));
const m=await c.query(`select p.slug, pr.handle, m.role_title from project_members m join projects p on p.id=m.project_id join profiles pr on pr.id=m.profile_id where p.slug like 'test-invitations-%'`);
m.rows.forEach(x=>console.log('member:',x.slug,x.handle,x.role_title));
await c.end();
