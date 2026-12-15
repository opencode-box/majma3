-- Idempotent seed: taxonomies, tags, reserved handles, twelve example projects.
insert into categories (slug, name_ar, name_en, sort) values
  ('edtech','تعليم','EdTech',1),('fintech','فينتك','Fintech',2),('security','أمن معلومات','Security',3),
  ('health','صحة','Health',4),('devtools','أدوات مطورين','DevTools',5),('community','مجتمع','Community',6),
  ('ecommerce','تجارة إلكترونية','E-commerce',7),('ai','ذكاء اصطناعي','AI',8),('other','أخرى','Other',99)
on conflict (slug) do nothing;

insert into project_types (slug, name_ar, name_en, sort) values
  ('web','ويب','Web',1),('mobile','موبايل','Mobile',2),('desktop','ديسكتوب','Desktop',3),
  ('saas','ساس','SaaS',4),('open-source','مفتوح المصدر','Open Source',5),('ai','أدوات AI','AI',6),
  ('api-devtools','API / أدوات مطورين','API / Dev Tools',7),('cybersecurity','أمن سيبراني','Cybersecurity',8),
  ('design','تصميم','Design',9),('other','أخرى','Other',99)
on conflict (slug) do nothing;

insert into tags (kind, slug, name_ar, name_en) values
  ('skill','react','رياكت','React'),('skill','nextjs','نكست','Next.js'),('skill','nodejs','نود','Node.js'),
  ('skill','python','بايثون','Python'),('skill','typescript','تايب سكريبت','TypeScript'),
  ('skill','javascript','جافاسكريبت','JavaScript'),('skill','flutter','فلاتر','Flutter'),
  ('skill','android','أندرويد','Android'),('skill','ios','آي أو إس','iOS'),('skill','ui-design','تصميم واجهات','UI design'),
  ('skill','ux-research','أبحاث تجربة المستخدم','UX research'),('skill','figma','فيجما','Figma'),
  ('skill','branding','هوية بصرية','Branding'),('skill','copywriting','كتابة محتوى','Copywriting'),
  ('skill','content-writing','كتابة','Content writing'),('skill','seo','سيو','SEO'),
  ('skill','marketing','تسويق','Marketing'),('skill','growth','نمو','Growth'),
  ('skill','sales','مبيعات','Sales'),('skill','product-management','إدارة منتج','Product management'),
  ('skill','devops','ديف أوبس','DevOps'),('skill','docker','دوكر','Docker'),('skill','kubernetes','كوبرنيتس','Kubernetes'),
  ('skill','aws','AWS','AWS'),('skill','postgres','بوستجرس','PostgreSQL'),('skill','mongodb','مونجو','MongoDB'),
  ('skill','redis','ريديس','Redis'),('skill','security-testing','اختبار اختراق','Security testing'),
  ('skill','reverse-engineering','هندسة عكسية','Reverse engineering'),('skill','malware-analysis','تحليل برمجيات خبيثة','Malware analysis'),
  ('skill','network-security','أمن شبكات','Network security'),('skill','cloud-security','أمن سحابي','Cloud security'),
  ('skill','machine-learning','تعلم آلة','Machine learning'),('skill','nlp','معالجة لغة','NLP'),
  ('skill','data-analysis','تحليل بيانات','Data analysis'),('skill','rust','رست','Rust'),('skill','go','جو','Go'),
  ('skill','php','بي إتش بي','PHP'),('skill','laravel','لارافيل','Laravel'),('skill','django','جانجو','Django'),
  ('skill','java','جافا','Java'),('skill','csharp','سي شارب','C#'),('skill','cpp','سي++','C++'),
  ('skill','unity','يونتي','Unity'),('skill','game-design','تصميم ألعاب','Game design'),
  ('skill','video-editing','مونتاج','Video editing'),('skill','motion-design','موشن جرافيك','Motion design'),
  ('skill','community-management','إدارة مجتمع','Community management'),('skill','project-management','إدارة مشاريع','Project management'),
  ('skill','arabic-nlp','معالجة اللغة العربية','Arabic NLP'),('skill','api-design','تصميم APIs','API design'),
  ('interest','open-source','مفتوح المصدر','Open source'),('interest','education','تعليم','Education'),
  ('interest','accessibility','إتاحة','Accessibility'),('interest','privacy','خصوصية','Privacy'),
  ('interest','arabic-content','محتوى عربي','Arabic content'),('interest','students','طلبة','Students'),
  ('interest','freelancing','فريلانس','Freelancing'),('interest','startups','ستارت أبس','Startups'),
  ('interest','cybersecurity','أمن سيبراني','Cybersecurity'),('interest','ai-tools','أدوات AI','AI tools'),
  ('technology','tailwind','تايلويند','Tailwind'),('technology','postgres-db','Postgres','Postgres'),
  ('technology','supabase','سوبابيز','Supabase'),('technology','firebase','فايربيز','Firebase'),
  ('technology','railway','Railway','Railway'),('technology','vercel','فيرسل','Vercel'),
  ('technology','llm','نماذج لغوية','LLM'),('technology','openai','OpenAI','OpenAI'),
  ('technology','cloudflare','كلاودفلير','Cloudflare'),('technology','linux','لينكس','Linux'),
  ('technology','git','جيت','Git'),('technology','github-actions','GitHub Actions','GitHub Actions')
on conflict (slug) do nothing;

insert into reserved_handles (handle) values
  ('admin'),('api'),('settings'),('u'),('projects'),('ideas'),('open-source'),('startups'),('people'),
  ('explore'),('collaboration'),('login'),('signup'),('verify'),('onboarding'),('dashboard'),('notifications'),
  ('en'),('ar'),('healthz'),('about'),('terms'),('privacy'),('categories'),('skills'),('majma3'),('support')
on conflict do nothing;

-- Example content (labelled, removable in one statement: delete from projects where is_example).
insert into app_users (id, email, password_hash, email_verified_at)
values ('00000000-0000-4000-8000-000000000001','examples@majma3.local','x', now())
on conflict (id) do nothing;

insert into profiles (id, handle, display_name, headline, bio, open_to_collab, is_complete, goals)
values ('00000000-0000-4000-8000-000000000001','majma3_examples','أمثلة مَجمَع',
        'حساب الأمثلة', 'حساب بيحتوي على المشاريع التوضيحية لحد ما تبدأ المشاريع الحقيقية.', false, true, '{}')
on conflict (id) do nothing;

with data(slug, name, tagline, description, kind, cat, ptype, stage, roles) as (values
 ('devflow','DevFlow','بيئة تطوير سحابية جاهزة في ثانية','DevFlow بيعمل بيئة تطوير كاملة على السحابة في أقل من ثانية، بدل ما كل مطور يقعد ساعات يظبط بيئته. الفكرة إنك تفتح المتصفح وتلاقي كل حاجة شغالة: قاعدة بيانات، سيرفر، وأدوات الاختبار. الفريق محتاج حد يشتغل على الجزء الخاص بالـ containers، وحد تاني يكتب التوثيق العربي.','project','devtools','web','mvp',1),
 ('securebox','SecureBox','صندوق أسرار للمشاريع الصغيرة','SecureBox بيخزّن الـ secrets بتاعة المشروع مشفرة، ويعمل audit log لكل استخدام. معمول للفرق الصغيرة اللي مش عايزة تدفع لسيرفر secrets كبير. محتاجين حد متخصص أمن ياخد باله من مراجعة التشفير.','project','security','saas','prototype',1),
 ('eduspace','EduSpace','منصة ملازم ومراجعات لكلية حاسبات','EduSpace بتجمع المحاضرات والسكاشن والملازم في مكان واحد منظم بالكورس والأسبوع. الطلبة بقت بتبعت الملفات على جروبات واتساب وبتضيع. المشروع محتاج مطور موبايل ومصمم واجهات.','project','edtech','mobile','launched',2),
 ('khatwa','خطوة','تطبيق تتبع العادات بالعربي','خطوة تطبيق بسيط لتتبع العادات اليومية، بالعربي وبشكل مش تقليدي. الهدف إن الواحد يشوف تقدمه في الأسبوع من غير ما يتلخبط في إعدادات كتير.','project','health','mobile','mvp',1),
 ('matjarak-oss','متجرك مفتوح المصدر','قالب متجر إلكتروني عربي سريع','قالب متجر إلكتروني عربي معمول بـ Next.js، سريع ومتوافق مع SEO. الكود مفتوح المصدر ومحتاج مساهمين في: تحسين الأداء، كتابة اختبارات، ودعم الدفع المحلي.','open_source','ecommerce','open-source','launched',3),
 ('ar-ocr','قارئ عربي','OCR للخط العربي اليدوي','مشروع مفتوح المصدر لتحويل الصور المكتوبة بخط عربي يدوي إلى نص. النموذج الحالي بيدي دقة 71% على خطوط الطلبة، ومحتاجين حد يشتغل على الـ datasets.','open_source','ai','open-source','prototype',2),
 ('nilebot','NileBot','مساعد ذكي لخدمة العملاء بالعربي','NileBot بيرد على أسئلة العملاء بالعامية المصرية من قاعدة معرفة الشركة. الهدف إن الشركات الصغيرة تلاقي بديل رخيص للشات بوتس الغالية.','startup','ai','saas','growing',2),
 ('fanous','فانوس','سوق للمنتجات اليدوية','فانوس سوق بيجمع أصحاب الحرف اليدوية في مصر ويوصلهم للعملاء. عندنا 40 بائع وبنشتغل على أول 100 طلب. محتاجين شريك بيزنس يشتغل على النمو.','startup','ecommerce','web','launched',1),
 ('idea-parking','باركنج','فكرة: مواقف ذكية للأحياء المزدحمة','فكرة تطبيق بيربط أصحاب الجراجات الفاضية بسواقين بيدوروا على مكان. لسه محتاجة تحقق: هل الجراجات هتشارك؟ إيه نموذج الربح؟ بنحتاج آراء الناس اللي ساكنة في القاهرة قبل ما نكتب سطر كود.','idea','community','mobile','idea',2),
 ('idea-study','مذاكرة جماعية','فكرة: غرف مذاكرة أونلاين للطلبة','فكرة لغرف مذاكرة فيها مؤقت ومهام صغيرة، للطلبة اللي بيتلخبطوا لوحدهم. محتاجة رأي: إيه اللي يخلي الطالب يفضل داخل الغرفة؟','idea','edtech','web','idea',1),
 ('tabib','طبيب قريب','دليل أطباء بالعربي مع حجز مواعيد','دليل بيجمع الأطباء في محافظة واحدة، مع مواعيد وأسعار واضحة. المشروع بيتنقل من دليل بسيط لحجز مواعيد أونلاين.','project','health','web','prototype',2),
 ('sahm','سهم','تحليل أسهم البورصة المصرية للمبتدئين','سهم بيعرض بيانات البورصة المصرية بشكل مبسط للمبتدئين، مع شرح لكل مؤشر بالعربي. محتاجين حد شاطر في تحليل البيانات وحد يكتب المحتوى.','project','fintech','web','mvp',2)
)
insert into projects (slug, owner_id, kind, category_id, project_type_id, name, tagline, description, body_lang, stage, status, is_example, published_at, view_count)
select d.slug, '00000000-0000-4000-8000-000000000001', d.kind::project_kind, c.id, t.id, d.name, d.tagline, d.description, 'ar', d.stage::project_stage, 'published', true, now() - (row_number() over () * interval '9 hours'), (random()*180)::int
from data d
left join categories c on c.slug = d.cat
left join project_types t on t.slug = d.ptype
on conflict (slug) do nothing;

insert into project_members (project_id, profile_id, role, role_title)
select p.id, '00000000-0000-4000-8000-000000000001', 'owner', null
from projects p where p.is_example
on conflict do nothing;

insert into opportunities (project_id, created_by, role_title, kind, description, commitment, compensation, compensation_details, positions_total)
select p.id, '00000000-0000-4000-8000-000000000001',
       case p.slug when 'devflow' then 'مطور backend' when 'securebox' then 'مراجع أمني' when 'eduspace' then 'مصمم واجهات'
                   when 'matjarak-oss' then 'مساهم في الاختبارات' when 'ar-ocr' then 'مهندس بيانات' when 'nilebot' then 'مطور full-stack'
                   when 'fanous' then 'شريك نمو' else 'متطوع للتوثيق' end,
       (case p.slug when 'fanous' then 'business_partner' when 'matjarak-oss' then 'contributor' else 'core_team' end)::opportunity_kind,
       'محتاجين حد يشتغل معانا على الجزء ده بشكل منتظم، والتفاصيل بتتظبط في أول مكالمة.', 'part_time',
       (case p.slug when 'devflow' then 'paid' when 'nilebot' then 'equity' when 'fanous' then 'open_to_discussion' else 'unpaid' end)::compensation,
       case p.slug when 'devflow' then '٣٠٠٠–٥٠٠٠ جنيه شهريًا' when 'nilebot' then '٢–٥٪' else null end,
       1
from projects p where p.is_example and p.kind <> 'idea'
on conflict do nothing;
