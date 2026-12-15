import { z } from "zod";

/**
 * Single source of truth for every input the app accepts. Server actions parse
 * FormData through these schemas before touching the database; the database
 * carries matching CHECK constraints so a bug in a handler cannot write junk.
 */

export const emailSchema = z
  .string()
  .trim()
  .min(5)
  .max(254)
  .email("الإيميل مش صح");

export const passwordSchema = z
  .string()
  .min(10, "كلمة السر ١٠ حروف على الأقل")
  .max(200, "كلمة السر طويلة أوي");

export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, "اسم المستخدم لازم ٣–٣٠ حرف إنجليزي صغير أو رقم أو _");

export const signUpSchema = z.object({ email: emailSchema, password: passwordSchema });

export const signInSchema = z.object({ email: emailSchema, password: z.string().min(1).max(200) });

export const profileSchema = z.object({
  handle: handleSchema,
  display_name: z.string().trim().max(80).optional().or(z.literal("")),
  headline: z.string().trim().max(120).optional().or(z.literal("")),
  bio: z.string().trim().min(40, "النبذة ٤٠ حرف على الأقل").max(600, "النبذة ٦٠٠ حرف كحد أقصى"),
  skills: z.array(z.string().max(60)).max(8).default([]),
  goals: z.array(z.enum(["build", "project", "contribute", "team", "discover"])).max(5).default([]),
  open_to_collab: z.boolean().default(false),
});

const urlSchema = z
  .string()
  .trim()
  .max(500)
  .url("اللينك مش صحيح")
  .refine((v) => /^https?:\/\//i.test(v), "اللينك لازم يبدأ بـ http أو https")
  .optional()
  .or(z.literal(""));

export const projectKindSchema = z.enum(["project", "idea", "open_source", "startup"]);
export const projectStageSchema = z.enum(["idea", "prototype", "mvp", "launched", "growing"]);

export const projectSchema = z
  .object({
    name: z.string().trim().min(2, "اكتب اسم المشروع").max(80, "الاسم ٨٠ حرف كحد أقصى"),
    kind: projectKindSchema,
    tagline: z.string().trim().min(10, "الجملة التعريفية ١٠ حروف على الأقل").max(120, "الجملة التعريفية ١٢٠ حرف كحد أقصى"),
    description: z.string().trim().min(50, "الوصف ٥٠ حرف على الأقل").max(20000, "الوصف طويل أوي"),
    category: z.string().trim().max(40),
    project_type: z.string().trim().max(40),
    stage: projectStageSchema,
    body_lang: z.enum(["ar", "en", "mixed"]).default("ar"),
    website_url: urlSchema,
    repo_url: urlSchema,
    license: z.string().trim().max(60).optional().or(z.literal("")),
    tags: z.array(z.string().max(60)).max(8).default([]),
  })
  .superRefine((val, ctx) => {
    if (val.kind === "open_source" && !val.repo_url) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "المشروع المفتوح المصدر لازم يبقى له ريبو", path: ["repo_url"] });
    }
    if (val.kind === "open_source" && !val.license) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "المشروع المفتوح المصدر لازم يبقى له ترخيص", path: ["license"] });
    }
  });

export const opportunitySchema = z
  .object({
    project_id: z.string().uuid(),
    role_title: z.string().trim().min(3, "اسم الدور قصير أوي").max(80),
    kind: z.enum(["co_founder", "core_team", "contributor", "volunteer", "freelancer", "business_partner", "mentor"]),
    description: z.string().trim().min(30, "وصف الدور ٣٠ حرف على الأقل").max(4000),
    commitment: z.enum(["few_hours_week", "part_time", "full_time", "flexible"]),
    compensation: z.enum(["unpaid", "equity", "paid", "open_to_discussion"]),
    compensation_details: z.string().trim().max(200).optional().or(z.literal("")),
    positions_total: z.coerce.number().int().min(1).max(20),
  })
  .superRefine((val, ctx) => {
    if ((val.compensation === "paid" || val.compensation === "equity") && !val.compensation_details) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "المقابل المدفوع أو الحصة لازم يتحدد", path: ["compensation_details"] });
    }
  });

export const applicationSchema = z.object({
  opportunity_id: z.string().uuid(),
  message: z.string().trim().min(50, "الرسالة ٥٠ حرف على الأقل").max(1500, "الرسالة ١٥٠٠ حرف كحد أقصى"),
});

export const listingSchema = z.object({
  headline: z.string().trim().min(10, "اكتب عنوان واضح").max(120),
  pitch: z.string().trim().min(30, "التفاصيل ٣٠ حرف على الأقل").max(2000),
  intent: z.enum(["join_project", "find_team", "offer_skill"]),
  commitment: z.enum(["few_hours_week", "part_time", "full_time", "flexible"]),
});

export const reportSchema = z.object({
  subject_type: z.enum(["project", "profile", "update", "opportunity"]),
  subject_id: z.string().min(1).max(64),
  reason: z.enum(["spam", "misleading", "ownership", "abuse", "other"]),
  details: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const updateSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(5).max(4000),
});

export type Result<T> = { ok: true; data: T } | { ok: false; message: string };

/** Parse a plain object against a schema and return the first Arabic error. */
export function parse<S extends z.ZodTypeAny>(schema: S, input: unknown): Result<z.infer<S>> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, message: first?.message ?? "البيانات مش مكتملة" };
  }
  return { ok: true, data: parsed.data };
}

/** Read repeated fields from FormData into a plain object. */
export function formObject(form: FormData): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    const all = form.getAll(key);
    obj[key] = all.length > 1 ? all.map(String) : String(all[0] ?? "");
  }
  return obj;
}
