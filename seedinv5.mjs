import pg from 'pg'; import fs from 'fs';
const c=new pg.Client({connectionString:fs.readFileSync(process.env.HOME+'/.majma3-db-url','utf8').trim(),ssl:{rejectUnauthorized:false}});
await c.connect();
const omar=(await c.query("select id from profiles where handle='omar'")).rows[0].id;
const layla=(await c.query("select id from profiles where handle='layla'")).rows[0].id;
const proj=(await c.query("select id, name from projects where slug='test-invitations-b'")).rows[0];
const r=await c.query(`insert into invitations (project_id, inviter_id, invitee_id, role_title, message) values ($1,$2,$3,$4,$5) returning id`,
  [proj.id, omar, layla, 'مطوّرة واجهة', 'محتاجك معانا في الواجهة، الشغل عربي من الأول للآخر.']);
await c.query(`insert into notifications (profile_id, kind, actor_id, subject_type, subject_id, data) values ($1,'invitation_received',$2,'project',$3, jsonb_build_object('project',$4::text))`,
  [layla, omar, proj.id, proj.name]);
console.log('invite id', r.rows[0].id);
await c.end();
